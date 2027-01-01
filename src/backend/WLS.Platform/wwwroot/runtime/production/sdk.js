import { inject as e } from "vue";
// src/app/packages/sdk/index.ts
var t = (e) => e, n = Symbol("wls.services");
function r() {
	let t = e(n);
	if (!t) throw Error("WLS service context is not initialized");
	return t;
}
export { n as ServicesKey, t as definePlugin, r as useWls };
