import { inject } from "vue";
// src/app/packages/sdk/index.ts
var definePlugin = (plugin) => plugin;
var ServicesKey = Symbol("wls.services");
function useWls() {
	const s = inject(ServicesKey);
	if (!s) throw new Error("WLS service context is not initialized");
	return s;
}
export { ServicesKey, definePlugin, useWls };

//# sourceMappingURL=sdk.js.map