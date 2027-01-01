import { createCommentVNode as e, createElementBlock as t, createElementVNode as n, defineComponent as r, openBlock as i, renderSlot as a, toDisplayString as o } from "vue";
// src/app/packages/ui/WlsPage.vue?vue&type=script&setup=true&lang.ts
var s = { class: "wls-page" }, c = { class: "wls-page-head" }, l = { key: 0 }, 
// src/app/packages/ui/WlsPage.vue
u = /*#__PURE__*/ ((e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
})(/*@__PURE__*/ r({
	__name: "WlsPage",
	props: {
		title: {},
		description: {}
	},
	setup(r) {
		return (u, d) => (i(), t("section", s, [n("header", c, [n("div", null, [n("h1", null, o(r.title), 1), r.description ? (i(), t("p", l, o(r.description), 1)) : e("", !0)]), a(u.$slots, "actions", {}, void 0, !0)]), a(u.$slots, "default", {}, void 0, !0)]));
	}
}), [["__scopeId", "data-v-ccbd56b8"]]);
export { u as WlsPage };
