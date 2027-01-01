import { createBlock as e, createCommentVNode as t, createTextVNode as n, createVNode as r, defineComponent as i, onMounted as a, openBlock as o, ref as s, resolveComponent as c, toDisplayString as l, unref as u, withCtx as d } from "vue";
import { WlsPage as f } from "@wls-dev/ui";
import { useWls as p } from "@wls-dev/sdk";
// src/app/host/src/builtin/SystemInfo.vue
var m = /*@__PURE__*/ i({
	__name: "SystemInfo",
	setup(i) {
		let { http: m } = p(), h = s();
		return a(async () => {
			h.value = await m.get("/api/wls/system");
		}), (i, a) => {
			let s = c("el-descriptions-item"), p = c("el-descriptions"), m = c("el-card");
			return o(), e(u(f), {
				title: "系统信息",
				description: "平台 NuGet 内置模块"
			}, {
				default: d(() => [r(m, { shadow: "never" }, {
					default: d(() => [h.value ? (o(), e(p, {
						key: 0,
						column: 1,
						border: ""
					}, {
						default: d(() => [
							r(s, { label: "平台版本" }, {
								default: d(() => [n(l(h.value.version), 1)]),
								_: 1
							}),
							r(s, { label: "运行时版本" }, {
								default: d(() => [n(l(h.value.runtimeVersion), 1)]),
								_: 1
							}),
							r(s, { label: "模块来源" }, {
								default: d(() => [...a[0] ||= [n("平台内置插件", -1)]]),
								_: 1
							})
						]),
						_: 1
					})) : t("", !0)]),
					_: 1
				})]),
				_: 1
			});
		};
	}
});
export { m as default };
