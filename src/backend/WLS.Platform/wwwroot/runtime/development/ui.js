import { createCommentVNode, createElementBlock, createElementVNode, defineComponent, openBlock, renderSlot, toDisplayString } from "vue";
// src/app/packages/ui/WlsPage.vue?vue&type=script&setup=true&lang.ts
var WlsPage_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "WlsPage",
	props: {
		title: {
			type: String,
			required: true
		},
		description: {
			type: String,
			required: false
		}
	},
	setup(__props, { expose: __expose }) {
		__expose();
		const __returned__ = {};
		Object.defineProperty(__returned__, "__isScriptSetup", {
			enumerable: false,
			value: true
		});
		return __returned__;
	}
});
// \0plugin-vue:export-helper
var _plugin_vue_export_helper_default = (sfc, props) => {
	const target = sfc.__vccOpts || sfc;
	for (const [key, val] of props) target[key] = val;
	return target;
};
// src/app/packages/ui/WlsPage.vue
var _hoisted_1 = { class: "wls-page" };
var _hoisted_2 = { class: "wls-page-head" };
var _hoisted_3 = { key: 0 };
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
	return openBlock(), createElementBlock("section", _hoisted_1, [createElementVNode("header", _hoisted_2, [createElementVNode("div", null, [createElementVNode("h1", null, toDisplayString($props.title), 1), $props.description ? (openBlock(), createElementBlock("p", _hoisted_3, toDisplayString($props.description), 1)) : createCommentVNode("v-if", true)]), renderSlot(_ctx.$slots, "actions", {}, void 0, true)]), renderSlot(_ctx.$slots, "default", {}, void 0, true)]);
}
var WlsPage_default = /*#__PURE__*/ _plugin_vue_export_helper_default(WlsPage_vue_vue_type_script_setup_true_lang_default, [
	["render", _sfc_render],
	["__scopeId", "data-v-3d234f9e"],
	["__file", "/Users/waite/files/study/WLS/src/app/packages/ui/WlsPage.vue"]
]);
export { WlsPage_default as WlsPage };

//# sourceMappingURL=ui.js.map