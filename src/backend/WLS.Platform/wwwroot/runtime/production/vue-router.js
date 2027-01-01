import { computed as w, defineComponent as e, getCurrentInstance as cr, h as lr, inject as i, nextTick as a, onActivated as o, onDeactivated as s, onUnmounted as c, provide as l, reactive as u, shallowReactive as d, shallowRef as f, ssrContextKey as p, unref as m, watch as h } from "vue";
// node_modules/vue-router/dist/injectionSymbols-2bf5de2c.js
var g = (e) => e.startsWith("/");
function _(e) {
	return typeof e == "object" || "displayName" in e || "props" in e || "__vccOpts" in e;
}
function v(e) {
	return e.__esModule || e[Symbol.toStringTag] === "Module" || e.default && _(e.default);
}
var y = Object.assign;
function ee(e, t) {
	let n = {};
	for (let r in t) {
		let i = t[r];
		n[r] = x(i) ? i.map(e) : e(i);
	}
	return n;
}
var b = () => {}, x = Array.isArray;
function S(e, t) {
	let n = {};
	for (let r in e) n[r] = r in t ? t[r] : e[r];
	return n;
}
var C = Symbol(""), t = /* @__PURE__ */ function(e) {
	return e[e.aborted = 4] = "aborted", e[e.cancelled = 8] = "cancelled", e[e.duplicated = 16] = "duplicated", e;
}({});
function T(e, t) {
	return y(/* @__PURE__ */ Error(), {
		type: e,
		[C]: !0
	}, t);
}
function E(e, t) {
	return e instanceof Error && C in e && (t == null || !!(e.type & t));
}
var D = Symbol(""), O = Symbol(""), k = Symbol(""), A = Symbol(""), j = Symbol(""), M = Symbol(""), 
// node_modules/vue-router/dist/typeGuards-a487bc08.js
N = /#/g, te = /&/g, ne = /\//g, P = /=/g, F = /\?/g, I = /\+/g, L = /'/g, R = /%5B/g, z = /%5D/g, re = /%5E/g, B = /%60/g, V = /%7B/g, H = /%7C/g, U = /%7D/g, W = /%20/g;
function ie(e) {
	return e == null ? "" : encodeURI("" + e).replace(H, "|").replace(R, "[").replace(z, "]");
}
function ae(e) {
	return ie(e).replace(V, "{").replace(U, "}").replace(re, "^");
}
function G(e) {
	return ie(e).replace(I, "%2B").replace(W, "+").replace(N, "%23").replace(te, "%26").replace(L, "%27").replace(B, "`").replace(V, "{").replace(U, "}").replace(re, "^");
}
function oe(e) {
	return G(e).replace(P, "%3D");
}
function se(e) {
	return ie(e).replace(N, "%23").replace(F, "%3F");
}
function ce(e) {
	return se(e).replace(ne, "%2F");
}
function K(e) {
	if (e == null) return null;
	try {
		return decodeURIComponent("" + e);
	} catch {}
	return "" + e;
}
var le = /\/$/, ue = (e) => e.replace(le, "");
function q(e, t, n = "/") {
	let r, i = {}, a = "", o = "", s = t.indexOf("#"), c = t.indexOf("?");
	return (c = s >= 0 && c > s ? -1 : c) >= 0 && (r = t.slice(0, c), a = t.slice(c, s > 0 ? s : t.length), i = e(a.slice(1))), s >= 0 && (r ??= t.slice(0, s), o = t.slice(s, t.length)), r = function(e, t) {
		if (g(e)) return e;
		if (!e) return t;
		let n = t.split("/"), r = e.split("/"), i = r[r.length - 1];
		(i === ".." || i === ".") && r.push("");
		let a = n.length - 1, o, s;
		for (o = 0; o < r.length; o++) if ((s = r[o]) !== ".") {
			if (s === "..") a > 1 && a--;
			else break;
		}
		return n.slice(0, a).join("/") + "/" + r.slice(o).join("/");
	}(r ?? t, n), {
		fullPath: r + a + o,
		path: r,
		query: i,
		hash: K(o)
	};
}
function de(e, t) {
	let n = t.query ? e(t.query) : "";
	return t.path + (n && "?") + n + (t.hash || "");
}
function et(e, t) {
	return !t || !e.toLowerCase().startsWith(t.toLowerCase()) ? e : e.slice(t.length) || "/";
}
function J(e, t) {
	return (e.aliasOf || e) === (t.aliasOf || t);
}
function tt(e, t) {
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (var n in e) if (!nt(e[n], t[n])) return !1;
	return !0;
}
function nt(e, t) {
	return x(e) ? rt(e, t) : x(t) ? rt(t, e) : (e && e.valueOf()) === (t && t.valueOf());
}
function rt(e, t) {
	return x(t) ? e.length === t.length && e.every((e, n) => e === t[n]) : e.length === 1 && e[0] === t;
}
var Y = {
	path: "/",
	name: void 0,
	params: {},
	query: {},
	hash: "",
	fullPath: "/",
	matched: [],
	meta: {},
	redirectedFrom: void 0
};
function it(e) {
	let t = {};
	for (let n in Y) Object.defineProperty(t, n, {
		get: () => e.value[n],
		enumerable: !0
	});
	return d(t);
}
function at(e) {
	return typeof e == "string" || typeof e == "symbol";
}
// node_modules/vue-router/dist/RouterView-9b4182bc.js
var X = typeof document < "u";
function ot(e) {
	let t = i(k), n = i(A), r = w(() => {
		let n = m(e.to);
		return t.resolve(n);
	}), a = w(() => {
		let { matched: e } = r.value, { length: t } = e, i = e[t - 1], a = n.matched;
		if (!i || !a.length) return -1;
		let o = a.findIndex(J.bind(null, i));
		if (o > -1) return o;
		let s = ut(e[t - 2]);
		return t > 1 && ut(i) === s && a[a.length - 1].path !== s ? a.findIndex(J.bind(null, e[t - 2])) : o;
	}), o = w(() => a.value > -1 && function(e, t) {
		for (let n in t) {
			let r = t[n], i = e[n];
			if (x(r)) {
				if (!x(i) || i.length !== r.length || r.some((e, t) => e.valueOf() !== i[t].valueOf())) return !1;
			} else if (r !== i) return !1;
		}
		return !0;
	}(n.params, r.value.params)), s = w(() => a.value > -1 && a.value === n.matched.length - 1 && tt(n.params, r.value.params));
	return {
		route: r,
		href: w(() => r.value.href),
		isActive: o,
		isExactActive: s,
		navigate: function(n = {}) {
			if (lt(n)) {
				n.preventDefault?.();
				let r = t[m(e.replace) ? "replace" : "push"](m(e.to)).catch(b);
				return e.viewTransition && typeof document < "u" && "startViewTransition" in document && document.startViewTransition(() => r), r;
			}
			return Promise.resolve();
		}
	};
}
var st = /* @__PURE__ */ e({
	name: "RouterLink",
	compatConfig: { MODE: 3 },
	props: {
		to: {
			type: [String, Object],
			required: !0
		},
		replace: Boolean,
		activeClass: String,
		exactActiveClass: String,
		custom: Boolean,
		ariaCurrentValue: {
			type: String,
			default: "page"
		},
		viewTransition: Boolean
	},
	useLink: ot,
	setup(e, { slots: t }) {
		let n = u(ot(e)), { options: r } = i(k), a = w(() => ({
			[dt(e.activeClass, r.linkActiveClass, "router-link-active")]: n.isActive,
			[dt(e.exactActiveClass, r.linkExactActiveClass, "router-link-exact-active")]: n.isExactActive
		}));
		return () => {
			var r;
			let i = t.default && ((r = t.default(n)).length === 1 ? r[0] : r);
			return e.custom ? i : lr("a", {
				"aria-current": n.isExactActive ? e.ariaCurrentValue : null,
				href: n.href,
				onClick: n.navigate,
				class: a.value
			}, i);
		};
	}
}), ct = /\b_blank\b/i;
function lt(e, t = e.currentTarget) {
	return !(e.metaKey || e.altKey || e.ctrlKey || e.shiftKey || e.defaultPrevented || e.button || ct.test(t?.getAttribute?.("target") || ""));
}
function ut(e) {
	return e ? e.aliasOf ? e.aliasOf.path : e.path : "";
}
var dt = (e, t, n) => e ?? t ?? n;
function en(e, t, n) {
	(t.enterCallbacks && t.enterCallbacks[n] || []).forEach((t) => t(e));
}
function tn(e, t) {
	if (!e) return null;
	let n = e(t);
	return n.length === 1 ? n[0] : n;
}
var nn = /*#__PURE__*/ e({
	name: "RouterView",
	inheritAttrs: !1,
	props: {
		name: {
			type: String,
			default: "default"
		},
		route: Object
	},
	compatConfig: { MODE: 3 },
	setup(e, { attrs: t, slots: n }) {
		let [r, o, s, c, u] = function(e, t) {
			let n = i(j), r = w(() => e.route || n.value), a = i(O, 0), o = w(() => {
				let e = m(a), { matched: t } = r.value, n;
				for (; (n = t[e]) && !n.components;) e++;
				return e;
			}), s = w(() => r.value.matched[o.value]);
			l(O, w(() => o.value + 1)), l(D, s), l(j, r), l(A, it(r));
			let c = /* @__PURE__ */ new Set();
			l(M, c);
			let u = f(), d = Y;
			return h(() => [
				u.value,
				s.value,
				e.name
			], ([e, n, r], [i, a, o]) => {
				n && a && a !== n && e && e === i && (n.leaveGuards.size || (n.leaveGuards = a.leaveGuards), n.updateGuards.size || (n.updateGuards = a.updateGuards)), t && e && n && (!a || !J(n, a) || !i) && t(e, n, r);
			}, { flush: "post" }), [
				r,
				s,
				u,
				(e) => {
					if (d !== e && r.value === e) {
						let t = d;
						d = e;
						for (let n of c) n(e, t);
					}
				}
			];
		}(e, en), { app: d } = cr().appContext;
		return () => {
			let i = r.value, l = e.name, u = o.value, f = u && u.components[l];
			if (!f) return tn(n.default, {
				Component: f,
				route: i
			});
			let p = (e) => {
				u.instances && (u.instances[l] = s.value), a(() => {
					for (; !e.el && e.component;) e = e.component.subTree;
					e.el?.getRootNode() === d._container.getRootNode() && c(i);
				});
			}, m = u.props[l], h = m ? m === !0 ? i.params : typeof m == "function" ? m(i) : m : null, g = lr(f, y({}, h, t, {
				onVnodeUnmounted: (e) => {
					e.component.isUnmounted && u.instances && (u.instances[l] = null);
				},
				onVnodeMounted: p,
				onVnodeUpdated: p,
				ref: s
			}));
			return tn(n.default, {
				Component: g,
				route: i
			}) || g;
		};
	}
});
// node_modules/vue-router/dist/devtools-e9b65c50.js
function rn(e) {
	if (!e) {
		if (X) {
			let t = document.querySelector("base");
			e = t && t.getAttribute("href") || "/", e = e.replace(/^\w+:\/\/[^/]+/, "");
		} else e = "/";
	}
	return e[0] !== "/" && e[0] !== "#" && (e = "/" + e), ue(e);
}
var an = /^[^#]+#/;
function on(e, t) {
	return e.replace(an, "#") + t;
}
var sn = "vue-router:scroll", Z = /*#__PURE__*/ function() {
	try {
		return y({}, JSON.parse(sessionStorage[sn]));
	} catch {
		return {};
	}
}();
function cn() {
	try {
		sessionStorage[sn] = JSON.stringify(Z);
	} catch {}
}
function ln(e, t) {
	let n = history.state?.position ?? window.navigation?.currentEntry?.index;
	return (n == null ? -1 : n - t) + e;
}
function un(e, t = 0) {
	history.scrollRestoration === "manual" && (Z[ln(e, t)] = {
		left: window.scrollX,
		top: window.scrollY
	}, cn());
}
function dn(e, t = !1) {
	for (let n in Z) {
		let r = parseInt(n, 10);
		(r === e || !t && r > e) && delete Z[n];
	}
	cn();
}
function er(e, t) {
	let { pathname: n, search: r, hash: i } = t, a = e.indexOf("#");
	if (a > -1) {
		let t = i.includes(e.slice(a)) ? e.slice(a).length : 1, n = i.slice(t);
		return n[0] !== "/" && (n = "/" + n), et(n, "");
	}
	return et(n, e) + r + i;
}
function tr(e, t, n, r = !1) {
	return {
		back: e,
		current: t,
		forward: n,
		replaced: r,
		position: window.history.length
	};
}
function nr(e) {
	e = rn(e);
	let t = function(e) {
		let { history: t, location: n } = window, r = { value: er(e, n) }, i = { value: t.state };
		i.value || a(r.value, {
			back: null,
			current: r.value,
			forward: null,
			position: t.length - 1,
			replaced: !0
		}, !0);
		function a(r, a, o) {
			let s = e.indexOf("#"), c = s > -1 ? (n.host && document.querySelector("base") ? e : e.slice(s)) + r : "/." + e + r;
			try {
				t[o ? "replaceState" : "pushState"](a, "", c), i.value = a;
			} catch (e) {
				console.error(e), n[o ? "replace" : "assign"](c);
			}
		}
		return {
			location: r,
			state: i,
			push: function(e, n) {
				let o = y({}, i.value, t.state, { forward: e });
				a(o.current, o, !0), dn(o.position), un(o.current), a(e, y({}, tr(r.value, e, null), { position: o.position + 1 }, n), !1), r.value = e;
			},
			replace: function(e, n) {
				let o = y({}, t.state, tr(i.value.back, e, i.value.forward, !0), n, { position: i.value.position });
				a(e, o, !0), dn(o.position, !0), r.value = e;
			}
		};
	}(e), n = function(e, t, n, r) {
		let i = [], a = [], o = null, s = ({ state: a }) => {
			let s = er(e, location), c = n.value, l = t.value, u = 0;
			if (a) {
				if (n.value = s, t.value = a, o && o === c) {
					o = null;
					return;
				}
				u = l ? a.position - l.position : 0;
			} else t.value = y({}, l, {
				back: c,
				forward: null,
				position: l.position + 1
			}), r(s);
			i.forEach((e) => {
				e(n.value, c, {
					delta: u,
					type: "pop",
					direction: u ? u > 0 ? "forward" : "back" : ""
				});
			});
		};
		function c() {
			un(n.value);
		}
		return window.addEventListener("popstate", s), window.addEventListener("pagehide", c), {
			pauseListeners: function() {
				o = n.value;
			},
			listen: function(e) {
				i.push(e);
				let t = () => {
					let t = i.indexOf(e);
					t > -1 && i.splice(t, 1);
				};
				return a.push(t), t;
			},
			destroy: function() {
				for (let e of a) e();
				a = [], window.removeEventListener("popstate", s), window.removeEventListener("pagehide", c);
			}
		};
	}(e, t.state, t.location, t.replace), r = y({
		location: "",
		base: e,
		go: function(e, t = !0) {
			t || n.pauseListeners(), history.go(e);
		},
		createHref: on.bind(null, e)
	}, t, n);
	return Object.defineProperty(r, "location", {
		enumerable: !0,
		get: () => t.location.value
	}), Object.defineProperty(r, "state", {
		enumerable: !0,
		get: () => t.state.value
	}), r;
}
var rr = {
	type: 0,
	value: ""
}, ir = /[a-zA-Z0-9_]/;
function ar(e) {
	let t = {};
	if (e === "" || e === "?") return t;
	let n = (e[0] === "?" ? e.slice(1) : e).split("&");
	for (let e = 0; e < n.length; ++e) {
		let r = n[e].replace(I, " "), i = r.indexOf("="), a = K(i < 0 ? r : r.slice(0, i)), o = i < 0 ? null : K(r.slice(i + 1));
		if (a in t) {
			let e = t[a];
			x(e) || (e = t[a] = [e]), e.push(o);
		} else t[a] = o;
	}
	return t;
}
function or(e) {
	let t = "";
	for (let n in e) {
		let r = e[n];
		n = oe(n), r == null ? r !== void 0 && (t += (t.length ? "&" : "") + n) : (x(r) ? r.map((e) => e && G(e)) : [r && G(r)]).forEach((e) => {
			e !== void 0 && (t += (t.length ? "&" : "") + n, e != null && (t += "=" + e));
		});
	}
	return t;
}
function Q() {
	let e = [];
	return {
		add: function(t) {
			return e.push(t), () => {
				let n = e.indexOf(t);
				n > -1 && e.splice(n, 1);
			};
		},
		list: () => e.slice(),
		reset: function() {
			e = [];
		}
	};
}
// node_modules/vue-router/dist/navigationGuards-a8eb8303.js
function sr(e, t, n) {
	if (i(p, null)) return;
	let r = e.value;
	if (!r) return;
	let a = r, l = () => {
		a[t].delete(n);
	};
	c(l), s(l), o(() => {
		let r = e.value;
		r && (a = r), a[t].add(n);
	}), a[t].add(n);
}
function n(e) {
	sr(i(D, {}), "leaveGuards", e);
}
function r(e) {
	sr(i(D, {}), "updateGuards", e);
}
function $(e, t, n, r, i, a = (e) => e()) {
	let o = r && (r.enterCallbacks[i] = r.enterCallbacks[i] || []);
	return () => new Promise((s, c) => {
		let l = (e) => {
			e === !1 ? c(T(4, {
				from: n,
				to: t
			})) : e instanceof Error ? c(e) : typeof e == "string" || e && typeof e == "object" ? c(T(2, {
				from: t,
				to: e
			})) : (o && r.enterCallbacks[i] === o && typeof e == "function" && o.push(e), s());
		}, u = a(() => e.call(r ? r.instances[i] : void 0, t, n, l)), d = Promise.resolve(u);
		e.length < 3 && (d = d.then(l)), d.catch((e) => c(e));
	});
}
function ur(e, t) {
	return e.__vapor ? void 0 : (e.__vccOpts || e)[t];
}
function dr(e, t, n, r, i = (e) => e()) {
	let a = [];
	for (let o of e) for (let e in o.components) {
		let s = o.components[e];
		if (t === "beforeRouteEnter" || o.instances[e]) {
			if (_(s)) {
				let c = ur(s, t);
				c && a.push($(c, n, r, o, e, i));
			} else {
				let c = s();
				a.push(() => c.then((a) => {
					if (!a) throw Error(`Couldn't resolve component "${e}" at "${o.path}"`);
					let s = v(a) ? a.default : a;
					o.mods[e] = a, o.components[e] = s;
					let c = ur(s, t);
					return c && $(c, n, r, o, e, i)();
				}));
			}
		}
	}
	return a;
}
function ei(e) {
	return e.matched.every((e) => e.redirect) ? Promise.reject(/* @__PURE__ */ Error("Cannot load a route that redirects.")) : Promise.all(e.matched.map((e) => e.components && Promise.all(Object.keys(e.components).reduce((t, n) => {
		let r = e.components[n];
		return typeof r == "function" && !("displayName" in r) && t.push(r().then((t) => {
			if (!t) return Promise.reject(/* @__PURE__ */ Error(`Couldn't resolve component "${n}" at "${e.path}". Ensure you passed a function that returns a promise.`));
			let r = v(t) ? t.default : t;
			e.mods[n] = t, e.components[n] = r;
		})), t;
	}, [])))).then(() => e);
}
// node_modules/vue-router/dist/useApi-d90e6499.js
function ti() {
	return i(k);
}
function ni(e) {
	return i(A);
}
// node_modules/vue-router/dist/vue-router.js
function ri(e) {
	return (e = location.host ? e || location.pathname + location.search : "").includes("#") || (e += "#"), nr(e);
}
function ii(e = "") {
	let t = [], n = [["", {}]], r = 0;
	e = rn(e);
	function i(e, t = {}) {
		++r !== n.length && n.splice(r), n.push([e, t]);
	}
	function a(e, n, { direction: r, delta: i }) {
		let a = {
			direction: r,
			delta: i,
			type: "pop"
		};
		for (let r of t) r(e, n, a);
	}
	let o = {
		location: "",
		state: {},
		base: e,
		createHref: on.bind(null, e),
		replace(e, t) {
			n.splice(r--, 1), i(e, t);
		},
		push(e, t) {
			i(e, t);
		},
		listen(e) {
			return t.push(e), () => {
				let n = t.indexOf(e);
				n > -1 && t.splice(n, 1);
			};
		},
		destroy() {
			t = [], n = [["", {}]], r = 0;
		},
		go(e, t = !0) {
			let i = this.location, o = e < 0 ? "back" : "forward", s = r;
			r = Math.max(0, Math.min(r + e, n.length - 1)), e = r - s, t && e && a(this.location, i, {
				direction: o,
				delta: e
			});
		}
	};
	return Object.defineProperty(o, "location", {
		enumerable: !0,
		get: () => n[r][0]
	}), Object.defineProperty(o, "state", {
		enumerable: !0,
		get: () => n[r][1]
	}), o;
}
var ai = "[^/]+?", oi = {
	sensitive: !1,
	strict: !1,
	start: !0,
	end: !0
}, si = /[.+*?^${}()[\]/\\|]/g;
function ci(e, t) {
	let n = 0;
	for (; n < e.length && n < t.length;) {
		let r = t[n] - e[n];
		if (r) return r;
		n++;
	}
	return e.length < t.length ? e.length === 1 && e[0] === 80 ? -1 : 1 : e.length > t.length ? t.length === 1 && t[0] === 80 ? 1 : -1 : 0;
}
function li(e, t) {
	let n = 0, r = e.score, i = t.score;
	for (; n < r.length && n < i.length;) {
		let e = ci(r[n], i[n]);
		if (e) return e;
		n++;
	}
	if (Math.abs(i.length - r.length) === 1) {
		if (ui(r)) return 1;
		if (ui(i)) return -1;
	}
	return i.length - r.length;
}
function ui(e) {
	let t = e[e.length - 1];
	return e.length > 0 && t[t.length - 1] < 0;
}
var di = {
	strict: !1,
	end: !0,
	sensitive: !1
};
function ea(e, t, n) {
	let r = y(function(e, t) {
		let n = y({}, oi, t), r = [], i = n.start ? "^" : "", a = [], o = e.some((e) => e.some((e) => e.type === 1 && /\\[1-9k]/.test(e.regexp || "")));
		for (let t of e) {
			let e = t.length ? [] : [90];
			n.strict && !t.length && (i += "/");
			for (let r = 0; r < t.length; r++) {
				let s = t[r], c = 40 + (n.sensitive ? .25 : 0);
				if (s.type === 0) r || (i += "/"), i += s.value.replace(si, "\\$&"), c += 40;
				else if (s.type === 1) {
					let { value: e, repeatable: n, optional: l, regexp: u } = s;
					a.push({
						name: e,
						repeatable: n,
						optional: l
					});
					let d = u || ai;
					if (d !== ai) {
						c += 10;
						try {
							RegExp(`(${d})`);
						} catch (t) {
							throw Error(`Invalid custom RegExp for param "${e}" (${d}): ` + t.message);
						}
					}
					let f = n && d !== ".+" && d !== ".*" ? `((?:${d})(?:/(?:${d}))*)` : `(${d})`, p = t[r + 1], m = t[r + 2];
					o || u || n || !m || m.type !== 1 || m.regexp || p.type !== 0 || (f = `([^/](?:(?!${p.value.replace(si, "\\$&")})[^/])*)`), r || (f = l && t.length < 2 ? `(?:/${f})` : "/" + f), l && (f += "?"), i += f, c += 20, l && (c += -8), n && (c += -20), d === ".*" && (c += -50);
				}
				e.push(c);
			}
			r.push(e);
		}
		if (n.strict && n.end) {
			let e = r.length - 1;
			r[e][r[e].length - 1] += .7000000000000001;
		}
		n.strict || (i += "/?"), n.end ? i += "$" : n.strict && !i.endsWith("/") && (i += "(?:/|$)");
		let s = new RegExp(i, n.sensitive ? "" : "i");
		return {
			re: s,
			score: r,
			keys: a,
			parse: function(e) {
				let t = e.match(s), n = {};
				if (!t) return null;
				for (let e = 1; e < t.length; e++) {
					let r = t[e] || "", i = a[e - 1];
					n[i.name] = r && i.repeatable ? r.split("/") : r;
				}
				return n;
			},
			stringify: function(t) {
				let n = "", r = !1;
				for (let i of e) {
					r && n.endsWith("/") || (n += "/"), r = !1;
					for (let e of i) if (e.type === 0) n += e.value;
					else if (e.type === 1) {
						let { value: a, repeatable: o, optional: s } = e, c = a in t ? t[a] : "";
						if (x(c) && !o) throw Error(`Provided param "${a}" is an array but it is not repeatable (* or + modifiers)`);
						let l = x(c) ? c.join("/") : c;
						if (!l) {
							if (s) i.length < 2 && (n.endsWith("/") ? n = n.slice(0, -1) : r = !0);
							else throw Error(`Missing required param "${a}"`);
						}
						n += l;
					}
				}
				return n || "/";
			}
		};
	}(function(e) {
		if (!e) return [[]];
		if (e === "/") return [[rr]];
		if (!g(e)) throw Error(`Invalid path "${e}"`);
		function t(e) {
			throw Error(`ERR (${n})/"${l}": ${e}`);
		}
		let n = 0, r = n, i = [], a;
		function o() {
			a && i.push(a), a = [];
		}
		let s = 0, c, l = "", u = "";
		function d() {
			if (!l) return;
			let r = a[a.length - 1];
			if (r?.type === 1 && r.repeatable) throw /* @__PURE__ */ SyntaxError(`Invalid path "${e}"`);
			if (n === 0) a.push({
				type: 0,
				value: l
			});
			else if (n === 1 || n === 2 || n === 3) {
				if (a.length && (c === "*" || c === "+")) throw /* @__PURE__ */ SyntaxError(`Invalid path "${e}"`);
				a.push({
					type: 1,
					value: l,
					regexp: u,
					repeatable: c === "*" || c === "+",
					optional: c === "*" || c === "?"
				});
			} else t("Invalid state to consume buffer");
			l = "";
		}
		function f() {
			l += c;
		}
		for (; s < e.length;) switch (c = e[s++], n) {
			case 0:
				c === "\\" ? (r = n, n = 4) : c === "/" ? (l && d(), o()) : c === ":" ? (d(), n = 1) : f();
				break;
			case 4:
				f(), n = r;
				break;
			case 1:
				c === "(" ? n = 2 : ir.test(c) ? f() : (d(), n = 0, c !== "*" && c !== "?" && c !== "+" && s--);
				break;
			case 2:
				c === ")" ? u[u.length - 1] == "\\" ? u = u.slice(0, -1) + c : n = 3 : u += c;
				break;
			case 3:
				d(), n = 0, c !== "*" && c !== "?" && c !== "+" && s--, u = "";
				break;
			default: t("Unknown state");
		}
		return n === 2 && t(`Unfinished custom RegExp for param "${l}"`), d(), o(), i;
	}(e.path), n), {
		record: e,
		parent: t,
		children: [],
		alias: []
	});
	return t && !r.record.aliasOf == !t.record.aliasOf && t.children.push(r), r;
}
function ta(e, t) {
	let n = [], r = /* @__PURE__ */ new Map();
	function i(e, n, r) {
		let s = !r, c = ra(e);
		c.aliasOf = r && r.record;
		let l = S(t, e), u = [c];
		if ("alias" in e) {
			let t = typeof e.alias == "string" ? [e.alias] : e.alias;
			for (let e of t) u.push(ra(y({}, c, {
				components: r ? r.record.components : c.components,
				path: e,
				aliasOf: r ? r.record : c
			})));
		}
		let d, f;
		for (let t of u) {
			let { path: u } = t;
			if (n && !g(u)) {
				let e = n.record.path, r = e[e.length - 1] === "/" ? "" : "/";
				t.path = n.record.path + (u && r + u);
			}
			if (d = ea(t, n, l), r ? r.alias.push(d) : ((f ||= d) !== d && f.alias.push(d), s && e.name && !ia(d) && a(e.name)), oa(d) && o(d), c.children) {
				let e = c.children;
				for (let t = 0; t < e.length; t++) i(e[t], d, r && r.children[t]);
			}
			r ||= d;
		}
		return f ? () => {
			a(f);
		} : b;
	}
	function a(e) {
		if (at(e)) {
			let t = r.get(e);
			t && (r.delete(e), n.splice(n.indexOf(t), 1), t.children.forEach(a), t.alias.forEach(a));
		} else {
			let t = n.indexOf(e);
			t > -1 && (n.splice(t, 1), e.record.name && r.delete(e.record.name)), e.children.forEach(a), e.alias.forEach(a);
		}
	}
	function o(e) {
		let t = function(e, t) {
			let n = 0, r = t.length;
			for (; n !== r;) {
				let i = n + r >> 1;
				li(e, t[i]) < 0 ? r = i : n = i + 1;
			}
			let i = function(e) {
				let t = e;
				for (; t = t.parent;) if (oa(t) && li(e, t) === 0) return t;
			}(e);
			return i && (r = t.lastIndexOf(i, r - 1)), r;
		}(e, n);
		n.splice(t, 0, e), e.record.name && !ia(e) && r.set(e.record.name, e);
	}
	return t = S(di, t), e.forEach((e) => i(e)), {
		addRoute: i,
		resolve: function(e, t) {
			let i, a = {}, o, s;
			if ("name" in e && e.name) {
				if (!(i = r.get(e.name))) throw T(1, { location: e });
				s = i.record.name;
				let n = na(t.params, i.keys.filter((e) => !e.optional).concat(i.parent ? i.parent.keys.filter((e) => e.optional) : []).map((e) => e.name));
				a = y({}, n, e.params && na(e.params, i.keys.map((e) => e.name))), aa(i, a, n), o = i.stringify(a);
			} else if (e.path != null) o = e.path, (i = n.find((e) => e.re.test(o))) && (a = i.parse(o), s = i.record.name, i.keys.forEach((e) => {
				e.optional && !a[e.name] && delete a[e.name];
			}));
			else {
				if (!(i = t.name ? r.get(t.name) : n.find((e) => e.re.test(t.path)))) throw T(1, {
					location: e,
					currentLocation: t
				});
				s = i.record.name, a = y({}, t.params, e.params), aa(i, a, t.params), o = i.stringify(a);
			}
			let c = [], l = i;
			for (; l;) c.unshift(l.record), l = l.parent;
			return {
				name: s,
				path: o,
				params: a,
				matched: c,
				meta: c.reduce((e, t) => y(e, t.meta), {})
			};
		},
		removeRoute: a,
		clearRoutes: function() {
			n.length = 0, r.clear();
		},
		getRoutes: function() {
			return n;
		},
		getRecordMatcher: function(e) {
			return r.get(e);
		}
	};
}
function na(e, t) {
	let n = {};
	for (let r of t) r in e && (n[r] = e[r]);
	return n;
}
function ra(e) {
	let t = {
		path: e.path,
		redirect: e.redirect,
		name: e.name,
		meta: e.meta || {},
		aliasOf: e.aliasOf,
		beforeEnter: e.beforeEnter,
		props: function(e) {
			let t = {}, n = e.props || !1;
			if ("component" in e) t.default = n;
			else for (let r in e.components) t[r] = typeof n == "object" ? n[r] : n;
			return t;
		}(e),
		children: e.children || [],
		instances: {},
		leaveGuards: /* @__PURE__ */ new Set(),
		updateGuards: /* @__PURE__ */ new Set(),
		enterCallbacks: {},
		components: "components" in e ? e.components || null : e.component && { default: e.component }
	};
	return Object.defineProperty(t, "mods", { value: {} }), t;
}
function ia(e) {
	for (; e;) {
		if (e.record.aliasOf) return !0;
		e = e.parent;
	}
	return !1;
}
function aa(e, t, n) {
	for (let r in t) if (t[r] == null) {
		let i = e.keys.find((e) => e.name === r);
		i && !i.optional && r in n ? t[r] = n[r] : delete t[r];
	}
}
function oa({ record: e }) {
	return !!(e.name || e.components && Object.keys(e.components).length || e.redirect);
}
function sa(e) {
	let t = e.matcher || ta(e.routes, e), n = e.parseQuery || ar, r = e.stringifyQuery || or, i = e.history, o = Q(), s = Q(), c = Q(), l = f(Y), u = f(0), d = Y;
	X && e.scrollBehavior && "scrollRestoration" in history && (history.scrollRestoration = "manual");
	let p = ee.bind(null, (e) => "" + e), h = ee.bind(null, (e) => e == null ? e : ce(e)), g = ee.bind(null, K);
	function _(e, a) {
		if (u.value, typeof e == "string") {
			a ||= e.startsWith("/") ? Y : l.value;
			let r = q(n, e, a.path), o = t.resolve({ path: r.path }, a), s = i.createHref(r.fullPath);
			return y(r, o, {
				params: g(o.params),
				redirectedFrom: void 0,
				href: s
			});
		}
		a = y({}, a || (e.path != null && e.path.startsWith("/") && !("name" in e && e.name) ? Y : l.value));
		let o;
		e.path == null ? (o = y({}, e, { params: h(e.params) }), a.params = h(a.params)) : o = y({}, e, { path: q(n, e.path, a.path).path });
		let s = t.resolve(o, a), c = e.hash || "";
		s.params = p(g(s.params));
		let d = de(r, y({}, e, {
			hash: ae(c),
			path: s.path
		})), f = i.createHref(d);
		return y({
			fullPath: d,
			hash: c,
			query: r === or ? function(e) {
				let t = {};
				for (let n in e) {
					let r = e[n];
					r !== void 0 && (t[n] = x(r) ? r.map((e) => e == null ? null : "" + e) : r == null ? r : "" + r);
				}
				return t;
			}(e.query) : e.query || {}
		}, s, {
			redirectedFrom: void 0,
			href: f
		});
	}
	function v(e) {
		return typeof e == "string" ? q(n, e, l.value.path) : y({}, e);
	}
	function S(e, t) {
		if (d !== e) return T(8, {
			from: t,
			to: e
		});
	}
	function C(e) {
		return D(e);
	}
	function w(e, t) {
		let n = e.matched[e.matched.length - 1];
		if (n && n.redirect) {
			let { redirect: r } = n, i = typeof r == "function" ? r(e, t) : r;
			return typeof i == "string" && (i = i.includes("?") || i.includes("#") ? i = v(i) : { path: i }, i.params = {}), y({
				query: e.query,
				hash: e.hash,
				params: i.path == null ? e.params : {}
			}, i);
		}
	}
	function D(e, t) {
		let n = d = _(e), i = l.value, a = e.state, o = e.force, s = e.replace === !0, c = w(n, i);
		if (c) return D(y(v(c), {
			state: typeof c == "object" ? y({}, a, c.state) : a,
			force: o,
			replace: s
		}), t || n);
		let u = n, f;
		return u.redirectedFrom = t, !o && function(e, t, n) {
			let r = t.matched.length - 1, i = n.matched.length - 1;
			return r > -1 && r === i && J(t.matched[r], n.matched[i]) && tt(t.params, n.params) && e(t.query) === e(n.query) && t.hash === n.hash;
		}(r, i, n) && (f = T(16, {
			to: u,
			from: i
		}), re(i, i)), (f ? Promise.resolve(f) : N(u, i)).catch((e) => E(e) ? E(e, 2) ? e : z(e) : R(e, u, i)).then((e) => {
			if (e) {
				if (E(e, 2)) return D(y({ replace: s }, v(e.to), {
					state: typeof e.to == "object" ? y({}, a, e.to.state) : a,
					force: o
				}), t || u);
			} else e = ne(u, i, !0, s, a);
			return te(u, i, e), e;
		});
	}
	function O(e, t) {
		let n = S(e, t);
		return n ? Promise.reject(n) : Promise.resolve();
	}
	function M(e) {
		let t = H.values().next().value;
		return t && typeof t.runWithContext == "function" ? t.runWithContext(e) : e();
	}
	function N(e, t) {
		let n, [r, i, a] = function(e, t) {
			let n = [], r = [], i = [], a = Math.max(t.matched.length, e.matched.length);
			for (let o = 0; o < a; o++) {
				let a = t.matched[o];
				a && (e.matched.find((e) => J(e, a)) ? r.push(a) : n.push(a));
				let s = e.matched[o];
				s && (t.matched.find((e) => J(e, s)) || i.push(s));
			}
			return [
				n,
				r,
				i
			];
		}(e, t);
		n = dr(r.reverse(), "beforeRouteLeave", e, t);
		for (let i of r) i.leaveGuards.forEach((r) => {
			n.push($(r, e, t));
		});
		let c = O.bind(null, e, t);
		return n.push(c), W(n).then(() => {
			n = [];
			for (let r of o.list()) n.push($(r, e, t));
			return n.push(c), W(n);
		}).then(() => {
			n = dr(i, "beforeRouteUpdate", e, t);
			for (let r of i) r.updateGuards.forEach((r) => {
				n.push($(r, e, t));
			});
			return n.push(c), W(n);
		}).then(() => {
			n = [];
			for (let r of a) if (r.beforeEnter) {
				if (x(r.beforeEnter)) for (let i of r.beforeEnter) n.push($(i, e, t));
				else n.push($(r.beforeEnter, e, t));
			}
			return n.push(c), W(n);
		}).then(() => (e.matched.forEach((e) => e.enterCallbacks = {}), n = dr(a, "beforeRouteEnter", e, t, M), n.push(c), W(n))).then(() => {
			n = [];
			for (let r of s.list()) n.push($(r, e, t));
			return n.push(c), W(n);
		}).catch((e) => E(e, 8) ? e : Promise.reject(e));
	}
	function te(e, t, n) {
		c.list().forEach((r) => M(() => r(e, t, n)));
	}
	function ne(e, t, n, r, a) {
		let o = S(e, t);
		if (o) return o;
		let s = t === Y, c = X && (s || !n) && function(e) {
			let t = ln(e, 0), n = Z[t];
			return delete Z[t], cn(), n;
		}(e.fullPath);
		n && (r || s ? i.replace(e.fullPath, a) : i.push(e.fullPath, a)), l.value = e, re(e, t, c), z();
	}
	let P, F = Q(), I = Q(), L;
	function R(e, t, n) {
		z(e);
		let r = I.list();
		return r.length ? r.forEach((r) => r(e, t, n)) : console.error(e), Promise.reject(e);
	}
	function z(e) {
		return L || (L = !e, P ||= i.listen((e, t, n) => {
			if (!U.listening) return;
			let r = _(e), a = w(r, U.currentRoute.value);
			if (a) {
				D(y(a, {
					replace: !0,
					force: !0
				}), r).catch(b);
				return;
			}
			d = r;
			let o = l.value;
			X && n.delta && un(o.fullPath, n.delta), N(r, o).catch((e) => E(e, 12) ? e : E(e, 2) ? (D(y(v(e.to), { force: !0 }), r).then((e) => {
				E(e, 20) && !n.delta && n.type === "pop" && i.go(-1, !1);
			}).catch(b), Promise.reject()) : (n.delta && i.go(-n.delta, !1), R(e, r, o))).then((e) => {
				(e ||= ne(r, o, !1)) && (n.delta && !E(e, 8) ? i.go(-n.delta, !1) : n.type === "pop" && E(e, 20) && i.go(-1, !1)), te(r, o, e);
			}).catch(b);
		}), F.list().forEach(([t, n]) => e ? n(e) : t()), F.reset()), e;
	}
	function re(t, n, r) {
		let { scrollBehavior: i } = e;
		return !X || !i ? Promise.resolve() : a().then(() => i(t, n, r || null)).then((e) => t === l.value && e && function(e) {
			let t;
			if ("el" in e) {
				let n = e.el, r = typeof n == "string" && n.startsWith("#"), i = typeof n == "string" ? r ? document.getElementById(n.slice(1)) : document.querySelector(n) : n;
				if (!i) return;
				t = function(e, t) {
					let n = document.documentElement.getBoundingClientRect(), r = e.getBoundingClientRect();
					return {
						behavior: t.behavior,
						left: r.left - n.left - (t.left || 0),
						top: r.top - n.top - (t.top || 0)
					};
				}(i, e);
			} else t = e;
			"scrollBehavior" in document.documentElement.style ? window.scrollTo(t) : window.scrollTo(t.left == null ? window.scrollX : t.left, t.top == null ? window.scrollY : t.top);
		}(e)).catch((e) => t === l.value && R(e, t, n));
	}
	let B = (e) => i.go(e), V, H = /* @__PURE__ */ new Set(), U = {
		currentRoute: l,
		listening: !0,
		addRoute: function(e, n) {
			let r, i;
			at(e) ? (r = t.getRecordMatcher(e), i = n) : i = e;
			let a = t.addRoute(i, r);
			return u.value++, () => {
				a(), u.value++;
			};
		},
		removeRoute: function(e) {
			let n = t.getRecordMatcher(e);
			n && (t.removeRoute(n), u.value++);
		},
		clearRoutes: function() {
			t.clearRoutes(), u.value++;
		},
		hasRoute: function(e) {
			return !!t.getRecordMatcher(e);
		},
		getRoutes: function() {
			return t.getRoutes().map((e) => e.record);
		},
		resolve: _,
		options: e,
		push: C,
		replace: function(e) {
			return C(y(v(e), { replace: !0 }));
		},
		go: B,
		back: () => B(-1),
		forward: () => B(1),
		beforeEach: o.add,
		beforeResolve: s.add,
		afterEach: c.add,
		onError: I.add,
		isReady: function() {
			return L && l.value !== Y ? Promise.resolve() : new Promise((e, t) => {
				F.add([e, t]);
			});
		},
		install(e) {
			e.vapor || (e.component("RouterLink", st), e.component("RouterView", nn)), e.config.globalProperties.$router = U, Object.defineProperty(e.config.globalProperties, "$route", {
				enumerable: !0,
				get: () => m(l)
			}), X && !V && l.value === Y && (V = !0, C(i.location).catch((e) => {})), e.provide(k, U), e.provide(A, it(l)), e.provide(j, l);
			let t = e.unmount;
			H.add(e), e.unmount = function() {
				H.delete(e), H.size < 1 && (d = Y, P && P(), P = null, l.value = Y, V = !1, L = !1), t();
			};
		}
	};
	function W(e) {
		return e.reduce((e, t) => e.then(() => M(t)), Promise.resolve());
	}
	return U;
}
export { t as NavigationFailureType, st as RouterLink, nn as RouterView, Y as START_LOCATION, K as _decode, ae as _encodeHash, ce as _encodeParam, se as _encodePath, oe as _encodeQueryKey, G as _encodeQueryValue, J as _isSameRouteRecord, q as _parseURL, lt as _shouldHandleLinkClick, de as _stringifyURL, et as _stripBase, ii as createMemoryHistory, sa as createRouter, ta as createRouterMatcher, ri as createWebHashHistory, nr as createWebHistory, E as isNavigationFailure, ei as loadRouteLocation, D as matchedRouteKey, n as onBeforeRouteLeave, r as onBeforeRouteUpdate, ar as parseQuery, A as routeLocationKey, k as routerKey, j as routerViewLocationKey, or as stringifyQuery, ot as useLink, ni as useRoute, ti as useRouter, O as viewDepthKey };
