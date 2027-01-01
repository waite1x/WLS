import { Fragment as e, createApp as t, createBlock as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, normalizeClass as c, openBlock as l, ref as u, renderList as d, resolveComponent as f, resolveDynamicComponent as p, toDisplayString as m, unref as h, withCtx as g } from "vue";
import { createPinia as _ } from "pinia";
import { createRouter as v, createWebHistory as y, useRoute as b } from "vue-router";
import x, { ElButton as S } from "element-plus";
import { ServicesKey as C } from "@wls-dev/sdk";
import { Box as w, Grid as T } from "@element-plus/icons-vue";
import { WlsPage as E } from "@wls-dev/ui";
// src/app/host/src/registry.ts
var D = [], O = [], k = [], A = [];
function j(e) {
	return new Promise((t, n) => {
		let r = document.createElement("link");
		r.rel = "stylesheet", r.href = e, r.onload = () => t(r), r.onerror = () => {
			r.remove(), n(/* @__PURE__ */ Error("CSS load failure: " + e));
		}, document.head.append(r);
	});
}
async function M(e) {
	for (let t of e) {
		let e = [], n = [], r = [], i = [];
		try {
			if (t.runtimeVersion !== "0.1.0") throw Error("Runtime mismatch");
			for (let e of t.styles) i.push(await j(e));
			t.viteClient && await import(
				/* @vite-ignore */
				t.viteClient
);
			let a = await import(
				/* @vite-ignore */
				t.entry
), o = a.default;
			if (typeof o?.setup != "function") throw Error("Missing setup");
			if (a.runtimeIdentity && (a.runtimeIdentity.ref !== u || a.runtimeIdentity.ElButton !== S)) throw Error("Duplicate shared Vue/Element Plus runtime");
			await o.setup({
				pluginId: t.id,
				routes: { register: (n) => {
					if (n.path.startsWith("/") || n.path.includes("..")) throw Error("Plugin routes must be relative");
					if (!n.name || typeof n.name != "string") throw Error("Plugin route requires a name");
					e.push({
						...n,
						path: "/plugins/" + t.id + "/" + n.path,
						name: t.id + ":" + n.name
					});
				} },
				menus: { register: (e) => n.push({
					...e,
					id: t.id + ":" + e.id
				}) },
				widgets: { register: (e) => r.push({
					...e,
					id: t.id + ":" + e.id
				}) }
			});
			let s = [...k, ...e].map((e) => e.name);
			if (new Set(s).size !== s.length) throw Error("Duplicate route");
			k.push(...e), D.push(...n), O.push(...r), A.push({
				id: t.id,
				name: t.name,
				status: "已加载"
			});
		} catch (e) {
			i.forEach((e) => e.remove()), A.push({
				id: t.id,
				name: t.name,
				status: "失败",
				detail: String(e)
			}), console.error("Plugin load error", t.id, e);
		}
	}
	D.sort((e, t) => (e.order ?? 0) - (t.order ?? 0));
}
// src/app/host/src/App.vue?vue&type=script&setup=true&lang.ts
var N = { class: "shell" }, P = { class: "side-foot" }, F = { class: "content" }, I = { class: "top" }, 
// src/app/host/src/App.vue
L = /*@__PURE__*/ s({
	__name: "App",
	setup(t) {
		let s = b();
		return (t, u) => {
			let p = f("el-icon"), _ = f("router-link"), v = f("router-view");
			return l(), r("div", N, [i("aside", null, [
				u[2] ||= i("div", { class: "brand" }, [i("span", { class: "logo" }, "W"), i("div", null, [i("strong", null, "WLS"), i("small", null, "模块化平台")])], -1),
				u[3] ||= i("div", { class: "nav-title" }, "工作空间", -1),
				o(_, {
					class: c(["nav", { active: h(s).name === "home" }]),
					to: { name: "home" }
				}, {
					default: g(() => [o(p, null, {
						default: g(() => [o(h(T))]),
						_: 1
					}), u[0] ||= a("工作台", -1)]),
					_: 1
				}, 8, ["class"]),
				u[4] ||= i("div", { class: "nav-title" }, "业务模块", -1),
				(l(!0), r(e, null, d(h(D), (e) => (l(), n(_, {
					key: e.id,
					class: c(["nav", { active: h(s).path === e.to }]),
					to: e.to
				}, {
					default: g(() => [o(p, null, {
						default: g(() => [o(h(w))]),
						_: 1
					}), a(m(e.title), 1)]),
					_: 2
				}, 1032, ["class", "to"]))), 128)),
				i("div", P, [u[1] ||= i("span", { class: "dot" }, null, -1), a(" " + m(h(A).filter((e) => e.status === "已加载").length) + " 个插件已加载", 1)])
			]), i("div", F, [i("header", I, [i("span", null, [
				u[5] ||= a("工作空间 ", -1),
				u[6] ||= i("b", null, "/", -1),
				a(" " + m(h(s).name === "home" ? "工作台" : "业务模块"), 1)
			]), u[7] ||= i("span", { class: "version" }, "WLS 0.1.0", -1)]), i("main", null, [o(v)])])]);
		};
	}
}), 
// src/app/host/src/Home.vue?vue&type=script&setup=true&lang.ts
R = { class: "metrics" }, z = { class: "metric-value" }, B = { class: "metric-value" }, V = { class: "widgets" }, 
// src/app/host/src/Home.vue
H = /*@__PURE__*/ s({
	__name: "Home",
	setup(t) {
		return (t, s) => {
			let c = f("el-card"), u = f("el-table-column"), _ = f("el-tag"), v = f("el-table");
			return l(), n(h(E), {
				title: "工作台",
				description: "共享 Vue 运行时 · ASP.NET Core 模块化宿主"
			}, {
				default: g(() => [
					i("div", R, [
						o(c, { shadow: "never" }, {
							default: g(() => [s[0] ||= i("div", { class: "metric-label" }, "已发现插件", -1), i("div", z, m(h(A).length), 1)]),
							_: 1
						}),
						o(c, { shadow: "never" }, {
							default: g(() => [s[1] ||= i("div", { class: "metric-label" }, "正常加载", -1), i("div", B, m(h(A).filter((e) => e.status === "已加载").length), 1)]),
							_: 1
						}),
						o(c, { shadow: "never" }, {
							default: g(() => [...s[2] ||= [i("div", { class: "metric-label" }, "共享框架", -1), i("div", { class: "metric-value" }, "Vue 3", -1)]]),
							_: 1
						})
					]),
					o(c, {
						shadow: "never",
						class: "panel"
					}, {
						header: g(() => [...s[3] ||= [i("strong", null, "插件状态", -1)]]),
						default: g(() => [o(v, {
							data: h(A),
							"empty-text": "没有安装插件"
						}, {
							default: g(() => [
								o(u, {
									prop: "name",
									label: "模块"
								}),
								o(u, {
									prop: "id",
									label: "标识"
								}),
								o(u, { label: "状态" }, {
									default: g(({ row: e }) => [o(_, { type: e.status === "已加载" ? "success" : "danger" }, {
										default: g(() => [a(m(e.status), 1)]),
										_: 2
									}, 1032, ["type"])]),
									_: 1
								}),
								o(u, {
									prop: "detail",
									label: "说明"
								})
							]),
							_: 1
						}, 8, ["data"])]),
						_: 1
					}),
					i("div", V, [(l(!0), r(e, null, d(h(O), (e) => (l(), n(p(e.component), { key: e.id }))), 128))])
				]),
				_: 1
			});
		};
	}
}), 
// src/app/host/src/main.ts
U = window.__WLS_BASE__ ?? "";
async function W(e, t, n) {
	let r = await fetch(U + e, {
		method: t,
		headers: n === void 0 ? void 0 : { "Content-Type": "application/json" },
		body: n === void 0 ? void 0 : JSON.stringify(n)
	});
	if (!r.ok) throw Error(await r.text() || "HTTP " + r.status);
	return r.status === 204 ? void 0 : await r.json();
}
var G = { http: {
	get: (e) => W(e, "GET"),
	post: (e, t) => W(e, "POST", t)
} };
(async function() {
	let e = t(L);
	e.use(_()), e.use(x), e.provide(C, G), await M(await G.http.get("/api/wls/plugins"));
	let n = v({
		history: y(U + "/app/"),
		routes: [
			{
				path: "/",
				name: "home",
				component: H
			},
			...k,
			{
				path: "/:pathMatch(.*)*",
				redirect: { name: "home" }
			}
		]
	});
	e.use(n), await n.isReady(), e.mount("#app");
})().catch((e) => {
	console.error(e), document.getElementById("app").textContent = "WLS 初始化失败：" + String(e);
});
