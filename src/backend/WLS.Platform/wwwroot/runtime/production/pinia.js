import { computed as _, effectScope as b, getCurrentScope as x, hasInjectionContext as w, inject as i, isReactive as a, isRef as o, isShallow as s, markRaw as c, nextTick as l, onScopeDispose as u, reactive as ee, ref as d, toRaw as f, toRef as p, toRefs as m, triggerRef as h, watch as g } from "vue";
// node_modules/pinia/dist/pinia.js
var e = typeof window < "u", v, y = (e) => v = e, t = () => w() && i(S) || v;
function n(e) {
	return Array.from(e._s.values());
}
var S = /* istanbul ignore next */ Symbol();
function C(e) {
	return e && typeof e == "object" && Object.prototype.toString.call(e) === "[object Object]" && typeof e.toJSON != "function";
}
var r = /* @__PURE__ */ function(e) {
	return e.direct = "direct", e.patchObject = "patch object", e.patchFunction = "patch function", e;
}({}), T = typeof window == "object" && window.window === window ? window : typeof self == "object" && self.self === self ? self : typeof global == "object" && global.global === global ? global : typeof globalThis == "object" ? globalThis : { HTMLElement: null };
function E(e, { autoBom: t = !1 } = {}) {
	return t && /^\s*(?:text\/\S*|application\/xml|\S*\/\S*\+xml)\s*;.*charset\s*=\s*utf-8/i.test(e.type) ? new Blob(["﻿", e], { type: e.type }) : e;
}
function D(e, t, n) {
	let r = new XMLHttpRequest();
	r.open("GET", e), r.responseType = "blob", r.onload = function() {
		M(r.response, t, n);
	}, r.onerror = function() {
		console.error("could not download file");
	}, r.send();
}
function O(e) {
	let t = new XMLHttpRequest();
	t.open("HEAD", e, !1);
	try {
		t.send();
	} catch {}
	return t.status >= 200 && t.status <= 299;
}
function k(e) {
	try {
		e.dispatchEvent(new MouseEvent("click"));
	} catch {
		let t = new MouseEvent("click", {
			bubbles: !0,
			cancelable: !0,
			view: window,
			detail: 0,
			screenX: 80,
			screenY: 20,
			clientX: 80,
			clientY: 20,
			ctrlKey: !1,
			altKey: !1,
			shiftKey: !1,
			metaKey: !1,
			button: 0,
			relatedTarget: null
		});
		e.dispatchEvent(t);
	}
}
var A = typeof navigator == "object" ? navigator : { userAgent: "" }, j = /Macintosh/.test(A.userAgent) && /AppleWebKit/.test(A.userAgent) && !/Safari/.test(A.userAgent), M = e ? typeof HTMLAnchorElement < "u" && "download" in HTMLAnchorElement.prototype && !j ? function(e, t = "download", n) {
	let r = document.createElement("a");
	r.download = t, r.rel = "noopener", typeof e == "string" ? (r.href = e, r.origin === location.origin ? k(r) : O(r.href) ? D(e, t, n) : (r.target = "_blank", k(r))) : (r.href = URL.createObjectURL(e), setTimeout(function() {
		URL.revokeObjectURL(r.href);
	}, 4e4), setTimeout(function() {
		k(r);
	}, 0));
} : "msSaveOrOpenBlob" in A ? function(e, t = "download", n) {
	if (typeof e == "string") {
		if (O(e)) D(e, t, n);
		else {
			let t = document.createElement("a");
			t.href = e, t.target = "_blank", setTimeout(function() {
				k(t);
			});
		}
	} else navigator.msSaveOrOpenBlob(E(e, n), t);
} : function(e, t, n, r) {
	if ((r ||= open("", "_blank")) && (r.document.title = r.document.body.innerText = "downloading..."), typeof e == "string") return D(e, t, n);
	let i = e.type === "application/octet-stream", a = /constructor/i.test(String(T.HTMLElement)) || "safari" in T, o = /CriOS\/[\d]+/.test(navigator.userAgent);
	if ((o || i && a || j) && typeof FileReader < "u") {
		let t = new FileReader();
		t.onloadend = function() {
			let e = t.result;
			if (typeof e != "string") throw r = null, Error("Wrong reader.result type");
			e = o ? e : e.replace(/^data:[^;]*;/, "data:attachment/file;"), r ? r.location.href = e : location.assign(e), r = null;
		}, t.readAsDataURL(e);
	} else {
		let t = URL.createObjectURL(e);
		r ? r.location.assign(t) : location.href = t, r = null, setTimeout(function() {
			URL.revokeObjectURL(t);
		}, 4e4);
	}
} : () => {}, { assign: te } = Object;
function N() {
	let e = b(!0), t = e.run(() => d({})), n = [], r = [], i = c({
		install(e) {
			y(i), i._a = e, e.provide(S, i), e.config.globalProperties.$pinia = i, r.forEach((e) => n.push(e)), r = [];
		},
		use(e) {
			return this._a ? n.push(e) : r.push(e), this;
		},
		_p: n,
		_a: null,
		_e: e,
		_s: /* @__PURE__ */ new Map(),
		state: t
	});
	return i;
}
function P(e) {
	e._e.stop(), e._s.clear(), e._p.splice(0), e.state.value = {}, e._a = null;
}
function F(e, t) {
	return () => {};
}
var I = () => {};
function L(e, t, n, r = I) {
	e.add(t);
	let i = () => {
		e.delete(t) && r();
	};
	return !n && x() && u(i), i;
}
function R(e, ...t) {
	e.forEach((e) => {
		e(...t);
	});
}
var z = (e) => e(), B = Symbol(), V = Symbol();
function H(e, t) {
	e instanceof Map && t instanceof Map ? t.forEach((t, n) => e.set(n, t)) : e instanceof Set && t instanceof Set && t.forEach(e.add, e);
	for (let n in t) {
		if (!Object.hasOwn(t, n)) continue;
		let r = t[n], i = e[n];
		if (C(i) && C(r) && Object.hasOwn(e, n) && !o(r) && !a(r)) {
			e[n] = H(i, r);
			let t = f(e)[n];
			o(t) && s(t) && h(t);
		} else e[n] = r;
	}
	return e;
}
var U = /* istanbul ignore next */ Symbol();
function W(e) {
	return Object.defineProperty(e, U, {});
}
function G(e) {
	return !e || typeof e != "object" || !Object.hasOwn(e, U);
}
var { assign: K } = Object;
function q(e) {
	return !!(o(e) && e.effect);
}
function J(e, t, n = {}, r, i, s) {
	let c, u = K({ actions: {} }, n), d = { deep: !0 }, p, m, h = /* @__PURE__ */ new Set(), _ = /* @__PURE__ */ new Set(), v, x = r.state.value[e];
	!s && !x && (r.state.value[e] = {});
	let S;
	function C(t) {
		let n;
		p = m = !1, typeof t == "function" ? (t(r.state.value[e]), n = {
			type: "patch function",
			storeId: e,
			events: v
		}) : (H(r.state.value[e], t), n = {
			type: "patch object",
			payload: t,
			storeId: e,
			events: v
		});
		let i = S = Symbol();
		l().then(() => {
			S === i && (p = !0);
		}), m = !0, R(h, n, r.state.value[e]);
	}
	let w = s ? function() {
		let { state: e } = n, t = e ? e() : {};
		this.$patch((e) => {
			K(e, t);
		});
	} : I, T = (t, n = "") => {
		if (B in t) return t[V] = n, t;
		let i = function() {
			y(r);
			let n = Array.from(arguments), a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s;
			R(_, {
				args: n,
				name: i[V],
				store: D,
				after: function(e) {
					a.add(e);
				},
				onError: function(e) {
					o.add(e);
				}
			});
			try {
				s = t.apply(this && this.$id === e ? this : D, n);
			} catch (e) {
				throw R(o, e), e;
			}
			return s instanceof Promise ? s.then((e) => (R(a, e), e)).catch((e) => (R(o, e), Promise.reject(e))) : (R(a, s), s);
		};
		return i[B] = !0, i[V] = n, i;
	}, E = {
		_p: r,
		$id: e,
		$onAction: L.bind(null, _),
		$patch: C,
		$reset: w,
		$subscribe(t, n = {}) {
			if (h.has(t)) return I;
			let i = L(h, t, n.detached, () => a()), a = c.run(() => g(() => r.state.value[e], (r) => {
				(n.flush === "sync" ? m : p) && t({
					storeId: e,
					type: "direct",
					events: v
				}, r);
			}, K({}, d, n)));
			return i;
		},
		$dispose: function() {
			c.stop(), h.clear(), _.clear(), r._s.delete(e);
		}
	}, D = ee(E);
	r._s.set(e, D);
	let O = (r._a && r._a.runWithContext || z)(() => r._e.run(() => (c = b()).run(() => t({ action: T }))));
	for (let t in O) {
		let n = O[t];
		o(n) && !q(n) || a(n) ? s || (x && G(n) && (o(n) ? n.value = x[t] : (n instanceof Set || n instanceof Map ? n.clear() : Array.isArray(n) && (n.length = 0), H(n, x[t]))), r.state.value[e][t] = n) : typeof n == "function" && (O[t] = T(n, t), u.actions[t] = n);
	}
	return K(D, O), K(f(D), O), Object.defineProperty(D, "$state", {
		get: () => r.state.value[e],
		set: (e) => {
			C((t) => {
				K(t, e);
			});
		}
	}), r._p.forEach((e) => {
		let t = c.run(() => e({
			store: D,
			app: r._a,
			pinia: r,
			options: u
		}));
		K(D, t);
	}), x && s && n.hydrate && n.hydrate(D.$state, x), m = p = !0, D;
}
function Y(e, t, n) {
	let r, a = typeof t == "function";
	function o(n, o) {
		let s = w();
		return (n ||= s ? i(S, null) : null) && y(n), (n = v)._s.has(e) || (a ? J(e, t, r, n) : function(e, t, n, r) {
			let { state: i, actions: a, getters: o } = t, s = n.state.value[e];
			return J(e, function() {
				return s || (n.state.value[e] = i ? i() : {}), K(m(n.state.value[e]), a, Object.keys(o || {}).reduce((t, r) => (t[r] = c(_(() => {
					y(n);
					let t = n._s.get(e);
					return o[r].call(t, t);
				})), t), {}));
			}, t, n, r, !0);
		}(e, r, n)), n._s.get(e);
	}
	return r = a ? n : t, o.$id = e, o;
}
var X = "Store";
function Z(e) {
	X = e;
}
function Q(...e) {
	return e.reduce((e, t) => (e[t.$id + X] = function() {
		return t(this.$pinia);
	}, e), {});
}
function $(e, t) {
	return Array.isArray(t) ? t.reduce((t, n) => (t[n] = function() {
		return e(this.$pinia)[n];
	}, t), {}) : Object.keys(t).reduce((n, r) => (n[r] = function() {
		let n = e(this.$pinia), i = t[r];
		return typeof i == "function" ? i.call(this, n) : n[i];
	}, n), {});
}
var ne = $;
function re(e, t) {
	return Array.isArray(t) ? t.reduce((t, n) => (t[n] = function(...t) {
		return e(this.$pinia)[n](...t);
	}, t), {}) : Object.keys(t).reduce((n, r) => (n[r] = function(...n) {
		return e(this.$pinia)[t[r]](...n);
	}, n), {});
}
function ie(e, t) {
	return Array.isArray(t) ? t.reduce((t, n) => (t[n] = {
		get() {
			return e(this.$pinia)[n];
		},
		set(t) {
			return e(this.$pinia)[n] = t;
		}
	}, t), {}) : Object.keys(t).reduce((n, r) => (n[r] = {
		get() {
			return e(this.$pinia)[t[r]];
		},
		set(n) {
			return e(this.$pinia)[t[r]] = n;
		}
	}, n), {});
}
function ae(e) {
	let t = f(e), n = {};
	for (let r in t) {
		let i = t[r];
		i?.effect ? n[r] = _({
			get: () => e[r],
			set(t) {
				e[r] = t;
			}
		}) : (o(i) || a(i)) && (n[r] = p(e, r));
	}
	return n;
}
export { r as MutationType, F as acceptHMRUpdate, N as createPinia, Y as defineStore, P as disposePinia, t as getActivePinia, n as getStores, re as mapActions, ne as mapGetters, $ as mapState, Q as mapStores, ie as mapWritableState, S as piniaSymbol, y as setActivePinia, Z as setMapStoreSuffix, G as shouldHydrate, W as skipHydrate, ae as storeToRefs };
