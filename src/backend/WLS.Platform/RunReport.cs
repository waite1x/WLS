using System.Diagnostics;
using System.Text.Json;
using Microsoft.Extensions.Hosting;

namespace WLS.Platform;

// 收集單次宿主啟動記錄，並在宿主階段轉換時更新 JSON 快照。
internal sealed class RunReport(IHostEnvironment environment)
{
    internal static readonly AsyncLocal<RunReport?> Current = new();
    private readonly Guid _id = Guid.NewGuid();
    private readonly DateTimeOffset _start = DateTimeOffset.UtcNow;
    private readonly long _clock = Stopwatch.GetTimestamp();
    // 步驟 ID 遞增，ParentId 指向目前巢狀呼叫，供時間線還原啟動流程。
    private readonly List<Step> _steps = [];
    private readonly Stack<Step> _active = new();
    // 同一個組件可以承載多個外掛，路徑需反查所有對應的外掛 ID。
    private readonly Dictionary<string, string[]> _ids = new(OperatingSystem.IsWindows()
        ? StringComparer.OrdinalIgnoreCase : StringComparer.Ordinal);
    private double? _startupMs;
    internal object[] Modules { get; set; } = [];

    // 保留錯誤堆疊與內層例外，避免 JSON 記錄只剩下摘要訊息。
    internal sealed record Failure(string Type, string Message, string? StackTrace, int HResult, Failure[] Causes)
    {
        internal static Failure From(Exception e) => new(e.GetType().FullName!, e.Message, e.StackTrace, e.HResult,
            e is AggregateException aggregate ? aggregate.InnerExceptions.Select(From).ToArray() :
            e.InnerException is { } inner ? [From(inner)] : []);
    }

    internal sealed class Step(int id, int? parentId, string method, string? path)
    {
        private readonly long _start = Stopwatch.GetTimestamp();
        public int Id => id;
        public int? ParentId => parentId;
        public string Method => method;
        public string? Path => path;
        public string[] PluginIds { get; set; } = [];
        public string[]? DiscoveredModules { get; set; }
        public string? Module { get; set; }
        public string? Version { get; set; }
        public string? Name { get; set; }
        public DateTimeOffset StartedUtc { get; } = DateTimeOffset.UtcNow;
        public DateTimeOffset? EndedUtc { get; private set; }
        public double? DurationMs { get; private set; }
        public string Status { get; private set; } = "running";
        public Failure? Error { get; private set; }
        public int? ServicesBefore { get; set; }
        public int? ServicesAfter { get; set; }
        public bool RolledBack { get; set; }

        internal void Finish(Exception? error = null, bool skipped = false)
        {
            DurationMs = skipped ? 0 : Stopwatch.GetElapsedTime(_start).TotalMilliseconds;
            EndedUtc = DateTimeOffset.UtcNow;
            Status = skipped ? "skipped" : error == null ? "succeeded" : "failed";
            if (error != null) Error = Failure.From(error);
        }
    }

    // 建立外掛與後端組件路徑的反向索引，供模組載入及生命週期步驟標記。
    internal void Bind(IEnumerable<KeyValuePair<string, string>> backends)
    {
        foreach (var group in backends.GroupBy(p => p.Value, _ids.Comparer))
            _ids[group.Key] = group.Select(p => p.Key).ToArray();
    }

    internal string[] Ids(string path) => _ids.GetValueOrDefault(path) ?? [];

    private Step Add(string method, string? path)
    {
        var step = new Step(_steps.Count + 1, _active.TryPeek(out var parent) ? parent.Id : null, method, path);
        if (path != null) step.PluginIds = Ids(path);
        _steps.Add(step);
        return step;
    }

    internal Step Hook(Type module, string method, int? services)
    {
        var step = Add(method, module.Assembly.Location);
        step.Module = module.FullName;
        step.ServicesBefore = services;
        return step;
    }

    internal Step Begin(string method, string? path = null)
    {
        var step = Add(method, path);
        _active.Push(step);
        return step;
    }

    internal void End(Exception? error = null) => _active.Pop().Finish(error);

    internal void Abort(Exception error)
    {
        while (_active.Count > 0) End(error);
        Save("failed", error);
    }

    // 彙整資料由步驟記錄即時計算，避免明細與總計出現不同步的更新。
    private IEnumerable<object> SummarizePlugins()
    {
        var groups = _steps.SelectMany(step => step.PluginIds.Select(id => (id, step)))
            .GroupBy(item => item.id, item => item.step);
        foreach (var group in groups)
        {
            var hooks = group.Where(s => s.Module != null).ToArray();
            yield return new
            {
                id = group.Key,
                name = group.LastOrDefault(s => s.Name != null)?.Name,
                version = group.LastOrDefault(s => s.Version != null)?.Version,
                serverAssembly = group.FirstOrDefault(s => s.Method == "PlugInSources.Add")?.Path,
                modules = hooks.Select(s => s.Module).Distinct().ToArray(),
                disabled = group.Any(s => s.Method == "DisableBackend"),
                discoveryMs = group.Where(s => s.Method.StartsWith("Discover", StringComparison.Ordinal)).Sum(s => s.DurationMs),
                loadMs = group.Where(s => s.Method == "FilePlugInSource.GetModules").Sum(s => s.DurationMs),
                lifecycleMs = hooks.Sum(s => s.DurationMs),
                failedSteps = group.Count(s => s.Status == "failed"),
                skippedSteps = group.Count(s => s.Status == "skipped"),
                stepIds = group.Select(s => s.Id).ToArray()
            };
        }
    }

    // 先寫入同目錄暫存檔再替換正式檔，讓讀取端不會看到寫到一半的 JSON。
    internal void Save(string status, Exception? error = null)
    {
        var file = Path.Combine(AppContext.BaseDirectory, "wls-run.json");
        var temp = file + "." + _id + ".tmp";
        try
        {
            // Stopwatch 用於耗時，避免系統時間校正影響毫秒計算。
            var elapsedMs = Stopwatch.GetElapsedTime(_clock).TotalMilliseconds;
            if (status == "running") _startupMs = elapsedMs;
            var snapshot = new
            {
                schemaVersion = 1, runId = _id, status, startedUtc = _start, updatedUtc = DateTimeOffset.UtcNow,
                elapsedMs, startupMs = _startupMs, environment.ApplicationName, environment.EnvironmentName,
                processId = Environment.ProcessId, runtime = Environment.Version.ToString(),
                platformVersion = typeof(RunReport).Assembly.GetName().Version?.ToString(),
                error = error == null ? null : Failure.From(error),
                failedSteps = _steps.Count(s => s.Status == "failed"),
                skippedSteps = _steps.Count(s => s.Status == "skipped"),
                plugins = SummarizePlugins(), modules = Modules, steps = _steps
            };
            File.WriteAllBytes(temp, JsonSerializer.SerializeToUtf8Bytes(snapshot,
                new JsonSerializerOptions(JsonSerializerDefaults.Web) { WriteIndented = true }));
            File.Move(temp, file, true);
        }
        catch (Exception e)
        {
            Console.Error.WriteLine($"Cannot write {file}: {e.Message}");
            try { File.Delete(temp); } catch (IOException) { } catch (UnauthorizedAccessException) { }
        }
    }
}
