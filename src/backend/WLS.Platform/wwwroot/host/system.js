import { definePlugin as e } from "@wls-dev/sdk";
// src/app/host/src/builtin/system.ts
var t = e({ setup(e) {
	e.routes.register({
		name: "info",
		path: "info",
		component: () => import("./chunks/SystemInfo-BzL_3fwA.js")
	}), e.menus.register({
		id: "info",
		title: "系统信息",
		to: "/plugins/system/info",
		order: 0
	});
} });
export { t as default };
