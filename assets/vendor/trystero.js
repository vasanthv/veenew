/*! trystero v0.27.1 | MIT License | https://github.com/dmotz/trystero */
// node_modules/@trystero-p2p/core/dist/primitives.mjs
var gc = /*@__PURE__*/ new TextEncoder(), tl = /*@__PURE__*/ new TextDecoder(), o0 = "Trystero", u0 = "trystero", i = (e, t) => `${u0}:${e}:v${t}`, a = /*@__PURE__*/ Symbol.for(`${u0}.socketInitialFailure`), o = /*@__PURE__*/ Symbol.for(`${u0}.slot`), s = (e) => /* @__PURE__ */ Error(`${o0}: ${e}`), c = (e) => {
	throw s(e);
}, l = JSON.stringify, u = (e) => {
	try {
		return JSON.parse(e);
	} catch {
		throw s(`failed to parse JSON (${e.length} bytes)`);
	}
}, d = (e) => gc.encode(e), f = (e) => {
	let t = 0;
	for (let n = 0; n < e.length; n++) {
		let r = e.charCodeAt(n);
		r < 128 ? t += 1 : r < 2048 ? t += 2 : r >= 55296 && r <= 56319 && n + 1 < e.length && (e.charCodeAt(n + 1) & 64512) == 56320 ? (t += 4, n++) : t += 3;
	}
	return t;
}, p = (e) => tl.decode(e), m = {
	alphabet: "base64url",
	omitPadding: !0
}, h = { alphabet: "base64url" }, g = Uint8Array.prototype.toBase64, _ = Uint8Array.fromBase64, v = typeof g == "function" ? (e) => g.call(e, m) : (e) => {
	let t = "";
	for (let n = 0; n < e.byteLength; n++) t += String.fromCharCode(e[n]);
	return btoa(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}, y = typeof _ == "function" ? (e) => _(e, h) : (e) => {
	let t = e.replace(/-/g, "+").replace(/_/g, "/"), n = atob(t + "=".repeat((4 - t.length % 4) % 4)), r = new Uint8Array(n.length);
	for (let e = 0; e < n.length; e++) r[e] = n.charCodeAt(e);
	return r;
}, b = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz", x = /^[A-Za-z0-9_-]+$/, S = (e) => {
	let t = 0n;
	for (let n of e) t = t << 8n | BigInt(n);
	return t;
}, C = (e, t) => {
	if (e.byteLength !== t.byteLength) return !1;
	for (let n = 0; n < e.byteLength; n++) if (e[n] !== t[n]) return !1;
	return !0;
}, w = (e) => {
	let t = d(e), n = 0x811c9dc5;
	for (let e = 0; e < t.byteLength; e++) n = Math.imul(n ^ t[e], 16777619);
	return n ^= n >>> 16, n = Math.imul(n, 0x85ebca6b), n ^= n >>> 13, ((n = Math.imul(n, 0xc2b2ae35)) ^ n >>> 16) >>> 0;
}, T = (e = 4096) => {
	let t = /* @__PURE__ */ new Map();
	return {
		get size() {
			return t.size;
		},
		get: (e) => {
			if (!t.has(e)) return;
			let n = t.get(e);
			return t.delete(e), t.set(e, n), n;
		},
		has: (e) => t.has(e),
		set: (n, r) => {
			if (t.has(n)) t.delete(n);
			else if (t.size >= e) {
				let e = t.keys().next().value;
				e !== void 0 && t.delete(e);
			}
			t.set(n, r);
		},
		delete: (e) => t.delete(e),
		clear: () => t.clear(),
		keys: () => [...t.keys()],
		entries: () => [...t.entries()]
	};
}, 
// node_modules/@trystero-p2p/core/dist/emitter.mjs
E = () => {}, D = (e, t) => console.error(`${o0} ${e} error:`, t), O = (e, t) => {
	let n = /* @__PURE__ */ new Set(), r = 0, i = (t, n) => {
		try {
			let r = t(...n);
			r && typeof r.then == "function" && Promise.resolve(r).catch((t) => D(e, t));
		} catch (t) {
			D(e, t);
		}
	};
	return [
		(a, o, l) => {
			if (typeof a != "function") throw s(`${e.endsWith("handler") ? e : `${e} handler`} must be a function`);
			let u = o?.signal;
			if (u?.aborted) return E;
			let d = !!o?.once, f = u ? new AbortController() : null, p, m = () => {
				switch (p.phase) {
					case "closed": return;
					case "replaying": {
						let e = p.abortCleanup;
						p = { phase: "closed" }, e?.abort();
						return;
					}
					case "live": {
						let { entry: e, abortCleanup: r } = p;
						p = { phase: "closed" }, r?.abort(), n.delete(e) && n.size === 0 && t?.(!1);
						return;
					}
					default: c(p);
				}
			}, h = [(...e) => {
				p.phase === "live" && (d && m(), i(a, e));
			}, m], g = () => {
				switch (p.phase) {
					case "replaying": {
						if (p.epoch !== r) {
							m();
							return;
						}
						let e = n.size === 0;
						p = {
							phase: "live",
							entry: h,
							abortCleanup: p.abortCleanup
						}, n.add(h), e && t?.(!0);
						return;
					}
					case "live":
					case "closed": return;
					default: c(p);
				}
			};
			if (p = {
				phase: "replaying",
				epoch: r,
				abortCleanup: f
			}, f && u && u.addEventListener("abort", m, {
				once: !0,
				signal: f.signal
			}), o?.replay && l) {
				let e = () => p;
				for (let t of l()) {
					let n = e();
					if (n.phase !== "replaying" || n.epoch !== r) {
						m();
						break;
					}
					d && m(), i(a, t);
				}
			}
			return g(), m;
		},
		(...e) => {
			for (let t of Array.from(n)) t[0](...e);
		},
		() => {
			r++;
			for (let e of Array.from(n)) e[1]();
		},
		() => n.size > 0
	];
}, k = (e, t) => {
	let n = null;
	return [
		(r, i) => {
			if (typeof r != "function") throw s(`${e} handler must be a function`);
			let a = i?.signal;
			if (a?.aborted) return E;
			if (n) throw s(`${e} handler already registered; unsubscribe first`);
			let o = !!i?.once, c = a ? new AbortController() : null, l = !0, u = () => {
				l && (l = !1, c?.abort(), n?.[1] === u && (n = null, t?.(null)));
			}, d = ((...e) => {
				if (l) return o && u(), r(...e);
			});
			return n = [d, u], c && a && a.addEventListener("abort", u, {
				once: !0,
				signal: c.signal
			}), t?.(d), u;
		},
		() => n?.[0] ?? null,
		() => n?.[1]()
	];
}, 
// node_modules/@trystero-p2p/core/dist/utils.mjs
A = (e, t) => {
	for (let n of t) {
		let t = e[n];
		Object.defineProperty(e, n, {
			get: () => t,
			set: () => {
				throw TypeError(`${o0}: ${n} is a method; call ${n}(handler), which returns an unsubscribe function`);
			},
			enumerable: !0,
			configurable: !0
		});
	}
	return e;
}, j = `__${u0}Auth`, M = (e, t) => e < t ? -1 : +(e > t), N = (e) => console.warn(`${o0}: ${e}`), P = (e, t) => console.error(`${o0} ${e} error:`, t), F = (e) => P("action handler", e), I = "peer disconnected", L = /*@__PURE__*/ s(I), R = "peer banned", z = /*@__PURE__*/ s(R), ee = /*@__PURE__*/ s("peer left room"), te = /*@__PURE__*/ s("room left"), ne = "room full", B = /*@__PURE__*/ s(ne), V = "operation aborted", H = "insufficient authority", U = /*@__PURE__*/ s("invalid ECDSA P-256 public key"), re = (e) => s(`${e} must be a positive safe integer`), ie = (e) => s(`${e} requires roles() in joinRoom config`), ae = /*@__PURE__*/ ie("self-certifying room ID"), oe = (e) => s(`action type "${e}" cannot be redefined`), W = (e) => `invalid action ${e}`, se = (e) => `no active peer with id ${e}`, ce = (e) => s(`${e} is required`), { floor: le } = Math, ue = (e, t) => Array(e).fill(void 0).map(t), de = 248, fe = (e) => {
	if (e <= 0) return "";
	let t = new Uint8Array(Math.ceil(e * 1.15) + 4), n = "";
	for (; n.length < e;) {
		crypto.getRandomValues(t);
		for (let r = 0; r < t.byteLength && n.length < e; r++) {
			let e = t[r];
			e < de && (n += b[e % 62]);
		}
	}
	return n;
}, pe = /*@__PURE__*/ Promise.all.bind(Promise), me = typeof window < "u", he = Object.entries, ge = Object.fromEntries, _e = Object.keys, et = Object.values, G = () => {}, tt = "candidate", K = (e) => (e != null && clearTimeout(e), null), q = (e) => {
	e?.unref?.();
}, nt = (e, t) => e instanceof Error && e.message ? e.message : typeof e == "string" && e ? e : l(e ?? t), rt = (e, t) => e instanceof Error ? e : s(nt(e, t)), it = (...e) => l(e), at = (e, t) => {
	let n = [...e], r = (Math.trunc(t) || 1) >>> 0, i = () => {
		r = r + 0x6d2b79f5 >>> 0;
		let e = Math.imul(r ^ r >>> 15, 1 | r);
		return (((e = e + Math.imul(e ^ e >>> 7, 61 | e) ^ e) ^ e >>> 14) >>> 0) / 4294967296;
	}, a = n.length;
	for (; a;) {
		let e = le(i() * a--), t = n[a];
		n[a] = n[e], n[e] = t;
	}
	return n;
}, ot = (e, t = 2 ** 53 - 1) => w(e) % t, st = /*@__PURE__*/ new WeakSet(), ct = (e) => ((e) => (st.add(e), e))(s(e)), lt = /* @__PURE__ */ RegExp("^[0-9A-Za-z]{22}$"), ut = /* @__PURE__ */ RegExp("^(.+)~([0-9A-Za-z]{22})$"), dt = (e) => {
	let t = ut.exec(e);
	return t?.[1] && t[2] ? [t[1], t[2]] : [e, null];
}, ft = (e) => {
	if (typeof Blob < "u" && e instanceof Blob) return [2, e];
	if (e instanceof ArrayBuffer || ArrayBuffer.isView(e)) return [2, e instanceof ArrayBuffer ? new Uint8Array(e) : new Uint8Array(e.buffer, e.byteOffset, e.byteLength)];
	let t = typeof e == "string";
	return [+!t, d(t ? e : l(e))];
}, pt = (e, t) => e.some(({ urls: e }) => [e].flat().some((e) => t.test(e))), J = (e) => !(!e || typeof e != "object" || Array.isArray(e)), mt = (e) => typeof e == "string" && e.length > 0, ht = (e) => typeof e == "number" && Number.isSafeInteger(e) && e > 0, gt = (e) => typeof e == "string" && e.length >= 64 && e.length <= 128, _t = (e) => J(e) && e.v === 1 && mt(e.certId) && mt(e.issuerPubKey) && mt(e.subUserId) && mt(e.appId) && mt(e.roomId) && Array.isArray(e.roles) && e.roles.length > 0 && e.roles.every(mt) && ht(e.seq) && ht(e.iat) && gt(e.sig), en = (e, t, n = 3e4) => {
	let r = T(e);
	return [
		(e) => {
			let i = Date.now(), a = r.get(e);
			return (!a || i - a[1] > n) && (a = [0, i], r.set(e, a)), ++a[0] >= t;
		},
		(e) => {
			r.delete(e);
		},
		(e) => {
			let i = r.get(e);
			return !!(i && Date.now() - i[1] <= n && i[0] >= t);
		}
	];
}, 
// node_modules/@trystero-p2p/core/dist/anti-entropy.mjs
tn = 2, Y = 1500, nn = 15e3, rn = 32, an = 1e4, on = (e) => e === void 0 || typeof e == "string" && e.length <= 512, sn = (e, t) => {
	let n = (0x811c9dc5 ^ t) >>> 0;
	for (let t = 0; t < e.length; t++) n ^= e.charCodeAt(t), n = Math.imul(n, 16777619) >>> 0;
	return n;
}, cn = (e) => e.phase === "in-flight" || e.phase === "completed", ln = ({ fanout: e = tn, pullTimeoutMs: t = Y, periodicIntervalMs: n = nn, maxPages: r = rn, canSync: i = () => !0, getDirectPeers: a, isPeerSendable: o, sendPull: s }) => {
	let l = crypto.getRandomValues(/* @__PURE__ */ new Uint32Array(1))[0], u = /* @__PURE__ */ new Map(), d = "active", f = 0, p = () => {
		let e = 0;
		for (let t of u.values()) t.phase === "completed" && e++;
		return e;
	}, m = () => {
		let e = 0;
		for (let t of u.values()) cn(t) && e++;
		return e;
	}, h = () => {
		for (let e of u.values()) if (e.phase === "in-flight") return !0;
		return !1;
	}, g = (e) => {
		let t = u.get(e);
		if (t) switch (t.phase) {
			case "in-flight":
				K(t.timer), u.delete(e);
				return;
			case "completed":
			case "cooldown":
				u.delete(e);
				return;
			default: c(t);
		}
	}, _ = (e, t) => {
		let n = u.get(e);
		return n?.phase === "cooldown" ? t >= n.until ? (u.delete(e), !1) : !0 : !1;
	}, v = (e = !0) => {
		let t = Date.now();
		return a().filter((n) => o(n) && (!e || !_(n, t))).map((e) => [e, sn(e, l)]).sort((e, t) => e[1] - t[1] || M(e[0], t[0])).map(([e]) => e);
	}, y = (t, n) => {
		let r = u.get(t);
		d !== "closed" && r?.phase === "in-flight" && r.pullId === n && (K(r.timer), o(t) ? u.set(t, {
			phase: "cooldown",
			until: Date.now() + an
		}) : u.delete(t), p() < e && S());
	}, b = (e, n) => {
		let r = setTimeout(() => y(e, n), t);
		return q(r), r;
	}, x = (e, t, n = 0, a = !1) => {
		if (d === "closed" || !i() || n >= r || !o(e)) return g(e), !1;
		let c = u.get(e);
		c?.phase === "in-flight" && K(c.timer);
		let l = Symbol(), f = b(e, l);
		return u.set(e, {
			phase: "in-flight",
			pullId: l,
			timer: f,
			pages: n + 1,
			staleDigest: a
		}), Promise.resolve().then(() => s(e, t)).catch(() => y(e, l)), !0;
	}, S = () => {
		if (d === "closed" || !i()) return;
		let t = m();
		for (let n of v()) {
			if (t >= e) break;
			!u.has(n) && x(n) && t++;
		}
	}, C = (e, t = !1) => {
		if (d === "closed" || !i()) return;
		let n = u.get(e);
		if (!n) x(e);
		else switch (n.phase) {
			case "in-flight":
				t && !n.staleDigest && u.set(e, {
					...n,
					staleDigest: !0
				});
				return;
			case "completed":
				t && x(e);
				return;
			case "cooldown":
				x(e);
				return;
			default: c(n);
		}
	}, w = (e, t) => {
		let n = u.get(e);
		d !== "closed" && n?.phase === "in-flight" && (t && n.pages < r ? x(e, t, n.pages, n.staleDigest) : (K(n.timer), n.staleDigest ? (u.delete(e), x(e)) : u.set(e, { phase: "completed" })));
	}, T = (e, t = !1) => {
		if (d === "closed") return;
		let n = u.get(e);
		n?.phase === "in-flight" ? n.staleDigest || u.set(e, {
			...n,
			staleDigest: !0
		}) : u.delete(e), t && C(e, !0), S();
	}, E = (t) => {
		g(t), d !== "closed" && p() < e && S();
	}, D = () => {
		d === "active" && a().length !== 0 && (d = "repull-queued", queueMicrotask(() => {
			if (d === "repull-queued" && (d = "active", i())) {
				for (let [e, t] of u) switch (t.phase) {
					case "completed":
						u.delete(e);
						break;
					case "in-flight":
						t.staleDigest || u.set(e, {
							...t,
							staleDigest: !0
						});
						break;
					case "cooldown": break;
					default: c(t);
				}
				S();
			}
		}));
	}, O = n > 0 ? setInterval(() => {
		if (d === "closed" || !i() || h()) return;
		let e = v();
		if (e.length === 0 && (e = v(!1)), e.length === 0) return;
		let t = e[f++ % e.length];
		x(t);
	}, n) : void 0;
	return q(O), {
		pullPeer: C,
		onSyncPage: w,
		onPeerJoined: T,
		onPeerDisconnected: E,
		scheduleRepull: D,
		isPullInFlight: (e) => u.get(e)?.phase === "in-flight",
		destroy: () => {
			d = "closed", O !== void 0 && clearInterval(O);
			for (let e of u.values()) e.phase === "in-flight" && K(e.timer);
			u.clear();
		}
	};
}, 
// node_modules/@trystero-p2p/core/dist/crypto.mjs
un = {
	name: "ECDSA",
	namedCurve: "P-256"
}, dn = {
	name: "ECDSA",
	hash: "SHA-256"
}, fn = "AES-GCM", pn = 12, mn = "HMAC", hn = 6e5, X = /*@__PURE__*/ new Uint8Array(32), gn = /*@__PURE__*/ d(i("room-aes", 3)), _n = /*@__PURE__*/ d(i("room-hmac", 3)), er = /*@__PURE__*/ T(4096), tr = /*@__PURE__*/ T(64), nr = 115792089210356248762697446949407573529996955224135760342422259061068512044369n, rr = nr >> 1n, ir = (e) => {
	if (e.byteLength !== 64) return e;
	let t = S(e.subarray(32, 64));
	if (t <= rr) return e;
	let n = e.slice(), r = nr - t;
	for (let e = 63; e >= 32; e--) n[e] = Number(r & 255n), r >>= 8n;
	return n;
}, ar = (e) => {
	if (e.byteLength !== 64) return !1;
	let t = S(e.subarray(0, 32)), n = S(e.subarray(32, 64));
	return t > 0n && t < nr && n > 0n && n <= rr;
}, Z = async (e) => new Uint8Array(await crypto.subtle.digest("SHA-256", typeof e == "string" ? d(e) : e)), or = async (e, t) => ir(new Uint8Array(await crypto.subtle.sign(dn, e, t))), Q = (e, t, n) => crypto.subtle.verify(dn, e, t, n), sr = async (e) => {
	let t = er.get(e);
	if (t !== void 0) return t;
	let n = v(await Z(e));
	return er.set(e, n), n;
}, cr = (e, t, n) => {
	let r = l([
		e,
		t,
		n
	]), a = tr.get(r);
	if (a) return a;
	let o = (async () => {
		let [r, a] = await Promise.all([crypto.subtle.importKey("raw", d(e), "PBKDF2", !1, ["deriveBits"]), Z(l([
			i("pbkdf2-master", 3),
			t,
			n
		]))]), o = new Uint8Array(await crypto.subtle.deriveBits({
			name: "PBKDF2",
			salt: a,
			iterations: hn,
			hash: "SHA-256"
		}, r, 256));
		try {
			let e = await crypto.subtle.importKey("raw", o, "HKDF", !1, ["deriveKey"]), [t, n] = await Promise.all([crypto.subtle.deriveKey({
				name: "HKDF",
				hash: "SHA-256",
				salt: X,
				info: gn
			}, e, {
				name: fn,
				length: 256
			}, !1, ["encrypt", "decrypt"]), crypto.subtle.deriveKey({
				name: "HKDF",
				hash: "SHA-256",
				salt: X,
				info: _n
			}, e, {
				name: mn,
				hash: "SHA-256",
				length: 256
			}, !1, ["sign", "verify"])]);
			return {
				aesKey: t,
				hmacKey: n
			};
		} finally {
			o.fill(0);
		}
	})();
	return o.catch(() => {
		tr.delete(r);
	}), tr.set(r, o), o;
}, lr = async (e, t, n) => {
	if (!e) {
		let e = await Z(l([
			i("room-aes", 3),
			t,
			n
		]));
		return crypto.subtle.importKey("raw", e, { name: fn }, !1, ["encrypt", "decrypt"]);
	}
	return (await cr(e, t, n)).aesKey;
}, ur = (e, t) => t === void 0 ? {
	name: fn,
	iv: e
} : {
	name: fn,
	iv: e,
	additionalData: d(t)
}, dr = async (e, t, n) => {
	let r = crypto.getRandomValues(new Uint8Array(pn)), i = new Uint8Array(await crypto.subtle.encrypt(ur(r, n), await e, d(t))), a = new Uint8Array(pn + i.byteLength);
	return a.set(r, 0), a.set(i, pn), v(a);
}, fr = async (e, t, n) => {
	if (typeof t != "string" || !x.test(t)) throw s("invalid ciphertext");
	let r = y(t);
	if (r.byteLength < 28 || v(r) !== t) throw s("invalid ciphertext");
	return p(await crypto.subtle.decrypt(ur(r.subarray(0, pn), n), await e, r.subarray(pn)));
}, 
// node_modules/@trystero-p2p/core/dist/identity-idb.mjs
pr = `${u0}:user_identity:v1:`, mr = `${u0}_identity_v1`, hr = "identities", gr = (e) => s(`IndexedDB ${e} failed`), _r = /*@__PURE__*/ d(i("idb-key-probe", 1)), ei = (e) => ({
	userId: e.userId,
	signPubJwk: e.signPubJwk,
	sign: (t) => or(e.privateKey, t)
}), ti = (e, t, n) => new Promise((r, i) => {
	let a = e.transaction(hr, "readwrite"), o, s = (e) => {
		switch (o.phase) {
			case "pending":
			case "staged":
				o = {
					phase: "staged",
					value: e
				};
				return;
			case "done": return;
			default: c(o);
		}
	}, l = (e) => {
		switch (o.phase) {
			case "pending":
			case "staged":
				o = { phase: "done" }, i(e instanceof Error ? e : a.error ?? gr(n));
				return;
			case "done": return;
			default: c(o);
		}
	};
	o = { phase: "pending" }, a.oncomplete = () => {
		switch (o.phase) {
			case "staged": {
				let { value: e } = o;
				o = { phase: "done" }, r(e);
				return;
			}
			case "pending":
				o = { phase: "done" }, i(gr(n));
				return;
			case "done": return;
			default: c(o);
		}
	}, a.onabort = () => l(a.error), a.onerror = (e) => l(e?.target?.error ?? a.error);
	try {
		t(a.objectStore(hr), s);
	} catch (e) {
		l(e);
	}
}), ni = async (e, t, n) => {
	if (!e || typeof e != "object" || !e.userId || !e.signPubJwk || !e.privateKey || !await t(e.userId, e.signPubJwk)) return !1;
	try {
		return await n(await or(e.privateKey, _r), _r, e.signPubJwk);
	} catch {
		return !1;
	}
}, ri = async (e, t) => {
	let n = `${pr}${e}`, r = async () => {
		let e = await new Promise((e, t) => {
			let n = indexedDB.open(mr, 1);
			n.onupgradeneeded = () => {
				let e = n.result;
				e.objectStoreNames.contains(hr) || e.createObjectStore(hr);
			}, n.onsuccess = () => e(n.result), n.onerror = () => t(n.error ?? gr("open"));
		});
		try {
			return await t(e);
		} finally {
			e.close();
		}
	}, i = typeof navigator < "u" ? navigator.locks : void 0;
	return typeof i?.request == "function" ? i.request(n, r) : r();
}, 
// node_modules/@trystero-p2p/core/dist/identity.mjs
ii = 62n, ai = 4096, oi = 2097152, si = 8192, ci = /*@__PURE__*/ d(i("identity-self-test", 1)), li = /*@__PURE__*/ s("invalid custom user identity; userId does not match signPubJwk"), ui = /*@__PURE__*/ s("invalid custom user identity; use \"local\", \"none\", loader, or importUserIdentity()"), di = /*@__PURE__*/ s("invalid custom user identity signature; sign() must return a valid 64-byte IEEE P1363 ECDSA P-256 SHA-256 signature"), fi = (e, t) => {
	let n = ii ** BigInt(t), r = S(e) % n, i = "";
	for (let e = 0; e < t; e++) i = b[Number(r % ii)] + i, r /= ii;
	return i;
}, pi = (e) => {
	let t, n;
	if (typeof e == "string") {
		if (e.length !== 87 || e[43] !== ".") return null;
		t = e.slice(0, 43), n = e.slice(44);
	} else {
		if (!e || typeof e != "object" || e.d !== void 0 || e.kty && e.kty !== "EC" || e.crv && e.crv !== "P-256" || typeof e.x != "string" || typeof e.y != "string" || !e.x || !e.y) return null;
		t = e.x, n = e.y;
	}
	try {
		let e = y(t), r = y(n);
		if (e.byteLength !== 32 || r.byteLength !== 32 || v(e) !== t || v(r) !== n) return null;
		let i = /* @__PURE__ */ new Uint8Array(65);
		return i[0] = 4, i.set(e, 1), i.set(r, 33), i;
	} catch {
		return null;
	}
}, mi = (e = "", t = "", n = "P-256", r = "EC") => ({
	crv: n,
	kty: r,
	x: e,
	y: t
}), hi = (e) => {
	if (typeof e == "object" && e) {
		let t = ta.get(e);
		if (t) return t.compactPub;
	}
	return pi(e) ? typeof e == "string" ? e : `${e.x}.${e.y}` : null;
}, gi = (e) => {
	let t = hi(e);
	if (!t) throw U;
	return t;
}, _i = (e) => typeof e == "string" && pi(e) ? mi(e.slice(0, 43), e.slice(44)) : null, ea = /*@__PURE__*/ T(), ta = /*@__PURE__*/ new WeakMap(), na = /* @__PURE__ */ new Map(), ra = (e) => {
	if (typeof e == "object" && e) {
		let t = ta.get(e);
		if (t) return t;
	}
	let t = hi(e);
	return t ? ea.get(t) : void 0;
}, ia = (e, t) => {
	if (typeof e == "object" && e) {
		let t = ta.get(e);
		if (t) return Promise.resolve(t);
	}
	let n = pi(e);
	if (!n) return Promise.resolve(null);
	let r = typeof e == "string" ? e.slice(0, 43) : e.x, a = typeof e == "string" ? e.slice(44) : e.y, o = `${r}.${a}`, s = ea.get(o);
	if (s) return Promise.resolve(s);
	let c = na.get(o);
	if (c) return c;
	let l = (async () => {
		try {
			let [e, s, c] = await Promise.all([
				t ? Promise.resolve(t) : crypto.subtle.importKey("raw", n, un, !1, ["verify"]),
				Z(`${i("pid", 1)}:${o}`),
				Z(`${i("uid", 1)}:${o}`)
			]), l = Object.freeze(mi(r, a)), u = {
				compactPub: o,
				cleanJwk: l,
				verifyKey: e,
				peerId: fi(s, 20),
				userId: fi(c, 22)
			};
			return ta.set(l, u), ea.set(o, u), u;
		} catch {
			return null;
		} finally {
			na.delete(o);
		}
	})();
	return na.set(o, l), l;
}, aa = (e) => typeof e == "string" && lt.test(e), oa = /*@__PURE__*/ (() => {
	let e = /* @__PURE__ */ new Map(), t = 0;
	return {
		get: (t) => {
			let n = e.get(t);
			return n !== void 0 && (e.delete(t), e.set(t, n)), n;
		},
		set: (n, r) => {
			let i = e.get(n);
			for (i !== void 0 && (t -= i.byteLength, e.delete(n)); e.size >= si || e.size > 0 && t + r.byteLength > oi;) {
				let n = e.keys().next().value;
				if (n === void 0) break;
				let r = e.get(n);
				r && (t -= r.byteLength), e.delete(n);
			}
			e.set(n, r), t += r.byteLength;
		}
	};
})(), sa = /* @__PURE__ */ new Map(), ca = (e, t, n) => {
	if (!e || e.byteLength !== 64) return !1;
	let r = ra(n);
	if (r && t.byteLength <= ai) {
		let n = oa.get(`${r.compactPub}:${v(e)}`);
		if (n) return C(n, t);
	}
	return la(e, t, n, r);
}, la = async (e, t, n, r) => {
	let i = r ?? await ia(n);
	if (!i) return !1;
	if (t.byteLength > ai) {
		if (!ar(e)) return !1;
		try {
			return await Q(i.verifyKey, e, t);
		} catch {
			return !1;
		}
	}
	let a = `${i.compactPub}:${v(e)}`, o = oa.get(a);
	if (o) return C(o, t);
	if (!ar(e)) return !1;
	let s = sa.get(a);
	if (s && C(s[0], t)) return s[1];
	let c = t.slice(), l = Q(i.verifyKey, e, c).then((e) => e ? (oa.set(a, c), sa.get(a)?.[1] === l && sa.delete(a), !0) : (sa.get(a)?.[1] === l && sa.delete(a), !1), () => (sa.get(a)?.[1] === l && sa.delete(a), !1));
	return sa.set(a, [c, l]), l;
}, ua = (e, t, n) => {
	let r = ra(t);
	return r ? r[n] === e : ia(t).then((t) => !!(t && t[n] === e));
}, da = (e, t) => aa(e) && ua(e, t, "userId"), fa = async (e) => {
	let t = await crypto.subtle.generateKey(un, e, ["sign", "verify"]), n = await crypto.subtle.exportKey("jwk", e ? t.privateKey : t.publicKey), r = await ia(mi(n.x, n.y), t.publicKey);
	if (!r) throw U;
	return [
		t,
		n,
		r
	];
}, pa = "__default__", ma = 8, ha = (e) => e || pa, ga = /*@__PURE__*/ new Map(), _a = /*@__PURE__*/ T(), eo = /*@__PURE__*/ T(), to = (e) => {
	let t = ga.get(e);
	return t || (t = {
		epoch: 0,
		inFlightLoad: null,
		opTail: Promise.resolve()
	}, ga.set(e, t)), t;
}, no = (e, t) => {
	let n = e.opTail.catch(G).then(t);
	return e.opTail = n.catch(G), n;
}, ro = 0, io = () => `c${++ro}`, ao = (e, t = "", n = to(e).epoch) => `${t}\0${n}\0${e}`, oo = (e, t) => {
	let n = ao(ha(e), t), r = _a.get(n);
	if (r) return r;
	let i = fa(!1).then(([e, , t]) => ({
		peerId: t.peerId,
		signPrivateKey: e.privateKey,
		signPublicKey: e.publicKey,
		signPubJwk: t.cleanJwk,
		sign: (t) => or(e.privateKey, t)
	}));
	return i.catch(() => {
		_a.get(n) === i && _a.delete(n);
	}), _a.set(n, i), i;
}, so = /* @__PURE__ */ new WeakMap(), co = /* @__PURE__ */ new WeakSet(), lo = async () => {
	let [e, , t] = await fa(!1);
	return {
		userId: t.userId,
		signPubJwk: t.cleanJwk,
		privateKey: e.privateKey
	};
}, uo = (e) => !!(e && typeof e == "object" && typeof e.userId == "string" && aa(e.userId) && e.signPubJwk && pi(e.signPubJwk) && typeof e.sign == "function"), fo = (e, t, n = e.signPubJwk) => {
	let r = co.has(e), i = {
		userId: e.userId,
		signPubJwk: n,
		sign: r ? e.sign : async (t) => ir(new Uint8Array(await e.sign(t))),
		persistence: t
	}, a = so.get(e);
	return a !== void 0 && so.set(i, a), r && co.add(i), i;
}, po = async (e) => {
	if (!uo(e)) throw ui;
	let t = await ia(e.signPubJwk);
	if (!t || t.userId !== e.userId) throw li;
	if (!co.has(e)) {
		let n;
		try {
			n = new Uint8Array(await e.sign(ci.slice()));
		} catch (e) {
			throw s(`custom user identity sign() failed startup check: ${e instanceof Error ? e.message : String(e)}`);
		}
		let r = ir(n);
		if (r.byteLength !== 64 || !await Q(t.verifyKey, r, ci)) throw di;
	}
	return fo(e, e.persistence ?? "custom", t.cleanJwk);
}, mo = () => {
	try {
		return typeof globalThis < "u" && "indexedDB" in globalThis && !!globalThis.indexedDB;
	} catch {
		return !1;
	}
}, ho = (e) => {
	let t = e?.identity;
	if (t !== void 0 && t !== "none" && t !== "local" && typeof t != "function") {
		if (uo(t)) {
			let e = ra(t.signPubJwk);
			if (e && e.userId !== t.userId) throw li;
		} else throw ui;
	}
}, go = (e, t = "", n = to(e).epoch) => {
	let r = ao(e, t, n), i = eo.get(r);
	if (i) return i;
	let a = lo().then((e) => {
		let t = ei(e);
		return co.add(t), t;
	}).then((e) => fo(e, "none"));
	return a.catch(() => {
		eo.get(r) === a && eo.delete(r);
	}), eo.set(r, a), a;
}, _o = /*@__PURE__*/ s("identity epoch superseded by clearUserIdentity"), es = (e, t, n) => {
	let r = no(t, async () => {
		if (t.epoch !== n) throw _o;
		let r = await ((e, t, n, r) => ri(e, async (i) => {
			let a = async (a) => await ni(a, n, r) ? a : ((e, t, n) => ti(e, (e, r) => {
				r(n), e.put(n, t);
			}, "put"))(i, e, await t()), o = await ((e, t) => new Promise((n, r) => {
				let i = e.transaction(hr, "readonly").objectStore(hr).get(t);
				i.onsuccess = () => n(i.result), i.onerror = () => r(i.error ?? gr("get"));
			}))(i, e);
			if (o !== void 0) return ei(await a(o));
			let [s, c] = await ((e, t, n) => ti(e, (e, r) => {
				let i = e.get(t);
				i.onsuccess = () => {
					let a = i.result;
					a === void 0 ? (r([n, !1]), e.add(n, t)) : r([a, !0]);
				};
			}, "add"))(i, e, await t());
			return ei(c ? await a(s) : s);
		}))(e, lo, da, ca);
		return co.add(r), fo(r, "local");
	}).finally(() => {
		t.inFlightLoad?.promise === r && (t.inFlightLoad = null);
	});
	return t.inFlightLoad = {
		epoch: n,
		promise: r
	}, r;
}, ts = async (e, t, n, r) => {
	let i = n?.identity;
	if (typeof i == "function") return po(await i({
		appId: e,
		roomId: t
	}));
	if (i !== void 0 && i !== "none" && i !== "local") return po(i);
	let a = ha(e), o = to(a);
	if ((i === "none" || i === "local" ? i : mo() ? "local" : "none") === "none") return go(a, r, o.epoch);
	if (!mo()) return N("IndexedDB unavailable; falling back to identity: 'none'"), go(a, r, o.epoch);
	for (let e = 0; e < ma; e++) {
		let e = o.epoch, t = o.inFlightLoad?.epoch === e ? o.inFlightLoad.promise : es(a, o, e);
		try {
			let n = await t;
			if (o.epoch === e) return n;
		} catch {
			if (o.epoch !== e) continue;
			return N("IndexedDB unavailable; falling back to identity: 'none'"), go(a, r, e);
		}
	}
	return go(a, r, o.epoch);
}, 
// node_modules/@trystero-p2p/core/dist/signed-record.mjs
ns = [0, 0], rs = 6e4, is = 1e4, as = 5e3, os = 64, ss = (e, t, n = 1) => l([i(e, n), ...t]), cs = (e) => Array.isArray(e) && e.length === 2 && ht(e[0]) && typeof e[1] == "number" && Number.isSafeInteger(e[1]) && e[1] >= 0, ls = (e, t) => e[0] - t[0] || e[1] - t[1], us = async (e, t) => {
	let n = d(t);
	return v(typeof e == "function" ? ir(await e(n)) : await or(e, n));
}, ds = (e, t, n) => {
	try {
		let r = ca(y(n), d(t), e);
		return typeof r == "boolean" ? r : r.catch(() => !1);
	} catch {
		return !1;
	}
}, fs = (e, t = 1e400) => {
	let n = /* @__PURE__ */ new Set(), r = (e, t) => {
		if (t > os) return null;
		if (e === null || typeof e == "boolean") return String(e);
		if (typeof e == "number") return Number.isFinite(e) ? l(e) : null;
		if (typeof e == "string") return l(e);
		if (typeof e != "object" || n.has(e)) return null;
		let i = Array.isArray(e);
		if (!i) {
			let t = Object.getPrototypeOf(e);
			if (t !== Object.prototype && t !== null) return null;
		}
		n.add(e);
		try {
			if (i) {
				let n = [];
				for (let i = 0; i < e.length; i++) {
					let a = r(e[i], t + 1);
					if (a === null) return null;
					n.push(a);
				}
				return `[${n.join(",")}]`;
			}
			let n = _e(e).sort(), a = [];
			for (let i = 0; i < n.length; i++) {
				let o = n[i], s = e[o];
				if (s === void 0) continue;
				let c = r(s, t + 1);
				if (c === null) return null;
				a.push(`${l(o)}:${c}`);
			}
			return `{${a.join(",")}}`;
		} finally {
			n.delete(e);
		}
	}, i = r(e, 0);
	if (i === null) return 0;
	let a = f(i);
	return a > t ? 1 : [i, a];
}, ps = (e) => {
	let t = fs(e);
	if (!Array.isArray(t)) throw s("value must be valid finite JSON");
	return t[0];
}, ms = (e = 0) => {
	let t = e, n = 0;
	return {
		peek: () => t,
		observe: (e, r = as) => {
			let i = Math.min(e, Date.now() + r);
			i > t && (t = i, n = 0);
		},
		next: (e = 0) => {
			let r = Date.now(), i = Math.max(r, t + 1, e), a = r + as;
			return i <= a ? t = i : a > t && (t = a), n = 0, i;
		},
		nextHlc: (e, r = ns, i = is) => {
			let a = Date.now(), o = Math.max(a, t, r[0]);
			if (o > a + i) throw s(`state clock skew exceeded for "${e}"`);
			let c = o > t && o > r[0] ? 0 : Math.max(o === t ? n : -1, o === r[0] ? r[1] : -1) + 1, l = a + as;
			return o <= l ? (t = o, n = c) : l > t && (t = l, n = 0), [o, c];
		}
	};
}, hs = (e, t, n = 512) => {
	let r = T(n);
	return {
		consume: (n, i = 1) => {
			let a = Date.now(), o = r.get(n);
			if (!o) return t < i ? !1 : (r.set(n, [t - i, a]), !0);
			let s = Math.max(0, a - o[1]) / 1e3;
			return s > 0 && (o[0] = Math.min(t, o[0] + s * e), o[1] = a), o[0] < i ? !1 : (o[0] -= i, !0);
		},
		delete: (e) => {
			r.delete(e);
		},
		clear: () => {
			r.clear();
		}
	};
}, 
// node_modules/@trystero-p2p/core/dist/relay-manager.mjs
{ min: gs } = Math, _s = 3333, ec = 6e4, tc = /*@__PURE__*/ s("relay socket closed"), nc = /*@__PURE__*/ T(256), rc = (e) => e.phase === "backoff-wait" || e.phase === "parked-offline", ic = /*@__PURE__*/ new Set(), ac = /*@__PURE__*/ new WeakMap(), oc = (e) => !!e.isClosed, sc = "auto", cc = !1, lc = null, uc = (e, t, n, r = !1) => e.relayConfig?.urls || (r ? at(t, ot(e.appId)) : t).slice(0, e.relayConfig?.redundancy ?? n), dc = () => {
	cc = !0, ic.forEach((e) => e[0]());
}, fc = () => {
	cc = !1, nc.clear(), ic.forEach((e) => e[1]());
}, pc = () => {
	if (lc || typeof addEventListener != "function") return;
	let e = new AbortController(), { signal: t } = e;
	addEventListener("online", fc, { signal: t }), addEventListener("offline", dc, { signal: t }), typeof document < "u" && typeof document.addEventListener == "function" && document.addEventListener("visibilitychange", () => {
		!cc && document.visibilityState === "visible" && fc();
	}, { signal: t }), lc = () => e.abort();
}, mc = (e) => {
	e.onopen = e.onclose = e.onmessage = null, e.close();
}, hc = (e, t, n) => {
	let r = {
		url: e,
		isClosed: !1,
		send: G
	}, i = /* @__PURE__ */ new Set(), o = {
		phase: "parked-offline",
		didOpen: !1
	}, l = (e) => {
		i.forEach((t) => t(e)), i.clear();
	}, u = () => {
		let { promise: e, resolve: t, reject: n } = Promise.withResolvers();
		return e.catch(G), Object.defineProperty(e, a, {
			value: () => o.phase === "open" || o.phase === "closed" || cc ? Promise.resolve(null) : o.phase === "backoff-wait" && o.attemptFailure ? Promise.resolve(o.attemptFailure) : new Promise((e) => {
				i.add(e);
			}),
			enumerable: !1,
			configurable: !0
		}), {
			promise: e,
			resolve: t,
			reject: n
		};
	}, d = u();
	r.ready = d.promise;
	let f = () => {
		d = u(), r.ready = d.promise;
	};
	sc === "auto" && pc();
	let p = (e) => e.phase === "open" || e.didOpen, m = () => {
		switch (o.phase) {
			case "closed":
			case "connecting":
			case "open": return;
			case "backoff-wait":
				if (clearTimeout(o.timer), cc) {
					o = {
						phase: "parked-offline",
						didOpen: o.didOpen
					};
					return;
				}
				break;
			case "parked-offline":
				if (cc) return;
				break;
			default: c(o);
		}
		let i = o.didOpen, a = new WebSocket(e);
		r.socket = a, r.url = a.url ?? e, o = {
			phase: "connecting",
			socket: a,
			didOpen: i
		}, a.onclose = () => {
			if (!((e) => e.phase === "connecting" || e.phase === "open")(o) || o.socket !== a) return;
			let t = o.phase === "open", n = p(o);
			if (r.send = G, t && f(), cc) {
				o = {
					phase: "parked-offline",
					didOpen: n
				}, t || l(null);
				return;
			}
			let i = t ? null : s(`failed to connect to relay ${r.url}`);
			i && l(i);
			let c = nc.get(e) ?? _s;
			nc.set(e, c);
			let u = setTimeout(m, Math.random() * c);
			nc.set(e, gs(c * 2, ec)), o = {
				phase: "backoff-wait",
				didOpen: n,
				timer: u,
				attemptFailure: i
			};
		}, a.onmessage = (e) => {
			try {
				t(String(e.data));
			} catch {}
		}, a.onopen = () => {
			if (o.phase !== "connecting" || o.socket !== a) return;
			let t = o.didOpen;
			o = {
				phase: "open",
				socket: a
			}, l(null), d.resolve(r), nc.set(e, _s), t && n?.();
		}, r.send = (e) => {
			a.readyState === 1 && a.send(e);
		};
	}, h = [() => {
		switch (o.phase) {
			case "closed":
			case "parked-offline": return;
			case "backoff-wait":
				clearTimeout(o.timer), o = {
					phase: "parked-offline",
					didOpen: o.didOpen
				}, l(null);
				return;
			case "connecting":
			case "open": {
				let e = o.phase === "open", t = p(o), n = o.socket;
				r.send = G, o = {
					phase: "parked-offline",
					didOpen: t
				}, e && f(), l(null), mc(n);
				return;
			}
			default: c(o);
		}
	}, () => {
		o.phase !== "closed" && (nc.set(e, _s), rc(o) && m());
	}];
	return ic.add(h), ac.set(r, () => {
		!cc && rc(o) && h[1]();
	}), r.close = () => {
		if (o.phase === "closed") return;
		let t = o;
		switch (r.isClosed = !0, r.send = G, o = { phase: "closed" }, l(null), d.reject(tc), ic.delete(h), ac.delete(r), nc.delete(e), t.phase) {
			case "parked-offline": break;
			case "backoff-wait":
				clearTimeout(t.timer);
				break;
			case "connecting":
			case "open":
				mc(t.socket);
				break;
			default: c(t);
		}
	}, cc || m(), r;
}, e = () => {
	let e = /* @__PURE__ */ new WeakMap();
	return { forRelay: (t) => {
		let n = e.get(t);
		return n || (n = Object.create(null), e.set(t, n)), n;
	} };
}, _c = /*@__PURE__*/ new WeakMap(), el = (e) => {
	if (e && typeof e == "object") {
		let t = _c.get(e);
		t && (_c.delete(e), t());
	}
}, t = (e, t, n, r) => {
	let i = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new WeakMap(), s = /* @__PURE__ */ new WeakMap(), c = /* @__PURE__ */ new WeakSet(), l = /* @__PURE__ */ new WeakMap(), u = n ?? oc, d = (e) => {
		let t = o.get(e);
		t !== void 0 && i.get(t) === e && i.delete(t);
		let n = l.get(e);
		n && (l.delete(e), ic.delete(n), ac.delete(e));
	};
	return {
		register: (e, t) => {
			let n = i.get(e);
			if (n && u(n) && (d(n), s.delete(n), n = void 0), n) ac.get(n)?.();
			else {
				let a = t();
				if (n = a, i.set(e, a), o.set(a, e), r) {
					sc === "auto" && pc();
					let e = [() => r(a, !1), () => r(a, !0)];
					l.set(a, e), ic.add(e), ac.set(a, () => {
						cc || r(a, !0);
					}), r(a, !cc);
				}
			}
			return n;
		},
		lease: (e, n) => {
			ac.get(e)?.(), s.set(e, (s.get(e) ?? 0) + 1);
			let r = Promise.resolve(n).then((e) => e);
			r.catch(G);
			let i = n[a];
			typeof i == "function" && Object.defineProperty(r, a, {
				value: i,
				enumerable: !1,
				configurable: !0
			});
			let o = !1;
			return _c.set(r, () => {
				if (o) return;
				o = !0;
				let n = s.get(e);
				!n || n <= 0 || (n > 1 ? s.set(e, n - 1) : (s.delete(e), d(e), !c.has(e) && !u(e) && (c.add(e), t?.(e))));
			}), r;
		},
		evict: d,
		getSockets: () => ge([...i.entries()].flatMap(([t, n]) => {
			let r = u(n) ? void 0 : e(n);
			return r ? [[t, r]] : [];
		}))
	};
}, 
// node_modules/@trystero-p2p/core/dist/data-limits.mjs
nl = 16384, rl = 65536, il = 17408, al = 1e4, ol = 12e4, 
// node_modules/@trystero-p2p/core/dist/action-wire.mjs
sl = 0, cl = 1, ll = 2, ul = 3, dl = 4, fl = 5, pl = 64, ml = 36, hl = 48, gl = 6, _l = 14, eu = nl - _l, tu = rl - _l, nu = 256 * 1024 ** 2, ru = 1024 ** 2, iu = 1024, au = 64, ou = 128, su = 8, cu = 32, lu = "payload exceeds receiver size limit", uu = W("payload"), du = 0, fu = 1, pu = 2, mu = {
	pending: {
		waiting: !0,
		reserved: !1,
		active: !1,
		admitted: !1
	},
	deciding: {
		waiting: !0,
		reserved: !1,
		active: !1,
		admitted: !1
	},
	queued: {
		waiting: !0,
		reserved: !1,
		active: !1,
		admitted: !0
	},
	accepted: {
		waiting: !1,
		reserved: !0,
		active: !0,
		admitted: !0
	},
	receiving: {
		waiting: !1,
		reserved: !0,
		active: !0,
		admitted: !0
	},
	buffered: {
		waiting: !1,
		reserved: !0,
		active: !1,
		admitted: !0
	},
	closed: {
		waiting: !1,
		reserved: !1,
		active: !1,
		admitted: !1
	}
}, hu = (e, t) => {
	let n = Object.assign(s(t), { kind: e });
	return e === "aborted" && (n.name = "AbortError"), n;
}, gu = (e) => {
	if (e?.aborted) throw hu("aborted", V);
}, _u = (e) => new DataView(e.buffer, e.byteOffset, e.byteLength), ed = (e, t, n = gl) => {
	let r = new Uint8Array(n);
	return r[0] = 3, r[1] = e, _u(r).setUint32(2, t), r;
}, td = (e, t, n) => {
	let r = () => {
		let i = ol - (Date.now() - e());
		if (i > 0) {
			let e = setTimeout(r, i);
			q(e), n(e);
		} else t();
	}, i = setTimeout(r, ol);
	return q(i), i;
}, nd = (e, t) => {
	let n;
	try {
		n = e();
	} catch {
		return t(!1);
	}
	return typeof n == "boolean" ? t(n) : Promise.resolve(n).then((e) => t(e === !0), () => t(!1));
}, rd = (e, t, n) => t === pu ? n ? e.slice() : e : t === fu ? u(p(e)) : p(e), id = (e, t, n, r) => {
	try {
		e.onProgress(t, n, r);
	} catch (e) {
		P("progress handler", e);
	}
}, ad = (e, t, n, r) => {
	id(e, 1, n, r);
	try {
		e.receiver?.(t, n, r);
	} catch (e) {
		F(e);
	}
}, od = ({ resolveTransport: e, getPeerIds: t, canReceiveFromPeer: n, onPeerError: r, broadcastInline: i, checkAborted: a = gu, onUnknownType: o, maxReceiveBytes: m = nu }) => {
	if (!Number.isSafeInteger(m) || m <= 0) throw re("maxReceiveBytes");
	let h = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map(), _ = /* @__PURE__ */ new Map(), v = /* @__PURE__ */ new Map(), y = /* @__PURE__ */ new Map(), b = /* @__PURE__ */ new Map(), x = /* @__PURE__ */ new Set(), S = /* @__PURE__ */ new Map(), C = /* @__PURE__ */ new WeakSet(), w = null, T = 0, E = 0, D = 0, O = 0, k = !1, A = !1, j = () => hu("disconnected", I), M = W("frame"), P = (e) => e.state.phase !== "closed", F = (e) => Math.min(m, e?.maxPayloadBytes ?? m), L = () => {
		k && (A = !0);
	}, R = (t, n, i = !0) => {
		let a = e(t, !0);
		a && !C.has(a) && (C.add(a), N(`${n}; disconnecting peer ${t}`), r(t, i ? ct(n) : s(n)));
	}, z = (e, t, n, r, i = "") => {
		if (!t || !t.isOpen) return;
		let a = d(i).subarray(0, 200), o = ed(r, n, gl + a.length);
		o.set(a, gl);
		try {
			if (t.bufferedAmount > ru) throw s("control send buffer is full");
			t.sendFrame(o, n);
		} catch {
			R(e, "unable to send action control", !1);
		}
	}, ee = (t, n, r, i = "") => {
		z(t, e(t, !0), n, r, i);
	}, te = (e, t, n, r) => {
		n?.[3](t), g.get(e.type)?.onReject?.(e.peerId, e.metadata, t), r !== void 0 && ee(e.peerId, r, dl, t);
	}, ne = (e) => {
		for (let t of Array.from(x)) t.message.peerId === e && (x.delete(t), x.add(t));
	}, B = (e) => {
		D--;
		let t = (S.get(e) ?? 1) - 1;
		t > 0 ? S.set(e, t) : S.delete(e);
	}, V = (e, t) => {
		let n = mu[e.state.phase], r = mu[t.phase], { peerId: i, size: a } = e.message, o = y.get(i);
		n.reserved !== r.reserved && (O += r.reserved ? a : -a, r.reserved || L()), n.waiting !== r.waiting && (r.waiting ? x.add(e) : x.delete(e)), n.active !== r.active && o && (r.active ? o.activeBulk = e : o.activeBulk === e && (o.activeBulk = null, ne(i))), e.state = t, t.phase === "buffered" && L();
	}, H = (e) => {
		if (e.state.phase === "closed") return !1;
		let { peerId: t } = e.message, n = y.get(t);
		e.unbindScopeAbort?.(), e.unbindScopeAbort = null, e.timer = K(e.timer);
		let r = e.controller;
		if (e.controller = null, e.kind === "inline") {
			e.state = { phase: "closed" };
			let t = n?.inlineQueues.get(e.queueKey);
			if (t) {
				let r = t.indexOf(e);
				r >= 0 && t.splice(r, 1), t.length || n.inlineQueues.delete(e.queueKey);
			}
		} else n?.bulkTransfers.delete(e.transferId), V(e, { phase: "closed" });
		return n && (n.pendingCount--, E--, n.pendingCount || y.delete(t)), r?.abort(), !0;
	}, U = (e, t) => {
		H(e) && te(e.message, t, e.scope, e.kind === "bulk" ? e.transferId : void 0);
	}, ie = (e) => {
		if (e.state.phase !== "pending") return null;
		let { peerId: t } = e.message;
		if (D >= ou || (S.get(t) ?? 0) >= su) return U(e, "too many pending receive decisions"), null;
		let n = new AbortController();
		return e.controller = n, D++, S.set(t, (S.get(t) ?? 0) + 1), e.kind === "inline" ? e.state = {
			phase: "deciding",
			data: e.state.data
		} : V(e, { phase: "deciding" }), n;
	}, ae = (e) => {
		if (e.kind === "inline") switch (e.state.phase) {
			case "pending":
			case "deciding": return e.state = {
				phase: "ready",
				data: e.state.data
			}, !0;
			case "ready": return !0;
			case "closed": return !1;
			default: return c(e.state);
		}
		switch (e.state.phase) {
			case "pending":
			case "deciding": return V(e, { phase: "queued" }), !0;
			case "queued":
			case "accepted":
			case "receiving":
			case "buffered": return !0;
			case "closed": return !1;
			default: return c(e.state);
		}
	}, ce = (e) => {
		if (e.state.phase !== "queued") return;
		let t = y.get(e.message.peerId);
		!t || t.activeBulk !== null || O + e.message.size > m || (e.lastSeenAt = Date.now(), V(e, { phase: "accepted" }), ee(e.message.peerId, e.transferId, ul));
	}, le = (e) => {
		switch (e.state.phase) {
			case "receiving": return e.state;
			case "accepted": {
				let t = e.message.size;
				try {
					let n = {
						phase: "receiving",
						data: new Uint8Array(t),
						seenChunks: new Uint8Array(Math.ceil(Math.ceil(t / e.chunkSize) / 8)),
						offset: 0
					};
					return V(e, n), n;
				} catch {
					return U(e, "unable to allocate receive buffer"), _e(), null;
				}
			}
			case "pending":
			case "deciding":
			case "queued":
			case "buffered":
			case "closed": return null;
			default: return c(e.state);
		}
	}, ue = (e) => {
		if (e.state.phase !== "receiving") return;
		let { data: t } = e.state;
		V(e, {
			phase: "buffered",
			data: t
		});
	}, de = (e, t) => {
		if (e.state.phase !== "pending") return e.kind === "inline" ? e.state.phase === "ready" : mu[e.state.phase].admitted;
		if (e.message.size > F(t)) return U(e, lu), !1;
		let n = e.scope ? e.scope[2] : t.receiveGate;
		if (!n) return t.receiver ? ae(e) : !1;
		let r = ie(e);
		if (!r) return !1;
		let { peerId: i } = e.message, a = !1, o = nd(() => n({
			byteLength: e.message.size,
			peerId: i,
			signal: r.signal,
			...e.message.metadata === void 0 ? {} : { metadata: e.message.metadata }
		}), (t) => (a || (a = !0, B(i)), e.state.phase === "deciding" ? t ? ae(e) : (U(e, "payload rejected by receiver"), !1) : !1));
		return typeof o == "boolean" ? o : (o.then(() => _e()), !1);
	}, fe = (e, t, n, r) => {
		let i;
		try {
			i = rd(n, e.message.format, r);
		} catch {
			H(e), R(e.message.peerId, uu);
			return;
		}
		H(e), ad(t, i, e.message.peerId, e.message.metadata);
	}, me = (e) => {
		let t = g.get(e.message.type);
		if (t && (e.state.phase !== "pending" || de(e, t)) && e.state.phase === "ready") {
			if (t.receiver) fe(e, t, e.state.data, !0);
			else if (!e.scope) {
				let { data: t } = e.state, { lastSeenAt: n, message: r } = e;
				H(e), nt(r, t, !0, !0, n);
			}
		}
	}, he = (e) => {
		let t = g.get(e.message.type);
		if (t) switch (e.state.phase) {
			case "pending":
				de(e, t) && t.receiver && ce(e);
				return;
			case "queued":
				t.receiver && ce(e);
				return;
			case "buffered":
				t.receiver && fe(e, t, e.state.data, !1);
				return;
			case "deciding":
			case "accepted":
			case "receiving":
			case "closed": return;
			default: c(e.state);
		}
	}, ge = (e, t) => {
		let n = y.get(e)?.inlineQueues.get(t);
		for (; n?.[0];) {
			let e = n[0];
			if (me(e), P(e)) break;
		}
	}, _e = () => {
		if (k) A = !0;
		else {
			k = !0;
			try {
				do {
					A = !1;
					for (let e of x) he(e);
					for (let [e, t] of y) {
						for (let e of t.bulkTransfers.values()) e.state.phase === "buffered" && he(e);
						for (let n of t.inlineQueues.keys()) ge(e, n);
					}
				} while (A);
			} finally {
				k = !1, A = !1;
			}
		}
	}, et = () => {
		w || (w = setTimeout(tt, al), q(w));
	}, tt = () => {
		w = K(w);
		let e = Date.now(), t = !1;
		for (let [n, r] of b) {
			for (let [n, i] of r) {
				for (; i.length > 0 && e - i[0].receivedAt > 1e4;) i.shift();
				i.length === 0 ? r.delete(n) : t = !0;
			}
			r.size === 0 && b.delete(n);
		}
		t && et();
	}, nt = (e, t, n = !1, r = !1, i = Date.now()) => {
		let a = Date.now(), o = b.get(e.peerId);
		o || (o = /* @__PURE__ */ new Map(), b.set(e.peerId, o));
		let s = o.get(e.type);
		for (s || (s = [], o.set(e.type, s)); s.length > 0 && a - s[0].receivedAt > 1e4;) s.shift();
		s.length >= cu && s.shift(), s.push({
			admitted: n,
			message: e,
			data: r ? t : t.slice(),
			receivedAt: i
		}), et();
	}, rt = (e, t) => ({
		message: e,
		scope: t,
		unbindScopeAbort: null,
		controller: null,
		lastSeenAt: Date.now(),
		timer: null
	}), it = (e) => {
		P(e) && !e.timer && (e.timer = td(() => e.lastSeenAt, () => {
			U(e, "action transfer timed out"), _e();
		}, (t) => {
			P(e) ? e.timer = t : clearTimeout(t);
		}));
	}, at = (e, t = !1) => {
		let { peerId: n } = e.message, r = y.get(n);
		if (E >= iu || (r?.pendingCount ?? 0) >= au) return te(e.message, "too many pending transfers", e.scope, e.kind === "bulk" ? e.transferId : void 0), !1;
		if (r || (r = {
			bulkTransfers: /* @__PURE__ */ new Map(),
			inlineQueues: /* @__PURE__ */ new Map(),
			activeBulk: null,
			pendingCount: 0
		}, y.set(n, r)), r.pendingCount++, E++, e.kind === "inline") {
			let t = r.inlineQueues.get(e.queueKey) ?? [];
			t.push(e), r.inlineQueues.set(e.queueKey, t);
		} else r.bulkTransfers.set(e.transferId, e), V(e, { phase: "pending" });
		if (t || it(e), e.scope) {
			let t = e.scope[1], n = () => {
				U(e, "receive cancelled"), _e();
			};
			if (t.aborted) return n(), !1;
			let r = new AbortController();
			t.addEventListener("abort", n, {
				once: !0,
				signal: r.signal
			}), e.unbindScopeAbort = () => r.abort();
		}
		return !0;
	}, ot = (e, t) => {
		let n = () => !!(t.receiver || t.receiveGate);
		if (!n()) return;
		let r = Date.now();
		for (let i of Array.from(b.keys())) {
			if (!n()) break;
			for (; n();) {
				let n = b.get(i), a = n?.get(e);
				if (!a || a.length === 0) {
					n && (n.delete(e), n.size === 0 && b.delete(i));
					break;
				}
				if (r - a[0].receivedAt > 1e4) {
					a.shift();
					continue;
				}
				if (a[0].admitted && !t.receiver) break;
				let o = a.shift();
				if (a.length === 0 && (n.delete(e), n.size === 0 && b.delete(i)), o.message.size > F(t)) te(o.message, lu);
				else if (o.admitted || t.receiver && !t.receiveGate && !y.get(i)?.inlineQueues.has(e)) {
					let r;
					try {
						r = rd(o.data, o.message.format, !1);
					} catch {
						n && (n.delete(e), n.size === 0 && b.delete(i)), R(i, uu);
						break;
					}
					ad(t, r, i, o.message.metadata);
				} else {
					let t = {
						...rt(o.message),
						kind: "inline",
						queueKey: e,
						state: {
							phase: "pending",
							data: o.data
						}
					};
					at(t, !0) && (ge(i, e), it(t));
				}
			}
		}
	}, st = (e, t) => {
		let n = g.get(e.type);
		if (!n) return t !== void 0 && ee(e.peerId, t, dl, "unregistered action"), null;
		let r = n.receiveScope?.(e.peerId, e.metadata);
		return r === null || r?.[1].aborted ? (t !== void 0 && ee(e.peerId, t, dl, "unexpected response"), null) : e.size > F(n) ? (te(e, lu, r, t), null) : [n, r];
	}, lt = (e) => {
		for (let t of _.get(e)?.values() ?? []) t.fail(j());
		_.delete(e), v.delete(e), b.delete(e);
		let t = y.get(e);
		if (t) {
			for (let e of Array.from(t.bulkTransfers.values())) H(e);
			for (let e of Array.from(t.inlineQueues.values())) e.slice().forEach((e) => {
				H(e);
			});
		}
		_e();
	}, ut = (e, t) => new Promise((n, r) => {
		let i = () => {
			try {
				a(t);
			} catch (e) {
				r(e);
			}
		};
		if (t.aborted) {
			i();
			return;
		}
		let o = new AbortController();
		t.addEventListener("abort", i, {
			once: !0,
			signal: o.signal
		}), e.then(n, r).finally(() => {
			o.abort();
		});
	}), dt = async (e, t, n, r, i, o, s, c, l) => {
		n();
		let u = s ?? e.waitForDrain(r);
		if (u !== !0) {
			if (!await u) throw a(r), hu("disconnected", "data channel stopped draining");
			n();
		}
		c?.();
		try {
			e.sendFrame(t, i, o);
		} catch {
			let e = j();
			throw l?.(e), e;
		}
	}, pt = async (e, t, n, r, i, o, c, l, u) => {
		let { promise: d, resolve: f, reject: p } = Promise.withResolvers();
		d.catch(G);
		let m = _.get(e) ?? /* @__PURE__ */ new Map();
		if (m.has(r)) throw s("action transfer id in use");
		_.set(e, m);
		let h = (e, t = !1, n) => {
			if (((e) => e.phase === "failed" || e.phase === "done")(g)) return;
			let r = !0;
			g.phase === "offering" ? (r = g.sent, clearTimeout(g.timer), g = {
				phase: "failed",
				error: e,
				fromReceiver: t,
				didSendOffer: n ?? r
			}, p(e)) : g = {
				phase: "failed",
				error: e,
				fromReceiver: t,
				didSendOffer: n ?? r
			};
		}, g = {
			phase: "offering",
			sent: !1,
			timer: td(() => g.phase === "offering" ? g.lastSeen : 0, () => h(hu("timeout", "action offer timed out")), (e) => {
				g.phase === "offering" ? g.timer = e : clearTimeout(e);
			}),
			lastSeen: Date.now()
		}, v = () => g, y = () => {
			if (g.phase === "failed") throw g.error;
			try {
				if (a(u), !t.isOpen) throw j();
			} catch (e) {
				throw h(e), e;
			}
		};
		m.set(r, {
			accept: () => g.phase === "offering" && g.sent ? (clearTimeout(g.timer), g = { phase: "streaming" }, f(), !0) : !1,
			fail: (e, t = !1) => {
				h(e, t);
			},
			touch: () => {
				g.phase === "offering" && (g.lastSeen = Date.now());
			}
		});
		let b = u ? new AbortController() : null;
		b && u && u.addEventListener("abort", () => {
			try {
				a(u);
			} catch (e) {
				h(e);
			}
		}, {
			once: !0,
			signal: b.signal
		});
		try {
			let a = (t.maxBulkFrameBytes ?? 16384) >= rl, s = a ? tu : eu, f = n;
			a && (f = n.slice(), f[1] |= pl), await dt(t, f, y, u, r, !0, void 0, () => {
				g.phase === "offering" && (g.sent = !0);
			}, (e) => {
				h(e, !1, !1);
			}), await d;
			for (let n = 0; n < o; n += s) {
				y();
				let a = Math.min(s, o - n), d = ed(ll, r, _l + a);
				_u(d).setFloat64(gl, n), d.set(i instanceof Uint8Array ? i.subarray(n, n + a) : new Uint8Array(await i.slice(n, n + a).arrayBuffer()), _l), await dt(t, d, y, u, r), m.forEach((e) => e.touch()), l?.((n + a) / o, e, c);
			}
			y(), v().phase === "streaming" && (g = { phase: "done" });
		} catch (n) {
			h(n);
			let i = v();
			throw i.phase === "failed" && i.didSendOffer && !i.fromReceiver && t.isOpen && t.bufferedAmount <= ru && z(e, t, r, fl), i.phase === "failed" ? i.error : n;
		} finally {
			let t = v();
			t.phase === "offering" && clearTimeout(t.timer), b?.abort(), m.delete(r), !m.size && _.get(e) === m && _.delete(e);
		}
	}, J = (e, t, n, r) => {
		if (t.length < gl || (n === ul || n === fl) && t.length !== gl || n === dl && t.length > 206) {
			R(e, W("control"));
			return;
		}
		let i = r.getUint32(2);
		if (n === ul) {
			let t = _.get(e);
			t?.get(i)?.accept() && t.forEach((e) => e.touch());
			return;
		}
		if (n === dl) {
			_.get(e)?.get(i)?.fail(hu("rejected", p(t.subarray(gl))), !0);
			return;
		}
		if (n === fl) {
			let t = y.get(e)?.bulkTransfers.get(i);
			t && (H(t), t.scope?.[3]("response cancelled by sender")), _e();
			return;
		}
		let a = t.length >= _l ? r.getFloat64(gl) : NaN, o = t.subarray(_l), s = y.get(e)?.bulkTransfers.get(i);
		if (!s) return;
		let c = s.message.size, l = s.chunkSize;
		if (!mu[s.state.phase].active || !Number.isSafeInteger(a) || a < 0 || a >= c || a % l !== 0 || !o.length || o.length !== Math.min(l, c - a)) {
			R(e, W("chunk"));
			return;
		}
		let u = le(s);
		if (!u) return;
		let d = a / l, f = d >>> 3, m = 1 << (d & 7);
		if ((u.seenChunks[f] & m) !== 0) {
			R(e, W("chunk"));
			return;
		}
		u.seenChunks[f] |= m, u.data.set(o, a), u.offset += o.length;
		let h = Date.now();
		s.lastSeenAt = h;
		for (let e of x) e.state.phase === "queued" && g.get(e.message.type)?.receiver && (e.lastSeenAt = h);
		if (u.offset === c) {
			let e = g.get(s.message.type);
			e?.receiver ? fe(s, e, u.data, !1) : ue(s), _e();
		} else {
			let t = g.get(s.message.type);
			t && id(t, u.offset / c, e, s.message.metadata);
		}
	};
	return {
		makeWireAction: (n, r = {}) => {
			let o = !!r.sendToPending, c = !!r.receiveWhilePending, { maxPayloadBytes: u, receiveScope: p } = r, m = h.get(n);
			if (m) {
				if (m.sendToPending !== o || m.receiveWhilePending !== c || m.maxPayloadBytes !== u || m.receiveScope !== p) throw oe(n);
				return m.action;
			}
			let _ = d(n);
			if (!n || n.includes("\0") || _.length > 32) throw s("action type must be 1–32 non-null UTF-8 bytes");
			let y = {
				...u === void 0 ? {} : { maxPayloadBytes: u },
				...p ? { receiveScope: p } : {},
				receiver: null,
				receiveGate: null,
				onReject: null,
				onProgress: G
			};
			g.set(n, y);
			let b = {
				onMessage: (e) => {
					y.receiver = e, ot(n, y), _e();
				},
				onReceive: (e) => {
					y.receiveGate = e, e && ot(n, y), _e();
				},
				onReject: (e) => {
					y.onReject = e;
				},
				onProgress: (e) => {
					y.onProgress = e;
				},
				send: async (n, r, c, u, d) => {
					if (a(d), n === void 0) throw s("action data cannot be undefined");
					let [p, m] = ft(n), h = m instanceof Uint8Array ? m.byteLength : m.size, g = c === void 0 ? "" : l(c), y = c === void 0 ? 0 : f(g);
					if (y > 16336) throw s("action metadata is too large");
					let b = ml + y + h <= nl, x = b ? 0 : T++ >>> 0, S = b ? ml : hl, C = new Uint8Array(S + y + (b ? h : 0));
					C[0] = 3, C[1] = (b ? sl : cl) | p << 4, C.set(_, 2);
					let w = _u(C);
					w.setUint16(34, y), b || (w.setUint32(36, x), w.setFloat64(40, h)), y > 0 && ((e, t) => gc.encodeInto(e, t))(g, C.subarray(S, S + y)), b && C.set(m instanceof Uint8Array ? m : new Uint8Array(await m.arrayBuffer()), S + y);
					let E = r != null;
					if (!E && b && !o && i) {
						let e = i(C, (e) => u?.(1, e, c), d);
						if (typeof e == "boolean" ? e : await e) return;
					}
					let D = E ? [r].flat() : t(o), O = [...new Set(D)];
					if (E && O.length === 0) throw hu("disconnected", "target peer list must not be empty");
					let k = [];
					for (let t of O) {
						let n = e(t, o);
						if (!n || !n.isOpen) {
							if (E) throw hu("disconnected", se(t));
						} else k.push([t, n]);
					}
					let A = [], M = (e) => {
						e.catch(G), A.push(e);
					};
					for (let [e, t] of k) if (b) {
						a(d);
						let n = v.get(e), r = n ? void 0 : t.waitForDrain(d);
						if (r === !0) {
							try {
								t.sendFrame(C);
							} catch {
								throw j();
							}
							u?.(1, e, c);
							continue;
						}
						let i = (async () => {
							await n, await dt(t, C, () => {
								if (a(d), !t.isOpen) throw j();
							}, d, void 0, void 0, r), u?.(1, e, c);
						})(), o = i.catch(G).finally(() => {
							v.get(e) === o && v.delete(e);
						});
						v.set(e, o), M(n && d ? ut(i, d) : i);
					} else M(pt(e, t, C, x, m, h, c, u, d));
					A.length > 0 && await pe(A);
				}
			};
			return h.set(n, {
				sendToPending: o,
				receiveWhilePending: c,
				maxPayloadBytes: u,
				receiveScope: p,
				action: b
			}), b;
		},
		handleData: (e, t) => {
			if (t.byteLength < 2 || t.byteLength > 65536) {
				R(e, M);
				return;
			}
			let r = new Uint8Array(t);
			if (r[0] !== 3) {
				R(e, "incompatible action protocol version");
				return;
			}
			let i = r[1] & 15, a = r[1] >>> 4 & 3, s = r[1] >>> 6, c = _u(r);
			if (i > fl || a > pu || s > +(i === cl) || i > cl && a !== du || i !== ll && r.length > 16384) {
				R(e, M);
				return;
			}
			if (i >= ll) {
				J(e, r, i, c);
				return;
			}
			let l = i === sl ? ml : hl;
			if (r.length < l) {
				R(e, W("header"));
				return;
			}
			let d = ((e) => p(e.subarray(2, 34)).replaceAll("\0", ""))(r), f = h.get(d);
			if (!f && o && (o(d), f = h.get(d)), !n(e, !!f?.receiveWhilePending)) return;
			let m = c.getUint16(34), g = l + m, _ = i === sl ? r.length - g : c.getFloat64(40), v = i === cl ? c.getUint32(36) : 0, b;
			if (!d || g > r.length || !Number.isSafeInteger(_) || _ < 0 || i === cl && (_ === 0 || g !== r.length)) {
				R(e, W("proposal"));
				return;
			}
			try {
				m && (b = u(p(r.subarray(l, g))));
			} catch {
				R(e, W("metadata"));
				return;
			}
			let x = {
				peerId: e,
				type: d,
				format: a,
				size: _,
				metadata: b
			};
			if (i === sl) {
				let t = r.subarray(g), n = st(x);
				if (!n) return;
				let [i, o] = n, s = o ? `${d}\0${o[0]}` : d, c = !!(o ? o[2] : i.receiveGate);
				if (i.receiver && !c && !y.get(e)?.inlineQueues.has(s)) {
					let n;
					try {
						n = rd(t, a, !0);
					} catch {
						R(e, uu);
						return;
					}
					ad(i, n, e, b);
					return;
				}
				if (!i.receiver && !c && !y.get(e)?.inlineQueues.has(s)) {
					nt(x, t);
					return;
				}
				let l = {
					...rt(x, o),
					kind: "inline",
					queueKey: s,
					state: {
						phase: "pending",
						data: t.slice()
					}
				};
				at(l, !0) && (ge(e, s), it(l));
				return;
			}
			if (y.get(e)?.bulkTransfers.has(v)) {
				R(e, "duplicate action offer");
				return;
			}
			let S = st(x, v);
			if (!S) return;
			let C = {
				...rt(x, S[1]),
				kind: "bulk",
				transferId: v,
				chunkSize: s === 1 ? tu : eu,
				state: { phase: "closed" }
			};
			at(C) && _e();
		},
		clearPeer: lt
	};
}, 
// node_modules/@trystero-p2p/core/dist/peer-transport.mjs
sd = 1e4, cd = (e, t, n = sd) => t?.aborted ? !1 : e.readyState !== "open" || e.bufferedAmount <= (e.bufferedAmountLowThreshold ?? 0) ? e.readyState === "open" : new Promise((r) => {
	let i = !1, a = null, o = new AbortController(), s = () => u(!0), c = () => u(!1), l = (t) => {
		e[t]("bufferedamountlow", s), e[t]("close", c), e[t]("error", c);
	}, u = (e) => {
		i || (i = !0, l("removeEventListener"), o.abort(), a = K(a), r(e));
	};
	a = setTimeout(() => u(!1), n), q(a), l("addEventListener"), t?.addEventListener("abort", c, {
		once: !0,
		signal: o.signal
	}), e.readyState !== "open" || t?.aborted ? u(!1) : e.bufferedAmount <= (e.bufferedAmountLowThreshold ?? 0) && u(!0);
}), ld = (e, t = 40, n = 150, r) => {
	if (e.isDead) return r?.(), G;
	e.setHandlers({
		connect: G,
		data: G,
		stream: G,
		close: G,
		error: G
	});
	let i = e.channel;
	if (!i || i.readyState !== "open") return e.destroy(), r?.(), G;
	let a = typeof i.addEventListener == "function", o, s = () => {
		switch (o.phase) {
			case "done": return;
			case "grace-hold":
				K(o.graceTimer), K(o.capTimer);
				break;
			case "draining":
				K(o.capTimer);
				break;
			default: c(o);
		}
		o = { phase: "done" }, a && (i.removeEventListener("bufferedamountlow", l), i.removeEventListener("close", s), i.removeEventListener("error", s)), e.destroy(), r?.();
	}, l = () => {
		o.phase === "draining" && (i.readyState !== "open" || typeof i.bufferedAmount != "number" || i.bufferedAmount <= 0) && s();
	}, u = setTimeout(s, Math.max(t, n));
	if (q(u), t > 0) {
		let e = setTimeout(() => {
			o.phase === "grace-hold" && (o = {
				phase: "draining",
				capTimer: o.capTimer
			}, l());
		}, t);
		q(e), o = {
			phase: "grace-hold",
			graceTimer: e,
			capTimer: u
		};
	} else o = {
		phase: "draining",
		capTimer: u
	};
	if (a) {
		try {
			i.bufferedAmountLowThreshold = 0;
		} catch {}
		i.addEventListener("bufferedamountlow", l), i.addEventListener("close", s), i.addEventListener("error", s);
	}
	return t <= 0 && l(), s;
}, 
// node_modules/@trystero-p2p/core/dist/signal-handler.mjs
ud = [
	"offer",
	"answer",
	"candidate"
], dd = 131072, fd = 64, pd = 65536, md = 4096, hd = 256, gd = 6e4, _d = /^[0-9A-Za-z]{20}$/, ef = /^[\w.~:!-]{1,64}$/, tf = (e, t, n) => `${e}|${t}|${n}`, nf = (e) => typeof e == "string" && _d.test(e), rf = (e) => {
	if (typeof e == "string") {
		if (e.length > dd) return null;
		try {
			let t = u(e);
			return J(t) ? t : null;
		} catch {
			return null;
		}
	}
	return J(e) ? e : null;
}, af = (e, t) => typeof e[t] == "string" && e[t] ? e[t] : void 0, of = (e) => !!(e && typeof e == "object" && typeof e.signal == "function" && typeof e.destroy == "function" && typeof e.setHandlers == "function"), sf = (e) => {
	let t = rf(e);
	if (!t) return null;
	let n = typeof e == "string", r = ud.some((e) => e in t);
	return "peerId" in t && !nf(t.peerId) || (r || t.offerId !== void 0) && !((e) => ((e, t) => typeof e == "string" && e.length > 0 && e.length <= t && ef.test(e))(e, fd))(t.offerId) || ud.some((e) => {
		if (!(e in t)) return !1;
		let n = t[e];
		return typeof n != "string" || n === "" || n.length > (e === "candidate" ? md : pd);
	}) || "peer" in t && (n || t.peer !== void 0 && !of(t.peer)) ? null : [
		af(t, "peerId") ?? "",
		af(t, "offer"),
		af(t, "answer"),
		af(t, "candidate"),
		af(t, "offerId"),
		of(t.peer) ? t.peer : void 0
	];
}, cf = (e) => e === "closed" || e === "failed", lf = (e) => {
	let { connection: t, channel: n } = e;
	return e.isDead || cf(t.connectionState) || cf(t.iceConnectionState) || n?.readyState === "closing" || n?.readyState === "closed" ? "stale" : !n || n.readyState !== "open" ? "transient" : "live";
}, uf = 23333, df = 57333, ff = 12, pf = 7533, mf = 23333, hf = (e) => !e || e.phase === "exhausted", gf = (e) => e?.phase === "retrying" || e?.phase === "exhausted", _f = (e) => {
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		n?.phase === "retrying" && K(n.retryTimer), e[t] = void 0;
	}
	e.length = 0;
}, ep = (e) => {
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		if (n) switch (n.phase) {
			case "reserved":
				e[t] = void 0;
				break;
			case "retrying":
				K(n.retryTimer), e[t] = {
					phase: "exhausted",
					sendCandidate: n.sendCandidate
				};
				break;
			case "exhausted": break;
			default: c(n);
		}
	}
}, tp = (e, t) => {
	let n = e.relaySlots[t];
	n && (n.phase === "retrying" && K(n.retryTimer), e.relaySlots[t] = void 0);
}, np = (e, t) => {
	e?.relaySlots[t]?.phase === "reserved" && (e.relaySlots[t] = void 0);
}, rp = (e, t, n) => (e.outbound.phase === "advertising" || e.outbound.phase === "answered") && (!t || e.outbound.peer === t) && (n === void 0 || e.outbound.offerId === n), ip = (e) => {
	switch (e.outbound.phase) {
		case "idle": return e.relaySlots.some(Boolean);
		case "allocating":
		case "advertising":
		case "answered": return !0;
		default: return c(e.outbound);
	}
}, ap = (e, t) => {
	let n = 0;
	for (let [r, i] of e) r !== t && i.connection.phase !== "connected" && ((i.outbound.phase === "allocating" || rp(i) && !i.outbound.peer.isDead) && n++, i.inbound.phase === "answering" && !i.inbound.peer.isDead && n++);
	return n;
}, op = (e) => e.connection.phase === "disconnected" && e.inbound.phase === "idle" && !ip(e), sp = (e) => {
	for (let [t, n] of e) op(n) && e.delete(t);
}, cp = /*@__PURE__*/ new WeakMap(), lp = (e) => {
	e && !e.isDead && e.destroy();
}, up = (e) => {
	cp.delete(e), e.inbound.phase === "answering" && K(e.inbound.expiryTimer), e.inbound = { phase: "idle" };
}, dp = (e, t) => {
	e.inbound.phase === "answering" && e.inbound.peer === t && (up(e), e.connectedPeer !== t && lp(t));
}, fp = (e, t) => {
	e.inbound.phase === "answering" && e.inbound.peer !== t && lp(e.inbound.peer), up(e), e.connection = {
		phase: "connected",
		peer: t,
		unhealthySince: null
	};
}, pp = (e, t) => {
	e?.connection.phase === "connected" && e.connection.peer === t && (e.connection = { phase: "disconnected" });
}, mp = (e) => {
	if (e.connection.phase !== "connected") return;
	let { peer: t } = e.connection;
	e.connection = { phase: "disconnected" }, lp(t);
}, hp = (e) => {
	switch (cp.delete(e), _f(e.relaySlots), e.outbound.phase) {
		case "idle":
		case "allocating": break;
		case "advertising":
		case "answered":
			K(e.outbound.expiryTimer), e.outbound.peer !== e.connectedPeer && lp(e.outbound.peer);
			break;
		default: c(e.outbound);
	}
	e.outbound = { phase: "idle" }, e.didReportFailure = !1;
}, gp = () => ({
	outbound: { phase: "idle" },
	inbound: { phase: "idle" },
	connection: { phase: "disconnected" },
	relaySlots: [],
	didReportFailure: !1,
	get offerPeer() {
		return rp(this) ? this.outbound.peer : null;
	},
	get answeringPeer() {
		return this.inbound.phase === "answering" ? this.inbound.peer : null;
	},
	get connectedPeer() {
		return this.connection.phase === "connected" ? this.connection.peer : null;
	}
}), _p = (e, t) => {
	let n = e.get(t);
	if (n) return n;
	if (e.size >= hd) {
		let t, n;
		for (let [r, i] of e) {
			if (op(i)) {
				t = r;
				break;
			}
			n === void 0 && i.connection.phase === "disconnected" && (n = r);
		}
		let r = t ?? n;
		if (r !== void 0) {
			let t = e.get(r);
			t && (lp(t.answeringPeer), hp(t), up(t)), e.delete(r);
		}
	}
	let r = gp();
	return e.set(t, r), r;
}, em = (e) => {
	let { appId: t, getRoomId: n, config: r, peerStates: i, getRootTopicPlaintext: a, rootTopicP: o, selfTopicP: u, toPlain: d, toCipher: f, isLeaving: p, onError: m, checkoutOffers: h, claimLeasedOffer: g, reclaimLeasedOffer: _, encryptOffer: v, initPeer: y, connectPeer: b, disconnectPeer: x, announceIntervals: S, announceIntervalMs: C, getSelfIdNow: w, selfIdP: E, onPeerDiscovered: D, shouldConnectPeer: O } = e, k = [], A = T(512), j = T(512), M = /* @__PURE__ */ new Map(), N = () => E, F = (e) => sr(it(a(), e)), I = (e) => ap(i, e) >= 64, L = (e, i) => {
		if (p() || e.connection.phase === "connected" || e.didReportFailure) return;
		e.didReportFailure = !0;
		let a = ((e) => pt([...e.turnConfig ?? [], ...e.rtcConfig?.iceServers ?? []], /^turns?:/i))(r);
		m?.({
			code: "peer-connect-failed",
			peerId: i,
			turnConfigured: a,
			message: `could not connect to peer ${i} after exchanging SDP; ${a ? "verify TURN server URLs and credentials" : "configure TURN via turnConfig or rtcConfig.iceServers"}`,
			appId: t,
			roomId: n()
		});
	}, R = (e, r, i) => {
		let a = `${e}:${r}`, o = Date.now(), s = A.get(a);
		s !== void 0 && o - s < gd || (A.set(a, o), m?.({
			code: "decrypt-failed",
			peerId: e,
			stage: r,
			message: `failed to decrypt ${r} (incorrect password or corrupted signal)`,
			appId: t,
			roomId: n(),
			cause: i
		}));
	}, z = (e, t) => {
		let n = setTimeout(() => {
			let n = i.get(e);
			n && n.connection.phase !== "connected" && n.inbound.phase === "answering" && n.inbound.peer === t && (n.inbound.didSendAnswer && L(n, e), dp(n, t), sp(i));
		}, mf);
		return q(n), n;
	}, ee = (e, t, n = df) => {
		let r = setTimeout(() => {
			let n = i.get(e);
			n && n.connection.phase !== "connected" && rp(n, void 0, t) && (n.outbound.phase === "answered" && L(n, e), hp(n), sp(i));
		}, n);
		return q(r), r;
	}, te = (e, t, n, r) => {
		let a = () => {
			e.offerPeer === n && e.connection.phase !== "connected" && (e.outbound.phase === "answered" && L(e, t), hp(e)), x(n, t), sp(i);
		};
		n.setHandlers({
			connect: () => {
				j.delete(t), b(n, t);
			},
			...r ? { signal: r } : {},
			close: a,
			error: a
		});
	}, ne = (e, t) => {
		switch (e.outbound.phase) {
			case "advertising": return Promise.resolve([
				e.outbound.peer,
				e.outbound.offerSdp,
				e.outbound.offerId
			]);
			case "allocating": return e.outbound.promise;
			case "answered": return Promise.resolve(null);
			case "idle": break;
			default: return c(e.outbound);
		}
		if (I(t)) return Promise.resolve(null);
		let n = () => p() || e.outbound.phase !== "allocating" || e.outbound.promise !== r, r = (async () => {
			let r = w() ?? await N(), i;
			try {
				i = (await h(1, !1, (e, t) => v(e, r, t), ff))[0];
			} catch (e) {
				if (n()) return null;
				throw e;
			}
			if (!i) {
				if (n()) return null;
				throw s("failed to allocate offer peer");
			}
			let { peer: a, offer: o } = i, c = i.offerId || fe(ff);
			if (n()) return a.destroy(), null;
			let l = [], u = ee(t, c);
			return e.didReportFailure = !1, e.outbound = {
				phase: "advertising",
				peer: a,
				offerId: c,
				offerSdp: o,
				expiryTimer: u,
				bufferedCandidates: l
			}, te(e, t, a, (t) => {
				if (e.connection.phase !== "connected" && rp(e, a, c)) {
					e.outbound.bufferedCandidates.push(t);
					for (let n of e.relaySlots) gf(n) && n.sendCandidate(t);
				}
			}), [
				a,
				o,
				c
			];
		})().finally(() => {
			e.outbound.phase === "allocating" && e.outbound.promise === r && (e.outbound = { phase: "idle" });
		});
		return e.outbound = {
			phase: "allocating",
			promise: r
		}, r;
	}, B = (e, t, n, r) => {
		let i = [];
		rp(e) ? (K(e.outbound.expiryTimer), e.outbound.peer === n && e.outbound.offerId === r ? (i = e.outbound.bufferedCandidates, ep(e.relaySlots)) : (_f(e.relaySlots), e.connectedPeer !== e.outbound.peer && lp(e.outbound.peer))) : _f(e.relaySlots), e.outbound = {
			phase: "answered",
			peer: n,
			offerId: r,
			expiryTimer: ee(t, r, uf),
			bufferedCandidates: i
		};
	}, V = async (e, t, n, r = 0) => {
		let a = i.get(t);
		if (!a || a.connection.phase === "connected" || a.inbound.phase !== "idle" || a.outbound.phase === "answered") {
			np(a, e);
			return;
		}
		if (a.relaySlots[e]?.phase !== "reserved") return;
		let o, s, c;
		try {
			[o, s, c] = await pe([
				F(t),
				ne(a, t),
				N()
			]);
		} catch (t) {
			throw np(a, e), sp(i), t;
		}
		if (!s) {
			np(a, e);
			return;
		}
		if (p()) {
			hp(a);
			return;
		}
		if (a.connection.phase === "connected" || a.inbound.phase !== "idle" || a.outbound.phase !== "advertising" || a.relaySlots[e]?.phase !== "reserved") {
			np(a, e);
			return;
		}
		let [u, d, m] = s, h = (e) => {
			!p() && a.connection.phase !== "connected" && rp(a, u, m) && e.type === "candidate" && f(e, c, m).then((e) => {
				!p() && a.connection.phase !== "connected" && rp(a, u, m) && n(o, l({
					peerId: c,
					offerId: m,
					candidate: e.sdp
				}));
			}).catch(G);
		}, g = setTimeout(() => {
			if (r >= 2 || p() || a.connection.phase === "connected" || a.inbound.phase !== "idle" || a.outbound.phase !== "advertising" || a.outbound.peer !== u || a.outbound.offerId !== m) {
				let n = i.get(t);
				n && n.connection.phase !== "connected" && (r >= 2 && rp(n, u, m) ? n.relaySlots[e] = {
					phase: "exhausted",
					sendCandidate: h
				} : tp(n, e), sp(i));
			} else a.relaySlots[e] = { phase: "reserved" }, V(e, t, n, r + 1).catch((e) => {
				p() || P("signal", e);
			});
		}, r === 0 && S[e] === void 0 ? 2e3 : (S[e] ?? C) * .9);
		q(g), n(o, l({
			peerId: c,
			offerId: m,
			offer: d
		})), a.relaySlots[e] = {
			phase: "retrying",
			retryTimer: g,
			sendCandidate: h
		}, a.outbound.bufferedCandidates.forEach(h);
	}, H = async (e, t, n, r, i, a) => {
		if (e.inbound.phase !== "answering" || e.inbound.peer.isDead || e.inbound.replay.offer !== r || e.inbound.replay.offerId !== i) return;
		let { replay: o } = e.inbound, s = o.lastSentAt[t];
		if (s !== void 0 && Date.now() - s < 1e3) return;
		o.lastSentAt[t] = Date.now();
		let c = await F(n);
		if (!p() && e.connection.phase !== "connected" && e.inbound.phase === "answering" && e.inbound.replay === o) {
			let e = (e) => {
				a(c, e);
			};
			o.relays[t] = e, o.messages.forEach(e);
		}
	}, U = (e, t, n) => {
		let r = `${e}|${n}|${t}`, i = M.get(r);
		if (i) return i;
		let a = d({
			type: "offer",
			sdp: t
		}, e, n).catch((t) => (R(e, "offer", t), null)).finally(() => {
			M.delete(r);
		});
		return M.set(r, a), a;
	}, re = async (e, t, n, a, o) => {
		if (!a) return;
		let s = w() ?? await N();
		if (O && !O(t, "inbound")) return;
		let c = i.get(t);
		if (c && (c.inbound.phase === "answering" || c.outbound.phase === "answered")) return H(c, e, t, n, a, o);
		if (c && ip(c) && s < t || I(t)) return;
		let u = await U(t, n, a);
		if (!u || p()) return;
		let d = _p(i, t);
		if (d.connection.phase === "connected") return;
		if (d.inbound.phase === "answering" || d.outbound.phase === "answered") return H(d, e, t, n, a, o);
		if (ip(d)) {
			if (s < t) return;
			hp(d);
		}
		if (I(t)) {
			sp(i);
			return;
		}
		let m = y(!1, r), h = {
			offer: n,
			offerId: a,
			messages: [],
			lastSentAt: [],
			relays: []
		};
		h.lastSentAt[e] = Date.now();
		let g = z(t, m), _ = [];
		d.didReportFailure = !1, d.inbound = {
			phase: "answering",
			peer: m,
			offerId: a,
			expiryTimer: g,
			didSendAnswer: !1,
			replay: h
		};
		let v = (e) => !p() && e.inbound.phase === "answering" && e.inbound.peer === m && !m.isDead, S = () => {
			d.inbound.phase === "answering" && d.inbound.peer === m && d.connection.phase !== "connected" && d.inbound.didSendAnswer && L(d, t), dp(d, m), x(m, t), sp(i);
		};
		if (m.setHandlers({
			connect: () => {
				j.delete(t), b(m, t);
			},
			close: S,
			error: S
		}), m.isDead) {
			dp(d, m), sp(i);
			return;
		}
		let C = await F(t);
		if (!v(d) || d.inbound.replay !== h) return;
		h.relays[e] = (e) => {
			o(C, e);
		};
		let T = Promise.resolve(), E = (e) => {
			T = T.then(async () => {
				let t = await f(e, s, a);
				if (!v(d)) return;
				let n = e.type === "answer", r = l({
					peerId: s,
					offerId: a,
					...n ? { answer: t.sdp } : { candidate: t.sdp }
				}), i = Date.now();
				if (h.messages.push(r), h.relays.forEach((e, t) => {
					e && (h.lastSentAt[t] = i, e(r));
				}), n && _) {
					d.inbound.didSendAnswer = !0;
					let e = _;
					_ = null, e.forEach(E);
				}
			}).catch(G);
		};
		m.setHandlers({ signal: (e) => {
			!v(d) || e.type !== "answer" && e.type !== "candidate" || (e.type === "candidate" && _ ? _.push(e) : E(e));
		} }), await m.signal(u);
	}, ie = async (e, t, n, r) => {
		if (!n) return;
		let a = i.get(e), o;
		if (!r && !a?.offerPeer && !a?.answeringPeer) return;
		try {
			o = await d({
				type: tt,
				sdp: t
			}, e, n);
		} catch {
			return;
		}
		let s = i.get(e), c = r && !r.isDead ? r : s && rp(s, void 0, n) ? s.outbound.peer : s?.inbound.phase === "answering" && s.inbound.offerId === n ? s.inbound.peer : null;
		c && !c.isDead && c.signal(o);
	}, ae = async (e, t, n, r) => {
		if (!n) return;
		if (!r) {
			let t = i.get(e);
			if (!t || t.outbound.phase !== "advertising" || t.outbound.offerId !== n || t.outbound.peer.isDead) return;
		}
		if (O && !O(e, r ? "outbound" : "answer")) {
			if (r) _(r), lp(r);
			else {
				let t = i.get(e);
				t && rp(t, void 0, n) && hp(t);
			}
			return;
		}
		let a = w() ?? await N(), o;
		try {
			o = await d({
				type: "answer",
				sdp: t
			}, e, n);
		} catch (t) {
			r && (_(r), lp(r)), R(e, "answer", t);
			return;
		}
		if (r) {
			if (!g(r) || r.isDead) {
				lp(r);
				return;
			}
			let t = _p(i, e);
			if (t.connection.phase === "connected" || t.outbound.phase === "answered" || t.inbound.phase === "answering" && !t.inbound.peer.isDead && a > e) {
				r.destroy();
				return;
			}
			t.inbound.phase === "answering" && dp(t, t.inbound.peer), hp(t), B(t, e, r, n), te(t, e, r), r.signal(o);
			return;
		}
		let s = i.get(e);
		if (!s || s.outbound.phase !== "advertising" || s.outbound.offerId !== n || s.outbound.peer.isDead) return;
		let c = s.outbound.peer;
		B(s, e, c, n), c.signal(o);
	}, oe = (e, t, n, r) => F(e).then((e) => {
		!p() && n.connection.phase !== "connected" && n.inbound.phase === "idle" && n.outbound.phase !== "answered" && r(e, l({ peerId: t }));
	});
	return {
		registerSignalPeer: (e, t) => {
			k[e] = t;
		},
		handleMessage: (e) => async (t, n, r) => {
			try {
				if (p()) return;
				k[e] = r;
				let a = sf(n);
				if (!a) return;
				let [s, c, l, d, f, m] = a, h = w();
				if (!s || h && s === h) return;
				let [g, _, v] = await pe([
					o,
					u,
					N()
				]);
				if (s === v || p() || t !== g && t !== _) return;
				D?.(s, e, r);
				let y = i.get(s);
				if (y?.connection.phase === "connected") {
					let e = lf(y.connection.peer);
					if (e === "live") {
						y.connection.unhealthySince = null;
						return;
					}
					if (e === "stale") mp(y);
					else {
						let e = Date.now();
						if (e - (y.connection.unhealthySince ??= e) < pf) return;
						mp(y);
					}
				}
				if (!c && !l && !d) {
					if (O && !O(s, "outbound") || !i.has(s) && I(s)) return;
					let t = _p(i, s);
					if (t.inbound.phase !== "idle" || t.connection.phase === "connected" || t.outbound.phase === "answered") return;
					if (v >= s && !t.offerPeer) {
						let n = cp.get(t);
						n || (n = [], cp.set(t, n));
						let i = n[e];
						if (i !== void 0 && Date.now() - i < 1e3) return;
						n[e] = Date.now(), await oe(s, v, t, r);
						return;
					}
					hf(t.relaySlots[e]) && (t.relaySlots[e] = { phase: "reserved" }, await V(e, s, r));
					return;
				}
				if (c) {
					await re(e, s, c, f, r);
					return;
				}
				if (d) {
					await ie(s, d, f, m);
					return;
				}
				l && await ae(s, l, f, m);
			} catch (e) {
				p() || P("signal", e);
			}
		},
		dialPeer: (e) => {
			nf(e) && N().then((t) => {
				if (p() || !e || e === t || O && !O(e, "outbound") || !i.has(e) && I(e)) return;
				let n = _p(i, e);
				if (n.connection.phase === "connected" || n.inbound.phase !== "idle" || n.outbound.phase !== "idle" || !k.some(Boolean)) return;
				let r = Date.now(), a = j.get(e);
				if (a && r < a[1]) return;
				let o = (a?.[0] ?? 0) + 1;
				j.set(e, [o, r + Math.min(6e4, 2e3 * 2 ** (o - 1))]), k.forEach((r, i) => {
					r && (t < e ? n.outbound.phase !== "answered" && hf(n.relaySlots[i]) && (n.relaySlots[i] = { phase: "reserved" }, V(i, e, r).catch((e) => {
						p() || P("signal", e);
					})) : oe(e, t, n, r).catch(G));
				});
			}).catch((e) => {
				p() || P("signal", e);
			});
		}
	};
}, 
// node_modules/@trystero-p2p/core/dist/offer-manager.mjs
tm = 18e4, nm = 20, rm = /*@__PURE__*/ s("room left while preparing offer"), im = (e) => {
	let t = /* @__PURE__ */ new WeakMap(), n = /* @__PURE__ */ new Set(), r = !1, i = (e) => {
		let r = t.get(e);
		r?.phase === "leased" && K(r.timer), n.delete(e), t.set(e, { phase: "closed" }), e.destroy();
	}, a = (e) => {
		if (r || e.isDead) return !1;
		let i = t.get(e);
		if (!i) return !0;
		switch (i.phase) {
			case "leased": return K(i.timer), n.delete(e), t.set(e, { phase: "claimed" }), !0;
			case "claimed": return !0;
			case "closed": return !1;
			default: return c(i);
		}
	}, o = (e) => {
		t.get(e)?.phase === "leased" && i(e);
	}, s = (s, c, l, u = nm) => {
		let d = async (s = !1) => {
			if (r) throw rm;
			let f = e(), p = fe(u);
			try {
				let e = await l(f, p);
				if (r) throw rm;
				if (c) {
					let r = setTimeout(() => {
						t.get(f)?.phase === "leased" && i(f);
					}, tm);
					return q(r), t.set(f, {
						phase: "leased",
						timer: r
					}), n.add(f), {
						peer: f,
						offer: e,
						offerId: p,
						claim: () => {
							a(f);
						},
						reclaim: () => o(f)
					};
				}
				return {
					peer: f,
					offer: e,
					offerId: p
				};
			} catch (e) {
				if (f.destroy(), !s && !r) return d(!0);
				throw e;
			}
		};
		return pe(ue(s, () => d()));
	};
	return {
		checkout: s,
		getOffers: (e, t) => s(e, !0, t),
		claimLeased: a,
		reclaimLeased: o,
		destroy: () => {
			if (!r) {
				r = !0;
				for (let e of Array.from(n)) i(e);
			}
		}
	};
}, 
// node_modules/@trystero-p2p/core/dist/peer.mjs
am = 15e3, om = 150, sm = 5e3, cm = "icecandidate", lm = "icegatheringstatechange", um = "iceconnectionstatechange", dm = "offer", fm = "answer", pm = /out of range/i, mm = 128, hm = 8192, gm = (e, t) => {
	let { trickleIce: n, rtcConfig: r, rtcPolyfill: i, turnConfig: a } = t, o = [...r?.iceServers ?? _m, ...a ?? []], l = new (i ?? RTCPeerConnection)({
		...r,
		iceServers: o
	}), u, d, f, p = /* @__PURE__ */ new Set(), m = n !== !1, h = [], g = null, _ = /* @__PURE__ */ new WeakMap(), v = (e, t) => {
		let n = _.get(e);
		n || (n = /* @__PURE__ */ new Set(), _.set(e, n)), n.add(t);
	}, y = { phase: "open" }, b = { phase: "idle" }, x = 0, S = { phase: "unbound-idle" }, C, w = [], T, E = [], D = null, O, k = null, A = e ? new Promise((e) => {
		k = e;
	}) : void 0, j = (e) => {
		if (k) {
			let t = k;
			k = null, O = e, t(e);
		}
	}, M = () => {
		y.phase === "disconnected-grace" && (K(y.timer), y = { phase: "open" });
	}, P = () => {
		y.phase !== "closed" && (y.phase === "disconnected-grace" && K(y.timer), y = { phase: "closed" }, x += 1, b = { phase: "idle" }, j(), S.phase === "unbound-buffering" && (K(S.deadlineTimer), S.queue.length = 0), S = { phase: "closed" }, C = void 0, w.length = 0, T = void 0, E.length = 0, h.length = 0, p.forEach((e) => e()), d?.());
	}, F = () => (y.phase !== "closed" && l.connectionState === "closed" && P(), y.phase === "closed"), L = (e) => {
		if (!F()) {
			if (e.type === dm) {
				let t = k !== null;
				if (j(e), t && !C && !l.remoteDescription) return;
			}
			C ? C(e) : w.push(e);
		}
	}, R = (e) => {
		if (!F()) {
			if (C) {
				let t = C;
				C = (n) => {
					t(n), e(n);
				};
			} else {
				C = e;
				for (let e of w.splice(0)) {
					if (F() || !C) break;
					C(e);
				}
			}
		}
	}, z = (e) => ({
		type: e.localDescription?.type ?? dm,
		sdp: e.localDescription?.sdp ?? ""
	}), ee = () => l.remoteDescription?.sdp?.match(/a=ice-ufrag:(\S+)/)?.[1] ?? null, te = (e) => {
		if (!l.remoteDescription) return !1;
		let t = (l.remoteDescription.sdp?.match(/^m=/gm) ?? []).length;
		if (typeof e.sdpMLineIndex == "number" && t > 0 && e.sdpMLineIndex >= t) return !1;
		let n = ee();
		return !(n && e.usernameFragment && e.usernameFragment !== n);
	}, ne = async (e) => {
		try {
			return await l.addIceCandidate(e), !0;
		} catch (t) {
			if (t instanceof Error && pm.test(t.message) && typeof e.sdpMLineIndex == "number") return !1;
			throw t;
		}
	}, B = (e) => {
		F() || (h.length >= mm && h.shift(), h.push(e));
	}, V = async () => {
		if (F() || !l.remoteDescription || g && (await g, F() || !l.remoteDescription) || !h.length) return;
		let e = (async () => {
			let e = [];
			try {
				for (; !F() && l.remoteDescription && h.length > 0;) {
					let t = ee();
					for (let n of h.splice(0)) {
						if (F()) return;
						t && n.usernameFragment && n.usernameFragment !== t || te(n) && await ne(n) || e.push(n);
					}
				}
			} finally {
				if (!F() && e.length > 0) {
					let t = h.splice(0);
					for (let n of [...e, ...t]) B(n);
				}
				g = null;
			}
		})();
		g = e, await e;
	}, H = async (e) => {
		g || !te(e) ? B(e) : await ne(e) || B(e);
	}, U = (e) => {
		e.binaryType = "arraybuffer", e.bufferedAmountLowThreshold = 65535;
		let t = () => {
			N("excessive pre-handler data; disconnecting peer"), e.close(), l.close(), P();
		};
		e.onmessage = (n) => {
			if (D !== e || S.phase === "closed") return;
			let r = n.data, i = S.phase === "bound" ? rl : il;
			if (!(r instanceof ArrayBuffer) && !ArrayBuffer.isView(r) || r.byteLength > i) t();
			else switch (S.phase) {
				case "bound":
					S.handler(r);
					break;
				case "unbound-idle": {
					let e = setTimeout(t, al);
					q(e), S = {
						phase: "unbound-buffering",
						queue: [r],
						deadlineTimer: e
					};
					break;
				}
				case "unbound-buffering":
					if (S.queue.length >= 64) {
						t();
						return;
					}
					S.queue.push(r);
					break;
				default: c(S);
			}
		}, e.onopen = () => {
			D === e && !F() && u?.();
		}, e.onclose = () => {
			D === e && P();
		}, e.onerror = ({ error: t }) => {
			D !== e || F() || t?.errorDetail === "sctp-failure" && (t.sctpCauseCode === 12 || /^User-Initiated Abort\b/.test(t.message)) || f?.(rt(t, "data channel error"));
		};
	}, re = pt(o, /^turns?:/i), ie = !re && pt(o, /^stuns?:/i), ae = re ? /\btyp relay\b/ : ie ? /\btyp (?:srflx|relay|prflx)\b/ : /\btyp (?:host|srflx|relay|prflx)\b/, oe = async (e) => (await new Promise((t) => {
		let n = !1, r = null, i = () => {
			n || (n = !0, K(c), K(r), e.removeEventListener(lm, o), e.removeEventListener(cm, s), p.delete(i), t());
		}, a = (t = "") => {
			if (n) return;
			let a = `${e.localDescription?.sdp ?? ""}
${t}`;
			ae.test(a) && (K(r), r = setTimeout(i, om), q(r));
		}, o = () => {
			e.iceGatheringState === "complete" || F() ? i() : a();
		}, s = (e) => {
			let { candidate: t } = e;
			t ? a(t.candidate) : i();
		}, c = setTimeout(i, am);
		q(c), p.add(i), e.addEventListener(lm, o), e.addEventListener(cm, s), o();
	}), z(e)), W = () => m ? z(l) : oe(l), se = async (e) => {
		let t = await W();
		if (!(F() || e !== void 0 && x !== e)) return L(t), t;
	};
	e ? (D = l.createDataChannel("data"), U(D)) : l.ondatachannel = ({ channel: e }) => {
		D && D !== e && (D.onopen = D.onclose = D.onmessage = D.onerror = null, D.close()), D = e, U(e);
	};
	let ce = async () => {
		if (F() || b.phase !== "idle" || l.signalingState !== "stable") {
			F() && j();
			return;
		}
		let e = ++x;
		b = {
			phase: "making-offer",
			gen: e
		};
		try {
			return await l.setLocalDescription(), F() || x !== e ? void 0 : await se(e);
		} catch (t) {
			if (x !== e) return;
			j(), f?.(rt(t, "failed to create local offer"));
		} finally {
			b.phase === "making-offer" && b.gen === e && (b = { phase: "idle" });
		}
	};
	l.onnegotiationneeded = () => {
		ce();
	}, l.onicecandidate = ({ candidate: e }) => {
		if (!m || !e || F()) return;
		let t = typeof e.toJSON == "function" ? e.toJSON() : {
			candidate: e.candidate,
			sdpMid: e.sdpMid,
			sdpMLineIndex: e.sdpMLineIndex,
			usernameFragment: e.usernameFragment
		};
		L({
			type: tt,
			sdp: JSON.stringify(t)
		});
	};
	let le = () => l.connectionState === "disconnected" || l.iceConnectionState === "disconnected", ue = () => {
		if (y.phase === "closed") return;
		let e = l.connectionState, t = l.iceConnectionState;
		if (e === "failed" || e === "closed" || t === "failed" || t === "closed") P();
		else if (e === "connected" || e === "connecting" || t === "connected" || t === "completed" || t === "checking") M();
		else if (le() && y.phase === "open") {
			let e = setTimeout(() => {
				y.phase === "disconnected-grace" && (y = { phase: "open" }, le() && P());
			}, sm);
			q(e), y = {
				phase: "disconnected-grace",
				timer: e
			};
		}
	};
	return l.onconnectionstatechange = ue, l.addEventListener(um, ue), l.ontrack = (e) => {
		let t = e.streams[0];
		t && !F() && (T ? T(t) : E.push(t));
	}, e && queueMicrotask(() => {
		!F() && b.phase === "idle" && l.signalingState === "stable" && !l.localDescription && l.onnegotiationneeded?.(new Event("negotiationneeded"));
	}), {
		connection: l,
		get channel() {
			return D;
		},
		get isDead() {
			return F();
		},
		getOffer: async () => {
			if (e) return k === null ? O && !l.remoteDescription ? O : l.localDescription?.type === dm ? W() : O : A;
		},
		async signal(t) {
			if (!F()) {
				if (t.type === "candidate") {
					if (t.sdp.length > hm) return;
					try {
						let e = JSON.parse(t.sdp);
						e && typeof e == "object" && await H(e);
					} catch (e) {
						f?.(rt(e, "failed to parse remote candidate"));
					}
				} else if (D?.readyState !== "open" || t.sdp?.includes("a=rtpmap")) try {
					let n = { ...t };
					if (t.type === dm) {
						let t = b.phase === "making-offer" || l.signalingState !== "stable" && b.phase !== "applying-remote-answer";
						return t && e ? void 0 : (x += 1, b.phase === "making-offer" && (b = { phase: "idle" }), t && l.signalingState !== "stable" ? await pe([l.setLocalDescription({ type: "rollback" }), l.setRemoteDescription(n)]) : await l.setRemoteDescription(n), await V(), await l.setLocalDescription(), await se());
					}
					if (t.type === fm) {
						b = { phase: "applying-remote-answer" };
						try {
							await l.setRemoteDescription(n), await V();
						} finally {
							b.phase === "applying-remote-answer" && (b = { phase: "idle" });
						}
					}
				} catch (e) {
					F() || f?.(rt(e, "failed to apply remote signal"));
				}
			}
		},
		sendData: (e) => {
			if (F() || !D || D.readyState === "closing" || D.readyState === "closed") throw s(I);
			D.send(e);
		},
		destroy: () => {
			M(), j(), D?.close(), l.connectionState !== "closed" && l.close(), P();
		},
		setHandlers: (e) => {
			if ("connect" in e && (u = e.connect), "close" in e && (d = e.close), "error" in e && (f = e.error), "data" in e && S.phase !== "closed") {
				let t = e.data;
				if (t) {
					let e = [];
					S.phase === "unbound-buffering" && (K(S.deadlineTimer), e = S.queue.splice(0)), S = {
						phase: "bound",
						handler: t
					};
					for (let t of e) {
						if (S.phase !== "bound") break;
						S.handler(t);
					}
				} else S.phase === "unbound-buffering" && K(S.deadlineTimer), S = { phase: "unbound-idle" };
			}
			if (e.signal && R(e.signal), "stream" in e && !F() && (T = e.stream)) for (let e of E.splice(0)) {
				if (F() || !T) break;
				T(e);
			}
		},
		addStream: (e) => {
			e.getTracks().forEach((t) => {
				let n = l.addTrack(t, e);
				n && v(e, n);
			});
		},
		removeStream: (e) => {
			let t = _.get(e);
			if (t) {
				_.delete(e), t.forEach((e) => l.removeTrack(e));
				return;
			}
			let n = e.getTracks();
			l.getSenders().forEach((e) => {
				e.track && n.includes(e.track) && l.removeTrack(e);
			});
		},
		addTrack: (e, t) => {
			let n = l.addTrack(e, t);
			n && t && v(t, n);
		},
		removeTrack: (e, t) => {
			let n = l.getSenders().find((t) => t.track === e);
			n && (t && _.get(t)?.delete(n), l.removeTrack(n));
		},
		replaceTrack: (e, t) => {
			let n = l.getSenders().find((t) => t.track === e);
			if (n) return n.replaceTrack(t);
		}
	};
}, _m = [...ue(3, (e, t) => `stun:stun${t || ""}.l.google.com:19302`), "stun:stun.cloudflare.com:3478"].map((e) => ({ urls: e })), 
// node_modules/@trystero-p2p/core/dist/actions.mjs
eh = 64, th = "request failed", nh = (e) => J(e) && typeof e.r == "string" ? e : null, rh = (e) => {
	let t = nh(e);
	return t ? [t.r, Object.hasOwn(t, "m") ? t.m : void 0] : null;
}, ih = (e) => {
	let t = nh(e);
	return t ? [t.r, typeof t.e == "string" ? t.e : void 0] : null;
}, ah = (e, t) => t === void 0 ? e : {
	...e,
	metadata: t
}, oh = (e) => {
	if (J(e) && j in e) {
		let t = e[j];
		return [_t(t) ? t : void 0, Object.hasOwn(e, "m") ? e.m : void 0];
	}
	return [void 0, e];
}, sh = (e) => {
	if (e === void 0) return [];
	let t = [e].flat().filter(Boolean);
	if (t.length === 0) throw s("action roles must contain at least one non-empty role name");
	return [...new Set(t)].sort();
}, ch = (e) => {
	let t = e.getTransport, n = (t) => e.getPeerUserId ? e.getPeerUserId(t) : t, r = (t) => e.getPeerRoles ? [...e.getPeerRoles(t)] : [], i = (e) => !!t(e, !1)?.isOpen, a = Object.create(null), o = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), { makeWireAction: d, handleData: f, clearPeer: p } = od({
		resolveTransport: t,
		getPeerIds: e.getPeerIds,
		canReceiveFromPeer: e.canReceiveFromPeer,
		onPeerError: e.onPeerError,
		...e.broadcastInline ? { broadcastInline: e.broadcastInline } : {},
		...e.onUnknownType ? { onUnknownType: e.onUnknownType } : {},
		...e.maxReceiveBytes === void 0 ? {} : { maxReceiveBytes: e.maxReceiveBytes }
	}), m = (e, t) => e ? (r, i) => {
		let a = e(r, ah({
			peerId: i,
			userId: n(i)
		}, t));
		a && typeof a.then == "function" && Promise.resolve(a).catch((e) => P("progress handler", e));
	} : void 0, h = (t, r = {}) => {
		let i = t.startsWith("@_") ? t : `@_${t}`, a = !!r.sendToPending, s = d(i, r), c = o.get(i);
		if (c) return c;
		let [l, u, , f] = O("progress handler"), [p, h] = O("internal action handler", (e) => {
			s.onMessage(e ? (e, t, r) => {
				h(e, ah({
					peerId: t,
					userId: n(t)
				}, r));
			} : null);
		}), [g, _] = k("onReceive", (e) => {
			s.onReceive(e ? (t) => e(ah({
				peerId: t.peerId,
				userId: n(t.peerId),
				byteLength: t.byteLength,
				signal: t.signal
			}, t.metadata)) : null);
		});
		s.onProgress((e, t, r) => {
			f() && u(e, ah({
				peerId: t,
				userId: n(t)
			}, r));
		});
		let v = A({
			send: (t, n = {}) => s.send(t, e.resolveSendTarget ? e.resolveSendTarget(n.target, a) : n.target, n.metadata, m(n.onProgress, n.metadata), n.signal),
			onMessage: (e, t) => p(e, t),
			onReceiveProgress: (e, t) => l(e, t),
			onReceive: (e, t) => g(e ?? _(), t)
		}, [
			"onMessage",
			"onReceive",
			"onReceiveProgress"
		]);
		return o.set(i, v), v;
	}, g = (e) => {
		let t = e.state;
		switch (t.phase) {
			case "done": return !1;
			case "preparing": return e.state = { phase: "done" }, l.delete(e.requestId), t.controller.abort(), !0;
			case "active": return e.state = { phase: "done" }, K(t.timer), l.delete(e.requestId), t.controller.abort(), !0;
			default: return c(t);
		}
	}, _ = (e) => e.state.phase === "done", v = (e, t) => {
		if (e.state.phase !== "preparing") return !1;
		let n = null;
		return t !== void 0 && (n = setTimeout(() => {
			e.state.phase === "active" && e.reject(hu("timeout", "request timed out"));
		}, t), q(n)), e.state = {
			phase: "active",
			controller: e.state.controller,
			timer: n
		}, !0;
	}, y = (e, t) => {
		p(e);
		let n = u.get(e);
		n && (u.delete(e), n.forEach((e) => e.abort()));
		let r = hu("disconnected", nt(t, I));
		for (let t of Array.from(l.values())) if (t.peerId === e) switch (t.state.phase) {
			case "preparing":
			case "active":
				t.reject(r);
				break;
			case "done": break;
			default: c(t.state);
		}
	}, b = (e, t) => {
		let n = ih(t), r = n ? l.get(n[0]) : void 0;
		return n && r && r.state.phase === "active" && r.peerId === e ? [n, r] : null;
	}, x = d("@_response", { receiveScope: (e, t) => {
		let i = b(e, t);
		if (!i) return null;
		let [a, o] = i;
		if (o.state.phase !== "active") return null;
		let s = a[1] === void 0 ? o.getReceive() : null;
		return [
			a[0],
			o.state.controller.signal,
			s ? (e) => s({
				byteLength: e.byteLength,
				peerId: e.peerId,
				userId: n(e.peerId),
				kind: "response",
				signal: e.signal,
				roles: r(e.peerId)
			}) : null,
			(e) => {
				o.reject(hu("rejected", e));
			}
		];
	} });
	x.onProgress((e, t, r) => {
		let i = b(t, r);
		i && i[0][1] === void 0 && i[1].emitReceiveProgress(e, {
			peerId: t,
			userId: n(t)
		});
	}), x.onMessage((e, t, n) => {
		let r = b(t, n);
		if (!r) return;
		let [i, a] = r;
		i[1] === void 0 ? a.resolve(e) : a.reject(hu("rejected", i[1]));
	});
	let S = (t, o, c) => {
		if (!c && t.startsWith("@_")) throw s(`action namespace "${t}" is reserved for internal protocol use`);
		if (o && ("onMessage" in o || "onRequest" in o || "onReceive" in o || "onReceiveProgress" in o)) throw s("makeAction config does not accept event handlers; subscribe via action.on*(fn)");
		let f = o?.kind ?? "message", p = sh(o?.roles), h = p.length > 0, y = a[t];
		if (y) {
			if (y.kind !== f || y.internal !== c || !((e, t) => e.length === t.length && e.every((e, n) => e === t[n]))(y.requiredRoles, p)) throw oe(t);
			return y.action;
		}
		h && e.registerActionAuthority?.(t, p);
		let b = d(t), [S, C, w, T] = O("progress handler"), E = (e) => oh(f === "request" ? rh(e)?.[1] : e), D = (t) => (e.resolveRequestTarget ? e.resolveRequestTarget(t, !1) : t) ?? t, M = (e, t) => ah({
			peerId: e,
			userId: n(e),
			roles: r(e)
		}, t), N = (e, t) => ({
			...M(e.peerId, t),
			byteLength: e.byteLength,
			signal: e.signal,
			kind: f
		}), P = () => {
			!I() && !h ? b.onReceive(null) : b.onReceive((t) => {
				let [n, r] = E(t.metadata);
				if (!h) {
					let e = I();
					return !e || e(N(t, r));
				}
				if (!e.authorizePeerAction) return !1;
				let i = e.authorizePeerAction(t.peerId, p, n), a = (e) => {
					if (!e) return !1;
					let n = I();
					return !n || n(N(t, r));
				};
				return typeof i == "boolean" ? a(i) : i.then(a, () => !1);
			});
		}, [F, I, L] = k("onReceive", () => P());
		P(), b.onProgress((e, t, r) => {
			if (T()) {
				let [, i] = E(r);
				C(e, ah({
					peerId: t,
					userId: n(t)
				}, i));
			}
		});
		let R = async (n) => {
			if (!h) return n;
			if (!e.getLocalActionCert) throw s(`${H} for action "${t}": requires [${p.join(", ")}]`);
			return ((e, t) => e ? {
				[j]: e,
				...t === void 0 ? {} : { m: t }
			} : t)(await e.getLocalActionCert(p, t), n);
		};
		if (f === "message") {
			let n = (t, n, r) => {
				if (h && (!e.authorizePeerAction || e.authorizePeerAction(n, p) !== !0)) return;
				let [, a] = oh(r);
				i(t, M(n, a));
			}, [r, i, o] = O("action handler", (e) => b.onMessage(e ? n : null)), s = A({
				send: async (t, n = {}) => {
					gu(n.signal);
					let r = h ? await R(n.metadata) : n.metadata;
					await b.send(t, e.resolveSendTarget ? e.resolveSendTarget(n.target, !1) : n.target, r, m(n.onProgress, n.metadata), n.signal);
				},
				onMessage: (e, t) => r(e, t),
				onReceive: (e, t) => F(e, t),
				onReceiveProgress: (e, t) => S(e, t)
			}, [
				"onMessage",
				"onReceive",
				"onReceiveProgress"
			]);
			return a[t] = {
				kind: f,
				requiredRoles: p,
				action: s,
				internal: c,
				clear: () => {
					o(), L(), w();
				}
			}, s;
		}
		b.onReject((e, t, n) => {
			let r = rh(t);
			r && x.send(null, e, {
				r: r[0],
				e: n
			}).catch(G);
		});
		let z = (t, n, r) => {
			let i = rh(r);
			if (!i) return;
			let a = i[0], o = u.get(n);
			if ((o?.size ?? 0) >= eh) {
				x.send(null, n, {
					r: a,
					e: "too many concurrent requests"
				}).catch(G);
				return;
			}
			let c = new AbortController();
			o || (o = /* @__PURE__ */ new Set(), u.set(n, o)), o.add(c), (async () => {
				if (h && (!e.authorizePeerAction || await e.authorizePeerAction(n, p) !== !0)) throw s(`${H} for request`);
				let r = te();
				if (!r) throw s("no active request handler");
				let [, a] = oh(i[1]), o = await r(t, {
					...M(n, a),
					signal: c.signal
				});
				if (o === void 0) throw s("request handler returned undefined");
				return o;
			})().then((e) => c.signal.aborted ? void 0 : x.send(e, n, { r: a }, void 0, c.signal), (e) => c.signal.aborted ? void 0 : x.send(null, n, {
				r: a,
				e: nt(e, th).slice(0, 512)
			}, void 0, c.signal)).catch(G).finally(() => {
				let e = u.get(n);
				e?.delete(c), e && !e.size && u.delete(n), c.abort();
			});
		}, [ee, te, ne] = k("onRequest", (e) => b.onMessage(e ? z : null)), B = async (e, t, n, r) => {
			let { metadata: a, onProgress: o, signal: s, timeoutMs: c } = r;
			if (gu(s), !i(t)) throw hu("disconnected", se(n));
			let u = crypto.randomUUID(), d = new AbortController(), { promise: f, resolve: p, reject: y } = Promise.withResolvers();
			f.catch(G);
			let x = {
				requestId: u,
				peerId: t,
				state: {
					phase: "preparing",
					controller: d
				},
				getReceive: I,
				emitReceiveProgress: C,
				resolve: (e) => {
					g(x) && p(e);
				},
				reject: (e) => {
					g(x) && y(e);
				}
			};
			if (l.set(u, x), s) {
				let e = () => {
					x.reject(hu("aborted", V));
				};
				s.aborted ? e() : s.addEventListener("abort", e, {
					once: !0,
					signal: d.signal
				});
			}
			if (_(x)) return await f;
			let S = a;
			if (h) {
				try {
					S = await R(a);
				} catch (e) {
					return x.reject(rt(e, th)), await f;
				}
				if (_(x)) return await f;
				if (!i(t)) return x.reject(hu("disconnected", se(n))), await f;
			}
			if (!v(x, c)) return await f;
			try {
				let n = s ? AbortSignal.any([d.signal, s]) : d.signal;
				return b.send(e, t, S === void 0 ? { r: u } : {
					r: u,
					m: S
				}, m(o, a), n).catch((e) => {
					x.reject(rt(e, th));
				}), await f;
			} finally {
				x.reject(hu("aborted", V));
			}
		}, U = A({
			request: (e, t) => {
				let { target: n, ...r } = t;
				return B(e, D(n), n, r);
			},
			requestMany: async (e, t) => {
				let { targets: r, onResult: i, ...a } = t;
				return gu(a.signal), pe(r.map(async (t) => {
					let r = D(t), o = {
						peerId: r,
						userId: n(r) || t
					}, s;
					try {
						s = {
							...o,
							status: "fulfilled",
							value: await B(e, r, t, a)
						};
					} catch (e) {
						let t = rt(e, th);
						if (t.kind === "aborted" || !t.kind) throw t;
						s = t.kind === "timeout" || t.kind === "disconnected" ? {
							...o,
							status: t.kind
						} : {
							...o,
							status: "rejected",
							error: t
						};
					}
					return i?.(s), s;
				}));
			},
			onRequest: (e, t) => ee(e, t),
			onReceive: (e, t) => F(e, t),
			onReceiveProgress: (e, t) => S(e, t)
		}, [
			"onRequest",
			"onReceive",
			"onReceiveProgress"
		]);
		return a[t] = {
			kind: f,
			requiredRoles: p,
			action: U,
			internal: c,
			clear: () => {
				ne(), L(), w();
			}
		}, U;
	};
	return {
		makeAction: ((e, t) => S(e, t, !1)),
		makeInternalAction: h,
		makeInternalRequestAction: (e) => {
			let t = e.startsWith("@_") ? e : `@_${e}`;
			return S(t, { kind: "request" }, !0);
		},
		handleData: f,
		clearPeer: y,
		clearListeners: () => {
			et(a).forEach((e) => {
				e.internal || e.clear();
			});
		}
	};
}, 
// node_modules/@trystero-p2p/core/dist/handshake.mjs
lh = /*@__PURE__*/ s("peer identity verification failed"), uh = /*@__PURE__*/ s("peer disconnected during handshake"), dh = 1e4, fh = 16, ph = `__${u0}_id`, mh = /*@__PURE__*/ i("id-hs", 2), hh = (e) => {
	if (!e || typeof e != "string") return [];
	let t = e.matchAll(/^a=fingerprint:([^\r\n]+)$/gm), n = /* @__PURE__ */ new Set();
	for (let e of t) {
		let t = e[1]?.trim().toLowerCase();
		t && n.add(t);
	}
	return [...n].sort();
}, gh = async (e, t, n, r, i = []) => {
	if (!e || typeof e != "object" || e[ph] !== t || typeof e.n != "string" || e.n.length < 16 || !Array.isArray(e.dtls) || !mt(e.uid) || typeof e.pk != "string" || typeof e.uk != "string" || t === 2 && (typeof e.ps != "string" || typeof e.us != "string")) throw lh;
	let a = e.dtls.filter((e) => typeof e == "string");
	if (r.length > 0 && r.join(",") !== a.join(",") || i.length > 0 && a.length === 0) throw s("DTLS fingerprint mismatch");
	let o = _i(e.pk), c = _i(e.uk);
	if (!o || !c) throw lh;
	let [l, u] = await pe([!!(n && typeof n == "string") && ua(n, o, "peerId"), da(e.uid, c)]);
	if (!l || !u) throw lh;
	return [
		e.n,
		a,
		e.uid,
		o,
		c,
		typeof e.ps == "string" ? e.ps : void 0,
		typeof e.us == "string" ? e.us : void 0
	];
}, _h = async (e, t, n, r, i) => {
	let [a, o] = await pe([ca(y(t), e, r), ca(y(n), e, i)]);
	if (!a || !o) throw lh;
}, eg = (e) => {
	let { endpointIdentityP: t, appId: n, roomId: r, getUserIdentity: i, onVerified: a } = e, o = async (e, n) => {
		let [r, i] = await pe([(await t).sign(e), n.sign(e)]);
		return {
			ps: v(r),
			us: v(new Uint8Array(i))
		};
	}, c = (e, t, r, i, a, o, s, c, u) => d(l([
		mh,
		n,
		e,
		t,
		r,
		i,
		a,
		o,
		s,
		c,
		u
	]));
	return { run: async (n, l, u, d, f) => {
		let [p, m, h] = await pe([
			r,
			i(),
			t
		]), g = h.peerId, _ = f ?? e.getPeerHandle?.(n), v = hh(_?.connection?.localDescription?.sdp), y = hh(_?.connection?.remoteDescription?.sdp);
		if (_?.connection && (!v.length || !y.length)) throw s("DTLS fingerprint missing");
		let b = (e, t, n) => l({
			[ph]: e,
			n: t,
			dtls: v,
			uid: m.userId,
			pk: gi(h.signPubJwk),
			uk: gi(m.signPubJwk),
			...n
		}), x = (e, t) => gh(e, t, n, y, v), S = (e) => y.length > 0 ? y : e, C = (e, t, n) => ({
			userId: e,
			peerPubKey: t,
			userPubKey: n
		});
		if (d) {
			let e = crypto.randomUUID();
			await b(1, e);
			let { data: t } = await u(), [r, i, s, d, f, h, y] = await x(t, 2), w = c(p, g, n, e, r, v, S(i), m.userId, s);
			await _h(w, h, y, d, f);
			let T = await o(w, m), E = () => l({
				[ph]: 3,
				...T
			}), D = C(s, d, f);
			try {
				a?.(n, D, _);
			} catch (e) {
				throw e === z && await E(), e;
			}
			return await E(), D;
		}
		let { data: w } = await u(), [T, E, D, O, k] = await x(w, 1), A = crypto.randomUUID(), j = c(p, n, g, T, A, S(E), v, D, m.userId);
		await b(2, A, await o(j, m));
		let { data: M } = await u();
		if (!M || typeof M != "object") throw lh;
		let N = M;
		if (N[ph] !== 3 || typeof N.ps != "string" || typeof N.us != "string") throw lh;
		await _h(j, N.ps, N.us, O, k);
		let P = C(D, O, k);
		return a?.(n, P, _), P;
	} };
}, tg = (e, t) => {
	e.messages.length = 0;
	for (let [, n] of e.waiters.splice(0)) n(t);
}, ng = (e) => {
	"timer" in e && K(e.timer);
}, rg = (e) => {
	let { selfIdP: t, onPeerHandshake: n, onHandshakeError: r, deferResponderReady: i, sendHandshakeData: a, sendHandshakeReady: o, onLocalHandshakePassed: l, acquireAdmissionSlot: u, beforeSendHandshakeReady: d, onActivate: f, onFailure: p } = e, m = /* @__PURE__ */ new Map(), h = (e, t) => {
		let n = m.get(e);
		if (!(!n || n.phase === "active" || t && n.peer !== t)) return n;
	}, g = (e, t) => {
		ng(t), m.set(e, {
			phase: "active",
			peer: t.peer
		}), f(e, t.peer);
	}, _ = (e, t, n) => {
		let i = m.get(e);
		i && i.peer === t && (ng(i), r?.(e, n), p(e, t, n));
	}, v = (e, t, n, r) => {
		if (!u(e, t)) return;
		let i = h(e, t);
		if (!i) return;
		let a = r || i.phase === "awaiting-remote-ready" || "remoteReady" in i && i.remoteReady;
		m.set(e, {
			phase: "preparing-ready",
			peer: t,
			timer: n,
			remoteReady: a
		});
		let c = (n) => {
			let r = m.get(e);
			if (!r || r.phase !== "preparing-ready" || r.peer !== t) return;
			let i = r.remoteReady;
			i ? (ng(r), m.set(e, {
				phase: "active",
				peer: t
			})) : m.set(e, {
				phase: "awaiting-peer-ready",
				peer: t,
				timer: r.timer
			}), o(n || "", e).catch((n) => _(e, t, s(`handshake ready send failed: ${nt(n, "send failed")}`))), i && f(e, t);
		}, l;
		try {
			l = d(e, t);
		} catch {
			l = void 0;
		}
		l ? l.then(c, () => c()) : c();
	}, y = (e, t) => {
		let n = m.get(e);
		n && (ng(n), "queue" in n && tg(n.queue, t), m.delete(e));
	};
	return {
		addPeer: (e, t) => {
			m.has(e) && y(e, uh), m.set(e, {
				phase: "added",
				peer: t,
				queue: {
					messages: [],
					waiters: []
				},
				remoteReady: !1
			});
		},
		clearPeer: y,
		canReceiveFromPeer: (e, t) => {
			let n = m.get(e);
			return !(!n || n.phase !== "active" && !t);
		},
		start: (e, r) => {
			let o = m.get(e);
			if (!o || o.phase !== "added" || o.peer !== r) return;
			let c = setTimeout(() => _(e, r, s(`handshake timed out after ${dh}ms`)), dh);
			q(c), m.set(e, {
				phase: "running-steps",
				peer: r,
				timer: c,
				role: "resolving",
				queue: o.queue,
				remoteReady: o.remoteReady
			});
			let u = async (t, n) => {
				if (m.get(e)?.peer !== r) throw uh;
				await a(t, e, n);
			}, d = () => new Promise((t, n) => {
				let i = m.get(e);
				if (!i || i.peer !== r || i.phase !== "running-steps") {
					n(uh);
					return;
				}
				let a = i.queue.messages.shift();
				a ? t(a) : i.queue.waiters.push([t, n]);
			});
			t.then((t) => {
				let i = t < e, a = m.get(e);
				return a?.phase === "running-steps" && a.peer === r && m.set(e, {
					...a,
					role: i ? "initiator" : "responder"
				}), n(e, u, d, i, r);
			}).then(() => {
				let t = m.get(e);
				if (!t || t.phase !== "running-steps" || t.peer !== r || (tg(t.queue, uh), !l(e, r))) return;
				let n = m.get(e);
				n && n.phase === "running-steps" && n.peer === r && (i && n.role === "responder" && !n.remoteReady ? m.set(e, {
					phase: "awaiting-remote-ready",
					peer: r,
					timer: n.timer
				}) : v(e, r, n.timer, n.remoteReady));
			}).catch((t) => _(e, r, rt(t, "handshake failed")));
		},
		receiveData: (e, t, n) => {
			let r = m.get(t);
			if (!r || !("queue" in r)) return;
			let i = n === void 0 ? { data: e } : {
				data: e,
				metadata: n
			}, a = r.queue.waiters.shift();
			a ? a[0](i) : r.queue.messages.length >= fh ? _(t, r.peer, s("too many pending handshake messages")) : r.queue.messages.push(i);
		},
		receiveReady: (e) => {
			let t = m.get(e);
			if (t && t.phase !== "active") switch (t.phase) {
				case "added":
				case "running-steps":
				case "preparing-ready":
					m.set(e, {
						...t,
						remoteReady: !0
					});
					return;
				case "awaiting-remote-ready":
					v(e, t.peer, t.timer, !0);
					return;
				case "awaiting-peer-ready":
					g(e, t);
					return;
				default: c(t);
			}
		},
		getPeer: (e) => m.get(e)?.peer
	};
}, 
// node_modules/@trystero-p2p/core/dist/media.mjs
ig = (e) => e?.phase === "waiting" || e?.phase === "active", ag = (e) => {
	if (!J(e) || typeof e.k != "string") return null;
	let t = e.t, n = Object.hasOwn(e, "m");
	return {
		key: e.k,
		streamId: typeof e.s == "string" ? e.s : void 0,
		expectedTrackCount: typeof t == "number" && Number.isInteger(t) && t >= 0 ? t : void 0,
		hasMetadata: n,
		metadata: n ? e.m : void 0
	};
}, og = (e) => e?.getTracks?.() ?? [], sg = (e) => typeof e.id == "string" ? e.id : void 0, cg = (e, t) => e !== void 0 && e > 0 && t.length < e, lg = (e, t, n, r) => {
	typeof e.addEventListener == "function" && typeof e.removeEventListener == "function" && (e.addEventListener(t, n), r.push(() => {
		e.removeEventListener?.(t, n);
	}));
}, ug = () => {
	let e = /* @__PURE__ */ new WeakMap();
	return (t) => {
		let n = e.get(t);
		return n || (n = crypto.randomUUID(), e.set(t, n)), n;
	};
}, dg = () => {
	let e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new WeakMap();
	return {
		getStreamKey: ug(),
		rememberRemoteStream: (r, i, a) => {
			let o = n.get(i);
			o !== void 0 && e.get(o) === i && e.delete(o), n.set(i, r), e.set(r, i), a && t.set(a, i);
		},
		getRemoteStream: (n, r) => e.get(n) ?? (r ? t.get(r) : void 0),
		hasRemoteMedia: () => e.size > 0,
		clearRemote: () => {
			e.clear(), t.clear();
		}
	};
}, fg = (e, t) => {
	for (let [n, r] of e.streams) if (r.phase === "waiting" && (!t || n.id === t)) return n;
}, pg = (e) => {
	let t = 0;
	for (let n of e.streams.values()) n.phase === "waiting" && t++;
	return t;
}, mg = ({ iterate: e, isActive: t, preparePeer: n, getPeerUserId: r, onPeerError: i, onPeerMediaPinChange: a }) => {
	let o = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), [d, f, p] = O("peer stream handler"), m = ug(), h = /* @__PURE__ */ new WeakMap(), g = /* @__PURE__ */ new WeakMap(), _ = /* @__PURE__ */ new WeakMap(), v = 0, y = (e) => {
		let t = o.get(e);
		return t || (t = {
			identityCache: dg(),
			metaQueue: [],
			streams: /* @__PURE__ */ new Map()
		}, o.set(e, t)), t;
	}, b = (e) => {
		let t = u.get(e);
		return t || (t = { streams: /* @__PURE__ */ new Map() }, u.set(e, t)), t;
	}, x = (e) => {
		let t = o.get(e);
		if (!t) return !1;
		for (let e of t.streams.values()) if (e.phase === "active") return !0;
		return !1;
	}, S = (e) => {
		a?.(e, x(e) || ((e) => !!u.get(e)?.streams.size)(e));
	}, C = async (e, t) => {
		let r = t ?? (n ? await n(e) : void 0);
		if (!r) throw L;
		return r;
	}, w = (e) => {
		let t = e, n = /* @__PURE__ */ new Set();
		for (; !n.has(t);) {
			let e = _.get(t);
			if (!e) break;
			n.add(t), t = e;
		}
		return t;
	}, T = (e) => {
		let t = og(e), n = g.get(e);
		if (n) for (let e of t) n.has(e) || _.delete(e);
		return g.set(e, new Set(t)), t.map(w);
	}, E = (e, t) => {
		if ("active" in e && e.active === !1) return !1;
		let n = e.getTracks?.();
		return n ? t && n.length === 0 ? !1 : n.length === 0 || !n.every((e) => e?.readyState === "ended") : !0;
	}, D = (e, t, n, r) => {
		t.streams.get(n) === r && (r.cleanup(), t.streams.set(n, {
			phase: "inactive",
			key: r.key
		}), S(e));
	}, k = (e) => {
		for (let [t, n] of Array.from(e.streams.entries())) switch (n.phase) {
			case "waiting":
				n.cleanup(), e.streams.delete(t);
				break;
			case "active":
				n.cleanup(), e.streams.set(t, {
					phase: "inactive",
					key: n.key
				});
				break;
			case "inactive": break;
			default: c(n);
		}
	}, A = (e, t, n) => {
		let i = r ? r(e) : e;
		return t && n !== void 0 ? {
			peerId: e,
			userId: i,
			metadata: n
		} : {
			peerId: e,
			userId: i
		};
	}, j = (e, t) => {
		if (!e.metaQueue.length) return null;
		let n = sg(t), r = n ? e.metaQueue.findIndex((e) => !e.streamId || e.streamId === n) : 0;
		if (r < 0) return null;
		let i = e.metaQueue[r];
		return cg(i.expectedTrackCount, og(t)) ? null : (e.metaQueue.splice(r, 1), i);
	}, M = (e, n) => {
		if (!t(e)) return !1;
		let r = o.get(e);
		if (!r) return !1;
		let i = j(r, n);
		return i ? (F(e, r, i.key, n, i.hasMetadata, i.metadata), !0) : !1;
	}, P = (e, t, n) => {
		if (ig(t.streams.get(n)) || pg(t) >= 64) return;
		let r = [];
		lg(n, "addtrack", () => {
			M(e, n);
		}, r), t.streams.set(n, {
			phase: "waiting",
			cleanup: () => {
				for (; r.length > 0;) r.pop()();
			}
		});
	}, F = (e, n, r, i, a, o) => {
		if (!t(e)) return;
		n.identityCache.rememberRemoteStream(r, i, sg(i));
		let s = n.streams.get(i);
		ig(s) && s.cleanup();
		let c = og(i), u = !!(s?.phase === "active" && s.hadTracks || c.length > 0);
		if (!E(i, u)) {
			n.streams.set(i, {
				phase: "inactive",
				key: r
			}), s?.phase === "active" && S(e);
			return;
		}
		let d = a && o !== void 0 ? `m:${l(o)}` : "", p = s?.phase === "active" ? s.emittedSig : void 0, m = [], h = /* @__PURE__ */ new Set(), g = {
			phase: "active",
			key: r,
			hasMetadata: a,
			metadata: o,
			emittedSig: d,
			hadTracks: u,
			cleanup: () => {
				for (; m.length > 0;) m.pop()();
			}
		}, _ = () => {
			E(i, u) || D(e, n, i, g);
		}, v = (e) => {
			e && !h.has(e) && (h.add(e), u || (u = !0, n.streams.get(i) === g && (g = {
				...g,
				hadTracks: !0
			}, n.streams.set(i, g))), lg(e, "ended", _, m));
		};
		lg(i, "removetrack", _, m), lg(i, "inactive", _, m), lg(i, "addtrack", () => {
			if (n.streams.get(i) === g) {
				for (let e of og(i)) v(e);
				M(e, i) || _();
			}
		}, m);
		for (let e of c) v(e);
		g = {
			...g,
			hadTracks: u
		}, n.streams.set(i, g), S(e), p !== d && f(i, A(e, a, o));
	};
	return {
		addStream: async (t, n, r) => {
			let i = m(t), a = Object.hasOwn(n, "metadata") ? (h.set(t, n.metadata), n.metadata) : h.get(t), o = T(t);
			await pe(e(n.target, async (e, n) => {
				let s = ++v, l = b(e), d = l.streams.get(t);
				l.streams.set(t, d?.phase === "synced" ? {
					phase: "synced",
					syncGen: s,
					appliedTracks: d.appliedTracks
				} : {
					phase: "syncing-initial",
					syncGen: s
				}), S(e);
				let f = () => {
					let n = u.get(e), r = n?.streams.get(t);
					r?.syncGen === s && r.phase === "syncing-initial" && (n.streams.delete(t), n.streams.size || u.delete(e), S(e));
				}, p;
				try {
					p = await C(e, n);
				} catch (e) {
					throw f(), e;
				}
				if (u.get(e)?.streams.get(t)?.syncGen !== s) return;
				try {
					await r({
						k: i,
						s: t.id,
						...o.length > 0 ? { t: o.length } : {},
						...a === void 0 ? {} : { m: a }
					}, { target: e });
				} catch (e) {
					throw f(), e;
				}
				let m = u.get(e)?.streams.get(t);
				if (!m || m.syncGen !== s) return;
				let h = og(t), g = h.map(w);
				switch (m.phase) {
					case "syncing-initial":
						u.get(e)?.streams.set(t, {
							phase: "synced",
							syncGen: s,
							appliedTracks: new Set(g)
						}), g.length !== h.length || g.some((e, t) => e !== h[t]) ? g.forEach((e) => p.addTrack(e, t)) : p.addStream(t);
						return;
					case "synced": {
						let e = new Set(g);
						for (let n of m.appliedTracks.difference(e)) p.removeTrack(n, t), m.appliedTracks.delete(n);
						for (let n of e.difference(m.appliedTracks)) p.addTrack(n, t), m.appliedTracks.add(n);
						return;
					}
					default: c(m);
				}
			}));
		},
		removeStream: (t, n) => {
			n || (h.delete(t), g.delete(t)), e(n, (e, n) => {
				let r = u.get(e), i = r?.streams.get(t);
				if (r && (r.streams.delete(t), r.streams.size || u.delete(e)), S(e), n && i?.phase !== "syncing-initial" && (n.removeStream(t), i?.phase === "synced")) for (let e of i.appliedTracks.difference(new Set(og(t)))) n.removeTrack(e, t);
			});
		},
		replaceTrack: async (t, n, r) => {
			_.set(t, n), _.delete(n), await pe(e(r, async (e, r) => {
				let i = u.get(e), a = !1;
				if (i) for (let [e, r] of i.streams.entries()) r.phase === "synced" && r.appliedTracks.has(t) ? (r.appliedTracks.delete(t), r.appliedTracks.add(n), a = !0) : r.phase === "syncing-initial" && og(e).some((e) => e === t || w(e) === n) && (a = !0);
				(a || r) && await (await C(e, r)).replaceTrack(t, n);
			}));
		},
		receiveStreamMeta: (e, n) => {
			if (!t(n)) return;
			let r = ag(e);
			if (!r) return;
			let a = y(n), o = fg(a, r.streamId), c = o ?? a.identityCache.getRemoteStream(r.key, r.streamId), l = og(c);
			if (c && (o !== void 0 || l.length > 0) && !cg(r.expectedTrackCount, l)) {
				let e = a.metaQueue.findIndex((e) => e.key === r.key);
				e >= 0 && a.metaQueue.splice(e, 1), F(n, a, r.key, c, r.hasMetadata, r.metadata);
				return;
			}
			c && cg(r.expectedTrackCount, l) && P(n, a, c);
			let u = a.metaQueue.findIndex((e) => e.key === r.key);
			u >= 0 ? a.metaQueue[u] = r : a.metaQueue.length >= 64 ? (N("too many pending stream metadata messages"), i(n, s("too many pending media metadata messages"))) : a.metaQueue.push(r);
		},
		receiveRemoteStream: (e, n) => {
			if (!t(e)) return;
			let r = y(e), i = j(r, n);
			i ? F(e, r, i.key, n, i.hasMetadata, i.metadata) : P(e, r, n);
		},
		clearPeer: (e) => {
			let t = o.get(e);
			t && (k(t), o.delete(e)), u.delete(e), a?.(e, !1);
		},
		clearListeners: () => {
			p();
			for (let [e, t] of o) k(t), S(e);
		},
		onPeerStream: (e, n) => d(e, n, () => {
			let e = [];
			for (let [n, r] of o) if (!t(n)) k(r), S(n);
			else for (let [t, i] of Array.from(r.streams.entries())) i.phase === "active" && (E(t, i.hadTracks) ? e.push([t, A(n, i.hasMetadata, i.metadata)]) : D(n, r, t, i));
			return e;
		})
	};
}, 
// node_modules/@trystero-p2p/core/dist/state.mjs
hg = 16384, gg = 65536, _g = 65536, e_ = 40, t_ = 60, n_ = 120, r_ = 1024, i_ = 16, a_ = 184320, o_ = 61440, s_ = 400, c_ = 5e3, l_ = 8, u_ = 32, d_ = /*@__PURE__*/ new Set([
	"v",
	"k",
	"appId",
	"roomId",
	"ns",
	"hlc",
	"peerId",
	"userId",
	"pub",
	"val",
	"del",
	"cert",
	"sig"
]), f_ = (e, t) => ss("state", [
	e.v,
	e.k,
	e.appId,
	e.roomId,
	e.ns,
	e.hlc,
	e.peerId,
	e.userId,
	e.pub,
	e.del === !0 ? null : t ?? ps(e.val),
	+(e.del === !0),
	e.cert?.sig ?? ""
]), p_ = (e, t = 1e400) => {
	if (!J(e) || _e(e).some((e) => !d_.has(e)) || e.v !== 1 || e.k !== "s" && e.k !== "u" || !mt(e.appId) || !mt(e.roomId) || !mt(e.ns) || e.ns.length > 256 || !cs(e.hlc) || !nf(e.peerId) || !aa(e.userId) || typeof e.pub != "string" || !_i(e.pub) || !gt(e.sig) || e.cert !== void 0 && !_t(e.cert)) return null;
	if (e.del !== void 0) return e.del === !0 && e.k === "u" && e.val === void 0 ? {
		rec: e,
		bytes: u_,
		canonVal: void 0
	} : null;
	if (!("val" in e) || e.val === void 0) return null;
	let n = fs(e.val, t);
	return Array.isArray(n) ? {
		rec: e,
		bytes: n[1],
		canonVal: n[0]
	} : null;
}, m_ = async (e, t, n, r) => {
	let i = typeof n.hlc == "number" ? [n.hlc, 0] : n.hlc ?? [Date.now(), 0], a = {
		v: 1,
		appId: n.appId,
		roomId: n.roomId,
		ns: n.ns,
		hlc: i,
		peerId: n.peerId,
		userId: n.userId,
		pub: gi(t),
		...n.cert ? { cert: n.cert } : {}
	}, o = n.del === !0 ? {
		...a,
		k: "u",
		del: !0
	} : {
		...a,
		k: n.kind ?? "s",
		val: n.val
	}, s = await us(e, f_(o, r));
	return {
		...o,
		sig: s
	};
}, h_ = (e, t) => ls(e.hlc, t.hlc) || M(e.userId, t.userId) || M(e.peerId, t.peerId) || M(e.sig, t.sig), g_ = (e, t) => ls(e, t) >= 0 ? e : t, __ = (e, t) => ({
	v: e.v,
	k: e.k,
	ns: e.ns,
	hlc: e.hlc,
	peerId: e.peerId,
	userId: e.userId,
	...t ? { pub: e.pub } : {},
	...e.del === !0 ? { del: !0 } : { val: e.val },
	...e.cert === void 0 ? {} : { cert: e.cert },
	sig: e.sig
}), e1 = (e, t, n, r) => {
	if (!J(e) || "appId" in e || "roomId" in e) return null;
	let i = e.userId, a = e.pub === void 0 && mt(i) ? r?.[i] : e.pub;
	return {
		...e,
		appId: t,
		roomId: n,
		pub: a
	};
}, t1 = (e, t, n, r, i, a, o, c) => {
	if (!mt(e) || e.length > 256) throw s(`${o} requires a non-empty namespace string`);
	let l = fs(t === void 0 ? null : t);
	if (!Array.isArray(l)) throw s(`state "${e}" initialValue must be valid JSON`);
	let d = u(l[0]);
	if (n !== void 0 && (!ht(n) || n > gg)) throw s(`state "${e}" maxBytes must be a positive integer <= ${gg}`);
	if (r !== void 0 && !i) throw ie(c);
	let f = null;
	if (i) {
		if (r === void 0) f = a ? ["admin"] : null;
		else {
			let e = [r].flat();
			if (!e.includes("*")) {
				let t = e.filter(Boolean);
				if (!t.length) throw s(`${c} roles must not be empty; use "*" for open`);
				f = t;
			}
		}
	}
	return [
		d,
		n ?? hg,
		f
	];
}, n1 = (e, t) => {
	let n = e.entries.get(t);
	return n && !n.rec.del ? n : void 0;
}, r1 = (e) => d(l(e)).byteLength + 120, i1 = (e) => e.sig.slice(0, 8), a1 = (e) => s(`state "${e}" exceeds user quota`), o1 = ({ appId: e, getRoomId: t, getSelfId: n, getLocalUserId: r, ensureReady: i, hasRolesPlugin: a, getRolesProvider: o, getScaleProvider: l, isPeerActive: d, isPeerPendingHandshake: f, isDirectPeer: p, getDirectPeerIds: m, isUserOnline: h, getKnownPeerUserId: g, isPeerBanned: _, getPeerRoles: v, makeInternalAction: y, onInvalidRecord: b }) => {
	let x = /* @__PURE__ */ new Map(), S = hs(t_, n_, 512), [C] = en(512, 96), [w] = en(512, 96), E = /* @__PURE__ */ new Map(), D = /* @__PURE__ */ new Map(), k = T(128), j = /* @__PURE__ */ new Map(), N = /* @__PURE__ */ new Set(), P = /* @__PURE__ */ new Map(), F = ms(), I = !1, L = () => I, R = (e) => d(e) || !!f?.(e), z = (e) => j.get(e) ?? 0, ee = (e) => {
		if (!e) return;
		let t = z(e) + 1;
		if (!j.has(e) && j.size >= 4096) {
			for (let e of j.keys()) if (!N.has(e) && !h(e)) {
				j.delete(e);
				break;
			}
		}
		j.set(e, t);
	}, te = (e, t) => {
		!L() && e && (t ? N.has(e) || (N.add(e), ee(e)) : N.delete(e) && ee(e));
	}, ne = (e, t) => {
		e.optimistic = t, e.snapshot = null;
	}, B = (e) => {
		e.optimistic !== null && (e.optimistic = null, e.snapshot = null);
	}, V = (e, t) => {
		let { promise: n, resolve: r, reject: i } = Promise.withResolvers();
		return e.ops.push({
			...t,
			promise: n,
			resolve: r,
			reject: i
		}), pt(e), n;
	}, U = () => !!l?.(), re = (e, t) => {
		let n = P.get(e);
		n && (P.delete(e), n.resolve(t));
	}, ie = (e) => {
		if (!f?.(e)) return d(e) ? null : !1;
		let t = P.get(e);
		if (!t) {
			let { promise: n, resolve: r } = Promise.withResolvers();
			t = {
				promise: n,
				resolve: r,
				count: 0
			}, P.set(e, t);
		}
		return t.count >= 8 ? !1 : (t.count++, t.promise);
	}, ae = async (e, t) => {
		if (t && !await t) return null;
		let n;
		try {
			({roomId: n} = await i());
		} catch {
			return null;
		}
		return L() || !d(e) || _(e) ? null : n;
	}, oe = (e, t, n) => {
		let i = 0, a = n;
		for (let n of x.values()) {
			if (n.kind !== "u" || n === t) continue;
			if (n.optimistic && e === r()) {
				i++, a += n.optimistic.bytes;
				continue;
			}
			let o = e ? n.entries.get(e) : void 0;
			o && (i++, a += o.bytes);
		}
		return i < 32 && a <= _g;
	}, W = (e, t, n, r, i) => ({
		prev: e,
		peerId: t,
		userId: n,
		roles: [...r],
		timestamp: i
	}), se = (e, t, n) => W(t, e.peerId, e.userId, n, e.hlc[0]), ce = (e, t, n, i, a = e.hlc[0], o = h(e.userId)) => {
		let s = r();
		return {
			...W(t, e.peerId, e.userId, n, a),
			self: !!(s && e.userId === s),
			online: o,
			removed: i
		};
	}, le = (e, t) => {
		if (_(e.userId)) return !1;
		if (!t) return !0;
		let n = o();
		if (!n) return !1;
		let r = n.getPeerRoles(e.userId);
		return e.cert ? t.some((t) => e.cert.roles.includes(t) && r.includes(t)) : t.some((e) => r.includes(e));
	}, ue = (e, t, r, i, a) => {
		e.entries.delete(t), e.snapshot = null, e.kind === "s" ? e.emit(e.initialValue, W(r.value, n(), r.rec.userId, a, i)) : r.rec.del || e.emit(void 0, ce(r.rec, r.value, a, !0, i, !1));
	}, de = y ? y("state", {
		receiveWhilePending: !0,
		maxPayloadBytes: 262144
	}) : null, fe = (e, t) => {
		de && de.send(e, t === void 0 ? void 0 : { target: t }).catch(G);
	}, pe = (e) => {
		fe({
			t: "rec",
			r: __(e, !0)
		});
	}, me = async ({ rec: n, bytes: r, canonVal: i }, a, s) => {
		let c = t();
		if (n.appId !== e || n.roomId !== c || n.cert && n.cert.subUserId !== n.userId) return "invalid";
		let l = await ia(n.pub);
		if (!l || l.userId !== n.userId || !await ds(n.pub, f_(n, i), n.sig)) return "invalid";
		let u = Date.now(), d = x.get(`${n.k}:${n.ns}`)?.entries.get(n.k === "s" ? "" : n.userId)?.rec.hlc[0] ?? 0, f = Math.min(u + rs, Math.max(u + is, n.cert ? n.cert.iat + is : 0, d));
		if (n.hlc[0] > f || n.cert && n.hlc[0] < n.cert.iat || _(n.userId)) return "drop";
		let p = o();
		if (p) {
			let e = await p.verifyStateRecordRoles(n, a, s);
			return e.valid ? (F.observe(n.hlc[0]), {
				rec: n,
				roles: e.roles,
				bytes: r
			}) : "drop";
		}
		return a && a.length > 0 ? "drop" : (F.observe(n.hlc[0]), {
			rec: n,
			roles: [],
			bytes: r
		});
	}, ge = (e, t, n, r) => {
		if (r > e.maxBytes) return;
		let i = Date.now(), a = k.get(t.userId);
		if (!a) a = /* @__PURE__ */ new Map(), k.set(t.userId, a);
		else if (!a.has(e.namespace) && a.size >= 32) return;
		let o = a.get(e.namespace);
		if (o && i - o.seenAt < c_ && h_(t, o.rec) <= 0) return;
		let s = r;
		for (let [t, n] of a) t !== e.namespace && (s += n.bytes);
		s > _g || a.set(e.namespace, {
			slot: e,
			rec: t,
			roles: [...n],
			bytes: r,
			seenAt: i
		});
	}, _e = (e, t, n, i, a = !1, o = !1, s = !1) => {
		if (L()) return null;
		let c = e.kind === "s" ? "" : t.userId;
		if (e.kind === "u" && !h(c)) return o && ge(e, t, n, i), null;
		let l = e.entries.get(c);
		if (l && h_(t, l.rec) <= 0) return null;
		let u = l && !l.rec.del ? l : void 0, d = u ? u.value : e.initialValue, f = e.kind === "s" || r() !== "" && t.userId === r(), p = !a && f && e.optimistic !== null && (e.ops.length > 0 || e.flushState.phase === "stepping" && ls(t.hlc, e.flushState.signingHlc ?? [e.optimistic.timestamp, 0]) <= 0) && t.hlc[0] <= Date.now() + 1e4;
		if (t.del) {
			if (e.kind !== "u" || !oe(c, e, i)) return null;
			let r = {
				rec: t,
				value: e.initialValue,
				prev: d,
				roles: [...n],
				bytes: i
			};
			return e.entries.set(c, r), p ? e.optimistic.prev = e.initialValue : (!a && f && B(e), e.snapshot = null, !s && u && e.emit(void 0, ce(t, d, n, !0))), r;
		}
		if (i > e.maxBytes || e.kind === "u" && !oe(c, e, i)) return null;
		let m = t.val, g = {
			rec: t,
			value: m,
			prev: d,
			roles: [...n],
			bytes: i
		};
		if (e.kind === "s") {
			let r = !a && e.optimistic !== null && !p ? e.optimistic.value : d, i = se(t, d, n);
			if (!a && e.validate) {
				let t = !1;
				try {
					t = e.validate(m, i);
				} catch {
					t = !1;
				}
				if (!t) return null;
			}
			return e.entries.set(c, g), p ? e.optimistic.prev = m : (a || B(e), e.snapshot = null, s || e.emit(m, r === d ? i : se(t, r, n))), g;
		}
		let _ = !a && f && e.optimistic !== null && !p ? e.optimistic.value : d, v = ce(t, d, n, !1);
		if (!a && e.validate) {
			let t = !1;
			try {
				t = e.validate(m, v);
			} catch {
				t = !1;
			}
			if (!t) return null;
		}
		return e.entries.set(c, g), p ? e.optimistic.prev = m : (!a && f && B(e), e.snapshot = null, s || e.emit(m, _ === d ? v : ce(t, _, n, !1))), g;
	}, et = (e) => ({
		startedOnline: h(e),
		startEpoch: z(e)
	}), tt = async (e, t, n = !1, r) => {
		if (L()) return null;
		let i = p_(e, gg);
		if (!i) return b?.(t), null;
		if (_(i.rec.userId)) return null;
		let a = x.get(`${i.rec.k}:${i.rec.ns}`);
		if (!a || !i.rec.del && i.bytes > a.maxBytes) return null;
		let o = a.kind === "s" ? "" : i.rec.userId, { startedOnline: s, startEpoch: c } = a.kind === "u" ? r ?? et(o) : {
			startedOnline: !0,
			startEpoch: 0
		};
		if (a.kind === "s" || s) {
			let e = a.entries.get(o);
			if (e && h_(i.rec, e.rec) <= 0 || !oe(o, a, i.bytes) && a.kind === "u") return null;
		}
		let l = await me(i, a.requiredRoles, t);
		if (L()) return null;
		if (l === "invalid") return b?.(t), null;
		if (l === "drop" || _(l.rec.userId)) return null;
		if (a.kind === "u") {
			let e = z(o);
			if (s) {
				if (e !== c) return null;
			} else {
				let t = h(o) && e === c + 1;
				if (e !== c && !t) return null;
			}
		}
		return _e(a, l.rec, l.roles, l.bytes, !1, n && !s && z(o) === c);
	}, K = () => {
		let e = [];
		for (let t of x.values()) for (let [n, r] of t.entries) (t.kind !== "u" || h(n)) && le(r.rec, t.requiredRoles) && e.push([t.kind === "s" ? `s:${t.namespace}` : `u:${t.namespace}\0${n}`, r]);
		return e.sort((e, t) => M(e[0], t[0])), e;
	}, nt = (e) => {
		let t = {}, n = 0;
		for (let [r, i] of K()) if (!(e !== void 0 && M(r, e) <= 0)) {
			if (n >= r_) break;
			t[r] = [i.rec.hlc, i1(i.rec)], n++;
		}
		return t;
	}, rt = (e, t, n, r = !1) => {
		if (!de || L() || !d(e)) return;
		let i = (t, i, a) => fe({
			t: "sync",
			p: t,
			r: i,
			...a && n ? { n } : {},
			...r ? { f: 1 } : {}
		}, e);
		if (!t.length) {
			r || i({}, [], !0);
			return;
		}
		let a = [], o = {}, s = [], c = 0;
		for (let e of t) {
			let t = __(e, !1), n = r1(t);
			s.length > 0 && c + n > a_ && (a.push([o, s]), o = {}, s = [], c = 0), o[e.userId] = e.pub, s.push(t), c += n;
		}
		s.length > 0 && a.push([o, s]), a.forEach(([e, t], n) => {
			i(e, t, n === a.length - 1);
		});
	}, it = (e, t) => {
		if (de && e.length && U()) for (let n of m()) n !== t && !_(n) && rt(n, e, void 0, !0);
	}, at = (e) => p(e) && !_(e), ot = ln({
		maxPages: i_,
		canSync: () => !!de && x.size > 0,
		getDirectPeers: m,
		isPeerSendable: at,
		sendPull: async (e, t) => {
			if (!de || L() || !at(e)) return;
			let n = {
				t: "pull",
				d: nt(t),
				...t === void 0 ? {} : { c: t }
			};
			await de.send(n, { target: e });
		}
	});
	if (de) {
		let t = (e, t) => {
			let n = ie(e);
			n !== !1 && ae(e, n).then((e) => e === null ? void 0 : t(e)).catch(G);
		};
		de.onMessage((n, { peerId: r }) => {
			if (L() || _(r) || !J(n)) return;
			let i = n;
			if (i.t === "rec") {
				if (!S.consume(r)) return;
				let n = J(i.r) && mt(i.r.userId) ? i.r.userId : void 0, a = n ? et(n) : void 0;
				t(r, async (t) => {
					let n = e1(i.r, e, t);
					if (!n) b?.(r);
					else {
						if (p(r) && n.peerId === r) {
							let e = g(r);
							if (e && e !== n.userId) {
								b?.(r);
								return;
							}
						}
						await tt(n, r, !0, a);
					}
				});
			} else if (i.t === "pull") {
				if (C(r) || !J(i.d)) return;
				if (!on(i.c)) {
					b?.(r);
					return;
				}
				let e = he(i.d);
				if (e.length > r_) {
					b?.(r);
					return;
				}
				let n = /* @__PURE__ */ new Map();
				for (let [t, i] of e) {
					if (!Array.isArray(i) || i.length !== 2 || !cs(i[0]) || typeof i[1] != "string" || i[1].length > 16) {
						b?.(r);
						return;
					}
					n.set(t, [i[0], i[1]]);
				}
				let a = i.c;
				t(r, () => {
					let e = K().filter(([e]) => a === void 0 || M(e, a) > 0), t = e.slice(0, r_), i = e.length > r_ ? t[t.length - 1][0] : void 0, o = (e, t, n, r) => {
						let i = ls(e, n);
						return i > 0 || i === 0 && t !== r;
					}, s = [];
					for (let [e, r] of t) {
						let t = r.rec, i = n.get(e);
						(!i || o(t.hlc, i1(t), i[0], i[1])) && s.push(t);
					}
					if (rt(r, s, i), a === void 0 && !ot.isPullInFlight(r)) for (let [e, t] of n) {
						let n, i = "";
						if (e.startsWith("s:")) {
							let t = x.get(e);
							t?.kind === "s" && (n = t);
						} else if (e.startsWith("u:")) {
							let t = e.indexOf("\0");
							if (t > 2) {
								let r = e.slice(t + 1), a = x.get(e.slice(0, t));
								a?.kind === "u" && h(r) && (n = a, i = r);
							}
						}
						if (!n) continue;
						let a = n.entries.get(i), s = a && le(a.rec, n.requiredRoles) ? a.rec : void 0;
						if (!s || o(t[0], t[1], s.hlc, i1(s))) {
							ot.pullPeer(r, !0);
							break;
						}
					}
				});
			} else if (i.t === "sync") {
				if (i.f && !U() || (i.f ? w : C)(r) || !J(i.p) || !Array.isArray(i.r)) return;
				if (i.r.length > r_ || !on(i.n)) {
					b?.(r);
					return;
				}
				i.f || ot.onSyncPage(r, i.n);
				let n = i.p, a = /* @__PURE__ */ new Map();
				for (let e of i.r) if (J(e) && e.k === "u" && mt(e.userId)) {
					let t = e.userId;
					a.has(t) || a.set(t, et(t));
				}
				t(r, async (t) => {
					let o = [];
					for (let s of i.r) {
						if (L() || _(r)) return;
						let i = e1(s, e, t, n);
						if (!i) {
							b?.(r);
							return;
						}
						let c = await tt(i, r, !0, i.k === "u" ? a.get(i.userId) : void 0);
						c && o.push(c.rec);
					}
					it(o, r);
				});
			}
		});
	}
	let st = async (e, t, n) => {
		let r = o();
		if (r) {
			let n = await r.getStateWriteCert(e, t);
			return [n.cert, n.roles];
		}
		if (e && e.length > 0) throw s(`${H} to update state "${t}": requires [${e.join(", ")}]`);
		return [null, [...v(n)]];
	}, ct = (e) => {
		for (let t of e) t.resolve();
	}, lt = (e, t) => {
		for (let n of e) n.reject(t);
	}, ut = (e, t) => {
		if (!e.optimistic || e.ops.length > 0) return;
		let r = e.optimistic;
		B(e);
		let i = Date.now(), a = n(), o = t ? [...v(t)] : [];
		if (e.kind === "s") {
			let n = e.entries.get("")?.value ?? e.initialValue;
			n !== r.value && e.emit(n, W(r.value, a, t, o, i));
		} else {
			let n = t ? n1(e, t) : void 0;
			n ? (r.del || n.value !== r.value) && e.emit(n.value, {
				...W(r.del ? e.initialValue : r.value, a, t, o, i),
				self: !0,
				online: !0,
				removed: !1
			}) : r.del || e.emit(void 0, {
				...W(r.value, a, t, o, i),
				self: !0,
				online: !0,
				removed: !0
			});
		}
	}, dt = (e, t, n, r) => {
		L() ? ct(t) : (ut(e, r), lt(t, n));
	}, ft = (e, t, n) => n === 1 && Array.isArray(fs(t)) ? s(`state "${e.namespace}" exceeds maxBytes (${e.maxBytes})`) : s(`state "${e.namespace}" value must contain only finite JSON numbers`), pt = (t) => {
		switch (t.flushState.phase) {
			case "pacing":
			case "stepping": return t.flushState.flushPromise;
			case "idle": break;
			default: return c(t.flushState);
		}
		let { promise: n, resolve: a } = Promise.withResolvers();
		return (async () => {
			try {
				for (; !L() && t.ops.length > 0;) {
					if (!(t.ops.some((e) => !!e.urgent) || !Number.isFinite(t.lastBroadcastAt) || L())) {
						let e = Math.min(e_, e_ - (performance.now() - t.lastBroadcastAt));
						e > 0 && await new Promise((r) => {
							let i = !1, a = () => {
								i || (i = !0, clearTimeout(o), r());
							}, o = setTimeout(a, e);
							q(o), t.flushState = {
								phase: "pacing",
								flushPromise: n,
								wake: a
							};
						});
					}
					if (L() || t.ops.length === 0) break;
					let { promise: a, resolve: o } = Promise.withResolvers(), c = {
						phase: "stepping",
						flushPromise: n,
						stepPromise: a,
						signingHlc: null,
						activeOps: []
					};
					t.flushState = c;
					try {
						let n, a, o, l, d;
						try {
							if ({selfId: n, user: a, roomId: o} = await i(), L()) {
								ct(t.ops.splice(0));
								break;
							}
							[l, d] = await st(t.requiredRoles, t.namespace, a.userId);
						} catch (e) {
							dt(t, t.ops.splice(0), e, r());
							continue;
						}
						if (L()) {
							ct(t.ops.splice(0));
							break;
						}
						l && F.observe(l.iat);
						let f = t.ops.splice(0);
						if (!f.length) continue;
						c.activeOps.push(...f);
						let p = a.userId, m = t.kind === "s" ? "" : p;
						for (let r = 0; r < l_ && f.length > 0; r++) {
							if (L()) {
								ct(f), f = [];
								break;
							}
							let r = t.entries.get(m), i = r && !r.rec.del ? r : void 0, h = i ? i.value : t.initialValue, g = null, _ = 0, v, y = [], b = g_(r?.rec.hlc ?? ns, [l?.iat ?? 0, 0]), x = Math.max(Date.now(), F.peek(), b[0]);
							for (let e of f) {
								let i = r?.rec.sig === e.baseSig;
								if (e.optimisticGen !== void 0 && (i || !e.updater)) {
									e.del ? (h = t.initialValue, g = "del", _ = e.prevalidatedBytes ?? u_, v = void 0) : (h = e.next, g = "set", _ = e.prevalidatedBytes ?? 0, v = e.prevalidatedJson), y.push(e);
									continue;
								}
								if (e.del) {
									if (!oe(p, t, u_)) {
										e.reject(a1(t.namespace));
										continue;
									}
									h = t.initialValue, g = "del", _ = u_, v = void 0, y.push(e);
									continue;
								}
								let a = e.updater ?? e.next, o;
								try {
									o = typeof a == "function" ? a(h) : a;
								} catch (t) {
									e.reject(t);
									continue;
								}
								let c = fs(o, t.maxBytes);
								if (typeof c == "number") {
									e.reject(ft(t, o, c));
									continue;
								}
								let [l, f] = c;
								if (o = u(l), t.kind === "u" && !oe(p, t, f)) e.reject(a1(t.namespace));
								else {
									if (t.validate) {
										let r = W(h, n, p, d, x), i = !1;
										try {
											i = t.kind === "s" ? t.validate(o, r) : t.validate(o, {
												...r,
												self: !0,
												online: !0,
												removed: !1
											});
										} catch (t) {
											e.reject(t);
											continue;
										}
										if (!i) {
											e.reject(s(`state validation failed for "${t.namespace}"`));
											continue;
										}
									}
									h = o, g = "set", _ = f, v = l, y.push(e);
								}
							}
							if (!y.length || !g) {
								f = [];
								break;
							}
							let S = Math.min(rs, Math.max(is, l ? l.iat - Date.now() + 1e3 : 0, r ? r.rec.hlc[0] - Date.now() + 1e3 : 0)), C;
							try {
								let r = F.nextHlc(t.namespace, b, S);
								c.signingHlc = r, C = await m_(a.sign, a.signPubJwk, {
									kind: t.kind,
									appId: e,
									roomId: o,
									ns: t.namespace,
									hlc: r,
									peerId: n,
									userId: p,
									...g === "del" ? { del: !0 } : { val: h },
									cert: l
								}, v);
							} catch (e) {
								dt(t, y, e, p), f = [];
								break;
							} finally {
								c.signingHlc = null;
							}
							if (L()) {
								B(t), ct(y), f = [];
								break;
							}
							if (!le(C, t.requiredRoles)) {
								ut(t, p), lt(y, s(`${H} to update state "${t.namespace}"`)), f = [];
								break;
							}
							let w = t.entries.get(m);
							if (w && h_(C, w.rec) <= 0) {
								if (F.observe(w.rec.hlc[0]), y.some((e) => !!e.updater)) {
									f = y;
									continue;
								}
								ut(t, p), ct(y), f = [];
								break;
							}
							let T = y[y.length - 1]?.optimisticGen, E = T !== void 0 && t.optimistic?.gen === T, D = T !== void 0 && t.optimistic !== null && t.optimistic.gen > T;
							E && B(t), _e(t, C, d, _, !0, !1, E || D) && (t.lastBroadcastAt = performance.now(), pe(C)), ct(y), f = [];
							break;
						}
						f.length > 0 && dt(t, f, s(`concurrent state contention exceeded for "${t.namespace}"`), p);
					} finally {
						c.activeOps.length = 0, o();
					}
				}
			} finally {
				t.flushState = { phase: "idle" }, a();
			}
		})(), n;
	}, ht = (e) => {
		if (e.optimistic) return e.optimistic.del ? e.initialValue : e.optimistic.value;
		if (e.kind === "s") return e.entries.get("")?.value ?? e.initialValue;
		let t = r();
		return t ? n1(e, t)?.value ?? e.initialValue : e.initialValue;
	}, gt = (e) => {
		if (L()) return "noop";
		let t = r();
		if (!t) return "defer";
		if (_(t)) return s(`${H} to update state "${e.namespace}"`);
		if (e.requiredRoles === null || e.requiredRoles.length === 0) return "sync";
		let n = o();
		if (!n) return a() ? "defer" : s(`${H} to update state "${e.namespace}": requires [${e.requiredRoles.join(", ")}]`);
		if (!n.isAuthorityResolved()) return "defer";
		let i = n.getPeerRoles(t);
		return e.requiredRoles.some((e) => i.includes(e)) ? "sync" : s(`${H} to update state "${e.namespace}": requires [${e.requiredRoles.join(", ")}]`);
	}, _t = (e, t, i) => {
		let a = gt(e);
		if (a === "noop") return Promise.resolve();
		if (a instanceof Error) return Promise.reject(a);
		if (a === "defer") return V(e, {
			del: t,
			next: i
		});
		let o = r(), c = n(), l = o ? [...v(o)] : [], d = ht(e), f = Math.max(Date.now(), F.peek()), p;
		if (t) {
			if (!oe(o, e, u_)) return Promise.reject(a1(e.namespace));
			let t = e.optimistic ? !e.optimistic.del : !!(o && n1(e, o)), n = ++e.optGen;
			return ne(e, {
				gen: n,
				del: !0,
				value: e.initialValue,
				prev: d,
				bytes: u_,
				timestamp: f
			}), t && e.kind === "u" && e.emit(void 0, {
				...W(d, c, o, l, f),
				self: !0,
				online: !0,
				removed: !0
			}), V(e, {
				del: !0,
				next: void 0,
				optimisticGen: n,
				prevalidatedBytes: u_
			});
		}
		try {
			p = typeof i == "function" ? i(d) : i;
		} catch (e) {
			return Promise.reject(e);
		}
		let m = fs(p, e.maxBytes);
		if (typeof m == "number") return Promise.reject(ft(e, p, m));
		let [h, g] = m;
		if (p = u(h), e.kind === "u" && !oe(o, e, g)) return Promise.reject(a1(e.namespace));
		let _ = W(d, c, o, l, f);
		if (e.validate) {
			let t = !1;
			try {
				t = e.kind === "s" ? e.validate(p, _) : e.validate(p, {
					..._,
					self: !0,
					online: !0,
					removed: !1
				});
			} catch (e) {
				return Promise.reject(e);
			}
			if (!t) return Promise.reject(s(`state validation failed for "${e.namespace}"`));
		}
		let y = ++e.optGen;
		ne(e, {
			gen: y,
			del: !1,
			value: p,
			prev: d,
			bytes: g,
			timestamp: f
		}), e.kind === "s" ? e.emit(p, _) : e.emit(p, {
			..._,
			self: !0,
			online: !0,
			removed: !1
		});
		let b = e.kind === "s" ? "" : o, x = e.entries.get(b)?.rec.sig;
		return V(e, {
			del: !1,
			next: p,
			...typeof i == "function" ? { updater: i } : {},
			...x === void 0 ? {} : { baseSig: x },
			optimisticGen: y,
			prevalidatedJson: h,
			prevalidatedBytes: g
		});
	}, tn = (e, t, n, r, i) => ({
		namespace: e,
		initialValue: t,
		requiredRoles: n,
		maxBytes: r,
		entries: /* @__PURE__ */ new Map(),
		optimistic: null,
		optGen: 0,
		snapshot: null,
		clearListeners: i,
		api: null,
		ops: [],
		flushState: { phase: "idle" },
		lastBroadcastAt: -1e400
	}), Y = (e, t, n) => (t.api = n, L() || (x.set(e, t), ot.scheduleRepull()), n), nn = ((e, t, i) => {
		let s = `s:${e}`, c = x.get(s);
		if (c) return c.api;
		let [l, u, d] = t1(e, t, i?.maxBytes, i?.roles, a() || !!o(), !0, "makeState", "state role gating"), [f, p, m] = O("state handler"), h = i?.validate, g = {
			...tn(e, l, d, u, m),
			kind: "s",
			...h ? { validate: h } : {},
			emit: p
		}, _ = () => {
			if (g.optimistic) {
				let e = r();
				return W(g.optimistic.prev, n(), e, e ? [...v(e)] : [], g.optimistic.timestamp);
			}
			let e = g.entries.get("");
			return e ? se(e.rec, e.prev, e.roles) : null;
		};
		return Y(s, g, A({
			get: () => ht(g),
			set: (e) => _t(g, !1, e),
			getMeta: _,
			onChange: (e, t) => f(e, t, () => {
				let e = _();
				return e ? [[ht(g), e]] : [];
			})
		}, ["onChange"]));
	}), rn = ((e, t, i) => {
		let s = `u:${e}`, c = x.get(s);
		if (c) return c.api;
		let [l, u, d] = t1(e, t, i?.maxBytes, i?.roles, a() || !!o(), !1, "makeUserState", "user state role gating"), [f, p, m] = O("user state handler"), h = i?.validate, _ = {
			...tn(e, l, d, u, m),
			kind: "u",
			...h ? { validate: h } : {},
			emit: p
		}, y = (e) => {
			let t = r();
			if (e.length === 0) return [!0, t || void 0];
			let i = e[0];
			if (!i) return [!1, void 0];
			let a = n();
			if (a !== "" && i === a || t !== "" && i === t) return [!0, t || void 0];
			let o = n1(_, i) ? i : g(i) ?? i;
			return [t !== "" && o === t, o];
		}, b = () => {
			if (!_.optimistic || _.optimistic.del) return null;
			let e = r();
			return {
				...W(_.optimistic.prev, n(), e, e ? [...v(e)] : [], _.optimistic.timestamp),
				self: !0,
				online: !0,
				removed: !1
			};
		};
		return Y(s, _, A({
			get: (...e) => {
				let [t, n] = y(e);
				return t && _.optimistic ? _.optimistic.del ? _.initialValue : _.optimistic.value : n === void 0 ? _.initialValue : n1(_, n)?.value ?? _.initialValue;
			},
			getAll: () => {
				if (!_.snapshot) {
					let e = {};
					for (let [t, n] of _.entries) n.rec.del || (e[t] = n.value);
					let t = r();
					_.optimistic && t && (_.optimistic.del ? delete e[t] : e[t] = _.optimistic.value), _.snapshot = Object.freeze(e);
				}
				return _.snapshot;
			},
			has: (...e) => {
				let [t, n] = y(e);
				return t && _.optimistic ? !_.optimistic.del : !!(n !== void 0 && n1(_, n));
			},
			set: (e) => _t(_, !1, e),
			clear: () => _t(_, !0),
			getMeta: (...e) => {
				let [t, n] = y(e);
				if (t && _.optimistic) return b();
				let r = n ? n1(_, n) : void 0;
				return r ? ce(r.rec, r.prev, r.roles, !1) : null;
			},
			onChange: (e, t) => f(e, t, () => {
				let e = [], t = r(), n = !1;
				for (let [r, i] of _.entries) if (_.optimistic && t && r === t) {
					n = !0;
					let t = b();
					t && e.push([_.optimistic.value, t]);
				} else i.rec.del || e.push([i.value, ce(i.rec, i.prev, i.roles, !1)]);
				if (_.optimistic && !n) {
					let t = b();
					t && e.push([_.optimistic.value, t]);
				}
				return e;
			})
		}, ["onChange"]));
	}), an = (e) => {
		if (L() || !R(e) || _(e)) return;
		let t = r(), n = !1;
		for (let e of x.values()) if (e.kind === "u" && (e.flushState.phase !== "idle" || e.ops.length > 0 || t && n1(e, t))) {
			n = !0;
			break;
		}
		if (n) return (async () => {
			try {
				let t = [];
				for (let e of x.values()) {
					if (e.kind !== "u") continue;
					let n = e.ops.length > 0;
					if (n) for (let n of e.ops) n.urgent = !0, t.push(n.promise.then(G, G));
					switch (e.flushState.phase) {
						case "pacing":
							n && e.flushState.wake();
							break;
						case "idle":
							n && pt(e);
							break;
						case "stepping":
							n || t.push(e.flushState.stepPromise);
							break;
						default: c(e.flushState);
					}
				}
				if (t.length > 0) {
					let e;
					await Promise.race([Promise.allSettled(t), new Promise((t) => {
						e = setTimeout(t, s_), q(e);
					})]), e !== void 0 && clearTimeout(e);
				}
				let n = r();
				if (!n || L() || !R(e) || _(e)) return;
				let i = {}, a = [], o = /* @__PURE__ */ new Set(), s = 0;
				for (let e of x.values()) {
					if (e.kind !== "u") continue;
					let t = n1(e, n);
					if (!t) continue;
					let r = __(t.rec, !1), c = r1(r);
					s + c > o_ || (i[t.rec.userId] = t.rec.pub, a.push(r), o.add(t.rec.sig), s += c);
				}
				return o.size > 0 && D.set(e, o), a.length > 0 ? {
					ok: !0,
					p: i,
					r: a
				} : void 0;
			} catch {}
		})();
	}, sn = (e) => L() || !R(e) || _(e), cn = async (t, n, r) => {
		try {
			let r = !J(n.p) || !Array.isArray(n.r) || n.r.length > 32, a;
			if (sn(t) || r) {
				!L() && r && b?.(t);
				return;
			}
			try {
				({roomId: a} = await i());
			} catch {
				return;
			}
			if (sn(t)) return;
			let o = n.p, s = g(t), c = [], l = 0, u = Date.now();
			for (let r of n.r) {
				if (sn(t)) return;
				let n = e1(r, e, a, o), i = n && n.k === "u" ? p_(n, gg) : null;
				if (!i || s && i.rec.userId !== s) {
					b?.(t);
					return;
				}
				let d = x.get(`u:${i.rec.ns}`);
				if (!d || d.kind !== "u" || i.bytes > d.maxBytes) continue;
				let f = await me(i, d.requiredRoles, t);
				if (sn(t)) return;
				if (f === "invalid") {
					b?.(t);
					return;
				}
				if (f !== "drop") {
					if ((l += f.bytes) > _g) return;
					c.push({
						slot: d,
						rec: f.rec,
						roles: f.roles,
						bytes: f.bytes,
						seenAt: u
					});
				}
			}
			!sn(t) && c.length > 0 && E.set(t, c);
		} finally {
			r?.();
		}
	}, un = (e, t) => {
		let n = r();
		if (!n || !de || L()) return;
		let i = [];
		for (let e of x.values()) {
			let r = e.entries.get(e.kind === "s" ? "" : n);
			r && r.rec.userId === n && !t?.has(r.rec.sig) && le(r.rec, e.requiredRoles) && i.push(r.rec);
		}
		if (i.length !== 0) {
			if (U()) rt(e, i, void 0, !0);
			else for (let t of i) fe({
				t: "rec",
				r: __(t, !0)
			}, e);
		}
	}, dn = (e, t, n) => {
		if (L()) return;
		let r = D.get(e);
		D.delete(e);
		let i = E.get(e);
		if (i) {
			E.delete(e);
			let n = [];
			for (let r of i) if (r.rec.userId === t) {
				let e = _e(r.slot, r.rec, r.roles, r.bytes);
				e && n.push(e.rec);
			} else b?.(e);
			it(n, e);
		}
		let a = k.get(t);
		if (a) {
			k.delete(t);
			let n = Date.now(), r = [];
			for (let e of a.values()) if (n - e.seenAt < c_ && x.get(`u:${e.slot.namespace}`) === e.slot && le(e.rec, e.slot.requiredRoles)) {
				let t = _e(e.slot, e.rec, e.roles, e.bytes);
				t && r.push(t.rec);
			}
			it(r, e);
		}
		re(e, !0), n && de && x.size > 0 && (un(e, r), ot.onPeerJoined(e, U()));
	}, fn = (e) => {
		E.delete(e), D.delete(e), S.delete(e), re(e, !1), ot.onPeerDisconnected(e);
	};
	return {
		makeState: nn,
		makeUserState: rn,
		verifyAndApplyStateRecord: async (e, t) => !!await tt(e, t),
		prepareHandshakeReady: an,
		stageHandshakeUserState: cn,
		setUserPresence: te,
		onPeerJoined: dn,
		onPeerDisconnected: (e) => {
			fn(e);
		},
		onUserLeft: (e) => {
			if (L() || h(e)) return;
			k.delete(e);
			let t = Date.now();
			for (let n of x.values()) if (n.kind === "u") {
				let r = n.entries.get(e);
				r && ue(n, e, r, t, [...r.roles]);
			}
		},
		purgeBannedUser: (e) => {
			if (L()) return;
			te(e, !1), k.delete(e);
			let t = r(), n = Date.now(), i = !1;
			for (let r of x.values()) {
				t && e === t && B(r);
				let a = r.kind === "s" ? "" : e, o = r.entries.get(a);
				o && (r.kind === "u" || o.rec.userId === e) && (ue(r, a, o, n, []), r.kind === "s" && (i = !0));
			}
			i && ot.scheduleRepull();
		},
		clearPeer: fn,
		destroy: () => {
			I || (I = !0, ot.destroy(), E.clear(), D.clear(), k.clear(), N.clear(), j.clear(), S.clear(), P.forEach((e) => e.resolve(!1)), P.clear(), x.forEach((e) => {
				B(e);
				let t = e.ops.splice(0), n = [];
				switch (e.flushState.phase) {
					case "pacing":
						e.flushState.wake(), e.flushState = { phase: "idle" };
						break;
					case "stepping":
						n = e.flushState.activeOps.splice(0);
						break;
					case "idle": break;
					default: c(e.flushState);
				}
				ct(n), ct(t), e.clearListeners();
			}));
		}
	};
}, 
// node_modules/@trystero-p2p/core/dist/room.mjs
s1 = 50, c1 = "beforeunload", l1 = /*@__PURE__*/ new Set(), u1 = Object.freeze([]), d1 = () => l1.forEach((e) => e()), f1 = (e, t, n) => {
	if (e !== void 0 && !Array.isArray(e)) throw s("use must be an array of room plugins");
	let r = null, i = null;
	for (let t of e ?? []) {
		let e = t && typeof t == "object" ? t[o] : void 0;
		if (!e) throw s("invalid plugin in use[]; expected roles() or scale()");
		if (e.kind === "roles") {
			if (r) throw s("duplicate plugin \"roles\" in use[]");
			r = e;
		} else {
			if (i) throw s("duplicate plugin \"scale\" in use[]");
			i = e;
		}
	}
	if (!r && ut.test(t)) throw ae;
	return r?.selfAsAdmin && (n === "none" || (n === void 0 || n === "local") && !mo()) && N("roles({selfAsAdmin: true}) with an ephemeral identity orphans the room on close; use identity: 'local' or an imported UserIdentity"), [r, i];
}, p1 = (e) => e.phase === "leaving" || e.phase === "left", m1 = (e) => e.phase === "direct-pending" || e.phase === "virtual-upgrading", h1 = (e) => e.phase === "virtual-only" || e.phase === "virtual-upgrading", g1 = (e, t, n, r = {}) => {
	let { endpointIdentity: i, clientId: a, appId: o = "", roomId: l = "", password: u = "", maxUsers: d, identity: f, maxReceiveBytes: p, onBeforeLeave: m } = r;
	if (d !== void 0 && !ht(d)) throw re("maxUsers");
	f !== void 0 && ho({ identity: f });
	let [h, g] = f1(r.use, l, f), _ = !!h, v = i && !((e) => !!(e && typeof e == "object" && typeof e.then == "function"))(i) ? i : void 0, y = a ?? (v ? v.peerId : io()), b = v ? v.peerId : "", x = "", S = { phase: "active" }, C = !1, w = l, E = null, D = null, k = null, j = () => b, F = () => x, V = () => p1(S), H = () => S.phase === "active", U = () => {
		k = null;
	}, ae = /* @__PURE__ */ new Set(), oe = [], W = (e) => {
		let [t, n, r] = O(e);
		return oe.push(r), [t, n];
	}, [se, ce] = W("onPeerActivated"), [le, ue] = W("onPeerDeactivated"), [de, fe] = W("onRoomIdChanged"), [_e, et] = W("onLeave"), [tt, K] = W("onPeerJoin"), [q, it] = W("onPeerLeave"), [at, ot] = W("onUserJoin"), [st, lt] = W("onUserLeave"), [ft, pt] = W("onError"), J = (e) => {
		V() || pt({
			...e,
			appId: o,
			roomId: w
		});
	}, mt = (e) => {
		C || S.phase !== "active" || (C = !0, S = { phase: "setup-failed" }, queueMicrotask(() => {
			J(e), di();
		}));
	}, gt = (i ? Promise.resolve(i) : oo(o, y)).then((e) => (b = e.peerId, e), (e) => {
		throw mt({
			code: "identity-failed",
			message: nt(e, "endpoint identity resolution failed"),
			cause: e
		}), e;
	});
	gt.catch(G);
	let _t = b ? Promise.resolve(b) : gt.then((e) => e.peerId);
	_t.catch(G);
	let tn = (e) => {
		e && e !== w && (w = e, fe(e));
	}, Y = /* @__PURE__ */ new Map(), nn = ts(o, l, f === void 0 ? void 0 : { identity: f }, y).then((e) => (x = e.userId, V() || Q?.setUserPresence(x, !0), U(), e), (e) => {
		throw mt({
			code: "identity-failed",
			message: nt(e, "identity resolution failed"),
			cause: e
		}), e;
	});
	nn.catch(G);
	let rn = h?.selfAsAdmin && !ut.test(l) ? nn.then((e) => {
		let t = ((e, t) => `${dt(e)[0]}~${t}`)(l, e.userId);
		return V() || tn(t), t;
	}) : void 0;
	rn?.catch(G);
	let an = (e) => !!(e && e.session.phase !== "direct-pending"), on = (e, t) => t ? !!e : an(e), sn = (e) => e.session.phase === "direct-active" || m1(e.session) && e.session.verified, cn = (e) => {
		let t = j();
		return t && e === t ? F() : Y.get(e)?.userId ?? D?.getPeerUserId(e) ?? e;
	}, ln = (e) => {
		let t = j();
		return t && e === t ? F() || void 0 : Y.get(e)?.userId ?? D?.getPeerUserId(e);
	}, un = (e, t) => {
		let n = 0;
		for (let [r, i] of Y) r !== t && an(i) && cn(r) === e && n++;
		return n;
	}, dn = (e, t, n) => {
		let r = t.emittedUserId;
		if (!r || r === n) {
			t.emittedUserId = n, !r && !V() && Q?.setUserPresence(n, !0);
			return;
		}
		let i = F(), a = un(r, e) === 0, o = un(n, e) === 0;
		t.emittedUserId = n, V() || (a && (!i || r !== i) && (lt({
			userId: r,
			peerId: e
		}), Q?.setUserPresence(r, !1), Q?.onUserLeft(r)), o && (!i || n !== i) && (Q?.setUserPresence(n, !0), Q?.onPeerJoined(e, n, pn(e)), ot({
			userId: n,
			peerId: e,
			roles: or(e)
		})));
	}, fn = (e, t) => {
		if (!t) return;
		let n = Y.get(e);
		n && !sn(n) && n.userId !== t && (n.userId = t, U(), an(n) && dn(e, n, t));
	}, pn = (e) => Y.get(e)?.session.phase === "direct-active", mn = (e) => an(Y.get(e)), hn = (e) => Y.has(e), X = (e, t = !1) => {
		let n = Y.get(e)?.session;
		if (n && n.phase !== "virtual-only") return n.phase === "direct-active" || t ? n.peer : void 0;
	}, gn = (e = !1) => {
		let t = [];
		for (let [n, r] of Y) on(r, e) && t.push(n);
		return t;
	}, _n = (e = !0) => {
		let t = [];
		for (let n of Y.keys()) {
			let r = X(n, !e);
			r && t.push([n, r]);
		}
		return t;
	}, er = (e = !0) => _n(e).map((e) => e[0]), tr = (e, t) => {
		switch (delete t.deferredReady, t.session.phase) {
			case "virtual-upgrading":
				t.session = {
					phase: "virtual-only",
					virtual: t.session.virtual
				}, U();
				return;
			case "direct-pending":
			case "direct-active":
				Y.delete(e), U();
				return;
			case "virtual-only": return;
			default: c(t.session);
		}
	}, nr = (e, t) => {
		let n = [];
		for (let [r, i] of Y) on(i, t) && cn(r) === e && n.push(r);
		return n;
	}, rr = (e) => {
		let t = nr(e, !1);
		return t.length ? t : nr(e, !0);
	}, ir = (e, t = !1) => {
		if (!e) return;
		let n = [], r = /* @__PURE__ */ new Set(), i = (e) => {
			r.has(e) || (r.add(e), n.push(e));
		};
		for (let n of Array.isArray(e) ? e : [e]) if (on(Y.get(n), t)) i(n);
		else {
			let e = nr(n, t);
			e.length ? e.forEach(i) : i(n);
		}
		return n;
	}, ar = (e, t = !1) => on(Y.get(e), t) ? e : nr(e, t).sort((e, t) => {
		let n = pn(e);
		return n === pn(t) ? M(e, t) : n ? -1 : 1;
	})[0], Z = (e) => !!(e && E?.isPeerBanned(e)), or = (e = j()) => E?.getPeerRoles(e) ?? u1, Q = null, sr = (e, t, n) => {
		if (V()) return;
		let r = F();
		n && (!r || t !== r) && Q?.setUserPresence(t, !0), Q?.onPeerJoined(e, t, pn(e));
		let i = or(e);
		K({
			peerId: e,
			userId: t,
			roles: i
		}), n && (!r || t !== r) && ot({
			userId: t,
			peerId: e,
			roles: i
		});
	}, cr = (e, t, n, r) => {
		if (!t) return;
		let i = F();
		Q?.onPeerDisconnected(e), ue(e), V() || (it({
			peerId: e,
			userId: r
		}), n && (!i || r !== i) && (lt({
			userId: r,
			peerId: e
		}), Q?.setUserPresence(r, !1), Q?.onUserLeft(r)));
	}, lr = G, ur = (e, t) => {
		let n = ir(e);
		return (n ? Array.isArray(n) ? n : [n] : gn(!1)).flatMap((e) => mn(e) ? [Promise.resolve(t(e, X(e, !1)))] : (((e) => N(`no peer with id ${e} found`))(e), []));
	}, dr = (e) => {
		let t = !1, n = () => {
			r();
		}, r = ld(e, 40, 150, () => {
			t = !0, ae.delete(n);
		});
		t || ae.add(n);
	}, fr = (e, t, n) => {
		let r = X(e, !0);
		r && (!t || r === t || n === z) && hi.send("", { target: e }).catch(G), ui(e, t, n);
	}, pr = (e, t) => {
		t !== z && J({
			code: "peer-error",
			peerId: e,
			message: nt(t, "peer error"),
			cause: t
		});
	}, mr = (e, t) => {
		hn(e) && pr(e, t), fr(e, void 0, t);
	}, hr = mg({
		iterate: ur,
		isActive: mn,
		onPeerError: mr,
		preparePeer: (e) => {
			let t = X(e, !1);
			return t ? Promise.resolve(t) : D ? D.prepareMediaPeer(e) : Promise.reject(L);
		},
		getPeerUserId: cn,
		onPeerMediaPinChange: (e, t) => {
			D?.setPeerMediaPinned(e, t);
		}
	}), { makeAction: gr, makeInternalAction: _r, makeInternalRequestAction: ei, handleData: ti, clearPeer: ni, clearListeners: ri } = ch({
		getPeerIds: gn,
		canReceiveFromPeer: (e, t) => !Z(e) && (mn(e) || da.canReceiveFromPeer(e, t)),
		onPeerError: mr,
		getTransport: (e, t) => {
			let n = Y.get(e)?.session;
			if (n) switch (n.phase) {
				case "direct-active": return n.transport;
				case "direct-pending": return t ? n.transport : void 0;
				case "virtual-upgrading": return t ? n.transport : n.virtual;
				case "virtual-only": return n.virtual;
				default: return c(n);
			}
		},
		broadcastInline: (e, t, n) => D ? D.broadcastInline(e, t, n) : !1,
		registerActionAuthority: (e, t) => {
			if (!E) throw ie("action role gating");
			D?.registerActionAuthority(e, t);
		},
		getLocalActionCert: (e, t) => E ? E.getLocalActionCert(e, t) : Promise.resolve(null),
		authorizePeerAction: (e, t, n) => E ? E.authorizePeerAction(e, t, n) : !1,
		getPeerRoles: (e) => or(e),
		getPeerUserId: cn,
		resolveSendTarget: ir,
		resolveRequestTarget: ar,
		onUnknownType: (e) => {
			e === "@_state" && !V() && si();
		},
		...p === void 0 ? {} : { maxReceiveBytes: p }
	}), ii = async () => (await ha, [await nn, await E?.getAuthorityInfo()]), [ai, oi] = en(512, 8), si = () => {
		if (!Q) {
			let e = o1({
				appId: o,
				getRoomId: () => w,
				getSelfId: j,
				getLocalUserId: F,
				ensureReady: async () => {
					let [e, t] = await ii();
					return {
						selfId: j(),
						user: e,
						roomId: t?.roomId ?? w
					};
				},
				hasRolesPlugin: () => _,
				getRolesProvider: () => E,
				getScaleProvider: () => D,
				isPeerActive: mn,
				isPeerPendingHandshake: (e) => !(!da.getPeer(e) || pn(e)),
				isDirectPeer: pn,
				getDirectPeerIds: () => er(!0),
				isUserOnline: (e) => {
					let t = F();
					return !!(t && e === t || un(e) > 0);
				},
				getKnownPeerUserId: ln,
				isPeerBanned: (e) => !!(e && Z(e)),
				getPeerRoles: (e) => or(e),
				makeInternalAction: _r,
				onInvalidRecord: (e) => {
					let t = j();
					e && e !== t && ai(e) && (oi(e), mr(e, ct("excessive invalid state records")));
				}
			});
			if (V()) e.destroy();
			else {
				x && e.setUserPresence(x, !0);
				for (let [t, n] of Y) an(n) && e.setUserPresence(cn(t), !0);
			}
			Q = e;
		}
		return Q;
	}, ci = (e) => {
		let t = Y.get(e);
		if (!t) return [
			!1,
			!1,
			cn(e),
			void 0
		];
		let n = an(t), r = t.emittedUserId ?? t.userId ?? D?.getPeerUserId(e) ?? e, i = t.session.phase === "virtual-only" ? void 0 : t.session.peer, a = h1(t.session) ? t.session.virtual : null;
		Y.delete(e), a?.close?.();
		let o = n && un(r, e) === 0;
		return n && U(), [
			n,
			o,
			r,
			i
		];
	}, li = (e, t) => {
		Q?.clearPeer(e), ni(e, t), hr.clearPeer(e);
	}, ui = (e, n, r) => {
		let i = r === void 0 ? L : rt(r, I), a = i === z, o = X(e, !0);
		if (n) {
			if (o !== n) {
				if (a) {
					if (D?.markPeerBanned(e), !hn(e)) return;
				} else return;
			}
		} else if (!hn(e)) {
			a && D?.markPeerBanned(e);
			return;
		}
		let s = Y.get(e);
		if (!a && o && s?.session.phase === "virtual-upgrading") {
			sa(e, i), Q?.clearPeer(e), tr(e, s), o.destroy(), D?.removeDirectPeer(e, o, i), t(e, !1);
			return;
		}
		a && D?.markPeerBanned(e);
		let c = d !== void 0 && na && ra(!0).size >= d;
		sa(e, i), li(e, i);
		let [l, u, f, p] = ci(e);
		if (cr(e, l, u, f), p) {
			(a || r === B) && !V() ? dr(p) : p.destroy(), D?.removeDirectPeer(e, p, i);
			let n = c && d !== void 0 && ra(!0).size < d, o = !a && r !== B && (r !== ee || n);
			o && n && (na = !1), t(e, o);
		} else l && D?.removeDirectPeer(e, void 0, i);
	}, di = () => {
		if (p1(S)) return S.promise;
		let { promise: e, resolve: t, reject: r } = Promise.withResolvers();
		return S = {
			phase: "leaving",
			promise: e
		}, (async () => {
			m?.(), ea.clear();
			for (let e of gn(!0)) da.clearPeer(e, te);
			et();
			let t = D ? er(!1).filter((e) => {
				let t = Y.get(e)?.session;
				return t && t.phase !== "virtual-only" && t.transport.isOpen;
			}) : void 0, r = Y.size > 0 && (!t || t.length > 0), i = new AbortController();
			r && hi.send("", {
				...t ? { target: t } : {},
				signal: i.signal
			}).catch(G), D && await D.announceLeave(), r && await new Promise((e) => {
				setTimeout(e, s1);
			}), i.abort();
			try {
				D?.destroy();
				for (let e of ae) e();
				ae.clear();
				let e = gn(!0);
				for (let t of e) {
					let e = Y.get(t);
					if (!e) continue;
					let n = e.session.phase === "virtual-only" ? null : e.session.peer, r = h1(e.session) ? e.session.virtual : null;
					Y.delete(t), n?.destroy(), r?.close?.();
				}
				Y.clear(), U();
				for (let t of e) li(t, te);
			} finally {
				S = {
					phase: "left",
					promise: e
				};
				for (let e of [
					...oe,
					hr.clearListeners,
					ri,
					() => Q?.destroy()
				]) e();
				try {
					lr();
				} finally {
					n();
				}
			}
		})().then(t, r), e;
	}, fi = ei("ping");
	fi.onRequest(() => "");
	let pi = _r("signal"), mi = _r("stream", { maxPayloadBytes: 65536 }), hi = _r("leave", {
		sendToPending: !0,
		receiveWhilePending: !0
	}), gi = _r("hsdata", {
		sendToPending: !0,
		receiveWhilePending: !0,
		maxPayloadBytes: 65536
	}), _i = _r("hsready", {
		sendToPending: !0,
		receiveWhilePending: !0,
		maxPayloadBytes: 131072
	}), ea = /* @__PURE__ */ new Map(), ta = T(256), na = !1, ra = (e = !1, t) => {
		let n = /* @__PURE__ */ new Set([F()]);
		for (let [e, t] of Y) an(t) && n.add(cn(e));
		if (e) for (let [e, r] of ea) e !== t && n.add(r);
		return n;
	}, ia = (e, t = !1) => {
		if (d === void 0 || mn(e)) return !1;
		let n = ra(t, e), r = Y.get(e)?.userId ?? D?.getPeerUserId(e) ?? ta.get(e) ?? e;
		return !n.has(r) && n.size >= d;
	}, aa = (e) => {
		let t = Y.get(e)?.userId ?? D?.getPeerUserId(e) ?? ta.get(e);
		return Z(j()) || Z(e) ? !1 : t !== void 0 && ia(e, !0) ? (na = !0, !1) : !0;
	}, oa = (e, t, n) => {
		if (X(e, !0) !== t) return;
		let r = n === R, i = r ? z : B;
		if (r) D?.markPeerBanned(e);
		else {
			na = !0;
			let t = Y.get(e)?.userId ?? D?.getPeerUserId(e);
			t && ta.set(e, t);
		}
		let a = r ? E?.getBanReason(cn(e)) ?? E?.getBanReason(e) : void 0;
		da.clearPeer(e, i), Q?.clearPeer(e), ea.delete(e), _i.send({
			ok: !1,
			err: n,
			...a === void 0 ? {} : { reason: a }
		}, { target: e }).catch(G).finally(() => {
			X(e, !0) === t && ui(e, t, i);
		});
	}, sa = (e, t) => {
		da.clearPeer(e, t), ea.delete(e);
	}, ca = (e, t) => {
		if (e && typeof e == "object" && e.ok === !0) {
			if (da.getPeer(t) && !pn(t) && !Z(t) && !ia(t)) {
				si().stageHandshakeUserState(t, e, () => {
					!V() && da.getPeer(t) && ga("", t);
				});
				return;
			}
			ga("", t);
		} else ga(e, t);
	}, la = (e, t, n) => {
		if (n && X(e, !0) !== n) return;
		let r = Y.get(e);
		if (!r || !m1(r.session)) return;
		if (r.userId = t.userId, U(), Z(e) || Z(t.userId)) throw D?.markPeerBanned(e), z;
		let i = r.deferredReady;
		delete r.deferredReady, r.session = {
			...r.session,
			verified: !0
		}, D?.setPeerSignPublicKey(e, t.peerPubKey), i !== void 0 && queueMicrotask(() => {
			let t = Y.get(e);
			t && sn(t) && (!n || X(e, !0) === n) && ca(i, e);
		});
	}, ua = {
		get selfId() {
			return j();
		},
		appId: o,
		initialRoomId: l,
		password: u,
		...d === void 0 ? {} : { maxUsers: d },
		getRoomId: () => w,
		setEffectiveRoomId: tn,
		getLocalEndpointIdentity: () => gt,
		getLocalUserIdentity: () => nn,
		getPeerUserId: cn,
		getKnownPeerUserId: ln,
		getUserPeerIds: rr,
		setPeerUserId: fn,
		getActivePeerIds: () => gn(!1),
		getDirectActivePeerIds: () => er(!0),
		getAllPeerIds: () => gn(!0),
		isPeerActive: mn,
		getPeerHandle: X,
		kickPeer: (e, t) => fr(e, void 0, t),
		emitError: J,
		makeInternalAction: _r,
		deliverRawData: (e, t) => {
			Z(e) || ti(e, t);
		},
		getRolesProvider: () => E,
		getScaleProvider: () => D,
		activateVirtualPeer: (e, t) => {
			if (!H() || Z(e) || ia(e, !0)) return t.close?.(), !1;
			if (pn(e)) return t.close?.(), !0;
			let n = Y.get(e), r = an(n), i = n?.userId ?? D?.getPeerUserId(e) ?? e, a = !r && un(i, e) === 0;
			if (!n) Y.set(e, {
				session: {
					phase: "virtual-only",
					virtual: t
				},
				userId: i,
				emittedUserId: i
			});
			else switch (n.userId = i, n.session.phase) {
				case "virtual-only":
					n.session.virtual !== t && n.session.virtual.close?.(), n.session = {
						phase: "virtual-only",
						virtual: t
					};
					break;
				case "virtual-upgrading":
					n.session.virtual !== t && n.session.virtual.close?.(), n.session = {
						...n.session,
						virtual: t
					};
					break;
				case "direct-pending":
					n.session = {
						phase: "virtual-upgrading",
						virtual: t,
						peer: n.session.peer,
						transport: n.session.transport,
						verified: n.session.verified
					}, n.emittedUserId = i;
					break;
				case "direct-active": break;
				default: c(n.session);
			}
			return U(), r || sr(e, i, a), !0;
		},
		deactivateVirtualPeer: (e, t) => {
			if (pn(e)) return;
			let n = Y.get(e);
			if (!n || !h1(n.session)) return;
			let r = rt(t, I), i = n.emittedUserId ?? n.userId ?? D?.getPeerUserId(e) ?? e, a = n.session.virtual;
			n.session.phase === "virtual-upgrading" ? (n.session = {
				phase: "direct-pending",
				peer: n.session.peer,
				transport: n.session.transport,
				verified: n.session.verified
			}, delete n.emittedUserId) : Y.delete(e), a.close?.();
			let o = un(i, e) === 0;
			U(), hn(e) || li(e, r), cr(e, !0, o, i);
		},
		purgeBannedUserState: (e) => {
			Q?.purgeBannedUser(e);
		},
		onRolesChanged: U,
		onPeerActivated: (e, t) => se(e, t, () => _n(!0)),
		onPeerDeactivated: le,
		onRoomIdChanged: de,
		onLeave: _e
	}, da = rg({
		selfIdP: _t,
		onPeerHandshake: eg({
			endpointIdentityP: gt,
			appId: o,
			roomId: rn ?? l,
			getUserIdentity: () => nn,
			onVerified: la
		}).run,
		onHandshakeError: (e, t) => {
			t === z || Z(e) || J({
				code: "handshake-failed",
				peerId: e,
				message: nt(t, "handshake failed"),
				cause: t
			});
		},
		deferResponderReady: d !== void 0,
		sendHandshakeData: (e, t, n) => gi.send(e, {
			target: t,
			...n === void 0 ? {} : { metadata: n }
		}),
		sendHandshakeReady: (e, t) => _i.send(e, { target: t }),
		onLocalHandshakePassed: (e, t) => Z(e) ? (oa(e, t, R), !1) : !ia(e) || (oa(e, t, ne), !1),
		acquireAdmissionSlot: (e, t) => X(e, !0) !== t || V() ? !1 : Z(e) ? (oa(e, t, R), !1) : d === void 0 || mn(e) ? !0 : ia(e, !0) ? (oa(e, t, ne), !1) : (ea.set(e, cn(e)), !0),
		beforeSendHandshakeReady: (e, t) => X(e, !0) === t && !Z(e) && Q ? Q.prepareHandshakeReady(e) : void 0,
		onActivate: (e, t) => {
			if (Z(e)) {
				ea.delete(e), fr(e, t, z);
				return;
			}
			if (ia(e)) {
				oa(e, t, ne);
				return;
			}
			let n = Y.get(e);
			if (ea.delete(e), !n || !m1(n.session) || n.session.peer !== t) return;
			let r = n.session.phase === "virtual-upgrading", i = n.session.phase === "virtual-upgrading" ? n.session.virtual : null, a = n.userId ?? e;
			n.userId = a, delete n.deferredReady;
			let o = !r && un(a, e) === 0;
			n.session = {
				phase: "direct-active",
				peer: t,
				transport: n.session.transport
			}, i?.close?.(), U(), D?.addDirectPeer(e, t), ce(e, t), t.setHandlers({ signal: (n) => {
				X(e, !1) === t && pi.send(n, { target: e }).catch(G);
			} }), r ? (dn(e, n, a), Q?.onPeerJoined(e, a, !0)) : (n.emittedUserId = a, sr(e, a, o));
		},
		onFailure: (e, t, n) => {
			ea.delete(e), n === z ? oa(e, t, R) : fr(e, t, n);
		}
	}), fa, pa, ma = null;
	if (h) try {
		let e = h.setup(ua, rn);
		E = e.provider, fa = e.api;
	} catch (e) {
		ma = { error: e }, mt({
			code: "plugin-failed",
			plugin: "roles",
			message: nt(e, "roles setup failed"),
			cause: e
		});
	}
	if (g && !ma) try {
		let e = g.setup(ua);
		D = e.provider, pa = e.api;
	} catch (e) {
		ma = { error: e }, mt({
			code: "plugin-failed",
			plugin: "scale",
			message: nt(e, "scale setup failed"),
			cause: e
		});
	}
	let ha = ma ? Promise.reject(ma.error) : pe([
		gt,
		nn,
		...rn ? [rn] : []
	]).then(G);
	ha.catch(G), D && !ma && si();
	let ga = (e, t) => {
		if (!V()) {
			if (e && typeof e == "object" && e.ok === !1) {
				if (!da.getPeer(t) || pn(t)) return;
				if (e.err === "room full") {
					da.clearPeer(t, B), J({
						code: "room-full",
						peerId: t,
						message: ne
					}), ui(t, X(t, !0), B);
					return;
				}
				if (e.err === "peer banned") {
					let n = typeof e.reason == "string" && e.reason.length <= 512 ? e.reason : void 0;
					da.clearPeer(t, z), J(((e, t) => ({
						code: "banned",
						message: e ? `${R}: ${e}` : R,
						...e === void 0 ? {} : { reason: e },
						...t ? { peerId: t } : {}
					}))(n, t)), fr(t, X(t, !0), z);
					return;
				}
			}
			da.receiveReady(t);
		}
	};
	pi.onMessage((e, { peerId: t }) => {
		X(t, !1)?.signal(e);
	}), mi.onMessage((e, { peerId: t }) => {
		hr.receiveStreamMeta(e, t);
	}), hi.onMessage((e, { peerId: t }) => ui(t, void 0, ee)), gi.onMessage((e, { peerId: t, metadata: n }) => {
		V() || da.receiveData(e, t, n);
	}), _i.onMessage((e, { peerId: t }) => {
		if (V()) return;
		let n = Y.get(t);
		!n || !sn(n) ? n && m1(n.session) && !n.session.verified && da.getPeer(t) && (n.deferredReady = e) : ca(e, t);
	}), e((e, t) => {
		if (!H() || !aa(t)) {
			e.destroy();
			return;
		}
		let n = Y.get(t);
		if (n) switch (n.session.phase) {
			case "virtual-only":
				Q?.clearPeer(t);
				break;
			case "direct-pending":
			case "virtual-upgrading": {
				let r = n.session.peer;
				if (r === e) return;
				let i = s("peer replaced");
				r.destroy(), sa(t, i), Q?.clearPeer(t);
				let a = Y.get(t);
				a && X(t, !0) === r && tr(t, a);
				break;
			}
			case "direct-active": {
				let r = n.session.peer;
				if (r === e) return;
				let i = s("peer replaced");
				r.destroy(), sa(t, i);
				let [a, o, c] = ci(t);
				li(t, i), cr(t, a, o, c), D?.removeDirectPeer(t, r, i);
				break;
			}
			default: c(n.session);
		}
		let r = ((e, t) => ({
			get isOpen() {
				let n = e.channel?.readyState;
				return (!t || t()) && !e.isDead && n !== "closing" && n !== "closed";
			},
			get bufferedAmount() {
				return typeof e.channel?.bufferedAmount == "number" ? e.channel.bufferedAmount : 0;
			},
			get maxBulkFrameBytes() {
				let t = e.connection?.sctp?.maxMessageSize;
				return typeof t == "number" && Number.isFinite(t) && t >= 65536 ? rl : nl;
			},
			sendFrame: (t) => {
				e.sendData(t);
			},
			waitForDrain: (n) => n?.aborted || t && !t() || e.isDead ? !1 : !e.channel || cd(e.channel, n),
			close: () => e.destroy()
		}))(e, () => {
			let e = Y.get(t)?.session;
			return !!(e && e.phase !== "virtual-only" && e.transport === r);
		}), i = Y.get(t);
		i?.session.phase === "virtual-only" ? (delete i.deferredReady, i.session = {
			phase: "virtual-upgrading",
			virtual: i.session.virtual,
			peer: e,
			transport: r,
			verified: !1
		}) : Y.set(t, { session: {
			phase: "direct-pending",
			peer: e,
			transport: r,
			verified: !1
		} }), da.addPeer(t, e), e.setHandlers({
			data: (n) => {
				X(t, !0) !== e || Z(t) || D?.handleFrame(t, n) || ti(t, n);
			},
			stream: (e) => {
				Z(t) || hr.receiveRemoteStream(t, e);
			},
			close: () => ui(t, e, L),
			error: (n) => {
				P("peer", n), X(t, !0) === e && pr(t, n), ui(t, e, n);
			}
		}), da.start(t, e);
	}), me && (lr = ((e) => (l1.add(e), l1.size === 1 && addEventListener(c1, d1), () => {
		l1.delete(e), l1.size || removeEventListener(c1, d1);
	}))(() => {
		di().catch(G);
	}));
	let _a = {
		ready: ha,
		makeAction: gr,
		makeState: ((e, t, n) => si().makeState(e, t, n)),
		makeUserState: ((e, t, n) => si().makeUserState(e, t, n)),
		leave: di,
		ping: async (e) => {
			let t = Date.now();
			return await fi.request("", { target: e }), Date.now() - t;
		},
		getSelf: async () => {
			let [e, t] = await ii();
			return {
				peerId: j(),
				userId: e.userId,
				identityPersistence: e.persistence ?? "none",
				roomId: t?.roomId ?? w,
				baseRoomId: t?.baseRoomId ?? l,
				isAdmin: t?.isAdmin ?? !1,
				roles: t?.roles ?? []
			};
		},
		getPeers: () => ge(gn(!1).map((e) => {
			let t = X(e, !1), n = !!t;
			return [e, {
				userId: cn(e),
				connection: t ? t.connection : null,
				direct: n,
				hops: n ? 1 : D?.getRoute(e)?.hops ?? 2,
				roles: [...or(e)]
			}];
		})),
		getUsers: () => {
			if (k) return k;
			let e = F(), t = {};
			for (let n of gn(!1)) {
				let r = cn(n);
				e && r === e || (t[r] ??= {
					peerIds: [],
					roles: or(r)
				}).peerIds.push(n);
			}
			let n = {};
			for (let [e, r] of he(t)) n[e] = Object.freeze({
				peerIds: Object.freeze(r.peerIds),
				roles: Object.isFrozen(r.roles) ? r.roles : Object.freeze([...r.roles])
			});
			return k = Object.freeze(n);
		},
		addStream: (e, t = {}) => hr.addStream(e, t, mi.send),
		removeStream: (e, t = {}) => {
			hr.removeStream(e, t.target);
		},
		replaceTrack: (e, t, n = {}) => hr.replaceTrack(e, t, n.target),
		...fa,
		...pa,
		onPeerJoin: (e, t) => tt(e, t, () => gn(!1).map((e) => [{
			peerId: e,
			userId: cn(e),
			roles: [...or(e)]
		}])),
		onPeerLeave: q,
		onUserJoin: (e, t) => at(e, t, () => {
			let e = F(), t = [], n = /* @__PURE__ */ new Set();
			for (let r of gn(!1)) {
				let i = cn(r);
				e && i === e || n.has(i) || (n.add(i), t.push([{
					userId: i,
					peerId: r,
					roles: [...or(r)]
				}]));
			}
			return t;
		}),
		onUserLeave: st,
		onPeerStream: hr.onPeerStream,
		onError: ft
	};
	return A(_a, [
		"onPeerJoin",
		"onPeerLeave",
		"onUserJoin",
		"onUserLeave",
		"onPeerStream",
		"onError",
		...fa ? ["onRoleChange"] : []
	]), [_a, {
		localEndpointP: gt,
		effectiveRoomIdP: rn,
		hasSetupFailed: () => C,
		getScaleProvider: () => D,
		setOnScaleTargetsChanged: (e) => {
			D?.setOnTargetsChanged(e);
		},
		canConnectPeer: aa,
		emitError: (e) => {
			V() || pt(e);
		}
	}];
}, 
// node_modules/@trystero-p2p/core/dist/strategy.mjs
_1 = 5333, e0 = [
	233,
	533,
	1333
], t0 = (e, t) => {
	let n = { ...e };
	for (let [e, r] of he(t)) r !== void 0 && (n[e] = r);
	return n;
}, n0 = (e, t) => {
	let n = e.get(t);
	return n || (n = /* @__PURE__ */ new Map(), e.set(t, n)), n;
}, r0 = ({ defaultConfig: e, announceWarmupIntervalsMs: t, init: n, subscribe: r, announce: i }) => {
	let o = io(), l = /* @__PURE__ */ new Map();
	return ((u, d, ...f) => {
		if (!u) throw s("config map required");
		if (f.length > 0 && f[0] !== void 0) throw s("joinRoom takes 2 arguments; register error listeners via room.onError(fn)");
		let p = e ? t0(e, u) : u, { appId: m } = p;
		if (!m) throw ce("appId");
		if (!d) throw ce("roomId");
		if (p.maxReceiveBytes !== void 0 && !ht(p.maxReceiveBytes)) throw re("maxReceiveBytes");
		if (p.maxUsers !== void 0 && !ht(p.maxUsers)) throw re("maxUsers");
		ho(p);
		let h = l.get(m)?.get(d);
		if (h?.phase === "occupied") throw s(`already joined room "${d}" for appId "${m}"`);
		h?.phase === "leaving" && h.finalizeCleanup();
		let g = { phase: "active" }, _ = "unconfirmed", v = d, y, b = G, x = G, S = G, C = () => g.phase !== "active", w = /* @__PURE__ */ new Map(), T = [], E = (e) => it(o0, m, e), D = (e) => {
			let t = l.get(m);
			if (!t) return;
			let n = t.get(d);
			if (n && e(n) && t.delete(d), v !== d) {
				let n = t.get(v);
				n && e(n) && t.delete(v);
			}
			t.size === 0 && l.delete(m);
		}, O = () => {
			if (g.phase !== "left") {
				g = {
					phase: "left",
					relaysStopped: !1
				}, b = G, D((e) => e.phase === "occupied" && e.room === j || e.phase === "leaving" && e.finalizeCleanup === O);
				for (let e of w.values()) e.connectedPeer && !e.connectedPeer.isDead && e.connectedPeer.destroy(), e.answeringPeer && !e.answeringPeer.isDead && e.answeringPeer.destroy(), hp(e), up(e), e.connection = { phase: "disconnected" };
				w.clear(), S();
			}
		}, k = (e) => {
			for (let t of e) t.announce.phase === "active" && (t.announce.timer = K(t.announce.timer));
		}, A = [], [j, M] = g1((e) => {
			b = e;
		}, (e, t = !0) => {
			if (g.phase === "left") return;
			let n = w.get(e);
			n?.connectedPeer && pp(n, n.connectedPeer), sp(w), t && x();
		}, O, {
			clientId: o,
			appId: m,
			roomId: d,
			...p.password === void 0 ? {} : { password: p.password },
			...p.maxUsers === void 0 ? {} : { maxUsers: p.maxUsers },
			...p.use === void 0 ? {} : { use: p.use },
			...p.identity === void 0 ? {} : { identity: p.identity },
			...p.maxReceiveBytes === void 0 ? {} : { maxReceiveBytes: p.maxReceiveBytes },
			onBeforeLeave: () => {
				g.phase === "active" && (g = { phase: "leaving-flush" }), k(A);
				let e = n0(l, m), t = {
					phase: "leaving",
					finalizeCleanup: O
				}, n = e.get(d);
				if (n && n.phase === "occupied" && n.room !== j || e.set(d, t), v !== d) {
					let n = e.get(v);
					n && n.phase === "occupied" && n.room !== j || e.set(v, t);
				}
			}
		});
		try {
			let e = M.localEndpointP.then((e) => e.peerId);
			e.catch(G);
			let o = (e) => {
				g.phase !== "left" && M.emitError(e);
			}, u = {
				config: p,
				appId: m,
				roomId: d,
				peerId: ""
			}, f = M.effectiveRoomIdP?.then((e) => {
				if (v = e, u.roomId = e, e !== d && g.phase === "active") {
					let t = n0(l, m), n = t.get(e);
					n?.phase === "leaving" && n.finalizeCleanup(), t.has(e) || t.set(e, {
						phase: "occupied",
						room: j
					});
				}
				return e;
			});
			f?.catch(G);
			let h = (e) => {
				let t = f ? f.then(e) : e(d);
				return t.catch(G), t;
			}, D = h((e) => sr(E(e))), O = pe([f ?? Promise.resolve(d), e]).then(([e, t]) => (y = t, u.peerId = t, sr(it(E(e), t))));
			O.catch(G);
			let P = h((e) => lr(p.password ?? "", m, e)), F = (e) => async (t, n, r) => ({
				type: t.type,
				sdp: await e(P, t.sdp, tf(t.type, n, r))
			}), I = F(fr), L = F(dr), R = !1, z = !1, { checkout: ee, getOffers: te, claimLeased: ne, reclaimLeased: B, destroy: V } = im(() => gm(!0, p)), H = async (e, t, n) => {
				let r = await e.getOffer();
				if (!r || r.type !== "offer") throw s("failed to get offer for peer");
				return (await L(r, t, n)).sdp;
			}, U = (e, t) => {
				if (C()) {
					e.destroy();
					return;
				}
				let n = _p(w, t);
				if (n.connectedPeer && n.connectedPeer !== e) {
					if (lf(n.connectedPeer) !== "stale") {
						e.destroy();
						return;
					}
					mp(n);
				}
				fp(n, e), b(e, t), hp(n), e.isDead && n.connectedPeer === e && (pp(n, e), sp(w));
			}, re = !!p.passive, ie = G, ae = G;
			x = () => {
				ie(), re || !R || z || (z = !0, queueMicrotask(() => {
					z = !1, g.phase === "active" && ae();
				}));
			};
			let { handleMessage: oe, registerSignalPeer: W, dialPeer: se } = em({
				appId: m,
				getRoomId: () => v,
				config: p,
				peerStates: w,
				getRootTopicPlaintext: () => E(v),
				rootTopicP: D,
				selfTopicP: O,
				toPlain: I,
				toCipher: L,
				isLeaving: C,
				onError: o,
				checkoutOffers: ee,
				claimLeasedOffer: ne,
				reclaimLeasedOffer: B,
				encryptOffer: H,
				initPeer: gm,
				connectPeer: U,
				disconnectPeer: (e, t) => {
					if (g.phase === "left") return;
					let n = w.get(t);
					n?.connectedPeer === e && (mp(n), sp(w), x());
				},
				announceIntervals: T,
				announceIntervalMs: _1,
				getSelfIdNow: () => y,
				selfIdP: e,
				onPeerDiscovered: (e) => {
					M.canConnectPeer(e) && M.getScaleProvider()?.notePeerDiscovered(e);
				},
				shouldConnectPeer: (e, t) => M.canConnectPeer(e) && (M.getScaleProvider()?.shouldConnectPeer(e, t) ?? !0)
			});
			ie = () => {
				!C() && !re && M.getScaleProvider()?.syncTargets();
			};
			let ce = n(p);
			A = (Array.isArray(ce) ? ce : [ce]).map((e) => {
				let t = Promise.resolve(e);
				return t.catch(G), {
					rawItem: e,
					relayP: t,
					leaseReleased: !1,
					subscription: { phase: "booting" },
					announce: { phase: "waiting" },
					gen: 0,
					intervalMs: _1,
					attempts: 0,
					errors: 0,
					initial: "pending"
				};
			});
			let le = (e) => {
				e.leaseReleased || (e.leaseReleased = !0, el(e.rawItem));
			};
			S = () => {
				if (!(g.phase === "left" && g.relaysStopped)) {
					g = {
						phase: "left",
						relaysStopped: !0
					}, k(A);
					for (let e of A) {
						let t = e.subscription;
						e.subscription = { phase: "closed" }, e.gen += 1, e.announce = { phase: "closed" }, t.phase === "subscribed" && t.unsub(), t.phase !== "subscribing" && le(e);
					}
					V();
				}
			};
			let ue = A.length, de = (e) => {
				_ === "error-reported" || M.hasSetupFailed() || C() || (_ = "error-reported", queueMicrotask(() => {
					!C() && !M.hasSetupFailed() && o({
						code: "relay-failed",
						message: nt(e, "all signaling relays failed"),
						appId: m,
						roomId: v,
						...e === void 0 ? {} : { cause: e }
					});
				}));
			}, fe = (e) => {
				_ === "unconfirmed" && ue > 0 && A.every((e) => e.subscription.phase === "boot-failed") && de(e);
			}, me = (e, t) => {
				switch (e.subscription.phase) {
					case "booting":
					case "subscribing":
						e.subscription = { phase: "boot-failed" }, fe(t);
						return;
					case "subscribed":
					case "closed":
					case "boot-failed": return;
					default: c(e.subscription);
				}
			};
			A.forEach((e) => {
				let t = e.relayP[a];
				typeof t == "function" && t().then((t) => {
					t && me(e, t);
				});
			});
			let he = A.map(async (t, n) => {
				let i, a, o;
				try {
					[i, a] = await pe([D, O]);
				} catch {
					return t.subscription = { phase: "closed" }, le(t), G;
				}
				if (C()) return t.subscription = { phase: "closed" }, le(t), G;
				try {
					o = await t.relayP;
				} catch (e) {
					return me(t, e), le(t), G;
				}
				if (C()) return t.subscription = { phase: "closed" }, le(t), G;
				t.subscription = { phase: "subscribing" };
				try {
					let s = await r(o, i, a, oe(n), (t) => e.then((e) => te(t, (t, n) => H(t, e, n))), u, (e) => W(n, e));
					return C() || t.subscription.phase === "closed" ? (s(), t.subscription = { phase: "closed" }, le(t), G) : (t.subscription = {
						phase: "subscribed",
						unsub: s
					}, _ === "unconfirmed" && (_ = "healthy"), s);
				} catch (e) {
					return t.subscription = { phase: "boot-failed" }, le(t), fe(e), G;
				}
			});
			return re || pe([D, O]).then(([e, n]) => {
				if (C()) return;
				let r = (e, t) => !C() && e.announce.phase === "active" && e.gen === t, a = async (o, s, c, l) => {
					if (!r(s, l)) return;
					let d, f = s.initial === "pending";
					try {
						d = await i(o, e, n, u), s.errors = 0, f && (s.initial = "succeeded");
					} catch (e) {
						if (C() || s.announce.phase === "closed") return;
						if (s.errors === 0 && p.relayConfig?.warnOnRelayFailure !== !1 && N(`announce failed - ${nt(e, "")}`), s.errors += 1, f) {
							s.initial = "failed";
							let t = A.some((e) => e.initial === "succeeded"), n = ue > 0 && A.every((e) => e.subscription.phase === "boot-failed" || e.announce.phase !== "waiting" && e.initial !== "pending");
							!t && n && de(e);
						}
					}
					if (!r(s, l)) return;
					if (typeof d == "number") T[c] = d, s.intervalMs = d;
					else if (typeof d == "object" && d) {
						if ("stopAnnouncing" in d) {
							s.announce = { phase: "closed" };
							return;
						}
						s.intervalMs = d.nextAnnounceMs, R ||= d.reannounceOnDisconnect === !0;
					}
					let m = s.attempts++, h = t ? t[m] : e0[m] ?? (m === 3 && typeof d == "object" ? _1 : void 0), g = typeof h == "number" ? Math.min(s.intervalMs, h) : s.intervalMs, _ = setTimeout(() => {
						s.announce.phase === "active" && s.announce.timer === _ && (s.announce.timer = null), a(o, s, c, l);
					}, g);
					q(_), s.announce.phase === "active" ? s.announce.timer = _ : clearTimeout(_);
				};
				ae = () => {
					k(A), A.forEach((e, t) => {
						if (e.subscription.phase !== "subscribed" || e.announce.phase === "closed") return;
						let n = ++e.gen;
						e.attempts = 0, e.announce = {
							phase: "active",
							timer: null
						}, e.relayP.then((i) => {
							i && r(e, n) && a(i, e, t, n);
						}, G);
					});
				}, he.forEach((e, t) => {
					let n = A[t];
					n && e.then((e) => {
						if (C() || e === G || n.announce.phase !== "waiting") return;
						let { gen: i } = n;
						n.announce = {
							phase: "active",
							timer: null
						}, n.relayP.then((e) => {
							e && r(n, i) && a(e, n, t, i);
						}, G);
					}, G);
				});
			}, G), re || M.setOnScaleTargetsChanged((e) => {
				if (!C()) for (let t of e) se(t);
			}), n0(l, m).set(d, {
				phase: "occupied",
				room: j
			}), j;
		} catch (e) {
			throw g = {
				phase: "left",
				relaysStopped: !1
			}, S(), j.leave().catch(G), e;
		}
	});
}, 
// node_modules/@trystero-p2p/core/dist/topic-strategy.mjs
i0 = 6e4, a0 = (e, t, n, r) => ({
	kind: t,
	appId: e.appId,
	roomId: e.roomId,
	rootTopic: n,
	selfTopic: r,
	peerId: e.peerId
}), n = ({ defaultConfig: e, announceWarmupIntervalsMs: t, steadyAnnounceIntervalMs: n = i0, reannounceOnDisconnect: r = !0, init: i, subscribeTopic: a, publishTopic: o }) => r0({
	...e === void 0 ? {} : { defaultConfig: e },
	...t === void 0 ? {} : { announceWarmupIntervalsMs: t },
	init: i,
	subscribe: async (e, t, n, r, i, s, c) => {
		let l = !1, u = (r, i) => {
			if (!l) try {
				Promise.resolve(o(e, r, i, a0(s, "signal", t, n))).catch(G);
			} catch {}
		}, d = (e, t) => {
			if (!l) return r(e, t, u);
		}, f = await a(e, n, d, a0(s, "self", t, n)), p;
		try {
			p = await a(e, t, d, a0(s, "root", t, n));
		} catch (e) {
			throw l = !0, f(), e;
		}
		return c?.(u), () => {
			l || (l = !0, f(), p());
		};
	},
	announce: async (e, t, i, a) => {
		let s = await o(e, t, { peerId: a.peerId }, a0(a, "announce", t, i));
		return typeof s == "number" ? s : typeof s == "object" && s ? "stopAnnouncing" in s ? s : {
			nextAnnounceMs: s.nextAnnounceMs ?? n,
			reannounceOnDisconnect: s.reannounceOnDisconnect ?? r
		} : {
			nextAnnounceMs: n,
			reannounceOnDisconnect: r
		};
	}
}), 
// node_modules/@noble/secp256k1/index.js
s0 = Object.freeze, c0 = 115792089237316195423570985008687907853269984665640564039457584007908834671663n, l0 = 115792089237316195423570985008687907852837564279074904382605163141518161494337n, r = 55066263022277343669578718895168534326250603453777594175500187360389116729240n, d0 = 32670510020758816978083085130507043184471273380659243275938904335757337482424n, f0 = s0({
	p: c0,
	n: l0,
	h: 1n,
	a: 0n,
	b: 7n,
	Gx: r,
	Gy: d0
}), p0 = 32, m0 = (e) => e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array" && e.BYTES_PER_ELEMENT === 1, h0 = (e, t, n = "") => {
	if (m0(e) && (t === void 0 || e.length === t)) return e;
	let r = m0(e), i = t === void 0 ? "" : ` of length ${t}`, a = r ? `length=${e.length}` : `type=${typeof e}`, o = (n ? `"${n}" ` : "") + "expected Uint8Array" + i + ", got " + a;
	throw r ? RangeError(o) : TypeError(o);
}, g0 = (e, t) => {
	if (typeof e != "boolean") throw TypeError(`"${t}" expected boolean, got type=${typeof e}`);
	return e;
}, _0 = (e, t, n) => ((e) => Uint8Array.from(e))(h0(e, n, t)), ev = (e, t) => e.toString(16).padStart(t, "0"), tv = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => ev(t, 2)), nv = (e) => {
	let t = [], n = "";
	for (let r of h0(e)) t.push(tv[r]), t.length === 4096 && (n += t.join(""), t.length = 0);
	return n + t.join("");
}, rv = (e) => {
	let t = "hex invalid";
	if (typeof e != "string") throw TypeError(t);
	if (e.length % 2 || !/^[\da-f]*$/i.test(e)) throw RangeError(t);
	let n = new Uint8Array(e.length / 2);
	for (let t = 0, r = 0; t < n.length; t++, r += 2) {
		let i = e.charCodeAt(r), a = e.charCodeAt(r + 1);
		n[t] = ((i & 15) + (i >> 6) * 9) * 16 + (a & 15) + (a >> 6) * 9;
	}
	return n;
}, iv = () => {
	let e = globalThis?.crypto?.subtle;
	if (e) return e;
	throw Error("crypto.subtle must be defined, consider polyfill");
}, av = (...e) => {
	let t = 0;
	for (let n of e) t += h0(n).length;
	let n = new Uint8Array(t), r = 0;
	for (let t of e) n.set(t, r), r += t.length;
	return n;
}, ov = (e = p0) => {
	if (typeof e != "number") throw TypeError("\"len\" expected number, got " + typeof e);
	if (!Number.isSafeInteger(e) || e < 0) throw RangeError("\"len\" expected non-negative safe integer, got " + e);
	let t = globalThis?.crypto;
	if (typeof t?.getRandomValues != "function") throw Error("crypto.getRandomValues must be defined, consider polyfill");
	return t.getRandomValues(new Uint8Array(e));
}, sv = BigInt, cv = (e, t, n, r = "bad number: out of range") => {
	if (typeof e != "bigint") throw TypeError("bad number: expected bigint, got " + typeof e);
	if (t <= e && e < n) return e;
	throw RangeError(r);
}, $ = (e, t = c0) => (e %= t) >= 0n ? e : t + e, lv = (e) => $(e, l0), uv = (e, t) => {
	if (e === 0n) throw Error("invert: expected non-zero number");
	if (t <= 1n) throw Error("invert: expected modulus > 1, got " + t);
	let n = $(e, t), r = t, i = 0n, a = 1n;
	for (; n !== 0n;) {
		let e = r / n, t = r - n * e, o = i - a * e;
		r = n, n = t, i = a, a = o;
	}
	if (r !== 1n) throw Error("invert: does not exist");
	return $(i, t);
}, dv = (e) => {
	let t = fy[e];
	if (typeof t != "function") throw Error("hashes." + e + " not set");
	return t;
}, fv = (e, t, n) => h0(dv(e)(t, n), p0, "digest"), pv = async (e, t, n) => h0(await dv(e)(t, n), p0, "digest"), mv = (e) => {
	if (e instanceof iy) return e;
	throw TypeError("Point expected");
}, hv = "bad point: not on curve", gv = (e) => $($(e * e) * e + 7n), _v = (e) => cv(e, 0n, c0), ey = (e) => cv(e, 1n, c0), ty = (e) => cv(e, 1n, l0), ny = (e) => !(e & 1n), ry = (e) => {
	let t = gv(ey(e)), n = 1n;
	for (let e = t, r = 115792089237316195423570985008687907853269984665640564039457584007908834671664n / 4n; r > 0n; r >>= 1n) r & 1n && (n = n * e % c0), e = e * e % c0;
	if ($(n * n) !== t) throw Error("sqrt invalid");
	return new iy(e, ny(n) ? n : $(-n), 1n);
}, iy = class e {
	static BASE;
	static ZERO;
	X;
	Y;
	Z;
	constructor(e, t, n) {
		this.X = _v(e), this.Y = ey(t), this.Z = _v(n), s0(this);
	}
	static CURVE() {
		return f0;
	}
	static fromAffine(t) {
		let { x: n, y: r } = t;
		return n === 0n && r === 0n ? oy : new e(n, r, 1n);
	}
	static fromBytes(t) {
		h0(t);
		let n = t.length, r = t[0], i = ly(t, 1, 33);
		try {
			if (n === 33 && (r === 2 || r === 3)) {
				let e = ry(i);
				return r === 3 ? e.negate() : e;
			}
			if (n === 65 && r === 4) return new e(i, ly(t, 33, 65), 1n).assertValidity();
		} catch {
			throw Error(hv);
		}
		throw Error(hv);
	}
	static fromHex(t) {
		return e.fromBytes(rv(t));
	}
	get x() {
		return this.toAffine().x;
	}
	get y() {
		return this.toAffine().y;
	}
	equals(e) {
		let { X: t, Y: n, Z: r } = this, { X: i, Y: a, Z: o } = mv(e);
		return $(t * o) === $(i * r) && $(n * o) === $(a * r);
	}
	is0() {
		return this.Z === 0n;
	}
	negate() {
		return new e(this.X, $(-this.Y), this.Z);
	}
	double() {
		return this.add(this);
	}
	add(t) {
		let { X: n, Y: r, Z: i } = this, { X: a, Y: o, Z: s } = mv(t), c = 0n, l = 0n, u = 0n, d = 0n, f = $(7n * 3n), p = $(n * a), m = $(r * o), h = $(i * s), g = $(n + r), _ = $(a + o);
		g = $(g * _), _ = $(p + m), g = $(g - _), _ = $(n + i);
		let v = $(a + s);
		return _ = $(_ * v), v = $(p + h), _ = $(_ - v), v = $(r + i), l = $(o + s), v = $(v * l), l = $(m + h), v = $(v - l), d = $(c * _), l = $(f * h), d = $(l + d), l = $(m - d), d = $(m + d), u = $(l * d), m = $(p + p), m = $(m + p), h = $(c * h), _ = $(f * _), m = $(m + h), h = $(p - h), h = $(c * h), _ = $(_ + h), p = $(m * _), u = $(u + p), p = $(v * _), l = $(g * l), l = $(l - p), p = $(g * m), d = $(v * d), d = $(d + p), new e(l, u, d);
	}
	subtract(e) {
		return this.add(mv(e).negate());
	}
	multiply(e, t = !0) {
		if (g0(t, "safe"), !t && e === 0n) return oy;
		if (ty(e), e === 1n) return this;
		if (this.equals(ay)) return e4(e).p;
		let n = oy, r = oy, i = this;
		for (let a = 0; t ? a < 256 : e > 0n; a++) e & 1n ? n = n.add(i) : t && (r = r.add(i)), i = i.double(), e >>= 1n;
		return n;
	}
	multiplyUnsafe(e) {
		return this.multiply(e, !1);
	}
	toAffine() {
		let { X: e, Y: t, Z: n } = this;
		if (n === 0n) return {
			x: 0n,
			y: 0n
		};
		if (n === 1n) return {
			x: e,
			y: t
		};
		let r = uv(n, c0);
		if ($(n * r) !== 1n) throw Error("inverse invalid");
		return {
			x: $(e * r),
			y: $(t * r)
		};
	}
	assertValidity() {
		if (this.is0()) throw RangeError("bad point: ZERO");
		let { x: e, y: t } = this.toAffine();
		if (ey(e), ey(t), $(t * t) !== gv(e)) throw RangeError(hv);
		return this;
	}
	toBytes(e = !0) {
		g0(e, "isCompressed");
		let { x: t, y: n } = this.assertValidity().toAffine(), r = uy(t);
		return e ? av(((e) => Uint8Array.of(ny(e) ? 2 : 3))(n), r) : av(Uint8Array.of(4), r, uy(n));
	}
	toHex(e) {
		return nv(this.toBytes(e));
	}
}, ay = new iy(r, d0, 1n), oy = new iy(0n, 1n, 0n);
iy.BASE = ay, iy.ZERO = oy;
var sy = (e, t, n) => ay.multiply(t, !1).add(e.multiply(n, !1)).assertValidity(), cy = (e) => sv("0x" + (nv(e) || "0")), ly = (e, t, n) => cy(e.subarray(t, n)), uy = (e) => rv(ev(cv(e, 0n, 2n ** 256n), 64)), dy = "SHA-256", fy = {
	hmacSha256Async: async (e, t) => {
		h0(e, void 0, "key");
		let n = iv(), r = _0(t, "message");
		try {
			let t = {
				name: "HMAC",
				hash: dy,
				length: e.length * 8
			}, i = await n.importKey("raw", e, t, !1, ["sign"]);
			return new Uint8Array(await n.sign("HMAC", i, r));
		} finally {
			r.fill(0);
		}
	},
	hmacSha256: void 0,
	sha256Async: async (e) => new Uint8Array(await iv().digest(dy, h0(e, void 0, "message"))),
	sha256: void 0
}, py = (e) => {
	if (e = e === void 0 ? ov(48) : e, h0(e), e.length < 48 || e.length > 1024) throw RangeError("expected 48-1024b");
	return uy($(cy(e), l0 - 1n) + 1n);
}, my = (e) => Uint8Array.from("BIP0340/" + e, (e) => e.charCodeAt(0)), hy = (e, ...t) => {
	let n = fv("sha256", my(e));
	return fv("sha256", av(n, n, ...t));
}, gy = (e, ...t) => pv("sha256Async", my(e)).then((e) => pv("sha256Async", av(e, e, ...t))), _y = (e) => {
	let t = ((e) => cv(cy(h0(e, p0, "secret key")), 1n, l0, "invalid secret key: outside of range"))(e), { x: n, y: r } = ay.multiply(t).assertValidity().toAffine();
	return {
		d: ny(r) ? t : lv(-t),
		px: uy(n)
	};
}, e2 = (e) => lv(cy(e)), t2 = (...e) => e2(hy("challenge", ...e)), n2 = async (...e) => e2(await gy("challenge", ...e)), r2 = (e) => _y(e).px, i2 = /* @__PURE__ */ ((e) => (t) => {
	let n = py(t);
	return {
		secretKey: n,
		publicKey: e(n)
	};
})(r2), a2 = (e, t, n) => {
	let r = _0(e, "message"), { px: i, d: a } = _y(t);
	return {
		m: r,
		px: i,
		d: a,
		a: _0(n, "auxRand", p0)
	};
}, o2 = (e) => {
	let t = e2(e);
	if (t === 0n) throw Error("sign failed: k is zero");
	let { px: n, d: r } = _y(uy(t));
	return {
		rx: n,
		k: r
	};
}, s2 = (e, t, n, r) => av(t, uy(lv(e + n * r))), c2 = "invalid signature produced", l2 = (e, t, n = ov(p0)) => {
	let { m: r, px: i, d: a, a: o } = a2(e, t, n), { rx: s, k: c } = o2(hy("nonce", uy(a ^ cy(hy("aux", o))), i, r)), l = s2(c, s, t2(s, i, r), a);
	if (!f2(l, r, i)) throw Error(c2);
	return l;
}, u2 = async (e, t, n = ov(p0)) => {
	let { m: r, px: i, d: a, a: o } = a2(e, t, n), { rx: s, k: c } = o2(await gy("nonce", uy(a ^ cy(await gy("aux", o))), i, r)), l = s2(c, s, await n2(s, i, r), a);
	if (!await p2(l, r, i)) throw Error(c2);
	return l;
}, d2 = (e, t, n, r) => {
	let i = h0(e, 64, "signature"), a = h0(t, void 0, "message"), o = h0(n, p0, "publicKey"), s, c, l, u;
	try {
		s = ry(cy(o)), c = ey(ly(i, 0, p0)), l = ty(ly(i, p0, 64)), u = av(uy(c), o, a);
	} catch {
		return !1;
	}
	return ((e, t) => e instanceof Promise ? e.then(t) : t(e))(r(u), (e) => {
		try {
			let { x: t, y: n } = sy(s, l, lv(-e)).toAffine();
			return !(!ny(n) || t !== c);
		} catch {
			return !1;
		}
	});
}, f2 = (e, t, n) => d2(e, t, n, t2), p2 = async (e, t, n) => d2(e, t, n, n2), m2 = /* @__PURE__ */ s0({
	keygen: i2,
	getPublicKey: r2,
	sign: l2,
	verify: f2,
	signAsync: u2,
	verifyAsync: p2
}), h2 = () => {
	let e = [], t = ay, n = t;
	for (let r = 0; r < 33; r++) {
		n = t, e.push(n);
		for (let r = 1; r < 128; r++) n = n.add(t), e.push(n);
		t = n.double();
	}
	return e;
}, g2 = void 0, _2 = (e, t) => {
	let n = t.negate();
	return e ? n : t;
}, e4 = (e) => {
	let t = g2 ||= h2(), n = oy, r = ay;
	for (let i = 0; i < 33; i++) {
		let a = Number(e & 255n);
		e >>= 8n, a > 128 && (a -= 256, e += 1n);
		let o = i * 128, s = o + Math.abs(a) - 1, c = i % 2 != 0, l = a < 0;
		a === 0 ? r = r.add(_2(c, t[o])) : n = n.add(_2(l, t[s]));
	}
	if (e !== 0n) throw Error("invalid wnaf");
	return {
		p: n,
		f: r
	};
}, 
// node_modules/@trystero-p2p/nostr/dist/protocol.mjs
t4 = "EVENT", n4 = 60, r4 = Uint8Array.prototype.toHex, i4 = typeof r4 == "function" ? (e) => r4.call(e) : (e) => Array.from(e, (e) => e.toString(16).padStart(2, "0")).join(""), a4 = () => Math.floor(Date.now() / 1e3), o4 = () => {
	let { secretKey: e, publicKey: t } = m2.keygen();
	return {
		secretKey: e,
		pubkey: i4(t)
	};
}, s4 = (e) => {
	let t = 0x811c9dc5;
	for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
	return (t >>> 0) % 1e4 + 2e4;
}, c4 = async (e, t, n) => {
	let r = {
		kind: s4(e),
		tags: [["x", e]],
		created_at: a4(),
		content: t,
		pubkey: n.pubkey
	}, i = new Uint8Array(await crypto.subtle.digest("SHA-256", d(l([
		0,
		r.pubkey,
		r.created_at,
		r.kind,
		r.tags,
		r.content
	]))));
	return l([t4, {
		...r,
		id: i4(i),
		sig: i4(await m2.signAsync(i, n.secretKey))
	}]);
}, 
// node_modules/@trystero-p2p/nostr/dist/index.mjs
l4 = (e) => {
	throw s(`unreachable: ${String(e)}`);
}, u4 = (e) => (e !== null && clearTimeout(e), null), d4 = /*@__PURE__*/ t((e) => e.socket, (e) => {
	f3(e), e.close?.();
}), f4 = 5, p4 = 250, m4 = 6e4, h4 = 9e5, g4 = 5333, _4 = /*@__PURE__*/ new Map(), e3 = /*@__PURE__*/ new WeakMap(), t3 = /*@__PURE__*/ e(), n3 = /*@__PURE__*/ new WeakMap(), r3 = (e, t) => `${e}\0${t}`, i3 = (e) => {
	let t = _4.get(e);
	return t ? t.signer ??= o4() : o4();
}, a3 = (e) => {
	let t = e3.get(e);
	if (!t) return { phase: "healthy" };
	if (t.phase === "cooldown" && Date.now() >= t.untilMs) {
		let n = {
			phase: "probation",
			lastDelayMs: t.delayMs
		};
		return e3.set(e, n), n;
	}
	return t;
}, o3 = (e) => {
	let t = a3(e);
	switch (t.phase) {
		case "retired": return h4;
		case "healthy": {
			let t = m4;
			return e3.set(e, {
				phase: "cooldown",
				delayMs: t,
				untilMs: Date.now() + t
			}), t;
		}
		case "cooldown":
		case "probation": {
			let n = t.phase === "cooldown" ? t.delayMs : t.lastDelayMs, r = Math.min(Math.max(m4, n * 2), h4);
			return e3.set(e, {
				phase: "cooldown",
				delayMs: r,
				untilMs: Date.now() + r
			}), r;
		}
		default: return l4(t);
	}
}, s3 = (e) => {
	a3(e).phase === "probation" && e3.set(e, { phase: "healthy" });
}, c3 = (e) => {
	let t = a3(e);
	return t.phase === "cooldown" ? Math.max(0, t.untilMs - Date.now()) : 0;
}, l3 = (e) => ({ nextAnnounceMs: e }), u3 = { stopAnnouncing: !0 }, d3 = (e) => {
	e.flushWaiters.forEach((e) => e()), e.flushWaiters.clear();
}, f3 = (e) => {
	let t = n3.get(e);
	t && (t.flushTimer = u4(t.flushTimer), t.retryTimer = u4(t.retryTimer), t.sync = { phase: "unsynced" }, d3(t), n3.delete(e));
}, p3 = (e, t, n) => {
	let r = n3.get(e);
	r || (r = {
		subIds: [],
		topics: /* @__PURE__ */ new Map(),
		flushTimer: null,
		flushWaiters: /* @__PURE__ */ new Set(),
		sync: { phase: "unsynced" },
		retryTimer: null,
		retryMs: g4
	}, n3.set(e, r));
	let i = r.topics.get(t), a = !i;
	i || (i = /* @__PURE__ */ new Set(), r.topics.set(t, i)), i.add(n), (a || r.sync.phase === "unsynced") && h3(e, r);
}, m3 = (e, t, n) => {
	let r = n3.get(e);
	if (!r) return !1;
	let i = r.topics.get(t);
	return !i || !i.delete(n) ? !1 : (i.size > 0 || (r.topics.delete(t), delete t3.forRelay(e)[t], r.topics.size === 0 ? (r.subIds.forEach((t) => e.send(l(["CLOSE", t]))), f3(e)) : h3(e, r)), !0);
}, h3 = (e, t) => {
	t.flushTimer === null && (t.flushTimer = setTimeout(() => {
		t.flushTimer = null;
		try {
			_3(e);
		} finally {
			d3(t);
		}
	}, 0));
}, g3 = (e) => {
	let t = n3.get(e);
	return !t || t.flushTimer === null ? Promise.resolve() : new Promise((e) => {
		t.flushWaiters.add(e);
	});
}, _3 = (e) => {
	let t = n3.get(e);
	if (!t || t.topics.size === 0) return;
	t.flushTimer = u4(t.flushTimer), t.retryTimer = u4(t.retryTimer);
	let n = [...t.topics.keys()], r = [], i = Math.max(0, a4() - n4);
	for (let e = 0; e < n.length; e += p4) r.push(n.slice(e, e + p4));
	for (; t.subIds.length > r.length;) {
		let n = t.subIds.pop();
		n && e.send(l(["CLOSE", n]));
	}
	let a = /* @__PURE__ */ new Set(), o = Date.now();
	r.forEach((n, r) => {
		let o = t.subIds[r] ??= fe(64);
		a.add(o), e.send(l([
			"REQ",
			o,
			{
				kinds: [...new Set(n.map(s4))],
				since: i,
				"#x": n
			}
		]));
	}), t.sync = {
		phase: "awaiting-eose",
		pendingSubIds: a,
		requestedAt: o
	}, d3(t);
}, e6 = (e) => {
	let t = n3.get(e);
	if (t && t.topics.size > 0 && !e.isClosed) {
		if (c3(e) > 0) {
			i6(e, !0);
			return;
		}
		_3(e), t6(e);
	}
}, t6 = (e) => {
	Object.entries(t3.forRelay(e)).forEach(([t, { payload: n, getSigner: r }]) => {
		r6(e, t, n, !0, r);
	});
}, n6 = (e, t) => {
	let n = a3(e);
	if (n.phase === "retired" || e.isClosed) return t ? u3 : void 0;
	let r = n.phase === "cooldown" ? Math.max(0, n.untilMs - Date.now()) : 0;
	return r > 0 || e.socket?.readyState !== 1 ? t ? l3(Math.max(m4, r)) : void 0 : null;
}, r6 = async (e, t, n, r, i) => {
	let a = n6(e, r);
	if (a !== null) return a;
	let o = await c4(t, r ? l({
		...u(n),
		nonce: fe(8)
	}) : n, i()), s = n6(e, r);
	return s === null ? r && !n3.get(e)?.topics.has(t) ? l3(m4) : (e.send(o), r ? l3(m4) : void 0) : s;
}, i6 = (e, t) => {
	let n = n3.get(e);
	if (!n || n.topics.size === 0 || e.isClosed || n.retryTimer !== null && !t) return;
	let r = t ? c3(e) : n.retryMs;
	n.retryMs = Math.min(n.retryMs * 2, m4), n.sync.phase === "synced" && (n.sync = { phase: "unsynced" }), n.retryTimer = u4(n.retryTimer), n.retryTimer = setTimeout(() => {
		n.retryTimer = null, e6(e);
	}, Math.max(r, g4)), q(n.retryTimer);
}, a6 = /*@__PURE__*/ n({
	init: (e) => uc(e, o6, f4, !0).map((t) => {
		let n = d4.register(t, () => {
			let n = hc(t, (t) => {
				let r = u(t);
				if (!Array.isArray(r)) return;
				let [i, a, o, s] = r;
				if (i !== "EVENT") {
					if (i === "CLOSED" && !n3.get(n)?.subIds.includes(a)) return;
					let t = `${o0}: relay failure from ${n.url} - `, r = i === "CLOSED" && typeof o == "string" ? o : s, c = i === "OK" && o === !1, l = (c || i === "CLOSED") && r?.startsWith("rate-limited:"), u = c && r?.startsWith("duplicate:"), d = r && /^(blocked|restricted|auth-required|pow):/.test(r);
					if (i === "OK" && o === !0 && s3(n), (c || i === "CLOSED") && d && !((e) => a3(e).phase !== "retired" && (e3.set(e, { phase: "retired" }), d4.evict(e), f3(e), e.close?.(), !0))(n)) return;
					if (l) o3(n);
					else if (i === "EOSE") {
						let e = n3.get(n);
						if (e && e.sync.phase === "awaiting-eose" && e.sync.pendingSubIds.delete(a) && e.sync.pendingSubIds.size === 0) {
							let { requestedAt: t } = e.sync;
							e.retryTimer = u4(e.retryTimer), e.retryMs = g4, e.sync = { phase: "synced" }, Date.now() - t >= 1e3 && t6(n);
						}
					}
					i === "CLOSED" && !d && i6(n, !!l), !u && e.relayConfig?.warnOnRelayFailure !== !1 && (i === "NOTICE" ? console.warn(t + a) : (c || i === "CLOSED") && console.warn(t + r));
				} else if (o && typeof o == "object" && "content" in o) {
					let e = n3.get(n);
					if (e?.subIds.includes(a) && o.tags) {
						let t = o.tags.find((e) => Array.isArray(e) && e[0] === "x");
						if (t?.[1]) {
							let n = t[1];
							e.topics.get(n)?.forEach((e) => {
								e(n, o.content);
							});
						}
					}
				}
			}, () => e6(n));
			return n;
		});
		return d4.lease(n, n.ready);
	}),
	subscribeTopic: (e, t, n, r) => {
		let i = r3(r.rootTopic, r.selfTopic), a = _4.get(i);
		a ? a.refs += 1 : _4.set(i, {
			refs: 1,
			signer: null
		});
		let o = !1, s = (e, t) => void n(e, t);
		p3(e, t, s);
		let c = () => {
			if (o) return;
			o = !0;
			let n = _4.get(i);
			n && (n.refs <= 1 ? _4.delete(i) : --n.refs), m3(e, t, s);
		};
		return r.kind === "root" ? g3(e).then(() => c) : c;
	},
	publishTopic: (e, t, n, { kind: r, rootTopic: i, selfTopic: a }) => {
		let o = typeof n == "string" ? n : l(n), s = r3(i, a), c = () => i3(s);
		return r === "announce" && n3.get(e)?.topics.has(t) && (t3.forRelay(e)[t] = {
			payload: o,
			getSigner: c
		}), r6(e, t, o, r === "announce", c);
	}
}), o6 = /* @__PURE__ */ "wss://freelay.sovbit.host,wss://nos.lol,wss://nostr-01.yakihonne.com,wss://nostr.0x7e.xyz,wss://nostr.21crypto.ch,wss://nostr.2h2o.io,wss://nostr.azzamo.net,wss://nostr.bitcoiner.social,wss://nostr.hifish.org,wss://nostr.myshosholoza.co.za,wss://nostr.relay.hedwig.sh,wss://nostr.sathoarder.com,wss://nostr.tac.lol,wss://nostr.thebiglake.org,wss://nostr.twinkle.lol,wss://nostrelay.circum.space,wss://relay.froth.zone,wss://relay.fundstr.me,wss://relay.guggero.org,wss://relay.mostro.network,wss://relay.nmail.li,wss://relay.nostr.com,wss://relay.nostrfeed.com,wss://relay.nostrhub.fr,wss://relay.notoshi.win,wss://relay.piazza.today,wss://relay.primal.net,wss://relay.snort.social,wss://relay2.angor.io,wss://yabu.me".split(",");
export { a6 as joinRoom };
