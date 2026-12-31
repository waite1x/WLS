using System.Collections.Concurrent;

namespace WLS.Orders.Backend;

public sealed record Order(int Id, string Name, decimal Amount, string Status);
public sealed record CreateOrder(string Name, decimal Amount);
public sealed class OrderService
{
    private int _next = 3;
    private readonly ConcurrentDictionary<int, Order> _orders = new(new[]
    {
        new KeyValuePair<int, Order>(1, new(1, "服务器采购", 6800, "已审核")),
        new KeyValuePair<int, Order>(2, new(2, "软件订阅", 1499, "待审核")),
        new KeyValuePair<int, Order>(3, new(3, "办公设备", 890, "待审核"))
    });
    public Order[] List() => _orders.Values.OrderBy(x => x.Id).ToArray();
    public Order Create(CreateOrder input)
    {
        var id = Interlocked.Increment(ref _next);
        var order = new Order(id, input.Name.Trim(), input.Amount, "待审核");
        _orders.TryAdd(id, order);
        return order;
    }
    public bool Approve(int id)
    {
        if (!_orders.TryGetValue(id, out var existing)) return false;
        return _orders.TryUpdate(id, existing with { Status = "已审核" }, existing);
    }
}
