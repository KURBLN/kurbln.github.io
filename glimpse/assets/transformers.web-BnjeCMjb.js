/*! vendor */
var e, t, n, s, r, a, o, i, l, c, u, d, _, h, p, f, m, g, w, y, b, x, v, M, k, E, A, C, T, S, F, P, I, O, L = Object.defineProperty, z = (e, t) => {
	let n = {};
	for (var s in e) L(n, s, {
		get: e[s],
		enumerable: !0
	});
	return t || L(n, Symbol.toStringTag, { value: "Module" }), n;
}, N = ((e) => "undefined" != typeof require ? require : "undefined" != typeof Proxy ? new Proxy(e, { get: (e, t) => ("undefined" != typeof require ? require : e)[t] }) : e)(function(e) {
	if ("undefined" != typeof require) return require.apply(this, arguments);
	throw Error("Calling `require` for \"" + e + "\" in an environment that doesn't expose the `require` function. See https://rolldown.rs/in-depth/bundling-cjs#require-external-modules for more details.");
}), $ = z({
	InferenceSession: () => O,
	TRACE: () => A,
	TRACE_EVENT_BEGIN: () => F,
	TRACE_EVENT_END: () => P,
	TRACE_FUNC_BEGIN: () => T,
	TRACE_FUNC_END: () => S,
	Tensor: () => E,
	default: () => On,
	env: () => c,
	registerBackend: () => s
}), B = Object.defineProperty, D = Object.getOwnPropertyDescriptor, R = Object.getOwnPropertyNames, G = Object.prototype.hasOwnProperty, U = (e = function(e) {
	if (typeof N < "u") return N.apply(this, arguments);
	throw Error("Dynamic require of \"" + e + "\" is not supported");
}, typeof N < "u" ? N : typeof Proxy < "u" ? new Proxy(e, { get: (e, t) => (typeof N < "u" ? N : e)[t] }) : e), V = (e, t, n) => () => {
	if (n) throw n[0];
	try {
		return e && (t = e(e = 0)), t;
	} catch (s) {
		throw n = [s], s;
	}
}, q = (e, t) => {
	for (var n in t) B(e, n, {
		get: t[n],
		enumerable: !0
	});
}, j = (e) => ((e, t, n, s) => {
	if (t && "object" == typeof t || "function" == typeof t) for (let r of R(t)) !G.call(e, r) && void 0 !== r && B(e, r, {
		get: () => t[r],
		enumerable: !(s = D(t, r)) || s.enumerable
	});
	return e;
})(B({}, "__esModule", { value: !0 }), e), W = V(() => {
	t = /* @__PURE__ */ new Map(), n = [], s = (e, s, r) => {
		if (s && "function" == typeof s.init && "function" == typeof s.createInferenceSessionHandler) {
			let a = t.get(e);
			if (void 0 === a) t.set(e, {
				backend: s,
				priority: r
			});
			else {
				if (a.priority > r) return;
				if (a.priority === r && a.backend !== s) throw new Error(`cannot register backend "${e}" using priority ${r}`);
			}
			if (r >= 0) {
				let s = n.indexOf(e);
				-1 !== s && n.splice(s, 1);
				for (let a = 0; a < n.length; a++) if (t.get(n[a]).priority <= r) return void n.splice(a, 0, e);
				n.push(e);
			}
			return;
		}
		throw new TypeError("not a valid backend");
	}, r = async (e) => {
		let n = t.get(e);
		if (!n) return "backend not found.";
		if (n.initialized) return n.backend;
		if (n.aborted) return n.error;
		{
			let t = !!n.initPromise;
			try {
				return t || (n.initPromise = n.backend.init(e)), await n.initPromise, n.initialized = !0, n.backend;
			} catch (s) {
				return t || (n.error = `${s}`, n.aborted = !0), n.error;
			} finally {
				delete n.initPromise;
			}
		}
	}, a = async (e) => {
		let t, s = e.executionProviders || [], a = s.map((e) => "string" == typeof e ? e : e.name), o = 0 === a.length ? n : a, i = [], l = /* @__PURE__ */ new Set();
		for (let n of o) {
			let e = await r(n);
			"string" == typeof e ? i.push({
				name: n,
				err: e
			}) : (t || (t = e), t === e && l.add(n));
		}
		if (!t) throw new Error(`no available backend found. ERR: ${i.map((e) => `[${e.name}] ${e.err}`).join(", ")}`);
		for (let { name: n, err: r } of i) a.includes(n) && console.warn(`removing requested execution provider "${n}" from session options because it is not available: ${r}`);
		let c = s.filter((e) => l.has("string" == typeof e ? e : e.name));
		return [t, new Proxy(e, { get: (e, t) => "executionProviders" === t ? c : Reflect.get(e, t) })];
	};
}), H = V(() => {
	W();
}), Q = V(() => {
	o = "1.31.0-dev.20260911-2a43ec07e";
}), X = V(() => {
	Q(), i = "warning", l = {
		wasm: {},
		webgl: {},
		webgpu: {},
		versions: { common: o },
		set logLevel(e) {
			if (void 0 !== e) {
				if ("string" != typeof e || -1 === [
					"verbose",
					"info",
					"warning",
					"error",
					"fatal"
				].indexOf(e)) throw new Error(`Unsupported logging level: ${e}`);
				i = e;
			}
		},
		get logLevel() {
			return i;
		}
	}, Object.defineProperty(l, "logLevel", { enumerable: !0 });
}), J = V(() => {
	X(), c = l;
}), Y = V(() => {
	u = (e, t) => {
		let n = typeof document < "u" ? document.createElement("canvas") : new OffscreenCanvas(1, 1);
		n.width = e.dims[3], n.height = e.dims[2];
		let s = n.getContext("2d");
		if (null != s) {
			let r, a;
			void 0 !== t?.tensorLayout && "NHWC" === t.tensorLayout ? (r = e.dims[2], a = e.dims[3]) : (r = e.dims[3], a = e.dims[2]);
			let o, i, l = void 0 !== t?.format ? t.format : "RGB", c = t?.norm;
			void 0 === c || void 0 === c.mean ? o = [
				255,
				255,
				255,
				255
			] : "number" == typeof c.mean ? o = [
				c.mean,
				c.mean,
				c.mean,
				c.mean
			] : (o = [
				c.mean[0],
				c.mean[1],
				c.mean[2],
				0
			], void 0 !== c.mean[3] && (o[3] = c.mean[3])), void 0 === c || void 0 === c.bias ? i = [
				0,
				0,
				0,
				0
			] : "number" == typeof c.bias ? i = [
				c.bias,
				c.bias,
				c.bias,
				c.bias
			] : (i = [
				c.bias[0],
				c.bias[1],
				c.bias[2],
				0
			], void 0 !== c.bias[3] && (i[3] = c.bias[3]));
			let u = a * r, d = 0, _ = u, h = 2 * u, p = -1;
			"RGBA" === l ? (d = 0, _ = u, h = 2 * u, p = 3 * u) : "RGB" === l ? (d = 0, _ = u, h = 2 * u) : "RBG" === l && (d = 0, h = u, _ = 2 * u);
			for (let t = 0; t < a; t++) for (let n = 0; n < r; n++) {
				let r = (e.data[d++] - i[0]) * o[0], a = (e.data[_++] - i[1]) * o[1], l = (e.data[h++] - i[2]) * o[2], c = -1 === p ? 255 : (e.data[p++] - i[3]) * o[3];
				s.fillStyle = "rgba(" + r + "," + a + "," + l + "," + c + ")", s.fillRect(n, t, 1, 1);
			}
			if ("toDataURL" in n) return n.toDataURL();
			throw new Error("toDataURL is not supported");
		}
		throw new Error("Can not access image data");
	}, d = (e, t) => {
		let n, s = typeof document < "u" ? document.createElement("canvas").getContext("2d") : new OffscreenCanvas(1, 1).getContext("2d");
		if (null == s) throw new Error("Can not access image data");
		{
			let r, a, o;
			void 0 !== t?.tensorLayout && "NHWC" === t.tensorLayout ? (r = e.dims[2], a = e.dims[1], o = e.dims[3]) : (r = e.dims[3], a = e.dims[2], o = e.dims[1]);
			let i, l, c = void 0 !== t && void 0 !== t.format ? t.format : "RGB", u = t?.norm;
			void 0 === u || void 0 === u.mean ? i = [
				255,
				255,
				255,
				255
			] : "number" == typeof u.mean ? i = [
				u.mean,
				u.mean,
				u.mean,
				u.mean
			] : (i = [
				u.mean[0],
				u.mean[1],
				u.mean[2],
				255
			], void 0 !== u.mean[3] && (i[3] = u.mean[3])), void 0 === u || void 0 === u.bias ? l = [
				0,
				0,
				0,
				0
			] : "number" == typeof u.bias ? l = [
				u.bias,
				u.bias,
				u.bias,
				u.bias
			] : (l = [
				u.bias[0],
				u.bias[1],
				u.bias[2],
				0
			], void 0 !== u.bias[3] && (l[3] = u.bias[3]));
			let d = a * r;
			if (void 0 !== t && (void 0 !== t.format && 4 === o && "RGBA" !== t.format || 3 === o && "RGB" !== t.format && "BGR" !== t.format)) throw new Error("Tensor format doesn't match input tensor dims");
			let _ = 4, h = 0, p = 1, f = 2, m = 3, g = 0, w = d, y = 2 * d, b = -1;
			"RGBA" === c ? (g = 0, w = d, y = 2 * d, b = 3 * d) : "RGB" === c ? (g = 0, w = d, y = 2 * d) : "RBG" === c && (g = 0, y = d, w = 2 * d), n = s.createImageData(r, a);
			for (let t = 0; t < a * r; h += _, p += _, f += _, m += _, t++) n.data[h] = (e.data[g++] - l[0]) * i[0], n.data[p] = (e.data[w++] - l[1]) * i[1], n.data[f] = (e.data[y++] - l[2]) * i[2], n.data[m] = -1 === b ? 255 : (e.data[b++] - l[3]) * i[3];
		}
		return n;
	};
}), K = V(() => {
	te(), _ = (e, t) => {
		if (void 0 === e) throw new Error("Image buffer must be defined");
		if (void 0 === t.height || void 0 === t.width) throw new Error("Image height and width must be defined");
		if ("NHWC" === t.tensorLayout) throw new Error("NHWC Tensor layout is not supported yet");
		let n, s, { height: r, width: a } = t, o = t.norm ?? {
			mean: 255,
			bias: 0
		};
		n = "number" == typeof o.mean ? [
			o.mean,
			o.mean,
			o.mean,
			o.mean
		] : [
			o.mean[0],
			o.mean[1],
			o.mean[2],
			o.mean[3] ?? 255
		], s = "number" == typeof o.bias ? [
			o.bias,
			o.bias,
			o.bias,
			o.bias
		] : [
			o.bias[0],
			o.bias[1],
			o.bias[2],
			o.bias[3] ?? 0
		];
		let i = void 0 !== t.format ? t.format : "RGBA", l = void 0 !== t.tensorFormat && void 0 !== t.tensorFormat ? t.tensorFormat : "RGB", c = r * a, u = "RGBA" === l ? new Float32Array(4 * c) : new Float32Array(3 * c), d = 4, _ = 0, h = 1, p = 2, f = 3, m = 0, g = c, w = 2 * c, y = -1;
		"RGB" === i && (d = 3, _ = 0, h = 1, p = 2, f = -1), "RGBA" === l ? y = 3 * c : "RBG" === l ? (m = 0, w = c, g = 2 * c) : "BGR" === l && (w = 0, g = c, m = 2 * c);
		for (let b = 0; b < c; b++, _ += d, p += d, h += d, f += d) u[m++] = (e[_] + s[0]) / n[0], u[g++] = (e[h] + s[1]) / n[1], u[w++] = (e[p] + s[2]) / n[2], -1 !== y && -1 !== f && (u[y++] = (e[f] + s[3]) / n[3]);
		return new k("float32", u, "RGBA" === l ? [
			1,
			4,
			r,
			a
		] : [
			1,
			3,
			r,
			a
		]);
	}, h = async (e, t) => {
		let n, s = typeof HTMLImageElement < "u" && e instanceof HTMLImageElement, r = typeof ImageData < "u" && e instanceof ImageData, a = typeof ImageBitmap < "u" && e instanceof ImageBitmap, o = "string" == typeof e, i = t ?? {}, l = () => {
			if (typeof document < "u") return document.createElement("canvas");
			if (typeof OffscreenCanvas < "u") return new OffscreenCanvas(1, 1);
			throw new Error("Canvas is not supported");
		}, c = (e) => typeof HTMLCanvasElement < "u" && e instanceof HTMLCanvasElement || e instanceof OffscreenCanvas ? e.getContext("2d") : null;
		if (s) {
			let s = l();
			s.width = e.width, s.height = e.height;
			let r = c(s);
			if (null == r) throw new Error("Can not access image data");
			{
				let s = e.height, a = e.width;
				if (void 0 !== t && void 0 !== t.resizedHeight && void 0 !== t.resizedWidth && (s = t.resizedHeight, a = t.resizedWidth), void 0 !== t) {
					if (i = t, void 0 !== t.tensorFormat) throw new Error("Image input config format must be RGBA for HTMLImageElement");
					i.tensorFormat = "RGBA", i.height = s, i.width = a;
				} else i.tensorFormat = "RGBA", i.height = s, i.width = a;
				r.drawImage(e, 0, 0), n = r.getImageData(0, 0, a, s).data;
			}
		} else {
			if (!r) {
				if (a) {
					if (void 0 === t) throw new Error("Please provide image config with format for Imagebitmap");
					let s = l();
					s.width = e.width, s.height = e.height;
					let r = c(s);
					if (null != r) {
						let t = e.height, s = e.width;
						return r.drawImage(e, 0, 0, s, t), n = r.getImageData(0, 0, s, t).data, i.height = t, i.width = s, _(n, i);
					}
					throw new Error("Can not access image data");
				}
				if (o) return new Promise((t, n) => {
					let s = l(), r = c(s);
					if (!e || !r) return n();
					let a = new Image();
					a.crossOrigin = "Anonymous", a.src = e, a.onload = () => {
						s.width = a.width, s.height = a.height, r.drawImage(a, 0, 0, s.width, s.height);
						let e = r.getImageData(0, 0, s.width, s.height);
						i.height = s.height, i.width = s.width, t(_(e.data, i));
					};
				});
				throw new Error("Input data provided is not supported - aborted tensor creation");
			}
			{
				let s, r;
				if (void 0 !== t && void 0 !== t.resizedWidth && void 0 !== t.resizedHeight ? (s = t.resizedHeight, r = t.resizedWidth) : (s = e.height, r = e.width), void 0 !== t && (i = t), i.format = "RGBA", i.height = s, i.width = r, void 0 !== t) {
					let t = l();
					t.width = r, t.height = s;
					let a = c(t);
					if (null == a) throw new Error("Can not access image data");
					a.putImageData(e, 0, 0), n = a.getImageData(0, 0, r, s).data;
				} else n = e.data;
			}
		}
		if (void 0 !== n) return _(n, i);
		throw new Error("Input data provided is not supported - aborted tensor creation");
	}, p = (e, t) => {
		let { width: n, height: s, download: r, dispose: a } = t;
		return new k({
			location: "texture",
			type: "float32",
			texture: e,
			dims: [
				1,
				s,
				n,
				4
			],
			download: r,
			dispose: a
		});
	}, f = (e, t) => {
		let { dataType: n, dims: s, download: r, dispose: a } = t;
		return new k({
			location: "gpu-buffer",
			type: n ?? "float32",
			gpuBuffer: e,
			dims: s,
			download: r,
			dispose: a
		});
	}, m = (e, t) => {
		let { dataType: n, dims: s, download: r, dispose: a } = t;
		return new k({
			location: "ml-tensor",
			type: n ?? "float32",
			mlTensor: e,
			dims: s,
			download: r,
			dispose: a
		});
	}, g = (e, t, n) => new k({
		location: "cpu-pinned",
		type: e,
		data: t,
		dims: n ?? [t.length]
	});
}), Z = V(() => {
	w = /* @__PURE__ */ new Map([
		["float32", Float32Array],
		["uint8", Uint8Array],
		["int8", Int8Array],
		["uint16", Uint16Array],
		["int16", Int16Array],
		["int32", Int32Array],
		["bool", Uint8Array],
		["float64", Float64Array],
		["uint32", Uint32Array],
		["int4", Uint8Array],
		["uint4", Uint8Array]
	]), y = /* @__PURE__ */ new Map([
		[Float32Array, "float32"],
		[Uint8Array, "uint8"],
		[Int8Array, "int8"],
		[Uint16Array, "uint16"],
		[Int16Array, "int16"],
		[Int32Array, "int32"],
		[Float64Array, "float64"],
		[Uint32Array, "uint32"]
	]), b = !1, x = () => {
		if (!b) {
			b = !0;
			let e = typeof BigInt64Array < "u" && BigInt64Array.from, t = typeof BigUint64Array < "u" && BigUint64Array.from, n = globalThis.Float16Array, s = typeof n < "u" && n.from;
			e && (w.set("int64", BigInt64Array), y.set(BigInt64Array, "int64")), t && (w.set("uint64", BigUint64Array), y.set(BigUint64Array, "uint64")), s ? (w.set("float16", n), y.set(n, "float16")) : w.set("float16", Uint16Array);
		}
	};
}), ee = V(() => {
	te(), v = (e) => {
		let t = 1;
		for (let n = 0; n < e.length; n++) {
			let s = e[n];
			if ("number" != typeof s || !Number.isSafeInteger(s)) throw new TypeError(`dims[${n}] must be an integer, got: ${s}`);
			if (s < 0) throw new RangeError(`dims[${n}] must be a non-negative integer, got: ${s}`);
			t *= s;
		}
		return t;
	}, M = (e, t) => {
		switch (e.location) {
			case "cpu": return new k(e.type, e.data, t);
			case "cpu-pinned": return new k({
				location: "cpu-pinned",
				data: e.data,
				type: e.type,
				dims: t
			});
			case "texture": return new k({
				location: "texture",
				texture: e.texture,
				type: e.type,
				dims: t
			});
			case "gpu-buffer": return new k({
				location: "gpu-buffer",
				gpuBuffer: e.gpuBuffer,
				type: e.type,
				dims: t
			});
			case "ml-tensor": return new k({
				location: "ml-tensor",
				mlTensor: e.mlTensor,
				type: e.type,
				dims: t
			});
			default: throw new Error(`tensorReshape: tensor location ${e.location} is not supported`);
		}
	};
}), te = V(() => {
	Y(), K(), Z(), ee(), k = class {
		constructor(e, t, n) {
			let s, r;
			if (x(), "object" == typeof e && "location" in e) switch (this.dataLocation = e.location, s = e.type, r = e.dims, e.location) {
				case "cpu-pinned": {
					let t = w.get(s);
					if (!t) throw new TypeError(`unsupported type "${s}" to create tensor from pinned buffer`);
					if (!(e.data instanceof t)) throw new TypeError(`buffer should be of type ${t.name}`);
					this.cpuData = e.data;
					break;
				}
				case "texture":
					if ("float32" !== s) throw new TypeError(`unsupported type "${s}" to create tensor from texture`);
					this.gpuTextureData = e.texture, this.downloader = e.download, this.disposer = e.dispose;
					break;
				case "gpu-buffer":
					if ("float32" !== s && "float16" !== s && "int32" !== s && "int64" !== s && "uint32" !== s && "uint8" !== s && "bool" !== s && "uint4" !== s && "int4" !== s) throw new TypeError(`unsupported type "${s}" to create tensor from gpu buffer`);
					this.gpuBufferData = e.gpuBuffer, this.downloader = e.download, this.disposer = e.dispose;
					break;
				case "ml-tensor":
					if ("float32" !== s && "float16" !== s && "int32" !== s && "int64" !== s && "uint32" !== s && "uint64" !== s && "int8" !== s && "uint8" !== s && "bool" !== s && "uint4" !== s && "int4" !== s) throw new TypeError(`unsupported type "${s}" to create tensor from MLTensor`);
					this.mlTensorData = e.mlTensor, this.downloader = e.download, this.disposer = e.dispose;
					break;
				default: throw new Error(`Tensor constructor: unsupported location '${this.dataLocation}'`);
			}
			else {
				let a, o;
				if ("string" == typeof e) if (s = e, o = n, "string" === e) {
					if (!Array.isArray(t)) throw new TypeError("A string tensor's data must be a string array.");
					a = t;
				} else {
					let n = w.get(e);
					if (void 0 === n) throw new TypeError(`Unsupported tensor type: ${e}.`);
					if (Array.isArray(t)) {
						if ("float16" === e && n === Uint16Array || "uint4" === e || "int4" === e) throw new TypeError(`Creating a ${e} tensor from number array is not supported. Please use ${n.name} as data.`);
						a = "uint64" === e || "int64" === e ? n.from(t, BigInt) : n.from(t);
					} else if (t instanceof n) a = t;
					else if (t instanceof Uint8ClampedArray) {
						if ("uint8" !== e) throw new TypeError("A Uint8ClampedArray tensor's data must be type of uint8");
						a = Uint8Array.from(t);
					} else {
						if (!("float16" === e && t instanceof Uint16Array && n !== Uint16Array)) throw new TypeError(`A ${s} tensor's data must be type of ${n}`);
						a = new globalThis.Float16Array(t.buffer, t.byteOffset, t.length);
					}
				}
				else if (o = t, Array.isArray(e)) {
					if (0 === e.length) throw new TypeError("Tensor type cannot be inferred from an empty array.");
					let t = typeof e[0];
					if ("string" === t) s = "string", a = e;
					else {
						if ("boolean" !== t) throw new TypeError(`Invalid element type of data array: ${t}.`);
						s = "bool", a = Uint8Array.from(e);
					}
				} else if (e instanceof Uint8ClampedArray) s = "uint8", a = Uint8Array.from(e);
				else {
					let t = y.get(e.constructor);
					if (void 0 === t) throw new TypeError(`Unsupported type for tensor data: ${e.constructor}.`);
					s = t, a = e;
				}
				if (void 0 === o) o = [a.length];
				else if (!Array.isArray(o)) throw new TypeError("A tensor's dims must be a number array");
				r = o, this.cpuData = a, this.dataLocation = "cpu";
			}
			let a = v(r);
			if (this.cpuData && a !== this.cpuData.length && ("uint4" !== s && "int4" !== s || Math.ceil(a / 2) !== this.cpuData.length)) throw new Error(`Tensor's size(${a}) does not match data length(${this.cpuData.length}).`);
			this.type = s, this.dims = r, this.size = a;
		}
		static async fromImage(e, t) {
			return h(e, t);
		}
		static fromTexture(e, t) {
			return p(e, t);
		}
		static fromGpuBuffer(e, t) {
			return f(e, t);
		}
		static fromMLTensor(e, t) {
			return m(e, t);
		}
		static fromPinnedBuffer(e, t, n) {
			return g(e, t, n);
		}
		toDataURL(e) {
			return u(this, e);
		}
		toImageData(e) {
			return d(this, e);
		}
		get data() {
			if (this.ensureValid(), !this.cpuData) throw new Error("The data is not on CPU. Use `getData()` to download GPU data to CPU, or use `texture` or `gpuBuffer` property to access the GPU data directly.");
			return this.cpuData;
		}
		get location() {
			return this.dataLocation;
		}
		get texture() {
			if (this.ensureValid(), !this.gpuTextureData) throw new Error("The data is not stored as a WebGL texture.");
			return this.gpuTextureData;
		}
		get gpuBuffer() {
			if (this.ensureValid(), !this.gpuBufferData) throw new Error("The data is not stored as a WebGPU buffer.");
			return this.gpuBufferData;
		}
		get mlTensor() {
			if (this.ensureValid(), !this.mlTensorData) throw new Error("The data is not stored as a WebNN MLTensor.");
			return this.mlTensorData;
		}
		async getData(e) {
			switch (this.ensureValid(), this.dataLocation) {
				case "cpu":
				case "cpu-pinned": return this.data;
				case "texture":
				case "gpu-buffer":
				case "ml-tensor":
					if (!this.downloader) throw new Error("The current tensor is not created with a specified data downloader.");
					if (this.isDownloading) throw new Error("The current tensor is being downloaded.");
					try {
						this.isDownloading = !0;
						let t = await this.downloader();
						return this.downloader = void 0, this.dataLocation = "cpu", this.cpuData = t, e && this.disposer && (this.disposer(), this.disposer = void 0), t;
					} finally {
						this.isDownloading = !1;
					}
				default: throw new Error(`cannot get data from location: ${this.dataLocation}`);
			}
		}
		dispose() {
			if (this.isDownloading) throw new Error("The current tensor is being downloaded.");
			this.disposer && (this.disposer(), this.disposer = void 0), this.cpuData = void 0, this.gpuTextureData = void 0, this.gpuBufferData = void 0, this.mlTensorData = void 0, this.downloader = void 0, this.isDownloading = void 0, this.dataLocation = "none";
		}
		ensureValid() {
			if ("none" === this.dataLocation) throw new Error("The tensor is disposed.");
		}
		reshape(e) {
			if (this.ensureValid(), this.downloader || this.disposer) throw new Error("Cannot reshape a tensor that owns GPU resource.");
			return M(this, e);
		}
	};
}), ne = V(() => {
	te(), E = k;
}), se = V(() => {
	X(), A = (e, t) => {
		(typeof l.trace > "u" ? !l.wasm.trace : !l.trace) || console.timeStamp(`${e}::ORT::${t}`);
	}, C = (e, t) => {
		let n = (/* @__PURE__ */ new Error()).stack?.split(/\r\n|\r|\n/g) || [], s = !1;
		for (let r = 0; r < n.length; r++) {
			if (s && !n[r].includes("TRACE_FUNC")) {
				let s = `FUNC_${e}::${n[r].trim().split(" ")[1]}`;
				t && (s += `::${t}`), A("CPU", s);
				return;
			}
			n[r].includes("TRACE_FUNC") && (s = !0);
		}
	}, T = (e) => {
		(typeof l.trace > "u" ? !l.wasm.trace : !l.trace) || C("BEGIN", e);
	}, S = (e) => {
		(typeof l.trace > "u" ? !l.wasm.trace : !l.trace) || C("END", e);
	}, F = (e) => {
		(typeof l.trace > "u" ? !l.wasm.trace : !l.trace) || console.time(`ORT::${e}`);
	}, P = (e) => {
		(typeof l.trace > "u" ? !l.wasm.trace : !l.trace) || console.timeEnd(`ORT::${e}`);
	};
}), re = V(() => {
	W(), ne(), se(), I = class e {
		constructor(e) {
			this.handler = e;
		}
		async run(e, t, n) {
			T(), F("InferenceSession.run");
			let s = {}, r = {};
			if ("object" != typeof e || null === e || e instanceof E || Array.isArray(e)) throw new TypeError("'feeds' must be an object that use input names as keys and OnnxValue as corresponding values.");
			let a = !0;
			if ("object" == typeof t) {
				if (null === t) throw new TypeError("Unexpected argument[1]: cannot be null.");
				if (t instanceof E) throw new TypeError("'fetches' cannot be a Tensor");
				if (Array.isArray(t)) {
					if (0 === t.length) throw new TypeError("'fetches' cannot be an empty array.");
					a = !1;
					for (let e of t) {
						if ("string" != typeof e) throw new TypeError("'fetches' must be a string array or an object.");
						if (-1 === this.outputNames.indexOf(e)) throw new RangeError(`'fetches' contains invalid output name: ${e}.`);
						s[e] = null;
					}
					if ("object" == typeof n && null !== n) r = n;
					else if (typeof n < "u") throw new TypeError("'options' must be an object.");
				} else {
					let e = !1, o = Object.getOwnPropertyNames(t);
					for (let n of this.outputNames) if (-1 !== o.indexOf(n)) {
						let r = t[n];
						(null === r || r instanceof E) && (e = !0, a = !1, s[n] = r);
					}
					if (e) {
						if ("object" == typeof n && null !== n) r = n;
						else if (typeof n < "u") throw new TypeError("'options' must be an object.");
					} else r = t;
				}
			} else if (typeof t < "u") throw new TypeError("Unexpected argument[1]: must be 'fetches' or 'options'.");
			for (let l of this.inputNames) if (typeof e[l] > "u") throw new Error(`input '${l}' is missing in 'feeds'.`);
			if (a) for (let l of this.outputNames) s[l] = null;
			let o = await this.handler.run(e, s, r), i = {};
			for (let l in o) if (Object.hasOwnProperty.call(o, l)) {
				let e = o[l];
				i[l] = e instanceof E ? e : new E(e.type, e.data, e.dims);
			}
			return P("InferenceSession.run"), S(), i;
		}
		async release() {
			return this.handler.dispose();
		}
		static async create(t, n, s, r) {
			T(), F("InferenceSession.create");
			let o, i = {};
			if ("string" == typeof t) {
				if (o = t, "object" == typeof n && null !== n) i = n;
				else if (typeof n < "u") throw new TypeError("'options' must be an object.");
			} else if (t instanceof Uint8Array) {
				if (o = t, "object" == typeof n && null !== n) i = n;
				else if (typeof n < "u") throw new TypeError("'options' must be an object.");
			} else {
				if (!(t instanceof ArrayBuffer || typeof SharedArrayBuffer < "u" && t instanceof SharedArrayBuffer)) throw new TypeError("Unexpected argument[0]: must be 'path' or 'buffer'.");
				{
					let e = t, a = 0, l = t.byteLength;
					if ("object" == typeof n && null !== n) i = n;
					else if ("number" == typeof n) {
						if (a = n, !Number.isSafeInteger(a)) throw new RangeError("'byteOffset' must be an integer.");
						if (a < 0 || a >= e.byteLength) throw new RangeError(`'byteOffset' is out of range [0, ${e.byteLength}).`);
						if (l = t.byteLength - a, "number" == typeof s) {
							if (l = s, !Number.isSafeInteger(l)) throw new RangeError("'byteLength' must be an integer.");
							if (l <= 0 || a + l > e.byteLength) throw new RangeError(`'byteLength' is out of range (0, ${e.byteLength - a}].`);
							if ("object" == typeof r && null !== r) i = r;
							else if (typeof r < "u") throw new TypeError("'options' must be an object.");
						} else if (typeof s < "u") throw new TypeError("'byteLength' must be a number.");
					} else if (typeof n < "u") throw new TypeError("'options' must be an object.");
					o = new Uint8Array(e, a, l);
				}
			}
			let [l, c] = await a(i), u = await l.createInferenceSessionHandler(o, c);
			return P("InferenceSession.create"), S(), new e(u);
		}
		startProfiling() {
			this.handler.startProfiling();
		}
		endProfiling() {
			this.handler.endProfiling();
		}
		get inputNames() {
			return this.handler.inputNames;
		}
		get outputNames() {
			return this.handler.outputNames;
		}
		get inputMetadata() {
			return this.handler.inputMetadata;
		}
		get outputMetadata() {
			return this.handler.outputMetadata;
		}
	};
}), ae = V(() => {
	re(), O = I;
}), oe = V(() => {}), ie = V(() => {}), le = V(() => {}), ce = V(() => {}), ue = {};
q(ue, {
	InferenceSession: () => O,
	TRACE: () => A,
	TRACE_EVENT_BEGIN: () => F,
	TRACE_EVENT_END: () => P,
	TRACE_FUNC_BEGIN: () => T,
	TRACE_FUNC_END: () => S,
	Tensor: () => E,
	env: () => c,
	registerBackend: () => s
});
var de, _e, he, pe = V(() => {
	H(), J(), ae(), ne(), oe(), ie(), se(), le(), ce();
}), fe = V(() => {}), me = {};
q(me, { default: () => he });
var ge, we, ye = V(() => {
	Tn(), Ot(), It(), de = "ort-wasm-proxy-worker", (_e = globalThis.self?.name === de) && (self.onmessage = (e) => {
		let { type: t, in: n } = e.data;
		try {
			switch (t) {
				case "init-wasm":
					Ue(n.wasm).then(() => {
						qt(n).then(() => {
							postMessage({ type: t });
						}, (e) => {
							postMessage({
								type: t,
								err: e
							});
						});
					}, (e) => {
						postMessage({
							type: t,
							err: e
						});
					});
					break;
				case "init-ep": {
					let { epName: e, env: s } = n;
					jt(s, e).then(() => {
						postMessage({ type: t });
					}, (e) => {
						postMessage({
							type: t,
							err: e
						});
					});
					break;
				}
				case "copy-from": {
					let { buffer: e } = n, s = Xt(e);
					postMessage({
						type: t,
						out: s
					});
					break;
				}
				case "create": {
					let { model: e, options: s } = n;
					Jt(e, s).then((e) => {
						postMessage({
							type: t,
							out: e
						});
					}, (e) => {
						postMessage({
							type: t,
							err: e
						});
					});
					break;
				}
				case "release":
					Yt(n), postMessage({ type: t });
					break;
				case "run": {
					let { sessionId: e, inputIndices: s, inputs: r, outputIndices: a, options: o } = n;
					Zt(e, s, r, a, new Array(a.length).fill(null), o).then((e) => {
						e.some((e) => "cpu" !== e[3]) ? postMessage({
							type: t,
							err: "Proxy does not support non-cpu tensor location."
						}) : postMessage({
							type: t,
							out: e
						}, tn([...r, ...e]));
					}, (e) => {
						postMessage({
							type: t,
							err: e
						});
					});
					break;
				}
				case "end-profiling": en(n), postMessage({ type: t });
			}
		} catch (s) {
			postMessage({
				type: t,
				err: s
			});
		}
	}), he = _e ? null : (e) => new Worker(e ?? ke, {
		type: "module",
		name: de
	});
}), be = {};
async function xe(e = {}) {
	var t = e, n = !!globalThis.window, s = !!globalThis.WorkerGlobalScope, r = s && self.name?.startsWith("em-pthread");
	t.mountExternalData = (e, n) => {
		e.startsWith("./") && (e = e.substring(2)), (t.ed || (t.ed = /* @__PURE__ */ new Map())).set(e, n);
	}, t.unmountExternalData = () => {
		delete t.ed, delete t.Te, delete t.Se, delete t.Ue;
	}, globalThis.SharedArrayBuffer ?? new WebAssembly.Memory({
		initial: 0,
		maximum: 0,
		shared: !0
	}).buffer.constructor;
	let a = () => {
		let e = (e) => (...t) => {
			let n = Dt;
			return t = e(...t), Dt != n ? new Promise((e, t) => {
				Wt = {
					resolve: e,
					reject: t
				};
			}) : t;
		};
		(() => {
			for (let n of [
				"_OrtAppendExecutionProvider",
				"_OrtCreateSession",
				"_OrtRun",
				"_OrtRunWithBinding",
				"_OrtBindInput"
			]) t[n] = e(t[n]);
		})(), typeof jsepRunAsync < "u" && (t._OrtRun = jsepRunAsync(t._OrtRun), t._OrtRunWithBinding = jsepRunAsync(t._OrtRunWithBinding)), a = void 0;
	};
	t.asyncInit = () => {
		a?.();
	};
	var o, i, l = (e, t) => {
		throw t;
	}, c = import.meta.url, u = "";
	if (n || s) {
		try {
			u = new URL(".", c).href;
		} catch {}
		s && (i = (e) => {
			var t = new XMLHttpRequest();
			return t.open("GET", e, !1), t.responseType = "arraybuffer", t.send(null), new Uint8Array(t.response);
		}), o = async (e) => {
			if (v(e)) return new Promise((t, n) => {
				var s = new XMLHttpRequest();
				s.open("GET", e, !0), s.responseType = "arraybuffer", s.onload = () => {
					200 == s.status || 0 == s.status && s.response ? t(s.response) : n(s.status);
				}, s.onerror = n, s.send(null);
			});
			var t = await fetch(e, { credentials: "same-origin" });
			if (t.ok) return t.arrayBuffer();
			throw Error(t.status + " : " + t.url);
		};
	}
	var d, _, h, p, f, m, g = console.log.bind(console), w = console.error.bind(console), y = g, b = w, x = !1, v = (e) => e.startsWith("file://");
	function M() {
		ie.buffer != E.buffer && $();
	}
	if (r) {
		let e = function(n) {
			try {
				var s = n.data, r = s.$c;
				if ("load" === r) {
					let n = [];
					self.onmessage = (e) => n.push(e), m = () => {
						postMessage({ $c: "loaded" });
						for (let t of n) e(t);
						self.onmessage = e;
					};
					for (let e of s.ue) t[e] && !t[e].proxy || (t[e] = (...t) => {
						postMessage({
							$c: "callHandler",
							te: e,
							args: t
						});
					}, "print" == e && (y = t[e]), "printErr" == e && (b = t[e]));
					ie = s.Me, $(), _ = s.Ne, G(), jo();
				} else if ("run" === r) {
					a = s.Xc, o = (M(), F)[a + 52 >>> 2 >>> 0], a = (M(), F)[a + 56 >>> 2 >>> 0], ra(o, o - a), aa(o), Qr(s.Xc, 0, 0, 1, 0, 0), re(), Tt(s.Xc), k || (kr(), k = !0);
					try {
						le(s.ze, s.kd);
					} catch (a) {
						if ("unwind" != a) throw a;
					}
				} else "setimmediate" !== s.target && ("checkMailbox" === r ? k && St() : r && (b(`worker: received unknown command ${r}`), b(s)));
			} catch (a) {
				throw Xr(), a;
			}
			var a, o;
		};
		var k = !1;
		self.onunhandledrejection = (e) => {
			throw e.reason || e;
		}, self.onmessage = e;
	}
	var E, A, C, T, S, F, P, I, O, L, z, N = !1;
	function $() {
		var e = ie.buffer;
		t.HEAP8 = E = new Int8Array(e), C = new Int16Array(e), t.HEAPU8 = A = new Uint8Array(e), T = new Uint16Array(e), t.HEAP32 = S = new Int32Array(e), t.HEAPU32 = F = new Uint32Array(e), P = new Float32Array(e), I = new Float64Array(e), O = new BigInt64Array(e), L = new BigUint64Array(e);
	}
	function B() {
		N = !0, r ? m() : to.hc();
	}
	function D(e) {
		throw b(e = "Aborted(" + e + ")"), x = !0, e = new WebAssembly.RuntimeError(e + ". Build with -sASSERTIONS for more info."), f?.(e), e;
	}
	function R() {
		return { a: {
			qa: ro,
			f: _e,
			K: pe,
			k: ye,
			p: be,
			l: xe,
			fa: ve,
			b: Me,
			da: ke,
			gc: Ae,
			q: Ce,
			ea: Ie,
			Ua: Oe,
			cc: Le,
			ec: ze,
			Va: Ne,
			Sa: $e,
			La: Be,
			Ra: De,
			oa: Re,
			dc: Ge,
			ac: Ue,
			Ta: Ve,
			bc: qe,
			_a: je,
			Ba: Ze,
			Xb: et,
			Vb: lt,
			Aa: ut,
			O: dt,
			J: _t,
			Wb: ft,
			ka: Mt,
			Yb: kt,
			Oa: Et,
			_b: Ft,
			Ea: It,
			Tb: Ot,
			Ca: Lt,
			Na: Tt,
			Xa: zt,
			U: Xt,
			n: nn,
			c: st,
			qb: sn,
			w: rn,
			N: an,
			A: on,
			j: ln,
			o: cn,
			rb: un,
			H: dn,
			T: _n,
			g: hn,
			u: pn,
			m: fn,
			i: mn,
			Ia: gn,
			Ja: xn,
			Ka: vn,
			Ga: Mn,
			Ha: kn,
			Ub: Cn,
			ab: Tn,
			Za: Pn,
			Z: Ln,
			pb: zn,
			Da: Nn,
			Ya: Sn,
			X: $n,
			Wa: Bn,
			$b: Dn,
			G: An,
			db: Rn,
			_: Gn,
			pa: Hn,
			Zb: Qn,
			cb: Wn,
			bb: Xn,
			lb: ks,
			z: Es,
			sa: As,
			ra: Cs,
			nb: Ts,
			Y: Ss,
			v: Fs,
			kb: Ps,
			jb: Is,
			ib: Os,
			mb: Ls,
			gb: zs,
			fb: Ns,
			eb: $s,
			Pa: Gs,
			Qa: Us,
			fc: K,
			W: Vs,
			Fa: qs,
			ma: js,
			Ma: Ws,
			la: Qs,
			Fb: Vo,
			va: $o,
			Gb: Uo,
			wa: No,
			E: Mo,
			e: lo,
			r: oo,
			x: ao,
			C: yo,
			Ib: Oo,
			ca: Io,
			D: _o,
			xa: Lo,
			aa: Bo,
			ha: Po,
			Jb: Fo,
			Kb: So,
			za: Eo,
			Lb: Co,
			ya: To,
			Mb: Ao,
			ua: Go,
			ba: zo,
			d: io,
			B: uo,
			s: co,
			Eb: qo,
			t: po,
			y: xo,
			F: ho,
			I: fo,
			L: vo,
			Nb: ko,
			R: Do,
			ia: wo,
			$: Ro,
			Pb: go,
			Rb: mo,
			Ob: bo,
			h: Xs,
			a: ie,
			$a: J,
			Hb: Js,
			V: Ys,
			M: Ks,
			na: Zs,
			Db: er,
			ja: tr,
			S: nr,
			Ab: sr,
			Bb: rr,
			vb: ar,
			wb: or,
			P: ir,
			xb: lr,
			yb: cr,
			ta: ur,
			Sb: dr,
			ob: _r,
			Q: hr,
			hb: pr,
			Cb: fr,
			sb: mr,
			tb: wr,
			ub: yr,
			ga: br,
			zb: xr,
			Qb: vr
		} };
	}
	async function G() {
		function e(e, n) {
			var s, r, a, o, i = to = e.exports;
			e = {};
			for (let [t, l] of Object.entries(i)) "function" == typeof l ? (i = $t(l), e[t] = i) : e[t] = l;
			return r = to = e, a = (e) => (t) => e(t) >>> 0, o = (e) => () => e() >>> 0, (r = Object.assign({}, r)).ic = a(r.ic), r.Nc = o(r.Nc), r.Pc = a(r.Pc), r.Bd = (s = r.Bd, (e, t) => s(e, t) >>> 0), r.Gd = a(r.Gd), r.Hd = o(r.Hd), r.Ld = a(r.Ld), to = r, te.push(to.sd), Mr = (e = to).ic, kr = e.jc, t._OrtInit = e.kc, t._OrtGetLastError = e.lc, t._OrtCreateSessionOptions = e.mc, t._OrtAppendExecutionProvider = e.nc, t._OrtAddFreeDimensionOverride = e.oc, t._OrtAddSessionConfigEntry = e.pc, t._OrtReleaseSessionOptions = e.qc, t._OrtCreateSession = e.rc, t._OrtReleaseSession = e.sc, t._OrtGetInputOutputCount = e.tc, t._OrtGetInputOutputMetadata = e.uc, t._OrtFree = e.vc, t._OrtCreateTensor = e.wc, t._OrtGetTensorData = e.xc, t._OrtReleaseTensor = e.yc, t._OrtCreateRunOptions = e.zc, t._OrtAddRunConfigEntry = e.Ac, t._OrtReleaseRunOptions = e.Bc, t._OrtCreateBinding = e.Cc, t._OrtBindInput = e.Dc, t._OrtBindOutput = e.Ec, t._OrtClearBoundOutputs = e.Fc, t._OrtReleaseBinding = e.Gc, t._OrtRunWithBinding = e.Hc, t._OrtRun = e.Ic, t._OrtEndProfiling = e.Jc, Er = t._OrtCreateWebGpuInstance = e.Kc, t._wgpuCreateInstance = e.Lc, Ar = t._OrtGetWebGpuDevice = e.Mc, Cr = e.Nc, Tr = t._free = e.Oc, Sr = t._malloc = e.Pc, Fr = t._wgpuBufferRelease = e.Qc, Pr = e.Rc, Ir = e.Sc, Or = e.Tc, Lr = e.Uc, zr = e.Vc, Nr = e.Yc, $r = e.Zc, Br = e.hd, Dr = e.id, Rr = e.jd, Gr = e.ld, Ur = e.md, Vr = e.nd, qr = e.od, jr = e.pd, Wr = e.qd, Hr = e.rd, Qr = e.ud, Xr = e.vd, Jr = e.wd, Yr = e.xd, Kr = e.yd, Zr = e.zd, ea = e.Ad, ta = e.Bd, na = e.Cd, sa = e.Dd, ra = e.Ed, aa = e.Fd, oa = e.Gd, ia = e.Hd, la = e.Id, ca = e.Jd, ua = e.Kd, da = e.Ld, _a = e.Md, ha = e.Nd, pa = e.Od, fa = e.Pd, ma = e.Qd, ga = e.Rd, wa = e.Sd, ya = e.Td, ba = e.Ud, xa = e.Vd, va = e.Wd, Ma = e.Xd, ka = e.Yd, Ea = e.Zd, Aa = e._d, Ca = e.$d, Ta = e.ae, Sa = e.be, Fa = e.ce, Pa = e.de, Ia = e.fe, Oa = e.ge, La = e.he, za = e.ie, Na = e.je, $a = e.ke, Ba = e.le, Da = e.me, Ra = e.Ae, Ga = e.Be, Ua = e.Ce, Va = e.De, qa = e.Ee, ja = e.Fe, Wa = e.Ge, Ha = e.He, Qa = e.Ie, Xa = e.Je, Ja = e.Ke, Ya = e.nf, Ka = e.of, Za = e.pf, eo = e.qf, _ = n, to;
		}
		var n, s = R();
		return t.instantiateWasm ? new Promise((n) => {
			t.instantiateWasm(s, (t, s) => {
				n(e(t, s));
			});
		}) : r ? e(new WebAssembly.Instance(_, R()), _) : (z ??= t.locateFile ? t.locateFile ? t.locateFile("ort-wasm-simd-threaded.asyncify.wasm", u) : u + "ort-wasm-simd-threaded.asyncify.wasm" : new URL(new URL("ort-wasm-simd-threaded.asyncify-CxOG5pUO.wasm", import.meta.url).href, "" + import.meta.url).href, e((n = await async function(e) {
			var t = z;
			if (!d && !v(t)) try {
				var n = fetch(t, { credentials: "same-origin" });
				return await WebAssembly.instantiateStreaming(n, e);
			} catch (s) {
				b(`wasm streaming compile failed: ${s}`), b("falling back to ArrayBuffer instantiation");
			}
			return async function(e, t) {
				try {
					var n = await async function(e) {
						if (!d) try {
							var t = await o(e);
							return new Uint8Array(t);
						} catch {}
						if (e == z && d) e = new Uint8Array(d);
						else {
							if (!i) throw "both async and sync fetching of the wasm failed";
							e = i(e);
						}
						return e;
					}(e);
					return await WebAssembly.instantiate(n, t);
				} catch (s) {
					b(`failed to asynchronously prepare wasm: ${s}`), D(s);
				}
			}(t, e);
		}(s)).instance, n.module));
	}
	class U {
		name = "ExitStatus";
		constructor(e) {
			this.message = `Program terminated with exit(${e})`, this.status = e;
		}
	}
	var V = (e) => {
		e.terminate(), e.onmessage = () => {};
	}, q = [], j = 0, W = null, H = (e) => {
		0 == Z.length && (oe(), ae(Z[0]));
		var t = Z.pop();
		if (!t) return 6;
		ee.push(t), ne[e.Xc] = t, t.Xc = e.Xc;
		var n = {
			$c: "run",
			ze: e.ye,
			kd: e.kd,
			Xc: e.Xc
		};
		return t.postMessage(n, e.oe), 0;
	}, Q = 0, X = (e, t, ...n) => {
		var s, r = 16 * n.length, a = ia(), o = oa(r), i = o >>> 3;
		for (s of n) "bigint" == typeof s ? ((M(), O)[i++ >>> 0] = 1n, (M(), O)[i++ >>> 0] = s) : ((M(), O)[i++ >>> 0] = 0n, (M(), I)[i++ >>> 0] = s);
		return e = Jr(e, 0, r, o, t), aa(a), e;
	};
	function J(e) {
		if (r) return X(0, 1, e);
		if (h = e, !(0 < Q)) {
			for (var t of ee) V(t);
			for (t of Z) V(t);
			Z = [], ee = [], ne = {}, x = !0;
		}
		l(0, new U(e));
	}
	function Y(e) {
		if (r) return X(1, 0, e);
		K(e);
	}
	var K = (e) => {
		if (h = e, r) throw Y(e), "unwind";
		J(e);
	}, Z = [], ee = [], te = [], ne = {}, se = (e) => {
		var t = e.Xc;
		delete ne[t], Z.push(e), ee.splice(ee.indexOf(e), 1), e.Xc = 0, Yr(t);
	};
	function re() {
		te.forEach((e) => e());
	}
	var ae = (e) => new Promise((n) => {
		e.onmessage = (s) => {
			var r = s.data;
			if (s = r.$c, r.gd && r.gd != Cr()) {
				var a = ne[r.gd];
				a ? a.postMessage(r, r.oe) : b(`Internal error! Worker sent a message "${s}" to target pthread ${r.gd}, but that thread no longer exists!`);
			} else "checkMailbox" === s ? St() : "spawnThread" === s ? H(r) : "cleanupThread" === s ? At(() => {
				se(ne[r.Le]);
			}) : "loaded" === s ? (e.loaded = !0, n(e)) : "setimmediate" === r.target ? e.postMessage(r) : "uncaughtException" === s ? e.onerror(r.error) : "callHandler" === s ? t[r.te](...r.args) : s && b(`worker sent an unknown command ${s}`);
		}, e.onerror = (e) => {
			throw b(`worker sent an error! ${e.filename}:${e.lineno}: ${e.message}`), e;
		};
		var s, r = [];
		for (s of []) t.propertyIsEnumerable(s) && r.push(s);
		e.postMessage({
			$c: "load",
			ue: r,
			Me: ie,
			Ne: _
		});
	});
	function oe() {
		var e = new Worker((() => {
			let e = URL;
			return import.meta.url > "file:" && import.meta.url < "file;" ? new e("ort.webgpu.bundle.min.mjs", import.meta.url) : new URL(import.meta.url);
		})(), {
			type: "module",
			workerData: "em-pthread",
			name: "em-pthread"
		});
		Z.push(e);
	}
	var ie, le = (e, t) => {
		Q = 0, e = ha(e, t), 0 < Q ? h = e : Kr(e);
	}, ce = [], ue = 0, de = (e) => -9007199254740992 > e || 9007199254740992 < e ? NaN : Number(e);
	function _e(e) {
		var t = new ge(e >>>= 0);
		return 0 == (M(), E)[t.ad + 12 >>> 0] && (fe(t, !0), ue--), me(t, !1), ce.push(t), da(e);
	}
	var he = 0, pe = () => {
		na(0, 0);
		var e = ce.pop();
		la(e.td), he = 0;
	};
	function fe(e, t) {
		t = t ? 1 : 0, (M(), E)[e.ad + 12 >>> 0] = t;
	}
	function me(e, t) {
		t = t ? 1 : 0, (M(), E)[e.ad + 13 >>> 0] = t;
	}
	class ge {
		constructor(e) {
			this.td = e, this.ad = e - 24;
		}
	}
	var we = (e) => {
		var t = he;
		if (!t) return sa(0), 0;
		var n = new ge(t);
		(M(), F)[n.ad + 16 >>> 2 >>> 0] = t;
		var s = (M(), F)[n.ad + 4 >>> 2 >>> 0];
		if (!s) return sa(0), t;
		for (var r of e) {
			if (0 === r || r === s) break;
			if (ua(r, s, n.ad + 16)) return sa(r), t;
		}
		return sa(s), t;
	};
	function ye() {
		return we([]);
	}
	function be(e) {
		return we([e >>> 0]);
	}
	function xe(e, t, n, s) {
		return we([
			e >>> 0,
			t >>> 0,
			n >>> 0,
			s >>> 0
		]);
	}
	var ve = () => {
		var e = ce.pop();
		e || D("no exception to throw");
		var t = e.td;
		throw 0 == (M(), E)[e.ad + 13 >>> 0] && (ce.push(e), me(e, !0), fe(e, !1), ue++), ca(t), he = t;
	};
	function Me(e, t, n) {
		var s = new ge(e >>>= 0);
		throw t >>>= 0, n >>>= 0, (M(), F)[s.ad + 16 >>> 2 >>> 0] = 0, (M(), F)[s.ad + 4 >>> 2 >>> 0] = t, (M(), F)[s.ad + 8 >>> 2 >>> 0] = n, ca(e), ue++, he = e;
	}
	var ke = () => ue;
	function Ee(e, t, n, s) {
		return r ? X(2, 1, e, t, n, s) : Ae(e, t, n, s);
	}
	function Ae(e, t, n, s) {
		if (e >>>= 0, t >>>= 0, n >>>= 0, s >>>= 0, !globalThis.SharedArrayBuffer) return 6;
		var a = [];
		return r && 0 === a.length ? Ee(e, t, n, s) : (e = {
			ye: n,
			Xc: e,
			kd: s,
			oe: a
		}, r ? (e.$c = "spawnThread", postMessage(e, a), 0) : H(e));
	}
	function Ce(e) {
		throw he ||= e >>> 0, he;
	}
	var Te = globalThis.TextDecoder && new TextDecoder(), Se = (e, t, n, s) => {
		if (n = t + n, s) return n;
		for (; e[t] && !(t >= n);) ++t;
		return t;
	}, Fe = (e, t = 0, n, s) => {
		if (16 < (n = Se(e, t >>>= 0, n, s)) - t && e.buffer && Te) return Te.decode(e.buffer instanceof ArrayBuffer ? e.subarray(t, n) : e.slice(t, n));
		for (s = ""; t < n;) {
			var r = e[t++];
			if (128 & r) {
				var a = 63 & e[t++];
				if (192 == (224 & r)) s += String.fromCharCode((31 & r) << 6 | a);
				else {
					var o = 63 & e[t++];
					65536 > (r = 224 == (240 & r) ? (15 & r) << 12 | a << 6 | o : (7 & r) << 18 | a << 12 | o << 6 | 63 & e[t++]) ? s += String.fromCharCode(r) : (r -= 65536, s += String.fromCharCode(55296 | r >> 10, 56320 | 1023 & r));
				}
			} else s += String.fromCharCode(r);
		}
		return s;
	}, Pe = (e, t, n) => (e >>>= 0) ? Fe((M(), A), e, t, n) : "";
	function Ie(e, t, n) {
		return r ? X(3, 1, e, t, n) : 0;
	}
	function Oe(e, t) {
		if (r) return X(4, 1, e, t);
	}
	function Le(e, t) {
		if (r) return X(5, 1, e, t);
	}
	function ze(e, t, n) {
		if (r) return X(6, 1, e, t, n);
	}
	function Ne(e, t, n) {
		return r ? X(7, 1, e, t, n) : 0;
	}
	function $e(e, t) {
		if (r) return X(8, 1, e, t);
	}
	function Be(e, t, n) {
		if (r) return X(9, 1, e, t, n);
	}
	function De(e, t, n, s) {
		if (r) return X(10, 1, e, t, n, s);
	}
	function Re(e, t, n, s) {
		if (r) return X(11, 1, e, t, n, s);
	}
	function Ge(e, t, n, s) {
		if (r) return X(12, 1, e, t, n, s);
	}
	function Ue(e) {
		if (r) return X(13, 1, e);
	}
	function Ve(e, t) {
		if (r) return X(14, 1, e, t);
	}
	function qe(e, t, n) {
		if (r) return X(15, 1, e, t, n);
	}
	var je = () => D(""), We = (e) => {
		e >>>= 0;
		for (var t = "";;) {
			var n = (M(), A)[e++ >>> 0];
			if (!n) return t;
			t += String.fromCharCode(n);
		}
	}, He = {}, Qe = {}, Xe = {}, Je = class extends Error {
		constructor(e) {
			super(e), this.name = "BindingError";
		}
	};
	function Ye(e, t, n = {}) {
		return function(e, t, n = {}) {
			var s = t.name;
			if (!e) throw new Je(`type "${s}" must have a positive integer typeid pointer`);
			if (Qe.hasOwnProperty(e)) {
				if (n.ve) return;
				throw new Je(`Cannot register type '${s}' twice`);
			}
			Qe[e] = t, delete Xe[e], He.hasOwnProperty(e) && (t = He[e], delete He[e], t.forEach((e) => e()));
		}(e, t, n);
	}
	var Ke = (e, t, n) => {
		switch (t) {
			case 1: return n ? (e) => (M(), E)[e >>> 0] : (e) => (M(), A)[e >>> 0];
			case 2: return n ? (e) => (M(), C)[e >>> 1 >>> 0] : (e) => (M(), T)[e >>> 1 >>> 0];
			case 4: return n ? (e) => (M(), S)[e >>> 2 >>> 0] : (e) => (M(), F)[e >>> 2 >>> 0];
			case 8: return n ? (e) => (M(), O)[e >>> 3 >>> 0] : (e) => (M(), L)[e >>> 3 >>> 0];
			default: throw new TypeError(`invalid integer width (${t}): ${e}`);
		}
	};
	function Ze(e, t, n, s, r) {
		e >>>= 0, n >>>= 0, t = We(t >>> 0);
		let a = (e) => e;
		if (s = 0n === s) {
			let e = 8 * n;
			a = (t) => BigInt.asUintN(e, t), r = a(r);
		}
		Ye(e, {
			name: t,
			Wc: a,
			cd: (e, t) => ("number" == typeof t && (t = BigInt(t)), t),
			bd: Ke(t, n, !s),
			dd: null
		});
	}
	function et(e, t, n, s) {
		Ye(e >>>= 0, {
			name: t = We(t >>> 0),
			Wc: function(e) {
				return !!e;
			},
			cd: function(e, t) {
				return t ? n : s;
			},
			bd: function(e) {
				return this.Wc((M(), A)[e >>> 0]);
			},
			dd: null
		});
	}
	var tt = [], nt = [
		0,
		1,
		,
		1,
		null,
		1,
		!0,
		1,
		!1,
		1
	];
	function st(e) {
		9 < (e >>>= 0) && 0 === --nt[e + 1] && (nt[e] = void 0, tt.push(e));
	}
	var rt = (e) => {
		if (!e) throw new Je(`Cannot use deleted val. handle = ${e}`);
		return nt[e];
	}, at = (e) => {
		switch (e) {
			case void 0: return 2;
			case null: return 4;
			case !0: return 6;
			case !1: return 8;
			default:
				let t = tt.pop() || nt.length;
				return nt[t] = e, nt[t + 1] = 1, t;
		}
	};
	function ot(e) {
		return this.Wc((M(), F)[e >>> 2 >>> 0]);
	}
	var it = {
		name: "emscripten::val",
		Wc: (e) => {
			var t = rt(e);
			return st(e), t;
		},
		cd: (e, t) => at(t),
		bd: ot,
		dd: null
	};
	function lt(e) {
		return Ye(e >>> 0, it);
	}
	var ct = (e, t) => {
		switch (t) {
			case 4: return function(e) {
				return this.Wc((M(), P)[e >>> 2 >>> 0]);
			};
			case 8: return function(e) {
				return this.Wc((M(), I)[e >>> 3 >>> 0]);
			};
			default: throw new TypeError(`invalid float width (${t}): ${e}`);
		}
	};
	function ut(e, t, n) {
		n >>>= 0, Ye(e >>>= 0, {
			name: t = We(t >>> 0),
			Wc: (e) => e,
			cd: (e, t) => t,
			bd: ct(t, n),
			dd: null
		});
	}
	function dt(e, t, n, s, r) {
		e >>>= 0, n >>>= 0, t = We(t >>> 0);
		let a = (e) => e;
		if (0 === s) {
			var o = 32 - 8 * n;
			a = (e) => e << o >>> o, r = a(r);
		}
		Ye(e, {
			name: t,
			Wc: a,
			cd: (e, t) => t,
			bd: Ke(t, n, 0 !== s),
			dd: null
		});
	}
	function _t(e, t, n) {
		function s(e) {
			var t = (M(), F)[e >>> 2 >>> 0];
			return e = (M(), F)[e + 4 >>> 2 >>> 0], new r((M(), E).buffer, e, t);
		}
		var r = [
			Int8Array,
			Uint8Array,
			Int16Array,
			Uint16Array,
			Int32Array,
			Uint32Array,
			Float32Array,
			Float64Array,
			BigInt64Array,
			BigUint64Array
		][t];
		Ye(e >>>= 0, {
			name: n = We(n >>> 0),
			Wc: s,
			bd: s
		}, { ve: !0 });
	}
	var ht = (e, t, n) => {
		var s = (M(), A);
		if (t >>>= 0, 0 < n) {
			var r = t;
			n = t + n - 1;
			for (var a = 0; a < e.length; ++a) {
				var o = e.codePointAt(a);
				if (127 >= o) {
					if (t >= n) break;
					s[t++ >>> 0] = o;
				} else if (2047 >= o) {
					if (t + 1 >= n) break;
					s[t++ >>> 0] = 192 | o >> 6, s[t++ >>> 0] = 128 | 63 & o;
				} else if (65535 >= o) {
					if (t + 2 >= n) break;
					s[t++ >>> 0] = 224 | o >> 12, s[t++ >>> 0] = 128 | o >> 6 & 63, s[t++ >>> 0] = 128 | 63 & o;
				} else {
					if (t + 3 >= n) break;
					s[t++ >>> 0] = 240 | o >> 18, s[t++ >>> 0] = 128 | o >> 12 & 63, s[t++ >>> 0] = 128 | o >> 6 & 63, s[t++ >>> 0] = 128 | 63 & o, a++;
				}
			}
			s[t >>> 0] = 0, e = t - r;
		} else e = 0;
		return e;
	}, pt = (e) => {
		for (var t = 0, n = 0; n < e.length; ++n) {
			var s = e.charCodeAt(n);
			127 >= s ? t++ : 2047 >= s ? t += 2 : 55296 <= s && 57343 >= s ? (t += 4, ++n) : t += 3;
		}
		return t;
	};
	function ft(e, t) {
		Ye(e >>>= 0, {
			name: t = We(t >>> 0),
			Wc(e) {
				var t = (M(), F)[e >>> 2 >>> 0];
				return t = Pe(e + 4, t, !0), Tr(e), t;
			},
			cd(e, t) {
				t instanceof ArrayBuffer && (t = new Uint8Array(t));
				var n = "string" == typeof t;
				if (!(n || ArrayBuffer.isView(t) && 1 == t.BYTES_PER_ELEMENT)) throw new Je("Cannot pass non-string to std::string");
				var s = n ? pt(t) : t.length, r = Sr(4 + s + 1), a = r + 4;
				return (M(), F)[r >>> 2 >>> 0] = s, n ? ht(t, a, s + 1) : (M(), A).set(t, a >>> 0), null !== e && e.push(Tr, r), r;
			},
			bd: ot,
			dd(e) {
				Tr(e);
			}
		});
	}
	var mt = globalThis.TextDecoder ? new TextDecoder("utf-16le") : void 0, gt = (e, t, n) => {
		if (e >>>= 1, 16 < (t = Se((M(), T), e, t / 2, n)) - e && mt) return mt.decode((M(), T).slice(e, t));
		for (n = ""; e < t; ++e) {
			var s = (M(), T)[e >>> 0];
			n += String.fromCharCode(s);
		}
		return n;
	}, wt = (e, t, n) => {
		if (n ??= 2147483647, 2 > n) return 0;
		var s = t;
		n = (n -= 2) < 2 * e.length ? n / 2 : e.length;
		for (var r = 0; r < n; ++r) {
			var a = e.charCodeAt(r);
			(M(), C)[t >>> 1 >>> 0] = a, t += 2;
		}
		return (M(), C)[t >>> 1 >>> 0] = 0, t - s;
	}, yt = (e) => 2 * e.length, bt = (e, t, n) => {
		var s = "";
		e >>>= 2;
		for (var r = 0; !(r >= t / 4); r++) {
			var a = (M(), F)[e + r >>> 0];
			if (!a && !n) break;
			s += String.fromCodePoint(a);
		}
		return s;
	}, xt = (e, t, n) => {
		if (t >>>= 0, n ??= 2147483647, 4 > n) return 0;
		var s = t;
		n = s + n - 4;
		for (var r = 0; r < e.length; ++r) {
			var a = e.codePointAt(r);
			if (65535 < a && r++, (M(), S)[t >>> 2 >>> 0] = a, (t += 4) + 4 > n) break;
		}
		return (M(), S)[t >>> 2 >>> 0] = 0, t - s;
	}, vt = (e) => {
		for (var t = 0, n = 0; n < e.length; ++n) 65535 < e.codePointAt(n) && n++, t += 4;
		return t;
	};
	function Mt(e, t, n) {
		if (e >>>= 0, t >>>= 0, n = We(n >>>= 0), 2 === t) var s = gt, r = wt, a = yt;
		else s = bt, r = xt, a = vt;
		Ye(e, {
			name: n,
			Wc: (e) => {
				var n = (M(), F)[e >>> 2 >>> 0];
				return n = s(e + 4, n * t, !0), Tr(e), n;
			},
			cd: (e, s) => {
				if ("string" != typeof s) throw new Je(`Cannot pass non-string to C++ string type ${n}`);
				var o = a(s), i = Sr(4 + o + t);
				return (M(), F)[i >>> 2 >>> 0] = o / t, r(s, i + 4, o + t), null !== e && e.push(Tr, i), i;
			},
			bd: ot,
			dd(e) {
				Tr(e);
			}
		});
	}
	function kt(e, t) {
		Ye(e >>>= 0, {
			we: !0,
			name: t = We(t >>> 0),
			Wc: () => {},
			cd: () => {}
		});
	}
	function Et(e) {
		Qr(e >>> 0, !s, 1, !n, 131072, !1), re();
	}
	var At = (e) => {
		if (!x) try {
			if (e(), !(0 < Q)) try {
				r ? Cr() && Kr(h) : K(h);
			} catch (t) {
				t instanceof U || "unwind" == t || l(0, t);
			}
		} catch (t) {
			t instanceof U || "unwind" == t || l(0, t);
		}
	}, Ct = !Atomics.waitAsync || globalThis.navigator?.userAgent && 91 > Number((navigator.userAgent.match(/Chrom(e|ium)\/([0-9]+)\./) || [])[2]);
	function Tt(e) {
		e >>>= 0, Ct || (Atomics.waitAsync((M(), S), e >>> 2, e).value.then(St), e += 128, Atomics.store((M(), S), e >>> 2, 1));
	}
	var St = () => At(() => {
		var e = Cr();
		e && (Tt(e), ea());
	});
	function Ft(e, t) {
		(e >>>= 0) == t >>> 0 ? setTimeout(St) : r ? postMessage({
			gd: e,
			$c: "checkMailbox"
		}) : (e = ne[e]) && e.postMessage({ $c: "checkMailbox" });
	}
	var Pt = [];
	function It(e, t, n, s, r) {
		for (t >>>= 0, r >>>= 0, Pt.length = 0, n = r >>> 3, s = r + s >>> 3; n < s;) {
			var a = (M(), O)[n++ >>> 0] ? (M(), O)[n++ >>> 0] : (M(), I)[n++ >>> 0];
			Pt.push(a);
		}
		return (t ? so[t] : no[e])(...Pt);
	}
	var Ot = () => {
		Q = 0;
	};
	function Lt(e) {
		e >>>= 0, r ? postMessage({
			$c: "cleanupThread",
			Le: e
		}) : se(ne[e]);
	}
	function zt(e) {}
	var Nt = (e) => {
		try {
			e();
		} catch (t) {
			D(t);
		}
	};
	function $t(e) {
		var t = (...t) => {
			Gt.push(e);
			try {
				return e(...t);
			} finally {
				x || (Gt.pop(), Dt && 1 === Bt && 0 === Gt.length && (Bt = 0, Q += 1, Nt(Ka), typeof Fibers < "u" && Fibers.We()));
			}
		};
		return qt.set(e, t), t;
	}
	var Bt = 0, Dt = null, Rt = 0, Gt = [], Ut = /* @__PURE__ */ new Map(), Vt = /* @__PURE__ */ new Map(), qt = /* @__PURE__ */ new Map(), jt = 0, Wt = null, Ht = [], Qt = (e) => function() {
		if (!x) {
			if (0 === Bt) {
				var t = !1, n = !1;
				e().then((e = 0) => {
					if (!x && (Rt = e, t = !0, n)) {
						Bt = 2, Nt(() => Za(Dt)), typeof MainLoop < "u" && MainLoop.se && MainLoop.resume(), e = !1;
						try {
							var s = (o = (M(), S)[Dt + 8 >>> 2 >>> 0], o = Vt.get(o), o = qt.get(o), --Q, o());
						} catch (o) {
							s = o, e = !0;
						}
						var r = !1;
						if (!Dt) {
							var a = Wt;
							a && (Wt = null, (e ? a.reject : a.resolve)(s), r = !0);
						}
						if (e && !r) throw s;
					}
					var o;
				}), n = !0, t || (Bt = 1, Dt = function() {
					var e = Sr(65548), t = e + 12;
					if ((M(), F)[e >>> 2 >>> 0] = t, (M(), F)[e + 4 >>> 2 >>> 0] = t + 65536, t = Gt[0], !Ut.has(t)) {
						var n = jt++;
						Ut.set(t, n), Vt.set(n, t);
					}
					return t = Ut.get(t), (M(), S)[e + 8 >>> 2 >>> 0] = t, e;
				}(), typeof MainLoop < "u" && MainLoop.se && MainLoop.pause(), Nt(() => Ya(Dt)));
			} else 2 === Bt ? (Bt = 0, Nt(eo), Tr(Dt), Dt = null, Ht.forEach(At)) : D(`invalid state: ${Bt}`);
			return Rt;
		}
	}();
	function Xt(e) {
		return e >>>= 0, Qt(async () => at(await rt(e)));
	}
	var Jt = [], Yt = (e) => {
		var t = Jt.length;
		return Jt.push(e), t;
	}, Kt = (e, t) => {
		for (var n = Array(e), s = 0; s < e; ++s) {
			var r = s, a = (M(), F)[t + 4 * s >>> 2 >>> 0], o = Qe[a];
			if (void 0 === o) throw e = `parameter ${s}`, a = Mr(a), t = We(a), Tr(a), new Je(`${e} has unknown type ${t}`);
			n[r] = o;
		}
		return n;
	}, Zt = (e, t, n) => {
		var s = [];
		return e = e(s, n), s.length && ((M(), F)[t >>> 2 >>> 0] = at(s)), e;
	}, en = {}, tn = (e) => {
		var t = en[e];
		return void 0 === t ? We(e) : t;
	};
	function nn(e, t, n) {
		var [s, ...r] = Kt(e, t >>> 0);
		t = s.cd.bind(s);
		var a = r.map((e) => e.bd.bind(e));
		e--;
		var o = { toValue: rt };
		switch (e = a.map((e, t) => {
			var n = `argFromPtr${t}`;
			return o[n] = e, `${n}(args${t ? "+" + 8 * t : ""})`;
		}), n) {
			case 0:
				var i = "toValue(handle)";
				break;
			case 2:
				i = "new (toValue(handle))";
				break;
			case 3:
				i = "";
				break;
			case 1: o.getStringOrSymbol = tn, i = "toValue(handle)[getStringOrSymbol(methodName)]";
		}
		return i += `(${e})`, s.we || (o.toReturnWire = t, o.emval_returnValue = Zt, i = `return emval_returnValue(toReturnWire, destructorsRef, ${i})`), i = `return function (handle, methodName, destructorsRef, args) {\n  ${i}\n  }`, n = new Function(Object.keys(o), i)(...Object.values(o)), i = `methodCaller<(${r.map((e) => e.name)}) => ${s.name}>`, Yt(Object.defineProperty(n, "name", { value: i }));
	}
	function sn(e, t) {
		return t >>>= 0, (e = rt(e >>> 0)) == rt(t);
	}
	function rn(e) {
		return (e >>>= 0) ? (e = tn(e), at(globalThis[e])) : at(globalThis);
	}
	function an(e) {
		return e = tn(e >>> 0), at(t[e]);
	}
	function on(e, t) {
		return t >>>= 0, e = rt(e >>> 0), t = rt(t), at(e[t]);
	}
	function ln(e) {
		9 < (e >>>= 0) && (nt[e + 1] += 1);
	}
	function cn(e, t, n, s, r) {
		return Jt[e >>> 0](t >>> 0, n >>> 0, s >>> 0, r >>> 0);
	}
	function un(e, t, n, s, r) {
		return cn(e >>> 0, t >>> 0, n >>> 0, s >>> 0, r >>> 0);
	}
	function dn() {
		return at([]);
	}
	function _n(e) {
		e = rt(e >>> 0);
		for (var t = Array(e.length), n = 0; n < e.length; n++) t[n] = e[n];
		return at(t);
	}
	function hn(e) {
		return at(tn(e >>> 0));
	}
	function pn() {
		return at({});
	}
	function fn(e) {
		for (var t = rt(e >>>= 0); t.length;) {
			var n = t.pop();
			t.pop()(n);
		}
		st(e);
	}
	function mn(e, t, n) {
		t >>>= 0, n >>>= 0, e = rt(e >>> 0), t = rt(t), n = rt(n), e[t] = n;
	}
	function gn(e, t) {
		e = de(e), t >>>= 0, e = /* @__PURE__ */ new Date(1e3 * e), (M(), S)[t >>> 2 >>> 0] = e.getUTCSeconds(), (M(), S)[t + 4 >>> 2 >>> 0] = e.getUTCMinutes(), (M(), S)[t + 8 >>> 2 >>> 0] = e.getUTCHours(), (M(), S)[t + 12 >>> 2 >>> 0] = e.getUTCDate(), (M(), S)[t + 16 >>> 2 >>> 0] = e.getUTCMonth(), (M(), S)[t + 20 >>> 2 >>> 0] = e.getUTCFullYear() - 1900, (M(), S)[t + 24 >>> 2 >>> 0] = e.getUTCDay(), e = (e.getTime() - Date.UTC(e.getUTCFullYear(), 0, 1, 0, 0, 0, 0)) / 864e5 | 0, (M(), S)[t + 28 >>> 2 >>> 0] = e;
	}
	var wn = (e) => e % 4 == 0 && (e % 100 != 0 || e % 400 == 0), yn = [
		0,
		31,
		60,
		91,
		121,
		152,
		182,
		213,
		244,
		274,
		305,
		335
	], bn = [
		0,
		31,
		59,
		90,
		120,
		151,
		181,
		212,
		243,
		273,
		304,
		334
	];
	function xn(e, t) {
		e = de(e), t >>>= 0, e = /* @__PURE__ */ new Date(1e3 * e), (M(), S)[t >>> 2 >>> 0] = e.getSeconds(), (M(), S)[t + 4 >>> 2 >>> 0] = e.getMinutes(), (M(), S)[t + 8 >>> 2 >>> 0] = e.getHours(), (M(), S)[t + 12 >>> 2 >>> 0] = e.getDate(), (M(), S)[t + 16 >>> 2 >>> 0] = e.getMonth(), (M(), S)[t + 20 >>> 2 >>> 0] = e.getFullYear() - 1900, (M(), S)[t + 24 >>> 2 >>> 0] = e.getDay();
		var n = (wn(e.getFullYear()) ? yn : bn)[e.getMonth()] + e.getDate() - 1 | 0;
		(M(), S)[t + 28 >>> 2 >>> 0] = n, (M(), S)[t + 36 >>> 2 >>> 0] = -60 * e.getTimezoneOffset(), n = new Date(e.getFullYear(), 6, 1).getTimezoneOffset();
		var s = new Date(e.getFullYear(), 0, 1).getTimezoneOffset();
		e = 0 | (n != s && e.getTimezoneOffset() == Math.min(s, n)), (M(), S)[t + 32 >>> 2 >>> 0] = e;
	}
	function vn(e) {
		e >>>= 0;
		var t = new Date((M(), S)[e + 20 >>> 2 >>> 0] + 1900, (M(), S)[e + 16 >>> 2 >>> 0], (M(), S)[e + 12 >>> 2 >>> 0], (M(), S)[e + 8 >>> 2 >>> 0], (M(), S)[e + 4 >>> 2 >>> 0], (M(), S)[e >>> 2 >>> 0], 0), n = (M(), S)[e + 32 >>> 2 >>> 0], s = t.getTimezoneOffset(), r = new Date(t.getFullYear(), 6, 1).getTimezoneOffset(), a = new Date(t.getFullYear(), 0, 1).getTimezoneOffset(), o = Math.min(a, r);
		return 0 > n ? (M(), S)[e + 32 >>> 2 >>> 0] = +(r != a && o == s) : 0 < n != (o == s) && (r = Math.max(a, r), t.setTime(t.getTime() + 6e4 * ((0 < n ? o : r) - s))), (M(), S)[e + 24 >>> 2 >>> 0] = t.getDay(), n = (wn(t.getFullYear()) ? yn : bn)[t.getMonth()] + t.getDate() - 1 | 0, (M(), S)[e + 28 >>> 2 >>> 0] = n, (M(), S)[e >>> 2 >>> 0] = t.getSeconds(), (M(), S)[e + 4 >>> 2 >>> 0] = t.getMinutes(), (M(), S)[e + 8 >>> 2 >>> 0] = t.getHours(), (M(), S)[e + 12 >>> 2 >>> 0] = t.getDate(), (M(), S)[e + 16 >>> 2 >>> 0] = t.getMonth(), (M(), S)[e + 20 >>> 2 >>> 0] = t.getYear(), e = t.getTime(), BigInt(isNaN(e) ? -1 : e / 1e3);
	}
	function Mn(e, t, n, s, a, o, i) {
		return r ? X(16, 1, e, t, n, s, a, o, i) : -52;
	}
	function kn(e, t, n, s, a, o) {
		if (r) return X(17, 1, e, t, n, s, a, o);
	}
	var En = {}, An = () => performance.timeOrigin + performance.now();
	function Cn(e, t) {
		return r ? X(18, 1, e, t) : (En[e] && (clearTimeout(En[e].id), delete En[e]), t ? (En[e] = {
			id: setTimeout(() => {
				delete En[e], At(() => Zr(e, performance.timeOrigin + performance.now()));
			}, t),
			Ve: t
		}, 0) : 0);
	}
	function Tn(e, t, n, s) {
		e >>>= 0, t >>>= 0, n >>>= 0, s >>>= 0;
		var r = (/* @__PURE__ */ new Date()).getFullYear(), a = new Date(r, 0, 1).getTimezoneOffset();
		r = new Date(r, 6, 1).getTimezoneOffset();
		var o = Math.max(a, r);
		(M(), F)[e >>> 2 >>> 0] = 60 * o, (M(), S)[t >>> 2 >>> 0] = +(a != r), e = (t = (e) => {
			var t = Math.abs(e);
			return `UTC${0 <= e ? "-" : "+"}${String(Math.floor(t / 60)).padStart(2, "0")}${String(t % 60).padStart(2, "0")}`;
		})(a), t = t(r), r < a ? (ht(e, n, 17), ht(t, s, 17)) : (ht(e, s, 17), ht(t, n, 17));
	}
	var Sn = () => Date.now(), Fn = 1;
	function Pn(e, t, n) {
		if (n >>>= 0, !(0 <= e && 3 >= e)) return 28;
		if (0 === e) e = Date.now();
		else {
			if (!Fn) return 52;
			e = performance.timeOrigin + performance.now();
		}
		return e = Math.round(1e6 * e), (M(), O)[n >>> 3 >>> 0] = BigInt(e), 0;
	}
	var In = [], On = (e, t) => {
		In.length = 0;
		for (var n; n = (M(), A)[e++ >>> 0];) {
			var s = 105 != n;
			t += (s &= 112 != n) && t % 8 ? 4 : 0, In.push(112 == n ? (M(), F)[t >>> 2 >>> 0] : 106 == n ? (M(), O)[t >>> 3 >>> 0] : 105 == n ? (M(), S)[t >>> 2 >>> 0] : (M(), I)[t >>> 3 >>> 0]), t += s ? 8 : 4;
		}
		return In;
	};
	function Ln(e, t, n) {
		return e >>>= 0, t = On(t >>> 0, n >>> 0), so[e](...t);
	}
	function zn(e, t, n) {
		return e >>>= 0, t = On(t >>> 0, n >>> 0), so[e](...t);
	}
	var Nn = () => {};
	function $n(e, t) {
		return b(Pe(e >>> 0, t >>> 0));
	}
	var Bn = () => {
		throw Q += 1, "unwind";
	};
	function Dn() {
		return 4294901760;
	}
	var Rn = () => 1, Gn = () => navigator.hardwareConcurrency, Un = {}, Vn = (e) => {
		var t = pt(e) + 1, n = Sr(t);
		return n && ht(e, n, t), n;
	}, qn = (e) => {
		var t;
		return (t = /\bwasm-function\[\d+\]:(0x[0-9a-f]+)/.exec(e)) ? +t[1] : (t = /:(\d+):\d+(?:\)|$)/.exec(e)) ? 2147483648 | +t[1] : 0;
	}, jn = (e) => {
		for (var t of e) (e = qn(t)) && (Un[e] = t);
	};
	function Wn() {
		var e = Error().stack.toString().split("\n");
		return "Error" == e[0] && e.shift(), jn(e), Un.ee = qn(e[3]), Un.xe = e, Un.ee;
	}
	function Hn(e) {
		if (!(e = Un[e >>> 0])) return 0;
		var t;
		if (t = /^\s+at .*\.wasm\.(.*) \(.*\)$/.exec(e)) e = t[1];
		else if (t = /^\s+at (.*) \(.*\)$/.exec(e)) e = t[1];
		else {
			if (!(t = /^(.+?)@/.exec(e))) return 0;
			e = t[1];
		}
		return Tr(Hn.ne ?? 0), Hn.ne = Vn(e), Hn.ne;
	}
	function Qn(e) {
		e >>>= 0;
		var t = (M(), A).length;
		if (e <= t || 4294901760 < e) return !1;
		for (var n = 1; 4 >= n; n *= 2) {
			var s = t * (1 + .2 / n);
			s = Math.min(s, e + 100663296);
			e: {
				s = (Math.min(4294901760, 65536 * Math.ceil(Math.max(e, s) / 65536)) - ie.buffer.byteLength + 65535) / 65536 | 0;
				try {
					ie.grow(s), $();
					var r = 1;
					break e;
				} catch {}
				r = void 0;
			}
			if (r) return !0;
		}
		return !1;
	}
	function Xn(e, t, n) {
		if (e >>>= 0, t >>>= 0, Un.ee == e) var s = Un.xe;
		else "Error" == (s = Error().stack.toString().split("\n"))[0] && s.shift(), jn(s);
		for (var r = 3; s[r] && qn(s[r]) != e;) ++r;
		for (e = 0; e < n && s[e + r]; ++e) (M(), S)[t + 4 * e >>> 2 >>> 0] = qn(s[e + r]);
		return e;
	}
	var Jn = (e) => {
		var t = pt(e) + 1, n = oa(t);
		return ht(e, n, t), n;
	}, Yn = (e) => (M(), F)[e >>> 2 >>> 0] + 4294967296 * (M(), S)[e + 4 >>> 2 >>> 0], Kn = [], Zn = (e, t) => {
		Kn[e >>> 0] = t;
	}, es = [], ts = [], ns = (e, t) => {
		ts[e] = new Promise((n) => t.finally(() => n(e)));
	}, ss = (e) => {
		if (e) return Kn[e >>> 0];
	}, rs = (e, t) => {
		for (e = (M(), F)[e >>> 2 >>> 0]; e; e = (M(), F)[e >>> 2 >>> 0]) t[(M(), S)[e + 4 >>> 2 >>> 0]](e);
	}, as = (e, t, n) => {
		(M(), F)[e >>> 2 >>> 0] = t, (M(), F)[e + 4 >>> 2 >>> 0] = n;
	}, os = (e) => {
		var t = (M(), F)[e >>> 2 >>> 0];
		return e = (M(), F)[e + 4 >>> 2 >>> 0], Pe(t, e);
	}, is = (e) => {
		var t = (M(), F)[e >>> 2 >>> 0];
		return e = (M(), F)[e + 4 >>> 2 >>> 0], t ? Pe(t, e) : 0 === e ? "" : void 0;
	}, ls = (e) => {
		var t = is(e + 4), n = (n = (M(), F)[e + 12 >>> 2 >>> 0]) ? ss(n) : "auto";
		if (e += 16) {
			var s = ss((M(), F)[e + 4 >>> 2 >>> 0]), r = (M(), F)[e + 16 >>> 2 >>> 0], a = (M(), F)[e + 20 >>> 2 >>> 0];
			if (r) {
				for (var o = {}, i = 0; i < r; ++i) {
					var l = a + 24 * i;
					o[os(l + 4)] = (M(), I)[l + 16 >>> 3 >>> 0];
				}
				r = o;
			} else r = void 0;
			e = {
				module: s,
				constants: r,
				entryPoint: is(e + 8)
			};
		} else e = void 0;
		return {
			label: t,
			layout: n,
			compute: e
		};
	}, cs = (e, t) => {
		function n(t, n, s, r = 0) {
			t = e[t] ?? r, (M(), F)[n + s >>> 2 >>> 0] = t;
		}
		function s(t, n, s, r = 0) {
			n += s, t = e[t] ?? r, (M(), F)[n >>> 2 >>> 0] = t, r = (M(), F)[n >>> 2 >>> 0], (M(), F)[n + 4 >>> 2 >>> 0] = (t - r) / 4294967296;
		}
		var r = (M(), F)[t >>> 2 >>> 0];
		n("maxTextureDimension1D", t, 4), n("maxTextureDimension2D", t, 8), n("maxTextureDimension3D", t, 12), n("maxTextureArrayLayers", t, 16), n("maxBindGroups", t, 20), n("maxBindGroupsPlusVertexBuffers", t, 24), n("maxBindingsPerBindGroup", t, 28), n("maxDynamicUniformBuffersPerPipelineLayout", t, 32), n("maxDynamicStorageBuffersPerPipelineLayout", t, 36), n("maxSampledTexturesPerShaderStage", t, 40), n("maxSamplersPerShaderStage", t, 44), n("maxStorageBuffersPerShaderStage", t, 48), n("maxStorageTexturesPerShaderStage", t, 52), n("maxUniformBuffersPerShaderStage", t, 56), n("minUniformBufferOffsetAlignment", t, 80), n("minStorageBufferOffsetAlignment", t, 84), s("maxUniformBufferBindingSize", t, 64), s("maxStorageBufferBindingSize", t, 72), n("maxVertexBuffers", t, 88), s("maxBufferSize", t, 96), n("maxVertexAttributes", t, 104), n("maxVertexBufferArrayStride", t, 108), n("maxInterStageShaderVariables", t, 112), n("maxColorAttachments", t, 116), n("maxColorAttachmentBytesPerSample", t, 120), n("maxComputeWorkgroupStorageSize", t, 124), n("maxComputeInvocationsPerWorkgroup", t, 128), n("maxComputeWorkgroupSizeX", t, 132), n("maxComputeWorkgroupSizeY", t, 136), n("maxComputeWorkgroupSizeZ", t, 140), n("maxComputeWorkgroupsPerDimension", t, 144), n("maxImmediateSize", t, 148), 0 !== r && (M(), n("maxStorageBuffersInVertexStage", r, 8, e.maxStorageBuffersPerShaderStage), n("maxStorageBuffersInFragmentStage", r, 16, e.maxStorageBuffersPerShaderStage), n("maxStorageTexturesInVertexStage", r, 12, e.maxStorageTexturesPerShaderStage), n("maxStorageTexturesInFragmentStage", r, 20, e.maxStorageTexturesPerShaderStage));
	}, us = (e, t) => {
		(M(), F)[t + 52 >>> 2 >>> 0] = e.subgroupMinSize, (M(), F)[t + 56 >>> 2 >>> 0] = e.subgroupMaxSize;
		var n = Vn(e.vendor + e.architecture + e.device + e.description), s = pt(e.vendor);
		as(t + 4, n, s), n += s, s = pt(e.architecture), as(t + 12, n, s), n += s, s = pt(e.device), as(t + 20, n, s), n += s, s = pt(e.description), as(t + 28, n, s), n += s, (M(), S)[t + 36 >>> 2 >>> 0] = 2, n = e.isFallbackAdapter ? 3 : 4, (M(), S)[t + 40 >>> 2 >>> 0] = n, (M(), F)[t + 44 >>> 2 >>> 0] = 0, (M(), F)[t + 48 >>> 2 >>> 0] = 0, rs(t, { 327739: (t) => {
			let n = 0, s = 0;
			if (e.subgroupMatrixConfigs) {
				n = e.subgroupMatrixConfigs.length, s = Sr(20 * n);
				for (let [t, n] of e.subgroupMatrixConfigs.entries()) {
					let e = s + 20 * t, r = ys.indexOf(n.componentType), a = ys.indexOf(n.resultComponentType);
					(M(), S)[e >>> 2 >>> 0] = r, (M(), S)[e + 4 >>> 2 >>> 0] = a, (M(), F)[e + 8 >>> 2 >>> 0] = n.M, (M(), F)[e + 12 >>> 2 >>> 0] = n.N, (M(), F)[e + 16 >>> 2 >>> 0] = n.K;
				}
			}
			(M(), F)[t + 12 >>> 2 >>> 0] = s, (M(), F)[t + 8 >>> 2 >>> 0] = n;
		} });
	}, ds = [
		,
		,
		"uniform",
		"storage",
		"read-only-storage"
	], _s = [
		,
		"validation",
		"out-of-memory",
		"internal"
	], hs = [
		,
		"compatibility",
		"core"
	], ps = {
		1: "core-features-and-limits",
		2: "depth-clip-control",
		3: "depth32float-stencil8",
		4: "texture-compression-bc",
		5: "texture-compression-bc-sliced-3d",
		6: "texture-compression-etc2",
		7: "texture-compression-astc",
		8: "texture-compression-astc-sliced-3d",
		9: "timestamp-query",
		10: "indirect-first-instance",
		11: "shader-f16",
		12: "rg11b10ufloat-renderable",
		13: "bgra8unorm-storage",
		14: "float32-filterable",
		15: "float32-blendable",
		16: "clip-distances",
		17: "dual-source-blending",
		18: "subgroups",
		19: "texture-formats-tier1",
		20: "texture-formats-tier2",
		21: "primitive-index",
		22: "texture-component-swizzle",
		23: "subgroup-size-control",
		327692: "chromium-experimental-unorm16-texture-formats",
		327729: "chromium-experimental-multi-draw-indirect",
		327732: "chromium-experimental-subgroup-matrix"
	}, fs = [
		,
		"low-power",
		"high-performance"
	], ms = [
		,
		"occlusion",
		"timestamp"
	], gs = [
		,
		,
		"filtering",
		"non-filtering",
		"comparison"
	], ws = [
		,
		,
		"write-only",
		"read-only",
		"read-write"
	], ys = [
		,
		"f32",
		"f16",
		"u32",
		"i32",
		"u8",
		"i8"
	], bs = [
		,
		"r8unorm",
		"r8snorm",
		"r8uint",
		"r8sint",
		"r16unorm",
		"r16snorm",
		"r16uint",
		"r16sint",
		"r16float",
		"rg8unorm",
		"rg8snorm",
		"rg8uint",
		"rg8sint",
		"r32float",
		"r32uint",
		"r32sint",
		"rg16unorm",
		"rg16snorm",
		"rg16uint",
		"rg16sint",
		"rg16float",
		"rgba8unorm",
		"rgba8unorm-srgb",
		"rgba8snorm",
		"rgba8uint",
		"rgba8sint",
		"bgra8unorm",
		"bgra8unorm-srgb",
		"rgb10a2uint",
		"rgb10a2unorm",
		"rg11b10ufloat",
		"rgb9e5ufloat",
		"rg32float",
		"rg32uint",
		"rg32sint",
		"rgba16unorm",
		"rgba16snorm",
		"rgba16uint",
		"rgba16sint",
		"rgba16float",
		"rgba32float",
		"rgba32uint",
		"rgba32sint",
		"stencil8",
		"depth16unorm",
		"depth24plus",
		"depth24plus-stencil8",
		"depth32float",
		"depth32float-stencil8",
		"bc1-rgba-unorm",
		"bc1-rgba-unorm-srgb",
		"bc2-rgba-unorm",
		"bc2-rgba-unorm-srgb",
		"bc3-rgba-unorm",
		"bc3-rgba-unorm-srgb",
		"bc4-r-unorm",
		"bc4-r-snorm",
		"bc5-rg-unorm",
		"bc5-rg-snorm",
		"bc6h-rgb-ufloat",
		"bc6h-rgb-float",
		"bc7-rgba-unorm",
		"bc7-rgba-unorm-srgb",
		"etc2-rgb8unorm",
		"etc2-rgb8unorm-srgb",
		"etc2-rgb8a1unorm",
		"etc2-rgb8a1unorm-srgb",
		"etc2-rgba8unorm",
		"etc2-rgba8unorm-srgb",
		"eac-r11unorm",
		"eac-r11snorm",
		"eac-rg11unorm",
		"eac-rg11snorm",
		"astc-4x4-unorm",
		"astc-4x4-unorm-srgb",
		"astc-5x4-unorm",
		"astc-5x4-unorm-srgb",
		"astc-5x5-unorm",
		"astc-5x5-unorm-srgb",
		"astc-6x5-unorm",
		"astc-6x5-unorm-srgb",
		"astc-6x6-unorm",
		"astc-6x6-unorm-srgb",
		"astc-8x5-unorm",
		"astc-8x5-unorm-srgb",
		"astc-8x6-unorm",
		"astc-8x6-unorm-srgb",
		"astc-8x8-unorm",
		"astc-8x8-unorm-srgb",
		"astc-10x5-unorm",
		"astc-10x5-unorm-srgb",
		"astc-10x6-unorm",
		"astc-10x6-unorm-srgb",
		"astc-10x8-unorm",
		"astc-10x8-unorm-srgb",
		"astc-10x10-unorm",
		"astc-10x10-unorm-srgb",
		"astc-12x10-unorm",
		"astc-12x10-unorm-srgb",
		"astc-12x12-unorm",
		"astc-12x12-unorm-srgb"
	], xs = [
		,
		,
		"float",
		"unfilterable-float",
		"depth",
		"sint",
		"uint"
	], vs = [
		,
		"1d",
		"2d",
		"2d-array",
		"cube",
		"cube-array",
		"3d"
	], Ms = {
		undefined: 1,
		unknown: 1,
		destroyed: 2
	};
	function ks(e, t, n, s, r, a) {
		t = de(t), n = de(n), s >>>= 0, r >>>= 0, a >>>= 0;
		var o = ss(e >>> 0);
		if (e = {}, a) {
			var i = (M(), F)[a + 12 >>> 2 >>> 0];
			if (i) {
				var l = (M(), F)[a + 16 >>> 2 >>> 0];
				e.requiredFeatures = Array.from((M(), F).subarray(l >>> 2 >>> 0, l + 4 * i >>> 2 >>> 0), (e) => ps[e]);
			}
			if (i = (M(), F)[a + 20 >>> 2 >>> 0]) {
				let t = function(e, t, n, s = !1) {
					t += n, 4294967295 == (t = (M(), F)[t >>> 2 >>> 0]) || s && 0 == t || (c[e] = t);
				}, n = function(e, t, n) {
					t += n, n = (M(), F)[t >>> 2 >>> 0];
					var s = (M(), F)[t + 4 >>> 2 >>> 0];
					4294967295 == n && 4294967295 == s || (c[e] = Yn(t));
				};
				l = (M(), F)[i >>> 2 >>> 0];
				var c = {};
				t("maxTextureDimension1D", i, 4), t("maxTextureDimension2D", i, 8), t("maxTextureDimension3D", i, 12), t("maxTextureArrayLayers", i, 16), t("maxBindGroups", i, 20), t("maxBindGroupsPlusVertexBuffers", i, 24), t("maxBindingsPerBindGroup", i, 28), t("maxDynamicUniformBuffersPerPipelineLayout", i, 32), t("maxDynamicStorageBuffersPerPipelineLayout", i, 36), t("maxSampledTexturesPerShaderStage", i, 40), t("maxSamplersPerShaderStage", i, 44), t("maxStorageBuffersPerShaderStage", i, 48), t("maxStorageTexturesPerShaderStage", i, 52), t("maxUniformBuffersPerShaderStage", i, 56), t("minUniformBufferOffsetAlignment", i, 80), t("minStorageBufferOffsetAlignment", i, 84), n("maxUniformBufferBindingSize", i, 64), n("maxStorageBufferBindingSize", i, 72), t("maxVertexBuffers", i, 88), n("maxBufferSize", i, 96), t("maxVertexAttributes", i, 104), t("maxVertexBufferArrayStride", i, 108), t("maxInterStageShaderVariables", i, 112), t("maxColorAttachments", i, 116), t("maxColorAttachmentBytesPerSample", i, 120), t("maxComputeWorkgroupStorageSize", i, 124), t("maxComputeInvocationsPerWorkgroup", i, 128), t("maxComputeWorkgroupSizeX", i, 132), t("maxComputeWorkgroupSizeY", i, 136), t("maxComputeWorkgroupSizeZ", i, 140), t("maxComputeWorkgroupsPerDimension", i, 144), t("maxImmediateSize", i, 148, !0), 0 !== l && (M(), "maxStorageBuffersInVertexStage" in GPUSupportedLimits.prototype && (t("maxStorageBuffersInVertexStage", l, 8), t("maxStorageTexturesInVertexStage", l, 12), t("maxStorageBuffersInFragmentStage", l, 16), t("maxStorageTexturesInFragmentStage", l, 20))), e.requiredLimits = c;
			}
			(i = (M(), F)[a + 24 >>> 2 >>> 0]) && (i = { label: is(i + 4) }, e.defaultQueue = i), e.label = is(a + 4);
		}
		Q += 1, ns(t, o.requestDevice(e).then((e) => {
			--Q, At(() => {
				Kn[r >>> 0] = e.queue, Kn[s >>> 0] = e, Q += 1, ns(n, e.lost.then((t) => {
					At(() => {
						e.onuncapturederror = () => {};
						var s = ia(), r = Jn(t.message);
						Ur(n, Ms[t.reason], r), aa(s);
					}), --Q;
				})), e.onuncapturederror = (e) => {
					var t = 5;
					e.error instanceof GPUValidationError ? t = 2 : e.error instanceof GPUOutOfMemoryError ? t = 3 : e.error instanceof GPUInternalError && (t = 4);
					var n = ia();
					e = Jn(e.error.message), Hr(s, t, e), aa(n);
				}, "adapterInfo" in e || (e.adapterInfo = o.info), Wr(t, 1, s, 0);
			});
		}, (e) => {
			--Q, At(() => {
				var r = ia(), a = Jn(e.message);
				Wr(t, 3, s, a), n && Ur(n, 4, a), aa(r);
			});
		}));
	}
	function Es(e) {
		var t = ss(e >>>= 0), n = es[e];
		if (n) {
			for (var s = 0; s < n.length; ++s) n[s]();
			delete es[e];
		}
		t.destroy();
	}
	function As(e, t, n) {
		n >>>= 0;
		var s = ss(e >>>= 0);
		4294967295 == n && (n = void 0);
		try {
			var r = s.getMappedRange(t >>> 0, n);
		} catch {
			return 0;
		}
		var a = ta(16, r.byteLength);
		return (M(), A).set(new Uint8Array(r), a >>> 0), es[e].push(() => Tr(a)), a;
	}
	function Cs(e, t, n) {
		n >>>= 0;
		var s = ss(e >>>= 0);
		4294967295 == n && (n = void 0);
		try {
			var r = s.getMappedRange(t >>> 0, n);
		} catch {
			return 0;
		}
		var a = ta(16, r.byteLength);
		return (M(), A).fill(0, a, r.byteLength), es[e].push(() => {
			new Uint8Array(r).set((M(), A).subarray(a >>> 0, a + r.byteLength >>> 0)), Tr(a);
		}), a;
	}
	function Ts(e, t, n, s, r) {
		e >>>= 0, t = de(t), n = de(n), r >>>= 0;
		var a = ss(e);
		es[e] = [], 4294967295 == r && (r = void 0), Q += 1, ns(t, a.mapAsync(n, s >>> 0, r).then(() => {
			--Q, At(() => {
				Vr(t, 1, 0);
			});
		}, (n) => {
			--Q, At(() => {
				ia();
				var s = Jn(n.message);
				Vr(t, "AbortError" === n.name ? 4 : "OperationError" === n.name ? 3 : 0, s), delete es[e];
			});
		}));
	}
	function Ss(e) {
		var t = ss(e >>>= 0), n = es[e];
		if (n) {
			for (var s = 0; s < n.length; ++s) n[s]();
			delete es[e], t.unmap();
		}
	}
	function Fs(e) {
		delete Kn[e >>> 0];
	}
	function Ps(e, t, n) {
		e >>>= 0, t >>>= 0, n >>>= 0;
		var s = !!(M(), F)[t + 32 >>> 2 >>> 0];
		t = {
			label: is(t + 4),
			usage: (M(), F)[t + 16 >>> 2 >>> 0],
			size: Yn(t + 24),
			mappedAtCreation: s
		}, e = ss(e);
		try {
			var r = e.createBuffer(t);
		} catch {
			return !1;
		}
		return Kn[n >>> 0] = r, s && (es[n] = []), !0;
	}
	function Is(e, t, n, s) {
		e >>>= 0, t = de(t), s >>>= 0, n = ls(n >>> 0), e = ss(e), Q += 1, ns(t, e.createComputePipelineAsync(n).then((e) => {
			--Q, At(() => {
				Kn[s >>> 0] = e, Gr(t, 1, s, 0);
			});
		}, (e) => {
			--Q, At(() => {
				var n = ia(), r = Jn(e.message);
				Gr(t, "validation" === e.reason ? 3 : "internal" === e.reason ? 4 : 0, s, r), aa(n);
			});
		}));
	}
	function Os(e, t, n) {
		e >>>= 0, t >>>= 0, n >>>= 0;
		var s = (M(), F)[t >>> 2 >>> 0], r = (M(), S)[s + 4 >>> 2 >>> 0];
		t = {
			label: is(t + 4),
			code: ""
		}, 2 === r && (t.code = os(s + 8)), e = ss(e).createShaderModule(t), Kn[n >>> 0] = e;
	}
	var Ls = (e) => {
		(e = ss(e)).onuncapturederror = null, e.destroy();
	};
	function zs(e, t) {
		t = de(t), e = ss(e >>> 0), Q += 1, ns(t, e.popErrorScope().then((e) => {
			--Q, At(() => {
				var n = 5;
				e ? e instanceof GPUValidationError ? n = 2 : e instanceof GPUOutOfMemoryError ? n = 3 : e instanceof GPUInternalError && (n = 4) : n = 1;
				var s = ia(), r = e ? Jn(e.message) : 0;
				qr(t, 1, n, r), aa(s);
			});
		}, (e) => {
			--Q, At(() => {
				var n = ia(), s = Jn(e.message);
				qr(t, 1, 5, s), aa(n);
			});
		}));
	}
	function Ns(e, t, n, s) {
		if (t = de(t), s >>>= 0, n >>>= 0) {
			var r = {
				featureLevel: hs[(M(), S)[n + 4 >>> 2 >>> 0]],
				powerPreference: fs[(M(), S)[n + 8 >>> 2 >>> 0]],
				forceFallbackAdapter: !!(M(), F)[n + 12 >>> 2 >>> 0]
			};
			0 !== (e = (M(), F)[n >>> 2 >>> 0]) && (M(), r.Ye = !!(M(), F)[e + 8 >>> 2 >>> 0]);
		}
		"gpu" in navigator ? (Q += 1, ns(t, navigator.gpu.requestAdapter(r).then((e) => {
			--Q, At(() => {
				if (e) Kn[s >>> 0] = e, jr(t, 1, s, 0);
				else {
					var n = ia(), r = Jn("WebGPU not available on this browser (requestAdapter returned null)");
					jr(t, 3, s, r), aa(n);
				}
			});
		}, (e) => {
			--Q, At(() => {
				var n = ia(), r = Jn(e.message);
				jr(t, 4, s, r), aa(n);
			});
		}))) : (r = ia(), e = Jn("WebGPU not available on this browser (navigator.gpu is not available)"), jr(t, 3, s, e), aa(r));
	}
	function $s(e, t, n) {
		return e >>>= 0, t >>>= 0, n >>>= 0, Qt(async () => {
			var s = [];
			if (n) {
				var r = (M(), S)[n >>> 2 >>> 0];
				s.length = t + 1, s[t] = new Promise((e) => setTimeout(e, r, 0));
			} else s.length = t;
			for (var a = 0; a < t; ++a) {
				var o = Yn(e + 8 * a);
				if (!(o in ts)) return o;
				s[a] = ts[o];
			}
			return s = await Promise.race(s), delete ts[s], s;
		});
	}
	var Bs, Ds = {}, Rs = () => {
		if (!Bs) {
			var e, t = {
				USER: "web_user",
				LOGNAME: "web_user",
				PATH: "/",
				PWD: "/",
				HOME: "/home/web_user",
				LANG: (globalThis.navigator?.language ?? "C").replace("-", "_") + ".UTF-8",
				_: "./this.program"
			};
			for (e in Ds) void 0 === Ds[e] ? delete t[e] : t[e] = Ds[e];
			var n = [];
			for (e in t) n.push(`${e}=${t[e]}`);
			Bs = n;
		}
		return Bs;
	};
	function Gs(e, t) {
		if (r) return X(19, 1, e, t);
		e >>>= 0, t >>>= 0;
		var n, s = 0, a = 0;
		for (n of Rs()) {
			var o = t + s;
			(M(), F)[e + a >>> 2 >>> 0] = o, s += ht(n, o, 1 / 0) + 1, a += 4;
		}
		return 0;
	}
	function Us(e, t) {
		if (r) return X(20, 1, e, t);
		e >>>= 0, t >>>= 0;
		var n = Rs();
		for (var s of ((M(), F)[e >>> 2 >>> 0] = n.length, e = 0, n)) e += pt(s) + 1;
		return (M(), F)[t >>> 2 >>> 0] = e, 0;
	}
	function Vs(e) {
		return r ? X(21, 1, e) : 52;
	}
	function qs(e, t, n, s, a) {
		return r ? X(22, 1, e, t, n, s, a) : 52;
	}
	function js(e, t, n, s) {
		return r ? X(23, 1, e, t, n, s) : 52;
	}
	function Ws(e, t, n, s) {
		return r ? X(24, 1, e, t, n, s) : 70;
	}
	var Hs = [
		null,
		[],
		[]
	];
	function Qs(e, t, n, s) {
		if (r) return X(25, 1, e, t, n, s);
		t >>>= 0, n >>>= 0, s >>>= 0;
		for (var a = 0, o = 0; o < n; o++) {
			var i = (M(), F)[t >>> 2 >>> 0], l = (M(), F)[t + 4 >>> 2 >>> 0];
			t += 8;
			for (var c = 0; c < l; c++) {
				var u = e, d = (M(), A)[i + c >>> 0], _ = Hs[u];
				0 === d || 10 === d ? ((1 === u ? y : b)(Fe(_)), _.length = 0) : _.push(d);
			}
			a += l;
		}
		return (M(), F)[s >>> 2 >>> 0] = a, 0;
	}
	function Xs(e) {
		return e >>> 0;
	}
	function Js(e, t) {
		return cs(ss(e >>> 0).limits, t >>> 0), 1;
	}
	function Ys(e, t) {
		return ss(e >>> 0).features.has(ps[t]);
	}
	function Ks(e) {
		return BigInt(ss(e >>> 0).size);
	}
	function Zs(e) {
		return BigInt(ss(e >>> 0).usage);
	}
	function er(e, t) {
		if (e >>>= 0, t >>>= 0) {
			var n = is(t + 4);
			n = {
				label: n,
				timestampWrites: t = 0 !== (t = (M(), F)[t + 12 >>> 2 >>> 0]) ? {
					querySet: ss((M(), F)[t + 4 >>> 2 >>> 0]),
					beginningOfPassWriteIndex: (M(), F)[t + 8 >>> 2 >>> 0],
					endOfPassWriteIndex: (M(), F)[t + 12 >>> 2 >>> 0]
				} : void 0
			};
		}
		return t = ss(e), e = zr(0), n = t.beginComputePass(n), Kn[e >>> 0] = n, e;
	}
	function tr(e, t, n, s) {
		n = de(n), -1 == (s = de(s)) && (s = void 0), (e = ss(e >>> 0)).clearBuffer(ss(t >>> 0), n, s);
	}
	function nr(e, t, n, s, r, a) {
		n = de(n), r = de(r), a = de(a), ss(e >>> 0).copyBufferToBuffer(ss(t >>> 0), n, ss(s >>> 0), r, a);
	}
	function sr(e) {
		var t = ss(e >>> 0);
		return e = Or(0), t = t.finish(), Kn[e >>> 0] = t, e;
	}
	function rr(e, t, n, s, r, a) {
		a = de(a), ss(e >>> 0).resolveQuerySet(ss(t >>> 0), n, s, ss(r >>> 0), a);
	}
	function ar(e, t, n, s) {
		ss(e >>> 0).dispatchWorkgroups(t, n, s);
	}
	function or(e, t, n) {
		n = de(n), ss(e >>> 0).dispatchWorkgroupsIndirect(ss(t >>> 0), n);
	}
	function ir(e) {
		ss(e >>> 0).end();
	}
	function lr(e, t, n, s, r) {
		s >>>= 0, r >>>= 0, e = ss(e >>> 0), n = ss(n >>> 0), 0 == s ? e.setBindGroup(t, n) : e.setBindGroup(t, n, (M(), F), r >>> 2, s);
	}
	function cr(e, t) {
		ss(e >>> 0).setPipeline(ss(t >>> 0));
	}
	function ur(e, t, n) {
		ss(e >>> 0).Xe(ss(t >>> 0), n);
	}
	function dr(e, t) {
		function n(e) {
			var t = (M(), F)[e + 8 >>> 2 >>> 0], n = (M(), F)[e + 32 >>> 2 >>> 0], s = (M(), F)[e + 36 >>> 2 >>> 0], r = 0;
			return rs(e, { 14: (e) => {
				r = (M(), F)[e + 8 >>> 2 >>> 0];
			} }), t ? (-1 == (n = Yn(e + 24)) && (n = void 0), t = {
				buffer: ss(t),
				offset: Yn(e + 16),
				size: n
			}) : t = ss(n || s || r), {
				binding: (M(), F)[e + 4 >>> 2 >>> 0],
				resource: t
			};
		}
		e >>>= 0, t = {
			label: is((t >>>= 0) + 4),
			layout: ss((M(), F)[t + 12 >>> 2 >>> 0]),
			entries: function(e, t) {
				for (var s = [], r = 0; r < e; ++r) s.push(n(t + 40 * r));
				return s;
			}((M(), F)[t + 16 >>> 2 >>> 0], (M(), F)[t + 20 >>> 2 >>> 0])
		}, e = ss(e);
		var s = Pr(0);
		return Zn(s, e.createBindGroup(t)), s;
	}
	function _r(e, t) {
		function n(e) {
			var t = (M(), F)[e + 4 >>> 2 >>> 0];
			if (t) return {
				type: ds[t],
				hasDynamicOffset: !!(M(), F)[e + 8 >>> 2 >>> 0],
				minBindingSize: Yn(e + 16)
			};
		}
		function s(e) {
			if (e = (M(), F)[e + 4 >>> 2 >>> 0]) return { type: gs[e] };
		}
		function r(e) {
			var t = (M(), F)[e + 4 >>> 2 >>> 0];
			if (t) return {
				sampleType: xs[t],
				viewDimension: vs[(M(), S)[e + 8 >>> 2 >>> 0]],
				multisampled: !!(M(), F)[e + 12 >>> 2 >>> 0]
			};
		}
		function a(e) {
			var t = (M(), F)[e + 4 >>> 2 >>> 0];
			if (t) return {
				access: ws[t],
				format: bs[(M(), S)[e + 8 >>> 2 >>> 0]],
				viewDimension: vs[(M(), S)[e + 12 >>> 2 >>> 0]]
			};
		}
		function o(e) {
			var t = {
				binding: (M(), F)[e + 4 >>> 2 >>> 0],
				visibility: (M(), F)[e + 8 >>> 2 >>> 0],
				buffer: n(e + 24),
				sampler: s(e + 48),
				texture: r(e + 56),
				storageTexture: a(e + 72)
			};
			return rs(e, { 13: () => {
				t.externalTexture = {};
			} }), t;
		}
		e >>>= 0, t = {
			label: is((t >>>= 0) + 4),
			entries: function(e, t) {
				for (var n = [], s = 0; s < e; ++s) n.push(o(t + 88 * s));
				return n;
			}((M(), F)[t + 12 >>> 2 >>> 0], (M(), F)[t + 16 >>> 2 >>> 0])
		}, e = ss(e);
		var i = Ir(0);
		return Zn(i, e.createBindGroupLayout(t)), i;
	}
	function hr(e, t) {
		var n;
		return e >>>= 0, (t >>>= 0) && (n = { label: is(t + 4) }), t = ss(e), e = Lr(0), n = t.createCommandEncoder(n), Kn[e >>> 0] = n, e;
	}
	function pr(e, t) {
		e >>>= 0, t >>>= 0;
		for (var n = (M(), F)[t + 12 >>> 2 >>> 0], s = (M(), F)[t + 16 >>> 2 >>> 0], r = [], a = 0; a < n; ++a) r.push(ss((M(), F)[s + 4 * a >>> 2 >>> 0]));
		return t = {
			label: is(t + 4),
			bindGroupLayouts: r,
			immediateSize: (M(), F)[t + 20 >>> 2 >>> 0]
		}, n = ss(e), e = Nr(0), t = n.createPipelineLayout(t), Kn[e >>> 0] = t, e;
	}
	function fr(e, t) {
		e >>>= 0, t >>>= 0, t = {
			type: ms[(M(), S)[t + 12 >>> 2 >>> 0]],
			count: (M(), F)[t + 16 >>> 2 >>> 0]
		};
		var n = ss(e);
		return e = $r(0), t = n.createQuerySet(t), Kn[e >>> 0] = t, e;
	}
	function mr(e, t) {
		return us(ss(e >>> 0).adapterInfo, t >>> 0), 1;
	}
	var gr = {
		"core-features-and-limits": 1,
		"depth-clip-control": 2,
		"depth32float-stencil8": 3,
		"texture-compression-bc": 4,
		"texture-compression-bc-sliced-3d": 5,
		"texture-compression-etc2": 6,
		"texture-compression-astc": 7,
		"texture-compression-astc-sliced-3d": 8,
		"timestamp-query": 9,
		"indirect-first-instance": 10,
		"shader-f16": 11,
		"rg11b10ufloat-renderable": 12,
		"bgra8unorm-storage": 13,
		"float32-filterable": 14,
		"float32-blendable": 15,
		"clip-distances": 16,
		"dual-source-blending": 17,
		subgroups: 18,
		"texture-formats-tier1": 19,
		"texture-formats-tier2": 20,
		"primitive-index": 21,
		"texture-component-swizzle": 22,
		"subgroup-size-control": 23,
		"chromium-experimental-unorm16-texture-formats": 327692,
		"chromium-experimental-multi-draw-indirect": 327729,
		"chromium-experimental-subgroup-matrix": 327732
	};
	function wr(e, t) {
		t >>>= 0;
		var n = ss(e >>> 0);
		e = Sr(4 * n.features.size);
		var s = 0, r = 0;
		for (let a of n.features) 0 <= (n = gr[a]) && ((M(), S)[e + s >>> 2 >>> 0] = n, s += 4, r++);
		(M(), F)[t + 4 >>> 2 >>> 0] = e, (M(), F)[t >>> 2 >>> 0] = r;
	}
	function yr(e, t) {
		return cs(ss(e >>> 0).limits, t >>> 0), 1;
	}
	function br(e, t) {
		ss(e >>> 0).pushErrorScope(_s[t]);
	}
	function xr(e, t, n) {
		t >>>= 0, n >>>= 0, e = ss(e >>> 0), t = Array.from((M(), S).subarray(n >>> 2 >>> 0, n + 4 * t >>> 2 >>> 0), (e) => ss(e)), e.submit(t);
	}
	function vr(e, t, n, s, r) {
		n = de(n), s >>>= 0, r >>>= 0, e = ss(e >>> 0), t = ss(t >>> 0), s = (M(), A).subarray(s >>> 0, s + r >>> 0), e.writeBuffer(t, n, s, 0, r);
	}
	r || function() {
		for (var e = t.numThreads - 1; e--;) oe();
		q.push(async () => {
			var e = async function() {
				if (!r) return Promise.all(Z.map(ae));
			}();
			j++, await e, 0 == --j && W && (e = W, W = null, e());
		});
	}(), r || (ie = new WebAssembly.Memory({
		initial: 256,
		maximum: 65536,
		shared: !0
	}), $()), t.wasmBinary && (d = t.wasmBinary), t.stackSave = () => ia(), t.stackRestore = (e) => aa(e), t.stackAlloc = (e) => oa(e), t.setValue = function(e, t, n = "i8") {
		switch (n.endsWith("*") && (n = "*"), n) {
			case "i1":
			case "i8":
				(M(), E)[e >>> 0] = t;
				break;
			case "i16":
				(M(), C)[e >>> 1 >>> 0] = t;
				break;
			case "i32":
				(M(), S)[e >>> 2 >>> 0] = t;
				break;
			case "i64":
				(M(), O)[e >>> 3 >>> 0] = BigInt(t);
				break;
			case "float":
				(M(), P)[e >>> 2 >>> 0] = t;
				break;
			case "double":
				(M(), I)[e >>> 3 >>> 0] = t;
				break;
			case "*":
				(M(), F)[e >>> 2 >>> 0] = t;
				break;
			default: D(`invalid type for setValue: ${n}`);
		}
	}, t.getValue = function(e, t = "i8") {
		switch (t.endsWith("*") && (t = "*"), t) {
			case "i1":
			case "i8": return (M(), E)[e >>> 0];
			case "i16": return (M(), C)[e >>> 1 >>> 0];
			case "i32": return (M(), S)[e >>> 2 >>> 0];
			case "i64": return (M(), O)[e >>> 3 >>> 0];
			case "float": return (M(), P)[e >>> 2 >>> 0];
			case "double": return (M(), I)[e >>> 3 >>> 0];
			case "*": return (M(), F)[e >>> 2 >>> 0];
			default: D(`invalid type for getValue: ${t}`);
		}
	}, t.UTF8ToString = Pe, t.stringToUTF8 = ht, t.lengthBytesUTF8 = pt;
	var Mr, kr, Er, Ar, Cr, Tr, Sr, Fr, Pr, Ir, Or, Lr, zr, Nr, $r, Br, Dr, Rr, Gr, Ur, Vr, qr, jr, Wr, Hr, Qr, Xr, Jr, Yr, Kr, Zr, ea, ta, na, sa, ra, aa, oa, ia, la, ca, ua, da, _a, ha, pa, fa, ma, ga, wa, ya, ba, xa, va, Ma, ka, Ea, Aa, Ca, Ta, Sa, Fa, Pa, Ia, Oa, La, za, Na, $a, Ba, Da, Ra, Ga, Ua, Va, qa, ja, Wa, Ha, Qa, Xa, Ja, Ya, Ka, Za, eo, to, no = [
		J,
		Y,
		Ee,
		Ie,
		Oe,
		Le,
		ze,
		Ne,
		$e,
		Be,
		De,
		Re,
		Ge,
		Ue,
		Ve,
		qe,
		Mn,
		kn,
		Cn,
		Gs,
		Us,
		Vs,
		qs,
		js,
		Ws,
		Qs
	], so = {
		1280444: (e, n, s, r, a) => {
			if (void 0 === t || !t.ed) return 1;
			if ((e = Pe(Number(e >>> 0))).startsWith("./") && (e = e.substring(2)), !(e = t.ed.get(e))) return 2;
			if (n = Number(n >>> 0), s = Number(s >>> 0), r = Number(r >>> 0), n + s > e.byteLength) return 3;
			try {
				let o = e.subarray(n, n + s);
				switch (a) {
					case 0:
						(M(), A).set(o, r >>> 0);
						break;
					case 1:
						t.pe ? t.pe(r, o) : t.Re(r, o);
						break;
					default: return 4;
				}
				return 0;
			} catch {
				return 4;
			}
		},
		1281268: (e, n, s) => {
			t.re(e, (M(), A).subarray(n >>> 0, n + s >>> 0));
		},
		1281332: () => t.Pe(),
		1281374: (e) => {
			t.qe(e);
		},
		1281411: () => typeof wasmOffsetConverter < "u"
	};
	function ro() {
		return typeof wasmOffsetConverter < "u";
	}
	function ao(e, t, n, s) {
		var r = ia();
		try {
			return xa(e, t, n, s);
		} catch (a) {
			if (aa(r), a !== a + 0) throw a;
			na(1, 0);
		}
	}
	function oo(e, t, n) {
		var s = ia();
		try {
			return wa(e, t, n);
		} catch (r) {
			if (aa(s), r !== r + 0) throw r;
			na(1, 0);
		}
	}
	function io(e) {
		var t = ia();
		try {
			pa(e);
		} catch (n) {
			if (aa(t), n !== n + 0) throw n;
			na(1, 0);
		}
	}
	function lo(e, t) {
		var n = ia();
		try {
			return ha(e, t);
		} catch (s) {
			if (aa(n), s !== s + 0) throw s;
			na(1, 0);
		}
	}
	function co(e, t, n) {
		var s = ia();
		try {
			_a(e, t, n);
		} catch (r) {
			if (aa(s), r !== r + 0) throw r;
			na(1, 0);
		}
	}
	function uo(e, t) {
		var n = ia();
		try {
			va(e, t);
		} catch (s) {
			if (aa(n), s !== s + 0) throw s;
			na(1, 0);
		}
	}
	function _o(e, t, n, s, r, a, o) {
		var i = ia();
		try {
			return ga(e, t, n, s, r, a, o);
		} catch (l) {
			if (aa(i), l !== l + 0) throw l;
			na(1, 0);
		}
	}
	function ho(e, t, n, s, r, a) {
		var o = ia();
		try {
			fa(e, t, n, s, r, a);
		} catch (i) {
			if (aa(o), i !== i + 0) throw i;
			na(1, 0);
		}
	}
	function po(e, t, n, s) {
		var r = ia();
		try {
			ba(e, t, n, s);
		} catch (a) {
			if (aa(r), a !== a + 0) throw a;
			na(1, 0);
		}
	}
	function fo(e, t, n, s, r, a, o) {
		var i = ia();
		try {
			ka(e, t, n, s, r, a, o);
		} catch (l) {
			if (aa(i), l !== l + 0) throw l;
			na(1, 0);
		}
	}
	function mo(e, t, n, s, r, a, o) {
		var i = ia();
		try {
			Ea(e, t, n, s, r, a, o);
		} catch (l) {
			if (aa(i), l !== l + 0) throw l;
			na(1, 0);
		}
	}
	function go(e, t, n, s, r, a, o, i) {
		var l = ia();
		try {
			za(e, t, n, s, r, a, o, i);
		} catch (c) {
			if (aa(l), c !== c + 0) throw c;
			na(1, 0);
		}
	}
	function wo(e, t, n, s, r, a, o, i, l, c, u, d) {
		var _ = ia();
		try {
			Aa(e, t, n, s, r, a, o, i, l, c, u, d);
		} catch (h) {
			if (aa(_), h !== h + 0) throw h;
			na(1, 0);
		}
	}
	function yo(e, t, n, s, r) {
		var a = ia();
		try {
			return Ma(e, t, n, s, r);
		} catch (o) {
			if (aa(a), o !== o + 0) throw o;
			na(1, 0);
		}
	}
	function bo(e, t, n, s, r, a) {
		var o = ia();
		try {
			Na(e, t, n, s, r, a);
		} catch (i) {
			if (aa(o), i !== i + 0) throw i;
			na(1, 0);
		}
	}
	function xo(e, t, n, s, r) {
		var a = ia();
		try {
			ma(e, t, n, s, r);
		} catch (o) {
			if (aa(a), o !== o + 0) throw o;
			na(1, 0);
		}
	}
	function vo(e, t, n, s, r, a, o, i) {
		var l = ia();
		try {
			ya(e, t, n, s, r, a, o, i);
		} catch (c) {
			if (aa(l), c !== c + 0) throw c;
			na(1, 0);
		}
	}
	function Mo(e) {
		var t = ia();
		try {
			return $a(e);
		} catch (n) {
			if (aa(t), n !== n + 0) throw n;
			na(1, 0);
		}
	}
	function ko(e, t, n, s, r, a, o, i, l) {
		var c = ia();
		try {
			Ta(e, t, n, s, r, a, o, i, l);
		} catch (u) {
			if (aa(c), u !== u + 0) throw u;
			na(1, 0);
		}
	}
	function Eo(e, t, n) {
		var s = ia();
		try {
			return Ba(e, t, n);
		} catch (r) {
			if (aa(s), r !== r + 0) throw r;
			na(1, 0);
		}
	}
	function Ao(e, t) {
		var n = ia();
		try {
			return Ja(e, t);
		} catch (s) {
			if (aa(n), s !== s + 0) throw s;
			return na(1, 0), 0n;
		}
	}
	function Co(e, t, n, s) {
		var r = ia();
		try {
			return Da(e, t, n, s);
		} catch (a) {
			if (aa(r), a !== a + 0) throw a;
			na(1, 0);
		}
	}
	function To(e) {
		var t = ia();
		try {
			return Ca(e);
		} catch (n) {
			if (aa(t), n !== n + 0) throw n;
			return na(1, 0), 0n;
		}
	}
	function So(e, t, n, s) {
		var r = ia();
		try {
			return Ra(e, t, n, s);
		} catch (a) {
			if (aa(r), a !== a + 0) throw a;
			na(1, 0);
		}
	}
	function Fo(e, t, n, s, r) {
		var a = ia();
		try {
			return Ga(e, t, n, s, r);
		} catch (o) {
			if (aa(a), o !== o + 0) throw o;
			na(1, 0);
		}
	}
	function Po(e, t, n, s, r, a) {
		var o = ia();
		try {
			return Ua(e, t, n, s, r, a);
		} catch (i) {
			if (aa(o), i !== i + 0) throw i;
			na(1, 0);
		}
	}
	function Io(e, t, n, s, r, a) {
		var o = ia();
		try {
			return Oa(e, t, n, s, r, a);
		} catch (i) {
			if (aa(o), i !== i + 0) throw i;
			na(1, 0);
		}
	}
	function Oo(e, t, n, s, r, a) {
		var o = ia();
		try {
			return Va(e, t, n, s, r, a);
		} catch (i) {
			if (aa(o), i !== i + 0) throw i;
			na(1, 0);
		}
	}
	function Lo(e, t, n, s, r, a, o, i) {
		var l = ia();
		try {
			return La(e, t, n, s, r, a, o, i);
		} catch (c) {
			if (aa(l), c !== c + 0) throw c;
			na(1, 0);
		}
	}
	function zo(e, t, n, s, r) {
		var a = ia();
		try {
			return qa(e, t, n, s, r);
		} catch (o) {
			if (aa(a), o !== o + 0) throw o;
			return na(1, 0), 0n;
		}
	}
	function No(e, t, n, s) {
		var r = ia();
		try {
			return ja(e, t, n, s);
		} catch (a) {
			if (aa(r), a !== a + 0) throw a;
			na(1, 0);
		}
	}
	function $o(e, t, n, s) {
		var r = ia();
		try {
			return Wa(e, t, n, s);
		} catch (a) {
			if (aa(r), a !== a + 0) throw a;
			na(1, 0);
		}
	}
	function Bo(e, t, n, s, r, a, o, i, l, c, u, d) {
		var _ = ia();
		try {
			return Ha(e, t, n, s, r, a, o, i, l, c, u, d);
		} catch (h) {
			if (aa(_), h !== h + 0) throw h;
			na(1, 0);
		}
	}
	function Do(e, t, n, s, r, a, o, i, l, c, u) {
		var d = ia();
		try {
			Qa(e, t, n, s, r, a, o, i, l, c, u);
		} catch (_) {
			if (aa(d), _ !== _ + 0) throw _;
			na(1, 0);
		}
	}
	function Ro(e, t, n, s, r, a, o, i, l, c, u, d, _, h, p, f) {
		var m = ia();
		try {
			Xa(e, t, n, s, r, a, o, i, l, c, u, d, _, h, p, f);
		} catch (g) {
			if (aa(m), g !== g + 0) throw g;
			na(1, 0);
		}
	}
	function Go(e, t, n) {
		var s = ia();
		try {
			return Fa(e, t, n);
		} catch (r) {
			if (aa(s), r !== r + 0) throw r;
			return na(1, 0), 0n;
		}
	}
	function Uo(e, t, n) {
		var s = ia();
		try {
			return Sa(e, t, n);
		} catch (r) {
			if (aa(s), r !== r + 0) throw r;
			na(1, 0);
		}
	}
	function Vo(e, t, n) {
		var s = ia();
		try {
			return Pa(e, t, n);
		} catch (r) {
			if (aa(s), r !== r + 0) throw r;
			na(1, 0);
		}
	}
	function qo(e, t, n, s) {
		var r = ia();
		try {
			Ia(e, t, n, s);
		} catch (a) {
			if (aa(r), a !== a + 0) throw a;
			na(1, 0);
		}
	}
	function jo() {
		if (0 < j) W = jo;
		else if (r) p?.(t), B();
		else {
			for (var e = q; 0 < e.length;) e.shift()(t);
			0 < j ? W = jo : (t.calledRun = !0, x || (B(), p?.(t)));
		}
	}
	return r || (to = await G(), jo()), t.PTR_SIZE = 4, t.webgpuInit = (e) => {
		let n, s, r = /* @__PURE__ */ new WeakMap(), a = 1;
		t.webgpuRegisterDevice = (e) => {
			if (void 0 !== s) throw Error("another WebGPU EP inference session is being created.");
			if (e) {
				var t = r.get(e);
				if (!t) {
					let n = ((e, t = 0) => {
						var n = Rr(t);
						return t = Dr(t, n), Kn[n >>> 0] = e.queue, Kn[t >>> 0] = e, t;
					})(e, t = Er());
					t = [
						a++,
						t,
						n
					], r.set(e, t);
				}
				return n = e, s = t[0], t;
			}
			n = void 0, s = 0;
		};
		let o = /* @__PURE__ */ new Map();
		t.webgpuOnCreateSession = (t) => {
			if (void 0 !== s) {
				var r = s;
				if (s = void 0, t) {
					let s = Ar(r);
					o.set(t, s), 0 === r && e(n ?? ss(s));
				}
				n = void 0;
			}
		}, t.webgpuOnReleaseSession = (e) => {
			o.delete(e);
		};
		let i = Symbol("gpuBufferMetadata");
		t.webgpuRegisterBuffer = (e, t, n) => {
			if (n) return e[i] = [n, NaN], n;
			if (n = e[i]) return n[1]++, n[0];
			if (void 0 === (t = o.get(t))) throw Error("Invalid session handle passed to webgpuRegisterBuffer");
			return t = ((e, t = 0) => ("unmapped" === e.mapState || D(), t = Br(t), Kn[t >>> 0] = e, t))(e, t), e[i] = [t, 1], t;
		}, t.webgpuUnregisterBuffer = (e) => {
			let t = e[i];
			if (!t) throw Error("Buffer is not registered");
			t[1]--, 0 === t[1] && (Fr(t[0]), delete e[i]);
		}, t.webgpuGetBuffer = (e) => ss(e), t.webgpuCreateDownloader = (e, t, n) => {
			if (void 0 === (n = o.get(n))) throw Error("Invalid session handle passed to webgpuRegisterBuffer");
			let s = ss(n), r = 16 * Math.ceil(Number(t) / 16);
			return async () => {
				let n = s.createBuffer({
					size: r,
					usage: 9
				});
				try {
					let a = s.createCommandEncoder();
					return a.copyBufferToBuffer(e, 0, n, 0, r), s.queue.submit([a.finish()]), await n.mapAsync(GPUMapMode.READ), n.getMappedRange().slice(0, t);
				} finally {
					n.destroy();
				}
			};
		}, t.pe = (e, t) => {
			var r = t.buffer;
			let a = t.byteOffset, o = t.byteLength;
			if (t = 16 * Math.ceil(Number(o) / 16), e = ss(e), !n) {
				var i = Ar(s);
				n = ss(i);
			}
			let l = (i = n.createBuffer({
				mappedAtCreation: !0,
				size: t,
				usage: 6
			})).getMappedRange();
			new Uint8Array(l).set(new Uint8Array(r, a, o)), i.unmap(), (r = n.createCommandEncoder()).copyBufferToBuffer(i, 0, e, 0, t), n.queue.submit([r.finish()]), i.destroy();
		};
	}, t.webnnInit = (e) => {
		let n = e[0];
		[t.Pe, t.qe, t.webnnEnsureTensor, t.re, t.webnnDownloadTensor, t.Oe, t.webnnEnableTraceEvent] = e.slice(1), t.webnnReleaseTensorId = t.qe, t.webnnUploadTensor = t.re, t.webnnRegisterMLContext = t.Oe, t.webnnOnRunStart = (e) => n.onRunStart(e), t.webnnOnRunEnd = n.onRunEnd.bind(n), t.webnnOnReleaseSession = (e) => {
			n.onReleaseSession(e);
		}, t.webnnCreateMLTensorDownloader = (e, t) => n.createMLTensorDownloader(e, t), t.webnnRegisterMLTensor = (e, t, s, r) => n.registerMLTensor(e, t, s, r), t.webnnCreateMLContext = (e) => n.createMLContext(e), t.webnnRegisterGraphInput = n.registerGraphInput.bind(n), t.webnnIsGraphInput = n.isGraphInput.bind(n), t.webnnRegisterGraphOutput = n.registerGraphOutput.bind(n), t.webnnIsGraphOutput = n.isGraphOutput.bind(n), t.webnnCreateTemporaryTensor = n.createTemporaryTensor.bind(n), t.webnnIsGraphInputOutputTypeSupported = n.isGraphInputOutputTypeSupported.bind(n);
	}, N ? t : new Promise((e, t) => {
		p = e, f = t;
	});
}
q(be, { default: () => ge });
var ve, Me, ke, Ee, Ae, Ce, Te, Se, Fe, Pe, Ie, Oe, Le, ze, Ne, $e, Be, De, Re, Ge, Ue, Ve, qe, je, We, He, Qe, Xe, Je, Ye, Ke, Ze, et, tt, nt, st, rt, at, ot, it, lt, ct, ut, dt, _t, ht, pt, ft, mt, gt, wt, yt, bt, xt, vt, Mt, kt, Et, At, Ct, Tt, St, Ft, Pt = V(() => {
	ge = xe, we = globalThis.self?.name?.startsWith("em-pthread"), we && xe();
}), It = V(() => {
	fe(), ve = typeof location > "u" ? void 0 : location.origin, Me = import.meta.url > "file:" && import.meta.url < "file;", ke = Me ? new URL(new URL("ort.webgpu.bundle.min.mjs", import.meta.url).href, ve).href : import.meta.url, Ee = () => {
		if (ke && !ke.startsWith("blob:")) return ke.substring(0, ke.lastIndexOf("/") + 1);
	}, Ae = (e, t) => {
		try {
			let n = t ?? ke;
			return (n ? new URL(e, n) : new URL(e)).origin === ve;
		} catch {
			return !1;
		}
	}, Ce = (e, t) => {
		let n = t ?? ke;
		try {
			return (n ? new URL(e, n) : new URL(e)).href;
		} catch {
			return;
		}
	}, Te = (e, t) => `${t ?? "./"}${e}`, Se = async (e) => {
		let t = await (await fetch(e, { credentials: "same-origin" })).blob();
		return URL.createObjectURL(t);
	}, Fe = async (e) => (await import(e)).default, Pe = (ye(), j(me)).default, Ie = async () => {
		if (!ke) throw new Error("Failed to load proxy worker: cannot determine the script source URL.");
		if (Ae(ke)) return [void 0, Pe()];
		let e = await Se(ke);
		return [e, Pe(e)];
	}, Oe = (Pt(), j(be)).default, Le = async (e, t, n, s) => {
		let r = Oe && !(e || t);
		if (r) if (ke) r = Ae(ke) || s && !n;
		else {
			if (!s || n) throw new Error("cannot determine the script source URL.");
			r = !0;
		}
		if (r) return [void 0, Oe];
		{
			let s = "ort-wasm-simd-threaded.asyncify.mjs", r = e ?? Ce(s, t), a = n && r && !Ae(r, t), o = a ? await Se(r) : r ?? Te(s, t);
			return [a ? o : void 0, await Fe(o)];
		}
	};
}), Ot = V(() => {
	It(), Ne = !1, $e = !1, Be = !1, De = () => {
		if (typeof SharedArrayBuffer > "u") return !1;
		try {
			return typeof MessageChannel < "u" && new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)), WebAssembly.validate(new Uint8Array([
				0,
				97,
				115,
				109,
				1,
				0,
				0,
				0,
				1,
				4,
				1,
				96,
				0,
				0,
				3,
				2,
				1,
				0,
				5,
				4,
				1,
				3,
				1,
				1,
				10,
				11,
				1,
				9,
				0,
				65,
				0,
				254,
				16,
				2,
				0,
				26,
				11
			]));
		} catch {
			return !1;
		}
	}, Re = () => {
		try {
			return WebAssembly.validate(new Uint8Array([
				0,
				97,
				115,
				109,
				1,
				0,
				0,
				0,
				1,
				4,
				1,
				96,
				0,
				0,
				3,
				2,
				1,
				0,
				10,
				30,
				1,
				28,
				0,
				65,
				0,
				253,
				15,
				253,
				12,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				253,
				186,
				1,
				26,
				11
			]));
		} catch {
			return !1;
		}
	}, Ge = () => {
		try {
			return WebAssembly.validate(new Uint8Array([
				0,
				97,
				115,
				109,
				1,
				0,
				0,
				0,
				1,
				5,
				1,
				96,
				0,
				1,
				123,
				3,
				2,
				1,
				0,
				10,
				19,
				1,
				17,
				0,
				65,
				1,
				253,
				15,
				65,
				2,
				253,
				15,
				65,
				3,
				253,
				15,
				253,
				147,
				2,
				11
			]));
		} catch {
			return !1;
		}
	}, Ue = async (e) => {
		if (Ne) return Promise.resolve();
		if ($e) throw new Error("multiple calls to 'initializeWebAssembly()' detected.");
		if (Be) throw new Error("previous call to 'initializeWebAssembly()' failed.");
		$e = !0;
		let t = e.initTimeout, n = e.numThreads;
		if (!1 !== e.simd) {
			if ("relaxed" === e.simd) {
				if (!Ge()) throw new Error("Relaxed WebAssembly SIMD is not supported in the current environment.");
			} else if (!Re()) throw new Error("WebAssembly SIMD is not supported in the current environment.");
		}
		let s = De();
		n > 1 && !s && (typeof self < "u" && !self.crossOriginIsolated && console.warn("env.wasm.numThreads is set to " + n + ", but this will not work unless you enable crossOriginIsolated mode. See https://web.dev/cross-origin-isolation-guide/ for more info."), console.warn("WebAssembly multi-threading is not supported in the current environment. Falling back to single-threading."), e.numThreads = n = 1);
		let r = e.wasmPaths, a = "string" == typeof r ? r : void 0, o = r?.mjs, i = o?.href ?? o, l = r?.wasm, c = l?.href ?? l, u = e.wasmBinary, [d, _] = await Le(i, a, n > 1, !!u || !!c), h = !1, p = [];
		if (t > 0 && p.push(new Promise((e) => {
			setTimeout(() => {
				h = !0, e();
			}, t);
		})), p.push(new Promise((e, t) => {
			let s = { numThreads: n };
			if (u) s.wasmBinary = u, s.locateFile = (e) => e;
			else if (c || a) s.locateFile = (e) => c ?? a + e;
			else if (i && 0 !== i.indexOf("blob:")) s.locateFile = (e) => new URL(e, i).href;
			else if (d) {
				let e = Ee();
				e && (s.locateFile = (t) => e + t);
			}
			_(s).then((t) => {
				$e = !1, Ne = !0, ze = t, e(), d && URL.revokeObjectURL(d);
			}, (e) => {
				$e = !1, Be = !0, t(e);
			});
		})), await Promise.race(p), h) throw new Error(`WebAssembly backend initializing failed due to timeout: ${t}ms`);
	}, Ve = () => {
		if (Ne && ze) return ze;
		throw new Error("WebAssembly is not initialized yet.");
	};
}), Lt = V(() => {
	Ot(), qe = (e, t) => {
		let n = Ve(), s = n.lengthBytesUTF8(e) + 1, r = n._malloc(s);
		return n.stringToUTF8(e, r, s), t.push(r), r;
	}, je = (e, t, n, s) => {
		if ("object" == typeof e && null !== e) {
			if (n.has(e)) throw new Error("Circular reference in options");
			n.add(e);
		}
		Object.entries(e).forEach(([e, r]) => {
			let a = t ? t + e : e;
			if ("object" == typeof r) je(r, a + ".", n, s);
			else if ("string" == typeof r || "number" == typeof r) s(a, r.toString());
			else {
				if ("boolean" != typeof r) throw new Error("Can't handle extra config type: " + typeof r);
				s(a, r ? "1" : "0");
			}
		});
	}, We = (e) => {
		let t = Ve(), n = t.stackSave();
		try {
			let n = t.PTR_SIZE, s = t.stackAlloc(2 * n);
			t._OrtGetLastError(s, s + n);
			let r = Number(t.getValue(s, 4 === n ? "i32" : "i64")), a = t.getValue(s + n, "*"), o = a ? t.UTF8ToString(a) : "";
			throw new Error(`${e} ERROR_CODE: ${r}, ERROR_MESSAGE: ${o}`);
		} finally {
			t.stackRestore(n);
		}
	};
}), zt = V(() => {
	Ot(), Lt(), He = (e) => {
		let t = Ve(), n = 0, s = [], r = e || {};
		try {
			if (void 0 === e?.logSeverityLevel) r.logSeverityLevel = 2;
			else if ("number" != typeof e.logSeverityLevel || !Number.isInteger(e.logSeverityLevel) || e.logSeverityLevel < 0 || e.logSeverityLevel > 4) throw new Error(`log severity level is not valid: ${e.logSeverityLevel}`);
			if (void 0 === e?.logVerbosityLevel) r.logVerbosityLevel = 0;
			else if ("number" != typeof e.logVerbosityLevel || !Number.isInteger(e.logVerbosityLevel)) throw new Error(`log verbosity level is not valid: ${e.logVerbosityLevel}`);
			void 0 === e?.terminate && (r.terminate = !1);
			let a = 0;
			return void 0 !== e?.tag && (a = qe(e.tag, s)), n = t._OrtCreateRunOptions(r.logSeverityLevel, r.logVerbosityLevel, !!r.terminate, a), 0 === n && We("Can't create run options."), void 0 !== e?.extra && je(e.extra, "", /* @__PURE__ */ new WeakSet(), (e, r) => {
				let a = qe(e, s), o = qe(r, s);
				0 !== t._OrtAddRunConfigEntry(n, a, o) && We(`Can't set a run config entry: ${e} - ${r}.`);
			}), [n, s];
		} catch (a) {
			throw 0 !== n && t._OrtReleaseRunOptions(n), s.forEach((e) => t._free(e)), a;
		}
	};
}), Nt = V(() => {
	Ot(), Lt(), Qe = (e) => {
		switch (e) {
			case "disabled": return 0;
			case "basic": return 1;
			case "extended": return 2;
			case "layout": return 3;
			case "all": return 99;
			default: throw new Error(`unsupported graph optimization level: ${e}`);
		}
	}, Xe = (e) => {
		switch (e) {
			case "sequential": return 0;
			case "parallel": return 1;
			default: throw new Error(`unsupported execution mode: ${e}`);
		}
	}, Je = (e) => {
		e.extra || (e.extra = {}), e.extra.session || (e.extra.session = {});
		let t = e.extra.session;
		t.use_ort_model_bytes_directly || (t.use_ort_model_bytes_directly = "1"), e.executionProviders && e.executionProviders.some((e) => "webgpu" === ("string" == typeof e ? e : e.name)) && (e.enableMemPattern = !1);
	}, Ye = (e, t, n, s) => {
		let r = qe(t, s), a = qe(n, s);
		0 !== Ve()._OrtAddSessionConfigEntry(e, r, a) && We(`Can't set a session config entry: ${t} - ${n}.`);
	}, Ke = (e, t, n, s) => {
		let r = qe(t, s), a = qe(n, s);
		e.push([r, a]);
	}, Ze = async (e, t, n) => {
		let s = t.executionProviders;
		for (let r of s) {
			let s = "string" == typeof r ? r : r.name, a = [];
			switch (s) {
				case "webnn":
					if (s = "WEBNN", Ye(e, "session.disable_quant_qdq", "1", n), Ye(e, "session.disable_qdq_constant_folding", "1", n), "string" != typeof r) {
						let t = r?.deviceType;
						t && Ye(e, "deviceType", t, n);
					}
					break;
				case "webgpu":
					{
						let e;
						if (s = "WebGPU", "string" != typeof r) {
							let s = r;
							if (s.device) {
								if (!(typeof GPUDevice < "u" && s.device instanceof GPUDevice)) throw new Error("Invalid GPU device set in WebGPU EP options.");
								e = s.device;
							}
							let { enableGraphCapture: o } = t;
							if ("boolean" == typeof o && o && Ke(a, "enableGraphCapture", "1", n), "string" == typeof s.preferredLayout && Ke(a, "preferredLayout", s.preferredLayout, n), s.forceCpuNodeNames) {
								let e = Array.isArray(s.forceCpuNodeNames) ? s.forceCpuNodeNames : [s.forceCpuNodeNames];
								Ke(a, "forceCpuNodeNames", e.join("\n"), n);
							}
							s.validationMode && Ke(a, "validationMode", s.validationMode, n), "boolean" == typeof s.enableMatmulFp32Accumulation && Ke(a, "enableMatmulFp32Accumulation", s.enableMatmulFp32Accumulation ? "1" : "0", n);
							for (let e of [
								"storageBufferCacheMode",
								"uniformBufferCacheMode",
								"queryResolveBufferCacheMode",
								"defaultBufferCacheMode"
							]) {
								let t = s[e];
								if (t) {
									if ("disabled" !== t && "lazyRelease" !== t && "simple" !== t && "bucket" !== t) throw new Error(`${e} must be one of 'disabled', 'lazyRelease', 'simple' or 'bucket': ${t}`);
									Ke(a, e, t, n);
								}
							}
						}
						let o = Ve().webgpuRegisterDevice(e);
						if (o) {
							let [e, t, s] = o;
							Ke(a, "deviceId", e.toString(), n), Ke(a, "webgpuInstance", t.toString(), n), Ke(a, "webgpuDevice", s.toString(), n);
						}
					}
					break;
				case "wasm":
				case "cpu": continue;
				default: throw new Error(`not supported execution provider: ${s}`);
			}
			let o = qe(s, n), i = a.length, l = 0, c = 0;
			if (i > 0) {
				l = Ve()._malloc(i * Ve().PTR_SIZE), n.push(l), c = Ve()._malloc(i * Ve().PTR_SIZE), n.push(c);
				for (let e = 0; e < i; e++) Ve().setValue(l + e * Ve().PTR_SIZE, a[e][0], "*"), Ve().setValue(c + e * Ve().PTR_SIZE, a[e][1], "*");
			}
			0 !== await Ve()._OrtAppendExecutionProvider(e, o, l, c, i) && We(`Can't append execution provider: ${s}.`);
		}
	}, et = async (e) => {
		let t = Ve(), n = 0, s = [], r = e || {};
		Je(r);
		try {
			let e = Qe(r.graphOptimizationLevel ?? "all"), a = Xe(r.executionMode ?? "sequential"), o = "string" == typeof r.logId ? qe(r.logId, s) : 0, i = r.logSeverityLevel ?? 2;
			if (!Number.isInteger(i) || i < 0 || i > 4) throw new Error(`log severity level is not valid: ${i}`);
			let l = r.logVerbosityLevel ?? 0;
			if (!Number.isInteger(l) || l < 0 || l > 4) throw new Error(`log verbosity level is not valid: ${l}`);
			let c = "string" == typeof r.optimizedModelFilePath ? qe(r.optimizedModelFilePath, s) : 0;
			if (n = t._OrtCreateSessionOptions(e, !!r.enableCpuMemArena, !!r.enableMemPattern, a, !!r.enableProfiling, 0, o, i, l, c), 0 === n && We("Can't create session options."), r.executionProviders && await Ze(n, r, s), void 0 !== r.enableGraphCapture) {
				if ("boolean" != typeof r.enableGraphCapture) throw new Error(`enableGraphCapture must be a boolean value: ${r.enableGraphCapture}`);
				Ye(n, "enableGraphCapture", r.enableGraphCapture.toString(), s);
			}
			if (r.freeDimensionOverrides) for (let [u, d] of Object.entries(r.freeDimensionOverrides)) {
				if ("string" != typeof u) throw new Error(`free dimension override name must be a string: ${u}`);
				if ("number" != typeof d || !Number.isInteger(d) || d < 0) throw new Error(`free dimension override value must be a non-negative integer: ${d}`);
				let e = qe(u, s);
				0 !== t._OrtAddFreeDimensionOverride(n, e, d) && We(`Can't set a free dimension override: ${u} - ${d}.`);
			}
			return void 0 !== r.extra && je(r.extra, "", /* @__PURE__ */ new WeakSet(), (e, t) => {
				Ye(n, e, t, s);
			}), [n, s];
		} catch (a) {
			throw 0 !== n && 0 !== t._OrtReleaseSessionOptions(n) && We("Can't release session options."), s.forEach((e) => t._free(e)), a;
		}
	};
}), $t = V(() => {
	tt = (e) => {
		switch (e) {
			case "int8": return 3;
			case "uint8": return 2;
			case "bool": return 9;
			case "int16": return 5;
			case "uint16": return 4;
			case "int32": return 6;
			case "uint32": return 12;
			case "float16": return 10;
			case "float32": return 1;
			case "float64": return 11;
			case "string": return 8;
			case "int64": return 7;
			case "uint64": return 13;
			case "int4": return 22;
			case "uint4": return 21;
			default: throw new Error(`unsupported data type: ${e}`);
		}
	}, nt = (e) => {
		switch (e) {
			case 3: return "int8";
			case 2: return "uint8";
			case 9: return "bool";
			case 5: return "int16";
			case 4: return "uint16";
			case 6: return "int32";
			case 12: return "uint32";
			case 10: return "float16";
			case 1: return "float32";
			case 11: return "float64";
			case 8: return "string";
			case 7: return "int64";
			case 13: return "uint64";
			case 22: return "int4";
			case 21: return "uint4";
			default: throw new Error(`unsupported data type: ${e}`);
		}
	}, st = (e, t) => {
		let n = [
			-1,
			4,
			1,
			1,
			2,
			2,
			4,
			8,
			-1,
			1,
			2,
			8,
			4,
			8,
			-1,
			-1,
			-1,
			-1,
			-1,
			-1,
			-1,
			.5,
			.5
		][e], s = "number" == typeof t ? t : t.reduce((e, t) => e * t, 1);
		return n > 0 ? Math.ceil(s * n) : void 0;
	}, rt = (e) => {
		switch (e) {
			case "float16": return typeof Float16Array < "u" ? Float16Array : Uint16Array;
			case "float32": return Float32Array;
			case "uint8":
			case "bool": return Uint8Array;
			case "int8": return Int8Array;
			case "uint16": return Uint16Array;
			case "int16": return Int16Array;
			case "int32": return Int32Array;
			case "float64": return Float64Array;
			case "uint32": return Uint32Array;
			case "int64": return BigInt64Array;
			case "uint64": return BigUint64Array;
			default: throw new Error(`unsupported type: ${e}`);
		}
	}, at = (e) => {
		switch (e) {
			case "verbose": return 0;
			case "info": return 1;
			case "warning": return 2;
			case "error": return 3;
			case "fatal": return 4;
			default: throw new Error(`unsupported logging level: ${e}`);
		}
	}, ot = (e) => "float32" === e || "float16" === e || "int32" === e || "int64" === e || "uint32" === e || "uint8" === e || "bool" === e || "uint4" === e || "int4" === e, it = (e) => "float32" === e || "float16" === e || "int32" === e || "int64" === e || "uint32" === e || "uint64" === e || "int8" === e || "uint8" === e || "bool" === e || "uint4" === e || "int4" === e, lt = (e) => {
		switch (e) {
			case "none": return 0;
			case "cpu": return 1;
			case "cpu-pinned": return 2;
			case "texture": return 3;
			case "gpu-buffer": return 4;
			case "ml-tensor": return 5;
			default: throw new Error(`unsupported data location: ${e}`);
		}
	};
}), Bt = V(() => {
	fe(), ct = async (e) => {
		if ("string" == typeof e) {
			let n = await fetch(e);
			if (!n.ok) throw new Error(`failed to load external data file: ${e}`);
			let s = n.headers.get("Content-Length"), r = s ? parseInt(s, 10) : 0;
			if (r < 1073741824) return new Uint8Array(await n.arrayBuffer());
			{
				if (!n.body) throw new Error(`failed to load external data file: ${e}, no response body.`);
				let s, a = n.body.getReader();
				try {
					s = new ArrayBuffer(r);
				} catch (t) {
					if (!(t instanceof RangeError)) throw t;
					{
						let e = Math.ceil(r / 65536);
						s = new WebAssembly.Memory({
							initial: e,
							maximum: e
						}).buffer;
					}
				}
				let o = 0;
				for (;;) {
					let { done: e, value: t } = await a.read();
					if (e) break;
					let n = t.byteLength;
					new Uint8Array(s, o, n).set(t), o += n;
				}
				return new Uint8Array(s, 0, r);
			}
		}
		return e instanceof Blob ? new Uint8Array(await e.arrayBuffer()) : e instanceof Uint8Array ? e : new Uint8Array(e);
	};
}), Dt = V(() => {
	$t(), ut = (e, t) => new (rt(t))(e);
}), Rt = V(() => {
	$t(), dt = (e, t) => {
		(/* @__PURE__ */ new Date()).toISOString();
	}, pt = (e, t) => {
		_t = e, ht = t;
	}, ft = (e, t) => {
		at(e) >= at(_t) && dt(0, "function" == typeof t && t());
	}, mt = (...e) => {
		ht && ft(...e);
	};
}), Gt = V(() => {
	$t(), Rt(), gt = /* @__PURE__ */ new Map([
		["float32", 32],
		["float16", 16],
		["int32", 32],
		["uint32", 32],
		["int64", 64],
		["uint64", 64],
		["int8", 8],
		["uint8", 8],
		["int4", 4],
		["uint4", 4]
	]), wt = (e, t) => {
		if ("int32" === t) return e;
		let n = gt.get(t);
		if (!n) throw new Error(`WebNN backend does not support data type: ${t}`);
		let s = n / 8;
		if (e.byteLength % s !== 0) throw new Error(`Invalid Uint8Array length - must be a multiple of ${s}.`);
		let r = e.byteLength / s, a = new (rt(t))(e.buffer, e.byteOffset, r);
		switch (t) {
			case "int64":
			case "uint64": {
				let e = new Int32Array(r);
				for (let t = 0; t < r; t++) {
					let n = a[t];
					if (n > 2147483647n || n < -2147483648n) throw new Error("Can not convert int64 data to int32 - value out of range.");
					e[t] = Number(n);
				}
				return new Uint8Array(e.buffer);
			}
			case "int8":
			case "uint8":
			case "uint32": {
				if ("uint32" === t && a.some((e) => e > 2147483647)) throw new Error("Can not convert uint32 data to int32 - value out of range.");
				let e = Int32Array.from(a, Number);
				return new Uint8Array(e.buffer);
			}
			default: throw new Error(`Unsupported data conversion from ${t} to 'int32'`);
		}
	}, yt = (e, t) => {
		if ("int32" === t) return e;
		if (e.byteLength % 4 != 0) throw new Error("Invalid Uint8Array length - must be a multiple of 4 (int32).");
		let n = e.byteLength / 4, s = new Int32Array(e.buffer, e.byteOffset, n);
		switch (t) {
			case "int64": {
				let e = BigInt64Array.from(s, BigInt);
				return new Uint8Array(e.buffer);
			}
			case "uint64": {
				if (s.some((e) => e < 0)) throw new Error("Can not convert int32 data to uin64 - negative value found.");
				let e = BigUint64Array.from(s, BigInt);
				return new Uint8Array(e.buffer);
			}
			case "int8": {
				if (s.some((e) => e < -128 || e > 127)) throw new Error("Can not convert int32 data to int8 - value out of range.");
				let e = Int8Array.from(s, Number);
				return new Uint8Array(e.buffer);
			}
			case "uint8":
				if (s.some((e) => e < 0 || e > 255)) throw new Error("Can not convert int32 data to uint8 - value out of range.");
				return Uint8Array.from(s, Number);
			case "uint32": {
				if (s.some((e) => e < 0)) throw new Error("Can not convert int32 data to uint32 - negative value found.");
				let e = Uint32Array.from(s, Number);
				return new Uint8Array(e.buffer);
			}
			default: throw new Error(`Unsupported data conversion from 'int32' to ${t}`);
		}
	}, bt = 1, xt = () => bt++, vt = /* @__PURE__ */ new Map([
		["int8", "int32"],
		["uint8", "int32"],
		["uint32", "int32"],
		["int64", "int32"]
	]), Mt = (e, t) => {
		let n = gt.get(e);
		if (!n) throw new Error(`WebNN backend does not support data type: ${e}`);
		return t.length > 0 ? Math.ceil(t.reduce((e, t) => e * t) * n / 8) : 0;
	}, kt = class {
		constructor(e) {
			this.isDataConverted = !1;
			let { sessionId: t, context: n, tensor: s, dataType: r, shape: a, fallbackDataType: o } = e;
			this.sessionId = t, this.mlContext = n, this.mlTensor = s, this.dataType = r, this.tensorShape = a, this.fallbackDataType = o;
		}
		get tensor() {
			return this.mlTensor;
		}
		get type() {
			return this.dataType;
		}
		get fallbackType() {
			return this.fallbackDataType;
		}
		get shape() {
			return this.tensorShape;
		}
		get byteLength() {
			return Mt(this.dataType, this.tensorShape);
		}
		destroy() {
			mt("verbose", () => "[WebNN] TensorWrapper.destroy"), this.mlTensor.destroy();
		}
		write(e) {
			this.mlContext.writeTensor(this.mlTensor, e);
		}
		async read(e) {
			if (this.fallbackDataType) {
				let t = await this.mlContext.readTensor(this.mlTensor), n = yt(new Uint8Array(t), this.dataType);
				return e ? void (e instanceof ArrayBuffer ? new Uint8Array(e) : new Uint8Array(e.buffer, e.byteOffset, e.byteLength)).set(n) : new Uint8Array(n).buffer;
			}
			return e ? this.mlContext.readTensor(this.mlTensor, e) : this.mlContext.readTensor(this.mlTensor);
		}
		canReuseTensor(e, t, n) {
			return this.mlContext === e && this.dataType === t && this.tensorShape.length === n.length && this.tensorShape.every((e, t) => e === n[t]);
		}
		setIsDataConverted(e) {
			this.isDataConverted = e;
		}
	}, Et = class {
		constructor(e, t) {
			this.tensorManager = e, this.wrapper = t;
		}
		get tensorWrapper() {
			return this.wrapper;
		}
		releaseTensor() {
			this.tensorWrapper && (this.tensorManager.releaseTensor(this.tensorWrapper), this.wrapper = void 0);
		}
		async ensureTensor(e, t, n, s) {
			let r, a = this.tensorManager.getMLContext(e), o = this.tensorManager.getMLOpSupportLimits(e);
			if (!o?.input.dataTypes.includes(t)) {
				if (r = vt.get(t), !r || !o?.input.dataTypes.includes(r)) throw new Error(`WebNN backend does not support data type: ${t}`);
				mt("verbose", () => `[WebNN] TensorIdTracker.ensureTensor: fallback dataType from ${t} to ${r}`);
			}
			if (this.wrapper) {
				if (this.wrapper.canReuseTensor(a, t, n)) return this.wrapper.tensor;
				if (s) {
					if (this.wrapper.byteLength !== Mt(t, n)) throw new Error("Unable to copy data to tensor with different size.");
					this.activeUpload = new Uint8Array(await this.wrapper.read());
				}
				this.tensorManager.releaseTensor(this.wrapper);
			}
			let i = typeof MLTensorUsage > "u" ? void 0 : MLTensorUsage.READ | MLTensorUsage.WRITE;
			return this.wrapper = await this.tensorManager.getCachedTensor(e, t, n, i, !0, !0, r), s && this.activeUpload && (this.wrapper.write(this.activeUpload), this.activeUpload = void 0), this.wrapper.tensor;
		}
		upload(e) {
			let t = e;
			if (this.wrapper) {
				if (this.wrapper.fallbackType) {
					if ("int32" !== this.wrapper.fallbackType) throw new Error(`Unsupported fallback data type: ${this.wrapper.fallbackType}`);
					t = wt(e, this.wrapper.type), this.wrapper.setIsDataConverted(!0);
				}
				if (e.byteLength === this.wrapper.byteLength) return void this.wrapper.write(t);
				mt("verbose", () => "Data size does not match tensor size. Releasing tensor."), this.releaseTensor();
			}
			this.activeUpload ? this.activeUpload.set(t) : this.activeUpload = new Uint8Array(t);
		}
		async download(e) {
			if (this.activeUpload) {
				let t = this.wrapper?.isDataConverted ? yt(this.activeUpload, this.wrapper?.type) : this.activeUpload;
				return e ? void (e instanceof ArrayBuffer ? new Uint8Array(e).set(t) : new Uint8Array(e.buffer, e.byteOffset, e.byteLength).set(t)) : t.buffer;
			}
			if (!this.wrapper) throw new Error("Tensor has not been created.");
			return e ? this.wrapper.read(e) : this.wrapper.read();
		}
	}, At = class {
		constructor(e) {
			this.backend = e, this.tensorTrackersById = /* @__PURE__ */ new Map(), this.freeTensors = [], this.externalTensors = /* @__PURE__ */ new Set();
		}
		getMLContext(e) {
			let t = this.backend.getMLContext(e);
			if (!t) throw new Error("MLContext not found for session.");
			return t;
		}
		getMLOpSupportLimits(e) {
			return this.backend.getMLOpSupportLimits(e);
		}
		reserveTensorId() {
			let e = xt();
			return this.tensorTrackersById.set(e, new Et(this)), e;
		}
		releaseTensorId(e) {
			let t = this.tensorTrackersById.get(e);
			t && (this.tensorTrackersById.delete(e), t.tensorWrapper && this.releaseTensor(t.tensorWrapper));
		}
		async ensureTensor(e, t, n, s, r) {
			mt("verbose", () => `[WebNN] TensorManager.ensureTensor {tensorId: ${t}, dataType: ${n}, shape: ${s}, copyOld: ${r}}`);
			let a = this.tensorTrackersById.get(t);
			if (!a) throw new Error("Tensor not found.");
			return a.ensureTensor(e, n, s, r);
		}
		upload(e, t) {
			let n = this.tensorTrackersById.get(e);
			if (!n) throw new Error("Tensor not found.");
			n.upload(t);
		}
		async download(e, t) {
			mt("verbose", () => `[WebNN] TensorManager.download {tensorId: ${e}, dstBuffer: ${t?.byteLength}}`);
			let n = this.tensorTrackersById.get(e);
			if (!n) throw new Error("Tensor not found.");
			return n.download(t);
		}
		releaseTensorsForSession(e) {
			for (let t of this.freeTensors) t.sessionId === e && t.destroy();
			this.freeTensors = this.freeTensors.filter((t) => t.sessionId !== e);
		}
		registerTensor(e, t, n, s) {
			let r = this.getMLContext(e), a = xt(), o = new kt({
				sessionId: e,
				context: r,
				tensor: t,
				dataType: n,
				shape: s
			});
			return this.tensorTrackersById.set(a, new Et(this, o)), this.externalTensors.add(o), a;
		}
		async getCachedTensor(e, t, n, s, r, a, o) {
			let i = this.getMLContext(e);
			for (let [c, u] of this.freeTensors.entries()) if (u.canReuseTensor(i, t, n)) {
				mt("verbose", () => `[WebNN] Reusing tensor {dataType: ${t}, ${o ? `fallbackDataType: ${o},` : ""} shape: ${n}`);
				let s = this.freeTensors.splice(c, 1)[0];
				return s.sessionId = e, s;
			}
			mt("verbose", () => `[WebNN] MLContext.createTensor {dataType: ${t}, ${o ? `fallbackDataType: ${o},` : ""} shape: ${n}}`);
			let l = await i.createTensor({
				dataType: o ?? t,
				shape: n,
				dimensions: n,
				usage: s,
				writable: r,
				readable: a
			});
			return new kt({
				sessionId: e,
				context: i,
				tensor: l,
				dataType: t,
				shape: n,
				fallbackDataType: o
			});
		}
		releaseTensor(e) {
			this.externalTensors.has(e) && this.externalTensors.delete(e), this.freeTensors.push(e);
		}
	}, Ct = (...e) => new At(...e);
}), Ut = {};
q(Ut, { WebNNBackend: () => Ft });
var Vt, qt, jt, Wt, Ht, Qt, Xt, Jt, Yt, Kt, Zt, en, tn, nn, sn, rn, an, on, ln, cn, un, dn, _n, hn, pn, fn, mn, gn, wn, yn, bn, xn, vn, Mn, kn, En, An, Cn = V(() => {
	$t(), Ot(), Dt(), Gt(), Rt(), Tt = /* @__PURE__ */ new Map([
		[1, "float32"],
		[10, "float16"],
		[6, "int32"],
		[12, "uint32"],
		[7, "int64"],
		[13, "uint64"],
		[22, "int4"],
		[21, "uint4"],
		[3, "int8"],
		[2, "uint8"],
		[9, "uint8"]
	]), St = (e, t) => {
		if (e === t) return !0;
		if (void 0 === e || void 0 === t) return !1;
		let n = Object.keys(e).sort(), s = Object.keys(t).sort();
		return n.length === s.length && n.every((n, r) => n === s[r] && e[n] === t[n]);
	}, Ft = class {
		constructor(e) {
			this.tensorManager = Ct(this), this.mlContextBySessionId = /* @__PURE__ */ new Map(), this.sessionIdsByMLContext = /* @__PURE__ */ new Map(), this.mlContextCache = [], this.sessionGraphInputs = /* @__PURE__ */ new Map(), this.sessionGraphOutputs = /* @__PURE__ */ new Map(), this.temporaryGraphInputs = [], this.temporaryGraphOutputs = [], this.temporarySessionTensorIds = /* @__PURE__ */ new Map(), this.mlOpSupportLimitsBySessionId = /* @__PURE__ */ new Map(), pt(e.logLevel, !!e.debug);
		}
		get currentSessionId() {
			if (void 0 === this.activeSessionId) throw new Error("No active session");
			return this.activeSessionId;
		}
		onRunStart(e) {
			mt("verbose", () => `[WebNN] onRunStart {sessionId: ${e}}`), this.activeSessionId = e;
		}
		onRunEnd(e) {
			mt("verbose", () => `[WebNN] onRunEnd {sessionId: ${e}}`);
			let t = this.temporarySessionTensorIds.get(e);
			if (t) {
				for (let e of t) mt("verbose", () => `[WebNN] releasing temporary tensor {tensorId: ${e}}`), this.tensorManager.releaseTensorId(e);
				this.temporarySessionTensorIds.delete(e), this.activeSessionId = void 0;
			}
		}
		async createMLContext(e) {
			if (e instanceof GPUDevice) {
				let t = this.mlContextCache.findIndex((t) => t.gpuDevice === e);
				if (-1 !== t) return this.mlContextCache[t].mlContext;
				{
					let t = await navigator.ml.createContext(e);
					return this.mlContextCache.push({
						gpuDevice: e,
						mlContext: t
					}), t;
				}
			}
			if (void 0 === e) {
				let e = this.mlContextCache.findIndex((e) => void 0 === e.options && void 0 === e.gpuDevice);
				if (-1 !== e) return this.mlContextCache[e].mlContext;
				{
					let e = await navigator.ml.createContext();
					return this.mlContextCache.push({ mlContext: e }), e;
				}
			}
			let t = this.mlContextCache.findIndex((t) => St(t.options, e));
			if (-1 !== t) return this.mlContextCache[t].mlContext;
			{
				let t = await navigator.ml.createContext(e);
				return this.mlContextCache.push({
					options: e,
					mlContext: t
				}), t;
			}
		}
		registerMLContext(e, t) {
			this.mlContextBySessionId.set(e, t);
			let n = this.sessionIdsByMLContext.get(t);
			n || (n = /* @__PURE__ */ new Set(), this.sessionIdsByMLContext.set(t, n)), n.add(e), this.mlOpSupportLimitsBySessionId.has(e) || this.mlOpSupportLimitsBySessionId.set(e, t.opSupportLimits()), this.temporaryGraphInputs.length > 0 && (this.sessionGraphInputs.set(e, this.temporaryGraphInputs), this.temporaryGraphInputs = []), this.temporaryGraphOutputs.length > 0 && (this.sessionGraphOutputs.set(e, this.temporaryGraphOutputs), this.temporaryGraphOutputs = []);
		}
		onReleaseSession(e) {
			this.sessionGraphInputs.delete(e), this.sessionGraphOutputs.delete(e);
			let t = this.mlContextBySessionId.get(e);
			if (!t) return;
			this.tensorManager.releaseTensorsForSession(e), this.mlContextBySessionId.delete(e), this.mlOpSupportLimitsBySessionId.delete(e);
			let n = this.sessionIdsByMLContext.get(t);
			if (n.delete(e), 0 === n.size) {
				this.sessionIdsByMLContext.delete(t);
				let e = this.mlContextCache.findIndex((e) => e.mlContext === t);
				-1 !== e && this.mlContextCache.splice(e, 1);
			}
		}
		getMLContext(e) {
			return this.mlContextBySessionId.get(e);
		}
		getMLOpSupportLimits(e) {
			return this.mlOpSupportLimitsBySessionId.get(e);
		}
		reserveTensorId() {
			return this.tensorManager.reserveTensorId();
		}
		releaseTensorId(e) {
			mt("verbose", () => `[WebNN] releaseTensorId {tensorId: ${e}}`), this.tensorManager.releaseTensorId(e);
		}
		async ensureTensor(e, t, n, s, r) {
			let a = Tt.get(n);
			if (!a) throw new Error(`Unsupported ONNX data type: ${n}`);
			return this.tensorManager.ensureTensor(e ?? this.currentSessionId, t, a, s, r);
		}
		async createTemporaryTensor(e, t, n) {
			mt("verbose", () => `[WebNN] createTemporaryTensor {onnxDataType: ${t}, shape: ${n}}`);
			let s = Tt.get(t);
			if (!s) throw new Error(`Unsupported ONNX data type: ${t}`);
			let r = this.tensorManager.reserveTensorId();
			await this.tensorManager.ensureTensor(e, r, s, n, !1);
			let a = this.temporarySessionTensorIds.get(e);
			return a ? a.push(r) : this.temporarySessionTensorIds.set(e, [r]), r;
		}
		uploadTensor(e, t) {
			if (!Ve().shouldTransferToMLTensor) throw new Error("Trying to upload to a MLTensor while shouldTransferToMLTensor is false");
			mt("verbose", () => `[WebNN] uploadTensor {tensorId: ${e}, data: ${t.byteLength}}`), this.tensorManager.upload(e, t);
		}
		async downloadTensor(e, t) {
			return this.tensorManager.download(e, t);
		}
		createMLTensorDownloader(e, t) {
			return async () => {
				let n = await this.tensorManager.download(e);
				return ut(n, t);
			};
		}
		registerMLTensor(e, t, n, s) {
			let r = Tt.get(n);
			if (!r) throw new Error(`Unsupported ONNX data type: ${n}`);
			let a = this.tensorManager.registerTensor(e, t, r, s);
			return mt("verbose", () => `[WebNN] registerMLTensor {tensor: ${t}, dataType: ${r}, dimensions: ${s}} -> {tensorId: ${a}}`), a;
		}
		registerGraphInput(e) {
			this.temporaryGraphInputs.push(e);
		}
		registerGraphOutput(e) {
			this.temporaryGraphOutputs.push(e);
		}
		isGraphInput(e, t) {
			let n = this.sessionGraphInputs.get(e);
			return !!n && n.includes(t);
		}
		isGraphOutput(e, t) {
			let n = this.sessionGraphOutputs.get(e);
			return !!n && n.includes(t);
		}
		isGraphInputOutputTypeSupported(e, t, n = !0) {
			let s = Tt.get(tt(t)), r = this.mlOpSupportLimitsBySessionId.get(e);
			return !(typeof s > "u" || (n ? !r?.input.dataTypes.includes(s) : !r?.output.dataTypes.includes(s)));
		}
		flush() {}
	};
}), Tn = V(() => {
	pe(), zt(), Nt(), $t(), Ot(), Lt(), Bt(), Vt = (e, t) => {
		0 !== Ve()._OrtInit(e, t) && We("Can't initialize onnxruntime.");
	}, qt = async (e) => {
		Vt(e.wasm.numThreads, at(e.logLevel));
	}, jt = async (e, t) => {
		Ve().asyncInit?.();
		let n = e.webgpu.adapter;
		if ("webgpu" === t) {
			if (typeof navigator > "u" || !navigator.gpu) throw new Error("WebGPU is not supported in current environment");
			if (n) {
				if ("object" != typeof n.limits || "object" != typeof n.features || "function" != typeof n.requestDevice) throw new Error("Invalid GPU adapter set in `env.webgpu.adapter`. It must be a GPUAdapter object.");
			} else {
				let t = e.webgpu.powerPreference;
				if (void 0 !== t && "low-power" !== t && "high-performance" !== t) throw new Error(`Invalid powerPreference setting: "${t}"`);
				let s = e.webgpu.forceFallbackAdapter;
				if (void 0 !== s && "boolean" != typeof s) throw new Error(`Invalid forceFallbackAdapter setting: "${s}"`);
				if (n = await navigator.gpu.requestAdapter({
					powerPreference: t,
					forceFallbackAdapter: s
				}), !n) throw new Error("Failed to get GPU adapter. You may need to enable flag \"--enable-unsafe-webgpu\" if you are using Chrome.");
			}
		}
		if ("webnn" === t && (typeof navigator > "u" || !navigator.ml)) throw new Error("WebNN is not supported in current environment");
		if ("webgpu" === t && Ve().webgpuInit((t) => {
			e.webgpu.device = t;
		}), "webnn" === t) {
			let t = new (Cn(), j(Ut)).WebNNBackend(e);
			Ve().webnnInit([
				t,
				() => t.reserveTensorId(),
				(e) => t.releaseTensorId(e),
				async (e, n, s, r, a) => t.ensureTensor(e, n, s, r, a),
				(e, n) => {
					t.uploadTensor(e, n);
				},
				async (e, n) => t.downloadTensor(e, n),
				(e, n) => t.registerMLContext(e, n),
				!!e.trace
			]);
		}
	}, Wt = /* @__PURE__ */ new Map(), Ht = (e) => {
		let t = Ve(), n = t.stackSave();
		try {
			let n = t.PTR_SIZE, s = t.stackAlloc(2 * n);
			0 !== t._OrtGetInputOutputCount(e, s, s + n) && We("Can't get session input/output count.");
			let r = 4 === n ? "i32" : "i64";
			return [Number(t.getValue(s, r)), Number(t.getValue(s + n, r))];
		} finally {
			t.stackRestore(n);
		}
	}, Qt = (e, t) => {
		let n = Ve(), s = n.stackSave(), r = 0;
		try {
			let s = n.PTR_SIZE, a = n.stackAlloc(2 * s);
			0 !== n._OrtGetInputOutputMetadata(e, t, a, a + s) && We("Can't get session input/output metadata.");
			let o = Number(n.getValue(a, "*"));
			r = Number(n.getValue(a + s, "*"));
			let i = n.HEAP32[r / 4];
			if (0 === i) return [o, 0];
			let l = n.HEAPU32[r / 4 + 1], c = [];
			for (let e = 0; e < l; e++) {
				let t = Number(n.getValue(r + 8 + e * s, "*"));
				c.push(0 !== t ? n.UTF8ToString(t) : Number(n.getValue(r + 8 + (e + l) * s, "*")));
			}
			return [
				o,
				i,
				c
			];
		} finally {
			n.stackRestore(s), 0 !== r && n._OrtFree(r);
		}
	}, Xt = (e) => {
		let t = Ve(), n = t._malloc(e.byteLength);
		if (0 === n) throw new Error(`Can't create a session. failed to allocate a buffer of size ${e.byteLength}.`);
		return t.HEAPU8.set(e, n), [n, e.byteLength];
	}, Jt = async (e, t) => {
		let n, s, r = Ve();
		Array.isArray(e) ? [n, s] = e : e.buffer === r.HEAPU8.buffer ? [n, s] = [e.byteOffset, e.byteLength] : [n, s] = Xt(e);
		let a = 0, o = 0, i = 0, l = [], c = [], u = [];
		try {
			if ([o, l] = await et(t), t?.externalData && r.mountExternalData) {
				let e = [];
				for (let n of t.externalData) {
					let t = "string" == typeof n ? n : n.path, s = "string" == typeof n ? n : n.data;
					e.push(ct(s).then((e) => {
						r.mountExternalData(t, e);
					}));
				}
				await Promise.all(e);
			}
			for (let n of t?.executionProviders ?? []) if ("webnn" === ("string" == typeof n ? n : n.name)) {
				if (r.shouldTransferToMLTensor = !1, "string" != typeof n) {
					let e = n, t = e?.context, s = e?.gpuDevice, a = e?.deviceType, o = e?.powerPreference;
					r.currentContext = t || (s ? await r.webnnCreateMLContext(s) : await r.webnnCreateMLContext({
						deviceType: a,
						powerPreference: o
					}));
				} else r.currentContext = await r.webnnCreateMLContext();
				break;
			}
			a = await r._OrtCreateSession(n, s, o), r.webgpuOnCreateSession?.(a), 0 === a && We("Can't create a session."), r.jsepOnCreateSession?.(), r.currentContext && (r.webnnRegisterMLContext(a, r.currentContext), r.currentContext = void 0, r.shouldTransferToMLTensor = !0);
			let [e, d] = Ht(a), _ = !!t?.enableGraphCapture, h = [], p = [], f = [], m = [], g = [];
			for (let t = 0; t < e; t++) {
				let [e, n, s] = Qt(a, t);
				0 === e && We("Can't get an input name."), c.push(e);
				let o = r.UTF8ToString(e);
				h.push(o), f.push(0 === n ? {
					name: o,
					isTensor: !1
				} : {
					name: o,
					isTensor: !0,
					type: nt(n),
					shape: s
				});
			}
			for (let n = 0; n < d; n++) {
				let [s, o, i] = Qt(a, n + e);
				0 === s && We("Can't get an output name."), u.push(s);
				let l = r.UTF8ToString(s);
				p.push(l), m.push(0 === o ? {
					name: l,
					isTensor: !1
				} : {
					name: l,
					isTensor: !0,
					type: nt(o),
					shape: i
				});
				{
					if (_ && void 0 === t?.preferredOutputLocation) {
						g.push("gpu-buffer");
						continue;
					}
					let e = "string" == typeof t?.preferredOutputLocation ? t.preferredOutputLocation : t?.preferredOutputLocation?.[l] ?? "cpu", n = r.webnnIsGraphOutput;
					if ("cpu" === e && n && n(a, l)) {
						g.push("ml-tensor-cpu-output");
						continue;
					}
					if ("cpu" !== e && "cpu-pinned" !== e && "gpu-buffer" !== e && "ml-tensor" !== e) throw new Error(`Not supported preferred output location: ${e}.`);
					if (_ && "gpu-buffer" !== e) throw new Error(`Not supported preferred output location: ${e}. Only 'gpu-buffer' location is supported when enableGraphCapture is true.`);
					g.push(e);
				}
			}
			let w = null;
			return g.some((e) => "gpu-buffer" === e || "ml-tensor" === e || "ml-tensor-cpu-output" === e) && (i = r._OrtCreateBinding(a), 0 === i && We("Can't create IO binding."), w = {
				handle: i,
				outputPreferredLocations: g,
				outputPreferredLocationsEncoded: g.map((e) => "ml-tensor-cpu-output" === e ? "ml-tensor" : e).map((e) => lt(e))
			}), Wt.set(a, [
				a,
				c,
				u,
				w,
				_,
				!1
			]), [
				a,
				h,
				p,
				f,
				m
			];
		} catch (d) {
			throw c.forEach((e) => r._OrtFree(e)), u.forEach((e) => r._OrtFree(e)), 0 !== i && 0 !== r._OrtReleaseBinding(i) && We("Can't release IO binding."), 0 !== a && 0 !== r._OrtReleaseSession(a) && We("Can't release session."), d;
		} finally {
			r._free(n), 0 !== o && 0 !== r._OrtReleaseSessionOptions(o) && We("Can't release session options."), l.forEach((e) => r._free(e)), r.unmountExternalData?.();
		}
	}, Yt = (e) => {
		let t = Ve(), n = Wt.get(e);
		if (!n) throw new Error(`cannot release session. invalid session id: ${e}`);
		let [s, r, a, o, i] = n;
		o && (i && 0 !== t._OrtClearBoundOutputs(o.handle) && We("Can't clear bound outputs."), 0 !== t._OrtReleaseBinding(o.handle) && We("Can't release IO binding.")), t.jsepOnReleaseSession?.(e), t.webnnOnReleaseSession?.(e), t.webgpuOnReleaseSession?.(e), r.forEach((e) => t._OrtFree(e)), a.forEach((e) => t._OrtFree(e)), 0 !== t._OrtReleaseSession(s) && We("Can't release session."), Wt.delete(e);
	}, Kt = async (e, t, n, s, r, a, o = !1) => {
		if (!e) return void t.push(0);
		let i, l, c = Ve(), u = c.PTR_SIZE, d = e[0], _ = e[1], h = e[3], p = h;
		if ("string" === d && ("gpu-buffer" === h || "ml-tensor" === h)) throw new Error("String tensor is not supported on GPU.");
		if (o && "gpu-buffer" !== h) throw new Error(`External buffer must be provided for input/output index ${a} when enableGraphCapture is true.`);
		if ("gpu-buffer" === h) {
			let t = e[2].gpuBuffer;
			l = st(tt(d), _);
			{
				let e = c.webgpuRegisterBuffer;
				if (!e) throw new Error("Tensor location \"gpu-buffer\" is not supported without using WebGPU.");
				i = e(t, s);
			}
		} else if ("ml-tensor" === h) {
			let t = e[2].mlTensor;
			l = st(tt(d), _);
			let n = c.webnnRegisterMLTensor;
			if (!n) throw new Error("Tensor location \"ml-tensor\" is not supported without using WebNN.");
			i = n(s, t, tt(d), _);
		} else {
			let t = e[2];
			if (Array.isArray(t)) {
				l = u * t.length, i = c._malloc(l), n.push(i);
				for (let e = 0; e < t.length; e++) {
					if ("string" != typeof t[e]) throw new TypeError(`tensor data at index ${e} is not a string`);
					c.setValue(i + e * u, qe(t[e], n), "*");
				}
			} else {
				let e = c.webnnIsGraphInput, a = c.webnnIsGraphOutput;
				if ("string" !== d && e && a) {
					let o = c.UTF8ToString(r);
					if (e(s, o) || a(s, o)) {
						let e = tt(d);
						l = st(e, _), p = "ml-tensor";
						let n = c.webnnCreateTemporaryTensor, r = c.webnnUploadTensor;
						if (!n || !r) throw new Error("Tensor location \"ml-tensor\" is not supported without using WebNN.");
						let a = await n(s, e, _);
						r(a, new Uint8Array(t.buffer, t.byteOffset, t.byteLength)), i = a;
					} else l = t.byteLength, i = c._malloc(l), n.push(i), c.HEAPU8.set(new Uint8Array(t.buffer, t.byteOffset, l), i);
				} else l = t.byteLength, i = c._malloc(l), n.push(i), c.HEAPU8.set(new Uint8Array(t.buffer, t.byteOffset, l), i);
			}
		}
		let f = c.stackSave(), m = c.stackAlloc(4 * _.length);
		try {
			_.forEach((e, t) => c.setValue(m + t * u, e, 4 === u ? "i32" : "i64"));
			let e = c._OrtCreateTensor(tt(d), i, l, m, _.length, lt(p));
			0 === e && We(`Can't create tensor for input/output. session=${s}, index=${a}.`), t.push(e);
		} finally {
			c.stackRestore(f);
		}
	}, Zt = async (e, t, n, s, r, a) => {
		let o = Ve(), i = o.PTR_SIZE, l = Wt.get(e);
		if (!l) throw new Error(`cannot run inference. invalid session id: ${e}`);
		let c = l[0], u = l[1], d = l[2], _ = l[3], h = l[4], p = l[5], f = t.length, m = s.length, g = 0, w = [], y = [], b = [], x = [], v = [], M = o.stackSave(), k = o.stackAlloc(f * i), E = o.stackAlloc(f * i), A = o.stackAlloc(m * i), C = o.stackAlloc(m * i);
		try {
			[g, w] = He(a), F("wasm prepareInputOutputTensor");
			for (let s = 0; s < f; s++) await Kt(n[s], y, x, e, u[t[s]], t[s], h);
			for (let t = 0; t < m; t++) await Kt(r[t], b, x, e, d[s[t]], f + s[t], h);
			P("wasm prepareInputOutputTensor");
			for (let e = 0; e < f; e++) o.setValue(k + e * i, y[e], "*"), o.setValue(E + e * i, u[t[e]], "*");
			for (let e = 0; e < m; e++) o.setValue(A + e * i, b[e], "*"), o.setValue(C + e * i, d[s[e]], "*");
			if (_ && !p) {
				let { handle: n, outputPreferredLocations: a, outputPreferredLocationsEncoded: i } = _;
				if (u.length !== f) throw new Error(`input count from feeds (${f}) is expected to be always equal to model's input count (${u.length}).`);
				F("wasm bindInputsOutputs");
				for (let s = 0; s < f; s++) {
					let r = t[s];
					0 !== await o._OrtBindInput(n, u[r], y[s]) && We(`Can't bind input[${s}] for session=${e}.`);
				}
				for (let t = 0; t < m; t++) {
					let l = s[t];
					r[t]?.[3] ? (v.push(b[t]), 0 !== o._OrtBindOutput(n, d[l], b[t], 0) && We(`Can't bind pre-allocated output[${t}] for session=${e}.`)) : 0 !== o._OrtBindOutput(n, d[l], 0, i[l]) && We(`Can't bind output[${t}] to ${a[t]} for session=${e}.`);
				}
				P("wasm bindInputsOutputs"), Wt.set(e, [
					c,
					u,
					d,
					_,
					h,
					!0
				]);
			}
			let l;
			o.jsepOnRunStart?.(c), o.webnnOnRunStart?.(c), l = _ ? await o._OrtRunWithBinding(c, _.handle, m, A, g) : await o._OrtRun(c, E, k, f, C, m, A, g), 0 !== l && We("failed to call OrtRun().");
			let M = [], T = [];
			F("wasm ProcessOutputTensor");
			for (let t = 0; t < m; t++) {
				let n = Number(o.getValue(A + t * i, "*"));
				if (n === b[t] || v.includes(b[t])) {
					M.push(r[t]), n !== b[t] && 0 !== o._OrtReleaseTensor(n) && We("Can't release tensor.");
					continue;
				}
				let a, l = o.stackSave(), c = o.stackAlloc(4 * i), u = !1, d = 0;
				try {
					0 !== o._OrtGetTensorData(n, c, c + i, c + 2 * i, c + 3 * i) && We(`Can't access output tensor data on index ${t}.`);
					let r = 4 === i ? "i32" : "i64", l = Number(o.getValue(c, r));
					d = o.getValue(c + i, "*");
					let h = o.getValue(c + 2 * i, "*"), p = Number(o.getValue(c + 3 * i, r)), f = [];
					for (let e = 0; e < p; e++) f.push(Number(o.getValue(h + e * i, r)));
					0 !== o._OrtFree(h) && We("Can't free memory for tensor dims.");
					let m = f.reduce((e, t) => e * t, 1);
					a = nt(l);
					let g = _?.outputPreferredLocations[s[t]];
					if ("string" === a) {
						if ("gpu-buffer" === g || "ml-tensor" === g) throw new Error("String tensor is not supported on GPU.");
						let e = [];
						for (let t = 0; t < m; t++) {
							let n = o.getValue(d + t * i, "*"), s = o.getValue(d + (t + 1) * i, "*"), r = t === m - 1 ? void 0 : s - n;
							e.push(o.UTF8ToString(n, r));
						}
						M.push([
							a,
							f,
							e,
							"cpu"
						]);
					} else if ("gpu-buffer" === g && m > 0) {
						let t = o.webgpuGetBuffer;
						if (!t) throw new Error("preferredLocation \"gpu-buffer\" is not supported without using WebGPU.");
						let s = t(d), r = st(l, m);
						if (void 0 === r || !ot(a)) throw new Error(`Unsupported data type: ${a}`);
						u = !0;
						{
							o.webgpuRegisterBuffer(s, e, d);
							let t = o.webgpuCreateDownloader(s, r, e);
							M.push([
								a,
								f,
								{
									gpuBuffer: s,
									download: async () => {
										let e = await t();
										return new (rt(a))(e);
									},
									dispose: () => {
										0 !== o._OrtReleaseTensor(n) && We("Can't release tensor.");
									}
								},
								"gpu-buffer"
							]);
						}
					} else if ("ml-tensor" === g && m > 0) {
						let t = o.webnnEnsureTensor, s = o.webnnIsGraphInputOutputTypeSupported;
						if (!t || !s) throw new Error("preferredLocation \"ml-tensor\" is not supported without using WebNN.");
						if (void 0 === st(l, m) || !it(a)) throw new Error(`Unsupported data type: ${a}`);
						if (!s(e, a, !1)) throw new Error(`preferredLocation "ml-tensor" for ${a} output is not supported by current WebNN Context.`);
						let r = await t(e, d, l, f, !1);
						u = !0, M.push([
							a,
							f,
							{
								mlTensor: r,
								download: o.webnnCreateMLTensorDownloader(d, a),
								dispose: () => {
									o.webnnReleaseTensorId(d), o._OrtReleaseTensor(n);
								}
							},
							"ml-tensor"
						]);
					} else if ("ml-tensor-cpu-output" === g && m > 0) {
						let e = o.webnnCreateMLTensorDownloader(d, a)(), t = M.length;
						u = !0, T.push((async () => {
							let s = [t, await e];
							return o.webnnReleaseTensorId(d), o._OrtReleaseTensor(n), s;
						})()), M.push([
							a,
							f,
							[],
							"cpu"
						]);
					} else {
						let e = new (rt(a))(m);
						new Uint8Array(e.buffer, e.byteOffset, e.byteLength).set(o.HEAPU8.subarray(d, d + e.byteLength)), M.push([
							a,
							f,
							e,
							"cpu"
						]);
					}
				} finally {
					o.stackRestore(l), "string" === a && d && o._free(d), u || o._OrtReleaseTensor(n);
				}
			}
			_ && !h && (0 !== o._OrtClearBoundOutputs(_.handle) && We("Can't clear bound outputs."), Wt.set(e, [
				c,
				u,
				d,
				_,
				h,
				!1
			]));
			for (let [e, t] of await Promise.all(T)) M[e][2] = t;
			return P("wasm ProcessOutputTensor"), M;
		} finally {
			o.webnnOnRunEnd?.(c), o.stackRestore(M), n.forEach((e) => {
				e && "gpu-buffer" === e[3] && o.webgpuUnregisterBuffer(e[2].gpuBuffer);
			}), r.forEach((e) => {
				e && "gpu-buffer" === e[3] && o.webgpuUnregisterBuffer(e[2].gpuBuffer);
			}), y.forEach((e) => o._OrtReleaseTensor(e)), b.forEach((e) => o._OrtReleaseTensor(e)), x.forEach((e) => o._free(e)), 0 !== g && o._OrtReleaseRunOptions(g), w.forEach((e) => o._free(e));
		}
	}, en = (e) => {
		let t = Ve(), n = Wt.get(e);
		if (!n) throw new Error("invalid session id");
		let s = n[0], r = t._OrtEndProfiling(s);
		0 === r && We("Can't get an profile file name."), t._OrtFree(r);
	}, tn = (e) => {
		let t = [];
		for (let n of e) {
			let e = n[2];
			!Array.isArray(e) && "buffer" in e && t.push(e.buffer);
		}
		return t;
	};
}), Sn = V(() => {
	pe(), Tn(), Ot(), It(), nn = () => !!c.wasm.proxy && typeof document < "u", rn = !1, an = !1, on = !1, un = /* @__PURE__ */ new Map(), dn = (e, t) => {
		let n = un.get(e);
		n ? n.push(t) : un.set(e, [t]);
	}, _n = () => {
		if (rn || !an || on || !sn) throw new Error("worker not ready");
	}, hn = (e) => {
		switch (e.data.type) {
			case "init-wasm":
				rn = !1, e.data.err ? (on = !0, cn[1](e.data.err)) : (an = !0, cn[0]()), ln && (URL.revokeObjectURL(ln), ln = void 0);
				break;
			case "init-ep":
			case "copy-from":
			case "create":
			case "release":
			case "run":
			case "end-profiling": {
				let t = un.get(e.data.type);
				e.data.err ? t.shift()[1](e.data.err) : t.shift()[0](e.data.out);
				break;
			}
		}
	}, pn = async () => {
		if (!an) {
			if (rn) throw new Error("multiple calls to 'initWasm()' detected.");
			if (on) throw new Error("previous call to 'initWasm()' failed.");
			if (rn = !0, nn()) return new Promise((e, t) => {
				sn?.terminate(), Ie().then(([n, s]) => {
					try {
						(sn = s).onerror = (e) => t(e), sn.onmessage = hn, cn = [e, t];
						let r = {
							type: "init-wasm",
							in: c
						};
						!r.in.wasm.wasmPaths && (n || Me) && (r.in.wasm.wasmPaths = { wasm: new URL(new URL("ort-wasm-simd-threaded.asyncify-CxOG5pUO.wasm", import.meta.url).href, "" + import.meta.url).href }), sn.postMessage(r), ln = n;
					} catch (r) {
						t(r);
					}
				}, t);
			});
			try {
				await Ue(c.wasm), await qt(c), an = !0;
			} catch (e) {
				throw on = !0, e;
			} finally {
				rn = !1;
			}
		}
	}, fn = async (e) => {
		if (nn()) return _n(), new Promise((t, n) => {
			dn("init-ep", [t, n]);
			let s = {
				type: "init-ep",
				in: {
					epName: e,
					env: c
				}
			};
			sn.postMessage(s);
		});
		await jt(c, e);
	}, mn = async (e) => nn() ? (_n(), new Promise((t, n) => {
		dn("copy-from", [t, n]);
		let s = {
			type: "copy-from",
			in: { buffer: e }
		};
		sn.postMessage(s, [e.buffer]);
	})) : Xt(e), gn = async (e, t) => {
		if (nn()) {
			if (t?.preferredOutputLocation) throw new Error("session option \"preferredOutputLocation\" is not supported for proxy.");
			return _n(), new Promise((n, s) => {
				dn("create", [n, s]);
				let r = {
					type: "create",
					in: {
						model: e,
						options: { ...t }
					}
				}, a = [];
				e instanceof Uint8Array && a.push(e.buffer), sn.postMessage(r, a);
			});
		}
		return Jt(e, t);
	}, wn = async (e) => {
		if (nn()) return _n(), new Promise((t, n) => {
			dn("release", [t, n]);
			let s = {
				type: "release",
				in: e
			};
			sn.postMessage(s);
		});
		Yt(e);
	}, yn = async (e, t, n, s, r, a) => {
		if (nn()) {
			if (n.some((e) => "cpu" !== e[3])) throw new Error("input tensor on GPU is not supported for proxy.");
			if (r.some((e) => e)) throw new Error("pre-allocated output tensor is not supported for proxy.");
			return _n(), new Promise((r, o) => {
				dn("run", [r, o]);
				let i = n, l = {
					type: "run",
					in: {
						sessionId: e,
						inputIndices: t,
						inputs: i,
						outputIndices: s,
						options: a
					}
				};
				sn.postMessage(l, tn(i));
			});
		}
		return Zt(e, t, n, s, r, a);
	}, bn = async (e) => {
		if (nn()) return _n(), new Promise((t, n) => {
			dn("end-profiling", [t, n]);
			let s = {
				type: "end-profiling",
				in: e
			};
			sn.postMessage(s);
		});
		en(e);
	};
}), Fn = V(() => {
	pe(), Sn(), $t(), fe(), Bt(), xn = (e, t) => {
		switch (e.location) {
			case "cpu": return [
				e.type,
				e.dims,
				e.data,
				"cpu"
			];
			case "gpu-buffer": return [
				e.type,
				e.dims,
				{ gpuBuffer: e.gpuBuffer },
				"gpu-buffer"
			];
			case "ml-tensor": return [
				e.type,
				e.dims,
				{ mlTensor: e.mlTensor },
				"ml-tensor"
			];
			default: throw new Error(`invalid data location: ${e.location} for ${t()}`);
		}
	}, vn = (e) => {
		switch (e[3]) {
			case "cpu": return new E(e[0], e[2], e[1]);
			case "gpu-buffer": {
				let t = e[0];
				if (!ot(t)) throw new Error(`not supported data type: ${t} for deserializing GPU tensor`);
				let { gpuBuffer: n, download: s, dispose: r } = e[2];
				return E.fromGpuBuffer(n, {
					dataType: t,
					dims: e[1],
					download: s,
					dispose: r
				});
			}
			case "ml-tensor": {
				let t = e[0];
				if (!it(t)) throw new Error(`not supported data type: ${t} for deserializing MLTensor tensor`);
				let { mlTensor: n, download: s, dispose: r } = e[2];
				return E.fromMLTensor(n, {
					dataType: t,
					dims: e[1],
					download: s,
					dispose: r
				});
			}
			default: throw new Error(`invalid data location: ${e[3]}`);
		}
	}, Mn = class {
		async fetchModelAndCopyToWasmMemory(e) {
			return mn(await ct(e));
		}
		async loadModel(e, t) {
			let n;
			T(), n = "string" == typeof e ? await this.fetchModelAndCopyToWasmMemory(e) : e, [this.sessionId, this.inputNames, this.outputNames, this.inputMetadata, this.outputMetadata] = await gn(n, t), S();
		}
		async dispose() {
			return wn(this.sessionId);
		}
		async run(e, t, n) {
			T();
			let s = [], r = [];
			Object.entries(e).forEach((e) => {
				let t = e[0], n = e[1], a = this.inputNames.indexOf(t);
				if (-1 === a) throw new Error(`invalid input '${t}'`);
				s.push(n), r.push(a);
			});
			let a = [], o = [];
			Object.entries(t).forEach((e) => {
				let t = e[0], n = e[1], s = this.outputNames.indexOf(t);
				if (-1 === s) throw new Error(`invalid output '${t}'`);
				a.push(n), o.push(s);
			});
			let i = s.map((e, t) => xn(e, () => `input "${this.inputNames[r[t]]}"`)), l = a.map((e, t) => e ? xn(e, () => `output "${this.outputNames[o[t]]}"`) : null), c = await yn(this.sessionId, r, i, o, l, n), u = {};
			for (let d = 0; d < c.length; d++) u[this.outputNames[o[d]]] = a[d] ?? vn(c[d]);
			return S(), u;
		}
		startProfiling() {}
		endProfiling() {
			bn(this.sessionId);
		}
	};
}), Pn = {};
q(Pn, {
	OnnxruntimeWebAssemblyBackend: () => En,
	initializeFlags: () => kn,
	wasmBackend: () => An
});
var In = V(() => {
	pe(), Sn(), Fn(), kn = () => {
		("number" != typeof c.wasm.initTimeout || c.wasm.initTimeout < 0) && (c.wasm.initTimeout = 0);
		let e = c.wasm.simd;
		if ("boolean" != typeof e && void 0 !== e && "fixed" !== e && "relaxed" !== e && (console.warn(`Property "env.wasm.simd" is set to unknown value "${e}". Reset it to \`false\` and ignore SIMD feature checking.`), c.wasm.simd = !1), "boolean" != typeof c.wasm.proxy && (c.wasm.proxy = !1), "boolean" != typeof c.wasm.trace && (c.wasm.trace = !1), "number" != typeof c.wasm.numThreads || !Number.isInteger(c.wasm.numThreads) || c.wasm.numThreads <= 0) if (typeof self < "u" && !self.crossOriginIsolated) c.wasm.numThreads = 1;
		else {
			let e = typeof navigator > "u" ? U("node:os").cpus().length : navigator.hardwareConcurrency;
			c.wasm.numThreads = Math.min(4, Math.ceil((e || 1) / 2));
		}
	}, An = new (En = class {
		async init(e) {
			kn(), await pn(), await fn(e);
		}
		async createInferenceSessionHandler(e, t) {
			let n = new Mn();
			return await n.loadModel(e, t), n;
		}
	})();
});
pe(), pe(), pe();
var On = ue;
{
	let e = (In(), j(Pn)).wasmBackend;
	s("webgpu", e, 5), s("webnn", e, 5), s("cpu", e, 10), s("wasm", e, 10);
}
Object.defineProperty(c.versions, "web", {
	value: "1.31.0-dev.20260914-8d85527a0",
	enumerable: !0
});
let Ln = "warning";
Object.defineProperty({
	wasm: {},
	webgl: {},
	webgpu: {},
	versions: { common: "1.30.0" },
	set logLevel(e) {
		if (void 0 !== e) {
			if ("string" != typeof e || -1 === [
				"verbose",
				"info",
				"warning",
				"error",
				"fatal"
			].indexOf(e)) throw new Error(`Unsupported logging level: ${e}`);
			Ln = e;
		}
	},
	get logLevel() {
		return Ln;
	}
}, "logLevel", { enumerable: !0 });
const Nn = (e, t) => {
	if (void 0 === e) throw new Error("Image buffer must be defined");
	if (void 0 === t.height || void 0 === t.width) throw new Error("Image height and width must be defined");
	if ("NHWC" === t.tensorLayout) throw new Error("NHWC Tensor layout is not supported yet");
	const { height: n, width: s } = t, r = t.norm ?? {
		mean: 255,
		bias: 0
	};
	let a, o;
	a = "number" == typeof r.mean ? [
		r.mean,
		r.mean,
		r.mean,
		r.mean
	] : [
		r.mean[0],
		r.mean[1],
		r.mean[2],
		r.mean[3] ?? 255
	], o = "number" == typeof r.bias ? [
		r.bias,
		r.bias,
		r.bias,
		r.bias
	] : [
		r.bias[0],
		r.bias[1],
		r.bias[2],
		r.bias[3] ?? 0
	];
	const i = void 0 !== t.format ? t.format : "RGBA", l = void 0 !== t.tensorFormat && void 0 !== t.tensorFormat ? t.tensorFormat : "RGB", c = n * s, u = "RGBA" === l ? new Float32Array(4 * c) : new Float32Array(3 * c);
	let d = 4, _ = 0, h = 1, p = 2, f = 3, m = 0, g = c, w = 2 * c, y = -1;
	"RGB" === i && (d = 3, _ = 0, h = 1, p = 2, f = -1), "RGBA" === l ? y = 3 * c : "RBG" === l ? (m = 0, w = c, g = 2 * c) : "BGR" === l && (w = 0, g = c, m = 2 * c);
	for (let b = 0; b < c; b++, _ += d, p += d, h += d, f += d) u[m++] = (e[_] + o[0]) / a[0], u[g++] = (e[h] + o[1]) / a[1], u[w++] = (e[p] + o[2]) / a[2], -1 !== y && -1 !== f && (u[y++] = (e[f] + o[3]) / a[3]);
	return new Rn("float32", u, "RGBA" === l ? [
		1,
		4,
		n,
		s
	] : [
		1,
		3,
		n,
		s
	]);
}, $n = /* @__PURE__ */ new Map([
	["float32", Float32Array],
	["uint8", Uint8Array],
	["int8", Int8Array],
	["uint16", Uint16Array],
	["int16", Int16Array],
	["int32", Int32Array],
	["bool", Uint8Array],
	["float64", Float64Array],
	["uint32", Uint32Array],
	["int4", Uint8Array],
	["uint4", Uint8Array]
]), Bn = /* @__PURE__ */ new Map([
	[Float32Array, "float32"],
	[Uint8Array, "uint8"],
	[Int8Array, "int8"],
	[Uint16Array, "uint16"],
	[Int16Array, "int16"],
	[Int32Array, "int32"],
	[Float64Array, "float64"],
	[Uint32Array, "uint32"]
]);
let Dn = !1;
var Rn = class {
	constructor(e, t, n) {
		let s, r;
		if ((() => {
			if (!Dn) {
				Dn = !0;
				const e = "undefined" != typeof BigInt64Array && BigInt64Array.from, t = "undefined" != typeof BigUint64Array && BigUint64Array.from, n = globalThis.Float16Array, s = void 0 !== n && n.from;
				e && ($n.set("int64", BigInt64Array), Bn.set(BigInt64Array, "int64")), t && ($n.set("uint64", BigUint64Array), Bn.set(BigUint64Array, "uint64")), s ? ($n.set("float16", n), Bn.set(n, "float16")) : $n.set("float16", Uint16Array);
			}
		})(), "object" == typeof e && "location" in e) switch (this.dataLocation = e.location, s = e.type, r = e.dims, e.location) {
			case "cpu-pinned": {
				const t = $n.get(s);
				if (!t) throw new TypeError(`unsupported type "${s}" to create tensor from pinned buffer`);
				if (!(e.data instanceof t)) throw new TypeError(`buffer should be of type ${t.name}`);
				this.cpuData = e.data;
				break;
			}
			case "texture":
				if ("float32" !== s) throw new TypeError(`unsupported type "${s}" to create tensor from texture`);
				this.gpuTextureData = e.texture, this.downloader = e.download, this.disposer = e.dispose;
				break;
			case "gpu-buffer":
				if ("float32" !== s && "float16" !== s && "int32" !== s && "int64" !== s && "uint32" !== s && "uint8" !== s && "bool" !== s && "uint4" !== s && "int4" !== s) throw new TypeError(`unsupported type "${s}" to create tensor from gpu buffer`);
				this.gpuBufferData = e.gpuBuffer, this.downloader = e.download, this.disposer = e.dispose;
				break;
			case "ml-tensor":
				if ("float32" !== s && "float16" !== s && "int32" !== s && "int64" !== s && "uint32" !== s && "uint64" !== s && "int8" !== s && "uint8" !== s && "bool" !== s && "uint4" !== s && "int4" !== s) throw new TypeError(`unsupported type "${s}" to create tensor from MLTensor`);
				this.mlTensorData = e.mlTensor, this.downloader = e.download, this.disposer = e.dispose;
				break;
			default: throw new Error(`Tensor constructor: unsupported location '${this.dataLocation}'`);
		}
		else {
			let a, o;
			if ("string" == typeof e) if (s = e, o = n, "string" === e) {
				if (!Array.isArray(t)) throw new TypeError("A string tensor's data must be a string array.");
				a = t;
			} else {
				const n = $n.get(e);
				if (void 0 === n) throw new TypeError(`Unsupported tensor type: ${e}.`);
				if (Array.isArray(t)) {
					if ("float16" === e && n === Uint16Array || "uint4" === e || "int4" === e) throw new TypeError(`Creating a ${e} tensor from number array is not supported. Please use ${n.name} as data.`);
					a = "uint64" === e || "int64" === e ? n.from(t, BigInt) : n.from(t);
				} else if (t instanceof n) a = t;
				else if (t instanceof Uint8ClampedArray) {
					if ("uint8" !== e) throw new TypeError("A Uint8ClampedArray tensor's data must be type of uint8");
					a = Uint8Array.from(t);
				} else {
					if (!("float16" === e && t instanceof Uint16Array && n !== Uint16Array)) throw new TypeError(`A ${s} tensor's data must be type of ${n}`);
					a = new globalThis.Float16Array(t.buffer, t.byteOffset, t.length);
				}
			}
			else if (o = t, Array.isArray(e)) {
				if (0 === e.length) throw new TypeError("Tensor type cannot be inferred from an empty array.");
				const t = typeof e[0];
				if ("string" === t) s = "string", a = e;
				else {
					if ("boolean" !== t) throw new TypeError(`Invalid element type of data array: ${t}.`);
					s = "bool", a = Uint8Array.from(e);
				}
			} else if (e instanceof Uint8ClampedArray) s = "uint8", a = Uint8Array.from(e);
			else {
				const t = Bn.get(e.constructor);
				if (void 0 === t) throw new TypeError(`Unsupported type for tensor data: ${e.constructor}.`);
				s = t, a = e;
			}
			if (void 0 === o) o = [a.length];
			else if (!Array.isArray(o)) throw new TypeError("A tensor's dims must be a number array");
			r = o, this.cpuData = a, this.dataLocation = "cpu";
		}
		const a = ((e) => {
			let t = 1;
			for (let n = 0; n < e.length; n++) {
				const s = e[n];
				if ("number" != typeof s || !Number.isSafeInteger(s)) throw new TypeError(`dims[${n}] must be an integer, got: ${s}`);
				if (s < 0) throw new RangeError(`dims[${n}] must be a non-negative integer, got: ${s}`);
				t *= s;
			}
			return t;
		})(r);
		if (this.cpuData && a !== this.cpuData.length && ("uint4" !== s && "int4" !== s || Math.ceil(a / 2) !== this.cpuData.length)) throw new Error(`Tensor's size(${a}) does not match data length(${this.cpuData.length}).`);
		this.type = s, this.dims = r, this.size = a;
	}
	static async fromImage(e, t) {
		return (async (e, t) => {
			const n = "undefined" != typeof HTMLImageElement && e instanceof HTMLImageElement, s = "undefined" != typeof ImageData && e instanceof ImageData, r = "undefined" != typeof ImageBitmap && e instanceof ImageBitmap, a = "string" == typeof e;
			let o, i = t ?? {};
			const l = () => {
				if ("undefined" != typeof document) return document.createElement("canvas");
				if ("undefined" != typeof OffscreenCanvas) return new OffscreenCanvas(1, 1);
				throw new Error("Canvas is not supported");
			}, c = (e) => "undefined" != typeof HTMLCanvasElement && e instanceof HTMLCanvasElement || e instanceof OffscreenCanvas ? e.getContext("2d") : null;
			if (n) {
				const n = l();
				n.width = e.width, n.height = e.height;
				const s = c(n);
				if (null == s) throw new Error("Can not access image data");
				{
					let n = e.height, r = e.width;
					if (void 0 !== t && void 0 !== t.resizedHeight && void 0 !== t.resizedWidth && (n = t.resizedHeight, r = t.resizedWidth), void 0 !== t) {
						if (i = t, void 0 !== t.tensorFormat) throw new Error("Image input config format must be RGBA for HTMLImageElement");
						i.tensorFormat = "RGBA", i.height = n, i.width = r;
					} else i.tensorFormat = "RGBA", i.height = n, i.width = r;
					s.drawImage(e, 0, 0), o = s.getImageData(0, 0, r, n).data;
				}
			} else {
				if (!s) {
					if (r) {
						if (void 0 === t) throw new Error("Please provide image config with format for Imagebitmap");
						const n = l();
						n.width = e.width, n.height = e.height;
						const s = c(n);
						if (null != s) {
							const t = e.height, n = e.width;
							return s.drawImage(e, 0, 0, n, t), o = s.getImageData(0, 0, n, t).data, i.height = t, i.width = n, Nn(o, i);
						}
						throw new Error("Can not access image data");
					}
					if (a) return new Promise((t, n) => {
						const s = l(), r = c(s);
						if (!e || !r) return n();
						const a = new Image();
						a.crossOrigin = "Anonymous", a.src = e, a.onload = () => {
							s.width = a.width, s.height = a.height, r.drawImage(a, 0, 0, s.width, s.height);
							const e = r.getImageData(0, 0, s.width, s.height);
							i.height = s.height, i.width = s.width, t(Nn(e.data, i));
						};
					});
					throw new Error("Input data provided is not supported - aborted tensor creation");
				}
				{
					let n, s;
					if (void 0 !== t && void 0 !== t.resizedWidth && void 0 !== t.resizedHeight ? (n = t.resizedHeight, s = t.resizedWidth) : (n = e.height, s = e.width), void 0 !== t && (i = t), i.format = "RGBA", i.height = n, i.width = s, void 0 !== t) {
						const t = l();
						t.width = s, t.height = n;
						const r = c(t);
						if (null == r) throw new Error("Can not access image data");
						r.putImageData(e, 0, 0), o = r.getImageData(0, 0, s, n).data;
					} else o = e.data;
				}
			}
			if (void 0 !== o) return Nn(o, i);
			throw new Error("Input data provided is not supported - aborted tensor creation");
		})(e, t);
	}
	static fromTexture(e, t) {
		return ((e, t) => {
			const { width: n, height: s, download: r, dispose: a } = t;
			return new Rn({
				location: "texture",
				type: "float32",
				texture: e,
				dims: [
					1,
					s,
					n,
					4
				],
				download: r,
				dispose: a
			});
		})(e, t);
	}
	static fromGpuBuffer(e, t) {
		return ((e, t) => {
			const { dataType: n, dims: s, download: r, dispose: a } = t;
			return new Rn({
				location: "gpu-buffer",
				type: n ?? "float32",
				gpuBuffer: e,
				dims: s,
				download: r,
				dispose: a
			});
		})(e, t);
	}
	static fromMLTensor(e, t) {
		return ((e, t) => {
			const { dataType: n, dims: s, download: r, dispose: a } = t;
			return new Rn({
				location: "ml-tensor",
				type: n ?? "float32",
				mlTensor: e,
				dims: s,
				download: r,
				dispose: a
			});
		})(e, t);
	}
	static fromPinnedBuffer(e, t, n) {
		return ((e, t, n) => new Rn({
			location: "cpu-pinned",
			type: e,
			data: t,
			dims: n ?? [t.length]
		}))(e, t, n);
	}
	toDataURL(e) {
		return ((e, t) => {
			const n = "undefined" != typeof document ? document.createElement("canvas") : new OffscreenCanvas(1, 1);
			n.width = e.dims[3], n.height = e.dims[2];
			const s = n.getContext("2d");
			if (null != s) {
				let r, a;
				void 0 !== t?.tensorLayout && "NHWC" === t.tensorLayout ? (r = e.dims[2], a = e.dims[3]) : (r = e.dims[3], a = e.dims[2]);
				const o = void 0 !== t?.format ? t.format : "RGB", i = t?.norm;
				let l, c;
				void 0 === i || void 0 === i.mean ? l = [
					255,
					255,
					255,
					255
				] : "number" == typeof i.mean ? l = [
					i.mean,
					i.mean,
					i.mean,
					i.mean
				] : (l = [
					i.mean[0],
					i.mean[1],
					i.mean[2],
					0
				], void 0 !== i.mean[3] && (l[3] = i.mean[3])), void 0 === i || void 0 === i.bias ? c = [
					0,
					0,
					0,
					0
				] : "number" == typeof i.bias ? c = [
					i.bias,
					i.bias,
					i.bias,
					i.bias
				] : (c = [
					i.bias[0],
					i.bias[1],
					i.bias[2],
					0
				], void 0 !== i.bias[3] && (c[3] = i.bias[3]));
				const u = a * r;
				let d = 0, _ = u, h = 2 * u, p = -1;
				"RGBA" === o ? (d = 0, _ = u, h = 2 * u, p = 3 * u) : "RGB" === o ? (d = 0, _ = u, h = 2 * u) : "RBG" === o && (d = 0, h = u, _ = 2 * u);
				for (let t = 0; t < a; t++) for (let n = 0; n < r; n++) {
					const r = (e.data[d++] - c[0]) * l[0], a = (e.data[_++] - c[1]) * l[1], o = (e.data[h++] - c[2]) * l[2], i = -1 === p ? 255 : (e.data[p++] - c[3]) * l[3];
					s.fillStyle = "rgba(" + r + "," + a + "," + o + "," + i + ")", s.fillRect(n, t, 1, 1);
				}
				if ("toDataURL" in n) return n.toDataURL();
				throw new Error("toDataURL is not supported");
			}
			throw new Error("Can not access image data");
		})(this, e);
	}
	toImageData(e) {
		return ((e, t) => {
			const n = "undefined" != typeof document ? document.createElement("canvas").getContext("2d") : new OffscreenCanvas(1, 1).getContext("2d");
			let s;
			if (null == n) throw new Error("Can not access image data");
			{
				let r, a, o;
				void 0 !== t?.tensorLayout && "NHWC" === t.tensorLayout ? (r = e.dims[2], a = e.dims[1], o = e.dims[3]) : (r = e.dims[3], a = e.dims[2], o = e.dims[1]);
				const i = void 0 !== t && void 0 !== t.format ? t.format : "RGB", l = t?.norm;
				let c, u;
				void 0 === l || void 0 === l.mean ? c = [
					255,
					255,
					255,
					255
				] : "number" == typeof l.mean ? c = [
					l.mean,
					l.mean,
					l.mean,
					l.mean
				] : (c = [
					l.mean[0],
					l.mean[1],
					l.mean[2],
					255
				], void 0 !== l.mean[3] && (c[3] = l.mean[3])), void 0 === l || void 0 === l.bias ? u = [
					0,
					0,
					0,
					0
				] : "number" == typeof l.bias ? u = [
					l.bias,
					l.bias,
					l.bias,
					l.bias
				] : (u = [
					l.bias[0],
					l.bias[1],
					l.bias[2],
					0
				], void 0 !== l.bias[3] && (u[3] = l.bias[3]));
				const d = a * r;
				if (void 0 !== t && (void 0 !== t.format && 4 === o && "RGBA" !== t.format || 3 === o && "RGB" !== t.format && "BGR" !== t.format)) throw new Error("Tensor format doesn't match input tensor dims");
				const _ = 4;
				let h = 0, p = 1, f = 2, m = 3, g = 0, w = d, y = 2 * d, b = -1;
				"RGBA" === i ? (g = 0, w = d, y = 2 * d, b = 3 * d) : "RGB" === i ? (g = 0, w = d, y = 2 * d) : "RBG" === i && (g = 0, y = d, w = 2 * d), s = n.createImageData(r, a);
				for (let t = 0; t < a * r; h += _, p += _, f += _, m += _, t++) s.data[h] = (e.data[g++] - u[0]) * c[0], s.data[p] = (e.data[w++] - u[1]) * c[1], s.data[f] = (e.data[y++] - u[2]) * c[2], s.data[m] = -1 === b ? 255 : (e.data[b++] - u[3]) * c[3];
			}
			return s;
		})(this, e);
	}
	get data() {
		if (this.ensureValid(), !this.cpuData) throw new Error("The data is not on CPU. Use `getData()` to download GPU data to CPU, or use `texture` or `gpuBuffer` property to access the GPU data directly.");
		return this.cpuData;
	}
	get location() {
		return this.dataLocation;
	}
	get texture() {
		if (this.ensureValid(), !this.gpuTextureData) throw new Error("The data is not stored as a WebGL texture.");
		return this.gpuTextureData;
	}
	get gpuBuffer() {
		if (this.ensureValid(), !this.gpuBufferData) throw new Error("The data is not stored as a WebGPU buffer.");
		return this.gpuBufferData;
	}
	get mlTensor() {
		if (this.ensureValid(), !this.mlTensorData) throw new Error("The data is not stored as a WebNN MLTensor.");
		return this.mlTensorData;
	}
	async getData(e) {
		switch (this.ensureValid(), this.dataLocation) {
			case "cpu":
			case "cpu-pinned": return this.data;
			case "texture":
			case "gpu-buffer":
			case "ml-tensor":
				if (!this.downloader) throw new Error("The current tensor is not created with a specified data downloader.");
				if (this.isDownloading) throw new Error("The current tensor is being downloaded.");
				try {
					this.isDownloading = !0;
					const t = await this.downloader();
					return this.downloader = void 0, this.dataLocation = "cpu", this.cpuData = t, e && this.disposer && (this.disposer(), this.disposer = void 0), t;
				} finally {
					this.isDownloading = !1;
				}
			default: throw new Error(`cannot get data from location: ${this.dataLocation}`);
		}
	}
	dispose() {
		if (this.isDownloading) throw new Error("The current tensor is being downloaded.");
		this.disposer && (this.disposer(), this.disposer = void 0), this.cpuData = void 0, this.gpuTextureData = void 0, this.gpuBufferData = void 0, this.mlTensorData = void 0, this.downloader = void 0, this.isDownloading = void 0, this.dataLocation = "none";
	}
	ensureValid() {
		if ("none" === this.dataLocation) throw new Error("The tensor is disposed.");
	}
	reshape(e) {
		if (this.ensureValid(), this.downloader || this.disposer) throw new Error("Cannot reshape a tensor that owns GPU resource.");
		return ((e, t) => {
			switch (e.location) {
				case "cpu": return new Rn(e.type, e.data, t);
				case "cpu-pinned": return new Rn({
					location: "cpu-pinned",
					data: e.data,
					type: e.type,
					dims: t
				});
				case "texture": return new Rn({
					location: "texture",
					texture: e.texture,
					type: e.type,
					dims: t
				});
				case "gpu-buffer": return new Rn({
					location: "gpu-buffer",
					gpuBuffer: e.gpuBuffer,
					type: e.type,
					dims: t
				});
				case "ml-tensor": return new Rn({
					location: "ml-tensor",
					mlTensor: e.mlTensor,
					type: e.type,
					dims: t
				});
				default: throw new Error(`tensorReshape: tensor location ${e.location} is not supported`);
			}
		})(this, e);
	}
};
const Gn = Rn;
var Un = Object.defineProperty, Vn = (e, t) => {
	for (var n in t) Un(e, n, {
		get: t[n],
		enumerable: !0
	});
}, qn = {}, jn = {}, Wn = "undefined" != typeof self, Hn = !ys(qn), Qn = !ys(jn), Xn = Wn && "caches" in self, Jn = void 0 !== globalThis.Deno;
globalThis.Bun;
var Yn = Jn && Xn && !Hn, Kn = "undefined" != typeof process, Zn = Kn && "node" === process?.release?.name && !Yn, es = "undefined" != typeof window && void 0 !== window.document, ts = Wn && [
	"DedicatedWorkerGlobalScope",
	"ServiceWorkerGlobalScope",
	"SharedWorkerGlobalScope"
].includes(self.constructor?.name), ns = es || ts || Yn, ss = Zn || "undefined" != typeof navigator && "gpu" in navigator, rs = "undefined" != typeof navigator && "ml" in navigator, as = "undefined" != typeof crypto && "function" == typeof crypto.getRandomValues, os = "undefined" != typeof chrome && void 0 !== chrome.runtime && "string" == typeof chrome.runtime.id, is = "undefined" != typeof ServiceWorkerGlobalScope && Wn && self instanceof ServiceWorkerGlobalScope, ls = (() => {
	if ("undefined" == typeof navigator) return !1;
	const e = navigator.userAgent;
	if (!((navigator.vendor || "").indexOf("Apple") > -1) || e.match(/CriOS|FxiOS|EdgiOS|OPiOS|mercury|brave/i) || e.includes("Chrome") || e.includes("Android")) return !1;
	const t = e.match(/Version\/(\d+)/);
	return !!t && parseInt(t[1], 10) < 26;
})(), cs = Object.freeze({
	IS_BROWSER_ENV: es,
	IS_WEBWORKER_ENV: ts,
	IS_WEB_ENV: ns,
	IS_SERVICE_WORKER_ENV: is,
	IS_DENO_WEB_RUNTIME: Yn,
	IS_WEB_CACHE_AVAILABLE: Xn,
	IS_WEBGPU_AVAILABLE: ss,
	IS_WEBNN_AVAILABLE: rs,
	IS_SAFARI_BELOW_26: ls,
	IS_PROCESS_AVAILABLE: Kn,
	IS_NODE_ENV: Zn,
	IS_FS_AVAILABLE: Hn,
	IS_PATH_AVAILABLE: Qn,
	IS_CRYPTO_AVAILABLE: as,
	IS_CHROME_AVAILABLE: os
}), us = Hn && Qn, ds = "./";
if (us) {
	const e = import.meta.url;
	e ? ds = jn.dirname(jn.dirname({}.fileURLToPath(e))) : "undefined" != typeof __dirname && (ds = jn.dirname(__dirname));
}
var _s = us ? jn.join(ds, "/.cache/") : null, hs = "/models/", ps = us ? jn.join(ds, hs) : hs, fs = "function" == typeof globalThis.fetch ? globalThis.fetch.bind(globalThis) : void 0, ms = Object.freeze({
	DEBUG: 10,
	INFO: 20,
	WARNING: 30,
	ERROR: 40,
	NONE: 50
}), gs = ms.WARNING, ws = {
	version: "4.3.2",
	backends: { onnx: {} },
	get logLevel() {
		return gs;
	},
	set logLevel(e) {
		gs = e, ws.backends.onnx?.setLogLevel?.(e);
	},
	allowRemoteModels: !0,
	remoteHost: "https://huggingface.co/",
	remotePathTemplate: "{model}/resolve/{revision}/",
	allowLocalModels: !(es || ts || Yn),
	localModelPath: ps,
	useFS: Hn,
	useBrowserCache: Xn,
	useFSCache: Hn,
	cacheDir: _s,
	useCustomCache: !1,
	customCache: null,
	useWasmCache: Xn || Hn,
	cacheKey: "transformers-cache",
	experimental_useCrossOriginStorage: !1,
	fetch: fs
};
function ys(e) {
	return 0 === Object.keys(e).length;
}
var bs = class {
	constructor() {
		let e = function(...t) {
			return e._call(...t);
		};
		return Object.setPrototypeOf(e, new.target.prototype);
	}
	_call(...e) {
		throw Error("Must implement _call method in subclass");
	}
};
function xs(e, t) {
	e && e(t);
}
var vs = class extends bs {
	constructor(e, t) {
		super(), this.callback = e, this.files_loading = t, this.loads = /* @__PURE__ */ new Map();
	}
	_call(e) {
		if ("progress" === e.status) {
			this.files_loading[e.file] = {
				loaded: e.loaded,
				total: e.total
			};
			const t = Object.values(this.files_loading).reduce((e, t) => e + t.loaded, 0), n = Object.values(this.files_loading).reduce((e, t) => e + t.total, 0), s = n > 0 ? t / n * 100 : 0;
			this.callback({
				status: "progress_total",
				name: e.name,
				progress: s,
				loaded: t,
				total: n,
				files: structuredClone(this.files_loading)
			});
		}
		this.callback(e);
	}
};
function Ms(e) {
	return null == e || -1 === e;
}
function ks(e) {
	const t = [];
	let n = e;
	for (; Array.isArray(n);) t.push(n.length), n = n[0];
	return t;
}
function Es(...e) {
	return Array.prototype.concat.apply([], e);
}
function As(...e) {
	return e.reduce((e, t) => e.flatMap((e) => t.map((t) => [e, t])));
}
function Cs(e, t) {
	return Math.abs((e + t) % (2 * t) - t);
}
function Ts(e, t) {
	return Object.assign({}, ...t.map((t) => {
		if (void 0 !== e[t]) return { [t]: e[t] };
	}));
}
function Ss(e, t) {
	let n = 0;
	for (const s of e) s === t && ++n;
	return n;
}
var Fs, Ps = {
	error(...e) {
		ws.logLevel <= ms.ERROR && console.error(...e);
	},
	warn(...e) {
		ws.logLevel <= ms.WARNING && console.warn(...e);
	},
	info(...e) {
		ws.logLevel, ms.INFO;
	},
	debug(...e) {
		ws.logLevel, ms.DEBUG;
	},
	log(...e) {
		this.info(...e);
	}
}, Is = class {
	constructor(e) {
		this.trie = this._build_trie(e);
	}
	_build_trie(e) {
		const t = Object.create(null);
		for (const n of e) {
			let e = t;
			for (let t = 0; t < n.length; ++t) {
				const s = n[t];
				e = e[s] ??= Object.create(null);
			}
			e.end = n;
		}
		return t;
	}
	split(e) {
		const t = [], n = e.length;
		let s = 0, r = 0;
		for (; r < n;) {
			let a = this.trie, o = null, i = r;
			for (; i < n && (a = a[e[i]]);) a.end && (o = a.end), ++i;
			o ? (r > s && t.push(e.slice(s, r)), t.push(o), r += o.length, s = r) : ++r;
		}
		return s < n && t.push(e.slice(s)), t;
	}
}, Os = class {
	constructor(e) {
		this.content = e.content, this.id = e.id, this.single_word = e.single_word ?? !1, this.lstrip = e.lstrip ?? !1, this.rstrip = e.rstrip ?? !1, this.special = e.special ?? !1, this.normalized = e.normalized ?? !this.special;
	}
}, Ls = (e, t) => {
	try {
		return new RegExp(e, t);
	} catch (n) {
		if (!(n instanceof SyntaxError)) throw n;
		const s = /* @__PURE__ */ new Map(), r = e.replace(/(\\[pP])\{([^}=]+)\}/g, (t, n, r, a) => {
			let o = 0;
			for (let s = a - 1; s >= 0 && "\\" === e[s]; --s) ++o;
			if (o % 2 == 1) return t;
			let i = s.get(r);
			if (void 0 === i) {
				try {
					new RegExp(`\\p{${r}}`, "u"), i = r;
				} catch {
					i = `Script=${r}`;
				}
				s.set(r, i);
			}
			return `${n}{${i}}`;
		});
		if (r === e) throw n;
		try {
			return new RegExp(r, t);
		} catch {
			throw n;
		}
	}
}, zs = (e) => e.replace(/ \./g, ".").replace(/ \?/g, "?").replace(/ \!/g, "!").replace(/ ,/g, ",").replace(/ \' /g, "'").replace(/ n't/g, "n't").replace(/ 'm/g, "'m").replace(/ 's/g, "'s").replace(/ 've/g, "'ve").replace(/ 're/g, "'re"), Ns = (e, t = !0) => {
	if (void 0 !== e.Regex) return Ls(fr(rr(e.Regex)), "gu");
	if (void 0 !== e.String) {
		const n = mr(e.String);
		return new RegExp(t ? n : `(${n})`, "gu");
	}
	return console.warn("Unknown pattern type:", e), null;
}, $s = "\\p{Alphabetic}\\p{M}\\p{Nd}\\p{Pc}", Bs = `${$s}\\u00B2\\u00B3\\u00B9\\u00BC-\\u00BE`, Ds = `[${Bs}]`, Rs = `[^${Bs}]`, Gs = "0-9A-Fa-f", Us = /* @__PURE__ */ new Map([
	["A", "(?<![\\s\\S])"],
	["z", "(?![\\s\\S])"],
	["Z", "(?=\\n?(?![\\s\\S]))"],
	["h", `[${Gs}]`],
	["H", `[^${Gs}]`],
	["w", Ds],
	["W", Rs],
	["d", "\\p{Nd}"],
	["D", "\\P{Nd}"],
	["s", "\\p{White_Space}"],
	["S", "\\P{White_Space}"],
	["b", `(?:(?<!${Ds})(?=${Ds})|(?<=${Ds})(?!${Ds}))`],
	["B", `(?:(?<!${Ds})(?!${Ds})|(?<=${Ds})(?=${Ds}))`],
	["a", "\\x07"],
	["e", "\\x1B"]
]), Vs = /* @__PURE__ */ new Map([
	["h", Gs],
	["w", $s],
	["d", "\\p{Nd}"],
	["D", "\\P{Nd}"],
	["s", "\\p{White_Space}"],
	["S", "\\P{White_Space}"],
	["a", "\\x07"],
	["e", "\\x1B"]
]), qs = /* @__PURE__ */ new Map([["W", `[^${$s}]`], ["H", `[^${Gs}]`]]), js = /* @__PURE__ */ new Map([
	["\n", "\\n"],
	["\r", "\\r"],
	["	", "\\t"],
	["\f", "\\f"],
	["\v", "\\v"]
]), Ws = /* @__PURE__ */ new Map([
	["alpha", "\\p{Alphabetic}"],
	["alnum", "\\p{Alphabetic}\\p{Nd}"],
	["digit", "\\p{Nd}"],
	["lower", "\\p{Lowercase}"],
	["upper", "\\p{Uppercase}"],
	["space", "\\p{White_Space}"],
	["blank", "\\t\\p{Zs}"],
	["punct", "\\p{P}\\p{S}"],
	["cntrl", "\\p{Cc}"],
	["word", $s],
	["xdigit", Gs]
]), Hs = "^$\\.*+?()[]{}|/", Qs = /^\(\?(?:<[=!]|<[A-Za-z_][A-Za-z0-9_]*>|[:=!>])/, Xs = /^\\([pPxu])\{([^}]*)\}/, Js = /^\{(\d+(?:,\d*)?|,\d+)\}/, Ys = /^\[:(\^?)(\p{Alphabetic}+):\]/u, Ks = /^\[:\^:\]/, Zs = /^\[(?:\.[^\]]*\.\]|=[^\]]*=\])/, er = /^(?:\\x[0-9A-Fa-f]{2}|\\u[0-9A-Fa-f]{4}|\\c[A-Za-z])/, tr = (e) => e >= "A" && e <= "Z" || e >= "a" && e <= "z", nr = (e, t) => String.fromCodePoint(e.codePointAt(t)), sr = (e) => {
	if (!/^[0-9A-Fa-f]{1,8}$/.test(e)) return null;
	const t = Number.parseInt(e, 16);
	if (t > 127) return null;
	const n = String.fromCharCode(t);
	return tr(n) ? `[${n.toLowerCase()}${n.toUpperCase()}]` : null;
}, rr = (e) => e.replace(/\[\^\(\\s\|\[([^\]]+)\]\)\]/g, "[^()|\\s$1]"), ar = "[\\s\\S]", or = () => ({
	fragment: "",
	alternatives: [],
	tail: null,
	contains_complex_set: !1
}), ir = (e) => {
	throw new SyntaxError(`Unsupported range with a set-valued character-class operand at index ${e}`);
}, lr = (e, t, n, s = !0) => {
	"range" === e.tail && ir(n), e.alternatives.push(t), e.tail = "set", e.contains_complex_set = e.contains_complex_set || s;
}, cr = (e, t, n = !1, s = -1) => {
	if (n && "range" === e.tail && ir(s), "range" === e.tail) return e.fragment += t, void (e.tail = "complete_range");
	e.fragment += t, e.tail = n ? "set" : "scalar", e.contains_complex_set = e.contains_complex_set || n;
}, ur = (e, t, n) => {
	const s = Xs.exec(e.slice(t));
	if (s) {
		const [e, r, a] = s;
		return "P" === r && "Word" === a ? lr(n, `[^${$s}]`, t) : cr(n, "x" === r ? `\\u{${a}}` : "p" === r && "Word" === a ? $s : e, "p" === r || "P" === r, t), t + e.length;
	}
	const r = er.exec(e.slice(t));
	if (r) return cr(n, r[0]), t + r[0].length;
	if (t + 1 >= e.length) throw new SyntaxError(`Unterminated escape in character class at index ${t}`);
	const a = nr(e, t + 1), o = t + 1 + a.length, i = js.get(a);
	if (void 0 !== i) return cr(n, i), o;
	const l = qs.get(a);
	if (void 0 !== l) return lr(n, l, t), o;
	const c = Vs.get(a);
	let u, d = !1;
	return void 0 !== c ? (u = c, d = "a" !== a && "e" !== a) : u = /[A-Za-z0-9]/.test(a) || Hs.includes(a) || "-" === a ? `\\${a}` : a, cr(n, u, d, t), o;
}, dr = (e) => 1 === e.length ? e[0] : `(?:(?=(?:${e.join("|")}))${ar})`, _r = (e) => dr(0 === e.fragment.length ? e.alternatives : [`[${e.fragment}]`, ...e.alternatives]), hr = (e) => {
	const t = Ls(`^(?:${e})$`, "u");
	let n = "";
	for (let s = 0; s < 26; ++s) {
		const e = String.fromCharCode(65 + s), r = String.fromCharCode(97 + s), a = t.test(e);
		a !== t.test(r) && (n += a ? r : e);
	}
	return n;
}, pr = (e, t, n, s = !0, r = 1) => {
	if (r > 256) throw new SyntaxError(`Maximum character-class nesting depth of 256 exceeded at index ${t}`);
	let a = t + 1;
	const o = "^" === e[a];
	o && ++a;
	const i = a, l = [{
		fragment: "",
		alternatives: [],
		tail: null,
		contains_complex_set: !1
	}];
	let c = l[0], u = !1;
	for (; a < e.length;) {
		const d = nr(e, a);
		if ("\\" !== d) {
			if ("]" === d) {
				if (a === i) {
					cr(c, "\\]"), ++a;
					continue;
				}
				if (null === c.tail) {
					if (l.length > 1) throw new SyntaxError(`Malformed character-class intersection with an empty operand at index ${a}`);
					throw new SyntaxError(`Empty character class at index ${t}`);
				}
				const e = l.some((e) => e.contains_complex_set);
				if (o && l.length > 1 && u) throw new SyntaxError(`Unsupported outer-negated character-class intersection with a nested negated class containing a Unicode property, POSIX class, or shorthand at index ${t}`);
				const r = _r(l[0]);
				let d = r;
				if (l.length > 1) {
					let e = "";
					for (let t = 1; t < l.length; ++t) e += `(?=${_r(l[t])})`;
					d = `(?:${e}${r})`;
				}
				const _ = 1 === l.length && 0 === c.alternatives.length;
				let h = c.fragment;
				if (n && s) {
					const e = hr(d);
					e.length > 0 && (_ ? (h += e, d = `[${h}]`) : d = dr([d, `[${e}]`]));
				}
				return {
					atom: o ? _ ? `[^${h}]` : `(?:(?!${d})${ar})` : d,
					end: a + 1,
					negated: o,
					contains_complex_set: e,
					contains_nested_negated_complex_set: u
				};
			}
			if (e.startsWith("&&", a)) {
				if (null === c.tail) throw new SyntaxError(`Malformed character-class intersection with an empty operand at index ${a}`);
				c = or(), l.push(c), a += 2;
			} else {
				if ("[" === d) {
					const t = e.slice(a);
					if (Ks.test(t)) throw new SyntaxError(`Malformed empty negated POSIX character class at index ${a}`);
					const s = Ys.exec(t);
					if (s) {
						const [, e, t] = s, r = Ws.get(t);
						if (void 0 === r) throw new SyntaxError(`Unsupported POSIX character class "${t}" at index ${a}`);
						if (n && e && ("lower" === t || "upper" === t)) throw new SyntaxError(`Unsupported negated POSIX ${t} class inside an inline case-insensitive group`);
						e ? lr(c, `[^${r}]`, a) : cr(c, r, !0, a), a += s[0].length;
						continue;
					}
					if (Zs.test(t)) throw new SyntaxError(`Unsupported POSIX collating or equivalence bracket expression at index ${a}`);
					const o = pr(e, a, n, !1, r + 1);
					lr(c, o.atom, a, o.contains_complex_set), u ||= o.contains_nested_negated_complex_set || o.negated && o.contains_complex_set, a = o.end;
					continue;
				}
				if ("-" === d) {
					const t = "]" === e[a + 1] || e.startsWith("&&", a + 1);
					"set" !== c.tail || t || ir(a), null === c.tail || "range" === c.tail || "complete_range" === c.tail || t ? cr(c, "\\-") : (c.fragment += "-", c.tail = "range"), ++a;
					continue;
				}
				cr(c, "^" === d && 0 === c.fragment.length ? "\\^" : d), a += d.length;
			}
		} else a = ur(e, a, c);
	}
	throw new SyntaxError(`${l.length > 1 ? "Unterminated character-class intersection" : "Unterminated character class"} at index ${t}`);
}, fr = (e) => {
	let t = "", n = -1, s = !1, r = !1;
	const a = [], o = (e) => {
		n = t.length, t += e, s = !1;
	};
	for (let i = 0; i < e.length;) {
		const l = nr(e, i);
		if ("\\" === l) {
			const n = Xs.exec(e.slice(i));
			if (n) {
				const [e, t, s] = n;
				let a = e;
				if ("x" === t) {
					const e = `\\u{${s}}`;
					a = r ? sr(s) ?? e : e;
				} else "Word" === s && (a = "p" === t ? Ds : Rs);
				o(a), i += e.length;
				continue;
			}
			const s = er.exec(e.slice(i));
			if (s) {
				const e = s[0];
				o(r && "c" !== e[1] ? sr(e.slice(2)) ?? e : e), i += e.length;
				continue;
			}
			if (i + 1 >= e.length) {
				t += l;
				break;
			}
			const a = nr(e, i + 1);
			if (i += 1 + a.length, "G" === a) continue;
			const c = js.get(a);
			if (void 0 !== c) {
				o(c);
				continue;
			}
			const u = Us.get(a);
			let d;
			d = void 0 !== u ? u : /[A-Za-z0-9]/.test(a) || Hs.includes(a) ? `\\${a}` : a, o(d);
			continue;
		}
		switch (l) {
			case "[": {
				const t = pr(e, i, r);
				o(t.atom), i = t.end;
				continue;
			}
			case "]":
				o("\\]"), ++i;
				continue;
			case ".":
				o("[^\\n]"), ++i;
				continue;
			case "^":
				o("(?:(?<![\\s\\S])|(?<=\\n))"), ++i;
				continue;
			case "$":
				o("(?:(?=\\n)|(?![\\s\\S]))"), ++i;
				continue;
			case "(": {
				const n = e.startsWith("(?i:", i), o = n ? "(?i:" : Qs.exec(e.slice(i))?.[0] ?? "(", l = n || "(?>" === o ? "(?:" : o;
				a.push([t.length, r]), n && (r = !0), t += l, s = !1, i += o.length;
				continue;
			}
			case ")":
				t += l, [n, r] = a.pop() ?? [-1, !1], s = !1, ++i;
				continue;
			case "|":
				t += l, n = -1, s = !1, ++i;
				continue;
			case "{": {
				const r = Js.exec(e.slice(i));
				if (!r || n < 0) {
					o("\\{"), ++i;
					continue;
				}
				const a = r[1].startsWith(",") ? `0${r[1]}` : r[1];
				i += r[0].length;
				const l = e[i];
				"+" === l || "*" === l ? (t = `${t.slice(0, n)}(?:${t.slice(n)}{${a}})${l}`, ++i) : t += `{${a}}`, s = !0;
				continue;
			}
			case "}":
				o("\\}"), ++i;
				continue;
			case "+":
				if (s) {
					++i;
					continue;
				}
				t += l, s = !0, ++i;
				continue;
			case "*":
			case "?":
				t += l, s = !0, ++i;
				continue;
			default:
				o(r && tr(l) ? `[${l.toLowerCase()}${l.toUpperCase()}]` : l), i += l.length;
				continue;
		}
	}
	return t;
}, mr = (e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), gr = (e) => e >= 19968 && e <= 40959 || e >= 13312 && e <= 19903 || e >= 131072 && e <= 173791 || e >= 173824 && e <= 177983 || e >= 177984 && e <= 178207 || e >= 178208 && e <= 183983 || e >= 63744 && e <= 64255 || e >= 194560 && e <= 195103, wr = (e) => {
	let t = 0;
	for (const n of e) ++t;
	return t;
}, yr = (...e) => Array.prototype.concat.apply([], e), br = (e) => new Map(Object.entries(e)), xr = (e) => e.replace(/\p{M}/gu, ""), vr = (e, t, n = []) => {
	if (!e || Array.isArray(e) || "object" != typeof e) return `${t} must be a valid object`;
	for (const s of n) if (!(s in e)) return `${t} must contain a "${s}" property`;
	return null;
}, Mr = class {
	constructor() {
		const e = function(...t) {
			return e._call(...t);
		};
		return Object.setPrototypeOf(e, new.target.prototype);
	}
}, kr = class extends Mr {
	constructor(e) {
		super(), this.config = e;
	}
	_call(e) {
		return this.normalize(e);
	}
}, Er = class extends kr {
	tokenize_chinese_chars(e) {
		const t = [];
		for (let n = 0; n < e.length; ++n) {
			const s = e[n];
			gr(s.charCodeAt(0)) ? (t.push(" "), t.push(s), t.push(" ")) : t.push(s);
		}
		return t.join("");
	}
	strip_accents(e) {
		return e.normalize("NFD").replace(/\p{Mn}/gu, "");
	}
	is_control(e) {
		switch (e) {
			case "	":
			case "\n":
			case "\r": return !1;
			default: return /^\p{Cc}|\p{Cf}|\p{Co}|\p{Cs}$/u.test(e);
		}
	}
	clean_text(e) {
		const t = [];
		for (const n of e) {
			const e = n.charCodeAt(0);
			0 === e || 65533 === e || this.is_control(n) || (/^\s$/.test(n) ? t.push(" ") : t.push(n));
		}
		return t.join("");
	}
	normalize(e) {
		return this.config.clean_text && (e = this.clean_text(e)), this.config.handle_chinese_chars && (e = this.tokenize_chinese_chars(e)), this.config.lowercase ? (e = e.toLowerCase(), !1 !== this.config.strip_accents && (e = this.strip_accents(e))) : this.config.strip_accents && (e = this.strip_accents(e)), e;
	}
}, Ar = class extends kr {
	constructor(e) {
		super(e), this.charsmap = e.precompiled_charsmap ?? null;
	}
	normalize(e) {
		return (e = (e = e.replace(/[\u0001-\u0008\u000B\u000E-\u001F\u007F\u008F\u009F]/gm, "")).replace(/[\u0009\u000A\u000C\u000D\u00A0\u1680\u2000-\u200F\u2028\u2029\u202F\u205F\u2581\u3000\uFEFF\uFFFD]/gm, " ")).includes("～") ? e.split("～").map((e) => e.normalize("NFKC")).join("～") : e.normalize("NFKC");
	}
}, Cr = class extends kr {
	constructor(e) {
		super(e), this.normalizers = (e.normalizers ?? []).map((e) => Br(e));
	}
	normalize(e) {
		return this.normalizers.reduce((e, t) => t ? t.normalize(e) : e, e);
	}
}, Tr = class extends kr {
	constructor(e) {
		super(e), this.pattern = Ns(this.config.pattern ?? {});
	}
	normalize(e) {
		return null === this.pattern ? e : e.replaceAll(this.pattern, this.config.content ?? "");
	}
}, Sr = class extends kr {
	constructor() {
		super(...arguments), this.form = "NFC";
	}
	normalize(e) {
		return e.normalize(this.form);
	}
}, Fr = class extends Sr {
	constructor() {
		super(...arguments), this.form = "NFC";
	}
}, Pr = class extends Sr {
	constructor() {
		super(...arguments), this.form = "NFD";
	}
}, Ir = class extends Sr {
	constructor() {
		super(...arguments), this.form = "NFKC";
	}
}, Or = class extends Sr {
	constructor() {
		super(...arguments), this.form = "NFKD";
	}
}, Lr = class extends kr {
	normalize(e) {
		return this.config.strip_left && this.config.strip_right ? e = e.trim() : (this.config.strip_left && (e = e.trimStart()), this.config.strip_right && (e = e.trimEnd())), e;
	}
}, zr = class extends kr {
	normalize(e) {
		return xr(e);
	}
}, Nr = class extends kr {
	normalize(e) {
		return e.toLowerCase();
	}
}, $r = class extends kr {
	normalize(e) {
		return this.config.prepend + e;
	}
}, Br = function(e) {
	if (null === e) return null;
	switch (e.type) {
		case "BertNormalizer": return new Er(e);
		case "Precompiled": return new Ar(e);
		case "Sequence": return new Cr(e);
		case "Replace": return new Tr(e);
		case "NFC": return new Fr(e);
		case "NFD": return new Pr(e);
		case "NFKC": return new Ir(e);
		case "NFKD": return new Or(e);
		case "Strip": return new Lr(e);
		case "StripAccents": return new zr(e);
		case "Lowercase": return new Nr(e);
		case "Prepend": return new $r(e);
		default: throw new Error(`Unknown Normalizer type: ${e.type}`);
	}
}, Dr = class extends Mr {
	pre_tokenize(e, t) {
		return (Array.isArray(e) ? e.map((e) => this.pre_tokenize_text(e, t)) : this.pre_tokenize_text(e, t)).flat();
	}
	_call(e, t) {
		return this.pre_tokenize(e, t);
	}
}, Rr = (() => {
	const e = [
		...Array.from({ length: "~".charCodeAt(0) - "!".charCodeAt(0) + 1 }, (e, t) => t + "!".charCodeAt(0)),
		...Array.from({ length: "¬".charCodeAt(0) - "¡".charCodeAt(0) + 1 }, (e, t) => t + "¡".charCodeAt(0)),
		...Array.from({ length: "ÿ".charCodeAt(0) - "®".charCodeAt(0) + 1 }, (e, t) => t + "®".charCodeAt(0))
	], t = e.slice();
	let n = 0;
	for (let r = 0; r < 256; ++r) e.includes(r) || (e.push(r), t.push(256 + n), n += 1);
	const s = t.map((e) => String.fromCharCode(e));
	return Object.fromEntries(e.map((e, t) => [e, s[t]]));
})(), Gr = (Fs = Rr, Object.fromEntries(Object.entries(Fs).map(([e, t]) => [t, e]))), Ur = "\\p{P}\\u0021-\\u002F\\u003A-\\u0040\\u005B-\\u0060\\u007B-\\u007E", Vr = class extends Dr {
	constructor(e) {
		super(), this.config = e, this.add_prefix_space = this.config.add_prefix_space ?? !1, this.trim_offsets = this.config.trim_offsets ?? !1, this.use_regex = this.config.use_regex ?? !0, this.pattern = /'s|'t|'re|'ve|'m|'ll|'d| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+/gu, this.byte_encoder = Rr, this.text_encoder = new TextEncoder();
	}
	pre_tokenize_text(e, t) {
		return this.add_prefix_space && !e.startsWith(" ") && (e = " " + e), (this.use_regex ? e.match(this.pattern) || [] : [e]).map((e) => Array.from(this.text_encoder.encode(e), (e) => this.byte_encoder[e]).join(""));
	}
}, qr = class extends Dr {
	pre_tokenize_text(e, t) {
		return e.match(/\w+|[^\w\s]+/g) || [];
	}
}, jr = class extends Dr {
	constructor(e) {
		super(), this.replacement = e.replacement ?? "▁", this.str_rep = e.str_rep || this.replacement, this.prepend_scheme = e.prepend_scheme ?? "always";
	}
	pre_tokenize_text(e, t) {
		const { section_index: n } = t ?? {};
		let s = e.replaceAll(" ", this.str_rep);
		return s.startsWith(this.replacement) || "always" !== this.prepend_scheme && ("first" !== this.prepend_scheme || 0 !== n) || (s = this.str_rep + s), [s];
	}
}, Wr = class extends Dr {
	constructor(e) {
		super(), this.config = e, this.pattern = Ns(this.config.pattern ?? {}, this.config.invert ?? !0);
	}
	pre_tokenize_text(e) {
		return null === this.pattern ? [] : this.config.invert ? (e.match(this.pattern) || []).filter((e) => e) : "removed" === this.config.behavior?.toLowerCase() ? e.split(this.pattern).filter((e) => e) : ((e, t) => {
			const n = [];
			let s = 0;
			for (const r of e.matchAll(t)) {
				const t = r[0];
				s < r.index && n.push(e.slice(s, r.index)), t.length > 0 && n.push(t), s = r.index + t.length;
			}
			return s < e.length && n.push(e.slice(s)), n;
		})(e, this.pattern);
	}
}, Hr = class extends Dr {
	constructor(e) {
		super(), this.config = e, this.pattern = new RegExp(`[^${Ur}]+|[${Ur}]+`, "gu");
	}
	pre_tokenize_text(e) {
		return e.match(this.pattern) || [];
	}
}, Qr = class extends Dr {
	constructor(e) {
		super(), this.config = e;
		const t = "[^\\d]+|\\d" + (this.config.individual_digits ? "" : "+");
		this.pattern = new RegExp(t, "gu");
	}
	pre_tokenize_text(e) {
		return e.match(this.pattern) || [];
	}
}, Xr = class extends Dr {
	constructor() {
		super(), this.pattern = new RegExp(`[^\\s${Ur}]+|[${Ur}]`, "gu");
	}
	pre_tokenize_text(e, t) {
		return e.trim().match(this.pattern) || [];
	}
}, Jr = class extends Dr {
	constructor(e) {
		super(), this.config = e, this.pattern = Ns(this.config.pattern ?? {}), this.content = this.config.content ?? "";
	}
	pre_tokenize_text(e) {
		return null === this.pattern ? [e] : [e.replaceAll(this.pattern, this.config.content ?? "")];
	}
}, Yr = class extends Dr {
	constructor(e) {
		super(), this.tokenizers = (e.pretokenizers ?? []).map((e) => ea(e));
	}
	pre_tokenize_text(e, t) {
		return this.tokenizers.reduce((e, n) => n ? n.pre_tokenize(e, t) : e, [e]);
	}
}, Kr = class extends Dr {
	pre_tokenize_text(e) {
		return ((e) => e.match(/\S+/g) || [])(e);
	}
}, Zr = class extends Dr {
	constructor(e) {
		super(), this.config = e, this._length = e.length;
	}
	pre_tokenize_text(e) {
		const t = [];
		for (let n = 0; n < e.length; n += this._length) t.push(e.slice(n, n + this._length));
		return t;
	}
}, ea = function(e) {
	if (null === e) return null;
	switch (e.type) {
		case "BertPreTokenizer": return new Xr();
		case "Sequence": return new Yr(e);
		case "Whitespace": return new qr();
		case "WhitespaceSplit": return new Kr();
		case "Metaspace": return new jr(e);
		case "ByteLevel": return new Vr(e);
		case "Split": return new Wr(e);
		case "Punctuation": return new Hr(e);
		case "Digits": return new Qr(e);
		case "Replace": return new Jr(e);
		case "FixedLength": return new Zr(e);
		default: throw new Error(`Unknown PreTokenizer type: ${e.type}`);
	}
}, ta = class extends Mr {
	constructor(e) {
		super(), this.config = e, this.vocab = [], this.tokens_to_ids = /* @__PURE__ */ new Map(), this.unk_token_id = void 0, this.unk_token = void 0, this.end_of_word_suffix = void 0, this.fuse_unk = this.config.fuse_unk ?? !1;
	}
	_call(e) {
		let t = this.encode(e);
		return this.fuse_unk && (t = ((e, t, n) => {
			const s = [];
			let r = 0;
			for (; r < e.length;) if (s.push(e[r]), (t.get(e[r]) ?? n) === n) for (; ++r < e.length && (t.get(e[r]) ?? n) === n;) t.get(s.at(-1)) !== n && (s[s.length - 1] += e[r]);
			else ++r;
			return s;
		})(t, this.tokens_to_ids, this.unk_token_id)), t;
	}
}, na = class extends ta {
	constructor(e) {
		super(e), this.max_input_chars_per_word = 100, this.tokens_to_ids = br(e.vocab), this.unk_token_id = this.tokens_to_ids.get(e.unk_token), this.unk_token = e.unk_token, this.max_input_chars_per_word = e.max_input_chars_per_word ?? 100, this.vocab = new Array(this.tokens_to_ids.size);
		for (const [t, n] of this.tokens_to_ids) this.vocab[n] = t;
	}
	encode(e) {
		const t = [];
		for (const n of e) {
			const e = [...n];
			if (e.length > this.max_input_chars_per_word) {
				t.push(this.unk_token);
				continue;
			}
			let s = !1, r = 0;
			const a = [];
			for (; r < e.length;) {
				let t = e.length, n = null;
				for (; r < t;) {
					let s = e.slice(r, t).join("");
					if (r > 0 && (s = this.config.continuing_subword_prefix + s), this.tokens_to_ids.has(s)) {
						n = s;
						break;
					}
					--t;
				}
				if (null === n) {
					s = !0;
					break;
				}
				a.push(n), r = t;
			}
			s ? t.push(this.unk_token) : t.push(...a);
		}
		return t;
	}
}, sa = class e {
	constructor(e, t) {
		this.is_leaf = e, this.children = t;
	}
	static default() {
		return new e(!1, /* @__PURE__ */ new Map());
	}
}, ra = class {
	constructor() {
		this.root = sa.default();
	}
	extend(e) {
		for (const t of e) this.push(t);
	}
	push(e) {
		let t = this.root;
		for (const n of e) {
			let e = t.children.get(n);
			void 0 === e && (e = sa.default(), t.children.set(n, e)), t = e;
		}
		t.is_leaf = !0;
	}
	*common_prefix_search(e, t = 0) {
		let n = this.root;
		if (void 0 === n) return;
		let s = "";
		for (let r = t; r < e.length; ++r) {
			const t = e[r];
			if (s += t, n = n.children.get(t), void 0 === n) return;
			n.is_leaf && (yield s);
		}
	}
}, aa = class e {
	constructor(e, t, n, s, r) {
		this.token_id = e, this.node_id = t, this.pos = n, this.length = s, this.score = r, this.prev = null, this.backtrace_score = 0;
	}
	clone() {
		const t = new e(this.token_id, this.node_id, this.pos, this.length, this.score);
		return t.prev = this.prev, t.backtrace_score = this.backtrace_score, t;
	}
}, oa = class {
	constructor(e, t, n) {
		this.chars = Array.from(e), this.len = this.chars.length, this.bos_token_id = t, this.eos_token_id = n, this.nodes = [], this.begin_nodes = Array.from({ length: this.len + 1 }, () => []), this.end_nodes = Array.from({ length: this.len + 1 }, () => []);
		const s = new aa(this.bos_token_id ?? 0, 0, 0, 0, 0), r = new aa(this.eos_token_id ?? 0, 1, this.len, 0, 0);
		this.nodes.push(s.clone()), this.nodes.push(r.clone()), this.begin_nodes[this.len].push(r), this.end_nodes[0].push(s);
	}
	insert(e, t, n, s) {
		const r = this.nodes.length, a = new aa(s, r, e, t, n);
		this.begin_nodes[e].push(a), this.end_nodes[e + t].push(a), this.nodes.push(a);
	}
	viterbi() {
		const e = this.len;
		let t = 0;
		for (; t <= e;) {
			if (0 == this.begin_nodes[t].length) return [];
			for (let e of this.begin_nodes[t]) {
				e.prev = null;
				let n = 0, s = null;
				for (let r of this.end_nodes[t]) {
					const t = r.backtrace_score + e.score;
					(null === s || t > n) && (s = r.clone(), n = t);
				}
				if (null === s) return [];
				e.prev = s, e.backtrace_score = n;
			}
			++t;
		}
		const n = [], s = this.begin_nodes[e][0].prev;
		if (null === s) return [];
		let r = s.clone();
		for (; null !== r.prev;) n.push(r.clone()), r = r.clone().prev.clone();
		return n.reverse(), n;
	}
	piece(e) {
		return this.chars.slice(e.pos, e.pos + e.length).join("");
	}
	tokens() {
		return this.viterbi().map((e) => this.piece(e));
	}
	token_ids() {
		return this.viterbi().map((e) => e.token_id);
	}
}, ia = class extends ta {
	constructor(e, t) {
		super(e);
		const n = e.vocab.length;
		this.vocab = new Array(n), this.scores = new Array(n);
		for (let s = 0; s < n; ++s) [this.vocab[s], this.scores[s]] = e.vocab[s];
		this.unk_token_id = e.unk_id, this.unk_token = this.vocab[e.unk_id], this.tokens_to_ids = new Map(this.vocab.map((e, t) => [e, t])), this.bos_token = " ", this.bos_token_id = this.tokens_to_ids.get(this.bos_token), this.eos_token = t, this.eos_token_id = this.tokens_to_ids.get(this.eos_token), this.unk_token = this.vocab[this.unk_token_id], this.min_score = function(e) {
			if (0 === e.length) throw new Error("Array must not be empty");
			let t = e[0], n = 0;
			for (let s = 1; s < e.length; ++s) e[s] < t && (t = e[s], n = s);
			return [t, n];
		}(this.scores)[0], this.unk_score = this.min_score - 10, this.scores[this.unk_token_id] = this.unk_score, this.trie = new ra(), this.trie.extend(this.vocab), this.fuse_unk = !0;
	}
	populate_nodes(e) {
		const t = e.chars;
		let n = 0;
		for (; n < t.length;) {
			let s = !1;
			const r = this.trie.common_prefix_search(t, n);
			for (const t of r) {
				const r = this.tokens_to_ids.get(t), a = this.scores[r], o = wr(t);
				e.insert(n, o, a, r), s || 1 !== o || (s = !0);
			}
			s || e.insert(n, 1, this.unk_score, this.unk_token_id), n += 1;
		}
	}
	tokenize(e) {
		const t = new oa(e, this.bos_token_id, this.eos_token_id);
		return this.populate_nodes(t), t.tokens();
	}
	encode(e) {
		const t = [];
		for (const n of e) {
			const e = this.tokenize(n);
			t.push(...e);
		}
		return t;
	}
}, la = class {
	constructor(e = (e, t) => e > t, t = 1 / 0) {
		this._heap = [], this._comparator = e, this._max_size = t;
	}
	get size() {
		return this._heap.length;
	}
	is_empty() {
		return 0 === this.size;
	}
	peek() {
		return this._heap[0];
	}
	push(...e) {
		return this.extend(e);
	}
	extend(e) {
		for (const t of e) if (this.size < this._max_size) this._heap.push(t), this._sift_up();
		else {
			const e = this._smallest();
			this._comparator(t, this._heap[e]) && (this._heap[e] = t, this._sift_up_from(e));
		}
		return this.size;
	}
	pop() {
		const e = this.peek(), t = this.size - 1;
		return t > 0 && this._swap(0, t), this._heap.pop(), this._sift_down(), e;
	}
	replace(e) {
		const t = this.peek();
		return this._heap[0] = e, this._sift_down(), t;
	}
	_parent(e) {
		return (e + 1 >>> 1) - 1;
	}
	_left(e) {
		return 1 + (e << 1);
	}
	_right(e) {
		return e + 1 << 1;
	}
	_greater(e, t) {
		return this._comparator(this._heap[e], this._heap[t]);
	}
	_swap(e, t) {
		const n = this._heap[e];
		this._heap[e] = this._heap[t], this._heap[t] = n;
	}
	_sift_up() {
		this._sift_up_from(this.size - 1);
	}
	_sift_up_from(e) {
		for (; e > 0 && this._greater(e, this._parent(e));) this._swap(e, this._parent(e)), e = this._parent(e);
	}
	_sift_down() {
		let e = 0;
		for (; this._left(e) < this.size && this._greater(this._left(e), e) || this._right(e) < this.size && this._greater(this._right(e), e);) {
			const t = this._right(e) < this.size && this._greater(this._right(e), this._left(e)) ? this._right(e) : this._left(e);
			this._swap(e, t), e = t;
		}
	}
	_smallest() {
		return 2 ** Math.floor(Math.log2(this.size)) - 1;
	}
}, ca = class {
	constructor(e) {
		this.capacity = e, this.cache = /* @__PURE__ */ new Map();
	}
	get(e) {
		if (!this.cache.has(e)) return;
		const t = this.cache.get(e);
		return this.cache.delete(e), this.cache.set(e, t), t;
	}
	put(e, t) {
		this.cache.has(e) && this.cache.delete(e), this.cache.set(e, t), this.cache.size > this.capacity && this.cache.delete(this.cache.keys().next().value);
	}
	clear() {
		this.cache.clear();
	}
}, ua = class extends ta {
	constructor(e) {
		super(e), this.tokens_to_ids = br(e.vocab), this.unk_token_id = this.tokens_to_ids.get(e.unk_token), this.unk_token = e.unk_token, this.vocab = new Array(this.tokens_to_ids.size);
		for (const [n, s] of this.tokens_to_ids) this.vocab[s] = n;
		const t = Array.isArray(e.merges[0]);
		this.merges = t ? e.merges : e.merges.map((e) => e.split(" ", 2)), this.bpe_ranks = new Map(this.merges.map((e, t) => [JSON.stringify(e), t])), this.end_of_word_suffix = e.end_of_word_suffix, this.continuing_subword_suffix = e.continuing_subword_suffix ?? null, this.byte_fallback = this.config.byte_fallback ?? !1, this.byte_fallback && (this.text_encoder = new TextEncoder()), this.ignore_merges = this.config.ignore_merges ?? !1, this.max_length_to_cache = 256, this.cache_capacity = 1e4, this.cache = new ca(this.cache_capacity);
	}
	clear_cache() {
		this.cache.clear();
	}
	bpe(e) {
		if (0 === e.length) return [];
		const t = this.cache.get(e);
		if (void 0 !== t) return t;
		const n = Array.from(e);
		this.end_of_word_suffix && (n[n.length - 1] += this.end_of_word_suffix);
		let s = [];
		if (n.length > 1) {
			const e = new la((e, t) => e.score < t.score);
			let t = {
				token: n[0],
				bias: 0,
				prev: null,
				next: null
			}, r = t;
			for (let s = 1; s < n.length; ++s) {
				const t = {
					bias: s / n.length,
					token: n[s],
					prev: r,
					next: null
				};
				r.next = t, this.add_node(e, r), r = t;
			}
			for (; !e.is_empty();) {
				const n = e.pop();
				if (n.deleted || !n.next || n.next.deleted) continue;
				if (n.deleted = !0, n.next.deleted = !0, n.prev) {
					const e = { ...n.prev };
					n.prev.deleted = !0, n.prev = e, e.prev ? e.prev.next = e : t = e;
				}
				const s = {
					token: n.token + n.next.token,
					bias: n.bias,
					prev: n.prev,
					next: n.next.next
				};
				s.prev ? (s.prev.next = s, this.add_node(e, s.prev)) : t = s, s.next && (s.next.prev = s, this.add_node(e, s));
			}
			for (let n = t; null !== n; n = n.next) s.push(n.token);
		} else s = n;
		if (this.continuing_subword_suffix) for (let r = 0; r < s.length - 1; ++r) s[r] += this.continuing_subword_suffix;
		return e.length < this.max_length_to_cache && this.cache.put(e, s), s;
	}
	add_node(e, t) {
		const n = this.bpe_ranks.get(JSON.stringify([t.token, t.next.token]));
		void 0 !== n && (t.score = n + t.bias, e.push(t));
	}
	encode(e) {
		const t = [];
		for (const n of e) {
			if (this.ignore_merges && this.tokens_to_ids.has(n)) {
				t.push(n);
				continue;
			}
			const e = this.bpe(n);
			for (const n of e) if (this.tokens_to_ids.has(n)) t.push(n);
			else if (this.byte_fallback) {
				const e = Array.from(this.text_encoder.encode(n)).map((e) => `<0x${e.toString(16).toUpperCase().padStart(2, "0")}>`);
				e.every((e) => this.tokens_to_ids.has(e)) ? t.push(...e) : null != this.unk_token && t.push(this.unk_token);
			} else null != this.unk_token && t.push(this.unk_token);
		}
		return t;
	}
}, da = class extends ta {
	constructor(e, t) {
		super(e);
		const n = e.vocab;
		this.tokens_to_ids = br(t.target_lang ? n[t.target_lang] : n), this.bos_token = t.bos_token, this.bos_token_id = this.tokens_to_ids.get(this.bos_token), this.eos_token = t.eos_token, this.eos_token_id = this.tokens_to_ids.get(this.eos_token), this.pad_token = t.pad_token, this.pad_token_id = this.tokens_to_ids.get(this.pad_token), this.unk_token = t.unk_token, this.unk_token_id = this.tokens_to_ids.get(this.unk_token), this.vocab = new Array(this.tokens_to_ids.size);
		for (const [s, r] of this.tokens_to_ids) this.vocab[r] = s;
	}
	encode(e) {
		return e;
	}
}, _a = class extends Mr {
	constructor(e) {
		super(), this.config = e;
	}
	_call(e, ...t) {
		return this.post_process(e, ...t);
	}
}, ha = class extends _a {
	post_process(e, t = null, n = !0) {
		const s = null === t ? this.config.single : this.config.pair;
		let r = [], a = [];
		for (const o of s) "SpecialToken" in o ? n && (r.push(o.SpecialToken.id), a.push(o.SpecialToken.type_id)) : "Sequence" in o && ("A" === o.Sequence.id ? (r = yr(r, e), a = yr(a, new Array(e.length).fill(o.Sequence.type_id))) : "B" === o.Sequence.id && (r = yr(r, t), a = yr(a, new Array(t.length).fill(o.Sequence.type_id))));
		return {
			tokens: r,
			token_type_ids: a
		};
	}
}, pa = class extends _a {
	post_process(e, t = null) {
		return {
			tokens: e,
			tokens_pair: t
		};
	}
}, fa = class extends _a {
	constructor(e) {
		super(e), this.sep = e.sep, this.cls = e.cls;
	}
	post_process(e, t = null, n = !0) {
		n && (e = yr([this.cls[0]], e, [this.sep[0]]));
		let s = new Array(e.length).fill(0);
		if (t) {
			const r = [], a = n ? [this.sep[0]] : [];
			e = yr(e, r, t, a), s = yr(s, new Array(t.length + r.length + a.length).fill(1));
		}
		return {
			tokens: e,
			token_type_ids: s
		};
	}
}, ma = class extends _a {
	constructor(e) {
		super(e), this.sep = e.sep, this.cls = e.cls;
	}
	post_process(e, t, n = !0) {
		n && (e = yr([this.cls[0]], e, [this.sep[0]]));
		let s = new Array(e.length).fill(0);
		if (t) {
			const r = n ? [this.sep[0]] : [], a = n ? [this.sep[0]] : [];
			e = yr(e, r, t, a), s = yr(s, new Array(t.length + r.length + a.length).fill(1));
		}
		return {
			tokens: e,
			token_type_ids: s
		};
	}
}, ga = class extends _a {
	constructor(e) {
		super(e), this.processors = (e.processors ?? []).map((e) => wa(e));
	}
	post_process(e, t = null, n = !0) {
		let s = {
			tokens: e,
			tokens_pair: t
		};
		for (const r of this.processors) s = r.post_process(s.tokens, s.tokens_pair, n);
		return s;
	}
}, wa = function(e) {
	if (null === e) return null;
	switch (e.type) {
		case "TemplateProcessing": return new ha(e);
		case "ByteLevel": return new pa(e);
		case "BertProcessing": return new fa(e);
		case "RobertaProcessing": return new ma(e);
		case "Sequence": return new ga(e);
		default: throw new Error(`Unknown PostProcessor type: ${e.type}`);
	}
}, ya = class extends Mr {
	constructor(e) {
		super(), this.config = e, this.added_tokens = [], this.end_of_word_suffix = null, this.trim_offsets = "trim_offsets" in e && e.trim_offsets;
	}
	_call(e) {
		return this.decode(e);
	}
	decode(e) {
		return this.decode_chain(e).join("");
	}
}, ba = class extends ya {
	constructor(e) {
		super(e), this.byte_decoder = Gr, this.text_decoder = new TextDecoder("utf-8", {
			fatal: !1,
			ignoreBOM: !0
		}), this.end_of_word_suffix = null;
	}
	convert_tokens_to_string(e) {
		const t = e.join(""), n = new Uint8Array([...t].map((e) => this.byte_decoder[e]));
		return this.text_decoder.decode(n);
	}
	decode_chain(e) {
		const t = [];
		let n = [];
		for (const s of e) void 0 !== this.added_tokens.find((e) => e.content === s) ? (n.length > 0 && (t.push(this.convert_tokens_to_string(n)), n = []), t.push(s)) : n.push(s);
		return n.length > 0 && t.push(this.convert_tokens_to_string(n)), t;
	}
}, xa = class extends ya {
	constructor(e) {
		super(e), this.cleanup = e.cleanup;
	}
	decode_chain(e) {
		return e.map((e, t) => {
			if (0 !== t) {
				const t = this.config.prefix;
				e = t && e.startsWith(t) ? e.replace(t, "") : " " + e;
			}
			return this.cleanup && (e = zs(e)), e;
		});
	}
}, va = class extends ya {
	constructor(e) {
		super(e), this.replacement = e.replacement ?? "▁";
	}
	decode_chain(e) {
		const t = [];
		for (let n = 0; n < e.length; ++n) {
			let s = e[n].replaceAll(this.replacement, " ");
			0 == n && s.startsWith(" ") && (s = s.substring(1)), t.push(s);
		}
		return t;
	}
}, Ma = class extends ya {
	constructor(e) {
		super(e), this.suffix = e.suffix ?? "";
	}
	decode_chain(e) {
		return e.map((t, n) => t.replaceAll(this.suffix, n === e.length - 1 ? "" : " "));
	}
}, ka = class extends ya {
	constructor(e) {
		super(e), this.pad_token = e.pad_token ?? "", this.word_delimiter_token = e.word_delimiter_token ?? "", this.cleanup = e.cleanup;
	}
	convert_tokens_to_string(e) {
		if (0 === e.length) return "";
		const t = [e[0]];
		for (let s = 1; s < e.length; ++s) e[s] !== t.at(-1) && t.push(e[s]);
		let n = t.filter((e) => e !== this.pad_token).join("");
		return this.cleanup && (n = zs(n).replaceAll(this.word_delimiter_token, " ").trim()), n;
	}
	decode_chain(e) {
		return [this.convert_tokens_to_string(e)];
	}
}, Ea = class extends ya {
	constructor(e) {
		super(e), this.decoders = (e.decoders ?? []).map((e) => Fa(e));
	}
	decode_chain(e) {
		return this.decoders.reduce((e, t) => t.decode_chain(e), e);
	}
}, Aa = class extends ya {
	constructor(e) {
		super(e), this.pattern = Ns(this.config.pattern);
	}
	decode_chain(e) {
		const t = this.config.content ?? "", n = this.pattern;
		return null === n ? e : e.map((e) => e.replaceAll(n, t));
	}
}, Ca = class extends ya {
	decode_chain(e) {
		return [e.join("")];
	}
}, Ta = class extends ya {
	constructor(e) {
		super(e), this.content = e.content ?? "", this.start = e.start ?? 0, this.stop = e.stop ?? 0;
	}
	decode_chain(e) {
		return e.map((e) => {
			let t = 0;
			for (let s = 0; s < this.start && e[s] === this.content; ++s) t = s + 1;
			let n = e.length;
			for (let s = 0; s < this.stop; ++s) {
				const t = e.length - s - 1;
				if (e[t] !== this.content) break;
				n = t;
			}
			return e.slice(t, n);
		});
	}
}, Sa = class extends ya {
	constructor(e) {
		super(e), this.text_decoder = new TextDecoder();
	}
	decode_chain(e) {
		const t = [];
		let n = [];
		for (const s of e) {
			let e = null;
			if (6 === s.length && s.startsWith("<0x") && s.endsWith(">")) {
				const t = parseInt(s.slice(3, 5), 16);
				isNaN(t) || (e = t);
			}
			if (null !== e) n.push(e);
			else {
				if (n.length > 0) {
					const e = this.text_decoder.decode(Uint8Array.from(n));
					t.push(e), n = [];
				}
				t.push(s);
			}
		}
		if (n.length > 0) {
			const e = this.text_decoder.decode(Uint8Array.from(n));
			t.push(e), n = [];
		}
		return t;
	}
}, Fa = function(e) {
	if (null === e) return null;
	switch (e.type) {
		case "ByteLevel": return new ba(e);
		case "WordPiece": return new xa(e);
		case "Metaspace": return new va(e);
		case "BPEDecoder": return new Ma(e);
		case "CTC": return new ka(e);
		case "Sequence": return new Ea(e);
		case "Replace": return new Aa(e);
		case "Fuse": return new Ca(e);
		case "Strip": return new Ta(e);
		case "ByteFallback": return new Sa(e);
		default: throw new Error(`Unknown Decoder type: ${e.type}`);
	}
}, Pa = class {
	constructor(e, t) {
		const n = vr(e, "Tokenizer", [
			"model",
			"decoder",
			"post_processor",
			"pre_tokenizer",
			"normalizer"
		]);
		if (n) throw new Error(n);
		const s = vr(t, "Config");
		if (s) throw new Error(s);
		this.tokenizer = e, this.config = t, this.normalizer = Br(this.tokenizer.normalizer), this.pre_tokenizer = ea(this.tokenizer.pre_tokenizer), this.model = function(e, t) {
			switch (e.type) {
				case "WordPiece": return new na(e);
				case "Unigram": return new ia(e, t.eos_token);
				case "BPE": return new ua(e);
				default:
					if (e.vocab) return Array.isArray(e.vocab) ? new ia(e, t.eos_token) : Object.hasOwn(e, "continuing_subword_prefix") && Object.hasOwn(e, "unk_token") ? Object.hasOwn(e, "merges") ? new ua(e) : new na(e) : new da(e, {
						target_lang: t.target_lang,
						bos_token: t.bos_token,
						eos_token: t.eos_token,
						pad_token: t.pad_token,
						unk_token: t.unk_token
					});
					throw new Error(`Unknown TokenizerModel type: ${e?.type}`);
			}
		}(this.tokenizer.model, this.config), this.post_processor = wa(this.tokenizer.post_processor), this.decoder = Fa(this.tokenizer.decoder), this.special_tokens = [], this.all_special_ids = [], this.added_tokens = [];
		const r = [], a = [];
		this.added_tokens_map = /* @__PURE__ */ new Map();
		for (const o of this.tokenizer.added_tokens) {
			const e = new Os(o);
			if (this.added_tokens.push(e), this.model.tokens_to_ids.set(e.content, e.id), this.model.vocab[e.id] = e.content, e.special && (this.special_tokens.push(e.content), this.all_special_ids.push(e.id)), this.added_tokens_map.set(e.content, e), e.normalized && null !== this.normalizer) {
				const t = this.normalizer(e.content);
				a.push(t), this.added_tokens_map.set(t, e);
			} else r.push(e.content);
		}
		(this.config.additional_special_tokens ?? []).forEach((e) => {
			this.special_tokens.includes(e) || this.special_tokens.push(e);
		}), this.decoder && (this.decoder.added_tokens = this.added_tokens, this.decoder.end_of_word_suffix = this.model.end_of_word_suffix), this.splitter_unnormalized = new Is(r), this.splitter_normalized = new Is(a), this.remove_space = this.config.remove_space, this.clean_up_tokenization_spaces = this.config.clean_up_tokenization_spaces ?? !0, this.do_lowercase_and_remove_accent = this.config.do_lowercase_and_remove_accent ?? !1;
	}
	encode(e, { text_pair: t = null, add_special_tokens: n = !0, return_token_type_ids: s = null } = {}) {
		const { tokens: r, token_type_ids: a } = this.tokenize_helper(e, {
			text_pair: t,
			add_special_tokens: n
		}), o = r.map((e) => this.added_tokens_map.get(e)?.id ?? this.model.tokens_to_ids.get(e) ?? this.model.unk_token_id), i = {
			ids: o,
			tokens: r,
			attention_mask: new Array(o.length).fill(1)
		};
		return s && a && (i.token_type_ids = a), i;
	}
	decode(e, t = {}) {
		if (!Array.isArray(e) || 0 === e.length || (n = e[0], !Number.isInteger(n) && "bigint" != typeof n)) throw Error("token_ids must be a non-empty array of integers.");
		var n;
		let s = e.map((e) => this.model.vocab[Number(e)] ?? this.model.unk_token);
		t.skip_special_tokens && (s = s.filter((e) => !this.special_tokens.includes(e)));
		let r = this.decoder ? this.decoder(s) : s.join(" ");
		return this.decoder && this.decoder.end_of_word_suffix && (r = r.replaceAll(this.decoder.end_of_word_suffix, " "), t.skip_special_tokens && (r = r.trim())), (t.clean_up_tokenization_spaces ?? this.clean_up_tokenization_spaces) && (r = zs(r)), r;
	}
	tokenize(e, { text_pair: t = null, add_special_tokens: n = !1 } = {}) {
		return this.tokenize_helper(e, {
			text_pair: t,
			add_special_tokens: n
		}).tokens;
	}
	encode_text(e) {
		if (null === e) return null;
		const t = this.splitter_unnormalized.split(e);
		return t.forEach((e, n) => {
			const s = this.added_tokens_map.get(e);
			s && (s.lstrip && n > 0 && (t[n - 1] = t[n - 1].trimEnd()), s.rstrip && n < t.length - 1 && (t[n + 1] = t[n + 1].trimStart()));
		}), t.flatMap((e, t) => {
			if (0 === e.length) return [];
			if (this.added_tokens_map.has(e)) return [e];
			if (!0 === this.remove_space && (e = e.trim().split(/\s+/).join(" ")), this.do_lowercase_and_remove_accent && (e = ((e) => xr(e.toLowerCase()))(e)), null !== this.normalizer && (e = this.normalizer(e)), 0 === e.length) return [];
			const n = this.splitter_normalized.split(e);
			return n.forEach((e, t) => {
				const s = this.added_tokens_map.get(e);
				s && (s.lstrip && t > 0 && (n[t - 1] = n[t - 1].trimEnd()), s.rstrip && t < n.length - 1 && (n[t + 1] = n[t + 1].trimStart()));
			}), n.flatMap((e) => {
				if (0 === e.length) return [];
				if (this.added_tokens_map.has(e)) return [e];
				const n = null !== this.pre_tokenizer ? this.pre_tokenizer(e, { section_index: t }) : [e];
				return this.model(n);
			});
		});
	}
	tokenize_helper(e, { text_pair: t = null, add_special_tokens: n = !0 }) {
		const s = this.encode_text(e), r = this.encode_text(t || null);
		return this.post_processor ? this.post_processor(s, r, n) : { tokens: yr(s ?? [], r ?? []) };
	}
	token_to_id(e) {
		return this.model.tokens_to_ids.get(e);
	}
	id_to_token(e) {
		return this.model.vocab[e];
	}
	get_added_tokens_decoder() {
		const e = /* @__PURE__ */ new Map();
		for (const t of this.added_tokens) e.set(t.id, t);
		return e;
	}
	get_vocab(e = !0) {
		const t = /* @__PURE__ */ new Map();
		for (let n = 0; n < this.model.vocab.length; ++n) {
			const s = this.model.vocab[n];
			!e && this.added_tokens_map.has(s) || t.set(s, n);
		}
		return t;
	}
}, Ia = Object.defineProperty, Oa = Object.freeze({
	Text: "Text",
	NumericLiteral: "NumericLiteral",
	StringLiteral: "StringLiteral",
	Identifier: "Identifier",
	Equals: "Equals",
	OpenParen: "OpenParen",
	CloseParen: "CloseParen",
	OpenStatement: "OpenStatement",
	CloseStatement: "CloseStatement",
	OpenExpression: "OpenExpression",
	CloseExpression: "CloseExpression",
	OpenSquareBracket: "OpenSquareBracket",
	CloseSquareBracket: "CloseSquareBracket",
	OpenCurlyBracket: "OpenCurlyBracket",
	CloseCurlyBracket: "CloseCurlyBracket",
	Comma: "Comma",
	Dot: "Dot",
	Colon: "Colon",
	Pipe: "Pipe",
	CallOperator: "CallOperator",
	AdditiveBinaryOperator: "AdditiveBinaryOperator",
	MultiplicativeBinaryOperator: "MultiplicativeBinaryOperator",
	ExponentiationBinaryOperator: "ExponentiationBinaryOperator",
	ComparisonBinaryOperator: "ComparisonBinaryOperator",
	UnaryOperator: "UnaryOperator",
	Comment: "Comment"
}), La = class {
	constructor(e, t) {
		this.value = e, this.type = t;
	}
};
function za(e) {
	return /\w/.test(e);
}
function Na(e) {
	return /[0-9]/.test(e);
}
function $a(e) {
	return /\s/.test(e);
}
var Ba = [
	["{%", Oa.OpenStatement],
	["%}", Oa.CloseStatement],
	["{{", Oa.OpenExpression],
	["}}", Oa.CloseExpression],
	["(", Oa.OpenParen],
	[")", Oa.CloseParen],
	["{", Oa.OpenCurlyBracket],
	["}", Oa.CloseCurlyBracket],
	["[", Oa.OpenSquareBracket],
	["]", Oa.CloseSquareBracket],
	[",", Oa.Comma],
	[".", Oa.Dot],
	[":", Oa.Colon],
	["|", Oa.Pipe],
	["<=", Oa.ComparisonBinaryOperator],
	[">=", Oa.ComparisonBinaryOperator],
	["==", Oa.ComparisonBinaryOperator],
	["!=", Oa.ComparisonBinaryOperator],
	["<", Oa.ComparisonBinaryOperator],
	[">", Oa.ComparisonBinaryOperator],
	["+", Oa.AdditiveBinaryOperator],
	["-", Oa.AdditiveBinaryOperator],
	["~", Oa.AdditiveBinaryOperator],
	["**", Oa.ExponentiationBinaryOperator],
	["*", Oa.MultiplicativeBinaryOperator],
	["//", Oa.MultiplicativeBinaryOperator],
	["/", Oa.MultiplicativeBinaryOperator],
	["%", Oa.MultiplicativeBinaryOperator],
	["=", Oa.Equals]
], Da = /* @__PURE__ */ new Map([
	["n", "\n"],
	["t", "	"],
	["r", "\r"],
	["b", "\b"],
	["f", "\f"],
	["v", "\v"],
	["'", "'"],
	["\"", "\""],
	["\\", "\\"]
]), Ra = class {
	type = "Statement";
}, Ga = class extends Ra {
	constructor(e) {
		super(), this.body = e;
	}
	type = "Program";
}, Ua = class extends Ra {
	constructor(e, t, n) {
		super(), this.test = e, this.body = t, this.alternate = n;
	}
	type = "If";
}, Va = class extends Ra {
	constructor(e, t, n, s) {
		super(), this.loopvar = e, this.iterable = t, this.body = n, this.defaultBlock = s;
	}
	type = "For";
}, qa = class extends Ra {
	type = "Break";
}, ja = class extends Ra {
	type = "Continue";
}, Wa = class extends Ra {
	constructor(e, t, n) {
		super(), this.assignee = e, this.value = t, this.body = n;
	}
	type = "Set";
}, Ha = class extends Ra {
	constructor(e, t, n) {
		super(), this.name = e, this.args = t, this.body = n;
	}
	type = "Macro";
}, Qa = class extends Ra {
	constructor(e) {
		super(), this.value = e;
	}
	type = "Comment";
}, Xa = class extends Ra {
	type = "Expression";
}, Ja = class extends Xa {
	constructor(e, t, n) {
		super(), this.object = e, this.property = t, this.computed = n;
	}
	type = "MemberExpression";
}, Ya = class extends Xa {
	constructor(e, t) {
		super(), this.callee = e, this.args = t;
	}
	type = "CallExpression";
}, Ka = class extends Xa {
	constructor(e) {
		super(), this.value = e;
	}
	type = "Identifier";
}, Za = class extends Xa {
	constructor(e) {
		super(), this.value = e;
	}
	type = "Literal";
}, eo = class extends Za {
	type = "IntegerLiteral";
}, to = class extends Za {
	type = "FloatLiteral";
}, no = class extends Za {
	type = "StringLiteral";
}, so = class extends Za {
	type = "ArrayLiteral";
}, ro = class extends Za {
	type = "TupleLiteral";
}, ao = class extends Za {
	type = "ObjectLiteral";
}, oo = class extends Xa {
	constructor(e, t, n) {
		super(), this.operator = e, this.left = t, this.right = n;
	}
	type = "BinaryExpression";
}, io = class extends Xa {
	constructor(e, t) {
		super(), this.operand = e, this.filter = t;
	}
	type = "FilterExpression";
}, lo = class extends Ra {
	constructor(e, t) {
		super(), this.filter = e, this.body = t;
	}
	type = "FilterStatement";
}, co = class extends Xa {
	constructor(e, t) {
		super(), this.lhs = e, this.test = t;
	}
	type = "SelectExpression";
}, uo = class extends Xa {
	constructor(e, t, n) {
		super(), this.operand = e, this.negate = t, this.test = n;
	}
	type = "TestExpression";
}, _o = class extends Xa {
	constructor(e, t) {
		super(), this.operator = e, this.argument = t;
	}
	type = "UnaryExpression";
}, ho = class extends Xa {
	constructor(e = void 0, t = void 0, n = void 0) {
		super(), this.start = e, this.stop = t, this.step = n;
	}
	type = "SliceExpression";
}, po = class extends Xa {
	constructor(e, t) {
		super(), this.key = e, this.value = t;
	}
	type = "KeywordArgumentExpression";
}, fo = class extends Xa {
	constructor(e) {
		super(), this.argument = e;
	}
	type = "SpreadExpression";
}, mo = class extends Xa {
	constructor(e) {
		super(), this.argument = e;
	}
	type = "KeywordSpreadExpression";
}, go = class extends Ra {
	constructor(e, t, n) {
		super(), this.call = e, this.callerArgs = t, this.body = n;
	}
	type = "CallStatement";
}, wo = class extends Xa {
	constructor(e, t, n) {
		super(), this.condition = e, this.trueExpr = t, this.falseExpr = n;
	}
	type = "Ternary";
};
function yo(e) {
	const t = new Ga([]);
	let n = 0;
	function s(t, s) {
		const r = e[n++];
		if (!r || r.type !== t) throw new Error(`Parser Error: ${s}. ${r.type} !== ${t}.`);
		return r;
	}
	function r(e) {
		if (!l(e)) throw new SyntaxError(`Expected ${e}`);
		++n;
	}
	function a() {
		switch (e[n].type) {
			case Oa.Comment: return new Qa(e[n++].value);
			case Oa.Text: return new no(s(Oa.Text, "Expected text token").value);
			case Oa.OpenStatement: return function() {
				if (s(Oa.OpenStatement, "Expected opening statement token"), e[n].type !== Oa.Identifier) throw new SyntaxError(`Unknown statement, got ${e[n].type}`);
				const t = e[n].value;
				let _;
				switch (t) {
					case "set":
						++n, _ = function() {
							const e = u();
							let t = null;
							const l = [];
							if (o(Oa.Equals)) ++n, t = u();
							else {
								for (s(Oa.CloseStatement, "Expected %} token"); !i("endset");) l.push(a());
								s(Oa.OpenStatement, "Expected {% token"), r("endset");
							}
							return s(Oa.CloseStatement, "Expected closing statement token"), new Wa(e, t, l);
						}();
						break;
					case "if":
						++n, _ = c(), s(Oa.OpenStatement, "Expected {% token"), r("endif"), s(Oa.CloseStatement, "Expected %} token");
						break;
					case "macro":
						++n, _ = function() {
							const e = E();
							if ("Identifier" !== e.type) throw new SyntaxError("Expected identifier following macro statement");
							const t = w("parameters");
							s(Oa.CloseStatement, "Expected closing statement token");
							const n = [];
							for (; !i("endmacro");) n.push(a());
							return new Ha(e, t, n);
						}(), s(Oa.OpenStatement, "Expected {% token"), r("endmacro"), s(Oa.CloseStatement, "Expected %} token");
						break;
					case "for":
						++n, _ = function() {
							const e = u(!0);
							if (!(e instanceof Ka || e instanceof ro)) throw new SyntaxError(`Expected identifier/tuple for the loop variable, got ${e.type} instead`);
							if (!l("in")) throw new SyntaxError("Expected `in` keyword following loop variable");
							++n;
							const t = d();
							s(Oa.CloseStatement, "Expected closing statement token");
							const r = [];
							for (; !i("endfor", "else");) r.push(a());
							const o = [];
							if (i("else")) for (++n, ++n, s(Oa.CloseStatement, "Expected closing statement token"); !i("endfor");) o.push(a());
							return new Va(e, t, r, o);
						}(), s(Oa.OpenStatement, "Expected {% token"), r("endfor"), s(Oa.CloseStatement, "Expected %} token");
						break;
					case "call": {
						++n;
						let e = null;
						o(Oa.OpenParen) && (e = w("parameters"));
						const t = E();
						if ("Identifier" !== t.type) throw new SyntaxError("Expected identifier following call statement");
						const l = w("call");
						s(Oa.CloseStatement, "Expected closing statement token");
						const c = [];
						for (; !i("endcall");) c.push(a());
						s(Oa.OpenStatement, "Expected '{%'"), r("endcall"), s(Oa.CloseStatement, "Expected closing statement token"), _ = new go(new Ya(t, l), e, c);
						break;
					}
					case "break":
						++n, s(Oa.CloseStatement, "Expected closing statement token"), _ = new qa();
						break;
					case "continue":
						++n, s(Oa.CloseStatement, "Expected closing statement token"), _ = new ja();
						break;
					case "filter": {
						++n;
						let e = E();
						e instanceof Ka && o(Oa.OpenParen) && (e = g(e)), s(Oa.CloseStatement, "Expected closing statement token");
						const t = [];
						for (; !i("endfilter");) t.push(a());
						s(Oa.OpenStatement, "Expected '{%'"), r("endfilter"), s(Oa.CloseStatement, "Expected '%}'"), _ = new lo(e, t);
						break;
					}
					default: throw new SyntaxError(`Unknown statement type: ${t}`);
				}
				return _;
			}();
			case Oa.OpenExpression: return function() {
				s(Oa.OpenExpression, "Expected opening expression token");
				const e = d();
				return s(Oa.CloseExpression, "Expected closing expression token"), e;
			}();
			default: throw new SyntaxError(`Unexpected token type: ${e[n].type}`);
		}
	}
	function o(...t) {
		return n + t.length <= e.length && t.every((t, s) => t === e[n + s].type);
	}
	function i(...t) {
		return e[n]?.type === Oa.OpenStatement && e[n + 1]?.type === Oa.Identifier && t.includes(e[n + 1]?.value);
	}
	function l(...t) {
		return n + t.length <= e.length && t.every((t, s) => "Identifier" === e[n + s].type && t === e[n + s].value);
	}
	function c() {
		const e = d();
		s(Oa.CloseStatement, "Expected closing statement token");
		const t = [], r = [];
		for (; !i("elif", "else", "endif");) t.push(a());
		if (i("elif")) {
			++n, ++n;
			const e = c();
			r.push(e);
		} else if (i("else")) for (++n, ++n, s(Oa.CloseStatement, "Expected closing statement token"); !i("endif");) r.push(a());
		return new Ua(e, t, r);
	}
	function u(e = !1) {
		const t = e ? E : d, s = [t()], r = o(Oa.Comma);
		for (; r && (++n, s.push(t()), o(Oa.Comma)););
		return r ? new ro(s) : s[0];
	}
	function d() {
		return _();
	}
	function _() {
		const e = h();
		if (l("if")) {
			++n;
			const t = h();
			return l("else") ? (++n, new wo(t, e, _())) : new co(e, t);
		}
		return e;
	}
	function h() {
		let t = p();
		for (; l("or");) {
			const s = e[n];
			++n;
			const r = p();
			t = new oo(s, t, r);
		}
		return t;
	}
	function p() {
		let t = f();
		for (; l("and");) {
			const s = e[n];
			++n;
			const r = f();
			t = new oo(s, t, r);
		}
		return t;
	}
	function f() {
		let t;
		for (; l("not");) {
			const s = e[n];
			++n, t = new _o(s, f());
		}
		return t ?? function() {
			let t = m();
			for (;;) {
				let s;
				if (l("not", "in")) s = new La("not in", Oa.Identifier), n += 2;
				else if (l("in")) s = e[n++];
				else {
					if (!o(Oa.ComparisonBinaryOperator)) break;
					s = e[n++];
				}
				const r = m();
				t = new oo(s, t, r);
			}
			return t;
		}();
	}
	function m() {
		let t = x();
		for (; o(Oa.AdditiveBinaryOperator);) {
			const s = e[n];
			++n;
			const r = x();
			t = new oo(s, t, r);
		}
		return t;
	}
	function g(e) {
		let t = new Ya(e, w("call"));
		return t = b(t), o(Oa.OpenParen) && (t = g(t)), t;
	}
	function w(t) {
		s(Oa.OpenParen, "Expected opening parenthesis for arguments list");
		const r = function(t) {
			const s = [], r = /* @__PURE__ */ new Set();
			let a = !1, i = !1;
			for (; !o(Oa.CloseParen);) {
				const l = o(Oa.ExponentiationBinaryOperator), c = o(Oa.MultiplicativeBinaryOperator) && "*" === e[n].value;
				if ("parameters" === t && (l || c)) throw new SyntaxError("Argument unpacking is not allowed in parameter declarations");
				if (l) {
					if (++n, s.push(new mo(d())), o(Oa.Comma) && ++n, !o(Oa.CloseParen)) throw new SyntaxError("Expected closing parenthesis: `**` must be applied to the final argument");
					break;
				}
				let u;
				if (c) {
					if (i) throw new SyntaxError("Only one `*` argument unpacking is allowed");
					i = !0, ++n, u = new fo(d());
				} else {
					if (u = d(), o(Oa.Equals)) {
						if (++n, !(u instanceof Ka)) throw new SyntaxError("parameters" === t ? "Expected identifier for parameter declaration" : "Expected identifier for keyword argument");
						const e = d();
						u = new po(u, e);
					}
					if ("parameters" === t) {
						if (!(u instanceof Ka || u instanceof po)) throw new SyntaxError("Expected identifier for parameter declaration");
						const e = u instanceof Ka ? u.value : u.key.value;
						if (r.has(e)) throw new SyntaxError(`Duplicate parameter name: ${e}`);
						r.add(e);
					}
					if (u instanceof po) a = !0;
					else {
						if (a) throw new SyntaxError("call" === t ? "Positional arguments must come before keyword arguments" : "Non-default argument follows default argument");
						if (i) throw new SyntaxError("Positional arguments must not follow `*` argument unpacking");
					}
				}
				s.push(u), o(Oa.Comma) && ++n;
			}
			return s;
		}(t);
		return s(Oa.CloseParen, "Expected closing parenthesis for arguments list"), r;
	}
	function y() {
		const e = [];
		let t = !1;
		for (; !o(Oa.CloseSquareBracket);) o(Oa.Colon) ? (e.push(void 0), ++n, t = !0) : (e.push(d()), o(Oa.Colon) && (++n, t = !0));
		if (0 === e.length) throw new SyntaxError("Expected at least one argument for member/slice expression");
		if (t) {
			if (e.length > 3) throw new SyntaxError("Expected 0-3 arguments for slice expression");
			return new ho(...e);
		}
		return e[0];
	}
	function b(t) {
		for (; o(Oa.Dot) || o(Oa.OpenSquareBracket);) {
			const r = e[n];
			let a;
			++n;
			const o = r.type === Oa.OpenSquareBracket;
			if (o) a = y(), s(Oa.CloseSquareBracket, "Expected closing square bracket");
			else if (a = E(), "Identifier" !== a.type && "IntegerLiteral" !== a.type) throw new SyntaxError("Expected identifier or integer following dot operator");
			t = new Ja(t, a, o);
		}
		return t;
	}
	function x() {
		let t = v();
		for (; o(Oa.MultiplicativeBinaryOperator);) {
			const s = e[n++], r = v();
			t = new oo(s, t, r);
		}
		return t;
	}
	function v() {
		let t = M();
		for (; o(Oa.ExponentiationBinaryOperator);) {
			const s = e[n++], r = M();
			t = new oo(s, t, r);
		}
		return t;
	}
	function M() {
		let e = function() {
			let e = k();
			for (; o(Oa.Pipe);) {
				++n;
				let t = E();
				if (!(t instanceof Ka)) throw new SyntaxError("Expected identifier for the filter");
				o(Oa.OpenParen) && (t = g(t)), e = new io(e, t);
			}
			return e;
		}();
		for (; l("is");) {
			++n;
			const t = l("not");
			t && ++n;
			const s = E();
			if (!(s instanceof Ka)) throw new SyntaxError("Expected identifier for the test");
			e = new uo(e, t, s);
		}
		return e;
	}
	function k() {
		const t = e[n];
		if (t && (t.type === Oa.UnaryOperator || t.type === Oa.AdditiveBinaryOperator) && ("-" === t.value || "+" === t.value)) {
			const t = e[n++];
			return new _o(t, k());
		}
		return function() {
			const e = b(E());
			return o(Oa.OpenParen) ? g(e) : e;
		}();
	}
	function E() {
		const t = e[n++];
		switch (t.type) {
			case Oa.NumericLiteral: {
				const e = t.value;
				return e.includes(".") ? new to(Number(e)) : new eo(Number(e));
			}
			case Oa.StringLiteral: {
				let s = t.value;
				for (; o(Oa.StringLiteral);) s += e[n++].value;
				return new no(s);
			}
			case Oa.Identifier: return new Ka(t.value);
			case Oa.OpenParen: {
				const e = u();
				return s(Oa.CloseParen, "Expected closing parenthesis, got ${tokens[current].type} instead."), e;
			}
			case Oa.OpenSquareBracket: {
				const e = [];
				for (; !o(Oa.CloseSquareBracket);) e.push(d()), o(Oa.Comma) && ++n;
				return ++n, new so(e);
			}
			case Oa.OpenCurlyBracket: {
				const e = /* @__PURE__ */ new Map();
				for (; !o(Oa.CloseCurlyBracket);) {
					const t = d();
					s(Oa.Colon, "Expected colon between key and value in object literal");
					const r = d();
					e.set(t, r), o(Oa.Comma) && ++n;
				}
				return ++n, new ao(e);
			}
			default: throw new SyntaxError(`Unexpected token: ${t.type}`);
		}
	}
	for (; n < e.length;) t.body.push(a());
	return t;
}
function bo(e, t, n = 1) {
	if (void 0 === t && (t = e, e = 0), 0 === n) throw new Error("range() step must not be zero");
	const s = [];
	if (n > 0) for (let r = e; r < t; r += n) s.push(r);
	else for (let r = e; r > t; r += n) s.push(r);
	return s;
}
function xo(e, t, n, s = 1) {
	const r = Math.sign(s);
	r >= 0 ? (t = (t ??= 0) < 0 ? Math.max(e.length + t, 0) : Math.min(t, e.length), n = (n ??= e.length) < 0 ? Math.max(e.length + n, 0) : Math.min(n, e.length)) : (t = (t ??= e.length - 1) < 0 ? Math.max(e.length + t, -1) : Math.min(t, e.length - 1), n = (n ??= -1) < -1 ? Math.max(e.length + n, -1) : Math.min(n, e.length - 1));
	const a = [];
	for (let o = t; r * o < r * n; o += s) a.push(e[o]);
	return a;
}
function vo(e) {
	return function(e, t) {
		const n = new Intl.DateTimeFormat(void 0, { month: "long" }), s = new Intl.DateTimeFormat(void 0, { month: "short" }), r = (e) => e < 10 ? "0" + e : e.toString();
		return t.replace(/%[YmdbBHM%]/g, (t) => {
			switch (t) {
				case "%Y": return e.getFullYear().toString();
				case "%m": return r(e.getMonth() + 1);
				case "%d": return r(e.getDate());
				case "%b": return s.format(e);
				case "%B": return n.format(e);
				case "%H": return r(e.getHours());
				case "%M": return r(e.getMinutes());
				case "%%": return "%";
				default: return t;
			}
		});
	}(/* @__PURE__ */ new Date(), e);
}
var Mo = class extends Error {}, ko = class extends Error {}, Eo = /* @__PURE__ */ new Map(), Ao = class {
	type = "RuntimeValue";
	value;
	get builtins() {
		return Eo;
	}
	constructor(e = void 0) {
		this.value = e;
	}
	__bool__() {
		return new Fo(!!this.value);
	}
	toString() {
		return String(this.value);
	}
}, Co = class extends Ao {
	type = "IntegerValue";
}, To = class extends Ao {
	type = "FloatValue";
	toString() {
		return Object.is(this.value, -0) ? "-0.0" : this.value % 1 == 0 ? this.value.toFixed(1) : this.value.toString();
	}
}, So = class extends Ao {
	type = "StringValue";
	_builtins;
	get builtins() {
		return this._builtins ??= /* @__PURE__ */ new Map([
			["upper", new Do(() => new So(this.value.toUpperCase()))],
			["lower", new Do(() => new So(this.value.toLowerCase()))],
			["strip", new Do(() => new So(this.value.trim()))],
			["title", new Do(() => new So(this.value.replace(/\b\w/g, (e) => e.toUpperCase())))],
			["capitalize", new Do(() => new So(this.value.charAt(0).toUpperCase() + this.value.slice(1)))],
			["length", new Co(this.value.length)],
			["rstrip", new Do(() => new So(this.value.trimEnd()))],
			["lstrip", new Do(() => new So(this.value.trimStart()))],
			["startswith", new Do((e) => {
				if (0 === e.length) throw new Error("startswith() requires at least one argument");
				const t = e[0];
				if (t instanceof So) return new Fo(this.value.startsWith(t.value));
				if (t instanceof $o) {
					for (const e of t.value) {
						if (!(e instanceof So)) throw new Error("startswith() tuple elements must be strings");
						if (this.value.startsWith(e.value)) return new Fo(!0);
					}
					return new Fo(!1);
				}
				throw new Error("startswith() argument must be a string or tuple of strings");
			})],
			["endswith", new Do((e) => {
				if (0 === e.length) throw new Error("endswith() requires at least one argument");
				const t = e[0];
				if (t instanceof So) return new Fo(this.value.endsWith(t.value));
				if (t instanceof $o) {
					for (const e of t.value) {
						if (!(e instanceof So)) throw new Error("endswith() tuple elements must be strings");
						if (this.value.endsWith(e.value)) return new Fo(!0);
					}
					return new Fo(!1);
				}
				throw new Error("endswith() argument must be a string or tuple of strings");
			})],
			["split", new Do((e) => {
				const t = e[0] ?? new Ro();
				if (!(t instanceof So || t instanceof Ro)) throw new Error("sep argument must be a string or null");
				const n = e[1] ?? new Co(-1);
				if (!(n instanceof Co)) throw new Error("maxsplit argument must be a number");
				let s = [];
				if (t instanceof Ro) {
					const e = this.value.trimStart();
					for (const { 0: t, index: r } of e.matchAll(/\S+/g)) {
						if (-1 !== n.value && s.length >= n.value && void 0 !== r) {
							s.push(t + e.slice(r + t.length));
							break;
						}
						s.push(t);
					}
				} else {
					if ("" === t.value) throw new Error("empty separator");
					s = this.value.split(t.value), -1 !== n.value && s.length > n.value && s.push(s.splice(n.value).join(t.value));
				}
				return new $o(s.map((e) => new So(e)));
			})],
			["replace", new Do((e) => {
				if (e.length < 2) throw new Error("replace() requires at least two arguments");
				const t = e[0], n = e[1];
				if (!(t instanceof So && n instanceof So)) throw new Error("replace() arguments must be strings");
				let s;
				if (s = e.length > 2 ? "KeywordArgumentsValue" === e[2].type ? e[2].value.get("count") ?? new Ro() : e[2] : new Ro(), !(s instanceof Co || s instanceof Ro)) throw new Error("replace() count argument must be a number or null");
				return new So(function(e, t, n, s) {
					if (0 === s) return e;
					let r = null == s || s < 0 ? 1 / 0 : s;
					const a = 0 === t.length ? /* @__PURE__ */ new RegExp("(?=)", "gu") : new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gu");
					return e.replaceAll(a, (e) => r > 0 ? (--r, n) : e);
				}(this.value, t.value, n.value, s.value));
			})]
		]);
	}
}, Fo = class extends Ao {
	type = "BooleanValue";
}, Po = /[\x7f-\uffff]/g;
function Io(e) {
	return e.replace(Po, (e) => "\\u" + e.charCodeAt(0).toString(16).padStart(4, "0"));
}
function Oo(e, t = {}, n = 0, s = !0) {
	const { indent: r = null, ensureAscii: a = !1, separators: o = null, sortKeys: i = !1 } = t;
	let l, c;
	switch (o ? [l, c] = o : r ? (l = ",", c = ": ") : (l = ", ", c = ": "), e.type) {
		case "NullValue": return "null";
		case "UndefinedValue": return s ? "null" : "undefined";
		case "IntegerValue":
		case "FloatValue":
		case "BooleanValue": return JSON.stringify(e.value);
		case "StringValue": {
			let t = JSON.stringify(e.value);
			return a && (t = Io(t)), t;
		}
		case "ArrayValue":
		case "NamespaceValue":
		case "ObjectValue": {
			const o = r ? " ".repeat(r) : "", u = "\n" + o.repeat(n), d = u + o;
			if ("ArrayValue" === e.type) {
				const a = e.value.map((e) => Oo(e, t, n + 1, s));
				return r ? `[${d}${a.join(`${l}${d}`)}${u}]` : `[${a.join(l)}]`;
			}
			{
				let o = Array.from(e.value.entries());
				i && (o = o.sort(([e], [t]) => e.localeCompare(t)));
				const _ = o.map(([e, o]) => {
					let i = JSON.stringify(e);
					a && (i = Io(i));
					const l = `${i}${c}${Oo(o, t, n + 1, s)}`;
					return r ? `${d}${l}` : l;
				});
				return r ? `{${_.join(l)}${u}}` : `{${_.join(l)}}`;
			}
		}
		default: throw new Error(`Cannot convert to JSON: ${e.type}`);
	}
}
var Lo = class extends Ao {
	type = "ObjectValue";
	_builtins;
	__bool__() {
		return new Fo(this.value.size > 0);
	}
	get builtins() {
		return this._builtins ??= /* @__PURE__ */ new Map([
			["get", new Do(([e, t]) => {
				if (!(e instanceof So)) throw new Error(`Object key must be a string: got ${e.type}`);
				return this.value.get(e.value) ?? t ?? new Ro();
			})],
			["items", new Do(() => this.items())],
			["keys", new Do(() => this.keys())],
			["values", new Do(() => this.values())],
			["dictsort", new Do((e) => {
				let t = /* @__PURE__ */ new Map();
				const n = e.filter((e) => !(e instanceof zo && (t = e.value, 1))), s = n.at(0) ?? t.get("case_sensitive") ?? new Fo(!1);
				if (!(s instanceof Fo)) throw new Error("case_sensitive must be a boolean");
				const r = n.at(1) ?? t.get("by") ?? new So("key");
				if (!(r instanceof So)) throw new Error("by must be a string");
				if (!["key", "value"].includes(r.value)) throw new Error("by must be either 'key' or 'value'");
				const a = n.at(2) ?? t.get("reverse") ?? new Fo(!1);
				if (!(a instanceof Fo)) throw new Error("reverse must be a boolean");
				return new $o(Array.from(this.value.entries()).map(([e, t]) => new $o([new So(e), t])).sort((e, t) => {
					const n = "key" === r.value ? 0 : 1, o = Yo(e.value[n], t.value[n], s.value);
					return a.value ? -o : o;
				}));
			})]
		]);
	}
	items() {
		return new $o(Array.from(this.value.entries()).map(([e, t]) => new $o([new So(e), t])));
	}
	keys() {
		return new $o(Array.from(this.value.keys()).map((e) => new So(e)));
	}
	values() {
		return new $o(Array.from(this.value.values()));
	}
	toString() {
		return Oo(this, {}, 0, !1);
	}
}, zo = class extends Lo {
	type = "KeywordArgumentsValue";
}, No = class extends Ao {
	type = "NamespaceValue";
	toString() {
		return Oo(this, {}, 0, !1);
	}
}, $o = class extends Ao {
	type = "ArrayValue";
	_builtins;
	get builtins() {
		return this._builtins ??= /* @__PURE__ */ new Map([["length", new Co(this.value.length)]]);
	}
	__bool__() {
		return new Fo(this.value.length > 0);
	}
	toString() {
		return Oo(this, {}, 0, !1);
	}
}, Bo = class extends $o {
	type = "TupleValue";
}, Do = class extends Ao {
	type = "FunctionValue";
}, Ro = class extends Ao {
	type = "NullValue";
}, Go = class extends Ao {
	type = "UndefinedValue";
};
function Uo(e) {
	let t;
	if (e instanceof $o ? t = e.value : e instanceof So && (t = Array.from(e.value, (e) => new So(e))), !t || 2 !== t.length) throw new Error("namespace expected an object or an iterable of [key, value] pairs");
	const [n, s] = t;
	if (!(n instanceof So)) throw new Error("namespace keys must be strings");
	return [n, s];
}
var Vo, qo, jo = class {
	constructor(e) {
		this.parent = e;
	}
	variables = /* @__PURE__ */ new Map([["namespace", new Do((e) => {
		const t = e.slice();
		let n;
		if (t.at(-1) instanceof zo && (n = t.pop()), t.length > 1) throw new Error(`namespace expected at most 1 argument, got ${t.length}`);
		const s = /* @__PURE__ */ new Map();
		if (1 === t.length) {
			const e = t[0];
			if (e instanceof Lo) for (const [t, n] of e.value) s.set(t, n);
			else {
				if (!(e instanceof $o)) throw new Error(`'${e.type}' object is not iterable`);
				for (const t of e.value) {
					const [e, n] = Uo(t);
					s.set(e.value, n);
				}
			}
		}
		if (n) for (const [r, a] of n.value) s.set(r, a);
		return new No(s);
	})]]);
	tests = jo.TESTS;
	set(e, t) {
		return this.declareVariable(e, ni(t));
	}
	declareVariable(e, t) {
		if (this.variables.has(e)) throw new SyntaxError(`Variable already declared: ${e}`);
		return this.variables.set(e, t), t;
	}
	setVariable(e, t) {
		return this.variables.set(e, t), t;
	}
	resolve(e) {
		if (this.variables.has(e)) return this;
		if (this.parent) return this.parent.resolve(e);
		throw new Error(`Unknown variable: ${e}`);
	}
	lookupVariable(e) {
		try {
			return this.resolve(e).variables.get(e) ?? new Go();
		} catch {
			return new Go();
		}
	}
}, Wo = jo;
function Ho(e) {
	return e instanceof Lo || e instanceof No;
}
function Qo(e) {
	return e instanceof Co || e instanceof To || e instanceof Fo;
}
function Xo(e) {
	return e instanceof Fo ? Number(e.value) : e.value;
}
function Jo(e, t) {
	const n = t.split(".");
	let s = e;
	for (const r of n) if (Ho(s)) s = s.value.get(r) ?? new Go();
	else {
		if (!(s instanceof $o)) return new Go();
		{
			const e = parseInt(r, 10);
			if (!(!isNaN(e) && e >= 0 && e < s.value.length)) return new Go();
			s = s.value[e];
		}
	}
	return s;
}
function Yo(e, t, n = !1) {
	if (e instanceof Ro && t instanceof Ro) return 0;
	if (e instanceof Ro || t instanceof Ro) throw new Error(`Cannot compare ${e.type} with ${t.type}`);
	if (e instanceof Go && t instanceof Go) return 0;
	if (e instanceof Go || t instanceof Go) throw new Error(`Cannot compare ${e.type} with ${t.type}`);
	if (Qo(e) && Qo(t)) {
		const n = Xo(e), s = Xo(t);
		return n < s ? -1 : n > s ? 1 : 0;
	}
	if (e.type !== t.type) throw new Error(`Cannot compare different types: ${e.type} and ${t.type}`);
	if ("StringValue" === e.type) {
		let s = e.value, r = t.value;
		return n || (s = s.toLowerCase(), r = r.toLowerCase()), s < r ? -1 : s > r ? 1 : 0;
	}
	throw new Error(`Cannot compare type: ${e.type}`);
}
function Ko(e) {
	if ("Identifier" === e.type) return { name: e.value };
	const t = e;
	return {
		name: t.key.value,
		defaultValue: t.value
	};
}
function Zo(e) {
	return "kwargs" === e || "varargs" === e;
}
function ei(e, t) {
	const n = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Set(), r = (e) => {
		Zo(e) && n.add(e);
	}, a = (e) => {
		if ("Identifier" === e.type) r(e.value);
		else if ("TupleLiteral" === e.type) for (const t of e.value) a(t);
	}, o = (e) => {
		r(Ko(e).name);
	}, i = (e) => {
		for (const t of e) {
			const e = Ko(t);
			e.defaultValue && c(e.defaultValue);
		}
	}, l = (e) => {
		"CallExpression" === e.type && c(e.args);
	}, c = (e) => {
		if (Array.isArray(e)) for (const t of e) c(t);
		else if (e instanceof Map) for (const [t, n] of e) c(t), c(n);
		else if (e instanceof Ra) switch (e.type) {
			case "For": {
				const t = e;
				if (a(t.loopvar), "SelectExpression" === t.iterable.type) {
					const e = t.iterable;
					c(e.lhs), c(t.body), c(t.defaultBlock), c(e.test);
					return;
				}
				c(t.iterable), c(t.body), c(t.defaultBlock);
				return;
			}
			case "Set": {
				const t = e;
				a(t.assignee), c(t.value), c(t.body);
				return;
			}
			case "Macro": {
				const t = e;
				for (const e of t.args) o(e);
				i(t.args), c(t.body);
				return;
			}
			case "CallStatement": {
				const t = e;
				c(t.call);
				for (const e of t.callerArgs ?? []) o(e);
				i(t.callerArgs ?? []), c(t.body);
				return;
			}
			case "FilterStatement": {
				const t = e;
				c(t.body), l(t.filter);
				return;
			}
			case "Identifier": {
				const t = e.value;
				Zo(t) && !n.has(t) && s.add(t);
				return;
			}
			case "MemberExpression": {
				const t = e;
				c(t.object), t.computed && c(t.property);
				return;
			}
			case "FilterExpression": {
				const t = e;
				c(t.operand), l(t.filter);
				return;
			}
			case "TestExpression":
				c(e.operand);
				return;
			case "SelectExpression": {
				const t = e;
				c(t.test), c(t.lhs);
				return;
			}
			case "KeywordArgumentExpression":
				c(e.value);
				return;
			default: for (const t of Object.values(e)) c(t);
		}
	};
	for (const u of e) o(u);
	return c(t), s;
}
Vo = Wo, qo = /* @__PURE__ */ new Map([
	["boolean", (e) => "BooleanValue" === e.type],
	["callable", (e) => e instanceof Do],
	["odd", (e) => {
		if (!(e instanceof Co)) throw new Error(`cannot odd on ${e.type}`);
		return e.value % 2 != 0;
	}],
	["even", (e) => {
		if (!(e instanceof Co)) throw new Error(`cannot even on ${e.type}`);
		return e.value % 2 == 0;
	}],
	["false", (e) => "BooleanValue" === e.type && !e.value],
	["true", (e) => "BooleanValue" === e.type && e.value],
	["none", (e) => "NullValue" === e.type],
	["string", (e) => "StringValue" === e.type],
	["number", (e) => e instanceof Co || e instanceof To],
	["integer", (e) => e instanceof Co],
	["iterable", (e) => "ArrayValue" === e.type || "StringValue" === e.type],
	["mapping", (e) => e instanceof Lo],
	["sequence", (e) => e instanceof $o || e instanceof Lo || e instanceof So],
	["lower", (e) => {
		const t = e.value;
		return "StringValue" === e.type && t === t.toLowerCase();
	}],
	["upper", (e) => {
		const t = e.value;
		return "StringValue" === e.type && t === t.toUpperCase();
	}],
	["none", (e) => "NullValue" === e.type],
	["defined", (e) => "UndefinedValue" !== e.type],
	["undefined", (e) => "UndefinedValue" === e.type],
	["equalto", (e, t) => e.value === t.value],
	["eq", (e, t) => e.value === t.value]
]), ((e, t, n) => {
	"TESTS" in e ? Ia(e, "TESTS", {
		enumerable: !0,
		configurable: !0,
		writable: !0,
		value: n
	}) : e.TESTS = n;
})(Vo, 0, qo);
var ti = class {
	global;
	constructor(e) {
		this.global = e ?? new Wo();
	}
	run(e) {
		return this.evaluate(e, this.global);
	}
	evaluateBinaryExpression(e, t) {
		const n = this.evaluate(e.left, t);
		switch (e.operator.value) {
			case "and": return n.__bool__().value ? this.evaluate(e.right, t) : n;
			case "or": return n.__bool__().value ? n : this.evaluate(e.right, t);
		}
		const s = this.evaluate(e.right, t);
		switch (e.operator.value) {
			case "==": return new Fo(n.value == s.value);
			case "!=": return new Fo(n.value != s.value);
		}
		if (n instanceof Go || s instanceof Go) {
			if (s instanceof Go && ["in", "not in"].includes(e.operator.value)) return new Fo("not in" === e.operator.value);
			throw new Error(`Cannot perform operation ${e.operator.value} on undefined values`);
		}
		if (n instanceof Ro || s instanceof Ro) throw new Error("Cannot perform operation on null values");
		if ("~" === e.operator.value) return new So(n.value.toString() + s.value.toString());
		if ("**" === e.operator.value && Qo(n) && Qo(s)) {
			const e = Xo(n), t = Xo(s);
			if (0 === e && t < 0) throw new Error("0.0 cannot be raised to a negative power");
			const r = e ** t;
			if (!Number.isFinite(r)) throw new Error("Exponentiation result is not a finite real number");
			return n instanceof To || s instanceof To || t < 0 ? new To(r) : new Co(r);
		}
		if ((n instanceof Co || n instanceof To) && (s instanceof Co || s instanceof To)) {
			const t = n.value, r = s.value;
			switch (e.operator.value) {
				case "+":
				case "-":
				case "*": {
					const a = "+" === e.operator.value ? t + r : "-" === e.operator.value ? t - r : t * r;
					return n instanceof To || s instanceof To ? new To(a) : new Co(a);
				}
				case "/": return new To(t / r);
				case "//": {
					const e = Math.floor(t / r);
					return n instanceof To || s instanceof To ? new To(e) : new Co(e);
				}
				case "%": {
					const e = t % r;
					return n instanceof To || s instanceof To ? new To(e) : new Co(e);
				}
				case "<": return new Fo(t < r);
				case ">": return new Fo(t > r);
				case ">=": return new Fo(t >= r);
				case "<=": return new Fo(t <= r);
			}
		} else if (n instanceof $o && s instanceof $o) {
			if ("+" === e.operator.value) return new $o(n.value.concat(s.value));
		} else if (s instanceof $o) {
			const t = void 0 !== s.value.find((e) => e.value === n.value);
			switch (e.operator.value) {
				case "in": return new Fo(t);
				case "not in": return new Fo(!t);
			}
		}
		if ((n instanceof So || s instanceof So) && "+" === e.operator.value) return new So(n.value.toString() + s.value.toString());
		if (n instanceof So && s instanceof So) switch (e.operator.value) {
			case "in": return new Fo(s.value.includes(n.value));
			case "not in": return new Fo(!s.value.includes(n.value));
		}
		if (n instanceof So && s instanceof Lo) switch (e.operator.value) {
			case "in": return new Fo(s.value.has(n.value));
			case "not in": return new Fo(!s.value.has(n.value));
		}
		throw new SyntaxError(`Unknown operator "${e.operator.value}" between ${n.type} and ${s.type}`);
	}
	evaluateArguments(e, t) {
		const n = [], s = /* @__PURE__ */ new Map(), r = (e, t) => {
			if (s.has(e)) throw new Error(`Got multiple values for keyword argument '${e}'`);
			s.set(e, t);
		};
		for (const a of e) if ("SpreadExpression" === a.type) {
			const e = a, s = this.evaluate(e.argument, t);
			if (!(s instanceof $o)) throw new Error(`Cannot unpack non-iterable type: ${s.type}`);
			for (const t of s.value) n.push(t);
		} else "KeywordArgumentExpression" !== a.type && "KeywordSpreadExpression" !== a.type && n.push(this.evaluate(a, t));
		for (const a of e) if ("KeywordArgumentExpression" === a.type) {
			const e = a;
			r(e.key.value, this.evaluate(e.value, t));
		} else if ("KeywordSpreadExpression" === a.type) {
			const e = a, n = this.evaluate(e.argument, t);
			if (!(n instanceof Lo)) throw new Error(`Argument after ** must be a mapping, not ${n.type}`);
			for (const [t, s] of n.value) r(t, s);
		}
		return [n, s];
	}
	applyFilter(e, t, n) {
		if ("Identifier" === t.type) {
			const s = t;
			if ("safe" === s.value) return e;
			if ("tojson" === s.value) return new So(Oo(e, {}));
			if (e instanceof $o) switch (s.value) {
				case "list": return e;
				case "first": return e.value[0];
				case "last": return e.value[e.value.length - 1];
				case "length": return new Co(e.value.length);
				case "reverse": return new $o(e.value.slice().reverse());
				case "sort": return new $o(e.value.slice().sort((e, t) => Yo(e, t, !1)));
				case "join": return new So(e.value.map((e) => e.value).join(""));
				case "string": return new So(Oo(e, {}, 0, !1));
				case "unique": {
					const t = /* @__PURE__ */ new Set(), n = [];
					for (const s of e.value) t.has(s.value) || (t.add(s.value), n.push(s));
					return new $o(n);
				}
				default: throw new Error(`Unknown ArrayValue filter: ${s.value}`);
			}
			else if (e instanceof So) switch (s.value) {
				case "length":
				case "upper":
				case "lower":
				case "title":
				case "capitalize": {
					const t = e.builtins.get(s.value);
					if (t instanceof Do) return t.value([], n);
					if (t instanceof Co) return t;
					throw new Error(`Unknown StringValue filter: ${s.value}`);
				}
				case "trim": return new So(e.value.trim());
				case "indent": return new So(e.value.split("\n").map((e, t) => 0 === t || 0 === e.length ? e : "    " + e).join("\n"));
				case "join":
				case "string": return e;
				case "int": {
					const t = parseInt(e.value, 10);
					return new Co(isNaN(t) ? 0 : t);
				}
				case "float": {
					const t = parseFloat(e.value);
					return new To(isNaN(t) ? 0 : t);
				}
				default: throw new Error(`Unknown StringValue filter: ${s.value}`);
			}
			else if (e instanceof Co || e instanceof To) switch (s.value) {
				case "abs": return e instanceof Co ? new Co(Math.abs(e.value)) : new To(Math.abs(e.value));
				case "int": return new Co(Math.floor(e.value));
				case "float": return new To(e.value);
				case "string": return new So(e.toString());
				default: throw new Error(`Unknown NumericValue filter: ${s.value}`);
			}
			else if (e instanceof Lo) switch (s.value) {
				case "items": return new $o(Array.from(e.value.entries()).map(([e, t]) => new $o([new So(e), t])));
				case "length": return new Co(e.value.size);
				default: {
					const t = e.builtins.get(s.value);
					if (t) return t instanceof Do ? t.value([], n) : t;
					throw new Error(`Unknown ObjectValue filter: ${s.value}`);
				}
			}
			else if (e instanceof Fo) switch (s.value) {
				case "bool": return new Fo(e.value);
				case "int": return new Co(e.value ? 1 : 0);
				case "float": return new To(e.value ? 1 : 0);
				case "string": return new So(e.value ? "true" : "false");
				default: throw new Error(`Unknown BooleanValue filter: ${s.value}`);
			}
			throw new Error(`Cannot apply filter "${s.value}" to type: ${e.type}`);
		}
		if ("CallExpression" === t.type) {
			const s = t;
			if ("Identifier" !== s.callee.type) throw new Error(`Unknown filter: ${s.callee.type}`);
			const r = s.callee.value;
			if ("tojson" === r) {
				const [, t] = this.evaluateArguments(s.args, n), r = t.get("indent") ?? new Ro();
				if (!(r instanceof Co || r instanceof Ro)) throw new Error("If set, indent must be a number");
				const a = t.get("ensure_ascii") ?? new Fo(!1);
				if (!(a instanceof Fo)) throw new Error("If set, ensure_ascii must be a boolean");
				const o = t.get("sort_keys") ?? new Fo(!1);
				if (!(o instanceof Fo)) throw new Error("If set, sort_keys must be a boolean");
				const i = t.get("separators") ?? new Ro();
				let l = null;
				if (i instanceof $o || i instanceof Bo) {
					if (2 !== i.value.length) throw new Error("separators must be a tuple of two strings");
					const [e, t] = i.value;
					if (!(e instanceof So && t instanceof So)) throw new Error("separators must be a tuple of two strings");
					l = [e.value, t.value];
				} else if (!(i instanceof Ro)) throw new Error("If set, separators must be a tuple of two strings");
				return new So(Oo(e, {
					indent: r.value,
					ensureAscii: a.value,
					sortKeys: o.value,
					separators: l
				}));
			}
			if ("join" === r) {
				let t;
				if (e instanceof So) t = Array.from(e.value);
				else {
					if (!(e instanceof $o)) throw new Error(`Cannot apply filter "${r}" to type: ${e.type}`);
					t = e.value.map((e) => e.value);
				}
				const [a, o] = this.evaluateArguments(s.args, n), i = a.at(0) ?? o.get("separator") ?? new So("");
				if (!(i instanceof So)) throw new Error("separator must be a string");
				return new So(t.join(i.value));
			}
			if ("int" === r || "float" === r) {
				const [t, a] = this.evaluateArguments(s.args, n), o = t.at(0) ?? a.get("default") ?? ("int" === r ? new Co(0) : new To(0));
				if (e instanceof So) {
					const t = "int" === r ? parseInt(e.value, 10) : parseFloat(e.value);
					return isNaN(t) ? o : "int" === r ? new Co(t) : new To(t);
				}
				if (e instanceof Co || e instanceof To) return e;
				if (e instanceof Fo) return "int" === r ? new Co(e.value ? 1 : 0) : new To(e.value ? 1 : 0);
				throw new Error(`Cannot apply filter "${r}" to type: ${e.type}`);
			}
			if ("default" === r) {
				const [t, r] = this.evaluateArguments(s.args, n), a = t[0] ?? new So(""), o = t[1] ?? r.get("boolean") ?? new Fo(!1);
				if (!(o instanceof Fo)) throw new Error("`default` filter flag must be a boolean");
				return e instanceof Go || o.value && !e.__bool__().value ? a : e;
			}
			if (e instanceof $o) {
				switch (r) {
					case "sort": {
						const [t, r] = this.evaluateArguments(s.args, n), a = t.at(0) ?? r.get("reverse") ?? new Fo(!1);
						if (!(a instanceof Fo)) throw new Error("reverse must be a boolean");
						const o = t.at(1) ?? r.get("case_sensitive") ?? new Fo(!1);
						if (!(o instanceof Fo)) throw new Error("case_sensitive must be a boolean");
						const i = t.at(2) ?? r.get("attribute") ?? new Ro();
						if (!(i instanceof So || i instanceof Co || i instanceof Ro)) throw new Error("attribute must be a string, integer, or null");
						const l = (e) => i instanceof Ro ? e : Jo(e, i instanceof Co ? String(i.value) : i.value);
						return new $o(e.value.slice().sort((e, t) => {
							const n = Yo(l(e), l(t), o.value);
							return a.value ? -n : n;
						}));
					}
					case "selectattr":
					case "rejectattr": {
						const t = "selectattr" === r;
						if (e.value.some((e) => !Ho(e))) throw new Error(`\`${r}\` can only be applied to array of objects`);
						if (s.args.some((e) => "StringLiteral" !== e.type)) throw new Error(`arguments of \`${r}\` must be strings`);
						const [a, o, i] = s.args.map((e) => this.evaluate(e, n));
						let l;
						if (o) {
							const e = n.tests.get(o.value);
							if (!e) throw new Error(`Unknown test: ${o.value}`);
							l = e;
						} else l = (...e) => e[0].__bool__().value;
						return new $o(e.value.filter((e) => {
							const n = e.value.get(a.value), s = !!n && l(n, i);
							return t ? s : !s;
						}));
					}
					case "map": {
						const [, t] = this.evaluateArguments(s.args, n);
						if (t.has("attribute")) {
							const n = t.get("attribute");
							if (!(n instanceof So)) throw new Error("attribute must be a string");
							const s = t.get("default");
							return new $o(e.value.map((e) => {
								if (!Ho(e)) throw new Error("items in map must be an object");
								const t = Jo(e, n.value);
								return t instanceof Go ? s ?? new Go() : t;
							}));
						}
						throw new Error("`map` expressions without `attribute` set are not currently supported.");
					}
				}
				throw new Error(`Unknown ArrayValue filter: ${r}`);
			}
			if (e instanceof So) {
				switch (r) {
					case "indent": {
						const [t, r] = this.evaluateArguments(s.args, n), a = t.at(0) ?? r.get("width") ?? new Co(4);
						if (!(a instanceof Co)) throw new Error("width must be a number");
						const o = t.at(1) ?? r.get("first") ?? new Fo(!1), i = t.at(2) ?? r.get("blank") ?? new Fo(!1), l = e.value.split("\n"), c = " ".repeat(a.value);
						return new So(l.map((e, t) => !o.value && 0 === t || !i.value && 0 === e.length ? e : c + e).join("\n"));
					}
					case "replace": {
						const t = e.builtins.get("replace");
						if (!(t instanceof Do)) throw new Error("replace filter not available");
						const [r, a] = this.evaluateArguments(s.args, n);
						return t.value([...r, new zo(a)], n);
					}
				}
				throw new Error(`Unknown StringValue filter: ${r}`);
			}
			if (e instanceof Lo) {
				const t = e.builtins.get(r);
				if (t && t instanceof Do) {
					const [e, r] = this.evaluateArguments(s.args, n);
					return r.size > 0 && e.push(new zo(r)), t.value(e, n);
				}
				throw new Error(`Unknown ObjectValue filter: ${r}`);
			}
			throw new Error(`Cannot apply filter "${r}" to type: ${e.type}`);
		}
		throw new Error(`Unknown filter: ${t.type}`);
	}
	evaluateFilterExpression(e, t) {
		const n = this.evaluate(e.operand, t);
		return this.applyFilter(n, e.filter, t);
	}
	evaluateTestExpression(e, t) {
		const n = this.evaluate(e.operand, t), s = t.tests.get(e.test.value);
		if (!s) throw new Error(`Unknown test: ${e.test.value}`);
		const r = s(n);
		return new Fo(e.negate ? !r : r);
	}
	evaluateSelectExpression(e, t) {
		return this.evaluate(e.test, t).__bool__().value ? this.evaluate(e.lhs, t) : new Go();
	}
	evaluateUnaryExpression(e, t) {
		const n = this.evaluate(e.argument, t);
		switch (e.operator.value) {
			case "not": return new Fo(!n.value);
			case "+":
			case "-": {
				const t = "-" === e.operator.value ? -1 : 1;
				if (n instanceof Co || n instanceof To || n instanceof Fo) {
					const e = t * (n instanceof Fo ? n.value ? 1 : 0 : n.value);
					return n instanceof To ? new To(e) : new Co(e);
				}
				throw new SyntaxError(`Unknown operator "${e.operator.value}" for ${n.type}`);
			}
			default: throw new SyntaxError(`Unknown operator: ${e.operator.value}`);
		}
	}
	evaluateTernaryExpression(e, t) {
		return this.evaluate(e.condition, t).__bool__().value ? this.evaluate(e.trueExpr, t) : this.evaluate(e.falseExpr, t);
	}
	evalProgram(e, t) {
		return this.evaluateBlock(e.body, t);
	}
	evaluateBlock(e, t) {
		let n = "";
		for (const s of e) {
			const e = this.evaluate(s, t);
			"NullValue" !== e.type && "UndefinedValue" !== e.type && (n += e.toString());
		}
		return new So(n);
	}
	evaluateIdentifier(e, t) {
		return t.lookupVariable(e.value);
	}
	evaluateCallExpression(e, t) {
		const [n, s] = this.evaluateArguments(e.args, t);
		s.size > 0 && n.push(new zo(s));
		const r = this.evaluate(e.callee, t);
		if ("FunctionValue" !== r.type) throw new Error(`Cannot call something that is not a function: got ${r.type}`);
		return r.value(n, t);
	}
	evaluateSliceExpression(e, t, n) {
		if (!(e instanceof $o || e instanceof So)) throw new Error("Slice object must be an array or string");
		const s = this.evaluate(t.start, n), r = this.evaluate(t.stop, n), a = this.evaluate(t.step, n);
		if (!(s instanceof Co || s instanceof Go)) throw new Error("Slice start must be numeric or undefined");
		if (!(r instanceof Co || r instanceof Go)) throw new Error("Slice stop must be numeric or undefined");
		if (!(a instanceof Co || a instanceof Go)) throw new Error("Slice step must be numeric or undefined");
		return e instanceof $o ? new $o(xo(e.value, s.value, r.value, a.value)) : new So(xo(Array.from(e.value), s.value, r.value, a.value).join(""));
	}
	evaluateMemberExpression(e, t) {
		const n = this.evaluate(e.object, t);
		let s, r;
		if (e.computed) {
			if ("SliceExpression" === e.property.type) return this.evaluateSliceExpression(n, e.property, t);
			s = this.evaluate(e.property, t);
		} else s = "IntegerLiteral" === e.property.type ? new Co(e.property.value) : new So(e.property.value);
		if (Ho(n)) {
			if (!(s instanceof So)) throw new Error(`Cannot access property with non-string: got ${s.type}`);
			r = n.value.get(s.value) ?? (n instanceof Lo ? n.builtins.get(s.value) : void 0);
		} else if (n instanceof $o || n instanceof So) if (s instanceof Co) r = n.value.at(s.value), n instanceof So && (r = new So(n.value.at(s.value)));
		else {
			if (!(s instanceof So)) throw new Error(`Cannot access property with non-string/non-number: got ${s.type}`);
			r = n.builtins.get(s.value);
		}
		else {
			if (!(s instanceof So)) throw new Error(`Cannot access property with non-string: got ${s.type}`);
			r = n.builtins.get(s.value);
		}
		return r instanceof Ao ? r : new Go();
	}
	evaluateSet(e, t) {
		const n = e.value ? this.evaluate(e.value, t) : this.evaluateBlock(e.body, t);
		if ("Identifier" === e.assignee.type) {
			const s = e.assignee.value;
			t.setVariable(s, n);
		} else if ("TupleLiteral" === e.assignee.type) {
			const s = e.assignee;
			if (!(n instanceof $o)) throw new Error(`Cannot unpack non-iterable type in set: ${n.type}`);
			const r = n.value;
			if (r.length !== s.value.length) throw new Error(`Too ${s.value.length > r.length ? "few" : "many"} items to unpack in set`);
			for (let e = 0; e < s.value.length; ++e) {
				const n = s.value[e];
				if ("Identifier" !== n.type) throw new Error(`Cannot unpack to non-identifier in set: ${n.type}`);
				t.setVariable(n.value, r[e]);
			}
		} else {
			if ("MemberExpression" !== e.assignee.type) throw new Error(`Invalid LHS inside assignment expression: ${JSON.stringify(e.assignee)}`);
			{
				const s = e.assignee, r = this.evaluate(s.object, t);
				if (!(r instanceof No)) throw new Error("cannot assign attribute on non-namespace object");
				if ("Identifier" !== s.property.type) throw new Error("Cannot assign to member with non-identifier property");
				r.value.set(s.property.value, n);
			}
		}
		return new Ro();
	}
	evaluateIf(e, t) {
		const n = this.evaluate(e.test, t);
		return this.evaluateBlock(n.__bool__().value ? e.body : e.alternate, t);
	}
	evaluateFor(e, t) {
		const n = new Wo(t);
		let s, r;
		if ("SelectExpression" === e.iterable.type) {
			const t = e.iterable;
			r = this.evaluate(t.lhs, n), s = t.test;
		} else r = this.evaluate(e.iterable, n);
		if (!(r instanceof $o || r instanceof Lo)) throw new Error(`Expected iterable or object type in for loop: got ${r.type}`);
		r instanceof Lo && (r = r.keys());
		const a = [], o = [];
		for (let u = 0; u < r.value.length; ++u) {
			const t = new Wo(n), i = r.value[u];
			let l;
			if ("Identifier" === e.loopvar.type) l = (t) => t.setVariable(e.loopvar.value, i);
			else {
				if ("TupleLiteral" !== e.loopvar.type) throw new Error(`Invalid loop variable(s): ${e.loopvar.type}`);
				{
					const t = e.loopvar;
					if ("ArrayValue" !== i.type) throw new Error(`Cannot unpack non-iterable type: ${i.type}`);
					const n = i;
					if (t.value.length !== n.value.length) throw new Error(`Too ${t.value.length > n.value.length ? "few" : "many"} items to unpack`);
					l = (e) => {
						for (let s = 0; s < t.value.length; ++s) {
							if ("Identifier" !== t.value[s].type) throw new Error(`Cannot unpack non-identifier type: ${t.value[s].type}`);
							e.setVariable(t.value[s].value, n.value[s]);
						}
					};
				}
			}
			s && (l(t), !this.evaluate(s, t).__bool__().value) || (a.push(i), o.push(l));
		}
		let i = "", l = !0;
		for (let u = 0; u < a.length; ++u) {
			const t = /* @__PURE__ */ new Map([
				["index", new Co(u + 1)],
				["index0", new Co(u)],
				["revindex", new Co(a.length - u)],
				["revindex0", new Co(a.length - u - 1)],
				["first", new Fo(0 === u)],
				["last", new Fo(u === a.length - 1)],
				["length", new Co(a.length)],
				["previtem", u > 0 ? a[u - 1] : new Go()],
				["nextitem", u < a.length - 1 ? a[u + 1] : new Go()]
			]);
			n.setVariable("loop", new Lo(t)), o[u](n);
			try {
				i += this.evaluateBlock(e.body, n).value;
			} catch (c) {
				if (c instanceof ko) continue;
				if (c instanceof Mo) break;
				throw c;
			}
			l = !1;
		}
		return l && (i += this.evaluateBlock(e.defaultBlock, n).value), new So(i);
	}
	bindMacroArguments(e, t, n, s, r) {
		const a = s.slice();
		let o = /* @__PURE__ */ new Map();
		a.at(-1) instanceof zo && (o = new Map(a.pop().value));
		const i = [];
		for (let l = 0; l < t.length; ++l) {
			const { name: e, defaultValue: n } = Ko(t[l]);
			let s = a[l];
			void 0 === s && o.has(e) && (s = o.get(e), o.delete(e)), void 0 === s && void 0 !== n && i.push([e, n]), r.setVariable(e, s ?? new Go());
		}
		if (n.has("kwargs")) r.setVariable("kwargs", new Lo(o));
		else if (o.size > 0) throw new Error(`macro ${e} takes no keyword argument '${o.keys().next().value}'`);
		if (n.has("varargs")) r.setVariable("varargs", new $o(a.slice(t.length)));
		else if (a.length > t.length) throw new Error(`macro ${e} takes not more than ${t.length} argument(s)`);
		for (const [l, c] of i) r.setVariable(l, this.evaluate(c, r));
	}
	evaluateMacro(e, t) {
		const n = ei(e.args, e.body);
		return t.setVariable(e.name.value, new Do((t, s) => {
			const r = new Wo(s);
			return this.bindMacroArguments(`'${e.name.value}'`, e.args, n, t, r), this.evaluateBlock(e.body, r);
		})), new Ro();
	}
	evaluateCallStatement(e, t) {
		const n = e.callerArgs ?? [], s = ei(n, e.body), r = new Do((r) => {
			const a = new Wo(t);
			return this.bindMacroArguments("None", n, s, r, a), this.evaluateBlock(e.body, a);
		}), [a, o] = this.evaluateArguments(e.call.args, t);
		a.push(new zo(o));
		const i = this.evaluate(e.call.callee, t);
		if ("FunctionValue" !== i.type) throw new Error(`Cannot call something that is not a function: got ${i.type}`);
		const l = new Wo(t);
		return l.setVariable("caller", r), i.value(a, l);
	}
	evaluateFilterStatement(e, t) {
		const n = this.evaluateBlock(e.body, t);
		return this.applyFilter(n, e.filter, t);
	}
	evaluate(e, t) {
		if (!e) return new Go();
		switch (e.type) {
			case "Program": return this.evalProgram(e, t);
			case "Set": return this.evaluateSet(e, t);
			case "If": return this.evaluateIf(e, t);
			case "For": return this.evaluateFor(e, t);
			case "Macro": return this.evaluateMacro(e, t);
			case "CallStatement": return this.evaluateCallStatement(e, t);
			case "Break": throw new Mo();
			case "Continue": throw new ko();
			case "IntegerLiteral": return new Co(e.value);
			case "FloatLiteral": return new To(e.value);
			case "StringLiteral": return new So(e.value);
			case "ArrayLiteral": return new $o(e.value.map((e) => this.evaluate(e, t)));
			case "TupleLiteral": return new Bo(e.value.map((e) => this.evaluate(e, t)));
			case "ObjectLiteral": {
				const n = /* @__PURE__ */ new Map();
				for (const [s, r] of e.value) {
					const e = this.evaluate(s, t);
					if (!(e instanceof So)) throw new Error(`Object keys must be strings: got ${e.type}`);
					n.set(e.value, this.evaluate(r, t));
				}
				return new Lo(n);
			}
			case "Identifier": return this.evaluateIdentifier(e, t);
			case "CallExpression": return this.evaluateCallExpression(e, t);
			case "MemberExpression": return this.evaluateMemberExpression(e, t);
			case "UnaryExpression": return this.evaluateUnaryExpression(e, t);
			case "BinaryExpression": return this.evaluateBinaryExpression(e, t);
			case "FilterExpression": return this.evaluateFilterExpression(e, t);
			case "FilterStatement": return this.evaluateFilterStatement(e, t);
			case "TestExpression": return this.evaluateTestExpression(e, t);
			case "SelectExpression": return this.evaluateSelectExpression(e, t);
			case "Ternary": return this.evaluateTernaryExpression(e, t);
			case "Comment": return new Ro();
			default: throw new SyntaxError(`Unknown node type: ${e.type}`);
		}
	}
};
function ni(e) {
	switch (typeof e) {
		case "number": return Number.isInteger(e) ? new Co(e) : new To(e);
		case "string": return new So(e);
		case "boolean": return new Fo(e);
		case "undefined": return new Go();
		case "object": return null === e ? new Ro() : Array.isArray(e) ? new $o(e.map(ni)) : new Lo(new Map(Object.entries(e).map(([e, t]) => [e, ni(t)])));
		case "function": return new Do((t, n) => ni(e(...t.map((e) => e.value)) ?? null));
		default: throw new Error(`Cannot convert to runtime value: ${e}`);
	}
}
var si = "\n", ri = Object.freeze({
	CONDITIONAL: 0,
	LOGICAL_OR: 1,
	LOGICAL_AND: 2,
	LOGICAL_NOT: 3,
	COMPARISON: 4,
	ADDITIVE: 5,
	MULTIPLICATIVE: 6,
	EXPONENTIATION: 7,
	TEST: 8,
	FILTER: 9,
	UNARY_SIGN: 10,
	ATOM: 11
});
function ai(e) {
	switch (e.operator.type) {
		case "ExponentiationBinaryOperator": return ri.EXPONENTIATION;
		case "MultiplicativeBinaryOperator": return ri.MULTIPLICATIVE;
		case "AdditiveBinaryOperator": return ri.ADDITIVE;
		case "ComparisonBinaryOperator": return ri.COMPARISON;
		case "Identifier": return "and" === e.operator.value ? ri.LOGICAL_AND : "in" === e.operator.value || "not in" === e.operator.value ? ri.COMPARISON : ri.LOGICAL_OR;
	}
	return ri.LOGICAL_OR;
}
function oi(e) {
	switch (e.type) {
		case "SelectExpression":
		case "Ternary": return ri.CONDITIONAL;
		case "BinaryExpression": return ai(e);
		case "UnaryExpression": return "not" === e.operator.value ? ri.LOGICAL_NOT : ri.UNARY_SIGN;
		case "TestExpression": return ri.TEST;
		case "FilterExpression": return ri.FILTER;
		default: return ri.ATOM;
	}
}
function ii(e, t) {
	const n = di(e);
	return oi(e) < t ? `(${n})` : n;
}
function li(...e) {
	return "{%- " + e.join(" ") + " -%}";
}
function ci(e, t, n) {
	return e.map((e) => function(e, t, n) {
		const s = n.repeat(t);
		switch (e.type) {
			case "Program": return ci(e.body, t, n);
			case "If": return function(e, t, n) {
				const s = n.repeat(t), r = [];
				let a = e;
				for (; a && (r.push({
					test: a.test,
					body: a.body
				}), 1 === a.alternate.length && "If" === a.alternate[0].type);) a = a.alternate[0];
				let o = s + li("if", di(r[0].test)) + si + ci(r[0].body, t + 1, n);
				for (let i = 1; i < r.length; ++i) o += si + s + li("elif", di(r[i].test)) + si + ci(r[i].body, t + 1, n);
				return a && a.alternate.length > 0 && (o += si + s + li("else") + si + ci(a.alternate, t + 1, n)), o += si + s + li("endif"), o;
			}(e, t, n);
			case "For": return function(e, t, n) {
				const s = n.repeat(t);
				let r = "";
				if ("SelectExpression" === e.iterable.type) {
					const t = e.iterable;
					r = `${di(t.lhs)} if ${di(t.test)}`;
				} else r = di(e.iterable);
				let a = s + li("for", di(e.loopvar), "in", r) + si + ci(e.body, t + 1, n);
				return e.defaultBlock.length > 0 && (a += si + s + li("else") + si + ci(e.defaultBlock, t + 1, n)), a += si + s + li("endfor"), a;
			}(e, t, n);
			case "Set": return function(e, t, n) {
				const s = n.repeat(t), r = di(e.assignee), a = e.value ? di(e.value) : "", o = s + li("set", `${r}${e.value ? " = " + a : ""}`);
				return 0 === e.body.length ? o : o + si + ci(e.body, t + 1, n) + si + s + li("endset");
			}(e, t, n);
			case "Macro": return function(e, t, n) {
				const s = n.repeat(t), r = ui(e.args);
				return s + li("macro", `${e.name.value}(${r})`) + si + ci(e.body, t + 1, n) + si + s + li("endmacro");
			}(e, t, n);
			case "Break": return s + li("break");
			case "Continue": return s + li("continue");
			case "CallStatement": return function(e, t, n) {
				const s = n.repeat(t);
				let r = s + li(`call${e.callerArgs && e.callerArgs.length > 0 ? `(${ui(e.callerArgs)})` : ""}`, di(e.call)) + si;
				return r += ci(e.body, t + 1, n) + si, r += s + li("endcall"), r;
			}(e, t, n);
			case "FilterStatement": return function(e, t, n) {
				const s = n.repeat(t);
				let r = s + li("filter", "Identifier" === e.filter.type ? e.filter.value : di(e.filter)) + si;
				return r += ci(e.body, t + 1, n) + si, r += s + li("endfilter"), r;
			}(e, t, n);
			case "Comment": return s + "{# " + e.value + " #}";
			default: return s + "{{- " + di(e) + " -}}";
		}
	}(e, t, n)).join(si);
}
function ui(e) {
	return e.map((e) => di(e)).join(", ");
}
function di(e) {
	switch (e.type) {
		case "SpreadExpression": return `*${di(e.argument)}`;
		case "KeywordSpreadExpression": return `**${di(e.argument)}`;
		case "Identifier": return e.value;
		case "IntegerLiteral": return `${e.value}`;
		case "FloatLiteral": {
			const t = e.value;
			return Object.is(t, -0) ? "-0.0" : t % 1 == 0 ? t.toFixed(1) : t.toString();
		}
		case "StringLiteral": return JSON.stringify(e.value);
		case "BinaryExpression": {
			const t = e, n = ai(t), s = ii(t.left, n), r = ii(t.right, n + 1);
			return `${s} ${t.operator.value} ${r}`;
		}
		case "UnaryExpression": {
			const t = e, n = "UnaryExpression" === t.argument.type ? oi(t) : ri.ATOM;
			return t.operator.value + ("not" === t.operator.value ? " " : "") + ii(t.argument, n);
		}
		case "CallExpression": {
			const t = e, n = ui(t.args);
			return `${di(t.callee)}(${n})`;
		}
		case "MemberExpression": {
			const t = e, n = ii(t.object, ri.ATOM);
			let s = di(t.property);
			return t.computed || "Identifier" === t.property.type || "IntegerLiteral" === t.property.type || (s = `(${s})`), t.computed ? `${n}[${s}]` : `${n}.${s}`;
		}
		case "FilterExpression": {
			const t = e, n = ii(t.operand, ri.FILTER);
			return "CallExpression" === t.filter.type ? `${n} | ${di(t.filter)}` : `${n} | ${t.filter.value}`;
		}
		case "SelectExpression": {
			const t = e;
			return `${ii(t.lhs, ri.LOGICAL_OR)} if ${ii(t.test, ri.LOGICAL_OR)}`;
		}
		case "TestExpression": {
			const t = e;
			return `${ii(t.operand, ri.TEST)} is${t.negate ? " not" : ""} ${t.test.value}`;
		}
		case "ArrayLiteral":
		case "TupleLiteral": {
			const t = ui(e.value), n = "ArrayLiteral" === e.type ? "[]" : "()";
			return `${n[0]}${t}${n[1]}`;
		}
		case "ObjectLiteral": return `{${Array.from(e.value.entries()).map(([e, t]) => `${di(e)}: ${di(t)}`).join(", ")}}`;
		case "SliceExpression": {
			const t = e;
			return `${t.start ? di(t.start) : ""}:${t.stop ? di(t.stop) : ""}${t.step ? `:${di(t.step)}` : ""}`;
		}
		case "KeywordArgumentExpression": {
			const t = e;
			return `${t.key.value}=${di(t.value)}`;
		}
		case "Ternary": {
			const t = e;
			return `${ii(t.trueExpr, ri.LOGICAL_OR)} if ${ii(t.condition, ri.LOGICAL_OR)} else ${ii(t.falseExpr, ri.CONDITIONAL)}`;
		}
		default: throw new Error(`Unknown expression type: ${e.type}`);
	}
}
var _i = class {
	parsed;
	constructor(e) {
		const t = function(e, t = {}) {
			const n = [], s = function(e, t = {}) {
				return e.endsWith("\n") && (e = e.slice(0, -1)), t.lstrip_blocks && (e = e.replace(/^[ \t]*({[#%-])/gm, "$1")), t.trim_blocks && (e = e.replace(/([#%-]})\n/g, "$1")), e.replace(/(\s*){%(-?)\s*(?:end)?generation\s*(-?)%}(\s*)/gs, (e, t, n, s, r) => (n ? "" : t) + (s ? "" : r));
			}(e, t);
			let r = 0, a = 0;
			const o = (e) => {
				let t = "";
				for (; e(s[r]);) {
					if ("\\" === s[r]) {
						if (++r, r >= s.length) throw new SyntaxError("Unexpected end of input");
						const e = s[r++], n = Da.get(e);
						if (void 0 === n) throw new SyntaxError(`Unexpected escaped character: ${e}`);
						t += n;
						continue;
					}
					if (t += s[r++], r >= s.length) throw new SyntaxError("Unexpected end of input");
				}
				return t;
			}, i = () => {
				const e = n.at(-1);
				e && e.type === Oa.Text && (e.value = e.value.trimEnd(), "" === e.value && n.pop());
			}, l = () => {
				for (; r < s.length && $a(s[r]);) ++r;
			};
			e: for (; r < s.length;) {
				const e = n.at(-1)?.type;
				if (void 0 === e || e === Oa.CloseStatement || e === Oa.CloseExpression || e === Oa.Comment) {
					let e = "";
					for (; r < s.length && ("{" !== s[r] || "%" !== s[r + 1] && "{" !== s[r + 1] && "#" !== s[r + 1]);) e += s[r++];
					if (e.length > 0) {
						n.push(new La(e, Oa.Text));
						continue;
					}
				}
				if ("{" === s[r] && "#" === s[r + 1]) {
					r += 2;
					const e = "-" === s[r];
					e && ++r;
					let t = "";
					for (; "#" !== s[r] || "}" !== s[r + 1];) {
						if (r + 2 >= s.length) throw new SyntaxError("Missing end of comment tag");
						t += s[r++];
					}
					const a = t.endsWith("-");
					a && (t = t.slice(0, -1)), e && i(), n.push(new La(t, Oa.Comment)), r += 2, a && l();
					continue;
				}
				if ("{%-" === s.slice(r, r + 3)) {
					i(), n.push(new La("{%", Oa.OpenStatement)), r += 3;
					continue;
				}
				if ("{{-" === s.slice(r, r + 3)) {
					i(), n.push(new La("{{", Oa.OpenExpression)), a = 0, r += 3;
					continue;
				}
				if (o($a), "-%}" === s.slice(r, r + 3)) {
					n.push(new La("%}", Oa.CloseStatement)), r += 3, l();
					continue;
				}
				if ("-}}" === s.slice(r, r + 3)) {
					n.push(new La("}}", Oa.CloseExpression)), r += 3, l();
					continue;
				}
				const t = s[r];
				if ("-" === t || "+" === t) {
					const e = n.at(-1)?.type;
					if (e === Oa.Text || void 0 === e) throw new SyntaxError(`Unexpected character: ${t}`);
					switch (e) {
						case Oa.Identifier:
						case Oa.NumericLiteral:
						case Oa.StringLiteral:
						case Oa.CloseParen:
						case Oa.CloseSquareBracket: break;
						default: {
							++r;
							let e = o(Na);
							e.length > 0 && "." === s[r] && Na(s[r + 1]) && (++r, e = `${e}.${o(Na)}`), n.push(new La(`${t}${e}`, e.length > 0 ? Oa.NumericLiteral : Oa.UnaryOperator));
							continue;
						}
					}
				}
				for (const [o, i] of Ba) if (!("}}" === o && a > 0) && s.slice(r, r + o.length) === o) {
					n.push(new La(o, i)), i === Oa.OpenExpression ? a = 0 : i === Oa.OpenCurlyBracket ? ++a : i === Oa.CloseCurlyBracket && --a, r += o.length;
					continue e;
				}
				if ("'" === t || "\"" === t) {
					++r;
					const e = o((e) => e !== t);
					n.push(new La(e, Oa.StringLiteral)), ++r;
					continue;
				}
				if (Na(t)) {
					let e = o(Na);
					n.at(-1)?.type !== Oa.Dot && "." === s[r] && Na(s[r + 1]) && (++r, e = `${e}.${o(Na)}`), n.push(new La(e, Oa.NumericLiteral));
					continue;
				}
				if (za(t)) {
					const e = o(za);
					n.push(new La(e, Oa.Identifier));
					continue;
				}
				throw new SyntaxError(`Unexpected character: ${t}`);
			}
			return n;
		}(e, {
			lstrip_blocks: !0,
			trim_blocks: !0
		});
		this.parsed = yo(t);
	}
	render(e) {
		const t = new Wo();
		if (function(e) {
			e.set("false", !1), e.set("true", !0), e.set("none", null), e.set("raise_exception", (e) => {
				throw new Error(e);
			}), e.set("range", bo), e.set("strftime_now", vo), e.set("True", !0), e.set("False", !1), e.set("None", null);
		}(t), e) for (const [n, s] of Object.entries(e)) t.set(n, s);
		return new ti(t).run(this.parsed).value;
	}
	format(e) {
		return function(e, t = "	") {
			const n = "number" == typeof t ? " ".repeat(t) : t;
			return ci(e.body, 0, n).replace(/\n$/, "");
		}(this.parsed, e?.indent || "	");
	}
}, hi = {
	txt: "text/plain",
	html: "text/html",
	css: "text/css",
	js: "text/javascript",
	json: "application/json",
	png: "image/png",
	jpg: "image/jpeg",
	jpeg: "image/jpeg",
	gif: "image/gif"
}, pi = class e {
	constructor(e) {
		if (this.filePath = e, this.headers = new Headers(), this.exists = qn.existsSync(e), this.exists) {
			this.status = 200, this.statusText = "OK";
			let t = qn.statSync(e);
			this.headers.set("content-length", t.size.toString()), this.updateContentType();
			const n = qn.createReadStream(e);
			this.body = new ReadableStream({
				start(e) {
					n.on("data", (t) => e.enqueue(t)), n.on("end", () => e.close()), n.on("error", (t) => e.error(t));
				},
				cancel() {
					n.destroy();
				}
			});
		} else this.status = 404, this.statusText = "Not Found", this.body = null;
	}
	updateContentType() {
		const e = this.filePath.toString().split(".").pop().toLowerCase();
		this.headers.set("content-type", hi[e] ?? "application/octet-stream");
	}
	clone() {
		let t = new e(this.filePath);
		return t.exists = this.exists, t.status = this.status, t.statusText = this.statusText, t.headers = new Headers(this.headers), t;
	}
	async arrayBuffer() {
		return (await qn.promises.readFile(this.filePath)).buffer;
	}
	async blob() {
		const e = await qn.promises.readFile(this.filePath);
		return new Blob([e], { type: this.headers.get("content-type") });
	}
	async text() {
		return await qn.promises.readFile(this.filePath, "utf8");
	}
	async json() {
		return JSON.parse(await this.text());
	}
}, fi = class {
	constructor(e) {
		this._mt = /* @__PURE__ */ new Uint32Array(624), this._idx = 625, this._gauss_next = null, this._random_fn = this.random.bind(this), this.seed(e);
	}
	seed(e) {
		if (null == e) if (cs.IS_CRYPTO_AVAILABLE) {
			const t = /* @__PURE__ */ new Uint32Array(1);
			crypto.getRandomValues(t), e = t[0];
		} else e = Date.now() >>> 0;
		Number.isSafeInteger(e) && (e = Math.abs(e));
		const t = this._mt, n = (e, t) => Math.imul(e, t) >>> 0, s = [];
		for (let o = e || 0; o > 0; o = Math.floor(o / 4294967296)) s.push(4294967295 & o);
		s.length || s.push(0), t[0] = 19650218;
		for (let o = 1; o < 624; ++o) t[o] = n(1812433253, t[o - 1] ^ t[o - 1] >>> 30) + o >>> 0;
		let r = 1, a = 0;
		for (let o = Math.max(624, s.length); o > 0; --o, ++r, ++a) r >= 624 && (t[0] = t[623], r = 1), a >= s.length && (a = 0), t[r] = (t[r] ^ n(t[r - 1] ^ t[r - 1] >>> 30, 1664525)) + s[a] + a >>> 0;
		for (let o = 623; o > 0; --o, ++r) r >= 624 && (t[0] = t[623], r = 1), t[r] = (t[r] ^ n(t[r - 1] ^ t[r - 1] >>> 30, 1566083941)) - r >>> 0;
		t[0] = 2147483648, this._idx = 624, this._gauss_next = null;
	}
	_int32() {
		const e = this._mt;
		if (this._idx >= 624) {
			for (let t = 0; t < 624; ++t) {
				const n = 2147483648 & e[t] | 2147483647 & e[(t + 1) % 624];
				e[t] = (e[(t + 397) % 624] ^ n >>> 1 ^ (1 & n ? 2567483615 : 0)) >>> 0;
			}
			this._idx = 0;
		}
		let t = e[this._idx++];
		return t ^= t >>> 11, t ^= t << 7 & 2636928640, t ^= t << 15 & 4022730752, t ^= t >>> 18, t >>> 0;
	}
	random() {
		return (67108864 * (this._int32() >>> 5) + (this._int32() >>> 6)) / 9007199254740992;
	}
	gauss(e = 0, t = 1) {
		let n = this._gauss_next;
		if (this._gauss_next = null, null === n) {
			const e = 2 * this.random() * Math.PI, t = Math.sqrt(-2 * Math.log(1 - this.random()));
			n = Math.cos(e) * t, this._gauss_next = Math.sin(e) * t;
		}
		return e + n * t;
	}
	shuffle(e) {
		for (let t = e.length - 1; t > 0; --t) {
			const n = 32 - Math.clz32(t + 1);
			let s = this._int32() >>> 32 - n;
			for (; s > t;) s = this._int32() >>> 32 - n;
			const r = e[t];
			e[t] = e[s], e[s] = r;
		}
	}
	choices(e, t) {
		return e[mi(this._random_fn, t)];
	}
};
function mi(e, t) {
	let n = 0;
	for (let r = 0; r < t.length; ++r) n += t[r];
	let s = e() * n;
	for (let r = 0; r < t.length; ++r) if (s -= t[r], s < 0) return r;
	return t.length - 1;
}
var gi = new fi(), wi = Object.freeze({
	Random: fi,
	seed: gi.seed.bind(gi),
	random: gi.random.bind(gi),
	gauss: gi.gauss.bind(gi),
	shuffle: gi.shuffle.bind(gi),
	choices: gi.choices.bind(gi)
}), yi = new fi(), bi = class {
	constructor(e) {
		this.path = e;
	}
	async match(e) {
		let t = new pi(jn.join(this.path, e));
		return t.exists ? t : void 0;
	}
	async put(e, t, n = void 0) {
		const s = jn.join(this.path, e), r = s + `.tmp.${cs.IS_PROCESS_AVAILABLE ? process.pid : Date.now()}.${yi._int32().toString(36)}`;
		try {
			const e = t.headers.get("Content-Length"), a = parseInt(e ?? "0");
			let o = 0;
			await qn.promises.mkdir(jn.dirname(s), { recursive: !0 });
			const i = qn.createWriteStream(r), l = t.body.getReader();
			for (;;) {
				const { done: e, value: t } = await l.read();
				if (e) break;
				await new Promise((e, n) => {
					i.write(t, (t) => {
						t ? n(t) : e();
					});
				}), o += t.length;
				const s = a ? o / a * 100 : 0;
				n?.({
					progress: s,
					loaded: o,
					total: a
				});
			}
			await new Promise((e, t) => {
				i.close((n) => n ? t(n) : e());
			}), await qn.promises.rename(r, s);
		} catch (a) {
			try {
				await qn.promises.unlink(r);
			} catch {}
			throw a;
		}
	}
	async delete(e) {
		let t = jn.join(this.path, e);
		try {
			return await qn.promises.unlink(t), !0;
		} catch (n) {
			return !1;
		}
	}
}, xi = {
	400: "Bad request error occurred while trying to load file",
	401: "Unauthorized access to file",
	403: "Forbidden access to file",
	404: "Could not locate file",
	408: "Request timeout error occurred while trying to load file",
	500: "Internal server error error occurred while trying to load file",
	502: "Bad gateway error occurred while trying to load file",
	503: "Service unavailable error occurred while trying to load file",
	504: "Gateway timeout error occurred while trying to load file"
}, vi = /^(\b[\w\-.]+\b\/)?\b[\w\-.]{1,96}\b$/;
function Mi(...e) {
	return (e = e.map((t, n) => (n && (t = t.replace(/* @__PURE__ */ new RegExp("^/"), "")), n !== e.length - 1 && (t = t.replace(/* @__PURE__ */ new RegExp("/$"), "")), t))).join("/");
}
function ki(e, t = null, n = null) {
	let s;
	try {
		s = new URL(e);
	} catch (r) {
		return !1;
	}
	return !(t && !t.includes(s.protocol) || n && !n.includes(s.hostname));
}
function Ei(e, t = {}, ...n) {
	return JSON.stringify([
		e,
		t.revision ?? "main",
		t.cache_dir ?? null,
		t.local_files_only ?? !1,
		...n
	]);
}
var Ai = class extends Error {
	constructor(e, { status: t = null } = {}) {
		super(e), this.name = "ModelFileNotFoundError", this.status = t;
	}
}, Ci = /* @__PURE__ */ new Set([
	401,
	403,
	404
]);
function Ti(e, t, n) {
	if (!n) return null;
	const s = `${xi[e] ?? `Error (${e}) occurred while trying to load file`}: "${t}".`;
	if (Ci.has(e)) throw new Ai(s, { status: e });
	throw Error(s);
}
function Si(e) {
	return ki(e, ["blob:"]);
}
function Fi(e, { allowUnresolved: t = !1 } = {}) {
	let n;
	if ("undefined" != typeof location && location.href) n = location.href;
	else {
		if (!import.meta.url) return e;
		n = import.meta.url;
	}
	try {
		return new URL(e, n).href;
	} catch (s) {
		if (!t) throw s;
		return e;
	}
}
var Pi = "SHA-256", Ii = (e) => ({
	algorithm: Pi,
	value: e
}), Oi = class {
	#e = null;
	_getHashCache = () => (this.#e ??= caches.open("experimental_transformers-hash-cache"), this.#e);
	static isAvailable = () => "undefined" != typeof navigator && "crossOriginStorage" in navigator;
	match = async (e) => {
		const t = await this._getFileHash(e);
		if (t) try {
			const e = await (await navigator.crossOriginStorage.requestFileHandle(Ii(t))).getFile();
			return new Response(e, { headers: { "Content-Length": String(e.size) } });
		} catch {
			return;
		}
	};
	put = async (e, t) => {
		const n = await this._getFileHash(e);
		if (n) {
			const e = await t.blob();
			await this._storeBlobInCOS(e, n);
		} else this._processAndStore(e, t.body);
	};
	_storeBlobInCOS = async (e, t) => {
		const n = await (await navigator.crossOriginStorage.requestFileHandle(Ii(t), {
			create: !0,
			origins: "*"
		})).createWritable();
		await n.write(e), await n.close();
	};
	_processAndStore = async (e, t) => {
		try {
			const n = [];
			for await (const e of t) n.push(e);
			const s = new Blob(n), r = await this._getBlobHash(s);
			await this._storeBlobInCOS(s, r);
			try {
				await (await this._getHashCache()).put(e, new Response(r));
			} catch {}
		} catch {}
	};
	delete = async (e) => {
		try {
			return await (await this._getHashCache()).delete(e);
		} catch {
			return !1;
		}
	};
	_getFileHash = async (e) => {
		try {
			const t = await this._getHashCache(), n = await t.match(e);
			if (n) return n.text();
			const s = await this._getLfsFileHash(e);
			return s ? (await t.put(e, new Response(s)), s) : null;
		} catch {
			return null;
		}
	};
	_getLfsFileHash = async (e) => {
		if (!e.includes("/resolve/")) return null;
		const t = e.replace("/resolve/", "/raw/");
		try {
			const e = (await fetch(t).then((e) => e.text())).match(/^oid sha256:([0-9a-f]+)$/m);
			return e ? e[1] : null;
		} catch {
			return null;
		}
	};
	_getBlobHash = async (e) => {
		const t = await e.arrayBuffer(), n = await crypto.subtle.digest(Pi, t);
		return Array.from(new Uint8Array(n)).map((e) => e.toString(16).padStart(2, "0")).join("");
	};
};
async function Li(e = null) {
	let t = null;
	if (ws.useCustomCache) {
		if (!ws.customCache) throw Error("`env.useCustomCache=true`, but `env.customCache` is not defined.");
		if (!ws.customCache.match || !ws.customCache.put) throw new Error("`env.customCache` must be an object which implements the `match` and `put` functions of the Web Cache API. For more information, see https://developer.mozilla.org/en-US/docs/Web/API/Cache");
		t = ws.customCache;
	}
	if (!t && ws.experimental_useCrossOriginStorage && Oi.isAvailable() && (t = new Oi()), !t && ws.useBrowserCache) {
		if ("undefined" == typeof caches) throw Error("Browser cache is not available in this environment.");
		try {
			t = await caches.open(ws.cacheKey);
		} catch (n) {
			Ps.warn("An error occurred while opening the browser cache:", n);
		}
	}
	if (!t && ws.useFSCache) {
		if (!cs.IS_FS_AVAILABLE) throw Error("File System Cache is not available in this environment.");
		t = new bi(e ?? ws.cacheDir);
	}
	return t;
}
var zi = new class {
	#t;
	#n;
	constructor(e) {
		this.#t = e, this.#n = /* @__PURE__ */ new Map();
	}
	get(e) {
		if (!this.#n.has(e)) return;
		const t = this.#n.get(e);
		return this.#n.delete(e), this.#n.set(e, t), t;
	}
	put(e, t) {
		this.#n.has(e) && this.#n.delete(e), this.#n.set(e, t), this.#n.size > this.#t && this.#n.delete(this.#n.keys().next().value);
	}
	delete(e) {
		return this.#n.delete(e);
	}
	clear() {
		this.#n.clear();
	}
}(100);
function Ni(e, t) {
	const n = zi.get(e);
	if (void 0 !== n) return n;
	const s = t().then((e) => e, (t) => (zi.delete(e), Promise.reject(t)));
	return zi.put(e, s), s;
}
function $i(e, t, n = {}) {
	return Ni(Ei(e, n, t), () => async function(e, t, n) {
		const s = await Li(n?.cache_dir), { localPath: r, remoteURL: a, proposedCacheKey: o, validModelId: i } = Ri(e, t, n, s), l = await Gi(s, r, o);
		if (void 0 !== l && "string" != typeof l) {
			const e = l.headers.get("content-length"), t = l.headers.get("content-type");
			return {
				exists: !0,
				size: e ? parseInt(e, 10) : void 0,
				contentType: t || void 0,
				fromCache: !0
			};
		}
		if (ws.allowLocalModels && !ki(r, ["http:", "https:"])) try {
			const e = await Bi(r);
			if ("string" != typeof e && 404 !== e.status) {
				const t = e.headers.get("content-length"), n = e.headers.get("content-type");
				return {
					exists: !0,
					size: t ? parseInt(t, 10) : void 0,
					contentType: n || void 0,
					fromCache: !1
				};
			}
		} catch (c) {}
		if (ws.allowRemoteModels && !n.local_files_only && i) {
			const e = await async function(e) {
				if (!ki(e, ["http:", "https:"])) return null;
				const t = Di(e);
				return t.set("Range", "bytes=0-0"), ws.fetch(e, {
					method: "GET",
					headers: t,
					cache: "no-store"
				});
			}(a);
			if (e && e.status >= 200 && e.status < 300) {
				let t;
				const n = e.headers.get("content-type");
				if (206 === e.status) {
					const n = e.headers.get("content-range");
					if (n) {
						const e = n.match(/bytes \d+-\d+\/(\d+)/);
						e && (t = parseInt(e[1], 10));
					}
				} else if (200 === e.status) try {
					await e.body?.cancel();
				} catch (u) {}
				if (void 0 === t) {
					const n = e.headers.get("content-length");
					t = n ? parseInt(n, 10) : void 0;
				}
				return {
					exists: !0,
					size: t,
					contentType: n || void 0,
					fromCache: !1
				};
			}
			e && 404 !== e.status && 416 !== e.status && Ti(e.status, a, !0);
		}
		return {
			exists: !1,
			fromCache: !1
		};
	}(e, t, n));
}
async function Bi(e) {
	return ws.useFS && !ki(e, [
		"http:",
		"https:",
		"blob:"
	]) ? new pi(e instanceof URL ? "file:" === e.protocol ? e.pathname : e.toString() : e) : ws.fetch(e, { headers: Di(e) });
}
function Di(e) {
	const t = "undefined" != typeof process && "node" === process?.release?.name, n = new Headers();
	if (t) {
		const t = !!{}.TESTING_REMOTELY, s = ws.version;
		if (n.set("User-Agent", `transformers.js/${s}; is_ci/${t};`), ki(e, ["http:", "https:"], ["huggingface.co", "hf.co"])) {
			const e = {}.HF_TOKEN ?? {}.HF_ACCESS_TOKEN;
			e && n.set("Authorization", `Bearer ${e}`);
		}
	}
	return n;
}
function Ri(e, t, n = {}, s = null) {
	const r = n.revision ?? "main", a = Mi(e, t), o = (i = e, !(!vi.test(i) || i.includes("..") || i.includes("--") || i.endsWith(".git") || i.endsWith(".ipynb")));
	var i;
	const l = o ? Mi(ws.localModelPath, a) : a, c = Mi(ws.remoteHost, ws.remotePathTemplate.replaceAll("{model}", e).replaceAll("{revision}", encodeURIComponent(r)), t);
	return {
		requestURL: a,
		localPath: l,
		remoteURL: c,
		proposedCacheKey: s instanceof bi ? "main" === r ? a : Mi(e, r, t) : c,
		validModelId: o
	};
}
async function Gi(e, t, n) {
	if (e) return await async function(e, ...t) {
		for (let s of t) try {
			let t = await e.match(s);
			if (t) return t;
		} catch (n) {
			continue;
		}
	}(e, t, n);
}
async function Ui(e, t, n = !0, s = {}, r = !1, a = null) {
	const { requestURL: o, localPath: i, remoteURL: l, proposedCacheKey: c, validModelId: u } = Ri(e, t, s, a);
	let d, _, h = !1;
	_ = await Gi(a, i, c);
	const p = void 0 !== _;
	if (p) d = c;
	else {
		if (ws.allowLocalModels) if (ki(o, ["http:", "https:"])) {
			if (s.local_files_only) throw new Error(`\`local_files_only=true\`, but attempted to load a remote file from: ${o}.`);
			if (!ws.allowRemoteModels) throw new Error(`\`env.allowRemoteModels=false\`, but attempted to load a remote file from: ${o}.`);
		} else try {
			_ = await Bi(i), d = i;
		} catch (g) {
			Ps.warn(`Unable to load from local path "${i}": "${g}"`);
		}
		if (void 0 === _ || "string" != typeof _ && 404 === _.status) {
			if (s.local_files_only || !ws.allowRemoteModels) {
				if (n) throw new Ai(`\`local_files_only=true\` or \`env.allowRemoteModels=false\` and file was not found locally at "${i}".`);
				return null;
			}
			if (!u) throw new Ai(`Local file missing at "${i}" and download aborted due to invalid model ID "${e}".`);
			if (_ = await Bi(l), 200 !== _.status) return Ti(_.status, l, n);
			d = c;
		}
		h = a && "undefined" != typeof Response && _ instanceof Response && 200 === _.status;
	}
	let f;
	if (xs(s.progress_callback, {
		status: "download",
		name: e,
		file: t
	}), cs.IS_NODE_ENV && r);
	else {
		let n;
		if ("string" != typeof _) if (s.progress_callback) if (p && "undefined" != typeof navigator && /firefox/i.test(navigator.userAgent)) n = new Uint8Array(await _.arrayBuffer()), xs(s.progress_callback, {
			status: "progress",
			name: e,
			file: t,
			progress: 100,
			loaded: n.length,
			total: n.length
		});
		else {
			let r;
			const a = _.headers.get("content-length");
			if (a) r = parseInt(a, 10);
			else try {
				const n = await $i(e, t, s);
				n.size && (r = n.size);
			} catch (g) {}
			n = await async function(n, r, a) {
				const o = n.headers.get("Content-Length");
				let i = o ? parseInt(o, 10) : a ?? 0;
				null !== o || a || Ps.warn("Unable to determine content-length from response headers. Will expand buffer when needed.");
				let l = new Uint8Array(i), c = 0;
				const u = n.body.getReader();
				return await async function n() {
					const { done: r, value: a } = await u.read();
					if (r) return;
					const o = c + a.length;
					if (o > i) {
						i = o;
						const e = new Uint8Array(i);
						e.set(l), l = e;
					}
					return l.set(a, c), c = o, ((n) => {
						xs(s.progress_callback, {
							status: "progress",
							name: e,
							file: t,
							...n
						});
					})({
						progress: c / i * 100,
						loaded: c,
						total: i
					}), n();
				}(), l;
			}(_, 0, r);
		}
		else n = new Uint8Array(await _.arrayBuffer());
		f = n;
	}
	if (h && d && "string" != typeof _ && await async function(e, t, n, s, r, a, o = {}) {
		if (void 0 === await n.match(s) && (!("undefined" != typeof Cache && n instanceof Cache) || ki(Fi(s, { allowUnresolved: !0 }), ["http:", "https:"]))) if (a) {
			if ("string" != typeof r) {
				const e = new Headers(r.headers);
				e.set("content-length", a.byteLength.toString()), await n.put(s, new Response(a, { headers: e })).catch((e) => {
					Ps.warn(`Unable to add response to browser cache: ${e}.`);
				});
			}
		} else {
			const a = o.progress_callback ? (n) => xs(o.progress_callback, {
				status: "progress",
				name: e,
				file: t,
				...n
			}) : void 0;
			await n.put(s, r, a);
		}
	}(e, t, a, d, _, f, s), cs.IS_NODE_ENV && r && s.progress_callback && "string" != typeof _) {
		const n = parseInt(_.headers.get("content-length"), 10) || 0;
		xs(s.progress_callback, {
			status: "progress",
			name: e,
			file: t,
			progress: 100,
			loaded: n,
			total: n
		});
	}
	if (xs(s.progress_callback, {
		status: "done",
		name: e,
		file: t
	}), f) {
		if (!cs.IS_NODE_ENV && r) throw new Error("Cannot return path in a browser environment.");
		return f;
	}
	if (_ instanceof pi) return _.filePath;
	const m = await a?.match(d);
	if (m instanceof pi) return m.filePath;
	if (m instanceof Response) return new Uint8Array(await m.arrayBuffer());
	if ("string" == typeof m) return m;
	throw new Error("Unable to get model file path or buffer.");
}
var Vi = /* @__PURE__ */ new Map();
async function qi(e, t, n = !0, s = {}, r = !1) {
	if (!ws.allowLocalModels) {
		if (s.local_files_only) throw Error("Invalid configuration detected: local models are disabled (`env.allowLocalModels=false`) but you have requested to only use local models (`local_files_only=true`).");
		if (!ws.allowRemoteModels) throw Error("Invalid configuration detected: both local and remote models are disabled. Fix by setting `env.allowLocalModels` or `env.allowRemoteModels` to `true`.");
	}
	const a = Ei(e, s, t, n, r), { progress_callback: o } = s, i = o instanceof vs ? o.loads : Vi;
	let l = i.get(a);
	return l || (xs(o, {
		status: "initiate",
		name: e,
		file: t
	}), l = Li(s.cache_dir).then((a) => Ui(e, t, n, s, r, a)), i === Vi && (l = l.finally(() => Vi.delete(a))), i.set(a, l)), await l;
}
async function ji(e, t, n = !0, s = {}) {
	const r = await qi(e, t, n, s, !1);
	return null === r ? null : new TextDecoder("utf-8").decode(r);
}
async function Wi(e, t, n = !0, s = {}) {
	const r = await ji(e, t, n, s);
	return null === r ? {} : JSON.parse(r);
}
function Hi(e) {
	const t = Zi(e)[0], n = e.map((e) => Math.exp(e - t)), s = n.reduce((e, t) => e + t, 0);
	return n.map((e) => e / s);
}
function Qi(e) {
	const t = Zi(e)[0];
	let n = 0;
	for (let r = 0; r < e.length; ++r) n += Math.exp(e[r] - t);
	const s = Math.log(n);
	return e.map((e) => e - t - s);
}
function Xi(e, t) {
	let n = 0;
	for (let s = 0; s < e.length; ++s) n += e[s] * t[s];
	return n;
}
function Ji(e, t) {
	return Xi(e, t) / (Yi(e) * Yi(t));
}
function Yi(e) {
	return Math.sqrt(e.reduce((e, t) => e + t * t, 0));
}
function Ki(e) {
	if (0 === e.length) throw Error("Array must not be empty");
	let t = e[0], n = 0;
	for (let s = 1; s < e.length; ++s) e[s] < t && (t = e[s], n = s);
	return [t, n];
}
function Zi(e) {
	if (0 === e.length) throw Error("Array must not be empty");
	let t = e[0], n = 0;
	for (let s = 1; s < e.length; ++s) e[s] > t && (t = e[s], n = s);
	return [t, n];
}
function el(e) {
	return e > 0 && !(e & e - 1);
}
var tl = class {
	constructor(e) {
		if (this.size = 0 | e, this.size <= 1 || !el(this.size)) throw new Error("FFT size must be a power of two larger than 1");
		this._csize = e << 1, this.table = new Float64Array(2 * this.size);
		for (let n = 0; n < this.table.length; n += 2) {
			const e = Math.PI * n / this.size;
			this.table[n] = Math.cos(e), this.table[n + 1] = -Math.sin(e);
		}
		let t = 0;
		for (let n = 1; this.size > n; n <<= 1) ++t;
		this._width = t % 2 == 0 ? t - 1 : t, this._bitrev = new Int32Array(1 << this._width);
		for (let n = 0; n < this._bitrev.length; ++n) {
			this._bitrev[n] = 0;
			for (let e = 0; e < this._width; e += 2) {
				const t = this._width - e - 2;
				this._bitrev[n] |= (n >>> e & 3) << t;
			}
		}
	}
	createComplexArray() {
		return new Float64Array(this._csize);
	}
	fromComplexArray(e, t) {
		const n = t || new Array(e.length >>> 1);
		for (let s = 0; s < e.length; s += 2) n[s >>> 1] = e[s];
		return n;
	}
	toComplexArray(e, t) {
		const n = t || this.createComplexArray();
		for (let s = 0; s < n.length; s += 2) n[s] = e[s >>> 1], n[s + 1] = 0;
		return n;
	}
	transform(e, t) {
		if (e === t) throw new Error("Input and output buffers must be different");
		this._transform4(e, t, 1);
	}
	realTransform(e, t) {
		if (e === t) throw new Error("Input and output buffers must be different");
		this._realTransform4(e, t, 1);
	}
	inverseTransform(e, t) {
		if (e === t) throw new Error("Input and output buffers must be different");
		this._transform4(e, t, -1);
		for (let n = 0; n < e.length; ++n) e[n] /= this.size;
	}
	_transform4(e, t, n) {
		const s = this._csize;
		let r, a, o = 1 << this._width, i = s / o << 1;
		const l = this._bitrev;
		if (4 === i) for (r = 0, a = 0; r < s; r += i, ++a) {
			const n = l[a];
			this._singleTransform2(t, e, r, n, o);
		}
		else for (r = 0, a = 0; r < s; r += i, ++a) {
			const s = l[a];
			this._singleTransform4(t, e, r, s, o, n);
		}
		const c = this.table;
		for (o >>= 2; o >= 2; o >>= 2) {
			i = s / o << 1;
			const t = i >>> 2;
			for (r = 0; r < s; r += i) {
				const s = r + t - 1;
				for (let a = r, i = 0; a < s; a += 2, i += o) {
					const s = a, r = s + t, o = r + t, l = o + t, u = e[s], d = e[s + 1], _ = e[r], h = e[r + 1], p = e[o], f = e[o + 1], m = e[l], g = e[l + 1], w = c[i], y = n * c[i + 1], b = _ * w - h * y, x = _ * y + h * w, v = c[2 * i], M = n * c[2 * i + 1], k = p * v - f * M, E = p * M + f * v, A = c[3 * i], C = n * c[3 * i + 1], T = m * A - g * C, S = m * C + g * A, F = u + k, P = d + E, I = u - k, O = d - E, L = b + T, z = x + S, N = n * (b - T), $ = n * (x - S);
					e[s] = F + L, e[s + 1] = P + z, e[r] = I + $, e[r + 1] = O - N, e[o] = F - L, e[o + 1] = P - z, e[l] = I - $, e[l + 1] = O + N;
				}
			}
		}
	}
	_singleTransform2(e, t, n, s, r) {
		const a = e[s], o = e[s + 1], i = e[s + r], l = e[s + r + 1];
		t[n] = a + i, t[n + 1] = o + l, t[n + 2] = a - i, t[n + 3] = o - l;
	}
	_singleTransform4(e, t, n, s, r, a) {
		const o = 2 * r, i = 3 * r, l = e[s], c = e[s + 1], u = e[s + r], d = e[s + r + 1], _ = e[s + o], h = e[s + o + 1], p = e[s + i], f = e[s + i + 1], m = l + _, g = c + h, w = l - _, y = c - h, b = u + p, x = d + f, v = a * (u - p), M = a * (d - f);
		t[n] = m + b, t[n + 1] = g + x, t[n + 2] = w + M, t[n + 3] = y - v, t[n + 4] = m - b, t[n + 5] = g - x, t[n + 6] = w - M, t[n + 7] = y + v;
	}
	_realTransform4(e, t, n) {
		const s = this._csize;
		let r, a, o = 1 << this._width, i = s / o << 1;
		const l = this._bitrev;
		if (4 === i) for (r = 0, a = 0; r < s; r += i, ++a) {
			const n = l[a];
			this._singleRealTransform2(t, e, r, n >>> 1, o >>> 1);
		}
		else for (r = 0, a = 0; r < s; r += i, ++a) {
			const s = l[a];
			this._singleRealTransform4(t, e, r, s >>> 1, o >>> 1, n);
		}
		const c = this.table;
		for (o >>= 2; o >= 2; o >>= 2) {
			i = s / o << 1;
			const t = i >>> 1, a = t >>> 1, l = a >>> 1;
			for (r = 0; r < s; r += i) for (let s = 0, i = 0; s <= l; s += 2, i += o) {
				const o = r + s, u = o + a, d = u + a, _ = d + a, h = e[o], p = e[o + 1], f = e[u], m = e[u + 1], g = e[d], w = e[d + 1], y = e[_], b = e[_ + 1], x = h, v = p, M = c[i], k = n * c[i + 1], E = f * M - m * k, A = f * k + m * M, C = c[2 * i], T = n * c[2 * i + 1], S = g * C - w * T, F = g * T + w * C, P = c[3 * i], I = n * c[3 * i + 1], O = y * P - b * I, L = y * I + b * P, z = x + S, N = v + F, $ = x - S, B = v - F, D = E + O, R = A + L, G = n * (E - O), U = n * (A - L);
				if (e[o] = z + D, e[o + 1] = N + R, e[u] = $ + U, e[u + 1] = B - G, 0 === s) {
					e[d] = z - D, e[d + 1] = N - R;
					continue;
				}
				if (s === l) continue;
				const V = r + a - s, q = r + t - s;
				e[V] = $ - n * U, e[V + 1] = -B - n * G, e[q] = z - n * D, e[q + 1] = n * R - N;
			}
		}
		const u = s >>> 1;
		for (let d = 2; d < u; d += 2) e[s - d] = e[d], e[s - d + 1] = -e[d + 1];
	}
	_singleRealTransform2(e, t, n, s, r) {
		const a = e[s], o = e[s + r];
		t[n] = a + o, t[n + 1] = 0, t[n + 2] = a - o, t[n + 3] = 0;
	}
	_singleRealTransform4(e, t, n, s, r, a) {
		const o = 2 * r, i = 3 * r, l = e[s], c = e[s + r], u = e[s + o], d = e[s + i], _ = l + u, h = l - u, p = c + d, f = a * (c - d);
		t[n] = _ + p, t[n + 1] = 0, t[n + 2] = h, t[n + 3] = -f, t[n + 4] = _ - p, t[n + 5] = 0, t[n + 6] = h, t[n + 7] = f;
	}
}, nl = class {
	constructor(e) {
		const t = 2 * (e - 1), n = 2 * (2 * e - 1), s = 2 ** Math.ceil(Math.log2(n));
		this.bufferSize = s, this._a = t;
		const r = new Float64Array(n), a = new Float64Array(s);
		this._chirpBuffer = new Float64Array(s), this._buffer1 = new Float64Array(s), this._buffer2 = new Float64Array(s), this._outBuffer1 = new Float64Array(s), this._outBuffer2 = new Float64Array(s);
		const o = -2 * Math.PI / e, i = Math.cos(o), l = Math.sin(o);
		for (let c = 0; c < n >> 1; ++c) {
			const t = (c + 1 - e) ** 2 / 2, n = Math.sqrt(i ** 2 + l ** 2) ** t, s = t * Math.atan2(l, i), o = 2 * c;
			r[o] = n * Math.cos(s), r[o + 1] = n * Math.sin(s), a[o] = r[o], a[o + 1] = -r[o + 1];
		}
		this._slicedChirpBuffer = r.subarray(t, n), this._f = new tl(s >> 1), this._f.transform(this._chirpBuffer, a);
	}
	_transform(e, t, n) {
		const s = this._buffer1, r = this._buffer2, a = this._outBuffer1, o = this._outBuffer2, i = this._chirpBuffer, l = this._slicedChirpBuffer, c = this._a;
		if (n) for (let u = 0; u < l.length; u += 2) {
			const e = u + 1, n = t[u >> 1];
			s[u] = n * l[u], s[e] = n * l[e];
		}
		else for (let u = 0; u < l.length; u += 2) {
			const e = u + 1;
			s[u] = t[u] * l[u] - t[e] * l[e], s[e] = t[u] * l[e] + t[e] * l[u];
		}
		this._f.transform(a, s);
		for (let u = 0; u < i.length; u += 2) {
			const e = u + 1;
			r[u] = a[u] * i[u] - a[e] * i[e], r[e] = a[u] * i[e] + a[e] * i[u];
		}
		this._f.inverseTransform(o, r);
		for (let u = 0; u < o.length; u += 2) {
			const t = o[u + c], n = o[u + c + 1], s = l[u], r = l[u + 1];
			e[u] = t * s - n * r, e[u + 1] = t * r + n * s;
		}
	}
	transform(e, t) {
		this._transform(e, t, !1);
	}
	realTransform(e, t) {
		this._transform(e, t, !0);
	}
}, sl = class {
	constructor(e) {
		this.fft_length = e, this.isPowerOfTwo = el(e), this.isPowerOfTwo ? (this.fft = new tl(e), this.outputBufferSize = 2 * e) : (this.fft = new nl(e), this.outputBufferSize = this.fft.bufferSize);
	}
	realTransform(e, t) {
		this.fft.realTransform(e, t);
	}
	transform(e, t) {
		this.fft.transform(e, t);
	}
};
function rl(e, t) {
	if (t % 2 == 0 || t <= 0) throw new Error("Window size must be a positive odd number");
	const n = new e.constructor(e.length), s = new e.constructor(t), r = Math.floor(t / 2);
	for (let a = 0; a < e.length; ++a) {
		let t = 0;
		for (let n = -r; n <= r; ++n) {
			let r = a + n;
			r < 0 ? r = Math.abs(r) : r >= e.length && (r = 2 * (e.length - 1) - r), s[t++] = e[r];
		}
		s.sort(), n[a] = s[r];
	}
	return n;
}
function al(e, t) {
	const n = Math.pow(10, t);
	return Math.round(e * n) / n;
}
function ol(e) {
	const t = e.length, n = e[0].length, s = [t + 1, n + 1], r = Array.from({ length: s[0] }, () => Array(s[1]).fill(1 / 0));
	r[0][0] = 0;
	const a = Array.from({ length: s[0] }, () => Array(s[1]).fill(-1));
	for (let u = 1; u < s[1]; ++u) for (let t = 1; t < s[0]; ++t) {
		const n = r[t - 1][u - 1], s = r[t - 1][u], o = r[t][u - 1];
		let i, l;
		n < s && n < o ? (i = n, l = 0) : s < n && s < o ? (i = s, l = 1) : (i = o, l = 2), r[t][u] = e[t - 1][u - 1] + i, a[t][u] = l;
	}
	for (let u = 0; u < s[1]; ++u) a[0][u] = 2;
	for (let u = 0; u < s[0]; ++u) a[u][0] = 1;
	let o = t, i = n, l = [], c = [];
	for (; o > 0 || i > 0;) switch (l.push(o - 1), c.push(i - 1), a[o][i]) {
		case 0:
			--o, --i;
			break;
		case 1:
			--o;
			break;
		case 2:
			--i;
			break;
		default: throw new Error(`Internal error in dynamic time warping. Unexpected trace[${o}, ${i}]. Please file a bug report.`);
	}
	return l.reverse(), c.reverse(), [l, c];
}
var il = function() {
	let e = null;
	return function(t) {
		if (!e) {
			e = /* @__PURE__ */ new Float32Array(65536);
			const t = /* @__PURE__ */ new ArrayBuffer(4), n = new Uint32Array(t), s = new Float32Array(t);
			for (let r = 0; r < e.length; ++r) {
				let t = 0;
				const a = (32768 & r) << 16, o = (31744 & r) >> 10;
				let i = 1023 & r;
				if (31 === o) t = 2139095040 | a | i << 13;
				else if (0 === o) if (0 === i) t = a;
				else {
					let e = 113;
					for (; !(1024 & i);) i <<= 1, --e;
					i &= -1025, t = a | e << 23 | i << 13;
				}
				else t = a | o + 112 << 23 | i << 13;
				n[0] = t, e[r] = s[0];
			}
		}
		const n = t.length, s = e, r = new Float32Array(n);
		for (let e = 0; e < n; ++e) r[e] = s[t[e]];
		return r;
	};
}();
async function ll(e) {
	const t = e.split("/").pop();
	let n;
	try {
		if (n = await Li(), n) {
			const t = await n.match(e);
			if (t) return t;
		}
	} catch (r) {
		Ps.warn(`Failed to load ${t} from cache:`, r);
	}
	const s = await ws.fetch(e);
	if (!s.ok) throw new Error(`Failed to fetch ${t}: ${s.status} ${s.statusText}`);
	if (n) try {
		await n.put(e, s.clone());
	} catch (a) {
		Ps.warn(`Failed to cache ${t}:`, a);
	}
	return s;
}
var cl = Object.freeze({
	auto: null,
	gpu: null,
	cpu: "cpu",
	wasm: "wasm",
	webgpu: "webgpu",
	cuda: "cuda",
	dml: "dml",
	coreml: "coreml",
	webnn: {
		name: "webnn",
		deviceType: "cpu"
	},
	"webnn-npu": {
		name: "webnn",
		deviceType: "npu"
	},
	"webnn-gpu": {
		name: "webnn",
		deviceType: "gpu"
	},
	"webnn-cpu": {
		name: "webnn",
		deviceType: "cpu"
	}
});
function ul(e) {
	return e <= ms.DEBUG ? 0 : e <= ms.INFO ? 2 : e <= ms.WARNING || e <= ms.ERROR ? 3 : 4;
}
var dl, _l, hl = {
	0: "verbose",
	1: "info",
	2: "warning",
	3: "error",
	4: "fatal"
}, pl = [], fl = Symbol.for("onnxruntime");
if (fl in globalThis) _l = globalThis[fl];
else if (cs.IS_NODE_ENV) {
	switch (_l = {}, process.platform) {
		case "win32":
			pl.push("dml");
			break;
		case "linux":
			"x64" === process.arch && pl.push("cuda");
			break;
		case "darwin": pl.push("coreml");
	}
	pl.push("webgpu"), pl.push("cpu"), dl = ["cpu"];
} else _l = $, cs.IS_WEBNN_AVAILABLE && pl.push("webnn-npu", "webnn-gpu", "webnn-cpu", "webnn"), cs.IS_WEBGPU_AVAILABLE && pl.push("webgpu"), pl.push("wasm"), dl = ["wasm"];
var ml = _l.InferenceSession, gl = Promise.resolve(), wl = null;
async function yl(e, t, n) {
	await async function() {
		if (wl) return wl;
		if (!(ws.useWasmCache && "object" == typeof Ml?.wasm?.wasmPaths && Ml?.wasm?.wasmPaths?.wasm && Ml?.wasm?.wasmPaths?.mjs)) {
			if (cs.IS_DENO_WEB_RUNTIME) throw new Error("env.useWasmCache=false is not supported in Deno's web runtime. Remove the useWasmCache override.");
			return wl = Promise.resolve();
		}
		return wl = (async () => {
			const e = Ml.wasm.wasmPaths;
			let t = !1;
			await Promise.all([e.wasm && !Si(e.wasm) ? (async () => {
				try {
					const n = await async function(e) {
						const t = await ll(e);
						if (!t || "string" == typeof t) return null;
						try {
							return await t.arrayBuffer();
						} catch (n) {
							return Ps.warn("Failed to read WASM binary:", n), null;
						}
					}(Fi(e.wasm));
					n && (Ml.wasm.wasmBinary = n, t = !0);
				} catch (n) {
					Ps.warn("Failed to pre-load WASM binary:", n);
				}
			})() : Promise.resolve(), e.mjs && !Si(e.mjs) ? (async () => {
				try {
					const t = await async function(e) {
						if (cs.IS_SERVICE_WORKER_ENV || cs.IS_CHROME_AVAILABLE) return e;
						const t = await ll(e);
						if (!t || "string" == typeof t) return null;
						try {
							let e = await t.text();
							e = e.replaceAll("globalThis.process?.versions?.node", "false");
							const n = new Blob([e], { type: "text/javascript" });
							return URL.createObjectURL(n);
						} catch (n) {
							return Ps.warn("Failed to read WASM factory:", n), null;
						}
					}(Fi(e.mjs));
					t && (Ml.wasm.wasmPaths.mjs = t);
				} catch (t) {
					Ps.warn("Failed to pre-load WASM factory:", t);
				}
			})() : Promise.resolve()]), t || (Ml.wasm.wasmPaths.mjs = e.mjs);
		})();
	}();
	const s = ul(ws.logLevel ?? ms.WARNING), r = () => ml.create(e, {
		logSeverityLevel: s,
		...t
	}), a = await (cs.IS_WEB_ENV ? gl = gl.then(r) : r());
	return a.config = n, a;
}
var bl = Promise.resolve();
async function xl(e, t) {
	const n = () => e.run(t);
	return cs.IS_WEB_ENV ? bl = bl.then(n) : n();
}
function vl(e) {
	return e instanceof _l.Tensor;
}
var Ml = _l?.env;
function kl() {
	return Ml?.wasm?.proxy;
}
if (Ml) {
	let e = function(e) {
		Ml.logLevel = hl[ul(e)];
	};
	if (Ml.wasm) {
		if (!("undefined" != typeof ServiceWorkerGlobalScope && self instanceof ServiceWorkerGlobalScope) && Ml.versions?.web && !Ml.wasm.wasmPaths) {
			const e = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${Ml.versions.web}/dist/`;
			let t = ".asyncify";
			cs.IS_SAFARI_BELOW_26 && !cs.IS_WEBGPU_AVAILABLE && (t = ""), Ml.wasm.wasmPaths = {
				mjs: `${e}ort-wasm-simd-threaded${t}.mjs`,
				wasm: `${e}ort-wasm-simd-threaded${t}.wasm`
			};
		}
		Ml.wasm.proxy = !1;
	}
	Ml.webgpu && (Ml.webgpu.powerPreference = "high-performance"), e(ws.logLevel ?? ms.WARNING), ws.backends.onnx = {
		...Ml,
		setLogLevel: e,
		getSupportedDevices: function() {
			return [...pl];
		}
	};
}
var El = async (e, t, n) => {
	const s = await yl(new Uint8Array(e), t);
	return async (e) => {
		const t = kl(), r = Object.fromEntries(Object.entries(e).map(([e, n]) => [e, (t ? n.clone() : n).ort_tensor])), a = await xl(s, r);
		return Array.isArray(n) ? n.map((e) => new $l(a[e])) : new $l(a[n]);
	};
}, Al = class {
	static session_options = {};
	static get nearest_interpolate_4d() {
		return this._nearest_interpolate_4d || (this._nearest_interpolate_4d = El([
			8,
			10,
			18,
			0,
			58,
			129,
			1,
			10,
			41,
			10,
			1,
			120,
			10,
			0,
			10,
			0,
			10,
			1,
			115,
			18,
			1,
			121,
			34,
			6,
			82,
			101,
			115,
			105,
			122,
			101,
			42,
			18,
			10,
			4,
			109,
			111,
			100,
			101,
			34,
			7,
			110,
			101,
			97,
			114,
			101,
			115,
			116,
			160,
			1,
			3,
			18,
			1,
			114,
			90,
			31,
			10,
			1,
			120,
			18,
			26,
			10,
			24,
			8,
			1,
			18,
			20,
			10,
			3,
			18,
			1,
			98,
			10,
			3,
			18,
			1,
			99,
			10,
			3,
			18,
			1,
			104,
			10,
			3,
			18,
			1,
			119,
			90,
			15,
			10,
			1,
			115,
			18,
			10,
			10,
			8,
			8,
			7,
			18,
			4,
			10,
			2,
			8,
			4,
			98,
			31,
			10,
			1,
			121,
			18,
			26,
			10,
			24,
			8,
			1,
			18,
			20,
			10,
			3,
			18,
			1,
			98,
			10,
			3,
			18,
			1,
			99,
			10,
			3,
			18,
			1,
			104,
			10,
			3,
			18,
			1,
			119,
			66,
			2,
			16,
			21
		], this.session_options, "y")), this._nearest_interpolate_4d;
	}
	static get bilinear_interpolate_4d() {
		return this._bilinear_interpolate_4d || (this._bilinear_interpolate_4d = El([
			8,
			9,
			18,
			0,
			58,
			128,
			1,
			10,
			40,
			10,
			1,
			120,
			10,
			0,
			10,
			0,
			10,
			1,
			115,
			18,
			1,
			121,
			34,
			6,
			82,
			101,
			115,
			105,
			122,
			101,
			42,
			17,
			10,
			4,
			109,
			111,
			100,
			101,
			34,
			6,
			108,
			105,
			110,
			101,
			97,
			114,
			160,
			1,
			3,
			18,
			1,
			114,
			90,
			31,
			10,
			1,
			120,
			18,
			26,
			10,
			24,
			8,
			1,
			18,
			20,
			10,
			3,
			18,
			1,
			98,
			10,
			3,
			18,
			1,
			99,
			10,
			3,
			18,
			1,
			104,
			10,
			3,
			18,
			1,
			119,
			90,
			15,
			10,
			1,
			115,
			18,
			10,
			10,
			8,
			8,
			7,
			18,
			4,
			10,
			2,
			8,
			4,
			98,
			31,
			10,
			1,
			121,
			18,
			26,
			10,
			24,
			8,
			1,
			18,
			20,
			10,
			3,
			18,
			1,
			98,
			10,
			3,
			18,
			1,
			99,
			10,
			3,
			18,
			1,
			104,
			10,
			3,
			18,
			1,
			119,
			66,
			2,
			16,
			20
		], this.session_options, "y")), this._bilinear_interpolate_4d;
	}
	static get bicubic_interpolate_4d() {
		return this._bicubic_interpolate_4d || (this._bicubic_interpolate_4d = El([
			8,
			9,
			18,
			0,
			58,
			127,
			10,
			39,
			10,
			1,
			120,
			10,
			0,
			10,
			0,
			10,
			1,
			115,
			18,
			1,
			121,
			34,
			6,
			82,
			101,
			115,
			105,
			122,
			101,
			42,
			16,
			10,
			4,
			109,
			111,
			100,
			101,
			34,
			5,
			99,
			117,
			98,
			105,
			99,
			160,
			1,
			3,
			18,
			1,
			114,
			90,
			31,
			10,
			1,
			120,
			18,
			26,
			10,
			24,
			8,
			1,
			18,
			20,
			10,
			3,
			18,
			1,
			98,
			10,
			3,
			18,
			1,
			99,
			10,
			3,
			18,
			1,
			104,
			10,
			3,
			18,
			1,
			119,
			90,
			15,
			10,
			1,
			115,
			18,
			10,
			10,
			8,
			8,
			7,
			18,
			4,
			10,
			2,
			8,
			4,
			98,
			31,
			10,
			1,
			121,
			18,
			26,
			10,
			24,
			8,
			1,
			18,
			20,
			10,
			3,
			18,
			1,
			98,
			10,
			3,
			18,
			1,
			99,
			10,
			3,
			18,
			1,
			104,
			10,
			3,
			18,
			1,
			119,
			66,
			2,
			16,
			20
		], this.session_options, "y")), this._bicubic_interpolate_4d;
	}
	static get matmul() {
		return this._matmul || (this._matmul = El([
			8,
			9,
			18,
			0,
			58,
			55,
			10,
			17,
			10,
			1,
			97,
			10,
			1,
			98,
			18,
			1,
			99,
			34,
			6,
			77,
			97,
			116,
			77,
			117,
			108,
			18,
			1,
			114,
			90,
			9,
			10,
			1,
			97,
			18,
			4,
			10,
			2,
			8,
			1,
			90,
			9,
			10,
			1,
			98,
			18,
			4,
			10,
			2,
			8,
			1,
			98,
			9,
			10,
			1,
			99,
			18,
			4,
			10,
			2,
			8,
			1,
			66,
			2,
			16,
			20
		], this.session_options, "c")), this._matmul;
	}
	static get stft() {
		return this._stft || (this._stft = El([
			8,
			7,
			18,
			0,
			58,
			148,
			1,
			10,
			38,
			10,
			1,
			115,
			10,
			1,
			106,
			10,
			1,
			119,
			10,
			1,
			108,
			18,
			1,
			111,
			34,
			4,
			83,
			84,
			70,
			84,
			42,
			15,
			10,
			8,
			111,
			110,
			101,
			115,
			105,
			100,
			101,
			100,
			24,
			1,
			160,
			1,
			2,
			18,
			1,
			115,
			90,
			26,
			10,
			1,
			115,
			18,
			21,
			10,
			19,
			8,
			1,
			18,
			15,
			10,
			3,
			18,
			1,
			98,
			10,
			3,
			18,
			1,
			115,
			10,
			3,
			18,
			1,
			99,
			90,
			11,
			10,
			1,
			106,
			18,
			6,
			10,
			4,
			8,
			7,
			18,
			0,
			90,
			16,
			10,
			1,
			119,
			18,
			11,
			10,
			9,
			8,
			1,
			18,
			5,
			10,
			3,
			18,
			1,
			119,
			90,
			11,
			10,
			1,
			108,
			18,
			6,
			10,
			4,
			8,
			7,
			18,
			0,
			98,
			31,
			10,
			1,
			111,
			18,
			26,
			10,
			24,
			8,
			1,
			18,
			20,
			10,
			3,
			18,
			1,
			98,
			10,
			3,
			18,
			1,
			102,
			10,
			3,
			18,
			1,
			100,
			10,
			3,
			18,
			1,
			99,
			66,
			2,
			16,
			17
		], this.session_options, "o")), this._stft;
	}
	static get rfft() {
		return this._rfft || (this._rfft = El([
			8,
			9,
			58,
			93,
			10,
			33,
			10,
			1,
			120,
			10,
			0,
			10,
			1,
			97,
			18,
			1,
			121,
			34,
			3,
			68,
			70,
			84,
			42,
			15,
			10,
			8,
			111,
			110,
			101,
			115,
			105,
			100,
			101,
			100,
			24,
			1,
			160,
			1,
			2,
			18,
			1,
			100,
			90,
			19,
			10,
			1,
			120,
			18,
			14,
			10,
			12,
			8,
			1,
			18,
			8,
			10,
			0,
			10,
			0,
			10,
			2,
			8,
			1,
			90,
			11,
			10,
			1,
			97,
			18,
			6,
			10,
			4,
			8,
			7,
			18,
			0,
			98,
			19,
			10,
			1,
			121,
			18,
			14,
			10,
			12,
			8,
			1,
			18,
			8,
			10,
			0,
			10,
			0,
			10,
			2,
			8,
			2,
			66,
			2,
			16,
			20
		], this.session_options, "y")), this._rfft;
	}
	static get top_k() {
		return this._top_k || (this._top_k = El([
			8,
			10,
			18,
			0,
			58,
			73,
			10,
			18,
			10,
			1,
			120,
			10,
			1,
			107,
			18,
			1,
			118,
			18,
			1,
			105,
			34,
			4,
			84,
			111,
			112,
			75,
			18,
			1,
			116,
			90,
			9,
			10,
			1,
			120,
			18,
			4,
			10,
			2,
			8,
			1,
			90,
			15,
			10,
			1,
			107,
			18,
			10,
			10,
			8,
			8,
			7,
			18,
			4,
			10,
			2,
			8,
			1,
			98,
			9,
			10,
			1,
			118,
			18,
			4,
			10,
			2,
			8,
			1,
			98,
			9,
			10,
			1,
			105,
			18,
			4,
			10,
			2,
			8,
			7,
			66,
			2,
			16,
			21
		], this.session_options, ["v", "i"])), this._top_k;
	}
	static get slice() {
		return this._slice || (this._slice = El([
			8,
			7,
			18,
			0,
			58,
			96,
			10,
			25,
			10,
			1,
			120,
			10,
			1,
			115,
			10,
			1,
			101,
			10,
			1,
			97,
			10,
			1,
			116,
			18,
			1,
			121,
			34,
			5,
			83,
			108,
			105,
			99,
			101,
			18,
			1,
			114,
			90,
			9,
			10,
			1,
			120,
			18,
			4,
			10,
			2,
			8,
			1,
			90,
			9,
			10,
			1,
			115,
			18,
			4,
			10,
			2,
			8,
			7,
			90,
			9,
			10,
			1,
			101,
			18,
			4,
			10,
			2,
			8,
			7,
			90,
			9,
			10,
			1,
			97,
			18,
			4,
			10,
			2,
			8,
			7,
			90,
			9,
			10,
			1,
			116,
			18,
			4,
			10,
			2,
			8,
			7,
			98,
			9,
			10,
			1,
			121,
			18,
			4,
			10,
			2,
			8,
			1,
			66,
			2,
			16,
			13
		], this.session_options, "y")), this._slice;
	}
}, Cl = Object.freeze({
	auto: "auto",
	gpu: "gpu",
	cpu: "cpu",
	wasm: "wasm",
	webgpu: "webgpu",
	cuda: "cuda",
	dml: "dml",
	coreml: "coreml",
	webnn: "webnn",
	"webnn-npu": "webnn-npu",
	"webnn-gpu": "webnn-gpu",
	"webnn-cpu": "webnn-cpu"
}), Tl = cs.IS_NODE_ENV ? "cpu" : "wasm";
function Sl(e, t, { warn: n } = {}) {
	return e ? "string" == typeof e ? e : e.hasOwnProperty(t) ? e[t] : (n && n(`device not specified for "${t}". Using the default device (${Tl}).`), Tl) : Tl;
}
var Fl = function() {
	let e;
	return async function() {
		if (void 0 === e) if (cs.IS_WEBGPU_AVAILABLE) try {
			e = (await navigator.gpu.requestAdapter()).features.has("shader-f16");
		} catch (t) {
			e = !1;
		}
		else e = !1;
		return e;
	};
}(), Pl = Object.freeze({
	auto: "auto",
	fp32: "fp32",
	fp16: "fp16",
	q8: "q8",
	int8: "int8",
	uint8: "uint8",
	q4: "q4",
	bnb4: "bnb4",
	q4f16: "q4f16",
	q2: "q2",
	q2f16: "q2f16",
	q1: "q1",
	q1f16: "q1f16"
}), Il = Pl.fp32, Ol = Object.freeze({ [Cl.wasm]: Pl.q8 }), Ll = Object.freeze({
	[Pl.fp32]: "",
	[Pl.fp16]: "_fp16",
	[Pl.int8]: "_int8",
	[Pl.uint8]: "_uint8",
	[Pl.q8]: "_quantized",
	[Pl.q4]: "_q4",
	[Pl.q2]: "_q2",
	[Pl.q1]: "_q1",
	[Pl.q4f16]: "_q4f16",
	[Pl.q2f16]: "_q2f16",
	[Pl.q1f16]: "_q1f16",
	[Pl.bnb4]: "_bnb4"
});
function zl(e, t, n, { configDtype: s = null, warn: r } = {}) {
	let a, o, i = !1;
	if (e && "string" != typeof e ? e.hasOwnProperty(t) ? a = e[t] : (a = null, i = !0) : a = e, a === Pl.auto) {
		if (s) {
			const e = "string" == typeof s ? s : s?.[t];
			if (e && e !== Pl.auto && Pl.hasOwnProperty(e)) return e;
		}
		o = Ol[n] ?? Il;
	} else o = a && Pl.hasOwnProperty(a) ? a : Ol[n] ?? Il;
	return i && r && r(`dtype not specified for "${t}". Using the default dtype (${o}) for this device (${n}).`), o;
}
var Nl = Object.freeze({
	float32: Float32Array,
	float16: "undefined" != typeof Float16Array ? Float16Array : Uint16Array,
	float64: Float64Array,
	string: Array,
	int8: Int8Array,
	uint8: Uint8Array,
	int16: Int16Array,
	uint16: Uint16Array,
	int32: Int32Array,
	uint32: Uint32Array,
	int64: BigInt64Array,
	uint64: BigUint64Array,
	bool: Uint8Array,
	uint4: Uint8Array,
	int4: Int8Array
}), $l = class e {
	get dims() {
		return this.ort_tensor.dims;
	}
	set dims(e) {
		this.ort_tensor.dims = e;
	}
	get type() {
		return this.ort_tensor.type;
	}
	get data() {
		return this.ort_tensor.data;
	}
	get size() {
		return this.ort_tensor.size;
	}
	get location() {
		return this.ort_tensor.location;
	}
	ort_tensor;
	constructor(...e) {
		return vl(e[0]) ? this.ort_tensor = e[0] : this.ort_tensor = new Gn(e[0], e[1], e[2]), new Proxy(this, {
			get: (e, t) => {
				if ("string" == typeof t) {
					let n = Number(t);
					if (Number.isInteger(n)) return e._getitem(n);
				}
				return e[t];
			},
			set: (e, t, n) => e[t] = n
		});
	}
	dispose() {
		this.ort_tensor.dispose();
	}
	*[Symbol.iterator]() {
		const [e, ...t] = this.dims;
		if (t.length > 0) {
			const n = t.reduce((e, t) => e * t);
			for (let s = 0; s < e; ++s) yield this._subarray(s, n, t);
		} else yield* this.data;
	}
	_getitem(t) {
		const [n, ...s] = this.dims;
		if (t = Jl(t, n), s.length > 0) {
			const e = s.reduce((e, t) => e * t);
			return this._subarray(t, e, s);
		}
		return new e(this.type, [this.data[t]], s);
	}
	_subarray(t, n, s) {
		const r = t * n, a = (t + 1) * n, o = "subarray" in this.data ? this.data.subarray(r, a) : this.data.slice(r, a);
		return new e(this.type, o, s);
	}
	item() {
		const e = this.data;
		if (1 !== e.length) throw new Error(`a Tensor with ${e.length} elements cannot be converted to Scalar`);
		return e[0];
	}
	tolist() {
		return function(e, t) {
			const n = e.length;
			if (n !== (0 === t.length ? 1 : t.reduce((e, t) => e * t))) throw Error(`cannot reshape array of size ${n} into shape (${t})`);
			let s = e;
			for (let r = t.length - 1; r >= 0; r--) s = s.reduce((e, n) => {
				let s = e[e.length - 1];
				return s.length < t[r] ? s.push(n) : e.push([n]), e;
			}, [[]]);
			return s[0];
		}(this.data, this.dims);
	}
	sigmoid() {
		return this.clone().sigmoid_();
	}
	sigmoid_() {
		const e = this.data;
		for (let t = 0; t < e.length; ++t) e[t] = 1 / (1 + Math.exp(-e[t]));
		return this;
	}
	map(e) {
		return this.clone().map_(e);
	}
	map_(e) {
		const t = this.data;
		for (let n = 0; n < t.length; ++n) t[n] = e(t[n], n, t);
		return this;
	}
	mul(e) {
		return this.clone().mul_(e);
	}
	mul_(e) {
		const t = this.data;
		for (let n = 0; n < t.length; ++n) t[n] *= e;
		return this;
	}
	div(e) {
		return this.clone().div_(e);
	}
	div_(e) {
		const t = this.data;
		for (let n = 0; n < t.length; ++n) t[n] /= e;
		return this;
	}
	add(e) {
		return this.clone().add_(e);
	}
	add_(e) {
		const t = this.data;
		for (let n = 0; n < t.length; ++n) t[n] += e;
		return this;
	}
	sub(e) {
		return this.clone().sub_(e);
	}
	sub_(e) {
		const t = this.data;
		for (let n = 0; n < t.length; ++n) t[n] -= e;
		return this;
	}
	remainder(e) {
		return this.clone().remainder_(e);
	}
	remainder_(e) {
		const t = this.data, n = t instanceof BigInt64Array || t instanceof BigUint64Array ? BigInt(e) : Number(e);
		if ((0 === n || 0n === n) && (this.type.includes("int") || "bool" === this.type)) throw new RangeError("Division by zero");
		if (n < 0 && (this.type.startsWith("uint") || "bool" === this.type)) throw new RangeError("Negative divisors are not supported for unsigned or boolean tensors");
		for (let s = 0; s < t.length; ++s) {
			const e = t[s] % n;
			t[s] = e < 0 && n > 0 || e > 0 && n < 0 ? e + n : e;
		}
		return this;
	}
	clone() {
		return new e(this.type, this.data.slice(), this.dims.slice());
	}
	slice(...t) {
		const n = [], s = [];
		for (let e = 0; e < this.dims.length; ++e) {
			let r = t[e];
			if (null == r) s.push([0, this.dims[e]]), n.push(this.dims[e]);
			else if ("number" == typeof r) r = Jl(r, this.dims[e], e), s.push([r, r + 1]);
			else {
				if (!Array.isArray(r) || 2 !== r.length) throw new Error(`Invalid slice: ${r}`);
				{
					let [t, a] = r;
					if (t = null === t ? 0 : Jl(t, this.dims[e], e, !1), a = null === a ? this.dims[e] : Jl(a, this.dims[e], e, !1), t > a) throw new Error(`Invalid slice: ${r}`);
					const o = [Math.max(t, 0), Math.min(a, this.dims[e])];
					s.push(o), n.push(o[1] - o[0]);
				}
			}
		}
		const r = s.map(([e, t]) => t - e), a = r.reduce((e, t) => e * t), o = this.data, i = new o.constructor(a), l = this.stride();
		let c = !0;
		for (let e = 1; e < r.length; ++e) if (0 !== s[e][0] || s[e][1] !== this.dims[e]) {
			c = !1;
			break;
		}
		if (c) {
			const e = s[0][0] * l[0], t = s[0][1] * l[0];
			if (ArrayBuffer.isView(o)) i.set(o.subarray(e, t));
			else {
				if (!Array.isArray(o)) throw new Error("Unsupported data type for slicing");
				{
					const n = o.slice(e, t);
					for (let e = 0; e < n.length; ++e) i[e] = n[e];
				}
			}
		} else for (let e = 0; e < a; ++e) {
			let t = 0;
			for (let n = r.length - 1, a = e; n >= 0; --n) {
				const e = r[n];
				t += (a % e + s[n][0]) * l[n], a = Math.floor(a / e);
			}
			i[e] = o[t];
		}
		return new e(this.type, i, n);
	}
	permute(...e) {
		return Bl(this, e);
	}
	transpose(...e) {
		return this.permute(...e);
	}
	sum(e = null, t = !1) {
		return this.norm(1, e, t);
	}
	norm(t = "fro", n = null, s = !1) {
		if ("fro" === t) t = 2;
		else if ("string" == typeof t) throw Error(`Unsupported norm: ${t}`);
		const r = this.data, a = r instanceof BigInt64Array || r instanceof BigUint64Array;
		if (a && 1 !== t) throw Error(`Expected a floating point tensor as input. Got ${this.type}`);
		let o, i;
		if (a ? (o = (e, t) => e + t, i = 0n) : (o = (e, n) => e + n ** t, i = 0), null === n) {
			let n = r.reduce(o, i);
			return 1 !== t && (n = n ** (1 / t)), new e(this.type, [n], []);
		}
		const [l, c, u] = Zl(o, this, n, s);
		if (1 !== t) for (let e = 0; e < c.length; ++e) c[e] = c[e] ** (1 / t);
		return new e(l, c, u);
	}
	normalize_(e = 2, t = 1) {
		t = Jl(t, this.dims.length);
		const n = this.norm(e, t, !0), s = this.data, r = n.data;
		for (let a = 0; a < s.length; ++a) {
			let e = 0;
			for (let n = this.dims.length - 1, s = a, r = 1; n >= 0; --n) {
				const a = this.dims[n];
				n !== t && (e += s % a * r, r *= this.dims[n]), s = Math.floor(s / a);
			}
			s[a] /= r[e];
		}
		return this;
	}
	normalize(e = 2, t = 1) {
		return this.clone().normalize_(e, t);
	}
	stride() {
		return nc(this.dims);
	}
	squeeze(t = null) {
		return new e(this.type, this.data, Ql(this.dims, t));
	}
	squeeze_(e = null) {
		return this.dims = Ql(this.dims, e), this;
	}
	unsqueeze(t) {
		return new e(this.type, this.data, Xl(this.dims, t));
	}
	unsqueeze_(e) {
		return this.dims = Xl(this.dims, e), this;
	}
	flatten_(e = 0, t = -1) {
		t = (t + this.dims.length) % this.dims.length;
		let n = this.dims.slice(0, e), s = this.dims.slice(e, t + 1), r = this.dims.slice(t + 1);
		return this.dims = [
			...n,
			s.reduce((e, t) => e * t, 1),
			...r
		], this;
	}
	flatten(e = 0, t = -1) {
		return this.clone().flatten_(e, t);
	}
	view(...t) {
		let n = -1;
		for (let e = 0; e < t.length; ++e) if (-1 === t[e]) {
			if (-1 !== n) throw new Error("Only one dimension can be inferred");
			n = e;
		}
		const s = this.data;
		if (-1 !== n) {
			const e = t.reduce((e, t, s) => s !== n ? e * t : e, 1);
			t[n] = s.length / e;
		}
		return new e(this.type, s, t);
	}
	neg_() {
		const e = this.data;
		for (let t = 0; t < e.length; ++t) e[t] = -e[t];
		return this;
	}
	neg() {
		return this.clone().neg_();
	}
	gt(t) {
		const n = new Uint8Array(this.data.length), s = this.data;
		for (let e = 0; e < s.length; ++e) n[e] = s[e] > t ? 1 : 0;
		return new e("bool", n, this.dims);
	}
	lt(t) {
		const n = new Uint8Array(this.data.length), s = this.data;
		for (let e = 0; e < s.length; ++e) n[e] = s[e] < t ? 1 : 0;
		return new e("bool", n, this.dims);
	}
	clamp_(e, t) {
		const n = this.data;
		for (let s = 0; s < n.length; ++s) n[s] = Math.min(Math.max(n[s], e), t);
		return this;
	}
	clamp(e, t) {
		return this.clone().clamp_(e, t);
	}
	round_() {
		const e = this.data;
		for (let t = 0; t < e.length; ++t) e[t] = Math.round(e[t]);
		return this;
	}
	round() {
		return this.clone().round_();
	}
	mean(e = null, t = !1) {
		return tc(this, e, t);
	}
	min(t = null, n = !1) {
		if (null === t) {
			const t = Ki(this.data)[0];
			return new e(this.type, [t], []);
		}
		const [s, r, a] = Zl((e, t) => Math.min(e, t), this, t, n, 1 / 0);
		return new e(s, r, a);
	}
	max(t = null, n = !1) {
		if (null === t) {
			const t = Zi(this.data)[0];
			return new e(this.type, [t], []);
		}
		const [s, r, a] = Zl((e, t) => Math.max(e, t), this, t, n, -1 / 0);
		return new e(s, r, a);
	}
	argmin(t = null, n = !1) {
		if (null !== t) throw new Error("`dim !== null` not yet implemented.");
		const s = Ki(this.data)[1];
		return new e("int64", [BigInt(s)], []);
	}
	argmax(t = null, n = !1) {
		if (null !== t) throw new Error("`dim !== null` not yet implemented.");
		const s = Zi(this.data)[1];
		return new e("int64", [BigInt(s)], []);
	}
	repeat(...t) {
		if (t.length < this.dims.length) throw new Error(`Number of dimensions of repeat dims (${t.length}) cannot be smaller than number of dimensions of tensor (${this.dims.length})`);
		if (t.every((e) => 1 === e)) {
			if (t.length === this.dims.length) return this.clone();
			const n = t.length - this.dims.length, s = Array(n).fill(1).concat(this.dims);
			return new e(this.type, this.data.slice(), s);
		}
		const n = t.length - this.dims.length, s = Array(n).fill(1).concat(this.dims), r = s.map((e, n) => e * t[n]), a = r.reduce((e, t) => e * t, 1), o = this.data, i = new o.constructor(a), l = nc(s), c = nc(r);
		for (let e = 0; e < a; ++e) {
			let t = e, n = 0;
			for (let e = 0; e < r.length; ++e) {
				const r = Math.floor(t / c[e]);
				t %= c[e], n += r % s[e] * l[e];
			}
			i[e] = o[n];
		}
		return new e(this.type, i, r);
	}
	tile(...e) {
		if (e.length < this.dims.length) {
			const t = this.dims.length - e.length;
			e = Array(t).fill(1).concat(e);
		}
		return this.repeat(...e);
	}
	to(t) {
		if (this.type === t) return this;
		if (!Nl.hasOwnProperty(t)) throw new Error(`Unsupported type: ${t}`);
		let n;
		const s = ["int64", "uint64"].includes(this.type), r = ["int64", "uint64"].includes(t);
		if (s && !r) n = Number;
		else if (!s && r) n = [
			"float16",
			"float32",
			"float64"
		].includes(this.type) ? (e) => BigInt(Math.floor(e)) : BigInt;
		else if ("float16" === this.type && "float32" == t && this.data instanceof Uint16Array) return new e(t, il(this.data), this.dims);
		return new e(t, Nl[t].from(this.data, n), this.dims);
	}
};
function Bl(e, t) {
	const [n, s] = function(e, t, n) {
		const s = new Array(n.length), r = new Array(n.length);
		for (let i = n.length - 1, l = 1; i >= 0; --i) r[i] = l, s[i] = t[n[i]], l *= s[i];
		const a = n.map((e, t) => r[n.indexOf(t)]), o = new e.constructor(e.length);
		for (let i = 0; i < e.length; ++i) {
			let n = 0;
			for (let e = t.length - 1, s = i; e >= 0; --e) n += s % t[e] * a[e], s = Math.floor(s / t[e]);
			o[n] = e[i];
		}
		return [o, s];
	}(e.data, e.dims, t);
	return new $l(e.type, n, s);
}
function Dl(e, [t, n], s = "bilinear", r = !1) {
	const a = e.dims.at(-3) ?? 1, o = e.dims.at(-2), i = e.dims.at(-1), l = function(e, [t, n, s], [r, a]) {
		const o = a / s, i = r / n, l = new e.constructor(r * a * t), c = n * s, u = r * a;
		for (let d = 0; d < r; ++d) for (let r = 0; r < a; ++r) {
			const _ = d * a + r, h = (r + .5) / o - .5, p = (d + .5) / i - .5;
			let f = Math.floor(h), m = Math.floor(p);
			const g = Math.min(f + 1, s - 1), w = Math.min(m + 1, n - 1);
			f = Math.max(f, 0), m = Math.max(m, 0);
			const y = h - f, b = p - m, x = (1 - y) * (1 - b), v = y * (1 - b), M = (1 - y) * b, k = y * b, E = m * s, A = w * s, C = E + f, T = E + g, S = A + f, F = A + g;
			for (let n = 0; n < t; ++n) {
				const t = n * c;
				l[n * u + _] = x * e[t + C] + v * e[t + T] + M * e[t + S] + k * e[t + F];
			}
		}
		return l;
	}(e.data, [
		a,
		o,
		i
	], [t, n]);
	return new $l(e.type, l, [
		a,
		t,
		n
	]);
}
async function Rl(e, { size: t = null, mode: n = "bilinear" } = {}) {
	if (4 !== e.dims.length) throw new Error("`interpolate_4d` currently only supports 4D input.");
	if (!t) throw new Error("`interpolate_4d` requires a `size` argument.");
	let s, r;
	if (2 === t.length) s = [...e.dims.slice(0, 2), ...t];
	else if (3 === t.length) s = [e.dims[0], ...t];
	else {
		if (4 !== t.length) throw new Error("`size` must be of length 2, 3, or 4.");
		s = t;
	}
	if ("nearest" === n) r = await Al.nearest_interpolate_4d;
	else if ("bilinear" === n) r = await Al.bilinear_interpolate_4d;
	else {
		if ("bicubic" !== n) throw new Error(`Unsupported mode: ${n}`);
		r = await Al.bicubic_interpolate_4d;
	}
	const a = new $l("int64", new BigInt64Array(s.map(BigInt)), [s.length]);
	return await r({
		x: e,
		s: a
	});
}
async function Gl(e, t) {
	return await (await Al.matmul)({
		a: e,
		b: t
	});
}
async function Ul(e, t) {
	const n = Jl(Number(t.item()), e.dims.length);
	return await (await Al.rfft)({
		x: e.unsqueeze(-1),
		a: new $l("int64", [BigInt(n)], [])
	});
}
async function Vl(e, t) {
	const n = await Al.top_k;
	return t = null == t ? e.dims.at(-1) : Math.min(t, e.dims.at(-1)), await n({
		x: e,
		k: new $l("int64", [BigInt(t)], [1])
	});
}
var ql = (e) => new $l("int64", e, [e.length]);
async function jl(e, t, n, s, r) {
	return await (await Al.slice)({
		x: e,
		s: ql(t),
		e: ql(n),
		a: ql(s),
		t: ql(r ?? new Array(s.length).fill(1))
	});
}
function Wl(e, t) {
	const n = e.data, s = t.data, r = [e.dims[0], e.dims[2]], a = new n.constructor(r[0] * r[1]), [o, i, l] = e.dims;
	let c = 0;
	for (let u = 0; u < o; ++u) {
		const e = u * l * i;
		for (let t = 0; t < l; ++t) {
			let r = 0, o = 0;
			const d = u * i, _ = e + t;
			for (let e = 0; e < i; ++e) {
				const t = Number(s[d + e]);
				o += t, r += n[_ + e * l] * t;
			}
			const h = r / o;
			a[c++] = h;
		}
	}
	return new $l(e.type, a, r);
}
function Hl(e, t, { eps: n = 1e-5 } = {}) {
	if (2 !== e.dims.length) throw new Error("`layer_norm` currently only supports 2D input.");
	const [s, r] = e.dims;
	if (1 !== t.length && t[0] !== r) throw new Error("`normalized_shape` must be a 1D array with shape `[input.dims[1]]`.");
	const [a, o] = ec(e, 1, 0, !0), i = a.data, l = o.data, c = e.data, u = new c.constructor(c.length);
	for (let d = 0; d < s; ++d) {
		const e = d * r;
		for (let t = 0; t < r; ++t) {
			const s = e + t;
			u[s] = (c[s] - l[d]) / (i[d] + n);
		}
	}
	return new $l(e.type, u, e.dims);
}
function Ql(e, t) {
	return e = e.slice(), null === t ? e = e.filter((e) => 1 !== e) : "number" == typeof t ? 1 === e[t] && e.splice(t, 1) : Array.isArray(t) && (e = e.filter((e, n) => 1 !== e || !t.includes(n))), e;
}
function Xl(e, t) {
	return t = Jl(t, e.length + 1), (e = e.slice()).splice(t, 0, 1), e;
}
function Jl(e, t, n = null, s = !0) {
	if (e < -t || e >= t) {
		if (s) throw new Error(`IndexError: index ${e} is out of bounds for dimension${null === n ? "" : " " + n} with size ${t}`);
		return e < -t ? 0 : t;
	}
	return e < 0 && (e = (e % t + t) % t), e;
}
function Yl(e, t = 0) {
	t = Jl(t, e[0].dims.length);
	const n = e[0].dims.slice();
	n[t] = e.reduce((e, n) => e + n.dims[t], 0);
	const s = n.reduce((e, t) => e * t, 1), r = new e[0].data.constructor(s), a = e[0].type;
	if (0 === t) {
		let t = 0;
		for (const n of e) {
			const e = n.data;
			r.set(e, t), t += e.length;
		}
	} else {
		let s = 0;
		for (let a = 0; a < e.length; ++a) {
			const { data: o, dims: i } = e[a];
			for (let e = 0; e < o.length; ++e) {
				let a = 0;
				for (let r = i.length - 1, o = e, l = 1; r >= 0; --r) {
					const e = i[r];
					let c = o % e;
					r === t && (c += s), a += c * l, l *= n[r], o = Math.floor(o / e);
				}
				r[a] = o[e];
			}
			s += i[t];
		}
	}
	return new $l(a, r, n);
}
function Kl(e, t = 0) {
	return Yl(e.map((e) => e.unsqueeze(t)), t);
}
function Zl(e, t, n, s = !1, r = null) {
	const a = t.data, o = t.dims;
	n = Jl(n, o.length);
	const i = o.slice();
	i[n] = 1;
	const l = new a.constructor(a.length / o[n]);
	null !== r && l.fill(r);
	for (let c = 0; c < a.length; ++c) {
		let t = 0;
		for (let e = o.length - 1, s = c, r = 1; e >= 0; --e) {
			const a = o[e];
			e !== n && (t += s % a * r, r *= i[e]), s = Math.floor(s / a);
		}
		l[t] = e(l[t], a[c], c, t);
	}
	return s || i.splice(n, 1), [
		t.type,
		l,
		i
	];
}
function ec(e, t = null, n = 1, s = !1) {
	const r = e.data, a = e.dims;
	if (null === t) {
		const t = r.reduce((e, t) => e + t, 0) / r.length, s = Math.sqrt(r.reduce((e, n) => e + (n - t) ** 2, 0) / (r.length - n)), a = new $l(e.type, [t], []);
		return [new $l(e.type, [s], []), a];
	}
	const o = tc(e, t = Jl(t, a.length), s), i = o.data, [l, c, u] = Zl((e, t, n, s) => e + (t - i[s]) ** 2, e, t, s);
	for (let d = 0; d < c.length; ++d) c[d] = Math.sqrt(c[d] / (a[t] - n));
	return [new $l(l, c, u), o];
}
function tc(e, t = null, n = !1) {
	const s = e.dims, r = e.data;
	if (null === t) {
		const t = r.reduce((e, t) => e + t, 0);
		return new $l(e.type, [t / r.length], []);
	}
	t = Jl(t, s.length);
	const [a, o, i] = Zl((e, t) => e + t, e, t, n);
	if (1 !== s[t]) for (let l = 0; l < o.length; ++l) o[l] /= s[t];
	return new $l(a, o, i);
}
function nc(e) {
	const t = new Array(e.length);
	for (let n = e.length - 1, s = 1; n >= 0; --n) t[n] = s, s *= e[n];
	return t;
}
function sc(e, t, n, s) {
	return new $l(n, new s(e.reduce((e, t) => e * t, 1)).fill(t), e);
}
function rc(e, t) {
	let n, s;
	if ("number" == typeof t) n = "float32", s = Float32Array;
	else if ("bigint" == typeof t) n = "int64", s = BigInt64Array;
	else {
		if ("boolean" != typeof t) throw new Error("Unsupported data type: " + typeof t);
		n = "bool", s = Uint8Array;
	}
	return sc(e, t, n, s);
}
function ac(e, t) {
	return rc(e.dims, t);
}
function oc(e) {
	return sc(e, 1n, "int64", BigInt64Array);
}
function ic(e) {
	return oc(e.dims);
}
function lc(e) {
	return sc(e, 0n, "int64", BigInt64Array);
}
function cc(e) {
	return lc(e.dims);
}
function uc(e) {
	const t = e.reduce((e, t) => e * t, 1);
	return new $l("float32", Float32Array.from({ length: t }, () => wi.random()), e);
}
function dc(e) {
	const t = e.reduce((e, t) => e * t, 1);
	return new $l("float32", Float32Array.from({ length: t }, () => wi.gauss()), e);
}
function _c(e, t) {
	if (2 !== e.dims.length) throw new Error("The tensor must have 2 dimensions");
	if (e.dims.at(-1) % 8 != 0) throw new Error("The last dimension of the tensor must be a multiple of 8");
	if (!["binary", "ubinary"].includes(t)) throw new Error("The precision must be either 'binary' or 'ubinary'");
	const n = "binary" === t, s = n ? "int8" : "uint8", r = n ? Int8Array : Uint8Array, a = e.data, o = new r(a.length / 8);
	for (let i = 0; i < a.length; ++i) {
		const e = a[i] > 0 ? 1 : 0, t = Math.floor(i / 8), s = i % 8;
		o[t] |= e << 7 - s, n && 0 === s && (o[t] -= 128);
	}
	return new $l(s, o, [e.dims[0], e.dims[1] / 8]);
}
async function hc(e) {
	if (!e) throw new Error("modelId is required for get_tokenizer_files");
	return (await $i(e, "tokenizer_config.json", {})).exists ? ["tokenizer.json", "tokenizer_config.json"] : [];
}
async function pc(e, t) {
	const n = await hc(e);
	return await Promise.all(n.map((n) => Wi(e, n, !0, t)));
}
function fc(e) {
	const t = e.dims;
	switch (t.length) {
		case 1: return e.tolist();
		case 2:
			if (1 !== t[0]) throw new Error("Unable to decode tensor with `batch size !== 1`. Use `tokenizer.batch_decode(...)` for batched inputs.");
			return e.tolist()[0];
		default: throw new Error(`Expected tensor to have 1-2 dimensions, got ${t.length}.`);
	}
}
var mc = [
	"bos_token",
	"eos_token",
	"unk_token",
	"sep_token",
	"pad_token",
	"cls_token",
	"mask_token"
];
function gc(e, t, n, s) {
	for (const r of Object.keys(e)) {
		const a = t - e[r].length, o = n(r), i = new Array(a).fill(o);
		e[r] = "right" === s ? Es(e[r], i) : Es(i, e[r]);
	}
}
function wc(e, t) {
	for (const n of Object.keys(e)) e[n].length = t;
}
function yc(e, ...t) {
	for (const n of t) {
		if (!Object.hasOwn(e, n)) continue;
		const t = e[n];
		if (t) {
			if ("object" == typeof t) {
				if ("AddedToken" === t.__type) return t.content;
				throw Error(`Unknown token: ${t}`);
			}
			return t;
		}
	}
	return null;
}
var bc = class extends bs {
	return_token_type_ids = !1;
	padding_side = "right";
	constructor(e, t) {
		if (super(), this._tokenizerJSON = e, this._tokenizerConfig = t, this._tokenizer = new Pa(e, t), this.config = t, this.padding_side = t.padding_side ?? this.padding_side, this.mask_token = yc(t, "mask_token"), this.mask_token_id = this._tokenizer.token_to_id(this.mask_token), this.pad_token = yc(t, "pad_token", "eos_token"), this.pad_token_id = this._tokenizer.token_to_id(this.pad_token), this.sep_token = yc(t, "sep_token"), this.sep_token_id = this._tokenizer.token_to_id(this.sep_token), this.unk_token = yc(t, "unk_token"), this.unk_token_id = this._tokenizer.token_to_id(this.unk_token), this.bos_token = yc(t, "bos_token"), this.bos_token_id = this._tokenizer.token_to_id(this.bos_token), this.eos_token = yc(t, "eos_token"), this.eos_token_id = this._tokenizer.token_to_id(this.eos_token), this.chat_template = t.chat_template ?? null, Array.isArray(this.chat_template)) {
			const e = Object.create(null);
			for (const { name: t, template: n } of this.chat_template) {
				if ("string" != typeof t || "string" != typeof n) throw new Error("Chat template must be a list of objects with \"name\" and \"template\" properties");
				e[t] = n;
			}
			this.chat_template = e;
		}
		this._compiled_template_cache = /* @__PURE__ */ new Map();
		const n = function(e) {
			const t = [];
			for (const n of e.get_added_tokens_decoder().values()) n.special && t.push(n);
			return t;
		}(this._tokenizer);
		this.all_special_ids = n.map((e) => e.id), this.all_special_tokens = n.map((e) => e.content);
	}
	static async from_pretrained(e, { progress_callback: t = null, config: n = null, cache_dir: s = null, local_files_only: r = !1, revision: a = "main" } = {}) {
		return new this(...await pc(e, {
			progress_callback: t,
			config: n,
			cache_dir: s,
			local_files_only: r,
			revision: a
		}));
	}
	get_vocab() {
		return this._tokenizer.get_vocab();
	}
	get model_max_length() {
		return this._tokenizerConfig.model_max_length ?? 1 / 0;
	}
	get add_eos_token() {
		return this._tokenizerConfig.add_eos_token;
	}
	get add_bos_token() {
		return this._tokenizerConfig.add_bos_token;
	}
	convert_tokens_to_ids(e) {
		return "string" == typeof e ? this._tokenizer.token_to_id(e) : e.map((e) => this._tokenizer.token_to_id(e));
	}
	_call(e, t = {}) {
		const { text_pair: n = null, add_special_tokens: s = !0, padding: r = !1, return_token_type_ids: a = null } = t;
		let { truncation: o = null, max_length: i = null } = t;
		const l = t.return_tensor ?? !0, c = Array.isArray(e);
		let u;
		if (c) {
			if (0 === e.length) throw Error("text array must be non-empty");
			if (null !== n) {
				if (!Array.isArray(n)) throw Error("text_pair must also be an array");
				if (e.length !== n.length) throw Error("text and text_pair must have the same length");
				u = e.map((e, t) => this._encode_plus(e, {
					text_pair: n[t],
					add_special_tokens: s,
					return_token_type_ids: a
				}));
			} else u = e.map((e) => this._encode_plus(e, {
				add_special_tokens: s,
				return_token_type_ids: a
			}));
		} else {
			if (null == e) throw Error("text may not be null or undefined");
			if (Array.isArray(n)) throw Error("When specifying `text_pair`, since `text` is a string, `text_pair` must also be a string (i.e., not an array).");
			u = [this._encode_plus(e, {
				text_pair: n,
				add_special_tokens: s,
				return_token_type_ids: a
			})];
		}
		if (null === i ? i = this.model_max_length : null === o && (!0 === r ? (Ps.warn("`max_length` is ignored when `padding: true` and there is no truncation strategy. To pad to max length, use `padding: 'max_length'`."), i = this.model_max_length) : !1 === r && (Ps.warn("Truncation was not explicitly activated but `max_length` is provided a specific value, please use `truncation: true` to explicitly truncate examples to max length."), o = !0)), !0 === r && (i = Math.min(Zi(u.map((e) => e.input_ids.length))[0], i ?? 1 / 0)), i = Math.min(i, this.model_max_length ?? 1 / 0), r || o) for (let _ = 0; _ < u.length; ++_) u[_].input_ids.length !== i && (u[_].input_ids.length > i ? o && wc(u[_], i) : r && gc(u[_], i, (e) => "input_ids" === e ? this.pad_token_id : 0, this.padding_side));
		const d = {};
		if (l) {
			if ((!r || !o) && u.some((e) => {
				for (const t of Object.keys(e)) if (e[t].length !== u[0][t]?.length) return !0;
				return !1;
			})) throw Error("Unable to create tensor, you should probably activate truncation and/or padding with 'padding=true' and 'truncation=true' to have batched tensors with the same length.");
			const e = [u.length, u[0].input_ids.length];
			for (const t of Object.keys(u[0])) d[t] = new $l("int64", BigInt64Array.from(u.flatMap((e) => e[t]).map(BigInt)), e);
		} else {
			for (const e of Object.keys(u[0])) d[e] = u.map((t) => t[e]);
			if (!c) for (const e of Object.keys(d)) d[e] = d[e][0];
		}
		return d;
	}
	_encode_text(e) {
		return null === e ? null : this._tokenizer.encode(e).tokens;
	}
	_encode_plus(e, { text_pair: t = null, add_special_tokens: n = !0, return_token_type_ids: s = null } = {}) {
		const { ids: r, attention_mask: a, token_type_ids: o } = this._tokenizer.encode(e, {
			text_pair: t,
			add_special_tokens: n,
			return_token_type_ids: s ?? this.return_token_type_ids
		});
		return {
			input_ids: r,
			attention_mask: a,
			...o ? { token_type_ids: o } : {}
		};
	}
	tokenize(e, { pair: t = null, add_special_tokens: n = !1 } = {}) {
		return this._tokenizer.tokenize(e, {
			text_pair: t,
			add_special_tokens: n
		});
	}
	encode(e, { text_pair: t = null, add_special_tokens: n = !0, return_token_type_ids: s = null } = {}) {
		return this._tokenizer.encode(e, {
			text_pair: t,
			add_special_tokens: n,
			return_token_type_ids: s
		}).ids;
	}
	batch_decode(e, t = {}) {
		return e instanceof $l && (e = e.tolist()), e.map((e) => this.decode(e, t));
	}
	decode(e, t = {}) {
		if (e instanceof $l && (e = fc(e)), !Array.isArray(e) || 0 === e.length || (n = e[0], !Number.isInteger(n) && "bigint" != typeof n)) throw Error("token_ids must be a non-empty array of integers.");
		var n;
		return this.decode_single(e, t);
	}
	decode_single(e, { skip_special_tokens: t = !1, clean_up_tokenization_spaces: n = null }) {
		return this._tokenizer.decode(e, {
			skip_special_tokens: t,
			clean_up_tokenization_spaces: n
		});
	}
	get_chat_template({ chat_template: e = null, tools: t = null } = {}) {
		if (this.chat_template && "object" == typeof this.chat_template) {
			const n = this.chat_template;
			if (null !== e && Object.hasOwn(n, e)) e = n[e];
			else if (null === e) if (null !== t && "tool_use" in n) e = n.tool_use;
			else {
				if (!("default" in n)) throw Error(`This model has multiple chat templates with no default specified! Please either pass a chat template or the name of the template you wish to use to the 'chat_template' argument. Available template names are ${Object.keys(n).sort()}.`);
				e = n.default;
			}
		} else if (null === e) {
			if (!this.chat_template) throw Error("Cannot use apply_chat_template() because tokenizer.chat_template is not set and no template argument was passed! For information about writing templates and setting the tokenizer.chat_template attribute, please see the documentation at https://huggingface.co/docs/transformers/main/en/chat_templating");
			e = this.chat_template;
		}
		return e;
	}
	apply_chat_template(e, t = {}) {
		let { tools: n = null, documents: s = null, chat_template: r = null, add_generation_prompt: a = !1, tokenize: o = !0, padding: i = !1, truncation: l = !1, max_length: c = null, return_tensor: u = !0, return_dict: d = !0, tokenizer_kwargs: _ = {}, ...h } = t;
		if (r = this.get_chat_template({
			chat_template: r,
			tools: n
		}), "string" != typeof r) throw Error("chat_template must be a string, but got " + typeof r);
		let p = this._compiled_template_cache.get(r);
		void 0 === p && (p = new _i(r), this._compiled_template_cache.set(r, p));
		const f = Object.create(null);
		for (const g of mc) {
			const e = yc(this.config, g);
			e && (f[g] = e);
		}
		const m = p.render({
			messages: e,
			add_generation_prompt: a,
			tools: n,
			documents: s,
			...f,
			...h
		});
		if (o) {
			const e = this._call(m, {
				add_special_tokens: !1,
				padding: i,
				truncation: l,
				max_length: c,
				return_tensor: u,
				..._
			});
			return d ? e : e.input_ids;
		}
		return m;
	}
};
function xc(e, t, n, s) {
	if (!("language_codes" in e) || !Array.isArray(e.language_codes)) throw new Error("Tokenizer must have `language_codes` attribute set and it should be an array of language ids.");
	if (!("languageRegex" in e && e.languageRegex instanceof RegExp)) throw new Error("Tokenizer must have `languageRegex` attribute set and it should be a regular expression.");
	if (!("lang_to_token" in e) || "function" != typeof e.lang_to_token) throw new Error("Tokenizer must have `lang_to_token` attribute set and it should be a function.");
	const r = s.src_lang, a = s.tgt_lang;
	if (!e.language_codes.includes(a)) throw new Error(`Target language code "${a}" is not valid. Must be one of: {${e.language_codes.join(", ")}}`);
	if (void 0 !== r) {
		if (!e.language_codes.includes(r)) throw new Error(`Source language code "${r}" is not valid. Must be one of: {${e.language_codes.join(", ")}}`);
		const t = e._tokenizer.post_processor?.config;
		if (t && "single" in t) {
			for (const n of t.single) if ("SpecialToken" in n && e.languageRegex.test(n.SpecialToken.id)) {
				n.SpecialToken.id = e.lang_to_token(r);
				break;
			}
		}
	}
	return s.forced_bos_token_id = e._tokenizer.token_to_id(e.lang_to_token(a)), e._call(t, n);
}
var vc = {};
Vn(vc, {
	AlbertTokenizer: () => Mc,
	AutoTokenizer: () => yu,
	BartTokenizer: () => kc,
	BertTokenizer: () => Ec,
	BlenderbotSmallTokenizer: () => Ac,
	BlenderbotTokenizer: () => Cc,
	BloomTokenizer: () => Tc,
	CLIPTokenizer: () => Fc,
	CamembertTokenizer: () => Sc,
	CodeGenTokenizer: () => Ic,
	CodeLlamaTokenizer: () => Pc,
	CohereAsrTokenizer: () => Lc,
	CohereTokenizer: () => Oc,
	ConvBertTokenizer: () => zc,
	DebertaTokenizer: () => $c,
	DebertaV2Tokenizer: () => Nc,
	DistilBertTokenizer: () => Bc,
	ElectraTokenizer: () => Dc,
	EsmTokenizer: () => Rc,
	FalconTokenizer: () => Gc,
	GPT2Tokenizer: () => qc,
	GPTNeoXTokenizer: () => Vc,
	GemmaTokenizer: () => Uc,
	HerbertTokenizer: () => jc,
	LlamaTokenizer: () => Wc,
	M2M100Tokenizer: () => Hc,
	MBart50Tokenizer: () => Jc,
	MBartTokenizer: () => Xc,
	MPNetTokenizer: () => Zc,
	MarianTokenizer: () => Qc,
	MgpstrTokenizer: () => Yc,
	MobileBertTokenizer: () => Kc,
	NllbTokenizer: () => eu,
	NougatTokenizer: () => tu,
	PreTrainedTokenizer: () => bc,
	Qwen2Tokenizer: () => nu,
	RoFormerTokenizer: () => ru,
	RobertaTokenizer: () => su,
	SiglipTokenizer: () => au,
	SpeechT5Tokenizer: () => ou,
	SqueezeBertTokenizer: () => iu,
	T5Tokenizer: () => lu,
	TokenizersBackend: () => bc,
	VitsTokenizer: () => uu,
	Wav2Vec2CTCTokenizer: () => du,
	WhisperTokenizer: () => mu,
	XLMRobertaTokenizer: () => gu,
	XLMTokenizer: () => wu
});
var Mc = class extends bc {
	return_token_type_ids = !0;
}, kc = class extends bc {}, Ec = class extends bc {
	return_token_type_ids = !0;
}, Ac = class extends bc {}, Cc = class extends bc {}, Tc = class extends bc {}, Sc = class extends bc {}, Fc = class extends bc {}, Pc = class extends bc {}, Ic = class extends bc {}, Oc = class extends bc {}, Lc = class extends bc {}, zc = class extends bc {
	return_token_type_ids = !0;
}, Nc = class extends bc {
	return_token_type_ids = !0;
}, $c = class extends bc {
	return_token_type_ids = !0;
}, Bc = class extends bc {}, Dc = class extends bc {
	return_token_type_ids = !0;
}, Rc = class extends bc {}, Gc = class extends bc {}, Uc = class extends bc {}, Vc = class extends bc {}, qc = class extends bc {}, jc = class extends bc {
	return_token_type_ids = !0;
}, Wc = class extends bc {
	padding_side = "left";
}, Hc = class extends bc {
	constructor(e, t) {
		super(e, t), this.languageRegex = /^__[a-z]{2,3}__$/, this.language_codes = this.all_special_tokens.filter((e) => this.languageRegex.test(e)).map((e) => e.slice(2, -2)), this.lang_to_token = (e) => `__${e}__`;
	}
	_build_translation_inputs(e, t, n) {
		return xc(this, e, t, n);
	}
}, Qc = class extends bc {
	constructor(e, t) {
		super(e, t), this.languageRegex = /^(>>\w+<<)\s*/g, this.supported_language_codes = Array.from(this.get_vocab().keys()).filter((e) => this.languageRegex.test(e)), Ps.warn("WARNING: `MarianTokenizer` is not yet supported by Hugging Face's \"fast\" tokenizers library. Therefore, you may experience slightly inaccurate results.");
	}
	_encode_text(e) {
		if (null === e) return null;
		const [t, ...n] = e.trim().split(this.languageRegex);
		if (0 === n.length) return super._encode_text(t);
		if (2 === n.length) {
			const [e, t] = n;
			return this.supported_language_codes.includes(e) || Ps.warn(`Unsupported language code "${e}" detected, which may lead to unexpected behavior. Should be one of: ${JSON.stringify(this.supported_language_codes)}`), Es([e], super._encode_text(t));
		}
	}
}, Xc = class extends bc {
	constructor(e, t) {
		super(e, t), this.languageRegex = /^[a-z]{2}_[A-Z]{2}$/, this.language_codes = this.all_special_tokens.filter((e) => this.languageRegex.test(e)).map((e) => e), this.lang_to_token = (e) => e;
	}
	_build_translation_inputs(e, t, n) {
		return xc(this, e, t, n);
	}
}, Jc = class extends Xc {}, Yc = class extends bc {}, Kc = class extends bc {
	return_token_type_ids = !0;
}, Zc = class extends bc {}, eu = class extends bc {
	constructor(e, t) {
		super(e, t), this.languageRegex = /^[a-z]{3}_[A-Z][a-z]{3}$/, this.language_codes = this.all_special_tokens.filter((e) => this.languageRegex.test(e)), this.lang_to_token = (e) => e;
	}
	_build_translation_inputs(e, t, n) {
		return xc(this, e, t, n);
	}
}, tu = class extends bc {}, nu = class extends bc {}, su = class extends bc {}, ru = class extends bc {
	return_token_type_ids = !0;
}, au = class extends bc {}, ou = class extends bc {}, iu = class extends bc {
	return_token_type_ids = !0;
}, lu = class extends bc {}, cu = class extends ya {
	decode_chain(e) {
		let t = "";
		for (let n = 1; n < e.length; n += 2) t += e[n];
		return [t];
	}
}, uu = class extends bc {
	constructor(e, t) {
		super(e, t), this._tokenizer.decoder = new cu({ type: "VitsDecoder" });
	}
}, du = class extends bc {}, _u = [
	["en", "english"],
	["zh", "chinese"],
	["de", "german"],
	["es", "spanish"],
	["ru", "russian"],
	["ko", "korean"],
	["fr", "french"],
	["ja", "japanese"],
	["pt", "portuguese"],
	["tr", "turkish"],
	["pl", "polish"],
	["ca", "catalan"],
	["nl", "dutch"],
	["ar", "arabic"],
	["sv", "swedish"],
	["it", "italian"],
	["id", "indonesian"],
	["hi", "hindi"],
	["fi", "finnish"],
	["vi", "vietnamese"],
	["he", "hebrew"],
	["uk", "ukrainian"],
	["el", "greek"],
	["ms", "malay"],
	["cs", "czech"],
	["ro", "romanian"],
	["da", "danish"],
	["hu", "hungarian"],
	["ta", "tamil"],
	["no", "norwegian"],
	["th", "thai"],
	["ur", "urdu"],
	["hr", "croatian"],
	["bg", "bulgarian"],
	["lt", "lithuanian"],
	["la", "latin"],
	["mi", "maori"],
	["ml", "malayalam"],
	["cy", "welsh"],
	["sk", "slovak"],
	["te", "telugu"],
	["fa", "persian"],
	["lv", "latvian"],
	["bn", "bengali"],
	["sr", "serbian"],
	["az", "azerbaijani"],
	["sl", "slovenian"],
	["kn", "kannada"],
	["et", "estonian"],
	["mk", "macedonian"],
	["br", "breton"],
	["eu", "basque"],
	["is", "icelandic"],
	["hy", "armenian"],
	["ne", "nepali"],
	["mn", "mongolian"],
	["bs", "bosnian"],
	["kk", "kazakh"],
	["sq", "albanian"],
	["sw", "swahili"],
	["gl", "galician"],
	["mr", "marathi"],
	["pa", "punjabi"],
	["si", "sinhala"],
	["km", "khmer"],
	["sn", "shona"],
	["yo", "yoruba"],
	["so", "somali"],
	["af", "afrikaans"],
	["oc", "occitan"],
	["ka", "georgian"],
	["be", "belarusian"],
	["tg", "tajik"],
	["sd", "sindhi"],
	["gu", "gujarati"],
	["am", "amharic"],
	["yi", "yiddish"],
	["lo", "lao"],
	["uz", "uzbek"],
	["fo", "faroese"],
	["ht", "haitian creole"],
	["ps", "pashto"],
	["tk", "turkmen"],
	["nn", "nynorsk"],
	["mt", "maltese"],
	["sa", "sanskrit"],
	["lb", "luxembourgish"],
	["my", "myanmar"],
	["bo", "tibetan"],
	["tl", "tagalog"],
	["mg", "malagasy"],
	["as", "assamese"],
	["tt", "tatar"],
	["haw", "hawaiian"],
	["ln", "lingala"],
	["ha", "hausa"],
	["ba", "bashkir"],
	["jw", "javanese"],
	["su", "sundanese"]
], hu = new Map(_u), pu = new Map([
	..._u.map(([e, t]) => [t, e]),
	["burmese", "my"],
	["valencian", "ca"],
	["flemish", "nl"],
	["haitian", "ht"],
	["letzeburgesch", "lb"],
	["pushto", "ps"],
	["panjabi", "pa"],
	["moldavian", "ro"],
	["moldovan", "ro"],
	["sinhalese", "si"],
	["castilian", "es"]
]), fu = new RegExp("^[\\p{P}\\u0021-\\u002F\\u003A-\\u0040\\u005B-\\u0060\\u007B-\\u007E]+$", "gu"), mu = class extends bc {
	get timestamp_begin() {
		return this._tokenizer.token_to_id("<|notimestamps|>") + 1;
	}
	_decode_asr(e, { return_timestamps: t = !1, return_language: n = !1, time_precision: s = null, force_full_sequences: r = !0 } = {}) {
		if (null === s) throw Error("Must specify time_precision");
		let a = null;
		const o = "word" === t;
		function i() {
			return {
				language: a,
				timestamp: [null, null],
				text: ""
			};
		}
		const l = [];
		let c = i(), u = 0;
		const d = this.timestamp_begin, _ = d + 1500;
		let h = [], p = [], f = !1, m = null;
		const g = new Set(this.all_special_ids);
		for (const b of e) {
			const e = b.tokens, n = o ? b.token_timestamps : null;
			let r = null, w = d;
			if ("stride" in b) {
				const [t, n, a] = b.stride;
				if (u -= n, m = t - a, n && (w = n / s + d), a) for (let o = e.length - 1; o >= 0; --o) {
					const t = Number(e[o]);
					if (t >= d) {
						if (null !== r && (t - d) * s < m) break;
						r = t;
					}
				}
			}
			let y = [], x = [];
			for (let m = 0; m < e.length; ++m) {
				const b = Number(e[m]);
				if (g.has(b)) {
					const e = this.decode([b]), n = hu.get(e.slice(2, -2));
					if (void 0 !== n) {
						if (null !== a && n !== a && !t) {
							h.push(y);
							const e = this.findLongestCommonSequence(h)[0], t = this.decode(e);
							c.text = t, l.push(c), h = [], y = [], c = i();
						}
						a = c.language = n;
					}
				} else if (b >= d && b <= _) {
					const e = al((b - d) * s + u, 2);
					if (null !== r && b >= r) f = !0;
					else if (f || h.length > 0 && b < w) f = !1;
					else if (null === c.timestamp[0]) c.timestamp[0] = e;
					else if (e === c.timestamp[0]);
					else {
						c.timestamp[1] = e, h.push(y), o && p.push(x);
						const [t, n] = this.findLongestCommonSequence(h, p), s = this.decode(t);
						if (c.text = s, o && (c.words = this.collateWordTimestamps(t, n, a), c.words.length > 0 && null !== c.timestamp[1])) for (const e of c.words) e.timestamp[1] > c.timestamp[1] && c.timestamp[1] >= e.timestamp[0] && (e.timestamp[1] = c.timestamp[1]);
						l.push(c), h = [], y = [], p = [], x = [], c = i();
					}
				} else if (y.push(b), o) {
					let e, t = al(n[m] + u, 2);
					if (m + 1 < n.length) {
						e = al(n[m + 1] + u, 2);
						const r = this.decode([b]);
						fu.test(r) && (e = al(Math.min(t + s, e), 2));
					} else e = null;
					x.push([t, e]);
				}
			}
			if ("stride" in b) {
				const [e, t, n] = b.stride;
				u += e - n;
			}
			y.length > 0 ? (h.push(y), o && p.push(x)) : h.every((e) => 0 === e.length) && (c = i(), h = [], y = [], p = [], x = []);
		}
		if (h.length > 0) {
			if (r && t) throw new Error("Whisper did not predict an ending timestamp, which can happen if audio is cut off in the middle of a word. Also make sure WhisperTimeStampLogitsProcessor was used during generation.");
			const [e, n] = this.findLongestCommonSequence(h, p), s = this.decode(e);
			c.text = s, o && (c.words = this.collateWordTimestamps(e, n, a)), l.push(c);
		}
		let w = Object.create(null);
		const y = l.map((e) => e.text).join("");
		if (t || n) {
			for (let e = 0; e < l.length; ++e) {
				const s = l[e];
				t || delete s.timestamp, n || delete s.language;
			}
			if (o) {
				const e = [];
				for (const t of l) for (const n of t.words) e.push(n);
				w = { chunks: e };
			} else w = { chunks: l };
		}
		return [y, w];
	}
	findLongestCommonSequence(e, t = null) {
		let n = e[0], s = n.length, r = [];
		const a = Array.isArray(t) && t.length > 0;
		let o = a ? [] : null, i = a ? t[0] : null;
		for (let l = 1; l < e.length; ++l) {
			const c = e[l];
			let u = 0, d = [
				s,
				s,
				0,
				0
			];
			const _ = c.length;
			for (let e = 1; e < s + _; ++e) {
				const r = Math.max(0, s - e), o = Math.min(s, s + _ - e), h = n.slice(r, o), p = Math.max(0, e - s), f = Math.min(_, e), m = c.slice(p, f);
				if (h.length !== m.length) throw new Error("There is a bug within whisper `decode_asr` function, please report it. Dropping to prevent bad inference.");
				let g;
				g = a ? h.filter((e, n) => e === m[n] && i[r + n][0] - .1 <= t[l][p + n][0]).length : h.filter((e, t) => e === m[t]).length;
				const w = g / e + e / 1e4;
				g > 1 && w > u && (u = w, d = [
					r,
					o,
					p,
					f
				]);
			}
			const [h, p, f, m] = d, g = Math.floor((p + h) / 2);
			let w = Math.floor((m + f) / 2);
			if (a && 0 === u && s > 0) {
				const e = i[s - 1][0], n = t[l].findIndex((t) => t[0] >= e);
				w = -1 === n ? c.length : n;
			}
			r.push(...n.slice(0, g)), n = c.slice(w), s = n.length, a && (o.push(...i.slice(0, g)), i = t[l].slice(w));
		}
		return r.push(...n), a ? (o.push(...i), [r, o]) : [r, []];
	}
	collateWordTimestamps(e, t, n) {
		const [s, r, a] = this.combineTokensIntoWords(e, n), o = [];
		for (let i = 0; i < s.length; ++i) {
			const e = a[i];
			o.push({
				text: s[i],
				timestamp: [t[e.at(0)][0], t[e.at(-1)][1]]
			});
		}
		return o;
	}
	combineTokensIntoWords(e, t, n = "\"'“¡¿([{-", s = "\"'.。,，!！?？:：”)]}、") {
		let r, a, o;
		return [
			"chinese",
			"japanese",
			"thai",
			"lao",
			"myanmar"
		].includes(t = t ?? "english") ? [r, a, o] = this.splitTokensOnUnicode(e) : [r, a, o] = this.splitTokensOnSpaces(e), this.mergePunctuations(r, a, o, n, s);
	}
	decode(e, t) {
		let n;
		return t?.decode_with_timestamps ? (e instanceof $l && (e = fc(e)), n = this.decodeWithTimestamps(e, t)) : n = super.decode(e, t), n;
	}
	decodeWithTimestamps(e, t) {
		const n = t?.time_precision ?? .02, s = this.all_special_ids.at(-1) + 1;
		let r = [[]];
		for (let a of e) if (a = Number(a), a >= s) {
			const e = ((a - s) * n).toFixed(2);
			r.push(`<|${e}|>`), r.push([]);
		} else r[r.length - 1].push(a);
		return r = r.map((e) => "string" == typeof e ? e : super.decode(e, t)), r.join("");
	}
	splitTokensOnUnicode(e) {
		const t = this.decode(e, { decode_with_timestamps: !0 }), n = [], s = [], r = [];
		let a = [], o = [], i = 0;
		for (let l = 0; l < e.length; ++l) {
			const c = e[l];
			a.push(c), o.push(l);
			const u = this.decode(a, { decode_with_timestamps: !0 });
			u.includes("�") && "�" !== t[i + u.indexOf("�")] || (n.push(u), s.push(a), r.push(o), a = [], o = [], i += u.length);
		}
		return [
			n,
			s,
			r
		];
	}
	splitTokensOnSpaces(e) {
		const [t, n, s] = this.splitTokensOnUnicode(e), r = [], a = [], o = [];
		for (let i = 0; i < t.length; ++i) {
			const e = t[i], l = n[i], c = s[i], u = l[0] >= this._tokenizer.token_to_id("<|endoftext|>"), d = e.startsWith(" "), _ = e.trim(), h = fu.test(_);
			if (u || d || h || 0 === r.length) r.push(e), a.push(l), o.push(c);
			else {
				const t = r.length - 1;
				r[t] += e, a[t].push(...l), o[t].push(...c);
			}
		}
		return [
			r,
			a,
			o
		];
	}
	mergePunctuations(e, t, n, s, r) {
		const a = structuredClone(e), o = structuredClone(t), i = structuredClone(n);
		let l = a.length - 2, c = a.length - 1;
		for (; l >= 0;) a[l].startsWith(" ") && s.includes(a[l].trim()) ? (a[c] = a[l] + a[c], o[c] = Es(o[l], o[c]), i[c] = Es(i[l], i[c]), a[l] = "", o[l] = [], i[l] = []) : c = l, --l;
		for (l = 0, c = 1; c < a.length;) !a[l].endsWith(" ") && r.includes(a[c]) ? (a[l] += a[c], o[l] = Es(o[l], o[c]), i[l] = Es(i[l], i[c]), a[c] = "", o[c] = [], i[c] = []) : l = c, ++c;
		return [
			a.filter((e) => e),
			o.filter((e) => e.length > 0),
			i.filter((e) => e.length > 0)
		];
	}
}, gu = class extends bc {}, wu = class extends bc {
	return_token_type_ids = !0;
	constructor(e, t) {
		super(e, t), Ps.warn("WARNING: `XLMTokenizer` is not yet supported by Hugging Face's \"fast\" tokenizers library. Therefore, you may experience slightly inaccurate results.");
	}
}, yu = class {
	static async from_pretrained(e, { progress_callback: t = null, config: n = null, cache_dir: s = null, local_files_only: r = !1, revision: a = "main" } = {}) {
		const [o, i] = await pc(e, {
			progress_callback: t,
			config: n,
			cache_dir: s,
			local_files_only: r,
			revision: a
		}), l = i.tokenizer_class?.replace(/Fast$/, "") ?? "PreTrainedTokenizer";
		let c = vc[l];
		return c || (Ps.warn(`Unknown tokenizer class "${l}", attempting to construct from base class.`), c = bc), new c(o, i);
	}
}, bu = "https://github.com/huggingface/transformers.js/issues/new/choose", xu = "preprocessor_config.json", vu = "preprocessor_config.json", Mu = "processor_config.json", ku = "chat_template.jinja", Eu = class extends bs {
	static classes = [
		"image_processor_class",
		"tokenizer_class",
		"feature_extractor_class"
	];
	static uses_processor_config = !1;
	static uses_chat_template_file = !1;
	constructor(e, t, n) {
		super(), this.config = e, this.components = t, this.chat_template = n;
	}
	get image_processor() {
		return this.components.image_processor;
	}
	get tokenizer() {
		return this.components.tokenizer;
	}
	get feature_extractor() {
		return this.components.feature_extractor;
	}
	apply_chat_template(e, t = {}) {
		if (!this.tokenizer) throw new Error("Unable to apply chat template without a tokenizer.");
		return this.tokenizer.apply_chat_template(e, {
			tokenize: !1,
			chat_template: this.chat_template ?? void 0,
			...t
		});
	}
	batch_decode(...e) {
		if (!this.tokenizer) throw new Error("Unable to decode without a tokenizer.");
		return this.tokenizer.batch_decode(...e);
	}
	decode(...e) {
		if (!this.tokenizer) throw new Error("Unable to decode without a tokenizer.");
		return this.tokenizer.decode(...e);
	}
	async _call(e, ...t) {
		for (const n of [
			this.image_processor,
			this.feature_extractor,
			this.tokenizer
		]) if (n) return n(e, ...t);
		throw new Error("No image processor, feature extractor, or tokenizer found.");
	}
	static async from_pretrained(e, t = {}) {
		const [n, s, r] = await Promise.all([
			this.uses_processor_config ? Wi(e, Mu, !0, t) : {},
			Promise.all(this.classes.filter((e) => e in this).map(async (n) => {
				const s = await this[n].from_pretrained(e, t);
				return [n.replace(/_class$/, ""), s];
			})).then(Object.fromEntries),
			this.uses_chat_template_file ? ji(e, ku, !0, t) : null
		]);
		return new this(n, s, r);
	}
}, Au = {};
Vn(Au, {
	ChatterboxProcessor: () => pd,
	CohereAsrProcessor: () => md,
	EmbeddingGemma2Processor: () => Sd,
	EmbeddingGemma2VideoProcessor: () => Ad,
	Florence2Processor: () => ih,
	Gemma3Processor: () => lh,
	Gemma3nProcessor: () => ch,
	Gemma4Processor: () => Ed,
	Glm46VProcessor: () => dh,
	GraniteSpeechProcessor: () => _h,
	GroundingDinoProcessor: () => ph,
	Idefics3Processor: () => mh,
	JinaCLIPProcessor: () => wh,
	Lfm2VlProcessor: () => yh,
	Lfm3VlProcessor: () => bh,
	LlavaProcessor: () => xh,
	MgpstrProcessor: () => Mh,
	MoonshineProcessor: () => kh,
	OwlViTProcessor: () => Eh,
	PaliGemmaProcessor: () => Ch,
	Phi3VProcessor: () => Fh,
	PixtralProcessor: () => Ph,
	Processor: () => Eu,
	PyAnnoteProcessor: () => Ih,
	Qwen2VLProcessor: () => uh,
	Qwen2_5_VLProcessor: () => Oh,
	Qwen3VLProcessor: () => Lh,
	Sam2Processor: () => Nh,
	Sam2VideoProcessor: () => $h,
	SamProcessor: () => zh,
	SmolVLMProcessor: () => mh,
	SpeechT5Processor: () => Bh,
	UltravoxProcessor: () => Dh,
	VLChatProcessor: () => gh,
	VoxtralProcessor: () => Gh,
	VoxtralRealtimeProcessor: () => Uh,
	Wav2Vec2Processor: () => Vh,
	Wav2Vec2ProcessorWithLM: () => qh,
	WhisperProcessor: () => jh
});
var Cu = class extends bs {
	constructor(e) {
		super(), this.config = e;
	}
	static async from_pretrained(e, t = {}) {
		return new this(await Wi(e, xu, !0, t));
	}
};
function Tu(e, t) {
	if (!(e instanceof Float32Array || e instanceof Float64Array)) throw new Error(`${t} expects input to be a Float32Array or a Float64Array, but got ${e?.constructor?.name ?? typeof e} instead. If using the feature extractor directly, remember to use \`load_audio(url, sampling_rate)\` to obtain the raw audio data of the file/url.`);
}
var Su = {};
Vn(Su, {
	ASTFeatureExtractor: () => Qu,
	ChatterboxFeatureExtractor: () => Ju,
	ClapFeatureExtractor: () => Yu,
	CohereAsrFeatureExtractor: () => Zu,
	DacFeatureExtractor: () => ed,
	EncodecFeatureExtractor: () => Xu,
	FeatureExtractor: () => Cu,
	Gemma3nAudioFeatureExtractor: () => td,
	Gemma4AudioFeatureExtractor: () => nd,
	GraniteSpeechFeatureExtractor: () => sd,
	MoonshineFeatureExtractor: () => rd,
	ParakeetFeatureExtractor: () => Ku,
	PyAnnoteFeatureExtractor: () => ad,
	SeamlessM4TFeatureExtractor: () => od,
	SnacFeatureExtractor: () => id,
	SpeechT5FeatureExtractor: () => ld,
	VoxtralRealtimeFeatureExtractor: () => dd,
	Wav2Vec2FeatureExtractor: () => cd,
	WeSpeakerFeatureExtractor: () => ud,
	WhisperFeatureExtractor: () => _d
});
async function Fu(e, t) {
	if (cs.IS_BROWSER_ENV) {
		if (cs.IS_WEBWORKER_ENV) throw new Error("Unable to save a file from a Web Worker.");
		const n = URL.createObjectURL(t), s = document.createElement("a");
		s.href = n, s.download = e, s.click(), s.remove(), URL.revokeObjectURL(n);
	} else {
		if (!cs.IS_FS_AVAILABLE) throw new Error("Unable to save because filesystem is disabled in this environment.");
		t.stream();
		await void qn.createWriteStream(e);
	}
}
async function Pu(e, t) {
	if ("undefined" == typeof AudioContext) throw Error("Unable to load audio from path/URL since `AudioContext` is not available in your environment. Instead, audio data should be passed directly to the pipeline/processor. For more information and some example code, see https://huggingface.co/docs/transformers.js/guides/node-audio-processing.");
	const n = await (await Bi(e)).arrayBuffer(), s = new AudioContext({ sampleRate: t });
	void 0 === t && Ps.warn(`No sampling rate provided, using default of ${s.sampleRate}Hz.`);
	const r = await s.decodeAudioData(n);
	let a;
	if (2 === r.numberOfChannels) {
		const e = Math.sqrt(2), t = r.getChannelData(0), n = r.getChannelData(1);
		a = new Float32Array(t.length);
		for (let s = 0; s < r.length; ++s) a[s] = e * (t[s] + n[s]) / 2;
	} else a = r.getChannelData(0);
	return a;
}
async function Iu(e, t) {
	return await Pu(e, t);
}
function Ou(e, t) {
	if (e < 1) return /* @__PURE__ */ new Float64Array();
	if (1 === e) return new Float64Array([1]);
	const n = 1 - t, s = 2 * Math.PI / (e - 1), r = new Float64Array(e);
	for (let a = 0; a < e; ++a) r[a] = t - n * Math.cos(a * s);
	return r;
}
function Lu(e) {
	return Ou(e, .5);
}
var zu = {
	htk: (e) => 2595 * Math.log10(1 + e / 700),
	kaldi: (e) => 1127 * Math.log(1 + e / 700),
	slaney: (e, t = 1e3, n = 15, s = 27 / Math.log(6.4)) => e >= t ? n + Math.log(e / t) * s : 3 * e / 200
};
function Nu(e, t = "htk") {
	const n = zu[t];
	if (!n) throw new Error("mel_scale should be one of \"htk\", \"slaney\" or \"kaldi\".");
	return "number" == typeof e ? n(e) : e.map((e) => n(e));
}
var $u = {
	htk: (e) => 700 * (10 ** (e / 2595) - 1),
	kaldi: (e) => 700 * (Math.exp(e / 1127) - 1),
	slaney: (e, t = 1e3, n = 15, s = Math.log(6.4) / 27) => e >= n ? t * Math.exp(s * (e - n)) : 200 * e / 3
};
function Bu(e, t, n) {
	const s = (t - e) / (n - 1);
	return Float64Array.from({ length: n }, (t, n) => e + s * n);
}
function Du(e, t, n, s, r, a = null, o = "htk", i = !1) {
	if (null !== a && "slaney" !== a) throw new Error("norm must be one of null or \"slaney\"");
	if (e < 2) throw new Error(`Require num_frequency_bins: ${e} >= 2`);
	if (n > s) throw new Error(`Require min_frequency: ${n} <= max_frequency: ${s}`);
	const l = Bu(Nu(n, o), Nu(s, o), t + 2);
	let c, u = function(e, t = "htk") {
		const n = $u[t];
		if (!n) throw new Error("mel_scale should be one of \"htk\", \"slaney\" or \"kaldi\".");
		return "number" == typeof e ? n(e) : e.map((e) => n(e));
	}(l, o);
	if (i) {
		const t = r / (2 * (e - 1));
		c = Nu(Float64Array.from({ length: e }, (e, n) => n * t), o), u = l;
	} else c = Bu(0, Math.floor(r / 2), e);
	const d = function(e, t) {
		const n = Float64Array.from({ length: t.length - 1 }, (e, n) => t[n + 1] - t[n]), s = Array.from({ length: e.length }, () => new Array(t.length));
		for (let o = 0; o < e.length; ++o) {
			const n = s[o];
			for (let s = 0; s < t.length; ++s) n[s] = t[s] - e[o];
		}
		const r = t.length - 2, a = Array.from({ length: r }, () => new Array(e.length));
		for (let o = 0; o < e.length; ++o) {
			const e = s[o];
			for (let t = 0; t < r; ++t) {
				const s = -e[t] / n[t], r = e[t + 2] / n[t + 1];
				a[t][o] = Math.max(0, Math.min(s, r));
			}
		}
		return a;
	}(c, u);
	if (null !== a && "slaney" === a) for (let _ = 0; _ < t; ++_) {
		const t = d[_], n = 2 / (u[_ + 2] - u[_]);
		for (let s = 0; s < e; ++s) t[s] *= n;
	}
	return d;
}
function Ru(e, t, n, s, r) {
	if (n <= 0) throw new Error("reference must be greater than zero");
	if (s <= 0) throw new Error("min_value must be greater than zero");
	n = Math.max(s, n);
	const a = Math.log10(n);
	for (let o = 0; o < e.length; ++o) e[o] = t * Math.log10(Math.max(s, e[o]) - a);
	if (null !== r) {
		if (r <= 0) throw new Error("db_range must be greater than zero");
		const t = Zi(e)[0] - r;
		for (let n = 0; n < e.length; ++n) e[n] = Math.max(e[n], t);
	}
	return e;
}
async function Gu(e, t, n, s, { fft_length: r = null, power: a = 1, center: o = !0, pad_mode: i = "reflect", onesided: l = !0, preemphasis: c = null, preemphasis_htk_flavor: u = !0, mel_filters: d = null, mel_floor: _ = 1e-10, log_mel: h = null, max_log_mel: p = null, reference: f = 1, min_value: m = 1e-10, db_range: g = null, remove_dc_offset: w = null, min_num_frames: y = null, max_num_frames: b = null, do_pad: x = !0, transpose: v = !1, mel_offset: M = 0, mel_floor_mode: k = "clamp" } = {}) {
	const E = t.length;
	if (null === r && (r = n), n > r) throw Error(`frame_length (${n}) may not be larger than fft_length (${r})`);
	if (E !== n) throw new Error(`Length of the window (${E}) must equal frame_length (${n})`);
	if (s <= 0) throw new Error("hop_length must be greater than zero");
	if (null === a && null !== d) throw new Error("You have provided `mel_filters` but `power` is `None`. Mel spectrogram computation is not yet supported for complex-valued spectrogram. Specify `power` to fix this issue.");
	if (!u) throw new Error("`preemphasis_htk_flavor=false` is not currently supported.");
	if (o) {
		const t = Math.floor(n / 2);
		switch (i) {
			case "reflect":
				e = function(e, t, n) {
					const s = new e.constructor(e.length + t + n), r = e.length - 1;
					for (let a = 0; a < e.length; ++a) s[t + a] = e[a];
					for (let a = 1; a <= t; ++a) s[t - a] = e[Cs(a, r)];
					for (let a = 1; a <= n; ++a) s[r + t + a] = e[Cs(r - a, r)];
					return s;
				}(e, t, t);
				break;
			case "constant": {
				const n = new e.constructor(e.length + 2 * t);
				n.set(e, t), e = n;
				break;
			}
			case "semicausal": {
				const n = new e.constructor(e.length + t);
				n.set(e, t), e = n;
				break;
			}
			default: throw new Error(`pad_mode="${i}" not implemented yet.`);
		}
	}
	let A = Math.floor(1 + Math.floor((e.length - n) / s));
	null !== y && A < y && (A = y);
	const C = l ? Math.floor(r / 2) + 1 : r;
	let T = A, S = A;
	null !== b && (b > A ? x && (S = b) : S = T = b);
	const F = new sl(r), P = new Float64Array(r), I = new Float64Array(F.outputBufferSize), O = new Float32Array(C * S);
	for (let $ = 0; $ < T; ++$) {
		const r = $ * s, a = Math.min(e.length - r, n);
		a !== n && P.fill(0, 0, n);
		for (let t = 0; t < a; ++t) P[t] = e[r + t];
		if (w) {
			let e = 0;
			for (let n = 0; n < a; ++n) e += P[n];
			const t = e / a;
			for (let n = 0; n < a; ++n) P[n] -= t;
		}
		if (null !== c) {
			for (let e = a - 1; e >= 1; --e) P[e] -= c * P[e - 1];
			P[0] *= 1 - c;
		}
		for (let e = 0; e < t.length; ++e) P[e] *= t[e];
		F.realTransform(I, P);
		for (let e = 0; e < C; ++e) {
			const t = e << 1;
			O[e * S + $] = I[t] ** 2 + I[t + 1] ** 2;
		}
	}
	if (null !== a && 2 !== a) {
		const e = a / 2;
		for (let t = 0; t < O.length; ++t) O[t] **= e;
	}
	const L = d.length;
	let z = await Gl(new $l("float32", d.flat(), [L, C]), new $l("float32", O, [C, S]));
	v && (z = z.transpose(1, 0));
	const N = z.data;
	if ("add" === k) for (let $ = 0; $ < N.length; ++$) N[$] = M + N[$] + _;
	else for (let $ = 0; $ < N.length; ++$) N[$] = M + Math.max(_, N[$]);
	if (null !== a && null !== h) {
		const e = Math.min(N.length, T * L);
		switch (h) {
			case "log":
				for (let t = 0; t < e; ++t) N[t] = Math.log(N[t]);
				break;
			case "log10":
				for (let t = 0; t < e; ++t) N[t] = Math.log10(N[t]);
				break;
			case "log10_max_norm": {
				for (let n = 0; n < e; ++n) N[n] = Math.log10(N[n]);
				const t = (p ?? Zi(N)[0]) - 8;
				for (let n = 0; n < e; ++n) N[n] = (Math.max(N[n], t) + 4) / 4;
				break;
			}
			case "dB":
				if (1 === a) (function(e, t = 1, n = 1e-5, s = null) {
					Ru(e, 20, t, n, s);
				})(N, f, m, g);
				else {
					if (2 !== a) throw new Error(`Cannot use log_mel option '${h}' with power ${a}`);
					(function(e, t = 1, n = 1e-10, s = null) {
						Ru(e, 10, t, n, s);
					})(N, f, m, g);
				}
				break;
			default: throw new Error(`log_mel must be one of null, 'log', 'log10', 'log10_max_norm', or 'dB'. Got '${h}'`);
		}
	}
	return z;
}
function Uu(e, t, { periodic: n = !0, frame_length: s = null, center: r = !0 } = {}) {
	const a = n ? e + 1 : e;
	let o;
	switch (t) {
		case "boxcar":
			o = new Float64Array(a).fill(1);
			break;
		case "hann":
		case "hann_window":
			o = Lu(a);
			break;
		case "hamming":
			o = Ou(a, .54);
			break;
		case "povey":
			o = Lu(a).map((e) => Math.pow(e, .85));
			break;
		default: throw new Error(`Unknown window type ${t}.`);
	}
	if (n && (o = o.subarray(0, e)), null === s || e === s) return o;
	if (e > s) throw new Error(`Length of the window (${e}) may not be larger than frame_length (${s})`);
	const i = new Float64Array(s), l = r ? Math.floor((s - e) / 2) : 0;
	return i.set(o, l), i;
}
function Vu(e, t, n) {
	for (let s = 0; s < n.length; ++s) e.setUint8(t + s, n.charCodeAt(s));
}
var qu, ju, Wu, Hu = class {
	constructor(e, t) {
		this.audio = e, this.sampling_rate = t;
	}
	get data() {
		if (Array.isArray(this.audio)) {
			if (0 === this.audio.length) return /* @__PURE__ */ new Float32Array(0);
			if (1 === this.audio.length) return this.audio[0];
			const e = this.audio.reduce((e, t) => e + t.length, 0), t = new Float32Array(e);
			let n = 0;
			for (const s of this.audio) t.set(s, n), n += s.length;
			return t;
		}
		return this.audio;
	}
	toBlob() {
		let e = this.audio;
		return e instanceof Float32Array && (e = [e]), function(e, t) {
			const n = e.reduce((e, t) => e + t.length, 0), s = /* @__PURE__ */ new ArrayBuffer(44), r = new DataView(s);
			return Vu(r, 0, "RIFF"), r.setUint32(4, 36 + 4 * n, !0), Vu(r, 8, "WAVE"), Vu(r, 12, "fmt "), r.setUint32(16, 16, !0), r.setUint16(20, 3, !0), r.setUint16(22, 1, !0), r.setUint32(24, t, !0), r.setUint32(28, 4 * t, !0), r.setUint16(32, 4, !0), r.setUint16(34, 32, !0), Vu(r, 36, "data"), r.setUint32(40, 4 * n, !0), new Blob([s, ...e.map((e) => e.buffer instanceof ArrayBuffer ? new Uint8Array(e.buffer, e.byteOffset, e.byteLength) : e.slice())], { type: "audio/wav" });
		}(e, this.sampling_rate);
	}
	async save(e) {
		return Fu(e, this.toBlob());
	}
}, Qu = class extends Cu {
	constructor(e) {
		super(e);
		const t = this.config.sampling_rate, n = Du(257, this.config.num_mel_bins, 20, Math.floor(t / 2), t, null, "kaldi", !0);
		this.mel_filters = n, this.window = Uu(400, "hann", { periodic: !1 }), this.mean = this.config.mean, this.std = this.config.std;
	}
	async _extract_fbank_features(e, t) {
		return Gu(e, this.window, 400, 160, {
			fft_length: 512,
			power: 2,
			center: !1,
			preemphasis: .97,
			mel_filters: this.mel_filters,
			log_mel: "log",
			mel_floor: 1.192092955078125e-7,
			remove_dc_offset: !0,
			max_num_frames: t,
			transpose: !0
		});
	}
	async _call(e) {
		Tu(e, "ASTFeatureExtractor");
		const t = await this._extract_fbank_features(e, this.config.max_length);
		if (this.config.do_normalize) {
			const e = 2 * this.std, n = t.data;
			for (let t = 0; t < n.length; ++t) n[t] = (n[t] - this.mean) / e;
		}
		return { input_values: t.unsqueeze_(0) };
	}
}, Xu = class extends Cu {
	async _call(e) {
		Tu(e, "EncodecFeatureExtractor"), e instanceof Float64Array && (e = new Float32Array(e));
		const t = this.config.feature_size;
		if (e.length % t !== 0) throw new Error(`The length of the audio data must be a multiple of the number of channels (${t}).`);
		const n = [
			1,
			t,
			e.length / t
		];
		return { input_values: new $l("float32", e, n) };
	}
}, Ju = class extends Cu {
	async _call(e) {
		Tu(e, "ChatterboxFeatureExtractor"), e instanceof Float64Array && (e = new Float32Array(e));
		const t = [1, e.length];
		return { input_values: new $l("float32", e, t) };
	}
}, Yu = class extends Cu {
	constructor(e) {
		super(e), this.mel_filters = Du(this.config.nb_frequency_bins, this.config.feature_size, this.config.frequency_min, this.config.frequency_max, this.config.sampling_rate, null, "htk"), this.mel_filters_slaney = Du(this.config.nb_frequency_bins, this.config.feature_size, this.config.frequency_min, this.config.frequency_max, this.config.sampling_rate, "slaney", "slaney"), this.window = Uu(this.config.fft_window_size, "hann");
	}
	async _get_input_mel(e, t, n, s) {
		let r;
		const a = e.length - t;
		if (a > 0) {
			if ("rand_trunc" !== n) throw new Error(`Truncation strategy "${n}" not implemented`);
			{
				const n = Math.floor(wi.random() * (a + 1));
				e = e.subarray(n, n + t), r = await this._extract_fbank_features(e, this.mel_filters_slaney, this.config.nb_max_samples);
			}
		} else {
			if (a < 0) {
				let n = new Float64Array(t);
				if (n.set(e), "repeat" === s) for (let s = e.length; s < t; s += e.length) n.set(e.subarray(0, Math.min(e.length, t - s)), s);
				else if ("repeatpad" === s) for (let t = e.length; t < -a; t += e.length) n.set(e, t);
				e = n;
			}
			if ("fusion" === n) throw new Error(`Truncation strategy "${n}" not implemented`);
			r = await this._extract_fbank_features(e, this.mel_filters_slaney, this.config.nb_max_samples);
		}
		return r.unsqueeze_(0);
	}
	async _extract_fbank_features(e, t, n = null) {
		return Gu(e, this.window, this.config.fft_window_size, this.config.hop_length, {
			power: 2,
			mel_filters: t,
			log_mel: "dB",
			max_num_frames: n,
			do_pad: !1,
			transpose: !0
		});
	}
	async _call(e, { max_length: t = null } = {}) {
		return Tu(e, "ClapFeatureExtractor"), { input_features: (await this._get_input_mel(e, t ?? this.config.nb_max_samples, this.config.truncation, this.config.padding)).unsqueeze_(0) };
	}
}, Ku = class extends Cu {
	constructor(e) {
		super(e), this.config.mel_filters ??= Du(Math.floor(1 + this.config.n_fft / 2), this.config.feature_size, 0, this.config.sampling_rate / 2, this.config.sampling_rate, "slaney", "slaney");
		const t = Uu(this.config.win_length, "hann", { periodic: !1 });
		this.window = new Float64Array(this.config.n_fft);
		const n = Math.floor((this.config.n_fft - this.config.win_length) / 2);
		this.window.set(t, n);
	}
	async _extract_fbank_features(e) {
		const t = this.config.preemphasis;
		for (let n = (e = new Float64Array(e)).length - 1; n >= 1; --n) e[n] -= t * e[n - 1];
		return await Gu(e, this.window, this.window.length, this.config.hop_length, {
			fft_length: this.config.n_fft,
			power: 2,
			mel_filters: this.config.mel_filters,
			log_mel: "log",
			mel_floor: -1 / 0,
			pad_mode: "constant",
			center: !0,
			transpose: !0,
			mel_offset: 2 ** -24
		});
	}
	async _call(e) {
		Tu(e, "ParakeetFeatureExtractor");
		const t = await this._extract_fbank_features(e), n = Math.floor((e.length + 2 * Math.floor(this.config.n_fft / 2) - this.config.n_fft) / this.config.hop_length), s = t.data;
		s.fill(0, n * t.dims[1]);
		const [r, a] = t.dims, o = new Float64Array(a), i = new Float64Array(a);
		for (let u = 0; u < n; ++u) {
			const e = u * a;
			for (let t = 0; t < a; ++t) {
				const n = s[e + t];
				o[t] += n, i[t] += n * n;
			}
		}
		const l = n > 1 ? n - 1 : 1;
		for (let u = 0; u < a; ++u) {
			const e = o[u] / n, t = (i[u] - n * e * e) / l, r = 1 / (Math.sqrt(t) + 1e-5);
			for (let o = 0; o < n; ++o) {
				const t = o * a + u;
				s[t] = (s[t] - e) * r;
			}
		}
		const c = new BigInt64Array(r);
		return c.fill(1n, 0, n), {
			input_features: t.unsqueeze_(0),
			attention_mask: new $l("int64", c, [1, r])
		};
	}
}, Zu = class extends Ku {
	_apply_dither(e) {
		const t = this.config.dither ?? 0;
		if (t <= 0) return e;
		const n = new fi(e.length);
		for (let s = 0; s < e.length; ++s) e[s] += t * n.gauss();
		return e;
	}
	split_audio(e) {
		const t = this.config.max_audio_clip_s ?? 35, n = this.config.overlap_chunk_second ?? 5, s = this.config.min_energy_window_samples ?? 1600, r = this.config.sampling_rate, a = Math.max(1, Math.round(t * r)), o = Math.max(1, Math.round(n * r));
		if (e.length <= a) return [e];
		const i = [];
		let l = 0;
		const c = e.length;
		for (; l < c;) {
			if (l + a >= c) {
				i.push(e.slice(l, c));
				break;
			}
			const t = Math.max(l, l + a - o), n = Math.min(l + a, c);
			let r;
			r = n <= t ? l + a : this._find_split_point_energy(e, t, n, s), r = Math.max(l + 1, Math.min(r, c)), i.push(e.slice(l, r)), l = r;
		}
		return i;
	}
	_find_split_point_energy(e, t, n, s) {
		const r = n - t;
		if (r <= s) return Math.floor((t + n) / 2);
		let a = 1 / 0, o = t;
		const i = r - s;
		for (let l = 0; l <= i; l += s) {
			let n = 0;
			for (let r = 0; r < s; ++r) {
				const s = e[t + l + r];
				n += s * s;
			}
			n = Math.sqrt(n / s), n < a && (a = n, o = t + l);
		}
		return o;
	}
	async _call(e) {
		Tu(e, "CohereAsrFeatureExtractor");
		const t = new Float64Array(e);
		return this._apply_dither(t), super._call(t);
	}
}, ed = class extends Xu {}, td = class extends Cu {
	constructor(e) {
		super(e);
		const { fft_length: t, feature_size: n, min_frequency: s, max_frequency: r, sampling_rate: a, frame_length: o } = this.config, i = Du(Math.floor(1 + t / 2), n, s, r, a, null, "htk", !1);
		this.mel_filters = i, this.window = Uu(o, "hann");
	}
	async _extract_fbank_features(e, t) {
		return Gu(e, this.window, this.config.frame_length, this.config.hop_length, {
			fft_length: this.config.fft_length,
			center: !1,
			onesided: !0,
			preemphasis: this.config.preemphasis,
			preemphasis_htk_flavor: this.config.preemphasis_htk_flavor,
			mel_filters: this.mel_filters,
			log_mel: "log",
			mel_floor: this.config.mel_floor,
			remove_dc_offset: !1,
			transpose: !0
		});
	}
	async _call(e, { max_length: t = 48e4, truncation: n = !0, padding: s = !0, pad_to_multiple_of: r = 128 } = {}) {
		if (Tu(e, "Gemma3nAudioFeatureExtractor"), n && e.length > t && (e = e.slice(0, t)), s && e.length % r !== 0) {
			const t = r - e.length % r, n = new Float64Array(e.length + t);
			n.set(e), 0 !== this.config.padding_value && n.fill(this.config.padding_value, e.length), e = n;
		}
		const a = await this._extract_fbank_features(e, this.config.max_length), o = rc([1, a.dims[0]], !0);
		return {
			input_features: a.unsqueeze_(0),
			input_features_mask: o
		};
	}
}, nd = class extends td {
	async _extract_fbank_features(e, t) {
		const { frame_length: n, hop_length: s, fft_length: r } = this.config, a = Math.floor(n / 2), o = Math.floor((e.length + a - (n + 1)) / s) + 1;
		return Gu(e, this.window, n, s, {
			fft_length: r,
			center: !0,
			pad_mode: "semicausal",
			onesided: !0,
			preemphasis: this.config.preemphasis,
			preemphasis_htk_flavor: this.config.preemphasis_htk_flavor,
			mel_filters: this.mel_filters,
			log_mel: "log",
			mel_floor: this.config.mel_floor,
			mel_floor_mode: "add",
			remove_dc_offset: !1,
			transpose: !0,
			max_num_frames: o
		});
	}
	async _call(e, t = {}) {
		Tu(e, "Gemma4AudioFeatureExtractor");
		const n = e.length, s = await super._call(e, t), { input_features: r } = s, [, a, o] = r.dims, { frame_length: i, hop_length: l } = this.config, c = Math.floor(i / 2), u = i + 1, d = new Uint8Array(n + c + (t.pad_to_multiple_of ?? 128));
		d.fill(1, c, c + n);
		const _ = new Uint8Array(a);
		for (let p = 0; p < a; ++p) _[p] = d[p * l + u - 1] ? 1 : 0;
		const h = r.data;
		for (let p = 0; p < a; ++p) _[p] || h.fill(0, p * o, (p + 1) * o);
		return s.input_features_mask = new $l("bool", _, [1, a]), s;
	}
}, sd = class extends Cu {
	constructor(e) {
		super(e);
		const { n_fft: t, win_length: n, n_mels: s, sample_rate: r } = e.melspec_kwargs;
		this.mel_filters = Du(Math.floor(1 + t / 2), s, 0, r / 2, r, null, "htk");
		const a = Uu(n, "hann");
		this.window = new Float64Array(t);
		const o = Math.floor((t - n) / 2);
		this.window.set(a, o);
	}
	async _call(e) {
		Tu(e, "GraniteSpeechFeatureExtractor");
		const { n_fft: t, hop_length: n, n_mels: s } = this.config.melspec_kwargs, r = Math.floor(e.length / n) + 1, a = r - r % 2;
		return { input_features: (await Gu(e, this.window, t, n, {
			power: 2,
			mel_filters: this.mel_filters,
			log_mel: "log10_max_norm",
			transpose: !0,
			max_num_frames: a,
			do_pad: !1
		})).view(-1, 2 * s).unsqueeze_(0) };
	}
}, rd = class extends Cu {
	async _call(e) {
		Tu(e, "MoonshineFeatureExtractor"), e instanceof Float64Array && (e = new Float32Array(e));
		const t = [1, e.length];
		return { input_values: new $l("float32", e, t) };
	}
}, ad = class extends Cu {
	async _call(e) {
		Tu(e, "PyAnnoteFeatureExtractor"), e instanceof Float64Array && (e = new Float32Array(e));
		const t = [
			1,
			1,
			e.length
		];
		return { input_values: new $l("float32", e, t) };
	}
	samples_to_frames(e) {
		return (e - this.config.offset) / this.config.step;
	}
	post_process_speaker_diarization(e, t) {
		const n = t / this.samples_to_frames(t) / this.config.sampling_rate, s = [];
		for (const r of e.tolist()) {
			const e = [];
			let t = -1;
			for (let n = 0; n < r.length; ++n) {
				const [s, a] = Zi(Hi(r[n])), [o, i] = [n, n + 1];
				a !== t ? (t = a, e.push({
					id: a,
					start: o,
					end: i,
					score: s
				})) : (e.at(-1).end = i, e.at(-1).score += s);
			}
			s.push(e.map(({ id: e, start: t, end: s, score: r }) => ({
				id: e,
				start: t * n,
				end: s * n,
				confidence: r / (s - t)
			})));
		}
		return s;
	}
}, od = class extends Cu {
	constructor(e) {
		super(e);
		const t = this.config.sampling_rate, n = Du(257, this.config.num_mel_bins, 20, Math.floor(t / 2), t, null, "kaldi", !0);
		this.mel_filters = n, this.window = Uu(400, "povey", { periodic: !1 });
	}
	async _extract_fbank_features(e, t) {
		return Gu(e = e.map((e) => 32768 * e), this.window, 400, 160, {
			fft_length: 512,
			power: 2,
			center: !1,
			preemphasis: .97,
			mel_filters: this.mel_filters,
			log_mel: "log",
			mel_floor: 1.192092955078125e-7,
			remove_dc_offset: !0,
			max_num_frames: t,
			transpose: !0
		});
	}
	async _call(e, { padding: t = !0, pad_to_multiple_of: n = 2, do_normalize_per_mel_bins: s = !0, return_attention_mask: r = !0 } = {}) {
		Tu(e, "SeamlessM4TFeatureExtractor");
		let a, o = await this._extract_fbank_features(e, this.config.max_length);
		if (s) {
			const [e, t] = o.dims, n = o.data;
			for (let s = 0; s < t; ++s) {
				let r = 0;
				for (let l = 0; l < e; ++l) r += n[l * t + s];
				const a = r / e;
				let o = 0;
				for (let l = 0; l < e; ++l) o += (n[l * t + s] - a) ** 2;
				o /= e - 1;
				const i = Math.sqrt(o + 1e-7);
				for (let l = 0; l < e; ++l) {
					const e = l * t + s;
					n[e] = (n[e] - a) / i;
				}
			}
		}
		if (t) {
			const [e, t] = o.dims, s = o.data, i = e % n;
			if (i > 0) {
				const n = new Float32Array(t * (e + i));
				n.set(s), n.fill(this.config.padding_value, s.length);
				const l = e + i;
				o = new $l(o.type, n, [l, t]), r && (a = new $l("int64", new BigInt64Array(l), [1, l]), a.data.fill(1n, 0, e));
			}
		}
		const [i, l] = o.dims, c = this.config.stride;
		if (i % c !== 0) throw new Error(`The number of frames (${i}) must be a multiple of the stride (${c}).`);
		const u = o.view(1, Math.floor(i / c), l * c), d = { input_features: u };
		if (r) {
			const e = u.dims[1], t = new BigInt64Array(e);
			if (a) {
				const e = a.data;
				for (let n = 1, s = 0; n < i; n += c, ++s) t[s] = e[n];
			} else t.fill(1n);
			d.attention_mask = new $l("int64", t, [1, e]);
		}
		return d;
	}
}, id = class extends ed {}, ld = class extends Cu {}, cd = class extends Cu {
	_zero_mean_unit_var_norm(e) {
		const t = e.reduce((e, t) => e + t, 0) / e.length, n = e.reduce((e, n) => e + (n - t) ** 2, 0) / e.length;
		return e.map((e) => (e - t) / Math.sqrt(n + 1e-7));
	}
	async _call(e) {
		Tu(e, "Wav2Vec2FeatureExtractor"), e instanceof Float64Array && (e = new Float32Array(e));
		let t = e;
		this.config.do_normalize && (t = this._zero_mean_unit_var_norm(t));
		const n = [1, t.length];
		return {
			input_values: new $l("float32", t, n),
			attention_mask: new $l("int64", new BigInt64Array(t.length).fill(1n), n)
		};
	}
}, ud = class extends Cu {
	constructor(e) {
		super(e);
		const t = this.config.sampling_rate, n = Du(257, this.config.num_mel_bins, 20, Math.floor(t / 2), t, null, "kaldi", !0);
		this.mel_filters = n, this.window = Uu(400, "hamming", { periodic: !1 }), this.min_num_frames = this.config.min_num_frames;
	}
	async _extract_fbank_features(e) {
		return Gu(e = e.map((e) => 32768 * e), this.window, 400, 160, {
			fft_length: 512,
			power: 2,
			center: !1,
			preemphasis: .97,
			mel_filters: this.mel_filters,
			log_mel: "log",
			mel_floor: 1.192092955078125e-7,
			remove_dc_offset: !0,
			transpose: !0,
			min_num_frames: this.min_num_frames
		});
	}
	async _call(e) {
		Tu(e, "WeSpeakerFeatureExtractor");
		const t = (await this._extract_fbank_features(e)).unsqueeze_(0);
		if (null === this.config.fbank_centering_span) {
			const e = t.mean(1).data, n = t.data, [s, r, a] = t.dims;
			for (let t = 0; t < s; ++t) {
				const s = t * r * a, o = t * a;
				for (let t = 0; t < r; ++t) {
					const r = s + t * a;
					for (let t = 0; t < a; ++t) n[r + t] -= e[o + t];
				}
			}
		}
		return { input_features: t };
	}
}, dd = class extends Cu {
	constructor(e) {
		super(e), this.config.mel_filters ??= Du(Math.floor(1 + this.config.n_fft / 2), this.config.feature_size, 0, 8e3, this.config.sampling_rate, "slaney", "slaney"), this.window = Uu(this.config.n_fft, "hann");
	}
	async _extract_fbank_features(e, { center: t = !0 } = {}) {
		const { n_fft: n, hop_length: s, mel_filters: r, global_log_mel_max: a } = this.config, o = t ? Math.floor(e.length / s) : Math.floor((e.length - n) / s);
		return await Gu(e, this.window, n, s, {
			power: 2,
			mel_filters: r,
			log_mel: "log10_max_norm",
			max_log_mel: a,
			center: t,
			max_num_frames: o,
			do_pad: !1
		});
	}
	async _call(e, { center: t = !0 } = {}) {
		return Tu(e, "VoxtralRealtimeFeatureExtractor"), { input_features: (await this._extract_fbank_features(e, { center: t })).unsqueeze_(0) };
	}
}, _d = class extends Cu {
	constructor(e) {
		super(e), this.config.mel_filters ??= Du(Math.floor(1 + this.config.n_fft / 2), this.config.feature_size, 0, 8e3, this.config.sampling_rate, "slaney", "slaney"), this.window = Uu(this.config.n_fft, "hann");
	}
	async _extract_fbank_features(e) {
		return await Gu(e, this.window, this.config.n_fft, this.config.hop_length, {
			power: 2,
			mel_filters: this.config.mel_filters,
			log_mel: "log10_max_norm",
			max_num_frames: Math.min(Math.floor(e.length / this.config.hop_length), this.config.nb_max_frames)
		});
	}
	async _call(e, { max_length: t = null } = {}) {
		let n;
		Tu(e, "WhisperFeatureExtractor");
		const s = t ?? this.config.n_samples;
		return e.length > s ? (e.length > this.config.n_samples && Ps.warn("Attempting to extract features for audio longer than 30 seconds. If using a pipeline to extract transcript from a long audio clip, remember to specify `chunk_length_s` and/or `stride_length_s`."), n = e.slice(0, s)) : (n = new Float32Array(s), n.set(e)), { input_features: (await this._extract_fbank_features(n)).unsqueeze_(0) };
	}
}, hd = class {
	static async from_pretrained(e, t = {}) {
		const n = await Wi(e, xu, !0, t), s = n.feature_extractor_type, r = Su[s];
		if (!r) throw new Error(`Unknown feature_extractor_type: '${s}'. Please report this at ${bu}.`);
		return new r(n);
	}
}, pd = class extends Eu {
	static tokenizer_class = yu;
	static feature_extractor_class = hd;
	async _call(e, t = null) {
		return {
			...this.tokenizer(e),
			...t ? await this.feature_extractor(t) : {}
		};
	}
}, fd = /* @__PURE__ */ new Set(["ja", "zh"]), md = class extends Eu {
	static tokenizer_class = yu;
	static feature_extractor_class = hd;
	static uses_processor_config = !0;
	get_decoder_prompt_ids(e = "en") {
		const t = [
			"▁",
			"<|startofcontext|>",
			"<|startoftranscript|>",
			"<|emo:undefined|>",
			`<|${e}|>`,
			`<|${e}|>`,
			"<|pnc|>",
			"<|noitn|>",
			"<|notimestamp|>",
			"<|nodiarize|>"
		];
		return this.tokenizer.convert_tokens_to_ids(t);
	}
	static join_chunks(e, t = "en") {
		const n = e.filter((e) => e && e.trim());
		if (0 === n.length) return "";
		const s = fd.has(t) ? "" : " ";
		return [n[0].trimEnd(), ...n.slice(1).map((e) => e.trim())].join(s);
	}
	async _call(e) {
		return await this.feature_extractor(e);
	}
}, gd = {};
if (cs.IS_WEB_ENV) qu = (e, t) => {
	if (!self.OffscreenCanvas) throw new Error("OffscreenCanvas not supported by this environment.");
	return new self.OffscreenCanvas(e, t);
}, Wu = self.createImageBitmap, ju = self.ImageData;
else {
	if (!gd) throw new Error("Unable to load image processing library.");
	Wu = async (e) => {
		const t = (await e.metadata()).channels, { data: n, info: s } = await e.rotate().raw().toBuffer({ resolveWithObject: !0 }), r = new bd(new Uint8ClampedArray(n), s.width, s.height, s.channels);
		return void 0 !== t && t !== s.channels && r.convert(t), r;
	};
}
var wd = {
	0: "nearest",
	1: "lanczos",
	2: "bilinear",
	3: "bicubic",
	4: "box",
	5: "hamming"
}, yd = /* @__PURE__ */ new Map([
	["png", "image/png"],
	["jpg", "image/jpeg"],
	["jpeg", "image/jpeg"],
	["gif", "image/gif"]
]), bd = class e {
	constructor(e, t, n, s) {
		this.data = e, this.width = t, this.height = n, this.channels = s;
	}
	get size() {
		return [this.width, this.height];
	}
	static async read(t) {
		if (t instanceof e) return t;
		if ("string" == typeof t || t instanceof URL) return await this.fromURL(t);
		if (t instanceof Blob) return await this.fromBlob(t);
		if ("undefined" != typeof HTMLCanvasElement && t instanceof HTMLCanvasElement || "undefined" != typeof OffscreenCanvas && t instanceof OffscreenCanvas) return this.fromCanvas(t);
		throw new Error("Unsupported input type: " + typeof t);
	}
	static fromCanvas(t) {
		if (!cs.IS_WEB_ENV) throw new Error("fromCanvas() is only supported in browser environments.");
		const n = t.getContext("2d").getImageData(0, 0, t.width, t.height).data;
		return new e(n, t.width, t.height, 4);
	}
	static async fromURL(e) {
		const t = await Bi(e);
		if (200 !== t.status) throw new Error(`Unable to read image from "${e}" (${t.status} ${t.statusText})`);
		const n = await t.blob();
		return this.fromBlob(n);
	}
	static async fromBlob(e) {
		if (cs.IS_WEB_ENV) {
			const t = await Wu(e), n = qu(t.width, t.height).getContext("2d");
			return n.drawImage(t, 0, 0), new this(n.getImageData(0, 0, t.width, t.height).data, t.width, t.height, 4);
		}
		{
			const t = gd(await e.arrayBuffer());
			return await Wu(t);
		}
	}
	static fromTensor(t, n = "CHW") {
		if (3 !== t.dims.length) throw new Error(`Tensor should have 3 dimensions, but has ${t.dims.length} dimensions.`);
		if ("CHW" === n) t = t.permute(1, 2, 0);
		else if ("HWC" !== n) throw new Error(`Unsupported channel format: ${n}`);
		if (!(t.data instanceof Uint8ClampedArray || t.data instanceof Uint8Array)) throw new Error(`Unsupported tensor type: ${t.type}`);
		switch (t.dims[2]) {
			case 1:
			case 2:
			case 3:
			case 4: return new e(t.data, t.dims[1], t.dims[0], t.dims[2]);
			default: throw new Error(`Unsupported number of channels: ${t.dims[2]}`);
		}
	}
	grayscale() {
		if (1 === this.channels) return this;
		const e = new Uint8ClampedArray(this.width * this.height * 1);
		switch (this.channels) {
			case 3:
			case 4:
				for (let t = 0, n = 0; t < this.data.length; t += this.channels) {
					const s = this.data[t], r = this.data[t + 1], a = this.data[t + 2];
					e[n++] = Math.round(.2989 * s + .587 * r + .114 * a);
				}
				break;
			default: throw new Error(`Conversion failed due to unsupported number of channels: ${this.channels}`);
		}
		return this._update(e, this.width, this.height, 1);
	}
	rgb() {
		if (3 === this.channels) return this;
		const e = new Uint8ClampedArray(this.width * this.height * 3);
		switch (this.channels) {
			case 1:
				for (let t = 0, n = 0; t < this.data.length; ++t) e[n++] = this.data[t], e[n++] = this.data[t], e[n++] = this.data[t];
				break;
			case 4:
				for (let t = 0, n = 0; t < this.data.length; t += 4) e[n++] = this.data[t], e[n++] = this.data[t + 1], e[n++] = this.data[t + 2];
				break;
			default: throw new Error(`Conversion failed due to unsupported number of channels: ${this.channels}`);
		}
		return this._update(e, this.width, this.height, 3);
	}
	rgba() {
		if (4 === this.channels) return this;
		const e = new Uint8ClampedArray(this.width * this.height * 4);
		switch (this.channels) {
			case 1:
				for (let t = 0, n = 0; t < this.data.length; ++t) e[n++] = this.data[t], e[n++] = this.data[t], e[n++] = this.data[t], e[n++] = 255;
				break;
			case 3:
				for (let t = 0, n = 0; t < this.data.length; t += 3) e[n++] = this.data[t], e[n++] = this.data[t + 1], e[n++] = this.data[t + 2], e[n++] = 255;
				break;
			default: throw new Error(`Conversion failed due to unsupported number of channels: ${this.channels}`);
		}
		return this._update(e, this.width, this.height, 4);
	}
	putAlpha(e) {
		if (e.width !== this.width || e.height !== this.height) throw new Error(`Expected mask size to be ${this.width}x${this.height}, but got ${e.width}x${e.height}`);
		if (1 !== e.channels) throw new Error(`Expected mask to have 1 channel, but got ${e.channels}`);
		const t = this.data, n = e.data, s = this.width * this.height;
		if (3 === this.channels) {
			const e = new Uint8ClampedArray(4 * s);
			for (let r = 0, a = 0, o = 0; r < s; ++r) e[o++] = t[a++], e[o++] = t[a++], e[o++] = t[a++], e[o++] = n[r];
			return this._update(e, this.width, this.height, 4);
		}
		if (4 === this.channels) {
			for (let e = 0; e < s; ++e) t[4 * e + 3] = n[e];
			return this;
		}
		throw new Error(`Expected image to have 3 or 4 channels, but got ${this.channels}`);
	}
	async resize(t, n, { resample: s = 2 } = {}) {
		if (this.width === t && this.height === n) return this;
		let r = wd[s] ?? s;
		const a = Ms(t), o = Ms(n);
		if (a && o) return this;
		if (a ? t = n / this.height * this.width : o && (n = t / this.width * this.height), cs.IS_WEB_ENV) {
			const s = this.channels, r = this.toCanvas(), a = qu(t, n).getContext("2d");
			return a.drawImage(r, 0, 0, t, n), new e(a.getImageData(0, 0, t, n).data, t, n, 4).convert(s);
		}
		{
			let e = this.toSharp();
			switch (r) {
				case "box":
				case "hamming": "box" !== r && "hamming" !== r || (Ps.warn(`Resampling method ${r} is not yet supported. Using bilinear instead.`), r = "bilinear");
				case "nearest":
				case "bilinear":
				case "bicubic":
					e = e.affine([
						t / this.width,
						0,
						0,
						n / this.height
					], { interpolator: r });
					break;
				case "lanczos":
					e = e.resize({
						width: t,
						height: n,
						fit: "fill",
						kernel: "lanczos3"
					});
					break;
				default: throw new Error(`Resampling method ${r} is not supported.`);
			}
			return await Wu(e);
		}
	}
	async pad([t, n, s, r]) {
		if (t = Math.max(t, 0), n = Math.max(n, 0), s = Math.max(s, 0), r = Math.max(r, 0), 0 === t && 0 === n && 0 === s && 0 === r) return this;
		if (cs.IS_WEB_ENV) {
			const a = this.channels, o = this.toCanvas(), i = this.width + t + n, l = this.height + s + r, c = qu(i, l).getContext("2d");
			return c.drawImage(o, 0, 0, this.width, this.height, t, s, this.width, this.height), new e(c.getImageData(0, 0, i, l).data, i, l, 4).convert(a);
		}
		{
			const e = this.toSharp().extend({
				left: t,
				right: n,
				top: s,
				bottom: r
			});
			return await Wu(e);
		}
	}
	async crop([t, n, s, r]) {
		if (t = Math.max(t, 0), n = Math.max(n, 0), s = Math.min(s, this.width - 1), r = Math.min(r, this.height - 1), 0 === t && 0 === n && s === this.width - 1 && r === this.height - 1) return this;
		const a = s - t + 1, o = r - n + 1;
		if (cs.IS_WEB_ENV) {
			const s = this.channels, r = this.toCanvas(), i = qu(a, o).getContext("2d");
			return i.drawImage(r, t, n, a, o, 0, 0, a, o), new e(i.getImageData(0, 0, a, o).data, a, o, 4).convert(s);
		}
		{
			const e = this.toSharp().extract({
				left: t,
				top: n,
				width: a,
				height: o
			});
			return await Wu(e);
		}
	}
	async center_crop(t, n) {
		if (this.width === t && this.height === n) return this;
		const s = (this.width - t) / 2, r = (this.height - n) / 2;
		if (cs.IS_WEB_ENV) {
			const a = this.channels, o = this.toCanvas(), i = qu(t, n).getContext("2d");
			let l = 0, c = 0, u = 0, d = 0;
			return s >= 0 ? l = s : u = -s, r >= 0 ? c = r : d = -r, i.drawImage(o, l, c, t, n, u, d, t, n), new e(i.getImageData(0, 0, t, n).data, t, n, 4).convert(a);
		}
		{
			let e = this.toSharp();
			if (s >= 0 && r >= 0) e = e.extract({
				left: Math.floor(s),
				top: Math.floor(r),
				width: t,
				height: n
			});
			else if (s <= 0 && r <= 0) {
				const a = Math.floor(-r), o = Math.floor(-s);
				e = e.extend({
					top: a,
					left: o,
					right: t - this.width - o,
					bottom: n - this.height - a
				});
			} else {
				let a = [0, 0], o = 0;
				r < 0 ? (a[0] = Math.floor(-r), a[1] = n - this.height - a[0]) : o = Math.floor(r);
				let i = [0, 0], l = 0;
				s < 0 ? (i[0] = Math.floor(-s), i[1] = t - this.width - i[0]) : l = Math.floor(s), e = e.extend({
					top: a[0],
					bottom: a[1],
					left: i[0],
					right: i[1]
				}).extract({
					left: l,
					top: o,
					width: t,
					height: n
				});
			}
			return await Wu(e);
		}
	}
	async toBlob(e = "image/png", t = 1) {
		if (!cs.IS_WEB_ENV) throw new Error("toBlob() is only supported in browser environments.");
		return await this.toCanvas().convertToBlob({
			type: e,
			quality: t
		});
	}
	toTensor(e = "CHW") {
		let t = new $l("uint8", new Uint8Array(this.data), [
			this.height,
			this.width,
			this.channels
		]);
		if ("HWC" === e);
		else {
			if ("CHW" !== e) throw new Error(`Unsupported channel format: ${e}`);
			t = t.permute(2, 0, 1);
		}
		return t;
	}
	toCanvas() {
		if (!cs.IS_WEB_ENV) throw new Error("toCanvas() is only supported in browser environments.");
		const e = this.clone().rgba(), t = qu(e.width, e.height), n = new ju(e.data, e.width, e.height);
		return t.getContext("2d").putImageData(n, 0, 0), t;
	}
	split() {
		const { data: t, width: n, height: s, channels: r } = this, a = t.constructor, o = t.length / r, i = Array.from({ length: r }, () => new a(o));
		for (let e = 0; e < o; ++e) {
			const n = r * e;
			for (let s = 0; s < r; ++s) i[s][e] = t[n + s];
		}
		return i.map((t) => new e(t, n, s, 1));
	}
	_update(e, t, n, s = null) {
		return this.data = e, this.width = t, this.height = n, null !== s && (this.channels = s), this;
	}
	clone() {
		return new e(this.data.slice(), this.width, this.height, this.channels);
	}
	convert(e) {
		if (this.channels === e) return this;
		switch (e) {
			case 1:
				this.grayscale();
				break;
			case 3:
				this.rgb();
				break;
			case 4:
				this.rgba();
				break;
			default: throw new Error(`Conversion failed due to unsupported number of channels: ${this.channels}`);
		}
		return this;
	}
	async save(e) {
		if (cs.IS_WEB_ENV) {
			if (cs.IS_WEBWORKER_ENV) throw new Error("Unable to save an image from a Web Worker.");
			const t = e.split(".").pop().toLowerCase(), n = yd.get(t) ?? "image/png";
			return Fu(e, await this.toBlob(n));
		}
		if (!cs.IS_FS_AVAILABLE) throw new Error("Unable to save the image because filesystem is disabled in this environment.");
		await this.toSharp().toFile(e);
	}
	toSharp() {
		if (cs.IS_WEB_ENV) throw new Error("toSharp() is only supported in server-side environments.");
		return gd(this.data, { raw: {
			width: this.width,
			height: this.height,
			channels: this.channels
		} });
	}
}, xd = bd.read.bind(bd);
function vd(e, t, n, s, r) {
	const a = s * n ** 2, o = Math.sqrt(a / (e * t)), i = r * n;
	let l = Math.floor(o * e / i) * i, c = Math.floor(o * t / i) * i;
	if (0 === l && 0 === c) throw new Error(`Attempting to resize to a 0 x 0 image. Resized height should be divisible by \`pooling_kernel_size * patch_size\`=${i}.`);
	const u = Math.floor(s / r ** 2) * i;
	return 0 === l ? (l = i, c = Math.min(Math.floor(t / e) * i, u)) : 0 === c && (c = i, l = Math.min(Math.floor(e / t) * i, u)), [l, c];
}
function Md(e, t, n, s, r, a, o) {
	const i = Math.floor(t / r), l = Math.floor(n / r), c = i * l, u = r * r * s, d = new Float32Array(a * u);
	let _ = 0;
	for (let f = 0; f < i; ++f) for (let t = 0; t < l; ++t) for (let a = 0; a < r; ++a) {
		const o = (f * r + a) * n * s + t * r * s;
		for (let t = 0; t < r; ++t) {
			const n = o + t * s;
			for (let t = 0; t < s; ++t) d[_++] = e[n + t];
		}
	}
	const h = new BigInt64Array(2 * a).fill(-1n);
	let p = 0;
	for (let f = 0; f < i; ++f) for (let e = 0; e < l; ++e) h[p++] = BigInt(e), h[p++] = BigInt(f);
	return {
		patches: new $l("float32", d, [a, u]),
		positions: new $l("int64", h, [a, 2]),
		num_soft_tokens: Math.floor(c / o ** 2)
	};
}
var kd = class extends bs {
	constructor(e) {
		super(), this.config = e, this.patch_size = e.patch_size ?? 16, this.max_soft_tokens = e.max_soft_tokens ?? 280, this.pooling_kernel_size = e.pooling_kernel_size ?? 3, this.resample = e.resample ?? 3, this.rescale_factor = e.rescale_factor ?? 1 / 255, this.do_rescale = e.do_rescale ?? !0, this.do_resize = e.do_resize ?? !0, this.do_convert_rgb = e.do_convert_rgb ?? !0;
	}
	async _call(e) {
		Array.isArray(e) || (e = [e]);
		const { patch_size: t, pooling_kernel_size: n } = this, s = this.max_soft_tokens * n ** 2, r = [], a = [], o = [];
		for (let i of e) {
			if (this.do_convert_rgb && (i = i.rgb()), this.do_resize) {
				const [e, r] = vd(i.height, i.width, t, s, n);
				e === i.height && r === i.width || (i = await i.resize(r, e, { resample: this.resample }));
			}
			const e = Float32Array.from(i.data);
			if (this.do_rescale) for (let t = 0; t < e.length; ++t) e[t] *= this.rescale_factor;
			const { patches: l, positions: c, num_soft_tokens: u } = Md(e, i.height, i.width, i.channels, t, s, n);
			r.push(l), a.push(c), o.push(u);
		}
		return {
			pixel_values: Kl(r, 0),
			image_position_ids: Kl(a, 0),
			num_soft_tokens_per_image: o
		};
	}
}, Ed = class extends Eu {
	static uses_processor_config = !0;
	static uses_chat_template_file = !0;
	constructor(e, t, n) {
		super(e, t, n), this.audio_ms_per_token = this.config.audio_ms_per_token ?? 40, this.audio_seq_length = this.config.audio_seq_length ?? 750, this.image_seq_length = this.config.image_seq_length ?? 280;
		const { audio_token: s, boa_token: r, eoa_token: a, image_token: o, boi_token: i, eoi_token: l } = this.tokenizer.config;
		this.audio_token = s, this.boa_token = r, this.eoa_token = a, this.image_token = o, this.boi_token = i, this.eoi_token = l;
	}
	static async from_pretrained(e, t = {}) {
		const [n, s, r] = await Promise.all([
			Wi(e, Mu, !0, t),
			yu.from_pretrained(e, t),
			ji(e, ku, !1, t)
		]), a = { tokenizer: s };
		return n.image_processor && (a.image_processor = new kd(n.image_processor)), n.feature_extractor && (a.feature_extractor = new nd(n.feature_extractor)), new this(n, a, r);
	}
	_compute_audio_num_tokens(e, t) {
		const n = Math.round(20 * t / 1e3), s = Math.round(10 * t / 1e3), r = Math.floor(n / 2);
		let a = Math.floor((e + r - n - 1) / s) + 1;
		if (a <= 0) return 0;
		for (let o = 0; o < 2; ++o) a = Math.floor((a - 1) / 2) + 1;
		return Math.min(a, this.audio_seq_length);
	}
	async _call(e, t = null, n = null, s = {}) {
		let r, a;
		if ("string" == typeof e && (e = [e]), t) {
			r = await this.image_processor(t, s);
			const n = r.num_soft_tokens_per_image;
			let a = 0;
			e = e.map((e) => e.replaceAll(this.image_token, () => `\n\n${this.boi_token}${this.image_token.repeat(n[a++])}${this.eoi_token}\n\n`));
		}
		if (n) {
			const t = Array.isArray(n) ? n : [n];
			a = await this.feature_extractor(t[0], s);
			const r = this.feature_extractor.config.sampling_rate ?? 16e3;
			let o = 0;
			e = e.map((e) => e.replaceAll(this.audio_token, () => `\n\n${this.boa_token}${this.audio_token.repeat(this._compute_audio_num_tokens(t[o++].length, r))}${this.eoa_token}\n\n`));
		}
		return {
			...this.tokenizer(e, s),
			...r,
			...a
		};
	}
}, Ad = class extends bs {
	constructor(e) {
		super(), this.config = e, this.frame_processor = new kd(e), this.max_frames = e.max_frames ?? 32, this.overflow_strategy = e.overflow_strategy ?? "uniform";
	}
	sample_frames(e) {
		const t = e.length, { max_frames: n } = this;
		if (t <= n) return e;
		if ("truncate" === this.overflow_strategy) return e.slice(0, n);
		const s = n > 1 ? (t - 1) / (n - 1) : 0;
		return Array.from({ length: n }, (r, a) => e[a > 0 && a === n - 1 ? t - 1 : Math.floor(a * s)]);
	}
	async _call(e) {
		Array.isArray(e) || (e = [e]);
		const t = e.map((e) => this.sample_frames(e.frames.map((e) => e.image))), { pixel_values: n, image_position_ids: s, num_soft_tokens_per_image: r } = await this.frame_processor(t.flat());
		let a = 0;
		return {
			pixel_values_videos: n,
			video_position_ids: s,
			num_frames_per_video: t.map((e) => e.length),
			num_soft_tokens_per_video: t.map((e) => r[(a += e.length) - 1])
		};
	}
};
function Cd(e, t) {
	return Array.isArray(e) ? e.every((e) => Array.isArray(e)) ? e : t ? [e] : e.map((e) => [e]) : [[e]];
}
function Td(e, t, n) {
	let s = 0;
	if (e = e.map((e) => e.replaceAll(t, () => n[s++] ?? "")), s !== n.length) throw new Error(`Found ${s} ${t} tokens in the text, but ${n.length} inputs were passed.`);
	return e;
}
var Sd = class extends Ed {
	constructor(e, t, n) {
		super(e, t, n), this.video_token = this.tokenizer.config.video_token, this.video_processor = e.video_processor && new Ad(e.video_processor);
	}
	async _call(e, t = null, n = null, s = null, r = {}) {
		const a = [
			[this.image_token, t && Cd(t, !0)],
			[this.video_token, s && Cd(s, !1)],
			[this.audio_token, n && Cd(n, !1)]
		];
		if (null == e) {
			const t = a.filter(([, e]) => e), n = t[0]?.[1].length;
			if (t.some(([, e]) => e.length !== n)) throw new Error("Received a different number of samples per modality.");
			e = Array.from({ length: n }, (e, n) => t.flatMap(([e, t]) => Array(t[n].length).fill(e)).join(" "));
		} else "string" == typeof e && (e = [e]);
		const [o, i, l] = a.map(([, e]) => e?.flat()), c = o && await this.image_processor(o), u = i && await this.video_processor(i), d = l && await this._process_audio(l), { image_token: _, video_token: h, audio_token: p, boi_token: f, eoi_token: m, boa_token: g, eoa_token: w } = this, y = {
			[_]: c?.num_soft_tokens_per_image.map((e) => f + _.repeat(e) + m),
			[h]: u?.num_soft_tokens_per_video.map((e, t) => (f + h.repeat(e) + m).repeat(u.num_frames_per_video[t])),
			[p]: d?.num_soft_tokens_per_audio.map((e) => g + p.repeat(e) + w)
		};
		for (const [b, x] of Object.entries(y)) e = Td(e, b, x ?? []);
		return {
			...this.tokenizer(e, {
				padding: !0,
				...r
			}),
			...c,
			...u,
			...d
		};
	}
	async _process_audio(e) {
		const t = [];
		for (const o of e) t.push(await this.feature_extractor(o));
		const n = Math.max(...t.map((e) => e.input_features.dims[1])), s = t[0].input_features.dims[2], r = new Float32Array(e.length * n * s), a = new Uint8Array(e.length * n);
		return t.forEach((e, t) => {
			r.set(e.input_features.data, t * n * s), a.set(e.input_features_mask.data, t * n);
		}), {
			input_features: new $l("float32", r, [
				e.length,
				n,
				s
			]),
			input_features_mask: new $l("bool", a, [e.length, n]),
			num_soft_tokens_per_audio: t.map(({ input_features_mask: { data: e } }) => {
				let t = 0;
				for (let n = 0; n < e.length; n += 4) t += Number(e[n]);
				return t;
			})
		};
	}
};
function Fd(e, t, n = 0, s = null) {
	const r = e / t;
	let a = function(e) {
		const t = Math.round(e);
		return Math.abs(e) % 1 == .5 ? t % 2 == 0 ? t : t - 1 : t;
	}(r) * t;
	return null !== s && a > s && (a = Math.floor(r) * t), a < n && (a = Math.ceil(r) * t), a;
}
function Pd([e, t], n) {
	return [Math.max(Math.floor(e / n), 1) * n, Math.max(Math.floor(t / n), 1) * n];
}
function Id([e, t, n, s]) {
	return [
		e - n / 2,
		t - s / 2,
		e + n / 2,
		t + s / 2
	];
}
function Od(e, t = .5, n = null, s = !1) {
	const r = e.logits, a = e.pred_boxes, [o, i, l] = r.dims;
	if (null !== n && n.length !== o) throw Error("Make sure that you pass in as many target sizes as the batch dimension of the logits");
	let c = [];
	for (let u = 0; u < o; ++u) {
		let e = null !== n ? n[u] : null, o = {
			boxes: [],
			classes: [],
			scores: []
		}, d = r[u], _ = a[u];
		for (let n = 0; n < i; ++n) {
			let r, a = d[n], i = [];
			if (s) {
				r = a.sigmoid().data;
				for (let e = 0; e < r.length; ++e) r[e] > t && i.push(e);
			} else {
				let e = Zi(a.data)[1];
				if (e === l - 1) continue;
				if (r = Hi(a.data), r[e] < t) continue;
				i.push(e);
			}
			for (const t of i) {
				let s = _[n].data;
				s = Id(s), null !== e && (s = s.map((t, n) => t * e[(n + 1) % 2])), o.boxes.push(s), o.classes.push(t), o.scores.push(r[t]);
			}
		}
		c.push(o);
	}
	return c;
}
function Ld(e, t = null) {
	const n = e.logits, s = n.dims[0];
	if (null !== t && t.length !== s) throw Error("Make sure that you pass in as many target sizes as the batch dimension of the logits");
	const r = [];
	for (let a = 0; a < s; ++a) {
		const e = null !== t ? t[a] : null;
		let s = n[a];
		null !== e && (s = Dl(s, e, "bilinear", !1));
		const [o, i] = e ?? s.dims.slice(-2), l = new $l("int32", new Int32Array(o * i), [o, i]), c = s[0].data, u = l.data;
		for (let t = 1; t < s.dims[0]; ++t) {
			const e = s[t].data;
			for (let n = 0; n < e.length; ++n) e[n] > c[n] && (c[n] = e[n], u[n] = t);
		}
		const d = new Array(s.dims[0]);
		for (let t = 0; t < u.length; ++t) {
			const e = u[t];
			d[e] = e;
		}
		const _ = d.filter((e) => void 0 !== e);
		r.push({
			segmentation: l,
			labels: _
		});
	}
	return r;
}
function zd(e, t, n, s) {
	const r = [], a = [], o = [];
	for (let i = 0; i < e.dims[0]; ++i) {
		const l = e[i], c = t[i], u = Zi(l.data)[1];
		if (u === s) continue;
		const d = Hi(l.data)[u];
		d > n && (r.push(c), a.push(d), o.push(u));
	}
	return [
		r,
		a,
		o
	];
}
function Nd(e, t, n, s = .5, r = .8) {
	const a = [];
	let o = 0, i = 0;
	const l = t[n].data;
	for (let u = 0; u < e.length; ++u) e[u] === n && (a.push(u), ++o), l[u] >= s && ++i;
	let c = o > 0 && i > 0;
	return c && (c = o / i > r), [c, a];
}
function $d(e, t, n, s, r, a = null, o = null) {
	const [i, l] = o ?? e[0].dims, c = new $l("int32", new Int32Array(i * l), [i, l]), u = [];
	if (null !== o) for (let f = 0; f < e.length; ++f) e[f] = Dl(e[f], o, "bilinear", !1);
	const d = new Int32Array(e[0].data.length), _ = new Float32Array(e[0].data.length);
	for (let f = 0; f < e.length; ++f) {
		let n = t[f];
		const s = e[f].data;
		for (let e = 0; e < s.length; ++e) s[e] *= n, s[e] > _[e] && (d[e] = f, _[e] = s[e]);
	}
	let h = 0;
	const p = c.data;
	for (let f = 0; f < n.length; ++f) {
		const a = n[f], [o, i] = Nd(d, e, f, s, r);
		if (o) {
			++h;
			for (const e of i) p[e] = h;
			u.push({
				id: h,
				label_id: a,
				score: t[f]
			});
		}
	}
	return [c, u];
}
function Bd(e, t, n = 28, s = 3136, r = 1003520, a = 1) {
	if (e < n || t < n) {
		const s = Math.max(n / e, n / t);
		e = Math.round(e * s), t = Math.round(t * s);
	}
	if (Math.max(e, t) / Math.min(e, t) > 200) throw new Error("absolute aspect ratio must be smaller than 200, got " + Math.max(e, t) / Math.min(e, t));
	let o = Math.round(e / n) * n, i = Math.round(t / n) * n;
	if (a * o * i > r) {
		const s = Math.sqrt(a * e * t / r);
		o = Math.max(n, Math.floor(e / s / n) * n), i = Math.max(n, Math.floor(t / s / n) * n);
	} else if (a * o * i < s) {
		const r = Math.sqrt(s / (a * e * t));
		o = Math.ceil(e * r / n) * n, i = Math.ceil(t * r / n) * n;
	}
	return [i, o];
}
function Dd(e, t = .5, n = .5, s = .8, r = null, a = null) {
	null === r && (Ps.warn("`label_ids_to_fuse` unset. No instance will be fused."), r = /* @__PURE__ */ new Set());
	const o = e.class_queries_logits ?? e.logits, i = (e.masks_queries_logits ?? e.pred_masks).sigmoid();
	let [l, c, u] = o.dims;
	if (u -= 1, null !== a && a.length !== l) throw Error("Make sure that you pass in as many target sizes as the batch dimension of the logits");
	let d = [];
	for (let _ = 0; _ < l; ++_) {
		let e = null !== a ? a[_] : null, l = o[_], c = i[_], [h, p, f] = zd(l, c, t, u);
		if (0 === f.length) {
			let [t, n] = e ?? c.dims.slice(-2), s = new $l("int32", new Int32Array(t * n).fill(-1), [t, n]);
			d.push({
				segmentation: s,
				segments_info: []
			});
			continue;
		}
		let [m, g] = $d(h, p, f, n, s, r, e);
		d.push({
			segmentation: m,
			segments_info: g
		});
	}
	return d;
}
function Rd(e, t = .5, n = null) {
	throw new Error("`post_process_instance_segmentation` is not yet implemented.");
}
var Gd = class extends bs {
	constructor(e) {
		super(), this.image_mean = e.image_mean ?? e.mean, this.image_std = e.image_std ?? e.std, this.resample = e.resample ?? 2, this.do_rescale = e.do_rescale ?? !0, this.rescale_factor = e.rescale_factor ?? 1 / 255, this.do_normalize = e.do_normalize, this.do_thumbnail = e.do_thumbnail, this.size = e.size ?? e.image_size, this.do_resize = e.do_resize ?? void 0 !== this.size, this.size_divisibility = e.size_divisibility ?? e.size_divisor, this.do_center_crop = e.do_center_crop, this.crop_size = e.crop_size, this.do_convert_rgb = e.do_convert_rgb ?? !0, this.do_crop_margin = e.do_crop_margin, this.pad_size = e.pad_size, this.do_pad = e.do_pad, this.min_pixels = e.min_pixels, this.max_pixels = e.max_pixels, this.do_pad && !this.pad_size && !this.size_divisibility && this.size && void 0 !== this.size.width && void 0 !== this.size.height && (this.pad_size = this.size), this.do_flip_channel_order = e.do_flip_channel_order ?? !1, this.config = e;
	}
	async thumbnail(e, t, n = 2) {
		const s = e.height, r = e.width, a = t.height, o = t.width;
		let i = Math.min(s, a), l = Math.min(r, o);
		return i === s && l === r ? e : (s > r ? l = Math.floor(r * i / s) : r > s && (i = Math.floor(s * l / r)), await e.resize(l, i, { resample: n }));
	}
	async crop_margin(e, t = 200) {
		const n = e.clone().grayscale(), s = Ki(n.data)[0], r = Zi(n.data)[0] - s;
		if (0 === r) return e;
		const a = t / 255;
		let o = n.width, i = n.height, l = 0, c = 0;
		const u = n.data;
		for (let d = 0; d < n.height; ++d) {
			const e = d * n.width;
			for (let t = 0; t < n.width; ++t) (u[e + t] - s) / r < a && (o = Math.min(o, t), i = Math.min(i, d), l = Math.max(l, t), c = Math.max(c, d));
		}
		return await e.crop([
			o,
			i,
			l,
			c
		]);
	}
	pad_image(e, t, n, { mode: s = "constant", center: r = !1, constant_values: a = 0 } = {}) {
		const [o, i, l] = t;
		let c, u;
		if ("number" == typeof n ? (c = n, u = n) : "square" === n ? c = u = Math.max(o, i) : (c = n.width, u = n.height), c !== i || u !== o) {
			const n = new Float32Array(c * u * l);
			if (Array.isArray(a)) for (let e = 0; e < n.length; ++e) n[e] = a[e % l];
			else 0 !== a && n.fill(a);
			const [d, _] = r ? [Math.floor((c - i) / 2), Math.floor((u - o) / 2)] : [0, 0];
			for (let t = 0; t < o; ++t) {
				const s = (t + _) * c, r = t * i;
				for (let t = 0; t < i; ++t) {
					const a = (s + t + d) * l, o = (r + t) * l;
					for (let t = 0; t < l; ++t) n[a + t] = e[o + t];
				}
			}
			if ("symmetric" === s) {
				if (r) throw new Error("`center` padding is not supported when `mode` is set to `symmetric`.");
				const t = o - 1, s = i - 1;
				for (let r = 0; r < u; ++r) {
					const a = r * c, u = Cs(r, t) * i;
					for (let t = 0; t < c; ++t) {
						if (r < o && t < i) continue;
						const c = (a + t) * l, d = (u + Cs(t, s)) * l;
						for (let t = 0; t < l; ++t) n[c + t] = e[d + t];
					}
				}
			}
			e = n, t = [
				u,
				c,
				l
			];
		}
		return [e, t];
	}
	rescale(e) {
		for (let t = 0; t < e.length; ++t) e[t] = this.rescale_factor * e[t];
	}
	get_resize_output_image_size(e, t) {
		const [n, s] = e.size;
		let r, a;
		if (this.do_thumbnail) {
			const { height: e, width: n } = t;
			r = Math.min(e, n);
		} else Number.isInteger(t) ? (r = t, a = this.config.max_size ?? r) : void 0 !== t && (r = t.shortest_edge, a = t.longest_edge);
		if (void 0 !== r || void 0 !== a) {
			const e = void 0 === r ? 1 : Math.max(r / n, r / s), t = n * e, o = s * e, i = void 0 === a ? 1 : Math.min(a / t, a / o);
			let l = Math.floor(Number((t * i).toFixed(2))), c = Math.floor(Number((o * i).toFixed(2)));
			return void 0 !== this.size_divisibility && ([l, c] = Pd([l, c], this.size_divisibility)), [l, c];
		}
		if (void 0 !== t && void 0 !== t.width && void 0 !== t.height) {
			let e = t.width, r = t.height;
			if (this.config.keep_aspect_ratio && this.config.ensure_multiple_of) {
				let t = r / s, a = e / n;
				Math.abs(1 - a) < Math.abs(1 - t) ? t = a : a = t, r = Fd(t * s, this.config.ensure_multiple_of), e = Fd(a * n, this.config.ensure_multiple_of);
			}
			return [e, r];
		}
		if (void 0 !== this.size_divisibility) return Pd([n, s], this.size_divisibility);
		throw new Error(`Could not resize image due to unsupported \`this.size\` option in config: ${JSON.stringify(t)}`);
	}
	async resize(e) {
		const [t, n] = this.get_resize_output_image_size(e, this.size);
		return await e.resize(t, n, { resample: this.resample });
	}
	async preprocess(e, { do_normalize: t = null, do_pad: n = null, do_convert_rgb: s = null, do_convert_grayscale: r = null, do_flip_channel_order: a = null } = {}) {
		this.do_crop_margin && (e = await this.crop_margin(e));
		const [o, i] = e.size;
		if (s ?? this.do_convert_rgb ? e = e.rgb() : r && (e = e.grayscale()), this.do_resize && (e = await this.resize(e)), this.do_thumbnail && (e = await this.thumbnail(e, this.size, this.resample)), this.do_center_crop) {
			let t, n;
			Number.isInteger(this.crop_size) ? (t = this.crop_size, n = this.crop_size) : (t = this.crop_size.width, n = this.crop_size.height), e = await e.center_crop(t, n);
		}
		const l = [e.height, e.width];
		let c = Float32Array.from(e.data), u = [
			e.height,
			e.width,
			e.channels
		];
		if (this.do_rescale && this.rescale(c), t ?? this.do_normalize) {
			let t = this.image_mean;
			Array.isArray(this.image_mean) || (t = new Array(e.channels).fill(t));
			let n = this.image_std;
			if (Array.isArray(this.image_std) || (n = new Array(e.channels).fill(n)), t.length !== e.channels || n.length !== e.channels) throw new Error(`When set to arrays, the length of \`image_mean\` (${t.length}) and \`image_std\` (${n.length}) must match the number of channels in the image (${e.channels}).`);
			for (let s = 0; s < c.length; s += e.channels) for (let r = 0; r < e.channels; ++r) c[s + r] = (c[s + r] - t[r]) / n[r];
		}
		if (n ?? this.do_pad) {
			if (this.pad_size) {
				const t = this.pad_image(c, [
					e.height,
					e.width,
					e.channels
				], this.pad_size);
				[c, u] = t;
			} else if (this.size_divisibility) {
				const e = Math.ceil(u[1] / this.size_divisibility) * this.size_divisibility, t = Math.ceil(u[0] / this.size_divisibility) * this.size_divisibility;
				[c, u] = this.pad_image(c, u, {
					width: e,
					height: t
				});
			}
		}
		if (a ?? this.do_flip_channel_order) {
			if (3 !== u[2]) throw new Error("Flipping channel order is only supported for RGB images.");
			for (let e = 0; e < c.length; e += 3) {
				const t = c[e];
				c[e] = c[e + 2], c[e + 2] = t;
			}
		}
		return {
			original_size: [i, o],
			reshaped_input_size: l,
			pixel_values: new $l("float32", c, u).permute(2, 0, 1)
		};
	}
	async _call(e, ...t) {
		Array.isArray(e) || (e = [e]);
		const n = await Promise.all(e.map((e) => this.preprocess(e)));
		return {
			pixel_values: Kl(n.map((e) => e.pixel_values), 0),
			original_sizes: n.map((e) => e.original_size),
			reshaped_input_sizes: n.map((e) => e.reshaped_input_size)
		};
	}
	static async from_pretrained(e, t = {}) {
		return new this(await Wi(e, vu, !0, t));
	}
}, Ud = {};
Vn(Ud, {
	BeitFeatureExtractor: () => Vd,
	BitImageProcessor: () => qd,
	CHMv2ImageProcessor: () => Wd,
	CLIPFeatureExtractor: () => Qd,
	CLIPImageProcessor: () => Hd,
	ChineseCLIPFeatureExtractor: () => jd,
	ConvNextFeatureExtractor: () => Jd,
	ConvNextImageProcessor: () => Xd,
	DINOv3ViTImageProcessor: () => t_,
	DPTFeatureExtractor: () => a_,
	DPTImageProcessor: () => r_,
	DeiTFeatureExtractor: () => Kd,
	DeiTImageProcessor: () => Yd,
	DetrFeatureExtractor: () => e_,
	DetrImageProcessor: () => Zd,
	DonutFeatureExtractor: () => s_,
	DonutImageProcessor: () => n_,
	EfficientNetImageProcessor: () => o_,
	GLPNFeatureExtractor: () => u_,
	Gemma3ImageProcessor: () => i_,
	Gemma4ImageProcessor: () => kd,
	Glm46VImageProcessor: () => c_,
	GroundingDinoImageProcessor: () => d_,
	Idefics3ImageProcessor: () => __,
	ImageFeatureExtractor: () => Gd,
	ImageProcessor: () => Gd,
	JinaCLIPImageProcessor: () => p_,
	Lfm2VlImageProcessor: () => w_,
	Lfm3VlImageProcessor: () => y_,
	LlavaOnevisionImageProcessor: () => b_,
	Mask2FormerImageProcessor: () => M_,
	MaskFormerFeatureExtractor: () => v_,
	MaskFormerImageProcessor: () => x_,
	MobileNetV1FeatureExtractor: () => E_,
	MobileNetV1ImageProcessor: () => k_,
	MobileNetV2FeatureExtractor: () => C_,
	MobileNetV2ImageProcessor: () => A_,
	MobileNetV3FeatureExtractor: () => S_,
	MobileNetV3ImageProcessor: () => T_,
	MobileNetV4FeatureExtractor: () => P_,
	MobileNetV4ImageProcessor: () => F_,
	MobileViTFeatureExtractor: () => O_,
	MobileViTImageProcessor: () => I_,
	NougatImageProcessor: () => L_,
	OwlViTFeatureExtractor: () => N_,
	OwlViTImageProcessor: () => z_,
	Owlv2ImageProcessor: () => $_,
	Phi3VImageProcessor: () => V_,
	PixtralImageProcessor: () => q_,
	PvtImageProcessor: () => j_,
	Qwen2VLImageProcessor: () => l_,
	RTDetrImageProcessor: () => W_,
	Sam2ImageProcessor: () => H_,
	Sam3ImageProcessor: () => H_,
	SamImageProcessor: () => H_,
	SapiensFeatureExtractor: () => X_,
	SapiensImageProcessor: () => Q_,
	SegformerFeatureExtractor: () => Y_,
	SegformerImageProcessor: () => J_,
	SiglipImageProcessor: () => K_,
	SmolVLMImageProcessor: () => __,
	Swin2SRImageProcessor: () => Z_,
	VLMImageProcessor: () => h_,
	ViTFeatureExtractor: () => th,
	ViTImageProcessor: () => eh,
	VitMatteImageProcessor: () => nh,
	VitPoseImageProcessor: () => sh,
	YolosFeatureExtractor: () => ah,
	YolosImageProcessor: () => rh
});
var Vd = class extends Gd {}, qd = class extends Gd {}, jd = class extends Gd {}, Wd = class extends Gd {}, Hd = class extends Gd {}, Qd = class extends Hd {}, Xd = class extends Gd {
	constructor(e) {
		super(e), this.crop_pct = this.config.crop_pct ?? .875;
	}
	async resize(e) {
		const t = this.size?.shortest_edge;
		if (void 0 === t) throw new Error("Size dictionary must contain 'shortest_edge' key.");
		if (t < 384) {
			const n = Math.floor(t / this.crop_pct), [s, r] = this.get_resize_output_image_size(e, { shortest_edge: n });
			e = await e.resize(s, r, { resample: this.resample }), e = await e.center_crop(t, t);
		} else e = await e.resize(t, t, { resample: this.resample });
		return e;
	}
}, Jd = class extends Xd {}, Yd = class extends Gd {}, Kd = class extends Yd {}, Zd = class extends Gd {
	async _call(e) {
		const t = await super._call(e), n = rc([
			t.pixel_values.dims[0],
			64,
			64
		], 1n);
		return {
			...t,
			pixel_mask: n
		};
	}
	post_process_object_detection(...e) {
		return Od(...e);
	}
	post_process_panoptic_segmentation(...e) {
		return Dd(...e);
	}
	post_process_instance_segmentation(...e) {
		return Rd(...e);
	}
}, e_ = class extends Zd {}, t_ = class extends Gd {}, n_ = class extends Gd {
	pad_image(e, t, n, s = {}) {
		const [r, a, o] = t;
		let i = this.image_mean;
		Array.isArray(this.image_mean) || (i = new Array(o).fill(i));
		let l = this.image_std;
		Array.isArray(l) || (l = new Array(o).fill(i));
		const c = i.map((e, t) => -e / l[t]);
		return super.pad_image(e, t, n, {
			center: !0,
			constant_values: c,
			...s
		});
	}
}, s_ = class extends n_ {}, r_ = class extends Gd {}, a_ = class extends r_ {}, o_ = class extends Gd {
	constructor(e) {
		super(e), this.include_top = this.config.include_top ?? !0, this.include_top && (this.image_std = this.image_std.map((e) => e * e));
	}
}, i_ = class extends Gd {}, l_ = class extends Gd {
	constructor(e) {
		super(e), this.min_pixels = e.min_pixels ?? e.size?.shortest_edge, this.max_pixels = e.max_pixels ?? e.size?.longest_edge, this.patch_size = e.patch_size, this.merge_size = e.merge_size;
	}
	get_resize_output_image_size(e, t) {
		const n = this.patch_size * this.merge_size;
		return Bd(e.height, e.width, n, this.min_pixels, this.max_pixels);
	}
	async _call(e, ...t) {
		const { pixel_values: n, original_sizes: s, reshaped_input_sizes: r } = await super._call(e, ...t);
		let a = n;
		const { temporal_patch_size: o, merge_size: i, patch_size: l } = this.config;
		1 === a.dims[0] && (a = Yl(Array.from({ length: o }, () => a), 0));
		const c = a.dims[0] / o, u = a.dims[1], d = Math.floor(a.dims[2] / l), _ = Math.floor(a.dims[3] / l);
		return {
			pixel_values: a.view(c, o, u, Math.floor(d / i), i, l, Math.floor(_ / i), i, l).permute(0, 3, 6, 4, 7, 2, 1, 5, 8).view(c * d * _, u * o * l * l),
			image_grid_thw: new $l("int64", [
				c,
				d,
				_
			], [1, 3]),
			original_sizes: s,
			reshaped_input_sizes: r
		};
	}
}, c_ = class extends l_ {
	get_resize_output_image_size(e, t) {
		const n = this.patch_size * this.merge_size, s = this.config.temporal_patch_size ?? 2;
		return Bd(e.height, e.width, n, this.min_pixels, this.max_pixels, s);
	}
}, u_ = class extends Gd {}, d_ = class extends Gd {
	async _call(e) {
		const t = await super._call(e), n = t.pixel_values.dims, s = oc([
			n[0],
			n[2],
			n[3]
		]);
		return {
			...t,
			pixel_mask: s
		};
	}
}, __ = class extends Gd {
	constructor(e) {
		super(e), this.do_image_splitting = e.do_image_splitting ?? !0, this.max_image_size = e.max_image_size;
	}
	get_resize_for_vision_encoder(e, t) {
		let [n, s] = e.dims.slice(-2);
		const r = s / n;
		return s >= n ? (s = Math.ceil(s / t) * t, n = Math.floor(s / r), n = Math.ceil(n / t) * t) : (n = Math.ceil(n / t) * t, s = Math.floor(n * r), s = Math.ceil(s / t) * t), {
			height: n,
			width: s
		};
	}
	async _call(e, { do_image_splitting: t = null, return_row_col_info: n = !1 } = {}) {
		let s;
		if (Array.isArray(e)) {
			if (0 === e.length || !e[0]) throw new Error("No images provided.");
			s = Array.isArray(e[0]) ? e : [e];
		} else s = [[e]];
		let r = [], a = [], o = [];
		const i = [], l = [];
		for (const m of s) {
			let e = await Promise.all(m.map((e) => this.preprocess(e)));
			i.push(...e.map((e) => e.original_size)), l.push(...e.map((e) => e.reshaped_input_size)), e.forEach((e) => e.pixel_values.unsqueeze_(0));
			const { longest_edge: n } = this.max_image_size;
			let s;
			if (t ?? this.do_image_splitting) {
				let t = new Array(e.length), r = new Array(e.length);
				s = await Promise.all(e.map(async (e, s) => {
					const a = this.get_resize_for_vision_encoder(e.pixel_values, n), o = await Rl(e.pixel_values, { size: [a.height, a.width] }), { frames: i, num_splits_h: l, num_splits_w: c } = await this.split_image(o, this.max_image_size);
					return t[s] = l, r[s] = c, Yl(i, 0);
				})), a.push(t), o.push(r);
			} else {
				const t = [n, n];
				s = await Promise.all(e.map((e) => Rl(e.pixel_values, { size: t }))), a.push(new Array(e.length).fill(0)), o.push(new Array(e.length).fill(0));
			}
			r.push(Yl(s, 0));
		}
		const c = r.length, [u, d, _, h] = r[0].dims;
		let p, f;
		if (1 === c) p = r[0].unsqueeze_(0), f = rc([
			c,
			u,
			_,
			h
		], !0);
		else {
			const e = Math.max(...r.map((e) => e.dims.at(0)));
			f = rc([
				c,
				e,
				_,
				h
			], !0);
			const t = f.data, n = e * _ * h;
			for (let s = 0; s < c; ++s) {
				const a = r[s].dims[0];
				if (a < e) {
					r[s] = Yl([r[s], rc([
						e - a,
						d,
						_,
						h
					], 0)], 0);
					const o = s * n + a * _ * h, i = (s + 1) * n;
					t.fill(!1, o, i);
				}
			}
			p = Kl(r, 0);
		}
		return {
			pixel_values: p,
			pixel_attention_mask: f,
			original_sizes: i,
			reshaped_input_sizes: l,
			...n ? {
				rows: a,
				cols: o
			} : {}
		};
	}
	async split_image(e, { longest_edge: t }) {
		const n = t, s = t, r = [], [a, o] = e.dims.slice(-2);
		let i = 0, l = 0;
		if (a > n || o > s) {
			i = Math.ceil(a / n), l = Math.ceil(o / s);
			const t = Math.ceil(a / i), c = Math.ceil(o / l);
			for (let n = 0; n < i; ++n) for (let s = 0; s < l; ++s) {
				let u, d, _, h;
				n === i - 1 ? (d = a - t, h = a) : (d = n * t, h = (n + 1) * t), s === l - 1 ? (u = o - c, _ = o) : (u = s * c, _ = (s + 1) * c);
				const p = await jl(e, [d, u], [h, _], [2, 3]);
				r.push(p);
			}
			const u = n, d = s;
			a === u && o === d || (e = await Rl(e, { size: [u, d] }));
		}
		return r.push(e), {
			frames: r,
			num_splits_h: i,
			num_splits_w: l
		};
	}
}, h_ = class extends Gd {
	constructor(e) {
		super({
			do_pad: !0,
			pad_size: {
				width: e.image_size,
				height: e.image_size
			},
			...e
		}), this.constant_values = this.config.background_color.map((e) => e * this.rescale_factor);
	}
	pad_image(e, t, n, s) {
		return super.pad_image(e, t, n, {
			constant_values: this.constant_values,
			center: !0,
			...s
		});
	}
}, p_ = class extends Gd {
	constructor(e) {
		const { resize_mode: t, fill_color: n, interpolation: s, size: r, ...a } = e;
		super({
			...a,
			size: "squash" === t ? {
				width: r,
				height: r
			} : "shortest" === t ? { shortest_edge: r } : { longest_edge: r },
			resample: "bicubic" === s ? 3 : 2,
			do_center_crop: !0,
			crop_size: r,
			do_normalize: !0
		});
	}
};
function f_(e, t) {
	return Math.round(e / t) * t;
}
function m_(e, t) {
	const [n, s, r, a] = e.dims, o = Math.floor(r / t), i = Math.floor(a / t), l = t * t * s, c = e.data, u = new Float32Array(n * o * i * l), d = r * a;
	for (let _ = 0; _ < n; ++_) {
		const e = _ * s * d, n = _ * o * i * l;
		for (let r = 0; r < o; ++r) for (let o = 0; o < i; ++o) {
			let _ = n + (r * i + o) * l;
			for (let n = 0; n < t; ++n) {
				const i = (r * t + n) * a + o * t;
				for (let n = 0; n < t; ++n) {
					const t = i + n;
					for (let n = 0; n < s; ++n) u[_++] = c[e + n * d + t];
				}
			}
		}
	}
	return new $l("float32", u, [
		n,
		o * i,
		l
	]);
}
function g_(e, t) {
	const [, n, s] = e.dims, r = new BigInt64Array(t);
	r.fill(1n, 0, n);
	let a = e;
	if (n < t) {
		const n = new Float32Array(t * s);
		n.set(e.data), a = new $l("float32", n, [
			1,
			t,
			s
		]);
	}
	return {
		padded: a,
		mask: new $l("int64", r, [t])
	};
}
var w_ = class extends Gd {
	constructor(e) {
		super(e), this.downsample_factor = e.downsample_factor ?? 2, this.do_image_splitting = e.do_image_splitting ?? !0, this.min_tiles = e.min_tiles ?? 2, this.max_tiles = e.max_tiles ?? 10, this.use_thumbnail = e.use_thumbnail ?? !0, this.min_image_tokens = e.min_image_tokens ?? 64, this.max_image_tokens = e.max_image_tokens ?? 256, this.encoder_patch_size = e.encoder_patch_size ?? e.patch_size ?? 16, this.tile_size = e.tile_size ?? 512, this.max_pixels_tolerance = e.max_pixels_tolerance ?? 2, this.return_row_col_info = e.return_row_col_info ?? !1;
		const t = this.max_image_tokens * this.downsample_factor ** 2, n = this.do_image_splitting ? (this.tile_size / this.encoder_patch_size) ** 2 : 0;
		this.max_num_patches = Math.max(t, n);
	}
	_is_image_too_large(e, t) {
		const n = this.encoder_patch_size * this.downsample_factor;
		return Math.max(this.encoder_patch_size, f_(e, n)) * Math.max(this.encoder_patch_size, f_(t, n)) > this.max_image_tokens * (this.encoder_patch_size * this.downsample_factor) ** 2 * this.max_pixels_tolerance;
	}
	_get_grid_layout(e, t) {
		const n = function(e, t) {
			const n = [], s = /* @__PURE__ */ new Set();
			for (let r = e; r <= t; ++r) for (let a = 1; a <= r; ++a) for (let o = 1; o <= r; ++o) {
				const r = a * o;
				if (r >= e && r <= t) {
					const e = a << 16 | o;
					s.has(e) || (s.add(e), n.push([a, o]));
				}
			}
			return n.sort((e, t) => e[0] * e[1] - t[0] * t[1]);
		}(this.min_tiles, this.max_tiles), [s, r] = function(e, t, n, s, r) {
			let a = 1 / 0, o = [1, 1];
			const i = n * s;
			for (const l of t) {
				const t = Math.abs(e - l[0] / l[1]);
				t < a ? (a = t, o = l) : t === a && i > .5 * r * r * l[0] * l[1] && (o = l);
			}
			return o;
		}(t / e, n, t, e, this.tile_size);
		return {
			grid_width: s,
			grid_height: r,
			target_width: this.tile_size * s,
			target_height: this.tile_size * r
		};
	}
	async _call(e, { return_row_col_info: t = null } = {}) {
		let n;
		n = Array.isArray(e) ? Array.isArray(e[0]) ? e : [e] : [[e]];
		const s = [], r = [], a = [], o = [], i = [], l = [];
		for (const u of n) {
			const e = await Promise.all(u.map((e) => this.preprocess(e, { do_pad: !1 })));
			for (const { pixel_values: t } of e) {
				const [, e, n] = t.dims, c = t.unsqueeze_(0), u = this.encoder_patch_size * this.downsample_factor, d = u ** 2, [_, h] = Bd(Math.max(u, e), Math.max(u, n), u, this.min_image_tokens * d, this.max_image_tokens * d).map((e) => Math.max(u, e));
				let p, f = 1, m = 1;
				const g = this._is_image_too_large(e, n), w = this.do_image_splitting && !(1 === this.min_tiles && 1 === this.max_tiles);
				if (g && w) {
					const { grid_width: t, grid_height: s, target_width: r, target_height: a } = this._get_grid_layout(e, n);
					f = s, m = t;
					const o = await Rl(c, { size: [a, r] });
					p = [];
					for (let e = 0; e < s; ++e) for (let n = 0; n < t; ++n) {
						const t = e * this.tile_size, s = n * this.tile_size;
						p.push(o.slice(null, null, [t, t + this.tile_size], [s, s + this.tile_size]));
					}
					this.use_thumbnail && t * s !== 1 && p.push(await Rl(c, { size: [h, _] }));
				} else p = [await Rl(c, { size: [h, _] })];
				for (const t of p) {
					const [, , e, n] = t.dims, { padded: o, mask: i } = g_(m_(t, this.encoder_patch_size), this.max_num_patches);
					s.push(o), r.push(i), a.push([Math.floor(e / this.encoder_patch_size), Math.floor(n / this.encoder_patch_size)]);
				}
				o.push(f), i.push(m), l.push([h, _]);
			}
		}
		const c = {
			pixel_values: Yl(s, 0),
			pixel_attention_mask: Kl(r, 0),
			spatial_shapes: new $l("int64", BigInt64Array.from(a.flat(), BigInt), [a.length, 2])
		};
		return (t ?? this.return_row_col_info) && (c.image_rows = o, c.image_cols = i, c.image_sizes = l), c;
	}
}, y_ = class extends l_ {
	async _call(e, ...t) {
		Array.isArray(e) || (e = [e]);
		const n = await Promise.all(e.map((e) => super._call(e, ...t)));
		return {
			pixel_values: Yl(n.map((e) => e.pixel_values), 0),
			image_grid_thw: Yl(n.map((e) => e.image_grid_thw), 0),
			original_sizes: n.flatMap((e) => e.original_sizes),
			reshaped_input_sizes: n.flatMap((e) => e.reshaped_input_sizes)
		};
	}
}, b_ = class extends Gd {}, x_ = class extends Gd {
	post_process_panoptic_segmentation(...e) {
		return Dd(...e);
	}
	post_process_instance_segmentation(...e) {
		return Rd(...e);
	}
}, v_ = class extends x_ {}, M_ = class extends x_ {}, k_ = class extends Gd {}, E_ = class extends k_ {}, A_ = class extends Gd {}, C_ = class extends A_ {}, T_ = class extends Gd {}, S_ = class extends T_ {}, F_ = class extends Gd {}, P_ = class extends F_ {}, I_ = class extends Gd {}, O_ = class extends I_ {}, L_ = class extends n_ {}, z_ = class extends Gd {
	post_process_object_detection(...e) {
		return Od(...e);
	}
}, N_ = class extends z_ {}, $_ = class extends z_ {}, B_ = 336, D_ = [2, 3], { ceil: R_, floor: G_, sqrt: U_ } = Math, V_ = class extends Gd {
	constructor(e) {
		super({
			...e,
			do_normalize: !0,
			do_pad: !0,
			pad_size: "custom",
			do_convert_rgb: !0,
			do_resize: !0
		}), this._num_crops = e.num_crops;
	}
	calc_num_image_tokens_from_image_size(e, t) {
		const { num_img_tokens: n } = this.config;
		return G_((G_(t / B_) * G_(e / B_) + 1) * n + 1 + (G_(t / B_) + 1) * U_(n));
	}
	get_resize_output_image_size(e, t) {
		const n = this._num_crops, [s, r] = e.size;
		let a = s / r, o = 1;
		for (; o * Math.ceil(o / a) <= n;) o += 1;
		o -= 1;
		const i = Math.floor(336 * o);
		return [i, Math.floor(i / a)];
	}
	pad_image(e, t, n, s = {}) {
		const [r, a] = t, o = B_ * R_(r / B_), i = B_ * R_(a / B_), l = [
			1,
			1,
			1
		].map((e, t) => (e - this.image_mean[t]) / this.image_std[t]);
		return super.pad_image(e, t, {
			width: i,
			height: o
		}, {
			center: !0,
			constant_values: l,
			...s
		});
	}
	async _call(e, { num_crops: t = null } = {}) {
		if (this._num_crops = t ??= this.config.num_crops, t < 4 || U_(t) % 1 != 0) throw new Error("num_crops must be a square number >= 4");
		Array.isArray(e) || (e = [e]);
		const n = e.length, s = await Promise.all(e.map((e) => this.preprocess(e))), r = s.map((e) => e.original_size), a = s.map((e) => e.reshaped_input_size), o = [];
		for (const { pixel_values: c } of s) {
			c.unsqueeze_(0);
			const [e, n] = c.dims.slice(-2), s = await Rl(c, {
				size: [B_, B_],
				mode: "bicubic"
			});
			if (t > 0) {
				const r = [], a = U_(t), i = G_(n / a), l = G_(e / a);
				for (let t = 0; t < a; ++t) for (let s = 0; s < a; ++s) {
					let o, u, d, _;
					t === a - 1 ? (u = e - l, _ = e) : (u = t * l, _ = (t + 1) * l), s === a - 1 ? (o = n - i, d = n) : (o = s * i, d = (s + 1) * i);
					const h = await jl(c, [u, o], [_, d], D_);
					r.push(h);
				}
				const u = await Rl(Yl(r, 0), {
					size: [B_, B_],
					mode: "bicubic"
				});
				o.push(Yl([s, u], 0));
			} else o.push(s);
		}
		const i = Kl(o, 0), l = a.map((e) => e.map((e) => B_ * R_(e / B_)));
		return {
			pixel_values: i,
			original_sizes: r,
			reshaped_input_sizes: a,
			image_sizes: new $l("int64", l.flat(), [n, 2]),
			num_img_tokens: l.map(([e, t]) => this.calc_num_image_tokens_from_image_size(t, e))
		};
	}
}, q_ = class extends Gd {
	get_resize_output_image_size(e, t) {
		const { longest_edge: n } = t;
		if (void 0 === n) throw new Error("size must contain 'longest_edge'");
		const [s, r] = e.size, a = Math.max(s, r) / n;
		let o = s, i = r;
		a > 1 && (o = Math.floor(s / a), i = Math.floor(r / a));
		const { patch_size: l, spatial_merge_size: c } = this.config;
		if (!c) throw new Error("config must contain 'spatial_merge_size'");
		const u = l * c;
		return [(Math.floor((o - 1) / u) + 1) * u, (Math.floor((i - 1) / u) + 1) * u];
	}
}, j_ = class extends Gd {}, W_ = class extends Gd {
	post_process_object_detection(...e) {
		return Od(...e);
	}
}, H_ = class extends Gd {
	reshape_input_points(e, t, n, s = !1) {
		let r = ks(e = structuredClone(e));
		if (3 === r.length) s || (r = [1, ...r]), e = [e];
		else if (4 !== r.length) throw Error("The input_points must be a 4D tensor of shape `batch_size`, `point_batch_size`, `nb_points_per_image`, `2`.");
		for (let a = 0; a < e.length; ++a) {
			const [s, r] = t[a], [o, i] = n[a], l = [i / r, o / s];
			for (let t = 0; t < e[a].length; ++t) for (let n = 0; n < e[a][t].length; ++n) for (let s = 0; s < e[a][t][n].length; ++s) e[a][t][n][s] *= l[s % 2];
		}
		return new $l("float32", Float32Array.from(e.flat(1 / 0)), r);
	}
	add_input_labels(e, t) {
		let n = ks(e);
		if (2 === n.length) n = [1, ...n], e = [e];
		else if (3 !== n.length) throw Error("The input_points must be a 4D tensor of shape `batch_size`, `point_batch_size`, `nb_points_per_image`, `2`.");
		if (n.some((e, n) => e !== t.dims[n])) throw Error(`The first ${n.length} dimensions of 'input_points' and 'input_labels' must be the same.`);
		return new $l("int64", e.flat(1 / 0).map(BigInt), n);
	}
	async _call(e, { input_points: t = null, input_labels: n = null, input_boxes: s = null } = {}) {
		const r = await super._call(e);
		if (t && (r.input_points = this.reshape_input_points(t, r.original_sizes, r.reshaped_input_sizes)), n) {
			if (!r.input_points) throw Error("`input_points` must be provided if `input_labels` are provided.");
			r.input_labels = this.add_input_labels(n, r.input_points);
		}
		return s && (r.input_boxes = this.reshape_input_points(s, r.original_sizes, r.reshaped_input_sizes, !0)), r;
	}
	async post_process_masks(e, t, n, { mask_threshold: s = 0, binarize: r = !0, pad_size: a = null } = {}) {
		const o = [], i = [(a = a ?? this.pad_size ?? this.size).height, a.width];
		for (let l = 0; l < t.length; ++l) {
			const a = t[l], c = n[l];
			let u = await Rl(e[l], {
				mode: "bilinear",
				size: i
			});
			if (u = u.slice(null, null, [0, c[0]], [0, c[1]]), u = await Rl(u, {
				mode: "bilinear",
				size: a
			}), r) {
				const e = u.data, t = new Uint8Array(e.length);
				for (let n = 0; n < e.length; ++n) e[n] > s && (t[n] = 1);
				u = new $l("bool", t, u.dims);
			}
			o.push(u);
		}
		return o;
	}
	generate_crop_boxes(e, t, { crop_n_layers: n = 0, overlap_ratio: s = 512 / 1500, points_per_crop: r = 32, crop_n_points_downscale_factor: a = 1 } = {}) {}
}, Q_ = class extends Gd {
	post_process_semantic_segmentation(...e) {
		return Ld(...e);
	}
}, X_ = class extends Q_ {}, J_ = class extends Gd {
	post_process_semantic_segmentation(...e) {
		return Ld(...e);
	}
}, Y_ = class extends J_ {}, K_ = class extends Gd {}, Z_ = class extends Gd {
	pad_image(e, t, n, s = {}) {
		const [r, a, o] = t;
		return super.pad_image(e, t, {
			width: a + (n - a % n) % n,
			height: r + (n - r % n) % n
		}, {
			mode: "symmetric",
			center: !1,
			constant_values: -1,
			...s
		});
	}
}, eh = class extends Gd {}, th = class extends eh {}, nh = class extends Gd {
	async _call(e, t) {
		Array.isArray(e) || (e = [e]), Array.isArray(t) || (t = [t]);
		const n = await Promise.all(e.map((e) => this.preprocess(e))), s = await Promise.all(t.map((e) => this.preprocess(e, {
			do_normalize: !1,
			do_convert_rgb: !1,
			do_convert_grayscale: !0
		})));
		return {
			pixel_values: Kl(n.map((e, t) => Yl([e.pixel_values, s[t].pixel_values], 0)), 0),
			original_sizes: n.map((e) => e.original_size),
			reshaped_input_sizes: n.map((e) => e.reshaped_input_size)
		};
	}
}, sh = class extends Gd {
	post_process_pose_estimation(e, t, { threshold: n = null } = {}) {
		const s = e.tolist(), [r, a, o, i] = e.dims, l = [];
		for (let c = 0; c < r; ++c) {
			const e = s[c], r = t[c], a = [];
			for (let t = 0; t < r.length; ++t) {
				const s = r[t], l = [], c = [], u = [], d = s.at(-2) / i, _ = s.at(-1) / o;
				for (let t = 0; t < e.length; ++t) {
					let [s, r] = [0, 0], a = 0, o = -1 / 0;
					const i = e[t];
					for (let e = 0; e < i.length; ++e) {
						const t = i[e];
						for (let n = 0; n < t.length; ++n) {
							const i = t[n];
							a += i, o = Math.max(o, i), s += (n + .5) * i, r += e * i;
						}
					}
					if (null != n && o < n) continue;
					const h = [d * s / a, _ * r / a];
					l.push(h), u.push(t), c.push(o);
				}
				a.push({
					bbox: s,
					scores: c,
					labels: u,
					keypoints: l
				});
			}
			l.push(a);
		}
		return l;
	}
}, rh = class extends Gd {
	post_process_object_detection(...e) {
		return Od(...e);
	}
}, ah = class extends rh {}, oh = class {
	static async from_pretrained(e, t = {}) {
		const n = await Wi(e, vu, !0, t), s = n.image_processor_type ?? n.feature_extractor_type;
		let r = Ud[s?.replace(/Fast$/, "")];
		return r || (void 0 !== s && Ps.warn(`Image processor type '${s}' not found, assuming base ImageProcessor. Please report this at ${bu}.`), r = Gd), new r(n);
	}
}, ih = class extends Eu {
	static tokenizer_class = yu;
	static image_processor_class = oh;
	constructor(e, t, n) {
		super(e, t, n);
		const { tasks_answer_post_processing_type: s, task_prompts_without_inputs: r, task_prompts_with_input: a } = this.image_processor.config;
		this.tasks_answer_post_processing_type = new Map(Object.entries(s ?? {})), this.task_prompts_without_inputs = new Map(Object.entries(r ?? {})), this.task_prompts_with_input = new Map(Object.entries(a ?? {})), this.regexes = {
			quad_boxes: /(.+?)<loc_(\d+)><loc_(\d+)><loc_(\d+)><loc_(\d+)><loc_(\d+)><loc_(\d+)><loc_(\d+)><loc_(\d+)>/gm,
			bboxes: /([^<]+)?<loc_(\d+)><loc_(\d+)><loc_(\d+)><loc_(\d+)>/gm
		}, this.size_per_bin = 1e3;
	}
	construct_prompts(e) {
		"string" == typeof e && (e = [e]);
		const t = [];
		for (const n of e) if (this.task_prompts_without_inputs.has(n)) t.push(this.task_prompts_without_inputs.get(n));
		else {
			for (const [e, s] of this.task_prompts_with_input) if (n.includes(e)) {
				t.push(s.replaceAll("{input}", n).replaceAll(e, ""));
				break;
			}
			t.length !== e.length && t.push(n);
		}
		return t;
	}
	post_process_generation(e, t, n) {
		const s = this.tasks_answer_post_processing_type.get(t) ?? "pure_text";
		let r;
		switch (e = e.replaceAll("<s>", "").replaceAll("</s>", ""), s) {
			case "pure_text":
				r = e;
				break;
			case "description_with_bboxes":
			case "bboxes":
			case "phrase_grounding":
			case "ocr":
				const a = "ocr" === s ? "quad_boxes" : "bboxes", o = e.matchAll(this.regexes[a]), i = [], l = [];
				for (const [e, t, ...s] of o) i.push(t ? t.trim() : i.at(-1) ?? ""), l.push(s.map((e, t) => (Number(e) + .5) / this.size_per_bin * n[t % 2]));
				r = {
					labels: i,
					[a]: l
				};
				break;
			default: throw new Error(`Task "${t}" (of type "${s}") not yet implemented.`);
		}
		return { [t]: r };
	}
	async _call(e, t = null, n = {}) {
		if (!e && !t) throw new Error("Either text or images must be provided");
		return {
			...await this.image_processor(e, n),
			...t ? this.tokenizer(this.construct_prompts(t), n) : {}
		};
	}
}, lh = class extends Eu {
	static tokenizer_class = yu;
	static image_processor_class = oh;
	static uses_processor_config = !0;
	static uses_chat_template_file = !0;
	constructor(e, t, n) {
		super(e, t, n), this.image_seq_length = this.config.image_seq_length;
		const { boi_token: s, image_token: r, eoi_token: a } = this.tokenizer.config;
		this.boi_token = s, this.image_token = r, this.eoi_token = a;
		const o = r.repeat(this.image_seq_length);
		this.full_image_sequence = `\n\n${s}${o}${a}\n\n`;
	}
	async _call(e, t = null, n = {}) {
		let s;
		return "string" == typeof e && (e = [e]), t && (s = await this.image_processor(t, n), e = e.map((e) => e.replaceAll(this.boi_token, this.full_image_sequence))), {
			...this.tokenizer(e, n),
			...s
		};
	}
}, ch = class extends Eu {
	static image_processor_class = oh;
	static feature_extractor_class = hd;
	static tokenizer_class = yu;
	static uses_processor_config = !0;
	static uses_chat_template_file = !0;
	constructor(e, t, n) {
		super(e, t, n), this.audio_seq_length = this.config.audio_seq_length, this.image_seq_length = this.config.image_seq_length;
		const { audio_token_id: s, boa_token: r, audio_token: a, eoa_token: o, image_token_id: i, boi_token: l, image_token: c, eoi_token: u } = this.tokenizer.config;
		this.audio_token_id = s, this.boa_token = r, this.audio_token = a;
		const d = a.repeat(this.audio_seq_length);
		this.full_audio_sequence = `\n\n${r}${d}${o}\n\n`, this.image_token_id = i, this.boi_token = l, this.image_token = c;
		const _ = c.repeat(this.image_seq_length);
		this.full_image_sequence = `\n\n${l}${_}${u}\n\n`;
	}
	async _call(e, t = null, n = null, s = {}) {
		let r, a;
		return "string" == typeof e && (e = [e]), n && (r = await this.feature_extractor(n, s), e = e.map((e) => e.replaceAll(this.audio_token, this.full_audio_sequence))), t && (a = await this.image_processor(t, s), e = e.map((e) => e.replaceAll(this.image_token, this.full_image_sequence))), {
			...this.tokenizer(e, s),
			...a,
			...r
		};
	}
}, uh = class extends Eu {
	static image_processor_class = oh;
	static tokenizer_class = yu;
	static image_token = "<|image_pad|>";
	async _call(e, t = null, ...n) {
		let s, r;
		if (Array.isArray(e) || (e = [e]), t && (s = await this.image_processor(t), r = s.image_grid_thw), r) {
			let t = this.image_processor.config.merge_size ** 2, n = 0;
			const s = this.constructor.image_token, a = r.tolist();
			e = e.map((e) => {
				for (; e.includes(s);) {
					const r = Number(a[n++].reduce((e, t) => e * t, 1n));
					e = e.replace(s, "<|placeholder|>".repeat(Math.floor(r / t)));
				}
				return e.replaceAll("<|placeholder|>", s);
			});
		}
		return {
			...this.tokenizer(e),
			...s
		};
	}
}, dh = class extends uh {
	static image_token = "<|image|>";
}, _h = class extends Eu {
	static tokenizer_class = yu;
	static feature_extractor_class = hd;
	static uses_processor_config = !0;
	_get_num_audio_features(e) {
		const { hop_length: t } = this.feature_extractor.config.melspec_kwargs, { projector_window_size: n, projector_downsample_rate: s } = this.feature_extractor.config, r = Math.floor(n / s), a = Math.floor(e / t) + 1, o = Math.floor(a / 2);
		return Math.ceil(o / n) * r;
	}
	async _call(e, t = null, n = {}) {
		if (Array.isArray(e)) throw new Error("Batched inputs are not supported yet.");
		let s = {};
		if (t) {
			const { input_features: n } = await this.feature_extractor(t);
			s.input_features = n;
			const r = this._get_num_audio_features(t.length);
			s.input_features_mask = new $l("bool", new Uint8Array(r).fill(1), [1, r]);
			const a = this.config.audio_token ?? "<|audio|>";
			if (!e.includes(a)) throw new Error(`The input text does not contain the audio token ${a}.`);
			e = e.replaceAll(a, a.repeat(r));
		}
		return {
			...this.tokenizer(e, {
				add_special_tokens: !1,
				...n
			}),
			...s
		};
	}
};
function hh(e, t) {
	const n = e.dims.at(-1) - 1, s = e.tolist();
	s.fill(!1, 0, 1), s.fill(!1, n);
	const r = t.tolist();
	return s.map((e, t) => e ? t : null).filter((e) => null !== e).map((e) => r[e]);
}
var ph = class extends Eu {
	static tokenizer_class = yu;
	static image_processor_class = oh;
	async _call(e, t, n = {}) {
		const s = e ? await this.image_processor(e, n) : {};
		return {
			...t ? this.tokenizer(t, n) : {},
			...s
		};
	}
	post_process_grounded_object_detection(e, t, { box_threshold: n = .25, text_threshold: s = .25, target_sizes: r = null } = {}) {
		const { logits: a, pred_boxes: o } = e, i = a.dims[0];
		if (null !== r && r.length !== i) throw Error("Make sure that you pass in as many target sizes as the batch dimension of the logits");
		const l = a.dims.at(1), c = a.sigmoid(), u = c.max(-1).tolist(), d = o.tolist().map((e) => e.map((e) => Id(e))), _ = [];
		for (let h = 0; h < i; ++h) {
			const e = null !== r ? r[h] : null;
			null !== e && (d[h] = d[h].map((t) => t.map((t, n) => t * e[(n + 1) % 2])));
			const a = u[h], o = [], i = [], p = [];
			for (let r = 0; r < l; ++r) {
				const e = a[r];
				if (e <= n) continue;
				const l = d[h][r], u = c[h][r];
				o.push(e), p.push(l);
				const _ = hh(u.gt(s), t[h]);
				i.push(_);
			}
			_.push({
				scores: o,
				boxes: p,
				labels: this.batch_decode(i)
			});
		}
		return _;
	}
};
function fh(e, t, n, s, r, a) {
	return 0 === e && 0 === t ? function(e, t, n, s) {
		return `${t}${s}` + n.repeat(e) + `${t}`;
	}(n, s, r, a) : function(e, t, n, s, r, a) {
		let o = "";
		for (let i = 0; i < t; ++i) {
			for (let t = 0; t < n; ++t) o += s + `<row_${i + 1}_col_${t + 1}>` + r.repeat(e);
			o += "\n";
		}
		return o += `\n${s}${a}` + r.repeat(e) + `${s}`, o;
	}(n, e, t, s, r, a);
}
var mh = class extends Eu {
	static image_processor_class = oh;
	static tokenizer_class = yu;
	static uses_processor_config = !0;
	fake_image_token = "<fake_token_around_image>";
	image_token = "<image>";
	global_img_token = "<global-img>";
	async _call(e, t = null, n = {}) {
		let s;
		n.return_row_col_info ??= !0, t && (s = await this.image_processor(t, n)), Array.isArray(e) || (e = [e]);
		const r = s.rows ?? [new Array(e.length).fill(0)], a = s.cols ?? [new Array(e.length).fill(0)], o = this.config.image_seq_len, i = [], l = [];
		for (let c = 0; c < e.length; ++c) {
			const t = e[c], n = r[c], s = a[c];
			i.push(Ss(t, this.image_token));
			const u = n.map((e, t) => fh(e, s[t], o, this.fake_image_token, this.image_token, this.global_img_token)), d = t.split(this.image_token);
			if (0 === d.length) throw new Error("The image token should be present in the text.");
			let _ = d[0];
			for (let e = 0; e < u.length; ++e) _ += u[e] + d[e + 1];
			l.push(_);
		}
		return {
			...this.tokenizer(l),
			...s
		};
	}
}, gh = class extends Eu {
	static image_processor_class = oh;
	static tokenizer_class = yu;
	static uses_processor_config = !0;
	constructor(e, t, n) {
		super(e, t, n), this.image_tag = this.config.image_tag, this.image_start_tag = this.config.image_start_tag, this.image_end_tag = this.config.image_end_tag, this.num_image_tokens = this.config.num_image_tokens;
	}
	async _call(e, { images: t = null, chat_template: n = "default" } = {}) {
		t ? Array.isArray(t) || (t = [t]) : t = await Promise.all(e.filter((e) => e.images).flatMap((e) => e.images).map((e) => bd.read(e)));
		const s = this.tokenizer, r = (e) => s.encode(e, { add_special_tokens: !1 }), a = s.apply_chat_template(e, {
			tokenize: !1,
			add_generation_prompt: !0,
			chat_template: n
		}).split(this.image_tag), o = a.length - 1;
		if (t.length !== o) throw new Error(`Number of images provided (${t.length}) does not match number of "${this.image_tag}" image tags (${o})`);
		const [i, l, c] = s.convert_tokens_to_ids([
			this.image_tag,
			this.image_start_tag,
			this.image_end_tag
		]);
		let u = r(a[0]), d = new Array(u.length).fill(!1);
		for (let p = 1; p < a.length; ++p) {
			const e = new Array(this.num_image_tokens).fill(i), t = r(a[p]);
			u = Es(u, [l], e, [c], t), d = Es(d, [!1], new Array(this.num_image_tokens).fill(!0), [!1], new Array(t.length).fill(!1));
		}
		const _ = [1, u.length], h = {
			input_ids: new $l("int64", u, _),
			attention_mask: new $l("int64", new Array(u.length).fill(1), _),
			images_seq_mask: new $l("bool", d, _),
			images_emb_mask: new $l("bool", new Array(o * this.num_image_tokens).fill(!0), [
				1,
				o,
				this.num_image_tokens
			])
		};
		if (t && t.length > 0) {
			const e = await this.image_processor(t);
			return e.pixel_values.unsqueeze_(0), {
				...h,
				...e
			};
		}
		return h;
	}
}, wh = class extends Eu {
	static tokenizer_class = yu;
	static image_processor_class = oh;
	async _call(e = null, t = null, n = {}) {
		if (!e && !t) throw new Error("Either text or images must be provided");
		return {
			...e ? this.tokenizer(e, n) : {},
			...t ? await this.image_processor(t, n) : {}
		};
	}
}, yh = class extends Eu {
	static tokenizer_class = yu;
	static image_processor_class = oh;
	async _call(e, t = null, n = {}) {
		const { image_rows: s, image_cols: r, image_sizes: a, ...o } = await this.image_processor(e, {
			...n,
			return_row_col_info: !0
		});
		if (t) {
			const e = this.config.image_token ?? "<image>", { tile_size: n = 512, downsample_factor: o = 2, encoder_patch_size: i = 16, use_thumbnail: l = !0 } = this.image_processor.config, c = (e) => Math.ceil(Math.floor(e / i) / o), u = c(n) ** 2, d = this.config.image_start_token ?? "<|image_start|>", _ = this.config.image_end_token ?? "<|image_end|>", h = this.config.image_thumbnail ?? "<|img_thumbnail|>";
			Array.isArray(t) || (t = [t]);
			let p = 0;
			t = t.map((t) => {
				const n = t.split(e);
				return n[0] + n.slice(1).map((t) => {
					const n = p++, [o, i] = a[n], f = s[n], m = r[n], g = c(o) * c(i);
					let w = d;
					if (f > 1 || m > 1) {
						const t = e.repeat(u);
						for (let e = 0; e < f; ++e) for (let n = 0; n < m; ++n) w += `<|img_row_${e + 1}_col_${n + 1}|>` + t;
						l && (w += h + e.repeat(g));
					} else w += e.repeat(g);
					return w + _ + t;
				}).join("");
			});
		}
		return {
			...o,
			...t ? this.tokenizer(t, n) : {}
		};
	}
}, bh = class extends Eu {
	static tokenizer_class = yu;
	static image_processor_class = oh;
	async _call(e, t = null, n = {}) {
		const s = e ? await this.image_processor(e, n) : {};
		if (null !== t) {
			Array.isArray(t) || (t = [t]);
			const e = this.tokenizer.config.image_token ?? "<|image|>", n = s.image_grid_thw?.tolist() ?? [], r = t.reduce((t, n) => t + n.split(e).length - 1, 0);
			if (r !== n.length) throw new Error(`Found ${r} ${e} tokens in the text but received ${n.length} images.`);
			const a = this.image_processor.config.merge_size;
			let o = 0;
			t = t.map((t) => t.replaceAll(e, () => {
				const t = Number(n[o++].reduce((e, t) => e * t, 1n));
				return e.repeat(t / a ** 2);
			}));
		}
		return {
			...s,
			...null !== t ? this.tokenizer(t, n) : {}
		};
	}
}, xh = class extends Eu {
	static tokenizer_class = yu;
	static image_processor_class = oh;
	static uses_processor_config = !0;
	async _call(e, t = null, n = {}) {
		const s = await this.image_processor(e, n);
		if (t) {
			const [e, n] = s.pixel_values.dims.slice(-2), { image_token: r, patch_size: a, num_additional_image_tokens: o } = this.config, i = Math.floor(e / a) * Math.floor(n / a) + o;
			t = structuredClone(t), Array.isArray(t) || (t = [t]);
			for (let s = 0; s < t.length; ++s) t[s] = t[s].replace(r, r.repeat(i));
		}
		const r = t ? this.tokenizer(t, n) : {};
		return {
			...s,
			...r
		};
	}
}, vh = {
	char: ["char_decode", 1],
	bpe: ["bpe_decode", 2],
	wp: ["wp_decode", 102]
}, Mh = class extends Eu {
	static tokenizer_class = yu;
	static image_processor_class = oh;
	get char_tokenizer() {
		return this.components.char_tokenizer;
	}
	get bpe_tokenizer() {
		return this.components.bpe_tokenizer;
	}
	get wp_tokenizer() {
		return this.components.wp_tokenizer;
	}
	_decode_helper(e, t) {
		if (!vh.hasOwnProperty(t)) throw new Error(`Format ${t} is not supported.`);
		const [n, s] = vh[t], r = this[n].bind(this), [a, o] = e.dims, i = [], l = [], c = e.tolist();
		for (let u = 0; u < a; ++u) {
			const e = c[u], t = [], n = [];
			for (let a = 1; a < o; ++a) {
				const [r, o] = Zi(Hi(e[a]));
				if (n.push(r), o == s) break;
				t.push(o);
			}
			const r = n.length > 0 ? n.reduce((e, t) => e * t, 1) : 0;
			l.push(t), i.push(r);
		}
		return [r(l), i];
	}
	char_decode(e) {
		return this.char_tokenizer.batch_decode(e).map((e) => e.replaceAll(" ", ""));
	}
	bpe_decode(e) {
		return this.bpe_tokenizer.batch_decode(e);
	}
	wp_decode(e) {
		return this.wp_tokenizer.batch_decode(e).map((e) => e.replaceAll(" ", ""));
	}
	batch_decode([e, t, n]) {
		const [s, r] = this._decode_helper(e, "char"), [a, o] = this._decode_helper(t, "bpe"), [i, l] = this._decode_helper(n, "wp"), c = [], u = [];
		for (let d = 0; d < s.length; ++d) {
			const [e, t] = Zi([
				r[d],
				o[d],
				l[d]
			]);
			c.push([
				s[d],
				a[d],
				i[d]
			][t]), u.push(e);
		}
		return {
			generated_text: c,
			scores: u,
			char_preds: s,
			bpe_preds: a,
			wp_preds: i
		};
	}
	static async from_pretrained(...e) {
		const t = await super.from_pretrained(...e), n = await yu.from_pretrained("Xenova/gpt2"), s = await yu.from_pretrained("Xenova/bert-base-uncased");
		return t.components = {
			image_processor: t.image_processor,
			char_tokenizer: t.tokenizer,
			bpe_tokenizer: n,
			wp_tokenizer: s
		}, t;
	}
	async _call(e, t = null) {
		const n = await this.image_processor(e);
		return t && (n.labels = this.tokenizer(t).input_ids), n;
	}
}, kh = class extends Eu {
	static tokenizer_class = yu;
	static feature_extractor_class = hd;
	async _call(e) {
		return await this.feature_extractor(e);
	}
}, Eh = class extends Eu {
	static tokenizer_class = yu;
	static image_processor_class = oh;
}, Ah = "<image>", Ch = class extends Eu {
	static tokenizer_class = yu;
	static image_processor_class = oh;
	static uses_processor_config = !1;
	async _call(e, t = null, n = {}) {
		t || (Ps.warn("You are using PaliGemma without a text prefix. It will perform as a picture-captioning model."), t = ""), Array.isArray(e) || (e = [e]), Array.isArray(t) || (t = [t]);
		const s = this.tokenizer.bos_token, r = this.image_processor.config.image_seq_length;
		let a;
		t.some((e) => e.includes(Ah)) ? a = t.map((e) => {
			const t = e.replaceAll(Ah, Ah.repeat(r)), n = t.lastIndexOf(Ah), a = -1 === n ? 0 : n + 7;
			return t.slice(0, a) + s + t.slice(a) + "\n";
		}) : (Ps.warn("You are passing both `text` and `images` to `PaliGemmaProcessor`. The processor expects special image tokens in the text, as many tokens as there are images per each text. It is recommended to add `<image>` tokens in the very beginning of your text. For this call, we will infer how many images each text has and add special tokens."), a = t.map((t) => function(e, t, n, s, r) {
			return `${s.repeat(n * r)}${t}${e}\n`;
		}(t, s, r, Ah, e.length)));
		const o = this.tokenizer(a, n);
		return {
			...await this.image_processor(e, n),
			...o
		};
	}
}, Th = "<|image|>", Sh = /<\|image_\d+\|>/g, Fh = class extends Eu {
	static image_processor_class = oh;
	static tokenizer_class = yu;
	async _call(e, t = null, { padding: n = !0, truncation: s = !0, num_crops: r = null } = {}) {
		let a, o;
		if (Array.isArray(e) || (e = [e]), t) {
			o = await this.image_processor(t, { num_crops: r });
			const { num_img_tokens: i } = o, l = e.map((e, t) => e.split(Sh).join(Th.repeat(i[t])));
			a = this.tokenizer(l, {
				padding: n,
				truncation: s
			});
			const c = this.tokenizer._tokenizer.token_to_id(Th);
			a.input_ids.map_((e) => e == c ? -e : e);
		} else a = this.tokenizer(e);
		return {
			...a,
			...o
		};
	}
}, Ph = class extends Eu {
	static tokenizer_class = yu;
	static image_processor_class = oh;
	static uses_processor_config = !0;
	async _call(e, t = null, n = {}) {
		const s = await this.image_processor(e, n);
		if (t) {
			const [e, n] = s.pixel_values.dims.slice(-2), { image_token: r, image_break_token: a, image_end_token: o, patch_size: i, spatial_merge_size: l } = this.config, c = i * l, u = Math.floor(e / c), d = Math.floor(n / c);
			t = structuredClone(t), Array.isArray(t) || (t = [t]);
			for (let s = 0; s < t.length; ++s) {
				const e = r.repeat(d), n = e + o, i = (e + a).repeat(u - 1) + n;
				t[s] = t[s].replace(r, i);
			}
		}
		const r = t ? this.tokenizer(t, n) : {};
		return {
			...s,
			...r
		};
	}
}, Ih = class extends Eu {
	static feature_extractor_class = ad;
	async _call(e) {
		return await this.feature_extractor(e);
	}
	post_process_speaker_diarization(...e) {
		return this.feature_extractor.post_process_speaker_diarization(...e);
	}
	get sampling_rate() {
		return this.feature_extractor.config.sampling_rate;
	}
}, Oh = class extends uh {}, Lh = class extends Oh {}, zh = class extends Eu {
	static image_processor_class = oh;
	async _call(...e) {
		return await this.image_processor(...e);
	}
	post_process_masks(...e) {
		return this.image_processor.post_process_masks(...e);
	}
	reshape_input_points(...e) {
		return this.image_processor.reshape_input_points(...e);
	}
}, Nh = class extends zh {}, $h = class extends Nh {}, Bh = class extends Eu {
	static tokenizer_class = yu;
	static feature_extractor_class = hd;
	async _call(e) {
		return await this.feature_extractor(e);
	}
}, Dh = class extends Eu {
	static tokenizer_class = yu;
	static feature_extractor_class = hd;
	static uses_processor_config = !0;
	async _call(e, t = null, n = {}) {
		if (Array.isArray(e)) throw new Error("Batched inputs are not supported yet.");
		let s = {};
		if (t) {
			const r = t.length, { input_features: a } = await this.feature_extractor(t, {
				...n,
				max_length: r
			}), o = Math.round(r / this.config.encoder_ds_factor + 1e-4), i = 1 + Math.ceil(o / this.config.stack_factor);
			s.audio_token_len = [i], s.audio_values = a;
			const l = this.config.audio_placeholder;
			if (!e.includes(l)) throw new Error(`The input text does not contain the image token ${l}.`);
			e = e.replaceAll(l, l.repeat(i));
		}
		return {
			...this.tokenizer(e, {
				add_special_tokens: !1,
				...n
			}),
			...s
		};
	}
}, Rh = "[AUDIO]", Gh = class extends Eu {
	static tokenizer_class = yu;
	static feature_extractor_class = hd;
	static uses_processor_config = !1;
	async _call(e, t = null, n = {}) {
		if (Array.isArray(e)) throw new Error("Batched inputs are not supported yet.");
		const s = {};
		if (t) {
			if (!e.includes(Rh)) throw new Error(`The input text does not contain the audio token ${Rh}.`);
			Array.isArray(t) || (t = [t]);
			const r = e.split(Rh), a = r.length - 1;
			if (a !== t.length) throw new Error(`The number of audio inputs (${t.length}) does not match the number of audio tokens in the text (${a}).`);
			const o = this.feature_extractor.config.n_samples, i = t.map((e) => function(e, t) {
				const n = [];
				for (let s = 0; s < e.length; s += t) n.push(e.subarray(s, Math.min(s + t, e.length)));
				return n;
			}(e, o)), l = i.map((e) => e.length), c = i.flat(), u = (await Promise.all(c.map((e) => this.feature_extractor(e, n)))).map((e) => e.input_features);
			s.audio_values = u.length > 1 ? Yl(u, 0) : u[0];
			let d = r[0];
			for (let e = 0; e < l.length; ++e) {
				d += "[BEGIN_AUDIO]";
				for (let t = 0; t < l[e]; ++t) d += Rh.repeat(375);
				d += r[e + 1];
			}
			e = d;
		}
		return {
			...this.tokenizer(e, {
				add_special_tokens: !1,
				...n
			}),
			...s
		};
	}
}, Uh = class extends Eu {
	static tokenizer_class = yu;
	static feature_extractor_class = hd;
	static uses_processor_config = !1;
	get num_mel_frames_first_audio_chunk() {
		return 56;
	}
	get num_samples_first_audio_chunk() {
		const { hop_length: e, n_fft: t } = this.feature_extractor.config;
		return (this.num_mel_frames_first_audio_chunk - 1) * e + Math.floor(t / 2);
	}
	get num_samples_per_audio_chunk() {
		const { hop_length: e, n_fft: t } = this.feature_extractor.config;
		return 8 * e + t;
	}
	get num_right_pad_tokens() {
		return 17;
	}
	get audio_length_per_tok() {
		return 8;
	}
	get raw_audio_length_per_tok() {
		return 8 * this.feature_extractor.config.hop_length;
	}
	async _call(e, { is_streaming: t = !1, is_first_audio_chunk: n = !0 } = {}) {
		if (Tu(e, "VoxtralRealtimeProcessor"), !t && !n) throw new Error("In non-streaming mode (`is_streaming=false`), `is_first_audio_chunk` must be `true`.");
		if (n) {
			if (t) {
				const t = 32 * this.raw_audio_length_per_tok, n = new Float32Array(t + e.length);
				n.set(e, t);
				const s = await this.feature_extractor(n, { center: !0 }), r = 39, a = new BigInt64Array(r).fill(BigInt(32));
				return a[0] = 1n, {
					input_ids: new $l("int64", a, [1, r]),
					...s
				};
			}
			{
				const t = this.num_right_pad_tokens * this.raw_audio_length_per_tok, n = new Float32Array(e.length + t);
				return n.set(e), await this.feature_extractor(n, { center: !0 });
			}
		}
		return await this.feature_extractor(e, { center: !1 });
	}
}, Vh = class extends Eu {
	static tokenizer_class = yu;
	static feature_extractor_class = hd;
	async _call(e) {
		return await this.feature_extractor(e);
	}
}, qh = class extends Eu {
	static tokenizer_class = yu;
	static feature_extractor_class = hd;
	async _call(e) {
		return await this.feature_extractor(e);
	}
}, jh = class extends Eu {
	static tokenizer_class = yu;
	static feature_extractor_class = hd;
	async _call(e) {
		return await this.feature_extractor(e);
	}
}, Wh = class {
	static async from_pretrained(e, t = {}) {
		const n = await Wi(e, vu, !0, t), { image_processor_type: s, feature_extractor_type: r, processor_class: a } = n;
		if (a && Au[a]) return Au[a].from_pretrained(e, t);
		if (!s && !r) throw new Error("No `image_processor_type` or `feature_extractor_type` found in the config.");
		const o = {};
		if (s) {
			const e = Ud[s.replace(/Fast$/, "")];
			if (!e) throw new Error(`Unknown image_processor_type: '${s}'.`);
			o.image_processor = new e(n);
		}
		if (r) {
			const e = Ud[r];
			if (e) o.image_processor = new e(n);
			else {
				const e = Su[r];
				if (!e) throw new Error(`Unknown feature_extractor_type: '${r}'.`);
				o.feature_extractor = new e(n);
			}
		}
		return new Eu({}, o, null);
	}
};
function Hh(e) {
	const t = {};
	let n = {};
	switch (e.model_type) {
		case "llava":
		case "paligemma":
		case "gemma3":
		case "florence2":
		case "llava_onevision":
		case "idefics3":
		case "granite_speech":
		case "ultravox":
		case "voxtral":
		case "voxtral_realtime":
		case "smolvlm":
		case "gemma3n":
		case "gemma4":
		case "lfm2_vl":
		case "lfm3_vl":
		case "chatterbox":
		case "lighton_ocr":
		case "glm_ocr":
		case "mistral3":
		case "qwen2_5_vl":
		case "qwen3_vl":
		case "qwen3_vl_moe":
			n = Hh(e.text_config);
			break;
		case "moondream1":
			n = Hh(e.phi_config);
			break;
		case "musicgen":
			n = Hh(e.decoder);
			break;
		case "multi_modality":
			n = Hh(e.language_config);
			break;
		case "gpt2":
		case "gptj":
		case "jais":
		case "codegen":
		case "gpt_bigcode":
			t.num_heads = "n_head", t.num_layers = "n_layer", t.hidden_size = "n_embd";
			break;
		case "gpt_neox":
		case "stablelm":
		case "opt":
		case "falcon":
		case "modernbert-decoder":
			t.num_heads = "num_attention_heads", t.num_layers = "num_hidden_layers", t.hidden_size = "hidden_size";
			break;
		case "gpt_oss":
		case "llama":
		case "llama4_text":
		case "nanochat":
		case "apertus":
		case "arcee":
		case "afmoe":
		case "lfm2":
		case "lfm2_moe":
		case "lfm3":
		case "smollm3":
		case "olmo":
		case "olmo2":
		case "olmo3":
		case "mobilellm":
		case "granite":
		case "granitemoehybrid":
		case "cohere":
		case "cohere2":
		case "mistral":
		case "voxtral_realtime_text":
		case "voxtral_realtime_encoder":
		case "starcoder2":
		case "qwen2":
		case "qwen2_moe":
		case "qwen2_vl":
		case "qwen2_vl_text":
		case "qwen2_5_vl_text":
		case "qwen3_moe":
		case "qwen3_vl_text":
		case "qwen3_vl_moe_text":
		case "phi":
		case "phi3":
		case "phi3_v":
		case "llava_qwen2":
			t.num_heads = "num_key_value_heads", t.num_layers = "num_hidden_layers", t.hidden_size = "hidden_size", t.num_attention_heads = "num_attention_heads", t.dim_kv = "head_dim";
			break;
		case "qwen3":
		case "solar_open":
		case "glm_ocr_text":
		case "gemma":
		case "gemma2":
		case "vaultgemma":
		case "gemma3_text":
		case "gemma3n_text":
		case "gemma4_text":
		case "glm":
		case "helium":
		case "ernie4_5":
		case "hunyuan_v1_dense":
		case "falcon_h1":
		case "nemotron_h":
		case "ministral":
		case "ministral3":
			t.num_heads = "num_key_value_heads", t.num_layers = "num_hidden_layers", t.dim_kv = "head_dim";
			break;
		case "openelm":
			t.num_heads = "num_kv_heads", t.num_layers = "num_transformer_layers", t.dim_kv = "head_dim";
			break;
		case "gpt_neo":
		case "donut-swin":
			t.num_heads = "num_heads", t.num_layers = "num_layers", t.hidden_size = "hidden_size";
			break;
		case "bloom":
			t.num_heads = "n_head", t.num_layers = "n_layer", t.hidden_size = "hidden_size";
			break;
		case "mpt":
			t.num_heads = "n_heads", t.num_layers = "n_layers", t.hidden_size = "d_model";
			break;
		case "exaone":
			t.num_heads = "num_key_value_heads", t.num_layers = "num_layers", t.dim_kv = "head_dim", t.num_attention_heads = "num_attention_heads";
			break;
		case "youtu":
		case "deepseek_v3":
		case "deepseek_v4":
		case "glm_moe_dsa":
		case "mistral4":
			t.num_heads = "num_key_value_heads", t.num_layers = "num_hidden_layers", t.dim_kv = "deepseek_v4" === e.model_type ? "head_dim" : "qk_head_dim", t.num_attention_heads = "num_attention_heads";
			break;
		case "zaya":
		case "hrm_text":
			t.num_heads = "num_key_value_heads", t.num_layers = "num_hidden_layers", t.hidden_size = "hidden_size", t.dim_kv = "head_dim", t.num_attention_heads = "num_attention_heads";
			break;
		case "t5":
		case "mt5":
		case "longt5":
			t.num_decoder_layers = "num_decoder_layers", t.num_decoder_heads = "num_heads", t.decoder_dim_kv = "d_kv", t.num_encoder_layers = "num_layers", t.num_encoder_heads = "num_heads", t.encoder_dim_kv = "d_kv";
			break;
		case "bart":
		case "mbart":
		case "marian":
		case "whisper":
		case "lite-whisper":
		case "m2m_100":
		case "blenderbot":
		case "blenderbot-small":
		case "florence2_language":
			t.num_decoder_layers = "decoder_layers", t.num_decoder_heads = "decoder_attention_heads", t.decoder_hidden_size = "d_model", t.num_encoder_layers = "encoder_layers", t.num_encoder_heads = "encoder_attention_heads", t.encoder_hidden_size = "d_model";
			break;
		case "speecht5":
			t.num_decoder_layers = "decoder_layers", t.num_decoder_heads = "decoder_attention_heads", t.decoder_hidden_size = "hidden_size", t.num_encoder_layers = "encoder_layers", t.num_encoder_heads = "encoder_attention_heads", t.encoder_hidden_size = "hidden_size";
			break;
		case "trocr":
			t.num_encoder_layers = t.num_decoder_layers = "decoder_layers", t.num_encoder_heads = t.num_decoder_heads = "decoder_attention_heads", t.encoder_hidden_size = t.decoder_hidden_size = "d_model";
			break;
		case "musicgen_decoder":
			t.num_encoder_layers = t.num_decoder_layers = "num_hidden_layers", t.num_encoder_heads = t.num_decoder_heads = "num_attention_heads", t.encoder_hidden_size = t.decoder_hidden_size = "hidden_size";
			break;
		case "moonshine":
			t.num_decoder_layers = "decoder_num_hidden_layers", t.num_decoder_heads = "decoder_num_key_value_heads", t.num_encoder_layers = "encoder_num_hidden_layers", t.num_encoder_heads = "encoder_num_key_value_heads", t.encoder_hidden_size = t.decoder_hidden_size = "hidden_size";
			break;
		case "cohere_asr":
			t.num_decoder_layers = "num_hidden_layers", t.num_decoder_heads = "num_key_value_heads", t.decoder_hidden_size = "hidden_size", t.decoder_dim_kv = "head_dim";
			const { num_hidden_layers: s, num_attention_heads: r, hidden_size: a } = e.encoder_config;
			n = {
				num_encoder_layers: s,
				num_encoder_heads: r,
				encoder_hidden_size: a,
				encoder_dim_kv: e.head_dim
			};
			break;
		case "vision-encoder-decoder":
			const o = Hh(e.decoder), i = "num_decoder_layers" in o, l = Ts(e, ["model_type", "is_encoder_decoder"]);
			return i ? (l.num_decoder_layers = o.num_decoder_layers, l.num_decoder_heads = o.num_decoder_heads, l.decoder_hidden_size = o.decoder_hidden_size, l.num_encoder_layers = o.num_encoder_layers, l.num_encoder_heads = o.num_encoder_heads, l.encoder_hidden_size = o.encoder_hidden_size) : (l.num_layers = o.num_layers, l.num_heads = o.num_heads, l.hidden_size = o.hidden_size), l;
	}
	const s = {
		...n,
		...Ts(e, [
			"model_type",
			"multi_query",
			"is_encoder_decoder"
		])
	};
	for (const r in t) s[r] = e[t[r]];
	return s;
}
function Qh(e, t) {
	e instanceof Xh || (e = new Xh(e));
	const n = t?.prefix ?? "past_key_values", s = "present" === n ? "present" : "past", r = /* @__PURE__ */ new Set();
	if ([
		"lfm2",
		"lfm2_moe",
		"lfm3"
	].includes(e.model_type)) {
		const { layer_types: t } = e;
		for (let e = 0; e < t.length; ++e) if ("full_attention" === t[e] || "sliding_attention" === t[e]) r.add(`${n}.${e}.key`), r.add(`${n}.${e}.value`);
		else {
			if ("conv" !== t[e]) throw new Error(`Unsupported layer type: ${t[e]}`);
			r.add(`${s}_conv.${e}`);
		}
		return r;
	}
	if ([
		"granitemoehybrid",
		"falcon_h1",
		"nemotron_h"
	].includes(e.model_type)) {
		const t = e, a = t.layer_types ?? t.layers_block_type, o = t.num_hidden_layers ?? a?.length;
		for (let e = 0; e < o; ++e) a && "mamba" !== a[e] || (r.add(`${s}_conv.${e}`), r.add(`${s}_ssm.${e}`)), a && "attention" !== a[e] || (r.add(`${n}.${e}.key`), r.add(`${n}.${e}.value`));
		return r;
	}
	if ([
		"qwen3_next",
		"qwen3_5_text",
		"qwen3_5_moe_text",
		"olmo_hybrid"
	].includes(e.model_type)) {
		const { layer_types: t } = e;
		for (let a = 0; a < t.length; ++a) if ("full_attention" === t[a]) r.add(`${n}.${a}.key`), r.add(`${n}.${a}.value`);
		else {
			if ("linear_attention" !== t[a]) throw new Error(`Unsupported layer type: ${t[a]}`);
			"olmo_hybrid" === e.model_type ? (r.add(`${s}_conv.${a}.key`), r.add(`${s}_conv.${a}.value`), r.add(`${s}_conv.${a}.query`)) : r.add(`${s}_conv.${a}`), r.add(`${s}_recurrent.${a}`);
		}
		return r;
	}
	if (["gemma4", "gemma4_text"].includes(e.model_type)) {
		const t = "gemma4" === e.model_type ? e.text_config : e, s = t.num_hidden_layers - (t.num_kv_shared_layers ?? 0);
		for (let e = 0; e < s; ++e) r.add(`${n}.${e}.key`), r.add(`${n}.${e}.value`);
		return r;
	}
	if ("deepseek_v4" === e.model_type) {
		const { layer_types: t, num_hidden_layers: a } = e;
		for (let e = 0; e < a; ++e) {
			r.add(`${n}.${e}.key`), r.add(`${n}.${e}.value`);
			const a = t[e];
			if ("compressed_sparse_attention" === a) r.add(`${s}_compressor.${e}.kv`), r.add(`${s}_compressor.${e}.gate`), r.add(`${s}_indexer.${e}.kv`), r.add(`${s}_indexer.${e}.gate`);
			else if ("heavily_compressed_attention" === a) r.add(`${s}_compressor.${e}.kv`), r.add(`${s}_compressor.${e}.gate`);
			else if (a && "sliding_attention" !== a) throw new Error(`Unsupported layer type: ${a}`);
		}
		return r;
	}
	if ("zaya" === e.model_type) {
		const { num_hidden_layers: t, cca_time1: s } = e, a = s ?? 1;
		for (let e = 0; e < t; e += a) r.add(`${n}.${e}.key`), r.add(`${n}.${e}.value`), r.add(`${n}.${e}.conv_state`), r.add(`${n}.${e}.shift_state`);
		return r;
	}
	if ([
		"lfm2_vl",
		"lfm3_vl",
		"qwen3_5",
		"qwen3_5_moe",
		"voxtral_realtime"
	].includes(e.model_type)) {
		let n;
		return n = "voxtral_realtime" === e.model_type && "audio_encoder" === t?.session_name ? e.audio_config : e.text_config, Qh(n, t);
	}
	return function(e, { prefix: t = "past_key_values" } = {}) {
		const n = /* @__PURE__ */ new Set(), s = e.normalized_config;
		if (s.is_encoder_decoder && "num_encoder_heads" in s && "num_decoder_heads" in s) for (let r = 0; r < s.num_decoder_layers; ++r) n.add(`${t}.${r}.encoder.key`), n.add(`${t}.${r}.encoder.value`), n.add(`${t}.${r}.decoder.key`), n.add(`${t}.${r}.decoder.value`);
		else if (s.multi_query) for (let r = 0; r < s.num_layers; ++r) n.add(`${t}.${r}.key_value`);
		else for (let r = 0; r < s.num_layers; ++r) n.add(`${t}.${r}.key`), n.add(`${t}.${r}.value`);
		return n;
	}(e, { prefix: n });
}
var Xh = class e {
	model_type = null;
	is_encoder_decoder = !1;
	max_position_embeddings;
	"transformers.js_config";
	constructor(e) {
		Object.assign(this, e), this.normalized_config = Hh(this);
	}
	static async from_pretrained(t, { progress_callback: n = null, config: s = null, cache_dir: r = null, local_files_only: a = !1, revision: o = "main" } = {}) {
		!s || s instanceof e || (s = new e(s));
		const i = s ?? await async function(e, t) {
			return await Wi(e, "config.json", !0, t);
		}(t, {
			progress_callback: n,
			config: s,
			cache_dir: r,
			local_files_only: a,
			revision: o
		});
		return new this(i);
	}
}, Jh = class {
	static async from_pretrained(...e) {
		return Xh.from_pretrained(...e);
	}
};
function Yh(e, t, n) {
	return e ? "object" == typeof e && null !== e ? e.hasOwnProperty(t) ? +e[t] : e.hasOwnProperty(n) ? +e[n] : 0 : +e : 0;
}
function Kh(e, t) {
	const n = [];
	for (let s = 0; s < t; ++s) n.push(`${e}_data${0 === s ? "" : "_" + s}`);
	return n;
}
async function Zh(e, t, n, s = void 0) {
	return Object.fromEntries(await Promise.all(Object.keys(t).map(async (r) => {
		const a = s?.[r] ?? !1, { buffer_or_path: o, session_options: i, session_config: l } = await async function(e, t, n, s = !1, r) {
			let a = n.config?.["transformers.js_config"] ?? {};
			const o = Sl(n.device ?? a.device, t, { warn: (e) => Ps.info(e) }), i = function(e = null) {
				if (!e) return dl;
				switch (e) {
					case "auto": return pl;
					case "gpu": return pl.filter((e) => [
						"webgpu",
						"cuda",
						"dml",
						"webnn-gpu"
					].includes(e));
				}
				if (pl.includes(e)) return [cl[e] ?? e];
				throw new Error(`Unsupported device: "${e}". Should be one of: ${pl.join(", ")}.`);
			}(o), l = a.device_config ?? {};
			l.hasOwnProperty(o) && (a = {
				...a,
				...l[o]
			});
			const c = zl(n.dtype ?? a.dtype, t, o, {
				configDtype: a.dtype,
				warn: (e) => Ps.info(e)
			});
			if (!Ll.hasOwnProperty(c)) throw new Error(`Invalid dtype: ${c}. Should be one of: ${Object.keys(Pl).join(", ")}`);
			if ("webgpu" === o && !cs.IS_NODE_ENV && c === Pl.fp16 && !await Fl()) throw new Error(`The device (${o}) does not support fp16.`);
			const u = Ll[c], d = { ...n.session_options };
			d.executionProviders ??= i;
			const _ = a.free_dimension_overrides;
			_ ? d.freeDimensionOverrides ??= _ : o.startsWith("webnn") && !d.freeDimensionOverrides && Ps.warn(`WebNN does not currently support dynamic shapes and requires 'free_dimension_overrides' to be set in config.json, preferably as a field within config["transformers.js_config"]["device_config"]["${o}"]. When 'free_dimension_overrides' is not set, you may experience significant performance degradation.`);
			const h = async function(e, t, n, s) {
				const r = `${t}${s}.onnx`;
				return await qi(e, `${n.subfolder ?? ""}/${r}`, !0, n, cs.IS_NODE_ENV);
			}(e, t, n, u), p = await async function(e, t, n, s, r, a = {}) {
				const o = `${t}${n}.onnx`, i = cs.IS_NODE_ENV;
				let l = [];
				const c = Yh(r, o, t);
				if (c > 0) {
					if (c > 100) throw new Error(`The number of external data chunks (${c}) exceeds the maximum allowed value (100).`);
					const t = Kh(o, c);
					for (const n of t) {
						const t = `${s.subfolder ?? ""}/${n}`;
						l.push(qi(e, t, !0, s, i).then((e) => e instanceof Uint8Array ? {
							path: n,
							data: e
						} : n));
					}
				} else void 0 !== a.externalData && (l = a.externalData.map(async (t) => {
					if ("string" == typeof t.data) {
						const n = await qi(e, t.data, !0, s);
						return {
							...t,
							data: n
						};
					}
					return t;
				}));
				return Promise.all(l);
			}(e, t, u, n, n.use_external_data_format ?? a.use_external_data_format, d);
			if (p.length > 0 && (!cs.IS_NODE_ENV || p.some((e) => "string" != typeof e)) && (d.externalData = p), s && "webgpu" === o) {
				const e = Qh(n.config, {
					prefix: "present",
					session_name: r
				});
				if (e.size > 0 && !kl()) {
					const t = {};
					for (const n of e) t[n] = "gpu-buffer";
					d.preferredOutputLocation = t;
				}
			}
			return {
				buffer_or_path: await h,
				session_options: d,
				session_config: {
					dtype: c,
					device: o
				}
			};
		}(e, t[r], n, a, r);
		return [r, await yl(o, i, l)];
	})));
}
function ep(e) {
	for (let t in e) vl(e[t]) ? e[t] = new $l(e[t]) : "object" == typeof e[t] && ep(e[t]);
	return e;
}
async function tp(e, t) {
	const n = function(e, t) {
		const n = Object.create(null), s = [];
		for (const o of e.inputNames) {
			const e = t[o];
			e instanceof $l ? n[o] = kl() ? e.clone() : e : s.push(o);
		}
		if (s.length > 0) throw new Error(`An error occurred during model execution: "Missing the following inputs: ${s.join(", ")}.`);
		const r = Object.keys(t).length, a = e.inputNames.length;
		if (r > a) {
			let n = Object.keys(t).filter((t) => !e.inputNames.includes(t));
			Ps.warn(`WARNING: Too many inputs were provided (${r} > ${a}). The following inputs will be ignored: "${n.join(", ")}".`);
		}
		return n;
	}(e, t);
	try {
		return ep(await xl(e, Object.fromEntries(Object.entries(n).map(([e, t]) => {
			const n = t.ort_tensor;
			return cs.IS_NODE_ENV && "undefined" != typeof Float16Array && n.cpuData instanceof Float16Array && (n.cpuData = new Uint16Array(n.cpuData.buffer)), [e, n];
		}))));
	} catch (s) {
		const e = Object.fromEntries(Object.entries(n).map(([e, t]) => {
			const n = {
				type: t.type,
				dims: t.dims,
				location: t.location
			};
			return "gpu-buffer" !== n.location && (n.data = t.data), [e, n];
		}));
		throw Ps.error(`An error occurred during model execution: "${s}".`), Ps.error("Inputs given to model:", e), s;
	}
}
var np = class {}, sp = class extends np {
	constructor({ last_hidden_state: e, hidden_states: t = null, attentions: n = null }) {
		super(), this.last_hidden_state = e, this.hidden_states = t, this.attentions = n;
	}
}, rp = class extends np {
	constructor({ logits: e, ...t }) {
		super(), this.logits = e;
		const n = Object.values(t);
		n.length > 0 && (this.attentions = n);
	}
}, ap = class extends np {
	constructor({ logits: e }) {
		super(), this.logits = e;
	}
}, op = class extends np {
	constructor({ logits: e }) {
		super(), this.logits = e;
	}
}, ip = class extends np {
	constructor({ start_logits: e, end_logits: t }) {
		super(), this.start_logits = e, this.end_logits = t;
	}
}, lp = class extends np {
	constructor({ logits: e }) {
		super(), this.logits = e;
	}
}, cp = class extends np {
	constructor({ logits: e, past_key_values: t }) {
		super(), this.logits = e, this.past_key_values = t;
	}
}, up = class extends np {
	constructor({ logits: e, past_key_values: t, encoder_outputs: n, decoder_attentions: s = null, cross_attentions: r = null }) {
		super(), this.logits = e, this.past_key_values = t, this.encoder_outputs = n, this.decoder_attentions = s, this.cross_attentions = r;
	}
}, dp = class extends np {
	constructor({ alphas: e }) {
		super(), this.alphas = e;
	}
}, _p = class extends bs {
	_call(e, t) {
		throw Error("`_call` should be implemented in a subclass");
	}
}, hp = class extends bs {
	_call(e, t) {
		throw Error("`_call` should be implemented in a subclass");
	}
}, pp = class extends bs {
	constructor() {
		super(), this.processors = [];
	}
	push(e) {
		this.processors.push(e);
	}
	extend(e) {
		this.processors.push(...e);
	}
	_call(e, t) {
		let n = t;
		for (const s of this.processors) n = s(e, n);
		return n;
	}
	[Symbol.iterator]() {
		return this.processors.values();
	}
}, fp = class extends _p {
	constructor(e) {
		super(), this.bos_token_id = e;
	}
	_call(e, t) {
		for (let n = 0; n < e.length; ++n) if (1 === e[n].length) {
			const e = t[n].data;
			e.fill(-1 / 0), e[this.bos_token_id] = 0;
		}
		return t;
	}
}, mp = class extends _p {
	constructor(e, t) {
		super(), this.max_length = e, this.eos_token_id = Array.isArray(t) ? t : [t];
	}
	_call(e, t) {
		for (let n = 0; n < e.length; ++n) if (e[n].length === this.max_length - 1) {
			const e = t[n].data;
			e.fill(-1 / 0);
			for (const t of this.eos_token_id) e[t] = 0;
		}
		return t;
	}
}, gp = class extends _p {
	constructor(e) {
		super(), this.suppress_tokens = e;
	}
	_call(e, t) {
		for (let n = 0; n < e.length; ++n) {
			const e = t[n].data;
			for (const t of this.suppress_tokens) e[t] = -1 / 0;
		}
		return t;
	}
}, wp = class extends _p {
	constructor(e, t) {
		super(), this.begin_suppress_tokens = e, this.begin_index = t;
	}
	_call(e, t) {
		for (let n = 0; n < e.length; ++n) if (e[n].length === this.begin_index) {
			const e = t[n].data;
			for (const t of this.begin_suppress_tokens) e[t] = -1 / 0;
		}
		return t;
	}
}, yp = class extends _p {
	constructor(e, t) {
		super(), this.eos_token_id = Array.isArray(e.eos_token_id) ? e.eos_token_id[0] : e.eos_token_id, this.no_timestamps_token_id = e.no_timestamps_token_id, this.timestamp_begin = this.no_timestamps_token_id + 1, this.begin_index = t.length, t.at(-1) === this.no_timestamps_token_id && (this.begin_index -= 1), this.max_initial_timestamp_index = e.max_initial_timestamp_index;
	}
	_call(e, t) {
		for (let n = 0; n < e.length; ++n) {
			const s = t[n].data;
			if (s[this.no_timestamps_token_id] = -1 / 0, e[n].length === this.begin_index) {
				s.subarray(0, this.timestamp_begin).fill(-1 / 0);
				continue;
			}
			const r = e[n].slice(this.begin_index), a = r.length >= 1 && r[r.length - 1] >= this.timestamp_begin, o = r.length < 2 || r[r.length - 2] >= this.timestamp_begin;
			if (a && (o ? s.subarray(this.timestamp_begin).fill(-1 / 0) : s.subarray(0, this.eos_token_id).fill(-1 / 0)), e[n].length === this.begin_index && null !== this.max_initial_timestamp_index) {
				const e = this.timestamp_begin + this.max_initial_timestamp_index;
				s.subarray(e + 1).fill(-1 / 0);
			}
			const i = Qi(s);
			Math.log(i.subarray(this.timestamp_begin).map(Math.exp).reduce((e, t) => e + t)) > Zi(i.subarray(0, this.timestamp_begin))[0] && s.subarray(0, this.timestamp_begin).fill(-1 / 0);
		}
		return t;
	}
}, bp = class extends _p {
	constructor(e) {
		super(), this.no_repeat_ngram_size = e;
	}
	getNgrams(e) {
		const t = e.length, n = [];
		for (let r = 0; r < t + 1 - this.no_repeat_ngram_size; ++r) {
			const t = [];
			for (let n = 0; n < this.no_repeat_ngram_size; ++n) t.push(e[r + n]);
			n.push(t.map(Number));
		}
		const s = /* @__PURE__ */ new Map();
		for (const r of n) {
			const e = r.slice(0, r.length - 1), t = JSON.stringify(e), n = s.get(t) ?? [];
			n.push(r[r.length - 1]), s.set(t, n);
		}
		return s;
	}
	getGeneratedNgrams(e, t) {
		const n = t.slice(t.length + 1 - this.no_repeat_ngram_size, t.length);
		return e.get(JSON.stringify(n.map(Number))) ?? [];
	}
	calcBannedNgramTokens(e) {
		if (e.length + 1 < this.no_repeat_ngram_size) return [];
		{
			const t = this.getNgrams(e);
			return this.getGeneratedNgrams(t, e);
		}
	}
	_call(e, t) {
		for (let n = 0; n < e.length; ++n) {
			const s = t[n].data, r = this.calcBannedNgramTokens(e[n]);
			for (const e of r) s[e] = -1 / 0;
		}
		return t;
	}
}, xp = class extends _p {
	constructor(e) {
		super(), this.penalty = e;
	}
	_call(e, t) {
		for (let n = 0; n < e.length; ++n) {
			const s = t[n].data;
			for (const t of new Set(e[n])) {
				const e = Number(t);
				s[e] < 0 ? s[e] *= this.penalty : s[e] /= this.penalty;
			}
		}
		return t;
	}
}, vp = class extends _p {
	constructor(e, t) {
		super(), this.min_length = e, this.eos_token_id = Array.isArray(t) ? t : [t];
	}
	_call(e, t) {
		for (let n = 0; n < e.length; ++n) if (e[n].length < this.min_length) {
			const e = t[n].data;
			for (const t of this.eos_token_id) e[t] = -1 / 0;
		}
		return t;
	}
}, Mp = class extends _p {
	constructor(e, t, n) {
		super(), this.prompt_length_to_skip = e, this.min_new_tokens = t, this.eos_token_id = Array.isArray(n) ? n : [n];
	}
	_call(e, t) {
		for (let n = 0; n < e.length; ++n) if (e[n].length - this.prompt_length_to_skip < this.min_new_tokens) {
			const e = t[n].data;
			for (const t of this.eos_token_id) e[t] = -1 / 0;
		}
		return t;
	}
}, kp = class extends _p {
	constructor(e, t) {
		super(), this.bad_words_ids = e, this.eos_token_id = Array.isArray(t) ? t : [t];
	}
	_call(e, t) {
		for (let n = 0; n < e.length; ++n) {
			const s = t[n].data, r = e[n];
			for (const e of this.bad_words_ids) {
				if (r.length < e.length - 1) continue;
				let t = !0;
				for (let n = 1; n <= e.length - 1; ++n) if (e.at(-n - 1) != r.at(-n)) {
					t = !1;
					break;
				}
				t && (s[e.at(-1)] = -1 / 0);
			}
		}
		return t;
	}
}, Ep = class extends _p {
	constructor(e) {
		if (super(), e <= 1) throw new Error(`Require guidance scale >1 to use the classifier-free guidance processor, got guidance scale ${e}.`);
		this.guidance_scale = e;
	}
	_call(e, t) {
		if (t.dims[0] !== 2 * e.length) throw new Error(`Logits should have twice the batch size of the input ids, the first half of batches corresponding to the conditional inputs, and the second half of batches corresponding to the unconditional inputs. Got batch size ${t.dims[0]} for the logits and ${e.length} for the input ids.`);
		const n = e.length, s = t.slice([0, n], null), r = t.slice([n, t.dims[0]], null);
		for (let a = 0; a < r.data.length; ++a) r.data[a] += (s.data[a] - r.data[a]) * this.guidance_scale;
		return r;
	}
}, Ap = class extends hp {
	constructor(e) {
		if (super(), "number" != typeof e || e <= 0) {
			let t = `\`temperature\` (=${e}) must be a strictly positive float, otherwise your next token scores will be invalid.`;
			0 === e && (t += " If you're looking for greedy decoding strategies, set `do_sample=false`.");
		}
		this.temperature = e;
	}
	_call(e, t) {
		const n = t.data;
		for (let s = 0; s < n.length; ++s) n[s] /= this.temperature;
		return t;
	}
}, Cp = class extends hp {
	constructor(e, { filter_value: t = -1 / 0, min_tokens_to_keep: n = 1 } = {}) {
		if (super(), e < 0 || e > 1) throw new Error(`\`top_p\` must be a float > 0 and < 1, but is ${e}`);
		if (!Number.isInteger(n) || n < 1) throw new Error(`\`min_tokens_to_keep\` must be a positive integer, but is ${n}`);
		this.top_p = e, this.filter_value = t, this.min_tokens_to_keep = n;
	}
}, Tp = class extends hp {
	constructor(e, { filter_value: t = -1 / 0, min_tokens_to_keep: n = 1 } = {}) {
		if (super(), !Number.isInteger(e) || e < 0) throw new Error(`\`top_k\` must be a positive integer, but is ${e}`);
		this.top_k = Math.max(e, n), this.filter_value = t;
	}
}, Sp = class {
	max_length = 20;
	max_new_tokens = null;
	min_length = 0;
	min_new_tokens = null;
	early_stopping = !1;
	max_time = null;
	do_sample = !1;
	num_beams = 1;
	num_beam_groups = 1;
	penalty_alpha = null;
	use_cache = !0;
	temperature = 1;
	top_k = 50;
	top_p = 1;
	typical_p = 1;
	epsilon_cutoff = 0;
	eta_cutoff = 0;
	diversity_penalty = 0;
	repetition_penalty = 1;
	encoder_repetition_penalty = 1;
	length_penalty = 1;
	no_repeat_ngram_size = 0;
	bad_words_ids = null;
	force_words_ids = null;
	renormalize_logits = !1;
	constraints = null;
	forced_bos_token_id = null;
	forced_eos_token_id = null;
	remove_invalid_values = !1;
	exponential_decay_length_penalty = null;
	suppress_tokens = null;
	streamer = null;
	begin_suppress_tokens = null;
	forced_decoder_ids = null;
	guidance_scale = null;
	num_return_sequences = 1;
	output_attentions = !1;
	output_hidden_states = !1;
	output_scores = !1;
	return_dict_in_generate = !1;
	pad_token_id = null;
	bos_token_id = null;
	eos_token_id = null;
	encoder_no_repeat_ngram_size = 0;
	decoder_start_token_id = null;
	generation_kwargs = {};
	constructor(e) {
		Object.assign(this, Ts(e, Object.getOwnPropertyNames(this)));
	}
}, Fp = class extends bs {
	_call(e, t) {
		throw Error("StoppingCriteria needs to be subclassed");
	}
}, Pp = class e extends bs {
	constructor() {
		super(), this.criteria = [];
	}
	push(e) {
		this.criteria.push(e);
	}
	extend(t) {
		t instanceof e ? t = t.criteria : t instanceof Fp && (t = [t]), this.criteria.push(...t);
	}
	_call(e, t) {
		const n = new Array(e.length).fill(!1);
		for (const s of this.criteria) {
			const r = s(e, t);
			for (let e = 0; e < n.length; ++e) n[e] ||= r[e];
		}
		return n;
	}
	[Symbol.iterator]() {
		return this.criteria.values();
	}
}, Ip = class extends Fp {
	constructor(e, t = null) {
		super(), this.max_length = e, this.max_position_embeddings = t;
	}
	_call(e) {
		return e.map((e) => e.length >= this.max_length);
	}
}, Op = class extends Fp {
	constructor(e) {
		super(), Array.isArray(e) || (e = [e]), this.eos_token_id = e;
	}
	_call(e, t) {
		return e.map((e) => {
			const t = e.at(-1);
			return this.eos_token_id.some((e) => t == e);
		});
	}
}, Lp = class extends Fp {
	constructor() {
		super(), this.interrupted = !1;
	}
	interrupt() {
		this.interrupted = !0;
	}
	reset() {
		this.interrupted = !1;
	}
	_call(e, t) {
		return new Array(e.length).fill(this.interrupted);
	}
}, zp = class extends bs {
	constructor(e) {
		super(), this.generation_config = e;
	}
	async _call(e) {
		return this.sample(e);
	}
	async sample(e) {
		throw Error("sample should be implemented in subclasses.");
	}
	getLogits(e, t) {
		let n = e.dims.at(-1), s = e.data;
		if (-1 === t) s = s.slice(-n);
		else {
			let e = t * n;
			s = s.slice(e, e + n);
		}
		return s;
	}
	randomSelect(e) {
		return t = e, mi(wi.random, t);
		var t;
	}
	static getSampler(e) {
		if (e.do_sample) return new $p(e);
		if (e.num_beams > 1) return new Bp(e);
		if (e.num_return_sequences > 1) throw Error(`num_return_sequences has to be 1 when doing greedy search, but is ${e.num_return_sequences}.`);
		return new Np(e);
	}
}, Np = class extends zp {
	async sample(e) {
		const t = Zi(e.data)[1];
		return [[BigInt(t), 0]];
	}
}, $p = class extends zp {
	async sample(e) {
		let t = e.dims.at(-1);
		this.generation_config.top_k > 0 && (t = Math.min(this.generation_config.top_k, t));
		const [n, s] = await Vl(e, t), r = Hi(n.data);
		return Array.from({ length: this.generation_config.num_beams }, () => {
			const e = this.randomSelect(r);
			return [s.data[e], Math.log(r[e])];
		});
	}
}, Bp = class extends zp {
	async sample(e) {
		let t = e.dims.at(-1);
		this.generation_config.top_k > 0 && (t = Math.min(this.generation_config.top_k, t));
		const [n, s] = await Vl(e, t), r = Hi(n.data);
		return Array.from({ length: this.generation_config.num_beams }, (e, t) => [s.data[t], Math.log(r[t])]);
	}
}, Dp = class {
	constructor(e) {
		if (e) for (const t in e) {
			if (t in this) throw new TypeError(`Key "${t}" conflicts with an existing property on DynamicCache`);
			const n = e[t];
			if (!(n instanceof $l)) throw new TypeError(`Expected a Tensor for key "${t}", got ${typeof n}`);
			this[t] = n;
		}
	}
	get_seq_length() {
		const e = this;
		if (0 === Object.keys(e).length) return 0;
		for (const t in e) if (t.startsWith("past_key_values.")) return e[t].dims.at(-2);
		throw new Error("Unable to determine sequence length from the cache.");
	}
	update(e) {
		for (const t in e) {
			const n = this[t], s = e[t];
			n && n !== s && "gpu-buffer" === n.location && n.dispose(), this[t] = s;
		}
	}
	async dispose() {
		const e = [];
		for (const t of Object.values(this)) "gpu-buffer" === t.location && e.push(t.dispose());
		await Promise.all(e);
	}
}, Rp = 1, Gp = 2, Up = 3, Vp = 4, qp = 5, jp = 6, Wp = 7, Hp = 8, Qp = 9, Xp = 10, Jp = 11, Yp = 12, Kp = 13, Zp = 14, ef = 15, tf = 16, nf = 17, sf = {
	[Vp]: {
		sessions: (e, t) => ({ model: t.model_file_name ?? "model" }),
		cache_sessions: { model: !0 },
		optional_configs: { generation_config: "generation_config.json" }
	},
	[qp]: { sessions: (e, t) => ({ model: t.model_file_name ?? "model" }) },
	[Gp]: {
		sessions: () => ({
			model: "encoder_model",
			decoder_model_merged: "decoder_model_merged"
		}),
		cache_sessions: { decoder_model_merged: !0 },
		optional_configs: { generation_config: "generation_config.json" }
	},
	[Up]: {
		sessions: () => ({
			model: "encoder_model",
			decoder_model_merged: "decoder_model_merged"
		}),
		cache_sessions: { decoder_model_merged: !0 },
		optional_configs: { generation_config: "generation_config.json" }
	},
	[Hp]: {
		sessions: () => ({
			model: "text_encoder",
			decoder_model_merged: "decoder_model_merged",
			encodec_decode: "encodec_decode"
		}),
		cache_sessions: { decoder_model_merged: !0 },
		optional_configs: { generation_config: "generation_config.json" }
	},
	[Rp]: {
		sessions: () => ({
			model: "encoder_model",
			decoder_model_merged: "decoder_model_merged"
		}),
		cache_sessions: { decoder_model_merged: !0 }
	},
	[jp]: { sessions: () => ({
		model: "vision_encoder",
		prompt_encoder_mask_decoder: "prompt_encoder_mask_decoder"
	}) },
	[Wp]: {
		text_only_sessions: {
			embed_tokens: "embed_tokens",
			decoder_model_merged: "decoder_model_merged"
		},
		sessions: (e, t, n) => {
			const s = { ...sf[7].text_only_sessions };
			return n || (s.vision_encoder = "vision_encoder"), e.is_encoder_decoder && (s.model = "encoder_model"), s;
		},
		cache_sessions: { decoder_model_merged: !0 },
		optional_configs: { generation_config: "generation_config.json" }
	},
	[Jp]: {
		text_only_sessions: {
			embed_tokens: "embed_tokens",
			decoder_model_merged: "decoder_model_merged"
		},
		sessions: (e, t, n) => {
			const s = { ...sf[11].text_only_sessions };
			return n || (s.audio_encoder = "audio_encoder"), s;
		},
		cache_sessions: { decoder_model_merged: !0 },
		optional_configs: { generation_config: "generation_config.json" }
	},
	[Kp]: {
		text_only_sessions: {
			embed_tokens: "embed_tokens",
			decoder_model_merged: "decoder_model_merged"
		},
		sessions: (e, t, n) => {
			const s = { ...sf[13].text_only_sessions };
			return n || (s.audio_encoder = "audio_encoder", s.vision_encoder = "vision_encoder"), s;
		},
		cache_sessions: { decoder_model_merged: !0 },
		optional_configs: { generation_config: "generation_config.json" }
	},
	[Xp]: {
		sessions: () => ({
			prepare_inputs_embeds: "prepare_inputs_embeds",
			model: "model",
			vision_encoder: "vision_encoder"
		}),
		cache_sessions: { model: !0 },
		optional_configs: { generation_config: "generation_config.json" }
	},
	[Qp]: {
		sessions: () => ({
			prepare_inputs_embeds: "prepare_inputs_embeds",
			model: "language_model",
			lm_head: "lm_head",
			gen_head: "gen_head",
			gen_img_embeds: "gen_img_embeds",
			image_decode: "image_decode"
		}),
		cache_sessions: { model: !0 },
		optional_configs: { generation_config: "generation_config.json" }
	},
	[Yp]: { sessions: () => ({
		encoder_model: "encoder_model",
		decoder_model: "decoder_model"
	}) },
	[Zp]: { sessions: () => ({
		text_encoder: "text_encoder",
		latent_denoiser: "latent_denoiser",
		voice_decoder: "voice_decoder"
	}) },
	[ef]: {
		sessions: () => ({
			embed_tokens: "embed_tokens",
			speech_encoder: "speech_encoder",
			model: "language_model",
			conditional_decoder: "conditional_decoder"
		}),
		cache_sessions: { model: !0 },
		optional_configs: { generation_config: "generation_config.json" }
	},
	[tf]: {
		text_only_sessions: {
			embed_tokens: "embed_tokens",
			decoder_model_merged: "decoder_model_merged"
		},
		sessions: (e, t, n) => {
			const s = { ...sf[16].text_only_sessions };
			return n || (s.audio_encoder = "audio_encoder"), s;
		},
		cache_sessions: {
			decoder_model_merged: !0,
			audio_encoder: !0
		},
		optional_configs: { generation_config: "generation_config.json" }
	},
	[nf]: { sessions: (e, t) => ({
		model: t.model_file_name ?? "model",
		...e.vision_config && { vision_encoder: "vision_encoder" },
		...e.audio_config && { audio_encoder: "audio_encoder" }
	}) },
	default: { sessions: (e, t) => ({ model: t.model_file_name ?? "model" }) }
};
function rf(e, t, n = {}) {
	const s = sf[e] ?? sf.default;
	return {
		sessions: s.sessions(t, n, n.textOnly ?? !1),
		cache_sessions: s.cache_sessions,
		optional_configs: s.optional_configs
	};
}
function af(e, { warn: t = !0 } = {}) {
	const n = e.architectures || [];
	for (const s of n) {
		const e = pf.get(s);
		if (void 0 !== e) return e;
	}
	if (e.model_type) {
		const t = pf.get(e.model_type);
		if (void 0 !== t) return t;
		for (const n of Object.values(cf)) if (n.has(e.model_type)) {
			const t = pf.get(n.get(e.model_type));
			if (void 0 !== t) return t;
		}
	}
	if (t) {
		const t = n.length > 0 ? n.join(", ") : "(none)";
		Ps.warn(`[resolve_model_type] Architecture(s) not found in MODEL_TYPE_MAPPING: [${t}] for model type '${e.model_type}'. Falling back to EncoderOnly (single model.onnx file). If you encounter issues, please report at: ${bu}`);
	}
	return 0;
}
function of(e, { config: t = null, cache_dir: n = null, local_files_only: s = !1, revision: r = "main" } = {}) {
	return null !== t ? Jh.from_pretrained(e, {
		config: t,
		cache_dir: n,
		local_files_only: s,
		revision: r
	}) : Ni(Ei(e, {
		cache_dir: n,
		local_files_only: s,
		revision: r
	}), () => Jh.from_pretrained(e, {
		config: t,
		cache_dir: n,
		local_files_only: s,
		revision: r
	}));
}
async function lf(e, { config: t = null, dtype: n = null, device: s = null, model_file_name: r = null } = {}) {
	t = await of(e, { config: t });
	const a = ["config.json"], o = t["transformers.js_config"] ?? {}, i = o.use_external_data_format, l = "onnx", c = s ?? o.device;
	let u = n ?? o.dtype;
	const d = af(t), _ = (e, t = null) => {
		t = t ?? e;
		const n = Sl(c, e), s = `${t}${Ll[zl(u, e, n)] ?? ""}.onnx`, r = `${l}/${s}`;
		a.push(r);
		const o = Yh(i, s, e);
		for (const i of Kh(s, o)) {
			const e = `${l}/${i}`;
			a.push(e);
		}
	}, { sessions: h, optional_configs: p } = rf(d, t, { model_file_name: r });
	for (const [f, m] of Object.entries(h)) _(f, m);
	if (p) for (const f of Object.values(p)) a.push(f);
	return a;
}
var cf = null;
function uf(e) {
	if (e instanceof $l) return e;
	if (0 === e.length) throw Error("items must be non-empty");
	if (Array.isArray(e[0])) {
		if (e.some((t) => t.length !== e[0].length)) throw Error("Unable to create tensor, you should probably activate truncation and/or padding with 'padding=True' and/or 'truncation=True' to have batched tensors with the same length.");
		return new $l("int64", BigInt64Array.from(e.flat().map((e) => BigInt(e))), [e.length, e[0].length]);
	}
	return new $l("int64", BigInt64Array.from(e.map((e) => BigInt(e))), [1, e.length]);
}
function df(e) {
	return new $l("bool", [e], [1]);
}
var _f = {
	[Vp]: {
		can_generate: !0,
		forward: Ef,
		prepare_inputs: Tf
	},
	[qp]: {
		can_generate: !1,
		forward: Ef,
		prepare_inputs: Tf
	},
	[Gp]: {
		can_generate: !0,
		forward: wf,
		prepare_inputs: Sf
	},
	[Up]: {
		can_generate: !0,
		forward: wf,
		prepare_inputs: Sf
	},
	[Hp]: {
		can_generate: !0,
		forward: wf
	},
	[Rp]: {
		can_generate: !1,
		forward: wf
	},
	[Wp]: {
		can_generate: !0,
		forward: async function(e, t) {
			return await Af(e, {
				...t,
				modality_input_names: ["pixel_values"],
				modality_output_name: "image_features",
				encode_function: e.encode_image.bind(e),
				merge_function: e._merge_input_ids_with_image_features.bind(e)
			});
		},
		prepare_inputs: Ff
	},
	[Jp]: {
		can_generate: !0,
		forward: async function(e, t) {
			return await Af(e, {
				...t,
				modality_input_names: ["audio_values", "input_features"],
				modality_output_name: "audio_features",
				encode_function: e.encode_audio.bind(e),
				merge_function: e._merge_input_ids_with_audio_features.bind(e)
			});
		},
		prepare_inputs: Ff
	},
	[Kp]: {
		can_generate: !0,
		prepare_inputs: Ff
	},
	[Xp]: {
		can_generate: !0,
		prepare_inputs: Ff
	},
	[Qp]: { can_generate: !0 },
	[Yp]: {
		can_generate: !1,
		forward: async function(e, t) {
			const n = await e.encode(t);
			return await e.decode(n);
		}
	},
	[ef]: {
		can_generate: !0,
		forward: yf
	},
	[tf]: {
		can_generate: !0,
		prepare_inputs: Tf
	},
	default: {
		can_generate: !1,
		forward: yf
	}
};
function hf(e, t) {
	let n = pf.get(e), s = !1;
	const r = t?.architectures?.[0];
	if (r && r !== e && e?.endsWith("ForCausalLM") && r.endsWith("ForConditionalGeneration")) {
		const e = pf.get(r);
		void 0 !== e && (n = e, s = !0);
	}
	return {
		typeConfig: {
			..._f[n] ?? _f.default,
			...sf[n] ?? sf.default
		},
		textOnly: s,
		modelType: n
	};
}
var pf = /* @__PURE__ */ new Map(), ff = /* @__PURE__ */ new Map(), mf = /* @__PURE__ */ new Map(), gf = class extends bs {
	main_input_name = "input_ids";
	forward_params = ["input_ids", "attention_mask"];
	_return_dict_in_generate_keys = null;
	constructor(e, t, n) {
		super(), this.config = e, this.sessions = t, this.configs = n;
		const { typeConfig: s } = hf(mf.get(this.constructor), e);
		this.can_generate = s.can_generate, this._forward = s.forward, this._prepare_inputs_for_generation = s.prepare_inputs, this.can_generate && this.forward_params.push("past_key_values"), this.custom_config = this.config["transformers.js_config"] ?? {};
	}
	async dispose() {
		const e = [];
		for (const t of Object.values(this.sessions)) e.push(t.release?.());
		return await Promise.all(e);
	}
	static async from_pretrained(e, { progress_callback: t = null, config: n = null, cache_dir: s = null, local_files_only: r = !1, revision: a = "main", model_file_name: o = null, subfolder: i = "onnx", device: l = null, dtype: c = null, use_external_data_format: u = null, session_options: d = {} } = {}) {
		const _ = {
			progress_callback: t,
			config: n,
			cache_dir: s,
			local_files_only: r,
			revision: a,
			model_file_name: o,
			subfolder: i,
			device: l,
			dtype: c,
			use_external_data_format: u,
			session_options: d
		}, h = mf.get(this);
		n = _.config = await Jh.from_pretrained(e, _);
		const { typeConfig: p, textOnly: f, modelType: m } = hf(h, n);
		if (void 0 === m) {
			const e = h ?? n?.model_type;
			"custom" !== e && Ps.warn(`Model type for '${e}' not found, assuming encoder-only architecture. Please report this at ${bu}.`);
		}
		if (t && !(t instanceof vs)) {
			const s = {};
			try {
				const t = await lf(e, {
					config: n,
					dtype: c,
					device: l,
					model_file_name: o
				});
				(await Promise.all(t.map((t) => $i(e, t, _)))).forEach((e, n) => {
					if (e.exists) {
						const r = "config.json" === t[n];
						s[t[n]] = {
							loaded: r ? e.size ?? 0 : 0,
							total: e.size ?? 0
						};
					}
				});
			} catch (w) {
				Ps.warn(`Unable to fetch model file metadata for total progress tracking: ${w}`);
			}
			Object.keys(s).length > 0 && (_.progress_callback = new vs(t, s));
		}
		const g = [Zh(e, p.sessions(n, _, f), _, p.cache_sessions)];
		return p.optional_configs && g.push(async function(e, t, n) {
			return Object.fromEntries(await Promise.all(Object.keys(t).map(async (s) => [s, await Wi(e, t[s], !1, n)])));
		}(e, p.optional_configs, _)), new this(n, ...await Promise.all(g));
	}
	async _call(e) {
		return await this.forward(e);
	}
	async forward(e) {
		return await this._forward(this, e);
	}
	get generation_config() {
		return this.configs?.generation_config ?? null;
	}
	_get_logits_processor(e, t, n = null) {
		const s = new pp();
		if (null !== e.repetition_penalty && 1 !== e.repetition_penalty && s.push(new xp(e.repetition_penalty)), null !== e.no_repeat_ngram_size && e.no_repeat_ngram_size > 0 && s.push(new bp(e.no_repeat_ngram_size)), null !== e.bad_words_ids && s.push(new kp(e.bad_words_ids, e.eos_token_id)), null !== e.min_length && null !== e.eos_token_id && e.min_length > 0 && s.push(new vp(e.min_length, e.eos_token_id)), null !== e.min_new_tokens && null !== e.eos_token_id && e.min_new_tokens > 0 && s.push(new Mp(t, e.min_new_tokens, e.eos_token_id)), null !== e.forced_bos_token_id && s.push(new fp(e.forced_bos_token_id)), null !== e.forced_eos_token_id && s.push(new mp(e.max_length, e.forced_eos_token_id)), null !== e.suppress_tokens && s.push(new gp(e.suppress_tokens)), null !== e.begin_suppress_tokens) {
			const n = t > 1 || null === e.forced_bos_token_id ? t : t + 1;
			s.push(new wp(e.begin_suppress_tokens, n));
		}
		return null !== e.guidance_scale && e.guidance_scale > 1 && s.push(new Ep(e.guidance_scale)), 0 === e.temperature && e.do_sample && (Ps.warn("`do_sample` changed to false because `temperature: 0` implies greedy sampling (always selecting the most likely token), which is incompatible with `do_sample: true`."), e.do_sample = !1), e.do_sample && null !== e.temperature && 1 !== e.temperature && s.push(new Ap(e.temperature)), null !== n && s.extend(n), s;
	}
	_prepare_generation_config(e, t, n = Sp) {
		const s = { ...this.config };
		for (const a of [
			"decoder",
			"generator",
			"text_config"
		]) a in s && Object.assign(s, s[a]);
		const r = new n(s);
		return Object.assign(r, this.generation_config ?? {}), e && Object.assign(r, e), t && Object.assign(r, Ts(t, Object.getOwnPropertyNames(r))), r;
	}
	_get_stopping_criteria(e, t = null) {
		const n = new Pp();
		return null !== e.max_length && n.push(new Ip(e.max_length, this.config.max_position_embeddings ?? null)), null !== e.eos_token_id && n.push(new Op(e.eos_token_id)), t && n.extend(t), n;
	}
	_validate_model_class() {
		if (!this.can_generate) {
			const e = [
				cf.MODEL_FOR_CAUSAL_LM_MAPPING_NAMES,
				cf.MODEL_FOR_VISION_2_SEQ_MAPPING_NAMES,
				cf.MODEL_FOR_SEQ_TO_SEQ_CAUSAL_LM_MAPPING_NAMES,
				cf.MODEL_FOR_SPEECH_SEQ_2_SEQ_MAPPING_NAMES
			].filter(Boolean), t = mf.get(this.constructor), n = /* @__PURE__ */ new Set(), s = this.config.model_type;
			for (const a of e) {
				const e = a?.get(s);
				e && n.add(e);
			}
			let r = `The current model class (${t}) is not compatible with \`.generate()\`, as it doesn't have a language model head.`;
			throw n.size > 0 && (r += ` Please use the following class instead: ${[...n].join(", ")}`), Error(r);
		}
	}
	prepare_inputs_for_generation(...e) {
		if (!this._prepare_inputs_for_generation) throw new Error("prepare_inputs_for_generation is not implemented for this model.");
		return this._prepare_inputs_for_generation(this, ...e);
	}
	_update_model_kwargs_for_generation({ generated_input_ids: e, outputs: t, model_inputs: n, is_encoder_decoder: s }) {
		return n.past_key_values = bf(t, n.past_key_values), n.input_ids = new $l("int64", e.flat(), [e.length, 1]), s ? "decoder_attention_mask" in n && (n.decoder_attention_mask = Yl([n.decoder_attention_mask, oc([n.decoder_attention_mask.dims[0], 1])], 1)) : n.attention_mask = Yl([n.attention_mask, oc([n.attention_mask.dims[0], 1])], 1), n.position_ids = null, n;
	}
	_prepare_model_inputs({ inputs: e, bos_token_id: t, model_kwargs: n }) {
		const s = Ts(n, this.forward_params), r = this.main_input_name;
		if (r in s) {
			if (e) throw new Error("`inputs`: {inputs}` were passed alongside {input_name} which is not allowed. Make sure to either pass {inputs} or {input_name}=...");
		} else s[r] = e;
		return {
			inputs_tensor: s[r],
			model_inputs: s,
			model_input_name: r
		};
	}
	async _prepare_encoder_decoder_kwargs_for_generation({ inputs_tensor: e, model_inputs: t, model_input_name: n, generation_config: s }) {
		if (this.sessions.model.inputNames.includes("inputs_embeds") && !t.inputs_embeds && "_prepare_inputs_embeds" in this) {
			const { input_ids: e, pixel_values: n, attention_mask: s, ...r } = t;
			t = {
				...r,
				...Ts(await this._prepare_inputs_embeds(t), ["inputs_embeds", "attention_mask"])
			};
		}
		let { last_hidden_state: r } = await yf(this, t);
		if (null !== s.guidance_scale && s.guidance_scale > 1) r = Yl([r, ac(r, 0)], 0), "attention_mask" in t && (t.attention_mask = Yl([t.attention_mask, cc(t.attention_mask)], 0));
		else if (t.decoder_input_ids) {
			const e = uf(t.decoder_input_ids).dims[0];
			if (e !== r.dims[0]) {
				if (1 !== r.dims[0]) throw new Error(`The encoder outputs have a different batch size (${r.dims[0]}) than the decoder inputs (${e}).`);
				r = Yl(Array.from({ length: e }, () => r), 0);
			}
		}
		return t.encoder_outputs = r, t;
	}
	_prepare_decoder_input_ids_for_generation({ batch_size: e, model_input_name: t, model_kwargs: n, decoder_start_token_id: s, bos_token_id: r, generation_config: a }) {
		let { decoder_input_ids: o, ...i } = n;
		if (!(o instanceof $l)) {
			if (o) Array.isArray(o[0]) || (o = Array.from({ length: e }, () => o));
			else if (s ??= r, "musicgen" === this.config.model_type) o = Array.from({ length: e * this.config.decoder.num_codebooks }, () => [s]);
			else if (Array.isArray(s)) {
				if (s.length !== e) throw new Error(`\`decoder_start_token_id\` expected to have length ${e} but got ${s.length}`);
				o = s;
			} else o = Array.from({ length: e }, () => [s]);
			o = uf(o);
		}
		return i.decoder_attention_mask = ic(o), {
			input_ids: o,
			model_inputs: i
		};
	}
	async generate({ inputs: e = null, generation_config: t = null, logits_processor: n = null, stopping_criteria: s = null, streamer: r = null, ...a }) {
		this._validate_model_class(), t = this._prepare_generation_config(t, a);
		let { inputs_tensor: o, model_inputs: i, model_input_name: l } = this._prepare_model_inputs({
			inputs: e,
			model_kwargs: a
		});
		const c = this.config.is_encoder_decoder;
		let u;
		c && ("encoder_outputs" in i || (i = await this._prepare_encoder_decoder_kwargs_for_generation({
			inputs_tensor: o,
			model_inputs: i,
			model_input_name: l,
			generation_config: t
		}))), c ? {input_ids: u, model_inputs: i} = this._prepare_decoder_input_ids_for_generation({
			batch_size: i[l].dims.at(0),
			model_input_name: l,
			model_kwargs: i,
			decoder_start_token_id: t.decoder_start_token_id,
			bos_token_id: t.bos_token_id,
			generation_config: t
		}) : u = i[l];
		let d = u.dims.at(-1);
		null !== t.max_new_tokens && (t.max_length = d + t.max_new_tokens);
		const _ = this._get_logits_processor(t, d, n), h = this._get_stopping_criteria(t, s), p = i[l].dims.at(0), f = zp.getSampler(t), m = new Array(p).fill(0), g = u.tolist();
		let w;
		r && r.put(g);
		let y = {}, b = {};
		for (;;) {
			if (i = this.prepare_inputs_for_generation(g, i, t), w = await this.forward(i), t.return_dict_in_generate) if (t.output_attentions) {
				const e = xf(w);
				for (const t in e) t in y || (y[t] = []), y[t].push(e[t]);
			} else this._return_dict_in_generate_keys && Object.assign(b, Ts(w, this._return_dict_in_generate_keys));
			const e = _(g, w.logits.slice(null, -1, null).to("float32")), n = [];
			for (let t = 0; t < e.dims.at(0); ++t) {
				const s = e[t], r = await f(s);
				for (const [e, a] of r) {
					const s = BigInt(e);
					m[t] += a, g[t].push(s), n.push([s]);
					break;
				}
			}
			if (r && r.put(n), h(g).every((e) => e)) break;
			i = this._update_model_kwargs_for_generation({
				generated_input_ids: n,
				outputs: w,
				model_inputs: i,
				is_encoder_decoder: c
			});
		}
		r && r.end();
		const x = new $l("int64", g.flat(), [g.length, g[0].length]), v = bf(w, i.past_key_values), M = new Set(Object.values(v));
		for (const k of Object.values(w)) "gpu-buffer" !== k.location || M.has(k) || k.dispose();
		return "past_key_values" in a || t.return_dict_in_generate || await v.dispose(), t.return_dict_in_generate ? {
			sequences: x,
			past_key_values: v,
			...y,
			...b
		} : x;
	}
	async _encode_input(e, t, n) {
		if (!Object.hasOwn(this.sessions, e)) throw new Error(`Model does not have a ${e} session.`);
		const s = this.sessions[e];
		return (await tp(s, Ts(t, s.inputNames)))[n];
	}
	async encode_image(e) {
		return this._encode_input("vision_encoder", e, "image_features");
	}
	async encode_text(e) {
		return this._encode_input("embed_tokens", e, "inputs_embeds");
	}
	async encode_audio(e) {
		return this._encode_input("audio_encoder", e, "audio_features");
	}
};
async function wf(e, t) {
	let { encoder_outputs: n, input_ids: s, decoder_input_ids: r, decoder_attention_mask: a, ...o } = t;
	return n || (n = (await yf(e, Ts(t, e.sessions.model.inputNames))).last_hidden_state), o.input_ids = r, o.encoder_hidden_states = n, e.sessions.decoder_model_merged.inputNames.includes("encoder_attention_mask") && (o.encoder_attention_mask = t.attention_mask), a && !o.attention_mask && (o.attention_mask = a), await Ef(e, o, !0);
}
async function yf(e, t) {
	const n = e.sessions.model, s = Ts(t, n.inputNames);
	if (n.inputNames.includes("inputs_embeds") && !s.inputs_embeds) {
		if (!t.input_ids) throw new Error("Both `input_ids` and `inputs_embeds` are missing in the model inputs.");
		s.inputs_embeds = await e.encode_text({ input_ids: t.input_ids });
	}
	if (n.inputNames.includes("token_type_ids") && !s.token_type_ids) {
		if (!s.input_ids) throw new Error("Both `input_ids` and `token_type_ids` are missing in the model inputs.");
		s.token_type_ids = cc(s.input_ids);
	}
	if (n.inputNames.includes("pixel_mask") && !s.pixel_mask) {
		if (!s.pixel_values) throw new Error("Both `pixel_values` and `pixel_mask` are missing in the model inputs.");
		const e = s.pixel_values.dims;
		s.pixel_mask = oc([
			e[0],
			e[2],
			e[3]
		]);
	}
	return await tp(n, s);
}
function bf(e, t) {
	const n = Object.create(null);
	for (const s in e) if (s.startsWith("present")) {
		const r = s.replace("present_ssm", "past_ssm").replace("present_conv", "past_conv").replace("present_recurrent", "past_recurrent").replace("present_compressor", "past_compressor").replace("present_indexer", "past_indexer").replace("present", "past_key_values");
		s.includes("encoder") && t ? n[r] = t[r] : n[r] = e[s];
	}
	return t ? (t.update(n), t) : new Dp(n);
}
function xf(e) {
	const t = {};
	for (const n of [
		"cross_attentions",
		"encoder_attentions",
		"decoder_attentions"
	]) for (const s in e) s.startsWith(n) && (n in t || (t[n] = []), t[n].push(e[s]));
	return t;
}
function vf(e, t) {
	return e.map((e) => "number" == typeof e ? e : t[e] ?? 0);
}
function Mf(e, t, n) {
	if (n && Object.keys(n).length > 0) return Object.assign(t, n), n;
	const s = e.sessions.decoder_model_merged ?? e.sessions.model, r = (t[e.main_input_name] ?? t.attention_mask)?.dims?.[0] ?? 1, a = Qh(e.config), o = e.config?.normalized_config?.num_heads, i = { batch_size: r };
	"number" == typeof o && (i["batch_size x num_heads"] = r * o);
	const l = Object.create(null);
	for (const c of s.inputMetadata) {
		if (!a.has(c.name)) continue;
		const e = vf(c.shape, i), n = e.reduce((e, t) => e * t, 1), s = Nl[c.type], r = new $l(c.type, new s(n), e);
		t[c.name] = r, l[c.name] = r;
	}
	return n ? (n.update(l), n) : new Dp(l);
}
function kf(e, t, n) {
	t.num_logits_to_keep || (e.sessions.decoder_model_merged ?? e.sessions.model)?.inputNames.includes("num_logits_to_keep") && (t.num_logits_to_keep = new $l("int64", [n], []));
}
async function Ef(e, t, n = !1) {
	const s = e.sessions[n ? "decoder_model_merged" : "model"], { past_key_values: r, ...a } = t;
	return s.inputNames.includes("use_cache_branch") && (a.use_cache_branch = df(null != r && Object.keys(r).length > 0)), s.inputNames.includes("position_ids") && a.attention_mask && !a.position_ids && (a.position_ids = function(e, t = null, n = 0) {
		const { input_ids: s, inputs_embeds: r, attention_mask: a } = e, { data: o, dims: i } = Cf(a, n);
		let l = new $l("int64", o, i);
		if (t) {
			const e = -(s ?? r).dims.at(1);
			l = l.slice(null, [e, null]);
		}
		return l;
	}(a, r, [
		"paligemma",
		"gemma3_text",
		"gemma3"
	].includes(e.config.model_type) ? 1 : 0)), kf(e, a, 0n), Mf(e, a, r), await tp(s, Ts(a, s.inputNames));
}
async function Af(e, { encode_function: t, merge_function: n, modality_input_names: s, modality_output_name: r, input_ids: a = null, attention_mask: o = null, position_ids: i = null, inputs_embeds: l = null, past_key_values: c = null, generation_config: u = null, logits_processor: d = null, num_logits_to_keep: _ = null, ...h }) {
	if (!l) {
		l = await e.encode_text({
			input_ids: a,
			...h
		});
		const i = Ts(h, s);
		if (Object.keys(i).length > 0) {
			if (1 !== a.dims[1]) {
				const e = await t({
					...i,
					...h
				});
				({inputs_embeds: l, attention_mask: o} = n({
					[r]: e,
					inputs_embeds: l,
					input_ids: a,
					attention_mask: o
				}));
			} else if (c && 1 === a.dims[1]) {
				const e = a.dims[1], t = c.get_seq_length();
				o = Yl([oc([a.dims[0], t]), o.slice(null, [o.dims[1] - e, o.dims[1]])], 1);
			}
		}
	}
	if (!i && [
		"qwen2_vl",
		"qwen2_vl_text",
		"qwen2_5_vl",
		"qwen2_5_vl_text",
		"qwen3_vl",
		"qwen3_vl_text",
		"qwen3_vl_moe",
		"qwen3_vl_moe_text",
		"qwen3_5",
		"qwen3_5_text",
		"qwen3_5_moe",
		"qwen3_5_moe_text",
		"glm_ocr",
		"glm_ocr_text"
	].includes(e.config.model_type)) {
		const { image_grid_thw: t, video_grid_thw: n } = h;
		[i] = e.get_rope_index(a, t, n, o);
	}
	return await Ef(e, {
		inputs_embeds: l,
		past_key_values: c,
		attention_mask: o,
		position_ids: i,
		generation_config: u,
		logits_processor: d,
		num_logits_to_keep: _
	}, !0);
}
function Cf(e, t = 0) {
	const [n, s] = e.dims, r = e.data, a = new BigInt64Array(r.length);
	for (let o = 0; o < n; ++o) {
		const e = o * s;
		let n = BigInt(t);
		for (let t = 0; t < s; ++t) {
			const s = e + t;
			0n === r[s] ? a[s] = BigInt(1) : (a[s] = n, n += r[s]);
		}
	}
	return {
		data: a,
		dims: e.dims
	};
}
function Tf(e, t, n, s) {
	const r = n.past_key_values ? n.past_key_values.get_seq_length() : 0;
	if (kf(e, n, 1n), !n.attention_mask) {
		let e;
		for (const t of [
			"input_ids",
			"inputs_embeds",
			"position_ids"
		]) if (n[t]) {
			e = n[t].dims;
			break;
		}
		if (!e) throw new Error("attention_mask is not provided, and unable to infer its shape from model inputs.");
		n.attention_mask = oc([e[0], r + e[1]]);
	}
	if (n.past_key_values) {
		const { input_ids: e, attention_mask: t } = n;
		t && t.dims[1] > e.dims[1] || r < e.dims[1] && (n.input_ids = e.slice(null, [r, null]));
	}
	return n;
}
function Sf(e, t, n, s) {
	return n.past_key_values && (t = t.map((e) => [e.at(-1)])), kf(e, n, 1n), {
		...n,
		decoder_input_ids: uf(t)
	};
}
function Ff(e, ...t) {
	return e.config.is_encoder_decoder ? Sf(e, ...t) : Tf(e, ...t);
}
function Pf({ modality_token_id: e, inputs_embeds: t, modality_features: n, input_ids: s, attention_mask: r }) {
	const a = s.tolist().map((t) => t.reduce((t, n, s) => (n == e && t.push(s), t), [])), o = a.reduce((e, t) => e + t.length, 0), i = n.dims[0];
	if (o !== i) throw new Error(`Number of tokens and features do not match: tokens: ${o}, features ${i}`);
	let l = 0;
	for (let c = 0; c < a.length; ++c) {
		const e = a[c], s = t[c];
		for (let t = 0; t < e.length; ++t) s[e[t]].data.set(n[l++].data);
	}
	return {
		inputs_embeds: t,
		attention_mask: r
	};
}
function If({ image_token_id: e, inputs_embeds: t, image_features: n, input_ids: s, attention_mask: r }) {
	return Pf({
		modality_token_id: e,
		inputs_embeds: t,
		modality_features: n,
		input_ids: s,
		attention_mask: r
	});
}
function Of({ audio_token_id: e, inputs_embeds: t, audio_features: n, input_ids: s, attention_mask: r }) {
	return Pf({
		modality_token_id: e,
		inputs_embeds: t,
		modality_features: n,
		input_ids: s,
		attention_mask: r
	});
}
var Lf = {};
Vn(Lf, {
	ASTForAudioClassification: () => Yf,
	ASTModel: () => Jf,
	ASTPreTrainedModel: () => Xf,
	AfmoeForCausalLM: () => jf,
	AfmoeModel: () => qf,
	AfmoePreTrainedModel: () => Vf,
	AlbertForMaskedLM: () => Df,
	AlbertForQuestionAnswering: () => Bf,
	AlbertForSequenceClassification: () => $f,
	AlbertModel: () => Nf,
	AlbertPreTrainedModel: () => zf,
	ApertusForCausalLM: () => Uf,
	ApertusModel: () => Gf,
	ApertusPreTrainedModel: () => Rf,
	ArceeForCausalLM: () => Qf,
	ArceeModel: () => Hf,
	ArceePreTrainedModel: () => Wf,
	BartForConditionalGeneration: () => em,
	BartForSequenceClassification: () => tm,
	BartModel: () => Zf,
	BartPretrainedModel: () => Kf,
	BaseModelOutput: () => sp,
	BeitForImageClassification: () => rm,
	BeitModel: () => sm,
	BeitPreTrainedModel: () => nm,
	BertForMaskedLM: () => im,
	BertForQuestionAnswering: () => um,
	BertForSequenceClassification: () => lm,
	BertForTokenClassification: () => cm,
	BertModel: () => om,
	BertPreTrainedModel: () => am,
	BlenderbotForConditionalGeneration: () => hm,
	BlenderbotModel: () => _m,
	BlenderbotPreTrainedModel: () => dm,
	BlenderbotSmallForConditionalGeneration: () => mm,
	BlenderbotSmallModel: () => fm,
	BlenderbotSmallPreTrainedModel: () => pm,
	BloomForCausalLM: () => ym,
	BloomModel: () => wm,
	BloomPreTrainedModel: () => gm,
	CHMv2ForDepthEstimation: () => Pm,
	CHMv2PreTrainedModel: () => Fm,
	CLIPModel: () => $m,
	CLIPPreTrainedModel: () => Nm,
	CLIPSegForImageSegmentation: () => qm,
	CLIPSegModel: () => Vm,
	CLIPSegPreTrainedModel: () => Um,
	CLIPTextModel: () => Bm,
	CLIPTextModelWithProjection: () => Dm,
	CLIPVisionModel: () => Rm,
	CLIPVisionModelWithProjection: () => Gm,
	CamembertForMaskedLM: () => vm,
	CamembertForQuestionAnswering: () => Em,
	CamembertForSequenceClassification: () => Mm,
	CamembertForTokenClassification: () => km,
	CamembertModel: () => xm,
	CamembertPreTrainedModel: () => bm,
	CausalLMOutput: () => lp,
	CausalLMOutputWithPast: () => cp,
	ChatterboxModel: () => Cm,
	ChatterboxPreTrainedModel: () => Am,
	ChineseCLIPModel: () => Sm,
	ChineseCLIPPreTrainedModel: () => Tm,
	ClapAudioModelWithProjection: () => zm,
	ClapModel: () => Om,
	ClapPreTrainedModel: () => Im,
	ClapTextModelWithProjection: () => Lm,
	CodeGenForCausalLM: () => Hm,
	CodeGenModel: () => Wm,
	CodeGenPreTrainedModel: () => jm,
	Cohere2ForCausalLM: () => Zm,
	Cohere2Model: () => Km,
	Cohere2PreTrainedModel: () => Ym,
	CohereAsrForConditionalGeneration: () => ng,
	CohereAsrModel: () => tg,
	CohereAsrPreTrainedModel: () => eg,
	CohereForCausalLM: () => Jm,
	CohereModel: () => Xm,
	CoherePreTrainedModel: () => Qm,
	ConvBertForMaskedLM: () => ag,
	ConvBertForQuestionAnswering: () => lg,
	ConvBertForSequenceClassification: () => og,
	ConvBertForTokenClassification: () => ig,
	ConvBertModel: () => rg,
	ConvBertPreTrainedModel: () => sg,
	ConvNextForImageClassification: () => dg,
	ConvNextModel: () => ug,
	ConvNextPreTrainedModel: () => cg,
	ConvNextV2ForImageClassification: () => pg,
	ConvNextV2Model: () => hg,
	ConvNextV2PreTrainedModel: () => _g,
	DFineForObjectDetection: () => xg,
	DFineModel: () => bg,
	DFinePreTrainedModel: () => yg,
	DINOv3ConvNextModel: () => pw,
	DINOv3ConvNextPreTrainedModel: () => hw,
	DINOv3ViTModel: () => mw,
	DINOv3ViTPreTrainedModel: () => fw,
	DPTForDepthEstimation: () => Cw,
	DPTModel: () => Aw,
	DPTPreTrainedModel: () => Ew,
	DacDecoderModel: () => Cg,
	DacDecoderOutput: () => Mg,
	DacEncoderModel: () => Ag,
	DacEncoderOutput: () => vg,
	DacModel: () => Eg,
	DacPreTrainedModel: () => kg,
	DebertaForMaskedLM: () => Fg,
	DebertaForQuestionAnswering: () => Og,
	DebertaForSequenceClassification: () => Pg,
	DebertaForTokenClassification: () => Ig,
	DebertaModel: () => Sg,
	DebertaPreTrainedModel: () => Tg,
	DebertaV2ForMaskedLM: () => Ug,
	DebertaV2ForQuestionAnswering: () => jg,
	DebertaV2ForSequenceClassification: () => Vg,
	DebertaV2ForTokenClassification: () => qg,
	DebertaV2Model: () => Gg,
	DebertaV2PreTrainedModel: () => Rg,
	DecisionTransformerModel: () => Hg,
	DecisionTransformerPreTrainedModel: () => Wg,
	DeepseekV3ForCausalLM: () => Ng,
	DeepseekV3Model: () => zg,
	DeepseekV3PreTrainedModel: () => Lg,
	DeepseekV4ForCausalLM: () => Dg,
	DeepseekV4Model: () => Bg,
	DeepseekV4PreTrainedModel: () => $g,
	DeiTForImageClassification: () => Jg,
	DeiTModel: () => Xg,
	DeiTPreTrainedModel: () => Qg,
	DepthAnythingForDepthEstimation: () => Kg,
	DepthAnythingPreTrainedModel: () => Yg,
	DepthProForDepthEstimation: () => ew,
	DepthProPreTrainedModel: () => Zg,
	DetrForObjectDetection: () => sw,
	DetrForSegmentation: () => rw,
	DetrModel: () => nw,
	DetrObjectDetectionOutput: () => aw,
	DetrPreTrainedModel: () => tw,
	DetrSegmentationOutput: () => ow,
	Dinov2ForImageClassification: () => cw,
	Dinov2Model: () => lw,
	Dinov2PreTrainedModel: () => iw,
	Dinov2WithRegistersForImageClassification: () => _w,
	Dinov2WithRegistersModel: () => dw,
	Dinov2WithRegistersPreTrainedModel: () => uw,
	DistilBertForMaskedLM: () => vw,
	DistilBertForQuestionAnswering: () => xw,
	DistilBertForSequenceClassification: () => yw,
	DistilBertForTokenClassification: () => bw,
	DistilBertModel: () => ww,
	DistilBertPreTrainedModel: () => gw,
	DonutSwinModel: () => kw,
	DonutSwinPreTrainedModel: () => Mw,
	EdgeTamModel: () => bE,
	EfficientNetForImageClassification: () => Fw,
	EfficientNetModel: () => Sw,
	EfficientNetPreTrainedModel: () => Tw,
	ElectraForMaskedLM: () => Ow,
	ElectraForQuestionAnswering: () => Nw,
	ElectraForSequenceClassification: () => Lw,
	ElectraForTokenClassification: () => zw,
	ElectraModel: () => Iw,
	ElectraPreTrainedModel: () => Pw,
	EmbeddingGemma2Model: () => Bw,
	EmbeddingGemma2PreTrainedModel: () => $w,
	Ernie4_5ForCausalLM: () => Gw,
	Ernie4_5Model: () => Rw,
	Ernie4_5PretrainedModel: () => Dw,
	EsmForMaskedLM: () => qw,
	EsmForSequenceClassification: () => jw,
	EsmForTokenClassification: () => Ww,
	EsmModel: () => Vw,
	EsmPreTrainedModel: () => Uw,
	EuroBertForMaskedLM: () => Xw,
	EuroBertForSequenceClassification: () => Jw,
	EuroBertForTokenClassification: () => Yw,
	EuroBertModel: () => Qw,
	EuroBertPreTrainedModel: () => Hw,
	ExaoneForCausalLM: () => ey,
	ExaoneModel: () => Zw,
	ExaonePreTrainedModel: () => Kw,
	FalconForCausalLM: () => sy,
	FalconH1ForCausalLM: () => oy,
	FalconH1Model: () => ay,
	FalconH1PreTrainedModel: () => ry,
	FalconModel: () => ny,
	FalconPreTrainedModel: () => ty,
	FastViTForImageClassification: () => cy,
	FastViTModel: () => ly,
	FastViTPreTrainedModel: () => iy,
	Florence2ForConditionalGeneration: () => dy,
	Florence2PreTrainedModel: () => uy,
	GLPNForDepthEstimation: () => jy,
	GLPNModel: () => qy,
	GLPNPreTrainedModel: () => Vy,
	GPT2LMHeadModel: () => ob,
	GPT2Model: () => ab,
	GPT2PreTrainedModel: () => rb,
	GPTBigCodeForCausalLM: () => Qy,
	GPTBigCodeModel: () => Hy,
	GPTBigCodePreTrainedModel: () => Wy,
	GPTJForCausalLM: () => cb,
	GPTJModel: () => lb,
	GPTJPreTrainedModel: () => ib,
	GPTNeoForCausalLM: () => Yy,
	GPTNeoModel: () => Jy,
	GPTNeoPreTrainedModel: () => Xy,
	GPTNeoXForCausalLM: () => eb,
	GPTNeoXModel: () => Zy,
	GPTNeoXPreTrainedModel: () => Ky,
	Gemma2ForCausalLM: () => gy,
	Gemma2Model: () => my,
	Gemma2PreTrainedModel: () => fy,
	Gemma3ForCausalLM: () => Ey,
	Gemma3ForConditionalGeneration: () => ky,
	Gemma3Model: () => My,
	Gemma3PreTrainedModel: () => vy,
	Gemma3nForCausalLM: () => Ty,
	Gemma3nForConditionalGeneration: () => Cy,
	Gemma3nPreTrainedModel: () => Ay,
	Gemma4ForCausalLM: () => Fy,
	Gemma4ForConditionalGeneration: () => Sy,
	GemmaForCausalLM: () => py,
	GemmaModel: () => hy,
	GemmaPreTrainedModel: () => _y,
	GlmForCausalLM: () => Oy,
	GlmModel: () => Iy,
	GlmMoeDsaForCausalLM: () => Ny,
	GlmMoeDsaModel: () => zy,
	GlmMoeDsaPreTrainedModel: () => Ly,
	GlmOcrForConditionalGeneration: () => Uy,
	GlmPreTrainedModel: () => Py,
	GptOssForCausalLM: () => sb,
	GptOssModel: () => nb,
	GptOssPreTrainedModel: () => tb,
	GraniteForCausalLM: () => _b,
	GraniteModel: () => db,
	GraniteMoeHybridForCausalLM: () => fb,
	GraniteMoeHybridModel: () => pb,
	GraniteMoeHybridPreTrainedModel: () => hb,
	GranitePreTrainedModel: () => ub,
	GraniteSpeechForConditionalGeneration: () => wb,
	GroundingDinoForObjectDetection: () => bb,
	GroundingDinoPreTrainedModel: () => yb,
	GroupViTModel: () => vb,
	GroupViTPreTrainedModel: () => xb,
	HeliumForCausalLM: () => Eb,
	HeliumModel: () => kb,
	HeliumPreTrainedModel: () => Mb,
	HieraForImageClassification: () => Tb,
	HieraModel: () => Cb,
	HieraPreTrainedModel: () => Ab,
	HrmTextForCausalLM: () => Pb,
	HrmTextModel: () => Fb,
	HrmTextPreTrainedModel: () => Sb,
	HubertForCTC: () => Db,
	HubertForSequenceClassification: () => Rb,
	HubertModel: () => Bb,
	HubertPreTrainedModel: () => $b,
	HunYuanDenseV1ForCausalLM: () => Vb,
	HunYuanDenseV1Model: () => Ub,
	HunYuanDenseV1PreTrainedModel: () => Gb,
	IJepaForImageClassification: () => Hb,
	IJepaModel: () => Wb,
	IJepaPreTrainedModel: () => jb,
	Idefics3ForConditionalGeneration: () => qb,
	ImageMattingOutput: () => dp,
	JAISLMHeadModel: () => Jb,
	JAISModel: () => Xb,
	JAISPreTrainedModel: () => Qb,
	JinaCLIPModel: () => Kb,
	JinaCLIPPreTrainedModel: () => Yb,
	JinaCLIPTextModel: () => Zb,
	JinaCLIPVisionModel: () => ex,
	Lfm2ForCausalLM: () => sx,
	Lfm2Model: () => nx,
	Lfm2MoeForCausalLM: () => ix,
	Lfm2MoeModel: () => ox,
	Lfm2MoePreTrainedModel: () => ax,
	Lfm2PreTrainedModel: () => tx,
	Lfm2VlForConditionalGeneration: () => lx,
	Lfm3ForCausalLM: () => dx,
	Lfm3Model: () => ux,
	Lfm3PreTrainedModel: () => cx,
	Lfm3VlForConditionalGeneration: () => _x,
	LightOnOcrForConditionalGeneration: () => rx,
	LiteWhisperForConditionalGeneration: () => kC,
	Llama4ForCausalLM: () => gx,
	Llama4PreTrainedModel: () => mx,
	LlamaForCausalLM: () => fx,
	LlamaModel: () => px,
	LlamaPreTrainedModel: () => hx,
	LlavaForConditionalGeneration: () => yy,
	LlavaOnevisionForConditionalGeneration: () => yy,
	LlavaPreTrainedModel: () => wy,
	LlavaQwen2ForCausalLM: () => xy,
	LongT5ForConditionalGeneration: () => bx,
	LongT5Model: () => yx,
	LongT5PreTrainedModel: () => wx,
	M2M100ForConditionalGeneration: () => Mx,
	M2M100Model: () => vx,
	M2M100PreTrainedModel: () => xx,
	MBartForCausalLM: () => Lx,
	MBartForConditionalGeneration: () => Ix,
	MBartForSequenceClassification: () => Ox,
	MBartModel: () => Px,
	MBartPreTrainedModel: () => Fx,
	MPNetForMaskedLM: () => Jv,
	MPNetForQuestionAnswering: () => Zv,
	MPNetForSequenceClassification: () => Yv,
	MPNetForTokenClassification: () => Kv,
	MPNetModel: () => Xv,
	MPNetPreTrainedModel: () => Qv,
	MT5ForConditionalGeneration: () => aM,
	MT5Model: () => rM,
	MT5PreTrainedModel: () => sM,
	MarianMTModel: () => Ax,
	MarianModel: () => Ex,
	MarianPreTrainedModel: () => kx,
	MaskFormerForInstanceSegmentation: () => Sx,
	MaskFormerModel: () => Tx,
	MaskFormerPreTrainedModel: () => Cx,
	MaskedLMOutput: () => op,
	Metric3DForDepthEstimation: () => Nx,
	Metric3DPreTrainedModel: () => zx,
	Metric3Dv2ForDepthEstimation: () => Bx,
	Metric3Dv2PreTrainedModel: () => $x,
	MgpstrForSceneTextRecognition: () => Gx,
	MgpstrModelOutput: () => Dx,
	MgpstrPreTrainedModel: () => Rx,
	MimiDecoderModel: () => Hx,
	MimiDecoderOutput: () => Vx,
	MimiEncoderModel: () => Wx,
	MimiEncoderOutput: () => Ux,
	MimiModel: () => jx,
	MimiPreTrainedModel: () => qx,
	Ministral3ForCausalLM: () => Zx,
	Ministral3Model: () => Kx,
	Ministral3PreTrainedModel: () => Yx,
	MinistralForCausalLM: () => Jx,
	MinistralModel: () => Xx,
	MinistralPreTrainedModel: () => Qx,
	Mistral3ForConditionalGeneration: () => sv,
	Mistral4ForCausalLM: () => ov,
	Mistral4Model: () => av,
	Mistral4PreTrainedModel: () => rv,
	MistralForCausalLM: () => nv,
	MistralModel: () => tv,
	MistralPreTrainedModel: () => ev,
	MobileBertForMaskedLM: () => cv,
	MobileBertForQuestionAnswering: () => dv,
	MobileBertForSequenceClassification: () => uv,
	MobileBertModel: () => lv,
	MobileBertPreTrainedModel: () => iv,
	MobileLLMForCausalLM: () => pv,
	MobileLLMModel: () => hv,
	MobileLLMPreTrainedModel: () => _v,
	MobileNetV1ForImageClassification: () => gv,
	MobileNetV1ForSemanticSegmentation: () => wv,
	MobileNetV1Model: () => mv,
	MobileNetV1PreTrainedModel: () => fv,
	MobileNetV2ForImageClassification: () => xv,
	MobileNetV2ForSemanticSegmentation: () => vv,
	MobileNetV2Model: () => bv,
	MobileNetV2PreTrainedModel: () => yv,
	MobileNetV3ForImageClassification: () => Ev,
	MobileNetV3ForSemanticSegmentation: () => Av,
	MobileNetV3Model: () => kv,
	MobileNetV3PreTrainedModel: () => Mv,
	MobileNetV4ForImageClassification: () => Sv,
	MobileNetV4ForSemanticSegmentation: () => Fv,
	MobileNetV4Model: () => Tv,
	MobileNetV4PreTrainedModel: () => Cv,
	MobileViTForImageClassification: () => Ov,
	MobileViTModel: () => Iv,
	MobileViTPreTrainedModel: () => Pv,
	MobileViTV2ForImageClassification: () => Nv,
	MobileViTV2Model: () => zv,
	MobileViTV2PreTrainedModel: () => Lv,
	ModelOutput: () => np,
	ModernBertDecoderForCausalLM: () => qv,
	ModernBertDecoderModel: () => Vv,
	ModernBertDecoderPreTrainedModel: () => Uv,
	ModernBertForMaskedLM: () => Dv,
	ModernBertForSequenceClassification: () => Rv,
	ModernBertForTokenClassification: () => Gv,
	ModernBertModel: () => Bv,
	ModernBertPreTrainedModel: () => $v,
	Moondream1ForConditionalGeneration: () => by,
	MoonshineForConditionalGeneration: () => Hv,
	MoonshineModel: () => Wv,
	MoonshinePreTrainedModel: () => jv,
	MptForCausalLM: () => nM,
	MptModel: () => tM,
	MptPreTrainedModel: () => eM,
	MultiModalityCausalLM: () => iM,
	MultiModalityPreTrainedModel: () => oM,
	MusicgenForCausalLM: () => uM,
	MusicgenForConditionalGeneration: () => dM,
	MusicgenModel: () => cM,
	MusicgenPreTrainedModel: () => lM,
	NanoChatForCausalLM: () => pM,
	NanoChatModel: () => hM,
	NanoChatPreTrainedModel: () => _M,
	NemotronHForCausalLM: () => gM,
	NemotronHModel: () => mM,
	NemotronHPreTrainedModel: () => fM,
	NeoBertForMaskedLM: () => bM,
	NeoBertForQuestionAnswering: () => MM,
	NeoBertForSequenceClassification: () => xM,
	NeoBertForTokenClassification: () => vM,
	NeoBertModel: () => yM,
	NeoBertPreTrainedModel: () => wM,
	NomicBertModel: () => EM,
	NomicBertPreTrainedModel: () => kM,
	OPTForCausalLM: () => WM,
	OPTModel: () => jM,
	OPTPreTrainedModel: () => qM,
	Olmo2ForCausalLM: () => PM,
	Olmo2Model: () => FM,
	Olmo2PreTrainedModel: () => SM,
	Olmo3ForCausalLM: () => LM,
	Olmo3Model: () => OM,
	Olmo3PreTrainedModel: () => IM,
	OlmoForCausalLM: () => TM,
	OlmoHybridForCausalLM: () => $M,
	OlmoHybridModel: () => NM,
	OlmoHybridPreTrainedModel: () => zM,
	OlmoModel: () => CM,
	OlmoPreTrainedModel: () => AM,
	OpenAIPrivacyFilterForTokenClassification: () => RM,
	OpenAIPrivacyFilterModel: () => DM,
	OpenAIPrivacyFilterPreTrainedModel: () => BM,
	OpenELMForCausalLM: () => VM,
	OpenELMModel: () => UM,
	OpenELMPreTrainedModel: () => GM,
	OwlViTForObjectDetection: () => KM,
	OwlViTModel: () => YM,
	OwlViTPreTrainedModel: () => JM,
	Owlv2ForObjectDetection: () => XM,
	Owlv2Model: () => QM,
	Owlv2PreTrainedModel: () => HM,
	PaliGemmaForConditionalGeneration: () => ZM,
	ParakeetForCTC: () => tk,
	ParakeetPreTrainedModel: () => ek,
	PatchTSMixerForPrediction: () => rk,
	PatchTSMixerModel: () => sk,
	PatchTSMixerPreTrainedModel: () => nk,
	PatchTSTForPrediction: () => ik,
	PatchTSTModel: () => ok,
	PatchTSTPreTrainedModel: () => ak,
	Phi3ForCausalLM: () => hk,
	Phi3Model: () => _k,
	Phi3PreTrainedModel: () => dk,
	Phi3VForCausalLM: () => fk,
	Phi3VPreTrainedModel: () => pk,
	PhiForCausalLM: () => uk,
	PhiModel: () => ck,
	PhiPreTrainedModel: () => lk,
	PreTrainedModel: () => gf,
	PvtForImageClassification: () => wk,
	PvtModel: () => gk,
	PvtPreTrainedModel: () => mk,
	PyAnnoteForAudioFrameClassification: () => xk,
	PyAnnoteModel: () => bk,
	PyAnnotePreTrainedModel: () => yk,
	QuestionAnsweringModelOutput: () => ip,
	Qwen2ForCausalLM: () => kk,
	Qwen2Model: () => Mk,
	Qwen2MoeForCausalLM: () => Ck,
	Qwen2MoeModel: () => Ak,
	Qwen2MoePreTrainedModel: () => Ek,
	Qwen2PreTrainedModel: () => vk,
	Qwen2VLForCausalLM: () => Dy,
	Qwen2VLForConditionalGeneration: () => By,
	Qwen2VLPreTrainedModel: () => $y,
	Qwen2_5_VLForCausalLM: () => Gy,
	Qwen2_5_VLForConditionalGeneration: () => Ry,
	Qwen3ForCausalLM: () => Fk,
	Qwen3Model: () => Sk,
	Qwen3MoeForCausalLM: () => Ok,
	Qwen3MoeModel: () => Ik,
	Qwen3MoePreTrainedModel: () => Pk,
	Qwen3NextForCausalLM: () => Nk,
	Qwen3NextModel: () => zk,
	Qwen3NextPreTrainedModel: () => Lk,
	Qwen3PreTrainedModel: () => Tk,
	Qwen3VLForCausalLM: () => Bk,
	Qwen3VLForConditionalGeneration: () => $k,
	Qwen3VLMoeForCausalLM: () => Rk,
	Qwen3VLMoeForConditionalGeneration: () => Dk,
	Qwen3_5ForCausalLM: () => Uk,
	Qwen3_5ForConditionalGeneration: () => Gk,
	Qwen3_5MoeForCausalLM: () => qk,
	Qwen3_5MoeForConditionalGeneration: () => Vk,
	RFDetrForObjectDetection: () => Jk,
	RFDetrModel: () => Xk,
	RFDetrObjectDetectionOutput: () => Yk,
	RFDetrPreTrainedModel: () => Qk,
	RTDetrForObjectDetection: () => gg,
	RTDetrModel: () => mg,
	RTDetrObjectDetectionOutput: () => wg,
	RTDetrPreTrainedModel: () => fg,
	RTDetrV2ForObjectDetection: () => _E,
	RTDetrV2Model: () => dE,
	RTDetrV2ObjectDetectionOutput: () => hE,
	RTDetrV2PreTrainedModel: () => uE,
	ResNetForImageClassification: () => Hk,
	ResNetModel: () => Wk,
	ResNetPreTrainedModel: () => jk,
	RoFormerForMaskedLM: () => oE,
	RoFormerForQuestionAnswering: () => cE,
	RoFormerForSequenceClassification: () => iE,
	RoFormerForTokenClassification: () => lE,
	RoFormerModel: () => aE,
	RoFormerPreTrainedModel: () => rE,
	RobertaForMaskedLM: () => eE,
	RobertaForQuestionAnswering: () => sE,
	RobertaForSequenceClassification: () => tE,
	RobertaForTokenClassification: () => nE,
	RobertaModel: () => Zk,
	RobertaPreTrainedModel: () => Kk,
	Sam2ImageSegmentationOutput: () => gE,
	Sam2Model: () => yE,
	Sam2PreTrainedModel: () => wE,
	Sam3TrackerModel: () => xE,
	SamImageSegmentationOutput: () => pE,
	SamModel: () => mE,
	SamPreTrainedModel: () => fE,
	SapiensForDepthEstimation: () => kE,
	SapiensForNormalEstimation: () => EE,
	SapiensForSemanticSegmentation: () => ME,
	SapiensPreTrainedModel: () => vE,
	SegformerForImageClassification: () => TE,
	SegformerForSemanticSegmentation: () => SE,
	SegformerModel: () => CE,
	SegformerPreTrainedModel: () => AE,
	Seq2SeqLMOutput: () => up,
	SequenceClassifierOutput: () => rp,
	SiglipModel: () => PE,
	SiglipPreTrainedModel: () => FE,
	SiglipTextModel: () => IE,
	SiglipVisionModel: () => OE,
	SmolLM3ForCausalLM: () => NE,
	SmolLM3Model: () => zE,
	SmolLM3PreTrainedModel: () => LE,
	SmolVLMForConditionalGeneration: () => $E,
	SnacDecoderModel: () => GE,
	SnacEncoderModel: () => RE,
	SnacModel: () => DE,
	SnacPreTrainedModel: () => BE,
	SolarOpenForCausalLM: () => qE,
	SolarOpenModel: () => VE,
	SolarOpenPreTrainedModel: () => UE,
	SpeechT5ForSpeechToText: () => HE,
	SpeechT5ForTextToSpeech: () => QE,
	SpeechT5HifiGan: () => XE,
	SpeechT5Model: () => WE,
	SpeechT5PreTrainedModel: () => jE,
	SqueezeBertForMaskedLM: () => KE,
	SqueezeBertForQuestionAnswering: () => eA,
	SqueezeBertForSequenceClassification: () => ZE,
	SqueezeBertModel: () => YE,
	SqueezeBertPreTrainedModel: () => JE,
	StableLmForCausalLM: () => sA,
	StableLmModel: () => nA,
	StableLmPreTrainedModel: () => tA,
	Starcoder2ForCausalLM: () => oA,
	Starcoder2Model: () => aA,
	Starcoder2PreTrainedModel: () => rA,
	StyleTextToSpeech2Model: () => lA,
	StyleTextToSpeech2PreTrainedModel: () => iA,
	SupertonicForConditionalGeneration: () => uA,
	SupertonicPreTrainedModel: () => cA,
	Swin2SRForImageSuperResolution: () => gA,
	Swin2SRModel: () => mA,
	Swin2SRPreTrainedModel: () => fA,
	SwinForImageClassification: () => hA,
	SwinForSemanticSegmentation: () => pA,
	SwinModel: () => _A,
	SwinPreTrainedModel: () => dA,
	T5ForConditionalGeneration: () => bA,
	T5Model: () => yA,
	T5PreTrainedModel: () => wA,
	TableTransformerForObjectDetection: () => MA,
	TableTransformerModel: () => vA,
	TableTransformerObjectDetectionOutput: () => kA,
	TableTransformerPreTrainedModel: () => xA,
	TokenClassifierOutput: () => ap,
	TrOCRForCausalLM: () => AA,
	TrOCRPreTrainedModel: () => EA,
	UltravoxModel: () => gb,
	UltravoxPreTrainedModel: () => mb,
	UniSpeechForCTC: () => SA,
	UniSpeechForSequenceClassification: () => FA,
	UniSpeechModel: () => TA,
	UniSpeechPreTrainedModel: () => CA,
	UniSpeechSatForAudioFrameClassification: () => zA,
	UniSpeechSatForCTC: () => OA,
	UniSpeechSatForSequenceClassification: () => LA,
	UniSpeechSatModel: () => IA,
	UniSpeechSatPreTrainedModel: () => PA,
	VaultGemmaForCausalLM: () => BA,
	VaultGemmaModel: () => $A,
	VaultGemmaPreTrainedModel: () => NA,
	ViTForImageClassification: () => UA,
	ViTMAEModel: () => qA,
	ViTMAEPreTrainedModel: () => VA,
	ViTMSNForImageClassification: () => HA,
	ViTMSNModel: () => WA,
	ViTMSNPreTrainedModel: () => jA,
	ViTModel: () => GA,
	ViTPreTrainedModel: () => RA,
	VisionEncoderDecoderModel: () => DA,
	VitMatteForImageMatting: () => XA,
	VitMattePreTrainedModel: () => QA,
	VitPoseForPoseEstimation: () => YA,
	VitPosePreTrainedModel: () => JA,
	VitsModel: () => eC,
	VitsModelOutput: () => KA,
	VitsPreTrainedModel: () => ZA,
	VoxtralForConditionalGeneration: () => tC,
	VoxtralRealtimeForConditionalGeneration: () => oC,
	VoxtralRealtimePreTrainedModel: () => aC,
	Wav2Vec2BertForCTC: () => cC,
	Wav2Vec2BertForSequenceClassification: () => uC,
	Wav2Vec2BertModel: () => lC,
	Wav2Vec2BertPreTrainedModel: () => iC,
	Wav2Vec2ForAudioFrameClassification: () => Nb,
	Wav2Vec2ForCTC: () => Lb,
	Wav2Vec2ForSequenceClassification: () => zb,
	Wav2Vec2Model: () => Ob,
	Wav2Vec2PreTrainedModel: () => Ib,
	WavLMForAudioFrameClassification: () => gC,
	WavLMForCTC: () => pC,
	WavLMForSequenceClassification: () => fC,
	WavLMForXVector: () => mC,
	WavLMModel: () => hC,
	WavLMPreTrainedModel: () => _C,
	WeSpeakerResNetModel: () => yC,
	WeSpeakerResNetPreTrainedModel: () => wC,
	WhisperForConditionalGeneration: () => MC,
	WhisperModel: () => vC,
	WhisperPreTrainedModel: () => xC,
	XLMForQuestionAnswering: () => FC,
	XLMForSequenceClassification: () => TC,
	XLMForTokenClassification: () => SC,
	XLMModel: () => AC,
	XLMPreTrainedModel: () => EC,
	XLMRobertaForMaskedLM: () => OC,
	XLMRobertaForQuestionAnswering: () => NC,
	XLMRobertaForSequenceClassification: () => LC,
	XLMRobertaForTokenClassification: () => zC,
	XLMRobertaModel: () => IC,
	XLMRobertaPreTrainedModel: () => PC,
	XLMWithLMHeadModel: () => CC,
	XVectorOutput: () => dC,
	YolosForObjectDetection: () => DC,
	YolosModel: () => BC,
	YolosObjectDetectionOutput: () => RC,
	YolosPreTrainedModel: () => $C,
	YoutuForCausalLM: () => VC,
	YoutuModel: () => UC,
	YoutuPreTrainedModel: () => GC,
	ZayaForCausalLM: () => WC,
	ZayaModel: () => jC,
	ZayaPreTrainedModel: () => qC
});
var zf = class extends gf {}, Nf = class extends zf {}, $f = class extends zf {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, Bf = class extends zf {
	async _call(e) {
		return new ip(await super._call(e));
	}
}, Df = class extends zf {
	async _call(e) {
		return new op(await super._call(e));
	}
}, Rf = class extends gf {}, Gf = class extends Rf {}, Uf = class extends Rf {}, Vf = class extends gf {}, qf = class extends Vf {}, jf = class extends Vf {}, Wf = class extends gf {}, Hf = class extends Wf {}, Qf = class extends Wf {}, Xf = class extends gf {}, Jf = class extends Xf {}, Yf = class extends Xf {}, Kf = class extends gf {}, Zf = class extends Kf {}, em = class extends Kf {}, tm = class extends Kf {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, nm = class extends gf {}, sm = class extends nm {}, rm = class extends nm {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, am = class extends gf {}, om = class extends am {}, im = class extends am {
	async _call(e) {
		return new op(await super._call(e));
	}
}, lm = class extends am {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, cm = class extends am {
	async _call(e) {
		return new ap(await super._call(e));
	}
}, um = class extends am {
	async _call(e) {
		return new ip(await super._call(e));
	}
}, dm = class extends gf {}, _m = class extends dm {}, hm = class extends dm {}, pm = class extends gf {}, fm = class extends pm {}, mm = class extends pm {}, gm = class extends gf {}, wm = class extends gm {}, ym = class extends gm {}, bm = class extends gf {}, xm = class extends bm {}, vm = class extends bm {
	async _call(e) {
		return new op(await super._call(e));
	}
}, Mm = class extends bm {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, km = class extends bm {
	async _call(e) {
		return new ap(await super._call(e));
	}
}, Em = class extends bm {
	async _call(e) {
		return new ip(await super._call(e));
	}
}, Am = class extends gf {
	forward_params = [
		"input_ids",
		"inputs_embeds",
		"attention_mask",
		"position_ids",
		"audio_values",
		"exaggeration",
		"audio_features",
		"audio_tokens",
		"speaker_embeddings",
		"speaker_features",
		"past_key_values"
	];
	main_input_name = "input_ids";
	_return_dict_in_generate_keys = [
		"audio_tokens",
		"speaker_embeddings",
		"speaker_features"
	];
}, Cm = class extends Am {
	async encode_speech(e) {
		return tp(this.sessions.speech_encoder, { audio_values: e });
	}
	async forward({ input_ids: e = null, attention_mask: t = null, audio_values: n = null, exaggeration: s = null, position_ids: r = null, inputs_embeds: a = null, past_key_values: o = null, generation_config: i = null, logits_processor: l = null, num_logits_to_keep: c = null, audio_features: u = null, audio_tokens: d = null, speaker_embeddings: _ = null, speaker_features: h = null, ...p }) {
		let f;
		if (!a) {
			const i = this.sessions.embed_tokens.inputNames, l = { input_ids: e };
			if (i.includes("exaggeration")) {
				if (!(s instanceof $l)) {
					const t = e.dims[0];
					if (null == s) s = rc([t], .5);
					else if ("number" == typeof s) s = rc([t], s);
					else {
						if (!Array.isArray(s)) throw new Error("Unsupported type for `exaggeration` input");
						s = new $l("float32", s, [t]);
					}
				}
				l.exaggeration = s;
			}
			if (i.includes("position_ids") && (l.position_ids = r), {inputs_embeds: a} = await tp(this.sessions.embed_tokens, l), u && d && _ && h && (f = {
				audio_features: u,
				audio_tokens: d,
				speaker_embeddings: _,
				speaker_features: h
			}), f || n) f ??= await this.encode_speech(n), t = oc([(a = Yl([f.audio_features, a], 1)).dims[0], a.dims[1]]);
			else {
				const e = a.dims[1];
				if (!o || 1 !== e) throw new Error("Incorrect state encountered during generation.");
				const n = o.get_seq_length();
				t = oc([a.dims[0], n + e]);
			}
		}
		return {
			...await Ef(this, {
				inputs_embeds: a,
				past_key_values: o,
				attention_mask: t,
				generation_config: i,
				logits_processor: l,
				num_logits_to_keep: c
			}, !1),
			...f
		};
	}
	prepare_inputs_for_generation(e, t, n) {
		return !t.position_ids && this.sessions.embed_tokens.inputNames.includes("position_ids") && (1 === t.input_ids.dims[1] ? t.position_ids = new $l("int64", Array.from({ length: e.length }, (t, n) => e[n].length - e[n].findLastIndex((e) => 6561n == e) - 1), [e.length, 1]) : t.position_ids = new $l("int64", t.input_ids.tolist().map((e) => {
			let t = 0;
			return e.map((e) => e >= 6561n ? 0 : t++);
		}).flat(), t.input_ids.dims)), 1 === t.input_ids.dims[1] && (delete t.audio_values, delete t.audio_features, delete t.audio_tokens, delete t.speaker_embeddings, delete t.speaker_features), Tf(this, 0, t);
	}
	async generate(e) {
		const t = e.past_key_values, { sequences: n, audio_tokens: s, speaker_embeddings: r, speaker_features: a, past_key_values: o } = await super.generate({
			...e,
			return_dict_in_generate: !0
		});
		try {
			const t = n.slice(null, [e.input_ids.dims[1], -1]), o = Yl([
				s,
				t,
				rc([t.dims[0], 3], 4299n)
			], 1), { waveform: i } = await tp(this.sessions.conditional_decoder, {
				speech_tokens: o,
				speaker_features: a,
				speaker_embeddings: r
			});
			return i;
		} finally {
			o !== t && await o?.dispose();
		}
	}
}, Tm = class extends gf {}, Sm = class extends Tm {}, Fm = class extends gf {}, Pm = class extends Fm {}, Im = class extends gf {}, Om = class extends Im {}, Lm = class extends Im {
	static async from_pretrained(e, t = {}) {
		return super.from_pretrained(e, {
			...t,
			model_file_name: t.model_file_name ?? "text_model"
		});
	}
}, zm = class extends Im {
	static async from_pretrained(e, t = {}) {
		return super.from_pretrained(e, {
			...t,
			model_file_name: t.model_file_name ?? "audio_model"
		});
	}
}, Nm = class extends gf {}, $m = class extends Nm {}, Bm = class extends Nm {
	static async from_pretrained(e, t = {}) {
		return super.from_pretrained(e, {
			...t,
			model_file_name: t.model_file_name ?? "text_model"
		});
	}
}, Dm = class extends Nm {
	static async from_pretrained(e, t = {}) {
		return super.from_pretrained(e, {
			...t,
			model_file_name: t.model_file_name ?? "text_model"
		});
	}
}, Rm = class extends Nm {
	static async from_pretrained(e, t = {}) {
		return super.from_pretrained(e, {
			...t,
			model_file_name: t.model_file_name ?? "vision_model"
		});
	}
}, Gm = class extends Nm {
	static async from_pretrained(e, t = {}) {
		return super.from_pretrained(e, {
			...t,
			model_file_name: t.model_file_name ?? "vision_model"
		});
	}
}, Um = class extends gf {}, Vm = class extends Um {}, qm = class extends Um {}, jm = class extends gf {}, Wm = class extends jm {}, Hm = class extends jm {}, Qm = class extends gf {}, Xm = class extends Qm {}, Jm = class extends Qm {}, Ym = class extends gf {}, Km = class extends Ym {}, Zm = class extends Ym {}, eg = class extends gf {
	requires_attention_mask = !1;
	main_input_name = "input_features";
	forward_params = [
		"input_features",
		"decoder_input_ids",
		"decoder_attention_mask",
		"past_key_values"
	];
}, tg = class extends eg {}, ng = class extends eg {}, sg = class extends gf {}, rg = class extends sg {}, ag = class extends sg {
	async _call(e) {
		return new op(await super._call(e));
	}
}, og = class extends sg {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, ig = class extends sg {
	async _call(e) {
		return new ap(await super._call(e));
	}
}, lg = class extends sg {
	async _call(e) {
		return new ip(await super._call(e));
	}
}, cg = class extends gf {}, ug = class extends cg {}, dg = class extends cg {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, _g = class extends gf {}, hg = class extends _g {}, pg = class extends _g {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, fg = class extends gf {}, mg = class extends fg {}, gg = class extends fg {
	async _call(e) {
		return new wg(await super._call(e));
	}
}, wg = class extends np {
	constructor({ logits: e, pred_boxes: t }) {
		super(), this.logits = e, this.pred_boxes = t;
	}
}, yg = class extends gf {}, bg = class extends yg {}, xg = class extends yg {
	async _call(e) {
		return new wg(await super._call(e));
	}
}, vg = class extends np {
	constructor({ audio_codes: e }) {
		super(), this.audio_codes = e;
	}
}, Mg = class extends np {
	constructor({ audio_values: e }) {
		super(), this.audio_values = e;
	}
}, kg = class extends gf {
	main_input_name = "input_values";
	forward_params = ["input_values"];
}, Eg = class extends kg {
	async encode(e) {
		return new vg(await tp(this.sessions.encoder_model, e));
	}
	async decode(e) {
		return new Mg(await tp(this.sessions.decoder_model, e));
	}
}, Ag = class extends kg {
	static async from_pretrained(e, t = {}) {
		return super.from_pretrained(e, {
			...t,
			model_file_name: t.model_file_name ?? "encoder_model"
		});
	}
}, Cg = class extends kg {
	static async from_pretrained(e, t = {}) {
		return super.from_pretrained(e, {
			...t,
			model_file_name: t.model_file_name ?? "decoder_model"
		});
	}
}, Tg = class extends gf {}, Sg = class extends Tg {}, Fg = class extends Tg {
	async _call(e) {
		return new op(await super._call(e));
	}
}, Pg = class extends Tg {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, Ig = class extends Tg {
	async _call(e) {
		return new ap(await super._call(e));
	}
}, Og = class extends Tg {
	async _call(e) {
		return new ip(await super._call(e));
	}
}, Lg = class extends gf {}, zg = class extends Lg {}, Ng = class extends Lg {}, $g = class extends gf {}, Bg = class extends $g {}, Dg = class extends $g {}, Rg = class extends gf {}, Gg = class extends Rg {}, Ug = class extends Rg {
	async _call(e) {
		return new op(await super._call(e));
	}
}, Vg = class extends Rg {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, qg = class extends Rg {
	async _call(e) {
		return new ap(await super._call(e));
	}
}, jg = class extends Rg {
	async _call(e) {
		return new ip(await super._call(e));
	}
}, Wg = class extends gf {}, Hg = class extends Wg {}, Qg = class extends gf {}, Xg = class extends Qg {}, Jg = class extends Qg {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, Yg = class extends gf {}, Kg = class extends Yg {}, Zg = class extends gf {}, ew = class extends Zg {}, tw = class extends gf {}, nw = class extends tw {}, sw = class extends tw {
	async _call(e) {
		return new aw(await super._call(e));
	}
}, rw = class extends tw {
	async _call(e) {
		return new ow(await super._call(e));
	}
}, aw = class extends np {
	constructor({ logits: e, pred_boxes: t }) {
		super(), this.logits = e, this.pred_boxes = t;
	}
}, ow = class extends np {
	constructor({ logits: e, pred_boxes: t, pred_masks: n }) {
		super(), this.logits = e, this.pred_boxes = t, this.pred_masks = n;
	}
}, iw = class extends gf {}, lw = class extends iw {}, cw = class extends iw {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, uw = class extends gf {}, dw = class extends uw {}, _w = class extends uw {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, hw = class extends gf {}, pw = class extends hw {}, fw = class extends gf {}, mw = class extends fw {}, gw = class extends gf {}, ww = class extends gw {}, yw = class extends gw {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, bw = class extends gw {
	async _call(e) {
		return new ap(await super._call(e));
	}
}, xw = class extends gw {
	async _call(e) {
		return new ip(await super._call(e));
	}
}, vw = class extends gw {
	async _call(e) {
		return new op(await super._call(e));
	}
}, Mw = class extends gf {}, kw = class extends Mw {}, Ew = class extends gf {}, Aw = class extends Ew {}, Cw = class extends Ew {}, Tw = class extends gf {}, Sw = class extends Tw {}, Fw = class extends Tw {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, Pw = class extends gf {}, Iw = class extends Pw {}, Ow = class extends Pw {
	async _call(e) {
		return new op(await super._call(e));
	}
}, Lw = class extends Pw {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, zw = class extends Pw {
	async _call(e) {
		return new ap(await super._call(e));
	}
}, Nw = class extends Pw {
	async _call(e) {
		return new ip(await super._call(e));
	}
}, $w = class extends gf {}, Bw = class extends $w {
	async forward({ input_ids: e, attention_mask: t, pixel_values: n = null, image_position_ids: s = null, pixel_values_videos: r = null, video_position_ids: a = null, input_features: o = null, input_features_mask: i = null }) {
		const l = {
			image_features: n && await this.encode_image({
				pixel_values: n,
				pixel_position_ids: s
			}),
			video_features: r && await this.encode_image({
				pixel_values: r,
				pixel_position_ids: a
			}),
			audio_features: o && await this.encode_audio({
				input_features: o,
				input_features_mask: i
			})
		}, { image_token_id: c, video_token_id: u, audio_token_id: d, text_config: _ } = this.config, h = {
			image: c,
			video: u,
			audio: d
		};
		for (const [p, f] of Object.entries(h)) {
			const t = `${p}_features`;
			l[t] ??= new $l("float32", /* @__PURE__ */ new Float32Array(0), [0, _.hidden_size]);
			let n = 0;
			for (const s of e.data) Number(s) === f && ++n;
			if (n !== l[t].dims[0]) throw new Error(`The number of ${p} tokens (${n}) and ${p} features (${l[t].dims[0]}) do not match.`);
		}
		return await tp(this.sessions.model, {
			input_ids: e,
			attention_mask: t,
			...l
		});
	}
}, Dw = class extends gf {}, Rw = class extends Dw {}, Gw = class extends Dw {}, Uw = class extends gf {}, Vw = class extends Uw {}, qw = class extends Uw {
	async _call(e) {
		return new op(await super._call(e));
	}
}, jw = class extends Uw {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, Ww = class extends Uw {
	async _call(e) {
		return new ap(await super._call(e));
	}
}, Hw = class extends gf {}, Qw = class extends Hw {}, Xw = class extends Hw {
	async _call(e) {
		return new op(await super._call(e));
	}
}, Jw = class extends Hw {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, Yw = class extends Hw {
	async _call(e) {
		return new ap(await super._call(e));
	}
}, Kw = class extends gf {}, Zw = class extends Kw {}, ey = class extends Kw {}, ty = class extends gf {}, ny = class extends ty {}, sy = class extends ty {}, ry = class extends gf {}, ay = class extends ry {}, oy = class extends ry {}, iy = class extends gf {}, ly = class extends iy {}, cy = class extends iy {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, uy = class extends gf {
	forward_params = [
		"input_ids",
		"inputs_embeds",
		"attention_mask",
		"pixel_values",
		"encoder_outputs",
		"decoder_input_ids",
		"decoder_inputs_embeds",
		"decoder_attention_mask",
		"past_key_values"
	];
	main_input_name = "inputs_embeds";
}, dy = class extends uy {
	_merge_input_ids_with_image_features({ inputs_embeds: e, image_features: t, input_ids: n, attention_mask: s }) {
		return {
			inputs_embeds: Yl([t, e], 1),
			attention_mask: Yl([oc(t.dims.slice(0, 2)), s], 1)
		};
	}
	async _prepare_inputs_embeds({ input_ids: e, pixel_values: t, inputs_embeds: n, attention_mask: s }) {
		if (!e && !t) throw new Error("Either `input_ids` or `pixel_values` should be provided.");
		let r, a;
		return e && (r = await this.encode_text({ input_ids: e })), t && (a = await this.encode_image({ pixel_values: t })), r && a ? {inputs_embeds: n, attention_mask: s} = this._merge_input_ids_with_image_features({
			inputs_embeds: r,
			image_features: a,
			input_ids: e,
			attention_mask: s
		}) : n = r || a, {
			inputs_embeds: n,
			attention_mask: s
		};
	}
	async forward({ input_ids: e, pixel_values: t, attention_mask: n, decoder_input_ids: s, decoder_attention_mask: r, encoder_outputs: a, past_key_values: o, inputs_embeds: i, decoder_inputs_embeds: l, num_logits_to_keep: c = null }) {
		if (i || ({inputs_embeds: i, attention_mask: n} = await this._prepare_inputs_embeds({
			input_ids: e,
			pixel_values: t,
			inputs_embeds: i,
			attention_mask: n
		})), !a) {
			let { last_hidden_state: e } = await yf(this, {
				inputs_embeds: i,
				attention_mask: n
			});
			a = e;
		}
		if (!l) {
			if (!s) throw new Error("Either `decoder_input_ids` or `decoder_inputs_embeds` should be provided.");
			l = await this.encode_text({ input_ids: s });
		}
		const u = {
			inputs_embeds: l,
			attention_mask: r,
			encoder_attention_mask: n,
			encoder_hidden_states: a,
			past_key_values: o,
			num_logits_to_keep: c
		};
		return await Ef(this, u, !0);
	}
}, _y = class extends gf {}, hy = class extends _y {}, py = class extends _y {}, fy = class extends gf {}, my = class extends fy {}, gy = class extends fy {}, wy = class extends gf {
	forward_params = [
		"input_ids",
		"attention_mask",
		"pixel_values",
		"position_ids",
		"past_key_values"
	];
}, yy = class extends wy {
	_merge_input_ids_with_image_features(e) {
		const t = e.image_features.dims.at(-1), n = e.image_features.view(-1, t);
		return If({
			image_token_id: this.config.image_token_index ?? this.config.image_token_id,
			...e,
			image_features: n
		});
	}
}, by = class extends yy {}, xy = class extends yy {}, vy = class extends gf {}, My = class extends vy {}, ky = class extends yy {}, Ey = class extends ky {}, Ay = class extends gf {
	forward_params = [
		"input_ids",
		"attention_mask",
		"inputs_embeds",
		"per_layer_inputs",
		"position_ids",
		"pixel_values",
		"input_features",
		"input_features_mask",
		"past_key_values"
	];
}, Cy = class extends Ay {
	async forward({ input_ids: e = null, attention_mask: t = null, pixel_values: n = null, input_features: s = null, input_features_mask: r = null, position_ids: a = null, inputs_embeds: o = null, per_layer_inputs: i = null, past_key_values: l = null, generation_config: c = null, logits_processor: u = null, num_logits_to_keep: d = null, ..._ }) {
		if (!(o && i || ({inputs_embeds: o, per_layer_inputs: i} = await tp(this.sessions.embed_tokens, { input_ids: e }), 1 === e.dims[1]))) {
			if (n) {
				const { image_features: s } = await this._encode_vision({
					pixel_values: n,
					..._
				});
				({inputs_embeds: o, attention_mask: t} = this._merge_input_ids_with_image_features({
					image_features: s,
					inputs_embeds: o,
					input_ids: e,
					attention_mask: t
				}));
			}
			if (s) {
				const { audio_features: n } = await tp(this.sessions.audio_encoder, {
					input_features: s,
					input_features_mask: r
				});
				({inputs_embeds: o, attention_mask: t} = this._merge_input_ids_with_audio_features({
					audio_features: n,
					inputs_embeds: o,
					input_ids: e,
					attention_mask: t
				}));
			}
		}
		return await Ef(this, {
			inputs_embeds: o,
			per_layer_inputs: i,
			past_key_values: l,
			attention_mask: t,
			position_ids: a,
			generation_config: c,
			logits_processor: u,
			num_logits_to_keep: d
		}, !0);
	}
	_encode_vision(e) {
		return tp(this.sessions.vision_encoder, { pixel_values: e.pixel_values });
	}
	_merge_input_ids_with_image_features(e) {
		const t = e.image_features.dims.at(-1), n = e.image_features.view(-1, t);
		return If({
			image_token_id: this.config.image_token_id,
			...e,
			image_features: n
		});
	}
	_merge_input_ids_with_audio_features(e) {
		const t = e.audio_features.dims.at(-1), n = e.audio_features.view(-1, t);
		return Of({
			audio_token_id: this.config.audio_token_id,
			...e,
			audio_features: n
		});
	}
}, Ty = class extends Cy {}, Sy = class extends Cy {
	forward_params = [
		"input_ids",
		"attention_mask",
		"inputs_embeds",
		"per_layer_inputs",
		"position_ids",
		"pixel_values",
		"image_position_ids",
		"input_features",
		"input_features_mask",
		"past_key_values"
	];
	_encode_vision(e) {
		return tp(this.sessions.vision_encoder, {
			pixel_values: e.pixel_values,
			pixel_position_ids: e.image_position_ids
		});
	}
}, Fy = class extends Sy {}, Py = class extends gf {}, Iy = class extends Py {}, Oy = class extends Py {}, Ly = class extends gf {}, zy = class extends Ly {}, Ny = class extends Ly {}, $y = class extends gf {
	forward_params = [
		"input_ids",
		"attention_mask",
		"position_ids",
		"past_key_values",
		"pixel_values",
		"image_grid_thw"
	];
}, By = class extends $y {
	image_grid_thw_name = "grid_thw";
	_get_text_only_rope_index(e, t) {
		if (t) {
			const { data: e, dims: n } = Cf(t), s = BigInt64Array.from({ length: 3 * e.length }, (t, n) => e[n % e.length]), r = Array.from({ length: n[0] }, (t, s) => Zi(e.subarray(n[1] * s, n[1] * (s + 1)))[0] + 1n + BigInt(n[1]));
			return [new $l("int64", s, [3, ...n]), new $l("int64", r, [r.length, 1])];
		}
		{
			const [t, n] = e.dims;
			return [new $l("int64", BigInt64Array.from({ length: 3 * t * n }, (e, s) => BigInt(Math.floor(s % n / t))), [3, ...e.dims]), lc([t, 1])];
		}
	}
	_reorder_and_write_positions(e, t, n, s) {
		const r = e.reduce((e, t) => e + t.length, 0), a = new Array(r);
		let o = 0;
		for (let l = 0; l < 3; ++l) for (const t of e) {
			const e = t.length / 3;
			for (let n = l * e; n < (l + 1) * e; ++n) a[o++] = t[n];
		}
		let i = 0;
		for (let l = 0; l < t.length; ++l) if (1 == t[l]) {
			for (let e = 0; e < 3; ++e) n[e][s][l] = a[e * r / 3 + i];
			++i;
		}
		return a;
	}
	_get_multimodal_rope_positions({ filtered_ids: e, image_grid_thw_list: t, video_grid_thw_list: n, spatial_merge_size: s, state: r }) {
		const { image_token_id: a, video_token_id: o, vision_start_token_id: i } = this.config, l = e, c = l.reduce((e, t, n) => (t == i && e.push(n), e), []).map((e) => l[e + 1]), u = c.filter((e) => e == a).length, d = c.filter((e) => e == o).length, _ = [];
		let h = 0, p = u, f = d;
		for (let m = 0; m < c.length; ++m) {
			const e = l.findIndex((e, t) => t > h && e == a), i = l.findIndex((e, t) => t > h && e == o), c = p > 0 && -1 !== e ? e : l.length + 1, u = f > 0 && -1 !== i ? i : l.length + 1;
			let d, m, g, w;
			c < u ? ([m, g, w] = t[r.image_index], ++r.image_index, --p, d = c) : ([m, g, w] = n[r.video_index], ++r.video_index, --f, d = u);
			const [y, b, x] = [
				Number(m),
				Math.floor(Number(g) / s),
				Math.floor(Number(w) / s)
			], v = d - h, M = _.length > 0 ? Zi(_.at(-1))[0] + 1 : 0;
			_.push(Array.from({ length: 3 * v }, (e, t) => M + t % v));
			const k = v + M, E = y * b * x, A = Array.from({ length: E }, (e, t) => k + Math.floor(t / (b * x))), C = Array.from({ length: E }, (e, t) => k + Math.floor(t / x) % b), T = Array.from({ length: E }, (e, t) => k + t % x);
			_.push([
				A,
				C,
				T
			].flat()), h = d + E;
		}
		if (h < l.length) {
			const e = _.length > 0 ? Zi(_.at(-1))[0] + 1 : 0, t = l.length - h;
			_.push(Array.from({ length: 3 * t }, (n, s) => e + s % t));
		}
		return _;
	}
	get_rope_index(e, t, n, s) {
		const { vision_config: r } = this.config, a = r.spatial_merge_size ?? 2;
		if (t || n) {
			const r = e.tolist();
			s || (s = ic(e));
			const o = s.tolist(), i = Array.from({ length: 3 }, () => Array.from({ length: e.dims[0] }, () => Array.from({ length: e.dims[1] }, () => 0))), l = t ? t.tolist() : [], c = n ? n.tolist() : [], u = {
				image_index: 0,
				video_index: 0
			}, d = [];
			for (let e = 0; e < r.length; ++e) {
				const t = r[e].filter((t, n) => 1 == o[e][n]), n = this._get_multimodal_rope_positions({
					filtered_ids: t,
					image_grid_thw_list: l,
					video_grid_thw_list: c,
					spatial_merge_size: a,
					state: u
				}), s = this._reorder_and_write_positions(n, o[e], i, e);
				d.push(Zi(s)[0] + 1 - r[e].length);
			}
			return [new $l("int64", i.flat(1 / 0), [
				3,
				e.dims[0],
				e.dims[1]
			]), new $l("int64", d, [d.length, 1])];
		}
		return this._get_text_only_rope_index(e, s);
	}
	async encode_image({ pixel_values: e, image_grid_thw: t }) {
		return (await tp(this.sessions.vision_encoder, {
			pixel_values: e,
			[this.image_grid_thw_name]: t
		})).image_features;
	}
	_merge_input_ids_with_image_features(e) {
		return If({
			image_token_id: this.config.image_token_id,
			...e
		});
	}
	prepare_inputs_for_generation(e, t, n) {
		if (kf(this, t, 1n), !t.attention_mask || t.position_ids) return t;
		if (!(this.sessions.decoder_model_merged ?? this.sessions.model).inputNames.includes("position_ids")) return t;
		if (t.past_key_values) {
			t.pixel_values = null;
			const e = t.past_key_values.get_seq_length();
			if (e < t.input_ids.dims[1]) {
				const [n, s] = this.get_rope_index(t.input_ids, t.image_grid_thw, t.video_grid_thw, t.attention_mask);
				t.rope_deltas = s, t.position_ids = n.slice(null, null, [e, null]), t.input_ids = t.input_ids.slice(null, [e, null]);
			} else {
				t.rope_deltas || ([, t.rope_deltas] = this.get_rope_index(t.input_ids, t.image_grid_thw, t.video_grid_thw, t.attention_mask));
				const n = BigInt(e), s = t.rope_deltas.map((e) => n + e);
				t.position_ids = Kl([
					s,
					s,
					s
				], 0);
			}
		} else [t.position_ids, t.rope_deltas] = this.get_rope_index(t.input_ids, t.image_grid_thw, t.video_grid_thw, t.attention_mask);
		return t;
	}
}, Dy = class extends By {}, Ry = class extends By {
	image_grid_thw_name = "image_grid_thw";
}, Gy = class extends Dy {
	image_grid_thw_name = "image_grid_thw";
}, Uy = class extends Ry {
	get_vision_position_ids(e, t, n, s) {
		const r = Math.floor(t[0] / n), a = Math.floor(t[1] / s), o = Math.floor(t[2] / s), i = a * o * r;
		return [
			...Array.from({ length: i }, () => e),
			...Array.from({ length: i }, (t, n) => e + Math.floor(n / (o * r))),
			...Array.from({ length: i }, (t, n) => e + n % o)
		];
	}
	_get_multimodal_rope_positions({ filtered_ids: e, image_grid_thw_list: t, video_grid_thw_list: n, spatial_merge_size: s, state: r }) {
		const { image_token_id: a } = this.config, o = [];
		let i = 0, l = e[0] == a ? 1 : 0;
		for (let d = 1; d <= e.length; ++d) {
			const t = d < e.length ? e[d] == a ? 1 : 0 : -1;
			t !== l && (o.push([
				l,
				i,
				d
			]), i = d, l = t);
		}
		let c = 0;
		const u = [];
		for (const [d, _, h] of o) if (0 === d) {
			const e = h - _;
			u.push(Array.from({ length: 3 * e }, (t, n) => c + n % e)), c += e;
		} else {
			const e = t[r.image_index++].map(Number), n = e[0];
			u.push(this.get_vision_position_ids(c, e, n, s)), c += Math.max(e[1], e[2]) / s;
		}
		return u;
	}
}, Vy = class extends gf {}, qy = class extends Vy {}, jy = class extends Vy {}, Wy = class extends gf {}, Hy = class extends Wy {}, Qy = class extends Wy {}, Xy = class extends gf {}, Jy = class extends Xy {}, Yy = class extends Xy {}, Ky = class extends gf {}, Zy = class extends Ky {}, eb = class extends Ky {}, tb = class extends gf {}, nb = class extends tb {}, sb = class extends tb {}, rb = class extends gf {}, ab = class extends rb {}, ob = class extends rb {}, ib = class extends gf {}, lb = class extends ib {}, cb = class extends ib {}, ub = class extends gf {}, db = class extends ub {}, _b = class extends ub {}, hb = class extends gf {}, pb = class extends hb {}, fb = class extends hb {}, mb = class extends gf {
	forward_params = [
		"input_ids",
		"attention_mask",
		"position_ids",
		"audio_values",
		"past_key_values"
	];
}, gb = class extends mb {
	_merge_input_ids_with_audio_features(e) {
		const t = e.audio_features.dims.at(-1), n = e.audio_features.view(-1, t);
		return Of({
			audio_token_id: this.config.ignore_index ?? this.config.audio_token_id ?? this.config.audio_token_index,
			...e,
			audio_features: n
		});
	}
}, wb = class extends gb {
	forward_params = [
		"input_ids",
		"attention_mask",
		"input_features",
		"past_key_values"
	];
}, yb = class extends gf {}, bb = class extends yb {}, xb = class extends gf {}, vb = class extends xb {}, Mb = class extends gf {}, kb = class extends Mb {}, Eb = class extends Mb {}, Ab = class extends gf {}, Cb = class extends Ab {}, Tb = class extends Ab {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, Sb = class extends gf {}, Fb = class extends Sb {}, Pb = class extends Sb {
	forward_params = [
		"input_ids",
		"attention_mask",
		"token_type_ids",
		"past_key_values"
	];
	prepare_inputs_for_generation(e, t, n) {
		const s = Tf(this, 0, t);
		return s.token_type_ids = (s.past_key_values ? cc : ic)(s.input_ids), s;
	}
}, Ib = class extends gf {}, Ob = class extends Ib {}, Lb = class extends Ib {
	async _call(e) {
		return new lp(await super._call(e));
	}
}, zb = class extends Ib {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, Nb = class extends Ib {
	async _call(e) {
		return new ap(await super._call(e));
	}
}, $b = class extends gf {}, Bb = class extends Ib {}, Db = class extends Ib {
	async _call(e) {
		return new lp(await super._call(e));
	}
}, Rb = class extends Ib {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, Gb = class extends gf {}, Ub = class extends Gb {}, Vb = class extends Gb {}, qb = class extends yy {
	forward_params = [
		"input_ids",
		"attention_mask",
		"pixel_values",
		"pixel_attention_mask",
		"position_ids",
		"past_key_values"
	];
}, jb = class extends gf {}, Wb = class extends jb {}, Hb = class extends jb {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, Qb = class extends gf {}, Xb = class extends Qb {}, Jb = class extends Qb {}, Yb = class extends gf {}, Kb = class extends Yb {
	async forward(e) {
		const t = !e.input_ids, n = !e.pixel_values;
		if (t && n) throw new Error("Either `input_ids` or `pixel_values` should be provided.");
		if (t && (e.input_ids = oc([e.pixel_values.dims[0], 1])), n) {
			const { image_size: t } = this.config.vision_config;
			e.pixel_values = rc([
				0,
				3,
				t,
				t
			], 0);
		}
		const { text_embeddings: s, image_embeddings: r, l2norm_text_embeddings: a, l2norm_image_embeddings: o } = await super.forward(e), i = {};
		return t || (i.text_embeddings = s, i.l2norm_text_embeddings = a), n || (i.image_embeddings = r, i.l2norm_image_embeddings = o), i;
	}
}, Zb = class extends Yb {
	static async from_pretrained(e, t = {}) {
		return super.from_pretrained(e, {
			...t,
			model_file_name: t.model_file_name ?? "text_model"
		});
	}
}, ex = class extends Yb {
	static async from_pretrained(e, t = {}) {
		return super.from_pretrained(e, {
			...t,
			model_file_name: t.model_file_name ?? "vision_model"
		});
	}
}, tx = class extends gf {}, nx = class extends tx {}, sx = class extends tx {}, rx = class extends yy {}, ax = class extends gf {}, ox = class extends ax {}, ix = class extends ax {}, lx = class extends yy {
	forward_params = [
		"input_ids",
		"attention_mask",
		"pixel_values",
		"pixel_attention_mask",
		"spatial_shapes",
		"position_ids",
		"past_key_values"
	];
}, cx = class extends gf {}, ux = class extends cx {}, dx = class extends cx {}, _x = class extends yy {
	forward_params = [
		"input_ids",
		"attention_mask",
		"pixel_values",
		"image_grid_thw",
		"position_ids",
		"past_key_values"
	];
}, hx = class extends gf {}, px = class extends hx {}, fx = class extends hx {}, mx = class extends gf {}, gx = class extends mx {}, wx = class extends gf {}, yx = class extends wx {}, bx = class extends wx {}, xx = class extends gf {}, vx = class extends xx {}, Mx = class extends xx {}, kx = class extends gf {}, Ex = class extends kx {}, Ax = class extends kx {}, Cx = class extends gf {}, Tx = class extends Cx {}, Sx = class extends Cx {}, Fx = class extends gf {}, Px = class extends Fx {}, Ix = class extends Fx {}, Ox = class extends Fx {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, Lx = class extends Fx {}, zx = class extends gf {}, Nx = class extends zx {}, $x = class extends gf {}, Bx = class extends $x {}, Dx = class extends np {
	constructor({ char_logits: e, bpe_logits: t, wp_logits: n }) {
		super(), this.char_logits = e, this.bpe_logits = t, this.wp_logits = n;
	}
	get logits() {
		return [
			this.char_logits,
			this.bpe_logits,
			this.wp_logits
		];
	}
}, Rx = class extends gf {}, Gx = class extends Rx {
	async _call(e) {
		return new Dx(await super._call(e));
	}
}, Ux = class extends np {
	constructor({ audio_codes: e }) {
		super(), this.audio_codes = e;
	}
}, Vx = class extends np {
	constructor({ audio_values: e }) {
		super(), this.audio_values = e;
	}
}, qx = class extends gf {
	main_input_name = "input_values";
	forward_params = ["input_values"];
}, jx = class extends qx {
	async encode(e) {
		return new Ux(await tp(this.sessions.encoder_model, e));
	}
	async decode(e) {
		return new Vx(await tp(this.sessions.decoder_model, e));
	}
}, Wx = class extends qx {
	static async from_pretrained(e, t = {}) {
		return super.from_pretrained(e, {
			...t,
			model_file_name: t.model_file_name ?? "encoder_model"
		});
	}
}, Hx = class extends qx {
	static async from_pretrained(e, t = {}) {
		return super.from_pretrained(e, {
			...t,
			model_file_name: t.model_file_name ?? "decoder_model"
		});
	}
}, Qx = class extends gf {}, Xx = class extends Qx {}, Jx = class extends Qx {}, Yx = class extends gf {}, Kx = class extends Yx {}, Zx = class extends Yx {}, ev = class extends gf {}, tv = class extends ev {}, nv = class extends ev {}, sv = class extends yy {}, rv = class extends gf {}, av = class extends rv {}, ov = class extends rv {}, iv = class extends gf {}, lv = class extends iv {}, cv = class extends iv {
	async _call(e) {
		return new op(await super._call(e));
	}
}, uv = class extends iv {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, dv = class extends iv {
	async _call(e) {
		return new ip(await super._call(e));
	}
}, _v = class extends gf {}, hv = class extends _v {}, pv = class extends _v {}, fv = class extends gf {}, mv = class extends fv {}, gv = class extends fv {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, wv = class extends fv {}, yv = class extends gf {}, bv = class extends yv {}, xv = class extends yv {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, vv = class extends yv {}, Mv = class extends gf {}, kv = class extends Mv {}, Ev = class extends Mv {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, Av = class extends Mv {}, Cv = class extends gf {}, Tv = class extends Cv {}, Sv = class extends Cv {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, Fv = class extends Cv {}, Pv = class extends gf {}, Iv = class extends Pv {}, Ov = class extends Pv {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, Lv = class extends gf {}, zv = class extends Lv {}, Nv = class extends Lv {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, $v = class extends gf {}, Bv = class extends $v {}, Dv = class extends $v {
	async _call(e) {
		return new op(await super._call(e));
	}
}, Rv = class extends $v {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, Gv = class extends $v {
	async _call(e) {
		return new ap(await super._call(e));
	}
}, Uv = class extends gf {}, Vv = class extends Uv {}, qv = class extends Uv {}, jv = class extends gf {
	requires_attention_mask = !1;
	main_input_name = "input_values";
	forward_params = [
		"input_values",
		"decoder_input_ids",
		"past_key_values"
	];
}, Wv = class extends jv {}, Hv = class extends jv {}, Qv = class extends gf {}, Xv = class extends Qv {}, Jv = class extends Qv {
	async _call(e) {
		return new op(await super._call(e));
	}
}, Yv = class extends Qv {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, Kv = class extends Qv {
	async _call(e) {
		return new ap(await super._call(e));
	}
}, Zv = class extends Qv {
	async _call(e) {
		return new ip(await super._call(e));
	}
}, eM = class extends gf {}, tM = class extends eM {}, nM = class extends eM {}, sM = class extends gf {}, rM = class extends sM {}, aM = class extends sM {}, oM = class extends gf {}, iM = class extends oM {
	forward_params = [
		"input_ids",
		"pixel_values",
		"images_seq_mask",
		"images_emb_mask",
		"attention_mask",
		"position_ids",
		"past_key_values"
	];
	constructor(...e) {
		super(...e), this._generation_mode = "text";
	}
	async forward(e) {
		const t = this._generation_mode ?? "text";
		let n;
		if ("text" !== t && e.past_key_values) {
			const t = this.sessions.gen_img_embeds;
			n = await tp(t, Ts({ image_ids: e.input_ids }, t.inputNames));
		} else {
			const t = this.sessions.prepare_inputs_embeds;
			n = await tp(t, Ts(e, t.inputNames));
		}
		const s = {
			...e,
			...n
		}, r = await Ef(this, s), a = this.sessions["text" === t ? "lm_head" : "gen_head"];
		if (!a) throw new Error(`Unable to find "${a}" generation head`);
		const o = await tp(a, Ts(r, a.inputNames));
		return {
			...n,
			...r,
			...o
		};
	}
	prepare_inputs_for_generation(e, t, n) {
		const s = !!t.past_key_values;
		if (kf(this, t, 1n), null !== n.guidance_scale && n.guidance_scale > 1 && (s ? t.input_ids = Yl([t.input_ids, t.input_ids], 0) : (t.input_ids = Yl([t.input_ids, ac(t.input_ids, BigInt(n.pad_token_id))], 0), t.attention_mask = Yl([t.attention_mask, ac(t.attention_mask, 0n)], 0))), !s && t.pixel_values || (t.pixel_values = rc([
			0,
			0,
			3,
			384,
			384
		], 1)), s) {
			const e = 0, n = 1, s = 1;
			t.images_seq_mask = new $l("bool", new Array(1).fill(!0).fill(!1, 0, n), [s, 1]), t.images_emb_mask = new $l("bool", new Array(e).fill(!1), [
				s,
				1,
				e
			]);
		}
		return t;
	}
	async generate(e) {
		return this._generation_mode = "text", super.generate(e);
	}
	async generate_images(e) {
		this._generation_mode = "image";
		const t = (e.inputs ?? e[this.main_input_name]).dims[1], n = (await super.generate(e)).slice(null, [t, null]), s = this.sessions.image_decode, { decoded_image: r } = await tp(s, { generated_tokens: n }), a = r.add_(1).mul_(127.5).clamp_(0, 255).to("uint8"), o = [];
		for (const i of a) {
			const e = bd.fromTensor(i);
			o.push(e);
		}
		return o;
	}
}, lM = class extends gf {}, cM = class extends lM {}, uM = class extends lM {}, dM = class extends gf {
	forward_params = [
		"input_ids",
		"attention_mask",
		"encoder_outputs",
		"decoder_input_ids",
		"decoder_attention_mask",
		"past_key_values"
	];
	_apply_and_filter_by_delay_pattern_mask(e) {
		const [t, n] = e.dims, s = this.config.decoder.num_codebooks, r = n - s;
		let a = 0;
		for (let l = 0; l < e.size; ++l) {
			if (e.data[l] == this.config.decoder.pad_token_id) continue;
			const t = l % n - Math.floor(l / n) % s;
			t > 0 && t <= r && (e.data[a++] = e.data[l]);
		}
		const o = Math.floor(t / s), i = a / (o * s);
		return new $l(e.type, e.data.slice(0, a), [
			o,
			s,
			i
		]);
	}
	prepare_inputs_for_generation(e, t, n) {
		const s = BigInt(this.config.decoder.pad_token_id);
		let r = structuredClone(e);
		for (let a = 0; a < r.length; ++a) for (let e = 0; e < r[a].length; ++e) a % this.config.decoder.num_codebooks >= e && (r[a][e] = s);
		return null !== n.guidance_scale && n.guidance_scale > 1 && (r = r.concat(r)), Sf(this, r, t);
	}
	async generate(e) {
		const t = await super.generate(e), n = this._apply_and_filter_by_delay_pattern_mask(t).unsqueeze_(0), { audio_values: s } = await tp(this.sessions.encodec_decode, { audio_codes: n });
		return s;
	}
}, _M = class extends gf {}, hM = class extends _M {}, pM = class extends _M {}, fM = class extends gf {}, mM = class extends fM {}, gM = class extends fM {}, wM = class extends gf {}, yM = class extends wM {}, bM = class extends wM {
	async _call(e) {
		return new op(await super._call(e));
	}
}, xM = class extends wM {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, vM = class extends wM {
	async _call(e) {
		return new ap(await super._call(e));
	}
}, MM = class extends wM {
	async _call(e) {
		return new ip(await super._call(e));
	}
}, kM = class extends gf {}, EM = class extends kM {}, AM = class extends gf {}, CM = class extends AM {}, TM = class extends AM {}, SM = class extends gf {}, FM = class extends SM {}, PM = class extends SM {}, IM = class extends gf {}, OM = class extends IM {}, LM = class extends IM {}, zM = class extends gf {}, NM = class extends zM {}, $M = class extends zM {}, BM = class extends gf {}, DM = class extends BM {}, RM = class extends BM {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, GM = class extends gf {}, UM = class extends GM {}, VM = class extends GM {}, qM = class extends gf {}, jM = class extends qM {}, WM = class extends qM {}, HM = class extends gf {}, QM = class extends HM {}, XM = class extends HM {}, JM = class extends gf {}, YM = class extends JM {}, KM = class extends JM {}, ZM = class extends yy {}, ek = class extends gf {}, tk = class extends ek {
	async _call(e) {
		return new lp(await super._call(e));
	}
}, nk = class extends gf {}, sk = class extends nk {}, rk = class extends nk {}, ak = class extends gf {}, ok = class extends ak {}, ik = class extends ak {}, lk = class extends gf {}, ck = class extends lk {}, uk = class extends lk {}, dk = class extends gf {}, _k = class extends dk {}, hk = class extends dk {}, pk = class extends gf {
	forward_params = [
		"input_ids",
		"inputs_embeds",
		"attention_mask",
		"position_ids",
		"pixel_values",
		"image_sizes",
		"past_key_values"
	];
}, fk = class extends pk {
	async forward({ input_ids: e = null, attention_mask: t = null, pixel_values: n = null, image_sizes: s = null, position_ids: r = null, inputs_embeds: a = null, past_key_values: o = null, generation_config: i = null, logits_processor: l = null, num_logits_to_keep: c = null, ...u }) {
		if (!a) {
			let t;
			if (n && 1 !== e.dims[1]) {
				if (!s) throw new Error("`image_sizes` must be provided when `pixel_values` is provided.");
				({image_features: t} = await tp(this.sessions.vision_encoder, {
					pixel_values: n,
					image_sizes: s
				}));
			} else {
				const e = this.config.normalized_config.hidden_size;
				t = new $l("float32", [], [0, e]);
			}
			({inputs_embeds: a} = await tp(this.sessions.prepare_inputs_embeds, {
				input_ids: e,
				image_features: t
			}));
		}
		return await Ef(this, {
			inputs_embeds: a,
			past_key_values: o,
			attention_mask: t,
			position_ids: r,
			generation_config: i,
			logits_processor: l,
			num_logits_to_keep: c
		}, !1);
	}
}, mk = class extends gf {}, gk = class extends mk {}, wk = class extends mk {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, yk = class extends gf {}, bk = class extends yk {}, xk = class extends yk {
	async _call(e) {
		return new ap(await super._call(e));
	}
}, vk = class extends gf {}, Mk = class extends vk {}, kk = class extends vk {}, Ek = class extends gf {}, Ak = class extends Ek {}, Ck = class extends Ek {}, Tk = class extends gf {}, Sk = class extends Tk {}, Fk = class extends Tk {}, Pk = class extends gf {}, Ik = class extends Pk {}, Ok = class extends Pk {}, Lk = class extends gf {}, zk = class extends Lk {}, Nk = class extends Lk {}, $k = class extends Ry {}, Bk = class extends Gy {}, Dk = class extends $k {}, Rk = class extends Bk {}, Gk = class extends $k {}, Uk = class extends Gk {}, Vk = class extends Gk {}, qk = class extends Uk {}, jk = class extends gf {}, Wk = class extends jk {}, Hk = class extends jk {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, Qk = class extends gf {}, Xk = class extends Qk {}, Jk = class extends Qk {
	async _call(e) {
		return new Yk(await super._call(e));
	}
}, Yk = class extends wg {}, Kk = class extends gf {}, Zk = class extends Kk {}, eE = class extends Kk {
	async _call(e) {
		return new op(await super._call(e));
	}
}, tE = class extends Kk {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, nE = class extends Kk {
	async _call(e) {
		return new ap(await super._call(e));
	}
}, sE = class extends Kk {
	async _call(e) {
		return new ip(await super._call(e));
	}
}, rE = class extends gf {}, aE = class extends rE {}, oE = class extends rE {
	async _call(e) {
		return new op(await super._call(e));
	}
}, iE = class extends rE {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, lE = class extends rE {
	async _call(e) {
		return new ap(await super._call(e));
	}
}, cE = class extends rE {
	async _call(e) {
		return new ip(await super._call(e));
	}
}, uE = class extends gf {}, dE = class extends uE {}, _E = class extends uE {
	async _call(e) {
		return new hE(await super._call(e));
	}
}, hE = class extends wg {}, pE = class extends np {
	constructor({ iou_scores: e, pred_masks: t }) {
		super(), this.iou_scores = e, this.pred_masks = t;
	}
}, fE = class extends gf {}, mE = class extends fE {
	async get_image_embeddings({ pixel_values: e }) {
		return await yf(this, { pixel_values: e });
	}
	async forward(e) {
		e = e.image_embeddings && e.image_positional_embeddings ? { ...e } : {
			...e,
			...await this.get_image_embeddings(e)
		}, e.input_labels ??= oc(e.input_points.dims.slice(0, -1));
		const t = {
			image_embeddings: e.image_embeddings,
			image_positional_embeddings: e.image_positional_embeddings
		};
		return e.input_points && (t.input_points = e.input_points), e.input_labels && (t.input_labels = e.input_labels), e.input_boxes && (t.input_boxes = e.input_boxes), await tp(this.sessions.prompt_encoder_mask_decoder, t);
	}
	async _call(e) {
		return new pE(await super._call(e));
	}
}, gE = class extends np {
	constructor({ iou_scores: e, pred_masks: t, object_score_logits: n }) {
		super(), this.iou_scores = e, this.pred_masks = t, this.object_score_logits = n;
	}
}, wE = class extends gf {}, yE = class extends wE {
	async get_image_embeddings({ pixel_values: e }) {
		return await yf(this, { pixel_values: e });
	}
	async forward(e) {
		const { num_feature_levels: t } = this.config.vision_config;
		if ((e = Array.from({ length: t }, (e, t) => `image_embeddings.${t}`).some((t) => !e[t]) ? {
			...e,
			...await this.get_image_embeddings(e)
		} : { ...e }).input_points) {
			if (e.input_boxes && 1 !== e.input_boxes.dims[1]) throw new Error("When both `input_points` and `input_boxes` are provided, the number of boxes per image must be 1.");
			const t = e.input_points.dims;
			e.input_labels ??= oc(t.slice(0, -1)), e.input_boxes ??= rc([
				t[0],
				0,
				4
			], 0);
		} else {
			if (!e.input_boxes) throw new Error("At least one of `input_points` or `input_boxes` must be provided.");
			{
				const t = e.input_boxes.dims;
				e.input_labels = rc([
					t[0],
					t[1],
					0
				], -1n), e.input_points = rc([
					t[0],
					1,
					0,
					2
				], 0);
			}
		}
		const n = this.sessions.prompt_encoder_mask_decoder;
		return await tp(n, Ts(e, n.inputNames));
	}
	async _call(e) {
		return new gE(await super._call(e));
	}
}, bE = class extends yE {}, xE = class extends yE {}, vE = class extends gf {}, ME = class extends vE {}, kE = class extends vE {}, EE = class extends vE {}, AE = class extends gf {}, CE = class extends AE {}, TE = class extends AE {}, SE = class extends AE {}, FE = class extends gf {}, PE = class extends FE {}, IE = class extends FE {
	static async from_pretrained(e, t = {}) {
		return super.from_pretrained(e, {
			...t,
			model_file_name: t.model_file_name ?? "text_model"
		});
	}
}, OE = class extends Nm {
	static async from_pretrained(e, t = {}) {
		return super.from_pretrained(e, {
			...t,
			model_file_name: t.model_file_name ?? "vision_model"
		});
	}
}, LE = class extends gf {}, zE = class extends LE {}, NE = class extends LE {}, $E = class extends qb {}, BE = class extends gf {
	main_input_name = "input_values";
	forward_params = ["input_values"];
}, DE = class extends BE {
	async encode(e) {
		return await tp(this.sessions.encoder_model, e);
	}
	async decode(e) {
		return await tp(this.sessions.decoder_model, e);
	}
}, RE = class extends BE {
	static async from_pretrained(e, t = {}) {
		return super.from_pretrained(e, {
			...t,
			model_file_name: t.model_file_name ?? "encoder_model"
		});
	}
}, GE = class extends BE {
	static async from_pretrained(e, t = {}) {
		return super.from_pretrained(e, {
			...t,
			model_file_name: t.model_file_name ?? "decoder_model"
		});
	}
}, UE = class extends gf {}, VE = class extends UE {}, qE = class extends UE {}, jE = class extends gf {}, WE = class extends jE {}, HE = class extends jE {}, QE = class extends jE {
	async generate_speech(e, t, { threshold: n = .5, minlenratio: s = 0, maxlenratio: r = 20, vocoder: a = null } = {}) {
		const o = { input_ids: e }, { encoder_outputs: i, encoder_attention_mask: l } = await yf(this, o), c = i.dims[1] / this.config.reduction_factor, u = Math.floor(c * r), d = Math.floor(c * s), _ = this.config.num_mel_bins;
		let h = [], p = null, f = null, m = 0;
		for (;;) {
			++m;
			const e = df(!!f);
			let s;
			s = f ? f.output_sequence_out : new $l("float32", new Float32Array(_), [
				1,
				1,
				_
			]);
			let r = {
				use_cache_branch: e,
				output_sequence: s,
				encoder_attention_mask: l,
				speaker_embeddings: t,
				encoder_hidden_states: i
			};
			Mf(this, r, p), f = await tp(this.sessions.decoder_model_merged, r), p = bf(f, p);
			const { prob: a, spectrum: o } = f;
			if (h.push(o), m >= d && (Array.from(a.data).filter((e) => e >= n).length > 0 || m >= u)) break;
		}
		const g = Yl(h), { waveform: w } = await tp(a.sessions.model, { spectrogram: g });
		return {
			spectrogram: g,
			waveform: w
		};
	}
}, XE = class extends gf {
	main_input_name = "spectrogram";
}, JE = class extends gf {}, YE = class extends JE {}, KE = class extends JE {
	async _call(e) {
		return new op(await super._call(e));
	}
}, ZE = class extends JE {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, eA = class extends JE {
	async _call(e) {
		return new ip(await super._call(e));
	}
}, tA = class extends gf {}, nA = class extends tA {}, sA = class extends tA {}, rA = class extends gf {}, aA = class extends rA {}, oA = class extends rA {}, iA = class extends gf {}, lA = class extends iA {}, cA = class extends gf {}, uA = class extends cA {
	async generate_speech({ input_ids: e, attention_mask: t, style: n, num_inference_steps: s = 5, speed: r = 1.05 }) {
		const { sampling_rate: a, chunk_compress_factor: o, base_chunk_size: i, latent_dim: l } = this.config, { last_hidden_state: c, durations: u } = await tp(this.sessions.text_encoder, {
			input_ids: e,
			attention_mask: t,
			style: n
		}), d = u.div(r).mul_(a), _ = i * o, h = d.data, p = Int32Array.from(h, (e) => Math.ceil(e / _)), f = Math.max(...p), m = e.dims[0], g = new BigInt64Array(m * f);
		for (let E = 0; E < m; ++E) g.fill(1n, E * f, E * f + p[E]);
		const w = new $l("int64", g, [m, f]), y = l * o, b = y * f;
		let x = dc([
			m,
			y,
			f
		]);
		const v = x.data;
		for (let E = 0; E < m; ++E) if (p[E] !== f) for (let e = 0; e < y; ++e) v.fill(0, E * b + e * f + p[E], E * b + (e + 1) * f);
		const M = rc([m], s);
		for (let E = 0; E < s; ++E) {
			const e = rc([m], E);
			({denoised_latents: x} = await tp(this.sessions.latent_denoiser, {
				style: n,
				noisy_latents: x,
				latent_mask: w,
				encoder_outputs: c,
				attention_mask: t,
				timestep: e,
				num_inference_steps: M
			}));
		}
		const { waveform: k } = await tp(this.sessions.voice_decoder, { latents: x });
		return {
			waveform: k,
			durations: d
		};
	}
}, dA = class extends gf {}, _A = class extends dA {}, hA = class extends dA {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, pA = class extends dA {}, fA = class extends gf {}, mA = class extends fA {}, gA = class extends fA {}, wA = class extends gf {
	forward_params = [
		"input_ids",
		"attention_mask",
		"encoder_outputs",
		"decoder_input_ids",
		"decoder_attention_mask",
		"past_key_values"
	];
}, yA = class extends wA {}, bA = class extends wA {}, xA = class extends gf {}, vA = class extends xA {}, MA = class extends xA {
	async _call(e) {
		return new kA(await super._call(e));
	}
}, kA = class extends aw {}, EA = class extends gf {}, AA = class extends EA {}, CA = class extends gf {}, TA = class extends CA {}, SA = class extends CA {
	async _call(e) {
		return new lp(await super._call(e));
	}
}, FA = class extends CA {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, PA = class extends gf {}, IA = class extends PA {}, OA = class extends PA {
	async _call(e) {
		return new lp(await super._call(e));
	}
}, LA = class extends PA {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, zA = class extends PA {
	async _call(e) {
		return new ap(await super._call(e));
	}
}, NA = class extends gf {}, $A = class extends NA {}, BA = class extends NA {}, DA = class extends gf {
	main_input_name = "pixel_values";
	forward_params = [
		"pixel_values",
		"decoder_input_ids",
		"encoder_hidden_states",
		"past_key_values"
	];
}, RA = class extends gf {}, GA = class extends RA {}, UA = class extends RA {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, VA = class extends gf {}, qA = class extends VA {}, jA = class extends gf {}, WA = class extends jA {}, HA = class extends jA {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, QA = class extends gf {}, XA = class extends QA {
	async _call(e) {
		return new dp(await super._call(e));
	}
}, JA = class extends gf {}, YA = class extends JA {}, KA = class extends np {
	constructor({ waveform: e, spectrogram: t }) {
		super(), this.waveform = e, this.spectrogram = t;
	}
}, ZA = class extends gf {}, eC = class extends ZA {
	async _call(e) {
		return new KA(await super._call(e));
	}
}, tC = class extends gb {}, nC = /* @__PURE__ */ new WeakMap();
async function sC(e, t) {
	const n = t.dims[2], s = Math.floor((1 + n - 3) / 2) + 1, r = new $l("int64", BigInt64Array.from({ length: s }, (t, n) => BigInt(e.enc_past_seq_len + n)), [1, s]), a = e.enc_past_seq_len + s, o = oc([1, a]), { audio_embeds: i, present_padding_cache: l, ...c } = await tp(e.encoder_session, {
		input_features: t,
		attention_mask: o,
		position_ids: r,
		past_padding_cache: e.enc_padding_cache,
		...e.enc_kv_cache
	});
	"gpu-buffer" === e.enc_padding_cache.location && e.enc_padding_cache.dispose(), e.enc_padding_cache = l;
	for (const u in c) if (u.startsWith("present.")) {
		const t = u.replace("present", "past_key_values"), n = e.enc_kv_cache[t];
		"gpu-buffer" === n?.location && n.dispose(), e.enc_kv_cache[t] = c[u];
	}
	return e.enc_past_seq_len = a, i;
}
var rC = class extends Fp {
	constructor(e) {
		super(), this._s = e;
	}
	_call(e) {
		const t = this._s.stream_exhausted && 0 === this._s.audio_embed_queue.length;
		return e.map(() => t);
	}
}, aC = class extends gf {
	forward_params = [
		"input_ids",
		"attention_mask",
		"position_ids",
		"past_key_values"
	];
}, oC = class extends aC {
	async forward({ input_ids: e, past_key_values: t, ...n }) {
		const s = e.dims[1], r = nC.get(this);
		r && await async function(e, t) {
			for (; e.audio_embed_total_tokens < t && !e.stream_exhausted;) {
				const t = await e.chunks_iter.next();
				if (t.done) {
					e.stream_exhausted = !0;
					break;
				}
				const n = await sC(e, t.value);
				e.audio_embed_queue.push({
					data: n.data,
					tokens: n.dims[1]
				}), e.audio_embed_total_tokens += n.dims[1];
			}
		}(r, r.audio_consumed + s);
		const { inputs_embeds: a } = await tp(this.sessions.embed_tokens, { input_ids: e });
		r && function(e, t, n) {
			if (0 === e.audio_embed_queue.length) return;
			const s = t.data;
			let r = 0, a = n;
			for (; a > 0 && e.audio_embed_queue.length > 0;) {
				const t = e.audio_embed_queue[0], n = t.tokens - e.audio_queue_offset, o = Math.min(a, n), i = e.audio_queue_offset * e.text_hidden_size;
				for (let a = 0; a < o * e.text_hidden_size; ++a) s[r * e.text_hidden_size + a] += t.data[i + a];
				r += o, a -= o, e.audio_queue_offset += o, e.audio_queue_offset >= t.tokens && (e.audio_embed_queue.shift(), e.audio_queue_offset = 0);
			}
			e.audio_consumed += n - a;
		}(r, a, s);
		const o = {
			inputs_embeds: a,
			...n
		};
		Mf(this, o, t);
		const i = this.sessions.decoder_model_merged;
		return await tp(i, Ts(o, i.inputNames));
	}
	async generate({ input_features: e, stopping_criteria: t, ...n }) {
		if (!e) throw new Error("input_features (generator/iterable) must be provided");
		const s = function(e, t) {
			const { text_config: n, audio_config: s } = e.config, r = e.sessions.audio_encoder, { num_mel_bins: a, hidden_size: o } = s, i = a + o, l = new Dp(), c = Qh(s), u = { batch_size: 1 };
			let d = "float32";
			for (const f of r.inputMetadata) {
				if ("past_padding_cache" === f.name) {
					d = f.type;
					continue;
				}
				if (!c.has(f.name)) continue;
				const e = vf(f.shape, u), t = e.reduce((e, t) => e * t, 1), n = Nl[f.type];
				l[f.name] = new $l(f.type, new n(t), e);
			}
			const _ = Nl[d], h = new $l(d, new _(2 * i), [
				1,
				i,
				2
			]), p = t[Symbol.asyncIterator]?.() ?? t[Symbol.iterator]?.();
			if (!p) throw new Error("input_features must be iterable or async iterable");
			return {
				encoder_session: r,
				enc_kv_cache: l,
				enc_padding_cache: h,
				enc_past_seq_len: 0,
				audio_embed_queue: [],
				audio_embed_total_tokens: 0,
				audio_queue_offset: 0,
				audio_consumed: 0,
				stream_exhausted: !1,
				chunks_iter: p,
				text_hidden_size: n.hidden_size
			};
		}(this, e);
		nC.set(this, s);
		const r = new Pp();
		r.push(new rC(s)), t && r.extend(t);
		try {
			return await super.generate({
				...n,
				stopping_criteria: r
			});
		} finally {
			s.enc_kv_cache.dispose(), nC.delete(this);
		}
	}
}, iC = class extends gf {}, lC = class extends iC {}, cC = class extends iC {
	async _call(e) {
		return new lp(await super._call(e));
	}
}, uC = class extends iC {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, dC = class extends np {
	constructor({ logits: e, embeddings: t }) {
		super(), this.logits = e, this.embeddings = t;
	}
}, _C = class extends gf {}, hC = class extends _C {}, pC = class extends _C {
	async _call(e) {
		return new lp(await super._call(e));
	}
}, fC = class extends _C {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, mC = class extends _C {
	async _call(e) {
		return new dC(await super._call(e));
	}
}, gC = class extends _C {
	async _call(e) {
		return new ap(await super._call(e));
	}
}, wC = class extends gf {}, yC = class extends wC {}, bC = class extends Sp {
	return_timestamps = null;
	return_token_timestamps = null;
	num_frames = null;
	alignment_heads = null;
	task = null;
	language = null;
	no_timestamps_token_id = null;
	prompt_ids = null;
	is_multilingual = null;
	lang_to_id = null;
	task_to_id = null;
	max_initial_timestamp_index = 1;
}, xC = class extends gf {
	requires_attention_mask = !1;
	main_input_name = "input_features";
	forward_params = [
		"input_features",
		"attention_mask",
		"decoder_input_ids",
		"decoder_attention_mask",
		"past_key_values"
	];
}, vC = class extends xC {}, MC = class extends xC {
	_prepare_generation_config(e, t) {
		return super._prepare_generation_config(e, t, bC);
	}
	_retrieve_init_tokens(e) {
		const t = [e.decoder_start_token_id];
		let n = e.language;
		const s = e.task;
		if (e.is_multilingual) {
			n || (Ps.warn("No language specified - defaulting to English (en)."), n = "en");
			const r = `<|${function(e) {
				e = e.toLowerCase();
				let t = pu.get(e);
				if (void 0 === t) {
					const n = e.match(/^<\|([a-z]{2})\|>$/);
					if (n && (e = n[1]), !hu.has(e)) {
						const t = 2 === e.length ? hu.keys() : hu.values();
						throw new Error(`Language "${e}" is not supported. Must be one of: ${JSON.stringify(Array.from(t))}`);
					}
					t = e;
				}
				return t;
			}(n)}|>`;
			t.push(e.lang_to_id[r]), t.push(e.task_to_id[s ?? "transcribe"]);
		} else if (n || s) throw new Error("Cannot specify `task` or `language` for an English-only model. If the model is intended to be multilingual, pass `is_multilingual=true` to generate, or update the generation config.");
		return !e.return_timestamps && e.no_timestamps_token_id && t.at(-1) !== e.no_timestamps_token_id ? t.push(e.no_timestamps_token_id) : e.return_timestamps && t.at(-1) === e.no_timestamps_token_id && (Ps.warn("<|notimestamps|> prompt token is removed from generation_config since `return_timestamps` is set to `true`."), t.pop()), t.filter((e) => null != e);
	}
	async generate({ inputs: e = null, generation_config: t = null, logits_processor: n = null, stopping_criteria: s = null, ...r }) {
		t = this._prepare_generation_config(t, r);
		const a = r.decoder_input_ids instanceof $l ? fc(r.decoder_input_ids) : r.decoder_input_ids ?? this._retrieve_init_tokens(t);
		if (t.return_timestamps && (n ??= new pp(), n.push(new yp(t, a))), t.begin_suppress_tokens && (n ??= new pp(), n.push(new wp(t.begin_suppress_tokens, a.length))), t.return_token_timestamps) {
			if (!t.alignment_heads) throw new Error("Model generation config has no `alignment_heads`, token-level timestamps not available. See https://gist.github.com/hollance/42e32852f24243b748ae6bc1f985b13a on how to add this property to the generation config.");
			"translate" === t.task && Ps.warn("Token-level timestamps may not be reliable for task 'translate'."), t.output_attentions = !0, t.return_dict_in_generate = !0;
		}
		if (t.return_timestamps && !r.max_new_tokens) return this._generate_with_seek({
			inputs: e,
			generation_config: t,
			logits_processor: n,
			init_tokens: a,
			kwargs: r
		});
		const o = await super.generate({
			inputs: e,
			generation_config: t,
			logits_processor: n,
			decoder_input_ids: a,
			...r
		});
		return t.return_token_timestamps && (o.token_timestamps = this._extract_token_timestamps(o, t.alignment_heads, t.num_frames, .02, a.length)), o;
	}
	async _generate_with_seek({ inputs: e, generation_config: t, logits_processor: n, init_tokens: s, kwargs: r }) {
		const a = t.no_timestamps_token_id + 1, o = Array.isArray(t.eos_token_id) ? t.eos_token_id[0] : t.eos_token_id, i = t.return_token_timestamps, l = e, c = l.dims[2], u = 2 * this.config.max_source_positions;
		let d = 0;
		const _ = [], h = [];
		for (; d < c;) {
			const e = Math.min(d + u, c), p = l.slice(null, null, [d, e]);
			let f;
			const m = p.dims[2];
			if (m < u) {
				const e = l.dims[1], t = new Float32Array(e * u), n = p.data;
				for (let s = 0; s < e; ++s) t.set(n.subarray(s * m, (s + 1) * m), s * u);
				f = new $l("float32", t, [
					1,
					e,
					u
				]);
			} else f = p;
			if (n) for (const t of n) "begin_index" in t && (t.begin_index = s.length);
			const g = await super.generate({
				inputs: f,
				generation_config: t,
				logits_processor: n,
				decoder_input_ids: s,
				...r
			}), w = (i ? g.sequences : g)[0].tolist().map(Number).slice(s.length);
			let y;
			if (i) {
				g.token_timestamps = this._extract_token_timestamps(g, t.alignment_heads, Math.floor((e - d) / 2), .02, s.length);
				const n = d / 2 * .02;
				y = g.token_timestamps[0].tolist().slice(s.length).map((e) => e + n);
			}
			if (w.length > 0 && w.at(-1) === o && w.pop(), 0 === w.length) break;
			const b = w.map((e) => e >= a), x = w.length >= 2 && b[w.length - 1] && !b[w.length - 2], v = [];
			for (let t = 0; t < w.length - 1; ++t) b[t] && b[t + 1] && v.push(t + 1);
			let M, k = w.length;
			if (v.length > 0) if (x) M = e - d;
			else {
				const e = v.at(-1);
				M = 2 * (w[e - 1] - a), k = e;
			}
			else M = e - d;
			const E = Math.floor(d / 2), A = a + 1500;
			for (let t = 0; t < k; ++t) w[t] >= a && (w[t] = Math.min(w[t] + E, A));
			_.push(...w.slice(0, k)), y && h.push(...y.slice(0, k)), d += M;
		}
		_.push(o);
		const p = [...s, ..._];
		if (i) {
			const e = new $l("int64", p.map(BigInt), [1, p.length]), t = [
				...new Array(s.length).fill(0),
				...h,
				0
			];
			return {
				sequences: e,
				token_timestamps: new $l("float32", new Float32Array(t), [1, t.length])
			};
		}
		return new $l("int64", p.map(BigInt), [1, p.length]);
	}
	_extract_token_timestamps(e, t, n = null, s = .02, r = 0) {
		if (!e.cross_attentions) throw new Error("Model outputs must contain cross attentions to extract timestamps. This is most likely because the model was not exported with `output_attentions=True`.");
		null == n && Ps.warn("`num_frames` has not been set, meaning the entire audio will be analyzed. This may lead to inaccurate token-level timestamps for short audios (< 30 seconds).");
		let a = this.config.median_filter_width;
		void 0 === a && (Ps.warn("Model config has no `median_filter_width`, using default value of 7."), a = 7);
		const o = e.cross_attentions, i = Array.from({ length: this.config.decoder_layers }, (e, t) => Yl(o.map((e) => e[t]), 2)), l = Kl(t.map(([e, t]) => {
			if (e >= i.length) throw new Error(`Layer index ${e} is out of bounds for cross attentions (length ${i.length}).`);
			return n ? i[e].slice(null, t, null, [0, n]) : i[e].slice(null, t);
		})).permute(1, 0, 2, 3), [c, u] = ec(l, -2, 0, !0), d = l.clone();
		for (let f = 0; f < d.dims[0]; ++f) {
			const e = d[f];
			for (let t = 0; t < e.dims[0]; ++t) {
				const n = e[t], s = c[f][t][0].data, r = u[f][t][0].data;
				for (let e = 0; e < n.dims[0]; ++e) {
					let t = n[e].data;
					for (let e = 0; e < t.length; ++e) t[e] = (t[e] - r[e]) / s[e];
					t.set(rl(t, a));
				}
			}
		}
		const _ = [tc(r > 0 ? d.slice(null, null, [r, d.dims[2]], null) : d, 1)], h = e.sequences.dims, p = new $l("float32", new Float32Array(h[0] * h[1]), h);
		for (let f = 0; f < h[0]; ++f) {
			const [e, t] = ol(_[f].neg().squeeze_(0).tolist()), n = Es([1], Array.from({ length: e.length - 1 }, (t, n) => e[n + 1] - e[n])).map((e) => !!e), a = [];
			for (let r = 0; r < n.length; ++r) n[r] && a.push(t[r] * s);
			const o = new Array(r).fill(0);
			o.push(...a), a.length > 0 && o.push(a.at(-1)), p[f].data.set(o);
		}
		return p;
	}
}, kC = class extends MC {}, EC = class extends gf {}, AC = class extends EC {}, CC = class extends EC {
	async _call(e) {
		return new op(await super._call(e));
	}
}, TC = class extends EC {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, SC = class extends EC {
	async _call(e) {
		return new ap(await super._call(e));
	}
}, FC = class extends EC {
	async _call(e) {
		return new ip(await super._call(e));
	}
}, PC = class extends gf {}, IC = class extends PC {}, OC = class extends PC {
	async _call(e) {
		return new op(await super._call(e));
	}
}, LC = class extends PC {
	async _call(e) {
		return new rp(await super._call(e));
	}
}, zC = class extends PC {
	async _call(e) {
		return new ap(await super._call(e));
	}
}, NC = class extends PC {
	async _call(e) {
		return new ip(await super._call(e));
	}
}, $C = class extends gf {}, BC = class extends $C {}, DC = class extends $C {
	async _call(e) {
		return new RC(await super._call(e));
	}
}, RC = class extends np {
	constructor({ logits: e, pred_boxes: t }) {
		super(), this.logits = e, this.pred_boxes = t;
	}
}, GC = class extends gf {}, UC = class extends GC {}, VC = class extends GC {}, qC = class extends gf {}, jC = class extends qC {}, WC = class extends qC {}, HC = /* @__PURE__ */ new Map([
	["bert", "BertModel"],
	["eurobert", "EuroBertModel"],
	["neobert", "NeoBertModel"],
	["modernbert", "ModernBertModel"],
	["nomic_bert", "NomicBertModel"],
	["roformer", "RoFormerModel"],
	["electra", "ElectraModel"],
	["esm", "EsmModel"],
	["convbert", "ConvBertModel"],
	["camembert", "CamembertModel"],
	["deberta", "DebertaModel"],
	["deberta-v2", "DebertaV2Model"],
	["mpnet", "MPNetModel"],
	["albert", "AlbertModel"],
	["distilbert", "DistilBertModel"],
	["roberta", "RobertaModel"],
	["xlm", "XLMModel"],
	["xlm-roberta", "XLMRobertaModel"],
	["clap", "ClapModel"],
	["clip", "CLIPModel"],
	["clipseg", "CLIPSegModel"],
	["chinese_clip", "ChineseCLIPModel"],
	["siglip", "SiglipModel"],
	["jina_clip", "JinaCLIPModel"],
	["mobilebert", "MobileBertModel"],
	["squeezebert", "SqueezeBertModel"],
	["wav2vec2", "Wav2Vec2Model"],
	["wav2vec2-bert", "Wav2Vec2BertModel"],
	["unispeech", "UniSpeechModel"],
	["unispeech-sat", "UniSpeechSatModel"],
	["hubert", "HubertModel"],
	["wavlm", "WavLMModel"],
	["audio-spectrogram-transformer", "ASTModel"],
	["vits", "VitsModel"],
	["pyannote", "PyAnnoteModel"],
	["wespeaker-resnet", "WeSpeakerResNetModel"],
	["detr", "DetrModel"],
	["rt_detr", "RTDetrModel"],
	["rt_detr_v2", "RTDetrV2Model"],
	["rf_detr", "RFDetrModel"],
	["d_fine", "DFineModel"],
	["table-transformer", "TableTransformerModel"],
	["vit", "ViTModel"],
	["ijepa", "IJepaModel"],
	["pvt", "PvtModel"],
	["vit_msn", "ViTMSNModel"],
	["vit_mae", "ViTMAEModel"],
	["groupvit", "GroupViTModel"],
	["fastvit", "FastViTModel"],
	["mobilevit", "MobileViTModel"],
	["mobilevitv2", "MobileViTV2Model"],
	["owlvit", "OwlViTModel"],
	["owlv2", "Owlv2Model"],
	["beit", "BeitModel"],
	["deit", "DeiTModel"],
	["hiera", "HieraModel"],
	["convnext", "ConvNextModel"],
	["convnextv2", "ConvNextV2Model"],
	["dinov2", "Dinov2Model"],
	["dinov2_with_registers", "Dinov2WithRegistersModel"],
	["dinov3_vit", "DINOv3ViTModel"],
	["dinov3_convnext", "DINOv3ConvNextModel"],
	["resnet", "ResNetModel"],
	["swin", "SwinModel"],
	["swin2sr", "Swin2SRModel"],
	["donut-swin", "DonutSwinModel"],
	["yolos", "YolosModel"],
	["dpt", "DPTModel"],
	["glpn", "GLPNModel"],
	["hifigan", "SpeechT5HifiGan"],
	["efficientnet", "EfficientNetModel"],
	["decision_transformer", "DecisionTransformerModel"],
	["patchtst", "PatchTSTModel"],
	["patchtsmixer", "PatchTSMixerModel"],
	["mobilenet_v1", "MobileNetV1Model"],
	["mobilenet_v2", "MobileNetV2Model"],
	["mobilenet_v3", "MobileNetV3Model"],
	["mobilenet_v4", "MobileNetV4Model"],
	["maskformer", "MaskFormerModel"],
	["mgp-str", "MgpstrForSceneTextRecognition"],
	["style_text_to_speech_2", "StyleTextToSpeech2Model"],
	["openai_privacy_filter", "OpenAIPrivacyFilterModel"],
	["embedding_gemma2", "EmbeddingGemma2Model"]
]), QC = /* @__PURE__ */ new Map([
	["t5", "T5Model"],
	["longt5", "LongT5Model"],
	["mt5", "MT5Model"],
	["bart", "BartModel"],
	["mbart", "MBartModel"],
	["marian", "MarianModel"],
	["whisper", "WhisperModel"],
	["cohere_asr", "CohereAsrModel"],
	["m2m_100", "M2M100Model"],
	["blenderbot", "BlenderbotModel"],
	["blenderbot-small", "BlenderbotSmallModel"]
]), XC = /* @__PURE__ */ new Map([
	["mimi", "MimiModel"],
	["dac", "DacModel"],
	["snac", "SnacModel"]
]), JC = /* @__PURE__ */ new Map([
	["bloom", "BloomModel"],
	["jais", "JAISModel"],
	["gpt2", "GPT2Model"],
	["gpt_oss", "GptOssModel"],
	["gptj", "GPTJModel"],
	["gpt_bigcode", "GPTBigCodeModel"],
	["gpt_neo", "GPTNeoModel"],
	["gpt_neox", "GPTNeoXModel"],
	["codegen", "CodeGenModel"],
	["llama", "LlamaModel"],
	["apertus", "ApertusModel"],
	["nanochat", "NanoChatModel"],
	["arcee", "ArceeModel"],
	["afmoe", "AfmoeModel"],
	["lfm2", "Lfm2Model"],
	["lfm2_moe", "Lfm2MoeModel"],
	["lfm3", "Lfm3Model"],
	["smollm3", "SmolLM3Model"],
	["exaone", "ExaoneModel"],
	["olmo", "OlmoModel"],
	["olmo2", "Olmo2Model"],
	["olmo3", "Olmo3Model"],
	["olmo_hybrid", "OlmoHybridModel"],
	["mobilellm", "MobileLLMModel"],
	["granite", "GraniteModel"],
	["granitemoehybrid", "GraniteMoeHybridModel"],
	["cohere", "CohereModel"],
	["cohere2", "Cohere2Model"],
	["gemma", "GemmaModel"],
	["gemma2", "Gemma2Model"],
	["vaultgemma", "VaultGemmaModel"],
	["gemma3_text", "Gemma3Model"],
	["helium", "HeliumModel"],
	["glm", "GlmModel"],
	["glm_moe_dsa", "GlmMoeDsaModel"],
	["openelm", "OpenELMModel"],
	["qwen2", "Qwen2Model"],
	["qwen2_moe", "Qwen2MoeModel"],
	["qwen3", "Qwen3Model"],
	["qwen3_moe", "Qwen3MoeModel"],
	["qwen3_next", "Qwen3NextModel"],
	["phi", "PhiModel"],
	["phi3", "Phi3Model"],
	["mpt", "MptModel"],
	["opt", "OPTModel"],
	["mistral", "MistralModel"],
	["mistral4", "Mistral4Model"],
	["ministral", "MinistralModel"],
	["ministral3", "Ministral3Model"],
	["ernie4_5", "Ernie4_5ForCausalLM"],
	["starcoder2", "Starcoder2Model"],
	["deepseek_v3", "DeepseekV3Model"],
	["deepseek_v4", "DeepseekV4Model"],
	["falcon", "FalconModel"],
	["falcon_h1", "FalconH1Model"],
	["nemotron_h", "NemotronHModel"],
	["solar_open", "SolarOpenModel"],
	["stablelm", "StableLmModel"],
	["modernbert-decoder", "ModernBertDecoderModel"],
	["hunyuan_v1_dense", "HunYuanDenseV1Model"],
	["youtu", "YoutuModel"],
	["zaya", "ZayaModel"],
	["hrm_text", "HrmTextModel"]
]), YC = /* @__PURE__ */ new Map([
	["speecht5", "SpeechT5ForSpeechToText"],
	["whisper", "WhisperForConditionalGeneration"],
	["lite-whisper", "LiteWhisperForConditionalGeneration"],
	["moonshine", "MoonshineForConditionalGeneration"],
	["cohere_asr", "CohereAsrForConditionalGeneration"]
]), KC = /* @__PURE__ */ new Map([["speecht5", "SpeechT5ForTextToSpeech"]]), ZC = /* @__PURE__ */ new Map([
	["vits", "VitsModel"],
	["musicgen", "MusicgenForConditionalGeneration"],
	["supertonic", "SupertonicForConditionalGeneration"]
]), eT = /* @__PURE__ */ new Map([
	["bert", "BertForSequenceClassification"],
	["eurobert", "EuroBertForSequenceClassification"],
	["neobert", "NeoBertForSequenceClassification"],
	["modernbert", "ModernBertForSequenceClassification"],
	["roformer", "RoFormerForSequenceClassification"],
	["electra", "ElectraForSequenceClassification"],
	["esm", "EsmForSequenceClassification"],
	["convbert", "ConvBertForSequenceClassification"],
	["camembert", "CamembertForSequenceClassification"],
	["deberta", "DebertaForSequenceClassification"],
	["deberta-v2", "DebertaV2ForSequenceClassification"],
	["mpnet", "MPNetForSequenceClassification"],
	["albert", "AlbertForSequenceClassification"],
	["distilbert", "DistilBertForSequenceClassification"],
	["roberta", "RobertaForSequenceClassification"],
	["xlm", "XLMForSequenceClassification"],
	["xlm-roberta", "XLMRobertaForSequenceClassification"],
	["bart", "BartForSequenceClassification"],
	["mbart", "MBartForSequenceClassification"],
	["mobilebert", "MobileBertForSequenceClassification"],
	["squeezebert", "SqueezeBertForSequenceClassification"]
]), tT = /* @__PURE__ */ new Map([
	["bert", "BertForTokenClassification"],
	["eurobert", "EuroBertForTokenClassification"],
	["neobert", "NeoBertForTokenClassification"],
	["modernbert", "ModernBertForTokenClassification"],
	["roformer", "RoFormerForTokenClassification"],
	["electra", "ElectraForTokenClassification"],
	["esm", "EsmForTokenClassification"],
	["convbert", "ConvBertForTokenClassification"],
	["camembert", "CamembertForTokenClassification"],
	["deberta", "DebertaForTokenClassification"],
	["deberta-v2", "DebertaV2ForTokenClassification"],
	["mpnet", "MPNetForTokenClassification"],
	["distilbert", "DistilBertForTokenClassification"],
	["roberta", "RobertaForTokenClassification"],
	["xlm", "XLMForTokenClassification"],
	["xlm-roberta", "XLMRobertaForTokenClassification"],
	["openai_privacy_filter", "OpenAIPrivacyFilterForTokenClassification"]
]), nT = /* @__PURE__ */ new Map([
	["t5", "T5ForConditionalGeneration"],
	["longt5", "LongT5ForConditionalGeneration"],
	["mt5", "MT5ForConditionalGeneration"],
	["bart", "BartForConditionalGeneration"],
	["mbart", "MBartForConditionalGeneration"],
	["marian", "MarianMTModel"],
	["m2m_100", "M2M100ForConditionalGeneration"],
	["blenderbot", "BlenderbotForConditionalGeneration"],
	["blenderbot-small", "BlenderbotSmallForConditionalGeneration"]
]), sT = /* @__PURE__ */ new Map([
	["bloom", "BloomForCausalLM"],
	["gpt2", "GPT2LMHeadModel"],
	["gpt_oss", "GptOssForCausalLM"],
	["jais", "JAISLMHeadModel"],
	["gptj", "GPTJForCausalLM"],
	["gpt_bigcode", "GPTBigCodeForCausalLM"],
	["gpt_neo", "GPTNeoForCausalLM"],
	["gpt_neox", "GPTNeoXForCausalLM"],
	["codegen", "CodeGenForCausalLM"],
	["llama", "LlamaForCausalLM"],
	["nanochat", "NanoChatForCausalLM"],
	["apertus", "ApertusForCausalLM"],
	["llama4_text", "Llama4ForCausalLM"],
	["arcee", "ArceeForCausalLM"],
	["afmoe", "AfmoeForCausalLM"],
	["lfm2", "Lfm2ForCausalLM"],
	["lfm2_moe", "Lfm2MoeForCausalLM"],
	["lfm3", "Lfm3ForCausalLM"],
	["smollm3", "SmolLM3ForCausalLM"],
	["exaone", "ExaoneForCausalLM"],
	["olmo", "OlmoForCausalLM"],
	["olmo2", "Olmo2ForCausalLM"],
	["olmo3", "Olmo3ForCausalLM"],
	["olmo_hybrid", "OlmoHybridForCausalLM"],
	["mobilellm", "MobileLLMForCausalLM"],
	["granite", "GraniteForCausalLM"],
	["granitemoehybrid", "GraniteMoeHybridForCausalLM"],
	["cohere", "CohereForCausalLM"],
	["cohere2", "Cohere2ForCausalLM"],
	["gemma", "GemmaForCausalLM"],
	["gemma2", "Gemma2ForCausalLM"],
	["vaultgemma", "VaultGemmaForCausalLM"],
	["gemma3_text", "Gemma3ForCausalLM"],
	["gemma3", "Gemma3ForCausalLM"],
	["helium", "HeliumForCausalLM"],
	["glm", "GlmForCausalLM"],
	["glm_moe_dsa", "GlmMoeDsaForCausalLM"],
	["openelm", "OpenELMForCausalLM"],
	["qwen2", "Qwen2ForCausalLM"],
	["qwen2_moe", "Qwen2MoeForCausalLM"],
	["qwen3", "Qwen3ForCausalLM"],
	["qwen3_moe", "Qwen3MoeForCausalLM"],
	["qwen3_next", "Qwen3NextForCausalLM"],
	["qwen2_vl", "Qwen2VLForCausalLM"],
	["qwen2_5_vl", "Qwen2_5_VLForCausalLM"],
	["qwen3_vl", "Qwen3VLForCausalLM"],
	["qwen3_vl_moe", "Qwen3VLMoeForCausalLM"],
	["qwen3_5", "Qwen3_5ForCausalLM"],
	["qwen3_5_text", "Qwen3_5ForCausalLM"],
	["qwen3_5_moe", "Qwen3_5MoeForCausalLM"],
	["gemma3n", "Gemma3nForCausalLM"],
	["gemma4", "Gemma4ForCausalLM"],
	["phi", "PhiForCausalLM"],
	["phi3", "Phi3ForCausalLM"],
	["mpt", "MptForCausalLM"],
	["opt", "OPTForCausalLM"],
	["mbart", "MBartForCausalLM"],
	["mistral", "MistralForCausalLM"],
	["mistral4", "Mistral4ForCausalLM"],
	["ministral", "MinistralForCausalLM"],
	["ministral3", "Ministral3ForCausalLM"],
	["ernie4_5", "Ernie4_5ForCausalLM"],
	["starcoder2", "Starcoder2ForCausalLM"],
	["deepseek_v3", "DeepseekV3ForCausalLM"],
	["deepseek_v4", "DeepseekV4ForCausalLM"],
	["falcon", "FalconForCausalLM"],
	["falcon_h1", "FalconH1ForCausalLM"],
	["nemotron_h", "NemotronHForCausalLM"],
	["trocr", "TrOCRForCausalLM"],
	["solar_open", "SolarOpenForCausalLM"],
	["stablelm", "StableLmForCausalLM"],
	["modernbert-decoder", "ModernBertDecoderForCausalLM"],
	["hunyuan_v1_dense", "HunYuanDenseV1ForCausalLM"],
	["youtu", "YoutuForCausalLM"],
	["zaya", "ZayaForCausalLM"],
	["hrm_text", "HrmTextForCausalLM"],
	["phi3_v", "Phi3VForCausalLM"]
]), rT = /* @__PURE__ */ new Map([["multi_modality", "MultiModalityCausalLM"]]), aT = /* @__PURE__ */ new Map([
	["bert", "BertForMaskedLM"],
	["eurobert", "EuroBertForMaskedLM"],
	["neobert", "NeoBertForMaskedLM"],
	["modernbert", "ModernBertForMaskedLM"],
	["roformer", "RoFormerForMaskedLM"],
	["electra", "ElectraForMaskedLM"],
	["esm", "EsmForMaskedLM"],
	["convbert", "ConvBertForMaskedLM"],
	["camembert", "CamembertForMaskedLM"],
	["deberta", "DebertaForMaskedLM"],
	["deberta-v2", "DebertaV2ForMaskedLM"],
	["mpnet", "MPNetForMaskedLM"],
	["albert", "AlbertForMaskedLM"],
	["distilbert", "DistilBertForMaskedLM"],
	["roberta", "RobertaForMaskedLM"],
	["xlm", "XLMWithLMHeadModel"],
	["xlm-roberta", "XLMRobertaForMaskedLM"],
	["mobilebert", "MobileBertForMaskedLM"],
	["squeezebert", "SqueezeBertForMaskedLM"]
]), oT = /* @__PURE__ */ new Map([
	["bert", "BertForQuestionAnswering"],
	["neobert", "NeoBertForQuestionAnswering"],
	["roformer", "RoFormerForQuestionAnswering"],
	["electra", "ElectraForQuestionAnswering"],
	["convbert", "ConvBertForQuestionAnswering"],
	["camembert", "CamembertForQuestionAnswering"],
	["deberta", "DebertaForQuestionAnswering"],
	["deberta-v2", "DebertaV2ForQuestionAnswering"],
	["mpnet", "MPNetForQuestionAnswering"],
	["albert", "AlbertForQuestionAnswering"],
	["distilbert", "DistilBertForQuestionAnswering"],
	["roberta", "RobertaForQuestionAnswering"],
	["xlm", "XLMForQuestionAnswering"],
	["xlm-roberta", "XLMRobertaForQuestionAnswering"],
	["mobilebert", "MobileBertForQuestionAnswering"],
	["squeezebert", "SqueezeBertForQuestionAnswering"]
]), iT = /* @__PURE__ */ new Map([
	["vision-encoder-decoder", "VisionEncoderDecoderModel"],
	["idefics3", "Idefics3ForConditionalGeneration"],
	["smolvlm", "SmolVLMForConditionalGeneration"]
]), lT = /* @__PURE__ */ new Map([
	["llava", "LlavaForConditionalGeneration"],
	["llava_onevision", "LlavaOnevisionForConditionalGeneration"],
	["moondream1", "Moondream1ForConditionalGeneration"],
	["florence2", "Florence2ForConditionalGeneration"],
	["qwen2_vl", "Qwen2VLForConditionalGeneration"],
	["qwen2_5_vl", "Qwen2_5_VLForConditionalGeneration"],
	["qwen3_vl", "Qwen3VLForConditionalGeneration"],
	["qwen3_vl_moe", "Qwen3VLMoeForConditionalGeneration"],
	["qwen3_5", "Qwen3_5ForConditionalGeneration"],
	["qwen3_5_moe", "Qwen3_5MoeForConditionalGeneration"],
	["lfm2_vl", "Lfm2VlForConditionalGeneration"],
	["lfm3_vl", "Lfm3VlForConditionalGeneration"],
	["idefics3", "Idefics3ForConditionalGeneration"],
	["smolvlm", "SmolVLMForConditionalGeneration"],
	["paligemma", "PaliGemmaForConditionalGeneration"],
	["llava_qwen2", "LlavaQwen2ForCausalLM"],
	["gemma3", "Gemma3ForConditionalGeneration"],
	["gemma3n", "Gemma3nForConditionalGeneration"],
	["gemma4", "Gemma4ForConditionalGeneration"],
	["mistral3", "Mistral3ForConditionalGeneration"],
	["lighton_ocr", "LightOnOcrForConditionalGeneration"],
	["glm_ocr", "GlmOcrForConditionalGeneration"]
]), cT = /* @__PURE__ */ new Map([
	["granite_speech", "GraniteSpeechForConditionalGeneration"],
	["ultravox", "UltravoxModel"],
	["voxtral", "VoxtralForConditionalGeneration"],
	["voxtral_realtime", "VoxtralRealtimeForConditionalGeneration"]
]), uT = /* @__PURE__ */ new Map([["vision-encoder-decoder", "VisionEncoderDecoderModel"]]), dT = /* @__PURE__ */ new Map([
	["vit", "ViTForImageClassification"],
	["ijepa", "IJepaForImageClassification"],
	["pvt", "PvtForImageClassification"],
	["vit_msn", "ViTMSNForImageClassification"],
	["fastvit", "FastViTForImageClassification"],
	["mobilevit", "MobileViTForImageClassification"],
	["mobilevitv2", "MobileViTV2ForImageClassification"],
	["beit", "BeitForImageClassification"],
	["deit", "DeiTForImageClassification"],
	["hiera", "HieraForImageClassification"],
	["convnext", "ConvNextForImageClassification"],
	["convnextv2", "ConvNextV2ForImageClassification"],
	["dinov2", "Dinov2ForImageClassification"],
	["dinov2_with_registers", "Dinov2WithRegistersForImageClassification"],
	["resnet", "ResNetForImageClassification"],
	["swin", "SwinForImageClassification"],
	["segformer", "SegformerForImageClassification"],
	["efficientnet", "EfficientNetForImageClassification"],
	["mobilenet_v1", "MobileNetV1ForImageClassification"],
	["mobilenet_v2", "MobileNetV2ForImageClassification"],
	["mobilenet_v3", "MobileNetV3ForImageClassification"],
	["mobilenet_v4", "MobileNetV4ForImageClassification"]
]), _T = /* @__PURE__ */ new Map([
	["detr", "DetrForObjectDetection"],
	["rt_detr", "RTDetrForObjectDetection"],
	["rt_detr_v2", "RTDetrV2ForObjectDetection"],
	["rf_detr", "RFDetrForObjectDetection"],
	["d_fine", "DFineForObjectDetection"],
	["table-transformer", "TableTransformerForObjectDetection"],
	["yolos", "YolosForObjectDetection"]
]), hT = /* @__PURE__ */ new Map([
	["owlvit", "OwlViTForObjectDetection"],
	["owlv2", "Owlv2ForObjectDetection"],
	["grounding-dino", "GroundingDinoForObjectDetection"]
]), pT = /* @__PURE__ */ new Map([["detr", "DetrForSegmentation"], ["clipseg", "CLIPSegForImageSegmentation"]]), fT = /* @__PURE__ */ new Map([
	["segformer", "SegformerForSemanticSegmentation"],
	["sapiens", "SapiensForSemanticSegmentation"],
	["swin", "SwinForSemanticSegmentation"],
	["mobilenet_v1", "MobileNetV1ForSemanticSegmentation"],
	["mobilenet_v2", "MobileNetV2ForSemanticSegmentation"],
	["mobilenet_v3", "MobileNetV3ForSemanticSegmentation"],
	["mobilenet_v4", "MobileNetV4ForSemanticSegmentation"]
]), mT = /* @__PURE__ */ new Map([["detr", "DetrForSegmentation"], ["maskformer", "MaskFormerForInstanceSegmentation"]]), gT = /* @__PURE__ */ new Map([
	["sam", "SamModel"],
	["sam2", "Sam2Model"],
	["edgetam", "EdgeTamModel"],
	["sam3_tracker", "Sam3TrackerModel"]
]), wT = /* @__PURE__ */ new Map([
	["wav2vec2", "Wav2Vec2ForCTC"],
	["wav2vec2-bert", "Wav2Vec2BertForCTC"],
	["unispeech", "UniSpeechForCTC"],
	["unispeech-sat", "UniSpeechSatForCTC"],
	["wavlm", "WavLMForCTC"],
	["hubert", "HubertForCTC"],
	["parakeet_ctc", "ParakeetForCTC"]
]), yT = /* @__PURE__ */ new Map([
	["wav2vec2", "Wav2Vec2ForSequenceClassification"],
	["wav2vec2-bert", "Wav2Vec2BertForSequenceClassification"],
	["unispeech", "UniSpeechForSequenceClassification"],
	["unispeech-sat", "UniSpeechSatForSequenceClassification"],
	["wavlm", "WavLMForSequenceClassification"],
	["hubert", "HubertForSequenceClassification"],
	["audio-spectrogram-transformer", "ASTForAudioClassification"]
]), bT = /* @__PURE__ */ new Map([["wavlm", "WavLMForXVector"]]), xT = /* @__PURE__ */ new Map([
	["unispeech-sat", "UniSpeechSatForAudioFrameClassification"],
	["wavlm", "WavLMForAudioFrameClassification"],
	["wav2vec2", "Wav2Vec2ForAudioFrameClassification"],
	["pyannote", "PyAnnoteForAudioFrameClassification"]
]), vT = /* @__PURE__ */ new Map([["vitmatte", "VitMatteForImageMatting"]]), MT = /* @__PURE__ */ new Map([["patchtst", "PatchTSTForPrediction"], ["patchtsmixer", "PatchTSMixerForPrediction"]]), kT = /* @__PURE__ */ new Map([["swin2sr", "Swin2SRForImageSuperResolution"]]), ET = /* @__PURE__ */ new Map([
	["chmv2", "CHMv2ForDepthEstimation"],
	["dpt", "DPTForDepthEstimation"],
	["depth_anything", "DepthAnythingForDepthEstimation"],
	["glpn", "GLPNForDepthEstimation"],
	["sapiens", "SapiensForDepthEstimation"],
	["depth_pro", "DepthProForDepthEstimation"],
	["metric3d", "Metric3DForDepthEstimation"],
	["metric3dv2", "Metric3Dv2ForDepthEstimation"]
]), AT = /* @__PURE__ */ new Map([["sapiens", "SapiensForNormalEstimation"]]), CT = /* @__PURE__ */ new Map([["vitpose", "VitPoseForPoseEstimation"]]), TT = /* @__PURE__ */ new Map([
	["clip", "CLIPVisionModelWithProjection"],
	["siglip", "SiglipVisionModel"],
	["jina_clip", "JinaCLIPVisionModel"]
]), ST = [
	[HC, 0],
	[QC, 1],
	[JC, 5],
	[XC, 12],
	[eT, 0],
	[tT, 0],
	[nT, 2],
	[YC, 2],
	[sT, 4],
	[rT, 9],
	[aT, 0],
	[oT, 0],
	[iT, 3],
	[lT, 7],
	[cT, 11],
	[dT, 0],
	[pT, 0],
	[mT, 0],
	[fT, 0],
	[vT, 0],
	[MT, 0],
	[kT, 0],
	[ET, 0],
	[AT, 0],
	[CT, 0],
	[_T, 0],
	[hT, 0],
	[gT, 6],
	[wT, 0],
	[yT, 0],
	[KC, 2],
	[ZC, 0],
	[bT, 0],
	[xT, 0],
	[TT, 0]
];
for (const [cF, uF] of ST) for (const e of cF.values()) {
	pf.set(e, uF);
	const t = Lf[e];
	mf.set(t, e), ff.set(e, t);
}
var FT = [
	[
		"MusicgenForConditionalGeneration",
		dM,
		8
	],
	[
		"Phi3VForCausalLM",
		fk,
		10
	],
	[
		"CLIPTextModelWithProjection",
		Dm,
		0
	],
	[
		"SiglipTextModel",
		IE,
		0
	],
	[
		"JinaCLIPTextModel",
		Zb,
		0
	],
	[
		"ClapTextModelWithProjection",
		Lm,
		0
	],
	[
		"ClapAudioModelWithProjection",
		zm,
		0
	],
	[
		"DacEncoderModel",
		Ag,
		0
	],
	[
		"DacDecoderModel",
		Cg,
		0
	],
	[
		"MimiEncoderModel",
		Wx,
		0
	],
	[
		"MimiDecoderModel",
		Hx,
		0
	],
	[
		"SnacEncoderModel",
		RE,
		0
	],
	[
		"SnacDecoderModel",
		GE,
		0
	],
	[
		"Gemma3nForConditionalGeneration",
		Cy,
		13
	],
	[
		"Gemma4ForConditionalGeneration",
		Sy,
		13
	],
	[
		"SupertonicForConditionalGeneration",
		uA,
		14
	],
	[
		"ChatterboxModel",
		Cm,
		15
	],
	[
		"EmbeddingGemma2Model",
		Bw,
		17
	],
	[
		"VoxtralRealtimeForConditionalGeneration",
		oC,
		16
	]
];
for (const [cF, uF, dF] of FT) pf.set(cF, dF), mf.set(uF, cF), ff.set(cF, uF);
var PT = /* @__PURE__ */ new Map([
	["modnet", pT],
	["birefnet", pT],
	["isnet", pT],
	["ben", pT]
]);
for (const [cF, uF] of PT.entries()) uF.set(cF, "PreTrainedModel"), pf.set(cF, 0), ff.set(cF, gf);
var IT = new Set(PT.keys());
pf.set("PreTrainedModel", 0), mf.set(gf, "PreTrainedModel");
var OT = {
	MODEL_FOR_SEQUENCE_CLASSIFICATION_MAPPING_NAMES: eT,
	MODEL_FOR_TOKEN_CLASSIFICATION_MAPPING_NAMES: tT,
	MODEL_FOR_TEXT_TO_SPECTROGRAM_MAPPING_NAMES: KC,
	MODEL_FOR_TEXT_TO_WAVEFORM_MAPPING_NAMES: ZC,
	MODEL_FOR_MASKED_LM_MAPPING_NAMES: aT,
	MODEL_FOR_QUESTION_ANSWERING_MAPPING_NAMES: oT,
	MODEL_FOR_IMAGE_CLASSIFICATION_MAPPING_NAMES: dT,
	MODEL_FOR_IMAGE_SEGMENTATION_MAPPING_NAMES: pT,
	MODEL_FOR_SEMANTIC_SEGMENTATION_MAPPING_NAMES: fT,
	MODEL_FOR_UNIVERSAL_SEGMENTATION_MAPPING_NAMES: mT,
	MODEL_FOR_OBJECT_DETECTION_MAPPING_NAMES: _T,
	MODEL_FOR_ZERO_SHOT_OBJECT_DETECTION_MAPPING_NAMES: hT,
	MODEL_FOR_MASK_GENERATION_MAPPING_NAMES: gT,
	MODEL_FOR_CTC_MAPPING_NAMES: wT,
	MODEL_FOR_AUDIO_CLASSIFICATION_MAPPING_NAMES: yT,
	MODEL_FOR_AUDIO_XVECTOR_MAPPING_NAMES: bT,
	MODEL_FOR_AUDIO_FRAME_CLASSIFICATION_MAPPING_NAMES: xT,
	MODEL_FOR_DOCUMENT_QUESTION_ANSWERING_MAPPING_NAMES: uT,
	MODEL_FOR_IMAGE_MATTING_MAPPING_NAMES: vT,
	MODEL_FOR_IMAGE_TO_IMAGE_MAPPING_NAMES: kT,
	MODEL_FOR_DEPTH_ESTIMATION_MAPPING_NAMES: ET,
	MODEL_FOR_NORMAL_ESTIMATION_MAPPING_NAMES: AT,
	MODEL_FOR_POSE_ESTIMATION_MAPPING_NAMES: CT,
	MODEL_FOR_IMAGE_FEATURE_EXTRACTION_MAPPING_NAMES: TT,
	MODEL_FOR_IMAGE_TEXT_TO_TEXT_MAPPING_NAMES: lT,
	MODEL_FOR_AUDIO_TEXT_TO_TEXT_MAPPING_NAMES: cT,
	MODEL_FOR_SEQ_TO_SEQ_CAUSAL_LM_MAPPING_NAMES: nT,
	MODEL_FOR_SPEECH_SEQ_2_SEQ_MAPPING_NAMES: YC,
	MODEL_FOR_CAUSAL_LM_MAPPING_NAMES: sT,
	MODEL_FOR_VISION_2_SEQ_MAPPING_NAMES: iT
};
cf = OT;
var LT = class {
	static MODEL_CLASS_MAPPINGS = null;
	static BASE_IF_FAIL = !1;
	static supports(e) {
		if (!this.MODEL_CLASS_MAPPINGS) return !1;
		for (const t of this.MODEL_CLASS_MAPPINGS) if (t.has(e)) return !0;
		return this.BASE_IF_FAIL;
	}
	static async from_pretrained(e, { progress_callback: t = null, config: n = null, cache_dir: s = null, local_files_only: r = !1, revision: a = "main", model_file_name: o = null, subfolder: i = "onnx", device: l = null, dtype: c = null, use_external_data_format: u = null, session_options: d = {} } = {}) {
		const _ = {
			progress_callback: t,
			config: n,
			cache_dir: s,
			local_files_only: r,
			revision: a,
			model_file_name: o,
			subfolder: i,
			device: l,
			dtype: c,
			use_external_data_format: u,
			session_options: d
		};
		if (_.config = await Jh.from_pretrained(e, _), !this.MODEL_CLASS_MAPPINGS) throw new Error("`MODEL_CLASS_MAPPINGS` not implemented for this type of `AutoClass`: " + this.name);
		const { model_type: h } = _.config;
		for (const p of this.MODEL_CLASS_MAPPINGS) {
			let t = p.get(h);
			if (!t) {
				for (const e of p.values()) if (e[0] === h) {
					t = e;
					break;
				}
				if (!t) continue;
			}
			return await Lf[t].from_pretrained(e, _);
		}
		if (this.BASE_IF_FAIL) return IT.has(h) || Ps.warn(`Unknown model class "${h}", attempting to construct from base class.`), await gf.from_pretrained(e, _);
		throw Error(`Unsupported model type: ${h}`);
	}
}, zT = class extends LT {
	static MODEL_CLASS_MAPPINGS = ST.map((e) => e[0]);
	static BASE_IF_FAIL = !0;
}, NT = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_SEQUENCE_CLASSIFICATION_MAPPING_NAMES];
}, $T = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_TOKEN_CLASSIFICATION_MAPPING_NAMES];
}, BT = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_SEQ_TO_SEQ_CAUSAL_LM_MAPPING_NAMES];
}, DT = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_SPEECH_SEQ_2_SEQ_MAPPING_NAMES];
}, RT = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_TEXT_TO_SPECTROGRAM_MAPPING_NAMES];
}, GT = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_TEXT_TO_WAVEFORM_MAPPING_NAMES];
}, UT = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_CAUSAL_LM_MAPPING_NAMES];
}, VT = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_MASKED_LM_MAPPING_NAMES];
}, qT = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_QUESTION_ANSWERING_MAPPING_NAMES];
}, jT = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_VISION_2_SEQ_MAPPING_NAMES];
}, WT = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_IMAGE_CLASSIFICATION_MAPPING_NAMES];
}, HT = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_IMAGE_SEGMENTATION_MAPPING_NAMES];
}, QT = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_SEMANTIC_SEGMENTATION_MAPPING_NAMES];
}, XT = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_UNIVERSAL_SEGMENTATION_MAPPING_NAMES];
}, JT = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_OBJECT_DETECTION_MAPPING_NAMES];
}, YT = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_ZERO_SHOT_OBJECT_DETECTION_MAPPING_NAMES];
}, KT = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_MASK_GENERATION_MAPPING_NAMES];
}, ZT = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_CTC_MAPPING_NAMES];
}, eS = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_AUDIO_CLASSIFICATION_MAPPING_NAMES];
}, tS = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_AUDIO_XVECTOR_MAPPING_NAMES];
}, nS = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_AUDIO_FRAME_CLASSIFICATION_MAPPING_NAMES];
}, sS = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_DOCUMENT_QUESTION_ANSWERING_MAPPING_NAMES];
}, rS = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_IMAGE_MATTING_MAPPING_NAMES];
}, aS = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_IMAGE_TO_IMAGE_MAPPING_NAMES];
}, oS = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_DEPTH_ESTIMATION_MAPPING_NAMES];
}, iS = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_NORMAL_ESTIMATION_MAPPING_NAMES];
}, lS = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_POSE_ESTIMATION_MAPPING_NAMES];
}, cS = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_IMAGE_FEATURE_EXTRACTION_MAPPING_NAMES];
}, uS = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_IMAGE_TEXT_TO_TEXT_MAPPING_NAMES];
}, dS = class extends LT {
	static MODEL_CLASS_MAPPINGS = [OT.MODEL_FOR_AUDIO_TEXT_TO_TEXT_MAPPING_NAMES];
};
async function _S(e) {
	return Array.isArray(e) || (e = [e]), await Promise.all(e.map((e) => bd.read(e)));
}
async function hS(e, t) {
	return Array.isArray(e) || (e = [e]), await Promise.all(e.map((e) => "string" == typeof e || e instanceof URL ? Iu(e, t) : e instanceof Float64Array ? new Float32Array(e) : e));
}
function pS(e, t) {
	t && (e = e.map((e) => 0 | e));
	const [n, s, r, a] = e;
	return {
		xmin: n,
		ymin: s,
		xmax: r,
		ymax: a
	};
}
var fS = class extends bs {
	constructor({ task: e, model: t, tokenizer: n = null, processor: s = null }) {
		super(), this.task = e, this.model = t, this.tokenizer = n, this.processor = s;
	}
	async dispose() {
		await this.model.dispose();
	}
}, mS = class extends fS {
	async _call(e, { top_k: t = 1 } = {}) {
		const n = this.tokenizer(e, {
			padding: !0,
			truncation: !0
		}), s = await this.model(n), { problem_type: r, id2label: a } = this.model.config, o = "multi_label_classification" === r ? (e) => e.sigmoid() : (e) => new $l("float32", Hi(e.data), e.dims), i = [];
		for (const l of s.logits) {
			const e = await Vl(o(l), t), n = e[0].tolist(), s = e[1].tolist().map((e, t) => ({
				label: a ? a[e] : `LABEL_${e}`,
				score: n[t]
			}));
			1 === t ? i.push(...s) : i.push(s);
		}
		return Array.isArray(e) || 1 === t ? i : i[0];
	}
}, gS = class extends fS {
	async _call(e, { ignore_labels: t = ["O"], aggregation_strategy: n = "none" } = {}) {
		if ("none" !== n && "simple" !== n) throw new Error(`Invalid aggregation_strategy: "${n}". Must be one of "none" or "simple".`);
		const s = Array.isArray(e), r = this.tokenizer(s ? e : [e], {
			padding: !0,
			truncation: !0
		}), a = (await this.model(r)).logits, o = this.model.config.id2label, i = [];
		for (let l = 0; l < a.dims[0]; ++l) {
			const e = r.input_ids[l].tolist(), s = a[l], c = [];
			for (let n = 0; n < s.dims[0]; ++n) {
				const r = s[n], a = Zi(r.data)[1], i = o ? o[a] : `LABEL_${a}`;
				if (t.includes(i)) continue;
				const l = this.tokenizer.decode([e[n]], { skip_special_tokens: !0 });
				if ("" === l) continue;
				const u = Hi(r.data);
				c.push({
					entity: i,
					score: u[a],
					index: n,
					word: l
				});
			}
			i.push("simple" === n ? yS(c, e, this.tokenizer) : c);
		}
		return s ? i : i[0];
	}
};
function wS(e) {
	const t = e[0];
	return "-" !== e[1] || "B" !== t && "I" !== t && "E" !== t && "S" !== t ? ["I", e] : [t, e.slice(2)];
}
function yS(e, t, n) {
	const s = [];
	let r = null;
	for (let a = 0; a < e.length; ++a) {
		const [t, n] = wS(e[a].entity);
		r === n && "B" !== t && "S" !== t ? (s[s.length - 1].end = a + 1, "E" === t && (r = null)) : (s.push({
			tag: n,
			start: a,
			end: a + 1
		}), r = "S" === t ? null : n);
	}
	return s.map(({ tag: s, start: r, end: a }) => {
		let o = 0;
		const i = [];
		for (let n = r; n < a; ++n) o += e[n].score, i.push(t[e[n].index]);
		return {
			entity_group: s,
			score: o / (a - r),
			word: n.decode(i, { skip_special_tokens: !0 })
		};
	});
}
var bS = class extends fS {
	async _call(e, t, { top_k: n = 1 } = {}) {
		const s = this.tokenizer(e, {
			text_pair: t,
			padding: !0,
			truncation: !0
		}), r = Array.isArray(e), { start_logits: a, end_logits: o } = await this.model(s), i = s.input_ids.tolist(), l = s.attention_mask.tolist(), { all_special_ids: c, sep_token_id: u } = this.tokenizer, d = [];
		for (let _ = 0; _ < a.dims[0]; ++_) {
			const e = i[_], t = e.findIndex((e) => e == u), s = a[_].tolist(), r = o[_].tolist();
			for (let n = 1; n < s.length; ++n) (0 == l[_] || n <= t || -1 !== c.findIndex((t) => t == e[n])) && (s[n] = -1 / 0, r[n] = -1 / 0);
			const h = Hi(s).map((e, t) => [e, t]), p = Hi(r).map((e, t) => [e, t]);
			h[0][0] = 0, p[0][0] = 0;
			const f = As(h, p).filter((e) => e[0][1] <= e[1][1]).map((e) => [
				e[0][1],
				e[1][1],
				e[0][0] * e[1][0]
			]).sort((e, t) => t[2] - e[2]), m = [];
			for (let a = 0; a < Math.min(f.length, n); ++a) {
				const [t, n, s] = f[a], r = e.slice(t, n + 1), o = this.tokenizer.decode(r, { skip_special_tokens: !0 });
				m.push({
					answer: o,
					score: s
				});
			}
			1 === n ? d.push(...m) : d.push(m);
		}
		return r ? d : d[0];
	}
}, xS = class extends fS {
	async _call(e, { top_k: t = 5 } = {}) {
		const { mask_token_id: n, mask_token: s } = this.tokenizer, r = this.tokenizer(e, {
			padding: !0,
			truncation: !0
		}), { logits: a } = await this.model(r), o = [], i = r.input_ids.tolist();
		for (let l = 0; l < i.length; ++l) {
			const e = i[l], r = e.findIndex((e) => e == n);
			if (-1 === r) throw Error(`Mask token (${s}) not found in text.`);
			const c = a[l][r], u = await Vl(new $l("float32", Hi(c.data), c.dims), t), d = u[0].tolist(), _ = u[1].tolist();
			o.push(_.map((t, n) => {
				const s = e.slice();
				return s[r] = t, {
					score: d[n],
					token: Number(t),
					token_str: this.tokenizer.decode([t]),
					sequence: this.tokenizer.decode(s, { skip_special_tokens: !0 })
				};
			}));
		}
		return Array.isArray(e) ? o : o[0];
	}
}, vS = class extends fS {
	_default_generation_config = { max_new_tokens: 256 };
	_key = "generated_text";
	async _call(e, t = {}) {
		Array.isArray(e) || (e = [e]), this.model.config.prefix && (e = e.map((e) => this.model.config.prefix + e));
		const n = this.model.config.task_specific_params;
		n && n[this.task] && n[this.task].prefix && (e = e.map((e) => n[this.task].prefix + e));
		const s = this.tokenizer, r = {
			padding: !0,
			truncation: !0
		};
		let a;
		a = "translation" === this.task && "_build_translation_inputs" in s ? s._build_translation_inputs(e, r, t) : s(e, r);
		const o = await this.model.generate({
			...a,
			...this._default_generation_config,
			...t
		});
		return s.batch_decode(o, { skip_special_tokens: !0 }).map((e) => ({ [this._key]: e }));
	}
}, MS = class extends vS {
	_key = "summary_text";
}, kS = class extends vS {
	_key = "translation_text";
};
function ES(e) {
	return Array.isArray(e) && e.every((e) => "role" in e && "content" in e);
}
var AS = class extends fS {
	_default_generation_config = { max_new_tokens: 256 };
	async _call(e, t = {}) {
		const { add_special_tokens: n, return_full_text: s, tools: r, documents: a, chat_template: o, tokenizer_encode_kwargs: i, ...l } = t;
		let c, u = !1, d = !1, _ = n ?? (this.tokenizer.add_bos_token || this.tokenizer.add_eos_token) ?? !1, h = i;
		if ("string" == typeof e) c = e = [e];
		else if (Array.isArray(e) && e.every((e) => "string" == typeof e)) u = !0, c = e;
		else {
			if (ES(e)) e = [e];
			else {
				if (!Array.isArray(e) || !e.every(ES)) throw new Error("Input must be a string, an array of strings, a Chat, or an array of Chats");
				u = !0;
			}
			d = !0;
			const t = {
				tokenize: !1,
				add_generation_prompt: !0,
				...Ts({
					tools: r,
					documents: a,
					chat_template: o
				}, [
					"tools",
					"documents",
					"chat_template"
				]),
				...h
			};
			c = e.map((e) => this.tokenizer.apply_chat_template(e, t)), _ = !1, h = void 0;
		}
		const p = !d && (s ?? !0);
		this.tokenizer.padding_side = "left";
		const f = this.tokenizer(c, {
			add_special_tokens: _,
			padding: !0,
			truncation: !0,
			...h
		}), m = await this.model.generate({
			...f,
			...this._default_generation_config,
			...l
		}), g = this.tokenizer.batch_decode(m, { skip_special_tokens: !0 });
		let w;
		!p && f.input_ids.dims.at(-1) > 0 && (w = this.tokenizer.batch_decode(f.input_ids, { skip_special_tokens: !0 }).map((e) => e.length));
		const y = Array.from({ length: e.length }, (e) => []);
		for (let b = 0; b < g.length; ++b) {
			const t = Math.floor(b / m.dims[0] * e.length);
			w && (g[b] = g[b].slice(w[t])), y[t].push({ generated_text: d ? [...e[t], {
				role: "assistant",
				content: g[b]
			}] : g[b] });
		}
		return u || 1 !== y.length ? y : y[0];
	}
}, CS = class extends fS {
	constructor(e) {
		super(e), this.label2id = Object.fromEntries(Object.entries(this.model.config.label2id).map(([e, t]) => [e.toLowerCase(), t])), this.entailment_id = this.label2id.entailment, void 0 === this.entailment_id && (Ps.warn("Could not find 'entailment' in label2id mapping. Using 2 as entailment_id."), this.entailment_id = 2), this.contradiction_id = this.label2id.contradiction ?? this.label2id.not_entailment, void 0 === this.contradiction_id && (Ps.warn("Could not find 'contradiction' in label2id mapping. Using 0 as contradiction_id."), this.contradiction_id = 0);
	}
	async _call(e, t, { hypothesis_template: n = "This example is {}.", multi_label: s = !1 } = {}) {
		const r = Array.isArray(e);
		r || (e = [e]), Array.isArray(t) || (t = [t]);
		const a = t.map((e) => n.replace("{}", e)), o = s || 1 === t.length, i = [];
		for (const l of e) {
			const e = [];
			for (const t of a) {
				const n = this.tokenizer(l, {
					text_pair: t,
					padding: !0,
					truncation: !0
				}), s = await this.model(n);
				o ? e.push([s.logits.data[this.contradiction_id], s.logits.data[this.entailment_id]]) : e.push(s.logits.data[this.entailment_id]);
			}
			const n = (o ? e.map((e) => Hi(e)[1]) : Hi(e)).map((e, t) => [e, t]).sort((e, t) => t[0] - e[0]);
			i.push({
				sequence: l,
				labels: n.map((e) => t[e[1]]),
				scores: n.map((e) => e[0])
			});
		}
		return r ? i : i[0];
	}
}, TS = class extends fS {
	async _call(e, { top_k: t = 5 } = {}) {
		const n = this.processor.feature_extractor.config.sampling_rate, s = await hS(e, n), r = this.model.config.id2label, a = [];
		for (const o of s) {
			const e = await this.processor(o), n = (await this.model(e)).logits[0], s = await Vl(new $l("float32", Hi(n.data), n.dims), t), i = s[0].tolist(), l = s[1].tolist().map((e, t) => ({
				label: r ? r[e] : `LABEL_${e}`,
				score: i[t]
			}));
			a.push(l);
		}
		return Array.isArray(e) ? a : a[0];
	}
}, SS = class extends fS {
	async _call(e, t, { hypothesis_template: n = "This is a sound of {}." } = {}) {
		const s = !Array.isArray(e);
		s && (e = [e]);
		const r = t.map((e) => n.replace("{}", e)), a = this.tokenizer(r, {
			padding: !0,
			truncation: !0
		}), o = this.processor.feature_extractor.config.sampling_rate, i = await hS(e, o), l = [];
		for (const c of i) {
			const e = await this.processor(c), n = Hi((await this.model({
				...a,
				...e
			})).logits_per_audio.data);
			l.push([...n].map((e, n) => ({
				score: e,
				label: t[n]
			})));
		}
		return s ? l[0] : l;
	}
}, FS = class extends fS {
	_default_generation_config = {};
	async _call(e, t = {}) {
		switch (t = {
			...this._default_generation_config,
			...t
		}, this.model.config.model_type) {
			case "whisper":
			case "lite-whisper": return this._call_whisper(e, t);
			case "wav2vec2":
			case "wav2vec2-bert":
			case "unispeech":
			case "unispeech-sat":
			case "hubert":
			case "parakeet_ctc": return this._call_wav2vec2(e, t);
			case "moonshine": return this._call_moonshine(e, t);
			case "cohere_asr": return this._call_cohere_asr(e, t);
			default: throw new Error(`AutomaticSpeechRecognitionPipeline does not support model type '${this.model.config.model_type}'.`);
		}
	}
	async _call_wav2vec2(e, t) {
		t.language && Ps.warn("`language` parameter is not yet supported for `wav2vec2` models, defaulting to \"English\"."), t.task && Ps.warn("`task` parameter is not yet supported for `wav2vec2` models, defaulting to \"transcribe\".");
		const n = !Array.isArray(e), s = n ? [e] : e, r = this.processor.feature_extractor.config.sampling_rate, a = await hS(s, r), o = [];
		for (const i of a) {
			const e = await this.processor(i), t = (await this.model(e)).logits[0], n = [];
			for (const r of t) n.push(Zi(r.data)[1]);
			const s = this.tokenizer.decode(n, { skip_special_tokens: !0 }).trim();
			o.push({ text: s });
		}
		return n ? o[0] : o;
	}
	async _call_whisper(e, t) {
		const n = t.return_timestamps ?? !1, s = t.chunk_length_s ?? 0, r = t.force_full_sequences ?? !1;
		let a = t.stride_length_s ?? null;
		const o = { ...t };
		"word" === n && (o.return_token_timestamps = !0, o.return_timestamps = !0);
		const i = !Array.isArray(e), l = i ? [e] : e, c = this.processor.feature_extractor.config, u = c.chunk_length / this.model.config.max_source_positions, d = c.hop_length, _ = c.sampling_rate, h = await hS(l, _), p = [];
		for (const f of h) {
			let e = [];
			if (s > 0) {
				if (null === a) a = s / 6;
				else if (s <= a) throw Error("`chunk_length_s` must be larger than `stride_length_s`.");
				const t = _ * s, n = _ * a, r = t - 2 * n;
				let o = 0;
				for (;;) {
					const s = o + t, a = f.subarray(o, s), i = await this.processor(a), l = 0 === o, c = s >= f.length;
					if (e.push({
						stride: [
							a.length,
							l ? 0 : n,
							c ? 0 : n
						],
						input_features: i.input_features,
						is_last: c
					}), c) break;
					o += r;
				}
			} else e = [{
				stride: [
					f.length,
					0,
					0
				],
				input_features: (await this.processor(f)).input_features,
				is_last: !0
			}];
			for (const s of e) {
				o.num_frames = Math.floor(s.stride[0] / d);
				const e = await this.model.generate({
					inputs: s.input_features,
					...o
				});
				if ("word" === n) {
					const t = e.sequences.tolist()[0], n = e.token_timestamps.tolist()[0], r = this.tokenizer.timestamp_begin, a = Math.max(t.findIndex((e) => Number(e) >= r), 0);
					s.tokens = t.slice(a), s.token_timestamps = n.slice(a).map((e) => al(e, 2));
				} else s.tokens = e[0].tolist();
				s.stride = s.stride.map((e) => e / _);
			}
			const [t, i] = this.tokenizer._decode_asr(e, {
				time_precision: u,
				return_timestamps: n,
				force_full_sequences: r
			});
			p.push({
				text: t,
				...i
			});
		}
		return i ? p[0] : p;
	}
	async _call_moonshine(e, t) {
		const n = !Array.isArray(e), s = n ? [e] : e, r = this.processor.feature_extractor.config.sampling_rate, a = await hS(s, r), o = [];
		for (const i of a) {
			const e = await this.processor(i), n = 6 * Math.floor(i.length / r), s = await this.model.generate({
				max_new_tokens: n,
				...t,
				...e
			}), a = this.tokenizer.batch_decode(s, { skip_special_tokens: !0 })[0];
			o.push({ text: a });
		}
		return n ? o[0] : o;
	}
	async _call_cohere_asr(e, t) {
		const n = !Array.isArray(e), s = n ? [e] : e, r = this.processor.feature_extractor, a = r.config.sampling_rate, o = await hS(s, a), i = t.language ?? "en", l = this.processor.get_decoder_prompt_ids(i), c = [];
		for (const u of o) {
			const e = r.split_audio(u), n = [];
			for (const r of e) {
				const e = await this.processor(r), s = await this.model.generate({
					...e,
					decoder_input_ids: l,
					...t
				}), a = this.tokenizer.decode(s[0].tolist(), { skip_special_tokens: !0 }).trim();
				n.push(a);
			}
			const s = this.processor.constructor.join_chunks(n, i);
			c.push({ text: s });
		}
		return n ? c[0] : c;
	}
}, PS = class extends fS {
	DEFAULT_VOCODER_ID = "Xenova/speecht5_hifigan";
	constructor(e) {
		super(e), this.vocoder = e.vocoder ?? null;
	}
	async _prepare_speaker_embeddings(e, t) {
		if (("string" == typeof e || e instanceof URL) && (e = new Float32Array(await (await ws.fetch(e)).arrayBuffer())), e instanceof Float32Array) e = new $l("float32", e, [e.length]);
		else if (!(e instanceof $l)) throw new Error("Speaker embeddings must be a `Tensor`, `Float32Array`, `string`, or `URL`.");
		if (t > 1) {
			if (1 === e.dims[0]) e = e.repeat(t, 1);
			else if (e.dims[0] !== t) throw new Error(`Expected speaker embeddings batch size to be 1 or ${t}, but got ${e.dims[0]}.`);
		}
		return e;
	}
	_postprocess_waveform(e, t, n, s = null) {
		const r = t.data, [a, o] = t.dims, i = s ? s.data : null, l = [];
		for (let c = 0; c < a; ++c) {
			const e = i ? Math.min(Math.ceil(i[c]), o) : o, t = c * o;
			l.push(new Hu(r.slice(t, t + e), n));
		}
		return Array.isArray(e) ? l : l[0];
	}
	async _call(e, t) {
		return this.processor ? this._call_text_to_spectrogram(e, t) : "supertonic" === this.model.config.model_type ? this._call_supertonic(e, t) : this._call_text_to_waveform(e);
	}
	async _call_supertonic(e, { speaker_embeddings: t, num_inference_steps: n, speed: s }) {
		if (!t) throw new Error("Speaker embeddings must be provided for Supertonic models.");
		const { sampling_rate: r, style_dim: a } = this.model.config, o = this.tokenizer(e, {
			padding: !0,
			truncation: !0
		}), i = o.input_ids.dims[0];
		t = (t = await this._prepare_speaker_embeddings(t, i)).view(i, -1, a);
		const { waveform: l, durations: c } = await this.model.generate_speech({
			...o,
			style: t,
			num_inference_steps: n,
			speed: s
		});
		return this._postprocess_waveform(e, l, r, c);
	}
	async _call_text_to_waveform(e) {
		const t = this.tokenizer(e, {
			padding: !0,
			truncation: !0
		}), { waveform: n } = await this.model(t), s = this.model.config.sampling_rate;
		return this._postprocess_waveform(e, n, s);
	}
	async _call_text_to_spectrogram(e, { speaker_embeddings: t }) {
		this.vocoder || (Ps.info("No vocoder specified, using default HifiGan vocoder."), this.vocoder = await zT.from_pretrained(this.DEFAULT_VOCODER_ID, { dtype: "fp32" }));
		const { input_ids: n } = this.tokenizer(e, {
			padding: !0,
			truncation: !0
		}), s = n.dims[0];
		t = (t = await this._prepare_speaker_embeddings(t, s)).view(s, -1);
		const { waveform: r } = await this.model.generate_speech(n, t, { vocoder: this.vocoder }), a = this.processor.feature_extractor.config.sampling_rate;
		return this._postprocess_waveform(e, r, a);
	}
}, IS = class extends fS {
	async _call(e, t = {}) {
		const n = Array.isArray(e), s = await _S(e), { pixel_values: r } = await this.processor(s), a = [];
		for (const o of r) {
			o.dims = [1, ...o.dims];
			const e = await this.model.generate({
				inputs: o,
				...t
			}), n = this.tokenizer.batch_decode(e, { skip_special_tokens: !0 }).map((e) => ({ generated_text: e.trim() }));
			a.push(n);
		}
		return n ? a : a[0];
	}
}, OS = class extends fS {
	async _call(e, { top_k: t = 5 } = {}) {
		const n = await _S(e), { pixel_values: s } = await this.processor(n), r = await this.model({ pixel_values: s }), { id2label: a } = this.model.config, o = [];
		for (const i of r.logits) {
			const e = await Vl(new $l("float32", Hi(i.data), i.dims), t), n = e[0].tolist(), s = e[1].tolist().map((e, t) => ({
				label: a ? a[e] : `LABEL_${e}`,
				score: n[t]
			}));
			o.push(s);
		}
		return Array.isArray(e) ? o : o[0];
	}
}, LS = {
	panoptic: "post_process_panoptic_segmentation",
	instance: "post_process_instance_segmentation",
	semantic: "post_process_semantic_segmentation"
}, zS = class extends fS {
	async _call(e, { threshold: t = .5, mask_threshold: n = .5, overlap_mask_area_threshold: s = .8, label_ids_to_fuse: r = null, target_sizes: a = null, subtask: o = null } = {}) {
		if (Array.isArray(e) && 1 !== e.length) throw Error("Image segmentation pipeline currently only supports a batch size of 1.");
		const i = await _S(e), l = i.map((e) => [e.height, e.width]), c = await this.processor(i), { inputNames: u, outputNames: d } = this.model.sessions.model;
		if (!u.includes("pixel_values")) {
			if (1 !== u.length) throw Error(`Expected a single input name, but got ${u.length} inputs: ${u}.`);
			const e = u[0];
			if (e in c) throw Error(`Input name ${e} already exists in the inputs.`);
			c[e] = c.pixel_values;
		}
		const _ = await this.model(c);
		let h = null;
		if (null !== o) h = LS[o];
		else if (this.processor.image_processor) {
			for (const [m, g] of Object.entries(LS)) if (g in this.processor.image_processor) {
				h = this.processor.image_processor[g].bind(this.processor.image_processor), o = m;
				break;
			}
		}
		const p = this.model.config.id2label, f = [];
		if (o) if ("panoptic" === o || "instance" === o) {
			const e = h(_, t, n, s, r, a ?? l)[0], o = e.segmentation;
			for (const t of e.segments_info) {
				const e = new Uint8ClampedArray(o.data.length);
				for (let s = 0; s < o.data.length; ++s) o.data[s] === t.id && (e[s] = 255);
				const n = new bd(e, o.dims[1], o.dims[0], 1);
				f.push({
					score: t.score,
					label: p[t.label_id],
					mask: n
				});
			}
		} else {
			if ("semantic" !== o) throw Error(`Subtask ${o} not supported.`);
			{
				const { segmentation: e, labels: t } = h(_, a ?? l)[0];
				for (const n of t) {
					const t = new Uint8ClampedArray(e.data.length);
					for (let r = 0; r < e.data.length; ++r) e.data[r] === n && (t[r] = 255);
					const s = new bd(t, e.dims[1], e.dims[0], 1);
					f.push({
						score: null,
						label: p[n],
						mask: s
					});
				}
			}
		}
		else {
			const e = _[d[0]];
			for (let t = 0; t < l.length; ++t) {
				const n = l[t], s = e[t];
				s.data.some((e) => e < -1e-5 || e > 1.00001) && s.sigmoid_();
				const r = await bd.fromTensor(s.mul_(255).to("uint8")).resize(n[1], n[0]);
				f.push({
					label: null,
					score: null,
					mask: r
				});
			}
		}
		return f;
	}
}, NS = class extends zS {
	async _call(e, t = {}) {
		const n = await _S(e), s = await super._call(e, t), r = n.map((e, t) => {
			const n = e.clone();
			return n.putAlpha(s[t].mask), n;
		});
		return Array.isArray(e) ? r : r[0];
	}
}, $S = class extends fS {
	async _call(e, t, { hypothesis_template: n = "This is a photo of {}" } = {}) {
		const s = Array.isArray(e), r = await _S(e), a = t.map((e) => n.replace("{}", e)), o = this.tokenizer(a, {
			padding: "siglip" !== this.model.config.model_type || "max_length",
			truncation: !0
		}), { pixel_values: i } = await this.processor(r), l = await this.model({
			...o,
			pixel_values: i
		}), c = "siglip" === this.model.config.model_type ? (e) => e.sigmoid().data : (e) => Hi(e.data), u = [];
		for (const d of l.logits_per_image) {
			const e = [...c(d)].map((e, n) => ({
				score: e,
				label: t[n]
			}));
			e.sort((e, t) => t.score - e.score), u.push(e);
		}
		return s ? u : u[0];
	}
}, BS = class extends fS {
	async _call(e, { threshold: t = .9, percentage: n = !1 } = {}) {
		const s = Array.isArray(e);
		if (s && 1 !== e.length) throw Error("Object detection pipeline currently only supports a batch size of 1.");
		const r = await _S(e), a = n ? null : r.map((e) => [e.height, e.width]), { pixel_values: o, pixel_mask: i } = await this.processor(r), l = await this.model({
			pixel_values: o,
			pixel_mask: i
		}), c = this.processor.image_processor.post_process_object_detection(l, t, a), { id2label: u } = this.model.config, d = c.map((e) => e.boxes.map((t, s) => ({
			score: e.scores[s],
			label: u[e.classes[s]],
			box: pS(t, !n)
		})));
		return s ? d : d[0];
	}
}, DS = class extends fS {
	async _call(e, t, { threshold: n = .1, top_k: s = null, percentage: r = !1 } = {}) {
		const a = Array.isArray(e), o = await _S(e), i = this.tokenizer(t, {
			padding: !0,
			truncation: !0
		}), l = await this.processor(o), c = [];
		for (let u = 0; u < o.length; ++u) {
			const e = o[u], a = r ? null : [[e.height, e.width]], d = l.pixel_values[u].unsqueeze_(0), _ = await this.model({
				...i,
				pixel_values: d
			});
			let h;
			if ("post_process_grounded_object_detection" in this.processor) {
				const e = this.processor.post_process_grounded_object_detection(_, i.input_ids, {
					box_threshold: n,
					text_threshold: n,
					target_sizes: a
				})[0];
				h = e.boxes.map((t, n) => ({
					score: e.scores[n],
					label: e.labels[n],
					box: pS(t, !r)
				}));
			} else {
				const e = this.processor.image_processor.post_process_object_detection(_, n, a, !0)[0];
				h = e.boxes.map((n, s) => ({
					score: e.scores[s],
					label: t[e.classes[s]],
					box: pS(n, !r)
				}));
			}
			h.sort((e, t) => t.score - e.score), null !== s && (h = h.slice(0, s)), c.push(h);
		}
		return a ? c : c[0];
	}
}, RS = class extends fS {
	_default_generation_config = { max_new_tokens: 256 };
	async _call(e, t, n = {}) {
		if (Array.isArray(e)) {
			if (1 !== e.length) throw Error("Document Question Answering pipeline currently only supports a batch size of 1.");
			e = e[0];
		}
		const s = (await _S(e))[0], { pixel_values: r } = await this.processor(s), a = `<s_docvqa><s_question>${t}</s_question><s_answer>`, o = this.tokenizer(a, {
			add_special_tokens: !1,
			padding: !0,
			truncation: !0
		}).input_ids, i = await this.model.generate({
			inputs: r,
			max_length: this.model.config.decoder.max_position_embeddings,
			decoder_input_ids: o,
			...this._default_generation_config,
			...n
		}), l = this.tokenizer.batch_decode(i)[0].match(/<s_answer>(.*?)<\/s_answer>/);
		let c = null;
		return l && l.length >= 2 && (c = l[1].trim()), [{ answer: c }];
	}
}, GS = class extends fS {
	async _call(e) {
		const t = await _S(e), n = await this.processor(t), s = await this.model(n), r = [];
		for (const a of s.reconstruction) {
			const e = a.squeeze().clamp_(0, 1).mul_(255).round_().to("uint8");
			r.push(bd.fromTensor(e));
		}
		return Array.isArray(e) ? r : r[0];
	}
}, US = class extends fS {
	async _call(e) {
		const t = await _S(e), n = await this.processor(t), { predicted_depth: s } = await this.model(n), r = [];
		for (let a = 0; a < t.length; ++a) {
			const e = s[a], [n, o] = e.dims.slice(-2), [i, l] = t[a].size, c = (await Rl(e.view(1, 1, n, o), {
				size: [l, i],
				mode: "bilinear"
			})).view(l, i), u = c.min().item(), d = c.max().item(), _ = c.sub(u).div_(d - u).mul_(255).to("uint8").unsqueeze(0), h = bd.fromTensor(_);
			r.push({
				predicted_depth: c,
				depth: h
			});
		}
		return Array.isArray(e) ? r : r[0];
	}
}, VS = class extends fS {
	async _call(e, { pooling: t = "none", normalize: n = !1, quantize: s = !1, precision: r = "binary" } = {}) {
		const a = this.tokenizer(e, {
			padding: !0,
			truncation: !0
		}), o = await this.model(a);
		let i = o.last_hidden_state ?? o.logits ?? o.token_embeddings;
		switch (t) {
			case "none": break;
			case "mean":
				i = Wl(i, a.attention_mask);
				break;
			case "first_token":
			case "cls":
				i = i.slice(null, 0);
				break;
			case "last_token":
			case "eos":
				i = i.slice(null, -1);
				break;
			default: throw Error(`Pooling method '${t}' not supported.`);
		}
		return n && (i = i.normalize(2, -1)), s && (i = _c(i, r)), i;
	}
}, qS = class extends fS {
	async _call(e, { pool: t = null } = {}) {
		const n = await _S(e), { pixel_values: s } = await this.processor(n), r = await this.model({ pixel_values: s });
		let a;
		if (t) {
			if (!("pooler_output" in r)) throw Error("No pooled output was returned. Make sure the model has a 'pooler' layer when using the 'pool' option.");
			a = r.pooler_output;
		} else a = r.last_hidden_state ?? r.logits ?? r.image_embeds;
		return a;
	}
}, jS = Object.freeze({
	"text-classification": {
		pipeline: mS,
		model: NT,
		default: { model: "Xenova/distilbert-base-uncased-finetuned-sst-2-english" },
		type: "text"
	},
	"token-classification": {
		pipeline: gS,
		model: $T,
		default: { model: "Xenova/bert-base-multilingual-cased-ner-hrl" },
		type: "text"
	},
	"question-answering": {
		pipeline: bS,
		model: qT,
		default: { model: "Xenova/distilbert-base-cased-distilled-squad" },
		type: "text"
	},
	"fill-mask": {
		pipeline: xS,
		model: VT,
		default: {
			model: "onnx-community/ettin-encoder-32m-ONNX",
			dtype: "fp32"
		},
		type: "text"
	},
	summarization: {
		pipeline: MS,
		model: BT,
		default: { model: "Xenova/distilbart-cnn-6-6" },
		type: "text"
	},
	translation: {
		pipeline: kS,
		model: BT,
		default: { model: "Xenova/t5-small" },
		type: "text"
	},
	"text2text-generation": {
		pipeline: vS,
		model: BT,
		default: { model: "Xenova/flan-t5-small" },
		type: "text"
	},
	"text-generation": {
		pipeline: AS,
		model: UT,
		default: {
			model: "onnx-community/Qwen3-0.6B-ONNX",
			dtype: "q4"
		},
		type: "text"
	},
	"zero-shot-classification": {
		pipeline: CS,
		model: NT,
		default: { model: "Xenova/distilbert-base-uncased-mnli" },
		type: "text"
	},
	"audio-classification": {
		pipeline: TS,
		model: eS,
		default: { model: "Xenova/wav2vec2-base-superb-ks" },
		type: "audio"
	},
	"zero-shot-audio-classification": {
		pipeline: SS,
		model: zT,
		default: { model: "Xenova/clap-htsat-unfused" },
		type: "multimodal"
	},
	"automatic-speech-recognition": {
		pipeline: FS,
		model: [DT, ZT],
		default: { model: "Xenova/whisper-tiny.en" },
		type: "multimodal"
	},
	"text-to-audio": {
		pipeline: PS,
		model: [GT, RT],
		default: {
			model: "onnx-community/Supertonic-TTS-ONNX",
			dtype: "fp32"
		},
		type: "text"
	},
	"image-to-text": {
		pipeline: IS,
		model: jT,
		default: { model: "Xenova/vit-gpt2-image-captioning" },
		type: "multimodal"
	},
	"image-classification": {
		pipeline: OS,
		model: WT,
		default: { model: "Xenova/vit-base-patch16-224" },
		type: "multimodal"
	},
	"image-segmentation": {
		pipeline: zS,
		model: [
			HT,
			QT,
			XT
		],
		default: { model: "Xenova/detr-resnet-50-panoptic" },
		type: "multimodal"
	},
	"background-removal": {
		pipeline: NS,
		model: [
			HT,
			QT,
			XT
		],
		default: { model: "Xenova/modnet" },
		type: "image"
	},
	"zero-shot-image-classification": {
		pipeline: $S,
		model: zT,
		default: { model: "Xenova/clip-vit-base-patch32" },
		type: "multimodal"
	},
	"object-detection": {
		pipeline: BS,
		model: JT,
		default: { model: "Xenova/detr-resnet-50" },
		type: "multimodal"
	},
	"zero-shot-object-detection": {
		pipeline: DS,
		model: YT,
		default: { model: "Xenova/owlvit-base-patch32" },
		type: "multimodal"
	},
	"document-question-answering": {
		pipeline: RS,
		model: sS,
		default: { model: "Xenova/donut-base-finetuned-docvqa" },
		type: "multimodal"
	},
	"image-to-image": {
		pipeline: GS,
		model: aS,
		default: { model: "Xenova/swin2SR-classical-sr-x2-64" },
		type: "image"
	},
	"depth-estimation": {
		pipeline: US,
		model: oS,
		default: { model: "onnx-community/depth-anything-v2-small" },
		type: "image"
	},
	"feature-extraction": {
		pipeline: VS,
		model: zT,
		default: {
			model: "onnx-community/all-MiniLM-L6-v2-ONNX",
			dtype: "fp32"
		},
		type: "text"
	},
	"image-feature-extraction": {
		pipeline: qS,
		model: [cS, zT],
		default: {
			model: "onnx-community/dinov3-vits16-pretrain-lvd1689m-ONNX",
			dtype: "fp32"
		},
		type: "image"
	}
}), WS = Object.freeze({
	"sentiment-analysis": "text-classification",
	ner: "token-classification",
	asr: "automatic-speech-recognition",
	"text-to-speech": "text-to-audio",
	embeddings: "feature-extraction"
});
async function HS(e) {
	if (!e) throw new Error("modelId is required");
	return (await $i(e, vu, {})).exists ? [vu] : [];
}
async function QS(e, { config: t = null, dtype: n = null, device: s = null, model_file_name: r = null, include_tokenizer: a = !0, include_processor: o = !0 } = {}) {
	const i = await lf(e, {
		config: t,
		dtype: n,
		device: s,
		model_file_name: r
	});
	if (a) {
		const t = await hc(e);
		i.push(...t);
	}
	if (o) {
		const t = await HS(e);
		i.push(...t);
	}
	return i;
}
async function XS(e, t, n = {}) {
	e = WS[e] ?? e;
	const s = jS[e];
	if (!s) throw new Error(`Unsupported pipeline task: ${e}. Must be one of [${Object.keys(jS).join(", ")}]`);
	const { type: r } = s, a = "audio" !== r && "image" !== r, o = "text" !== r, i = await QS(t, {
		...n,
		include_tokenizer: a,
		include_processor: o
	});
	if ("text-generation" === e) {
		const e = (l = af(await of(t, n)), sf[l]?.text_only_sessions ?? null);
		if (e) {
			const t = Object.values(e).map((e) => `onnx/${e}`);
			return i.filter((e) => !e.startsWith("onnx/") || t.some((t) => e.startsWith(t)));
		}
	}
	var l;
	return i;
}
async function JS(e, t = null, { progress_callback: n = null, config: s = null, cache_dir: r = null, local_files_only: a = !1, revision: o = "main", device: i = null, dtype: l = null, subfolder: c = "onnx", use_external_data_format: u = null, model_file_name: d = null, session_options: _ = {} } = {}) {
	e = WS[e] ?? e;
	const h = jS[e.split("_", 1)[0]];
	if (!h) throw Error(`Unsupported pipeline: ${e}. Must be one of [${Object.keys(jS)}]`);
	t || (t = h.default.model, Ps.info(`No model specified. Using default model: "${t}".`), !l && h.default.dtype && (l = h.default.dtype));
	const p = await XS(e, t, {
		device: i,
		dtype: l
	});
	let f = {};
	if (n) try {
		(await Promise.all(p.map(async (e) => $i(t, e)))).forEach((e, t) => {
			e.exists && (f[p[t]] = {
				loaded: 0,
				total: e.size ?? 0
			});
		});
	} catch (E) {
		Ps.warn(`Unable to fetch model file metadata for total progress tracking: ${E}`);
	}
	const m = {
		progress_callback: n ? new vs(n, f) : void 0,
		config: s,
		cache_dir: r,
		local_files_only: a,
		revision: o,
		device: i,
		dtype: l,
		subfolder: c,
		use_external_data_format: u,
		model_file_name: d,
		session_options: _
	}, g = p.includes("tokenizer.json"), w = p.includes("preprocessor_config.json"), y = h.model;
	let b;
	if (Array.isArray(y)) {
		const n = s ?? await Jh.from_pretrained(t, m), { model_type: r } = n, a = y.find((e) => e.supports(r));
		if (!a) throw Error(`Unsupported model type "${r}" for task "${e}". None of the candidate model classes support this type.`);
		b = a.from_pretrained(t, {
			...m,
			config: n
		});
	} else b = y.from_pretrained(t, m);
	const [x, v, M] = await Promise.all([
		g ? yu.from_pretrained(t, m) : null,
		w ? Wh.from_pretrained(t, m) : null,
		b
	]), k = {
		task: e,
		model: M
	};
	return x && (k.tokenizer = x), v && (k.processor = v), xs(n, {
		status: "ready",
		task: e,
		model: t
	}), new h.pipeline(k);
}
var YS = class {
	put(e) {
		throw Error("Not implemented");
	}
	end() {
		throw Error("Not implemented");
	}
}, KS = cs.IS_PROCESS_AVAILABLE ? (e) => process.stdout.write(e) : (e) => console.log(e), ZS = class extends YS {
	constructor(e, { skip_prompt: t = !1, callback_function: n = null, token_callback_function: s = null, skip_special_tokens: r = !0, decode_kwargs: a = {}, ...o } = {}) {
		super(), this.tokenizer = e, this.skip_prompt = t, this.callback_function = n ?? KS, this.token_callback_function = s, this.decode_kwargs = {
			skip_special_tokens: r,
			...a,
			...o
		}, this.token_cache = [], this.print_len = 0, this.next_tokens_are_prompt = !0, this.special_ids = new Set(this.tokenizer.all_special_ids.map(BigInt));
	}
	put(e) {
		if (e.length > 1) throw Error("TextStreamer only supports batch size of 1");
		const t = this.next_tokens_are_prompt;
		if (t && (this.next_tokens_are_prompt = !1, this.skip_prompt)) return;
		const n = e[0];
		if (this.token_callback_function?.(n), 1 === n.length && this.special_ids.has(n[0])) {
			if (this.decode_kwargs.skip_special_tokens) return;
			if (this.token_cache.length > 0) {
				const e = this.tokenizer.decode(this.token_cache, this.decode_kwargs).slice(this.print_len);
				this.on_finalized_text(e, !1), this.token_cache = [], this.print_len = 0;
			}
			const e = this.tokenizer.decode(n, this.decode_kwargs);
			this.on_finalized_text(e, !1);
			return;
		}
		this.token_cache = Es(this.token_cache, n);
		const s = this.tokenizer.decode(this.token_cache, this.decode_kwargs);
		let r;
		var a;
		t || s.endsWith("\n") ? (r = s.slice(this.print_len), this.token_cache = [], this.print_len = 0) : s.length > 0 && ((a = s.charCodeAt(s.length - 1)) >= 19968 && a <= 40959 || a >= 13312 && a <= 19903 || a >= 131072 && a <= 173791 || a >= 173824 && a <= 177983 || a >= 177984 && a <= 178207 || a >= 178208 && a <= 183983 || a >= 63744 && a <= 64255 || a >= 194560 && a <= 195103) ? (r = s.slice(this.print_len), this.print_len += r.length) : (r = s.slice(this.print_len, s.lastIndexOf(" ") + 1), this.print_len += r.length), this.on_finalized_text(r, !1);
	}
	end() {
		let e;
		this.token_cache.length > 0 ? (e = this.tokenizer.decode(this.token_cache, this.decode_kwargs).slice(this.print_len), this.token_cache = [], this.print_len = 0) : e = "", this.next_tokens_are_prompt = !0, this.on_finalized_text(e, !0);
	}
	on_finalized_text(e, t) {
		e.length > 0 && this.callback_function?.(e), t && this.callback_function === KS && cs.IS_PROCESS_AVAILABLE && this.callback_function?.("\n");
	}
}, eF = class extends ZS {
	constructor(e, { skip_prompt: t = !1, callback_function: n = null, token_callback_function: s = null, on_chunk_start: r = null, on_chunk_end: a = null, on_finalize: o = null, time_precision: i = .02, skip_special_tokens: l = !0, decode_kwargs: c = {} } = {}) {
		super(e, {
			skip_prompt: t,
			skip_special_tokens: l,
			callback_function: n,
			token_callback_function: s,
			decode_kwargs: c
		}), this.timestamp_begin = e.timestamp_begin, this.on_chunk_start = r, this.on_chunk_end = a, this.on_finalize = o, this.time_precision = i, this.waiting_for_timestamp = !1;
	}
	put(e) {
		if (e.length > 1) throw Error("WhisperTextStreamer only supports batch size of 1");
		const t = e[0];
		if (1 === t.length) {
			const e = Number(t[0]) - this.timestamp_begin;
			if (e >= 0) {
				const n = e * this.time_precision;
				this.waiting_for_timestamp ? this.on_chunk_end?.(n) : this.on_chunk_start?.(n), this.waiting_for_timestamp = !this.waiting_for_timestamp, this.token_callback_function?.(t);
				return;
			}
		}
		return super.put(e);
	}
	end() {
		super.end(), this.on_finalize?.();
	}
}, tF = class {
	constructor(e, t) {
		this.image = e, this.timestamp = t;
	}
}, nF = class {
	constructor(e, t) {
		e.length > 0 && e[0] instanceof bd && (e = e.map((n, s) => new tF(n, (s + 1) / (e.length + 1) * t))), this.frames = e, this.duration = t;
	}
	get width() {
		return this.frames[0].image.width;
	}
	get height() {
		return this.frames[0].image.height;
	}
	get fps() {
		return this.frames.length / this.duration;
	}
};
async function sF(e, { num_frames: t = null, fps: n = null } = {}) {
	if (!cs.IS_BROWSER_ENV) throw new Error("`load_video` is currently only supported in browser environments.");
	if (null == t && null == n) throw new Error("Either num_frames or fps must be provided.");
	const s = [], r = document.createElement("video");
	if (r.crossOrigin = "anonymous", r.muted = !0, "string" == typeof e) r.src = e;
	else if (e instanceof Blob) r.src = URL.createObjectURL(e);
	else {
		if (!(e instanceof HTMLVideoElement)) throw new Error("Invalid URL or video element provided.");
		r.src = e.src;
	}
	if (await new Promise((e) => r.onloadedmetadata = e), r.seekable.start(0) === r.seekable.end(0)) {
		const e = await (await ws.fetch(r.src)).blob();
		r.src = URL.createObjectURL(e), await new Promise((e) => r.onloadedmetadata = e);
	}
	const a = r.duration;
	let o, i;
	null != t ? (o = t, i = 1 === t ? 0 : a / (t - 1)) : (i = 1 / n, o = Math.floor(a / i));
	let l = [];
	for (let d = 0; d < o; ++d) l.push(1 === t ? a / 2 : d * i);
	const c = document.createElement("canvas");
	c.width = r.videoWidth, c.height = r.videoHeight;
	const u = c.getContext("2d", { willReadFrequently: !0 });
	for (const d of l) {
		r.currentTime = d, await new Promise((e) => {
			r.onseeked = e;
		}), u.drawImage(r, 0, 0, c.width, c.height);
		const e = new tF(new bd(u.getImageData(0, 0, c.width, c.height).data, c.width, c.height, 4), d);
		s.push(e);
	}
	return r.remove(), new nF(s, a);
}
async function rF(e, t, n = {}) {
	const s = await Li(n?.cache_dir);
	if (!s) return {
		allCached: !1,
		files: t.map((e) => ({
			file: e,
			cached: !1
		}))
	};
	const r = await Promise.all(t.map(async (t) => {
		const { localPath: r, proposedCacheKey: a } = Ri(e, t, n, s);
		return {
			file: t,
			cached: !!await Gi(s, r, a)
		};
	}));
	return {
		allCached: r.every((e) => e.cached),
		files: r
	};
}
async function aF(e, t, n = {}) {
	const s = await Li(n?.cache_dir);
	if (!s) return !1;
	const { localPath: r, proposedCacheKey: a } = Ri(e, t, n, s);
	return !!await Gi(s, r, a);
}
async function oF(e, t, n = {}) {
	const s = await Li(n?.cache_dir);
	if (!s) return {
		filesDeleted: 0,
		filesCached: 0,
		files: t.map((e) => ({
			file: e,
			deleted: !1,
			wasCached: !1
		}))
	};
	if (!s.delete) throw new Error("Cache does not support delete operation");
	const r = await Promise.all(t.map(async (t) => {
		const { localPath: r, proposedCacheKey: a } = Ri(e, t, n, s), o = !!await Gi(s, r, a);
		let i = !1;
		if (o) {
			const e = await s.delete(a), t = !e && a !== r && await s.delete(r);
			i = e || t;
		}
		return {
			file: t,
			deleted: i,
			wasCached: o
		};
	}));
	return {
		filesDeleted: r.filter((e) => e.deleted).length,
		filesCached: r.filter((e) => e.wasCached).length,
		files: r
	};
}
var iF = Object.keys(Ll), lF = class {
	static async get_files(e, t = {}) {
		return QS(e, t);
	}
	static async get_pipeline_files(e, t, n = {}) {
		return XS(e, t, n);
	}
	static async get_model_files(e, t = {}) {
		return lf(e, t);
	}
	static async get_tokenizer_files(e) {
		return hc(e);
	}
	static async get_processor_files(e) {
		return HS(e);
	}
	static async get_available_dtypes(e, t = {}) {
		return async function(e, { config: t = null, model_file_name: n = null, revision: s = "main", cache_dir: r = null, local_files_only: a = !1 } = {}) {
			t = await of(e, {
				config: t,
				cache_dir: r,
				local_files_only: a,
				revision: s
			});
			const { sessions: o } = rf(af(t), t, { model_file_name: n }), i = Object.values(o), l = {
				revision: s,
				cache_dir: r,
				local_files_only: a
			};
			return (await Promise.all(iF.map(async (t) => {
				const n = Ll[t] ?? "";
				return {
					dtype: t,
					available: (await Promise.all(i.map(async (t) => (await $i(e, `onnx/${t}${n}.onnx`, l)).exists))).every(Boolean)
				};
			}))).filter((e) => e.available).map((e) => e.dtype);
		}(e, t);
	}
	static async is_cached(e, t = {}) {
		return async function(e, t = {}) {
			if (!e) throw new Error("modelId is required");
			return !!await aF(e, "config.json", t) && (await rF(e, await QS(e, t), t)).allCached;
		}(e, t);
	}
	static async is_cached_files(e, t = {}) {
		return async function(e, t = {}) {
			if (!e) throw new Error("modelId is required");
			return await rF(e, await QS(e, t), t);
		}(e, t);
	}
	static async is_pipeline_cached(e, t, n = {}) {
		return async function(e, t, n = {}) {
			if (!e) throw new Error("task is required");
			if (!t) throw new Error("modelId is required");
			return !!await aF(t, "config.json", n) && (await rF(t, await XS(e, t, n), n)).allCached;
		}(e, t, n);
	}
	static async is_pipeline_cached_files(e, t, n = {}) {
		return async function(e, t, n = {}) {
			if (!e) throw new Error("task is required");
			if (!t) throw new Error("modelId is required");
			return await rF(t, await XS(e, t, n), n);
		}(e, t, n);
	}
	static async get_file_metadata(e, t, n = {}) {
		return $i(e, t, n);
	}
	static async clear_cache(e, t = {}) {
		return async function(e, t = {}) {
			if (!e) throw new Error("modelId is required");
			return await oF(e, await QS(e, t), t);
		}(e, t);
	}
	static async clear_pipeline_cache(e, t, n = {}) {
		return async function(e, t, n = {}) {
			if (!e) throw new Error("task is required");
			if (!t) throw new Error("modelId is required");
			return await oF(t, await XS(e, t, n), n);
		}(e, t, n);
	}
};
export { Qu as ASTFeatureExtractor, Yf as ASTForAudioClassification, Jf as ASTModel, Xf as ASTPreTrainedModel, jf as AfmoeForCausalLM, qf as AfmoeModel, Vf as AfmoePreTrainedModel, Df as AlbertForMaskedLM, Bf as AlbertForQuestionAnswering, $f as AlbertForSequenceClassification, Nf as AlbertModel, zf as AlbertPreTrainedModel, Mc as AlbertTokenizer, Uf as ApertusForCausalLM, Gf as ApertusModel, Rf as ApertusPreTrainedModel, Qf as ArceeForCausalLM, Hf as ArceeModel, Wf as ArceePreTrainedModel, TS as AudioClassificationPipeline, Jh as AutoConfig, hd as AutoFeatureExtractor, oh as AutoImageProcessor, zT as AutoModel, eS as AutoModelForAudioClassification, nS as AutoModelForAudioFrameClassification, dS as AutoModelForAudioTextToText, ZT as AutoModelForCTC, UT as AutoModelForCausalLM, oS as AutoModelForDepthEstimation, sS as AutoModelForDocumentQuestionAnswering, WT as AutoModelForImageClassification, cS as AutoModelForImageFeatureExtraction, rS as AutoModelForImageMatting, HT as AutoModelForImageSegmentation, uS as AutoModelForImageTextToText, aS as AutoModelForImageToImage, KT as AutoModelForMaskGeneration, VT as AutoModelForMaskedLM, iS as AutoModelForNormalEstimation, JT as AutoModelForObjectDetection, lS as AutoModelForPoseEstimation, qT as AutoModelForQuestionAnswering, QT as AutoModelForSemanticSegmentation, BT as AutoModelForSeq2SeqLM, NT as AutoModelForSequenceClassification, DT as AutoModelForSpeechSeq2Seq, RT as AutoModelForTextToSpectrogram, GT as AutoModelForTextToWaveform, $T as AutoModelForTokenClassification, XT as AutoModelForUniversalSegmentation, jT as AutoModelForVision2Seq, tS as AutoModelForXVector, YT as AutoModelForZeroShotObjectDetection, Wh as AutoProcessor, yu as AutoTokenizer, FS as AutomaticSpeechRecognitionPipeline, NS as BackgroundRemovalPipeline, em as BartForConditionalGeneration, tm as BartForSequenceClassification, Zf as BartModel, Kf as BartPretrainedModel, kc as BartTokenizer, sp as BaseModelOutput, YS as BaseStreamer, Vd as BeitFeatureExtractor, rm as BeitForImageClassification, sm as BeitModel, nm as BeitPreTrainedModel, im as BertForMaskedLM, um as BertForQuestionAnswering, lm as BertForSequenceClassification, cm as BertForTokenClassification, om as BertModel, am as BertPreTrainedModel, Ec as BertTokenizer, qd as BitImageProcessor, hm as BlenderbotForConditionalGeneration, _m as BlenderbotModel, dm as BlenderbotPreTrainedModel, mm as BlenderbotSmallForConditionalGeneration, fm as BlenderbotSmallModel, pm as BlenderbotSmallPreTrainedModel, Ac as BlenderbotSmallTokenizer, Cc as BlenderbotTokenizer, ym as BloomForCausalLM, wm as BloomModel, gm as BloomPreTrainedModel, Tc as BloomTokenizer, Pm as CHMv2ForDepthEstimation, Wd as CHMv2ImageProcessor, Fm as CHMv2PreTrainedModel, Qd as CLIPFeatureExtractor, Hd as CLIPImageProcessor, $m as CLIPModel, Nm as CLIPPreTrainedModel, qm as CLIPSegForImageSegmentation, Vm as CLIPSegModel, Um as CLIPSegPreTrainedModel, Bm as CLIPTextModel, Dm as CLIPTextModelWithProjection, Fc as CLIPTokenizer, Rm as CLIPVisionModel, Gm as CLIPVisionModelWithProjection, vm as CamembertForMaskedLM, Em as CamembertForQuestionAnswering, Mm as CamembertForSequenceClassification, km as CamembertForTokenClassification, xm as CamembertModel, bm as CamembertPreTrainedModel, Sc as CamembertTokenizer, lp as CausalLMOutput, cp as CausalLMOutputWithPast, Ju as ChatterboxFeatureExtractor, Cm as ChatterboxModel, Am as ChatterboxPreTrainedModel, pd as ChatterboxProcessor, jd as ChineseCLIPFeatureExtractor, Sm as ChineseCLIPModel, Tm as ChineseCLIPPreTrainedModel, zm as ClapAudioModelWithProjection, Yu as ClapFeatureExtractor, Om as ClapModel, Im as ClapPreTrainedModel, Lm as ClapTextModelWithProjection, Ep as ClassifierFreeGuidanceLogitsProcessor, Hm as CodeGenForCausalLM, Wm as CodeGenModel, jm as CodeGenPreTrainedModel, Ic as CodeGenTokenizer, Pc as CodeLlamaTokenizer, Zm as Cohere2ForCausalLM, Km as Cohere2Model, Ym as Cohere2PreTrainedModel, Zu as CohereAsrFeatureExtractor, ng as CohereAsrForConditionalGeneration, tg as CohereAsrModel, eg as CohereAsrPreTrainedModel, md as CohereAsrProcessor, Lc as CohereAsrTokenizer, Jm as CohereForCausalLM, Xm as CohereModel, Qm as CoherePreTrainedModel, Oc as CohereTokenizer, ag as ConvBertForMaskedLM, lg as ConvBertForQuestionAnswering, og as ConvBertForSequenceClassification, ig as ConvBertForTokenClassification, rg as ConvBertModel, sg as ConvBertPreTrainedModel, zc as ConvBertTokenizer, Jd as ConvNextFeatureExtractor, dg as ConvNextForImageClassification, Xd as ConvNextImageProcessor, ug as ConvNextModel, cg as ConvNextPreTrainedModel, pg as ConvNextV2ForImageClassification, hg as ConvNextV2Model, _g as ConvNextV2PreTrainedModel, xg as DFineForObjectDetection, bg as DFineModel, yg as DFinePreTrainedModel, pw as DINOv3ConvNextModel, hw as DINOv3ConvNextPreTrainedModel, t_ as DINOv3ViTImageProcessor, mw as DINOv3ViTModel, fw as DINOv3ViTPreTrainedModel, a_ as DPTFeatureExtractor, Cw as DPTForDepthEstimation, r_ as DPTImageProcessor, Aw as DPTModel, Ew as DPTPreTrainedModel, Cg as DacDecoderModel, Mg as DacDecoderOutput, Ag as DacEncoderModel, vg as DacEncoderOutput, ed as DacFeatureExtractor, Eg as DacModel, kg as DacPreTrainedModel, Fg as DebertaForMaskedLM, Og as DebertaForQuestionAnswering, Pg as DebertaForSequenceClassification, Ig as DebertaForTokenClassification, Sg as DebertaModel, Tg as DebertaPreTrainedModel, $c as DebertaTokenizer, Ug as DebertaV2ForMaskedLM, jg as DebertaV2ForQuestionAnswering, Vg as DebertaV2ForSequenceClassification, qg as DebertaV2ForTokenClassification, Gg as DebertaV2Model, Rg as DebertaV2PreTrainedModel, Nc as DebertaV2Tokenizer, Hg as DecisionTransformerModel, Wg as DecisionTransformerPreTrainedModel, Ng as DeepseekV3ForCausalLM, zg as DeepseekV3Model, Lg as DeepseekV3PreTrainedModel, Dg as DeepseekV4ForCausalLM, Bg as DeepseekV4Model, $g as DeepseekV4PreTrainedModel, Kd as DeiTFeatureExtractor, Jg as DeiTForImageClassification, Yd as DeiTImageProcessor, Xg as DeiTModel, Qg as DeiTPreTrainedModel, Kg as DepthAnythingForDepthEstimation, Yg as DepthAnythingPreTrainedModel, US as DepthEstimationPipeline, ew as DepthProForDepthEstimation, Zg as DepthProPreTrainedModel, e_ as DetrFeatureExtractor, sw as DetrForObjectDetection, rw as DetrForSegmentation, Zd as DetrImageProcessor, nw as DetrModel, aw as DetrObjectDetectionOutput, tw as DetrPreTrainedModel, ow as DetrSegmentationOutput, cw as Dinov2ForImageClassification, lw as Dinov2Model, iw as Dinov2PreTrainedModel, _w as Dinov2WithRegistersForImageClassification, dw as Dinov2WithRegistersModel, uw as Dinov2WithRegistersPreTrainedModel, vw as DistilBertForMaskedLM, xw as DistilBertForQuestionAnswering, yw as DistilBertForSequenceClassification, bw as DistilBertForTokenClassification, ww as DistilBertModel, gw as DistilBertPreTrainedModel, Bc as DistilBertTokenizer, RS as DocumentQuestionAnsweringPipeline, s_ as DonutFeatureExtractor, n_ as DonutImageProcessor, kw as DonutSwinModel, Mw as DonutSwinPreTrainedModel, Dp as DynamicCache, bE as EdgeTamModel, Fw as EfficientNetForImageClassification, o_ as EfficientNetImageProcessor, Sw as EfficientNetModel, Tw as EfficientNetPreTrainedModel, Ow as ElectraForMaskedLM, Nw as ElectraForQuestionAnswering, Lw as ElectraForSequenceClassification, zw as ElectraForTokenClassification, Iw as ElectraModel, Pw as ElectraPreTrainedModel, Dc as ElectraTokenizer, Bw as EmbeddingGemma2Model, $w as EmbeddingGemma2PreTrainedModel, Sd as EmbeddingGemma2Processor, Ad as EmbeddingGemma2VideoProcessor, Xu as EncodecFeatureExtractor, Op as EosTokenCriteria, Gw as Ernie4_5ForCausalLM, Rw as Ernie4_5Model, Dw as Ernie4_5PretrainedModel, qw as EsmForMaskedLM, jw as EsmForSequenceClassification, Ww as EsmForTokenClassification, Vw as EsmModel, Uw as EsmPreTrainedModel, Rc as EsmTokenizer, Xw as EuroBertForMaskedLM, Jw as EuroBertForSequenceClassification, Yw as EuroBertForTokenClassification, Qw as EuroBertModel, Hw as EuroBertPreTrainedModel, ey as ExaoneForCausalLM, Zw as ExaoneModel, Kw as ExaonePreTrainedModel, sy as FalconForCausalLM, oy as FalconH1ForCausalLM, ay as FalconH1Model, ry as FalconH1PreTrainedModel, ny as FalconModel, ty as FalconPreTrainedModel, Gc as FalconTokenizer, cy as FastViTForImageClassification, ly as FastViTModel, iy as FastViTPreTrainedModel, VS as FeatureExtractionPipeline, Cu as FeatureExtractor, xS as FillMaskPipeline, dy as Florence2ForConditionalGeneration, uy as Florence2PreTrainedModel, ih as Florence2Processor, fp as ForcedBOSTokenLogitsProcessor, mp as ForcedEOSTokenLogitsProcessor, u_ as GLPNFeatureExtractor, jy as GLPNForDepthEstimation, qy as GLPNModel, Vy as GLPNPreTrainedModel, ob as GPT2LMHeadModel, ab as GPT2Model, rb as GPT2PreTrainedModel, qc as GPT2Tokenizer, Qy as GPTBigCodeForCausalLM, Hy as GPTBigCodeModel, Wy as GPTBigCodePreTrainedModel, cb as GPTJForCausalLM, lb as GPTJModel, ib as GPTJPreTrainedModel, Yy as GPTNeoForCausalLM, Jy as GPTNeoModel, Xy as GPTNeoPreTrainedModel, eb as GPTNeoXForCausalLM, Zy as GPTNeoXModel, Ky as GPTNeoXPreTrainedModel, Vc as GPTNeoXTokenizer, gy as Gemma2ForCausalLM, my as Gemma2Model, fy as Gemma2PreTrainedModel, Ey as Gemma3ForCausalLM, ky as Gemma3ForConditionalGeneration, i_ as Gemma3ImageProcessor, My as Gemma3Model, vy as Gemma3PreTrainedModel, lh as Gemma3Processor, td as Gemma3nAudioFeatureExtractor, Ty as Gemma3nForCausalLM, Cy as Gemma3nForConditionalGeneration, Ay as Gemma3nPreTrainedModel, ch as Gemma3nProcessor, nd as Gemma4AudioFeatureExtractor, Fy as Gemma4ForCausalLM, Sy as Gemma4ForConditionalGeneration, kd as Gemma4ImageProcessor, Ed as Gemma4Processor, py as GemmaForCausalLM, hy as GemmaModel, _y as GemmaPreTrainedModel, Uc as GemmaTokenizer, Sp as GenerationConfig, c_ as Glm46VImageProcessor, dh as Glm46VProcessor, Oy as GlmForCausalLM, Iy as GlmModel, Ny as GlmMoeDsaForCausalLM, zy as GlmMoeDsaModel, Ly as GlmMoeDsaPreTrainedModel, Uy as GlmOcrForConditionalGeneration, Py as GlmPreTrainedModel, sb as GptOssForCausalLM, nb as GptOssModel, tb as GptOssPreTrainedModel, _b as GraniteForCausalLM, db as GraniteModel, fb as GraniteMoeHybridForCausalLM, pb as GraniteMoeHybridModel, hb as GraniteMoeHybridPreTrainedModel, ub as GranitePreTrainedModel, sd as GraniteSpeechFeatureExtractor, wb as GraniteSpeechForConditionalGeneration, _h as GraniteSpeechProcessor, bb as GroundingDinoForObjectDetection, d_ as GroundingDinoImageProcessor, yb as GroundingDinoPreTrainedModel, ph as GroundingDinoProcessor, vb as GroupViTModel, xb as GroupViTPreTrainedModel, Eb as HeliumForCausalLM, kb as HeliumModel, Mb as HeliumPreTrainedModel, jc as HerbertTokenizer, Tb as HieraForImageClassification, Cb as HieraModel, Ab as HieraPreTrainedModel, Pb as HrmTextForCausalLM, Fb as HrmTextModel, Sb as HrmTextPreTrainedModel, Db as HubertForCTC, Rb as HubertForSequenceClassification, Bb as HubertModel, $b as HubertPreTrainedModel, Vb as HunYuanDenseV1ForCausalLM, Ub as HunYuanDenseV1Model, Gb as HunYuanDenseV1PreTrainedModel, Hb as IJepaForImageClassification, Wb as IJepaModel, jb as IJepaPreTrainedModel, qb as Idefics3ForConditionalGeneration, __ as Idefics3ImageProcessor, __ as SmolVLMImageProcessor, mh as Idefics3Processor, mh as SmolVLMProcessor, OS as ImageClassificationPipeline, qS as ImageFeatureExtractionPipeline, Gd as ImageFeatureExtractor, Gd as ImageProcessor, dp as ImageMattingOutput, zS as ImageSegmentationPipeline, GS as ImageToImagePipeline, IS as ImageToTextPipeline, Lp as InterruptableStoppingCriteria, Jb as JAISLMHeadModel, Xb as JAISModel, Qb as JAISPreTrainedModel, p_ as JinaCLIPImageProcessor, Kb as JinaCLIPModel, Yb as JinaCLIPPreTrainedModel, wh as JinaCLIPProcessor, Zb as JinaCLIPTextModel, ex as JinaCLIPVisionModel, sx as Lfm2ForCausalLM, nx as Lfm2Model, ix as Lfm2MoeForCausalLM, ox as Lfm2MoeModel, ax as Lfm2MoePreTrainedModel, tx as Lfm2PreTrainedModel, lx as Lfm2VlForConditionalGeneration, w_ as Lfm2VlImageProcessor, yh as Lfm2VlProcessor, dx as Lfm3ForCausalLM, ux as Lfm3Model, cx as Lfm3PreTrainedModel, _x as Lfm3VlForConditionalGeneration, y_ as Lfm3VlImageProcessor, bh as Lfm3VlProcessor, rx as LightOnOcrForConditionalGeneration, kC as LiteWhisperForConditionalGeneration, gx as Llama4ForCausalLM, mx as Llama4PreTrainedModel, fx as LlamaForCausalLM, px as LlamaModel, hx as LlamaPreTrainedModel, Wc as LlamaTokenizer, yy as LlavaForConditionalGeneration, yy as LlavaOnevisionForConditionalGeneration, b_ as LlavaOnevisionImageProcessor, wy as LlavaPreTrainedModel, xh as LlavaProcessor, xy as LlavaQwen2ForCausalLM, ms as LogLevel, _p as LogitsProcessor, pp as LogitsProcessorList, hp as LogitsWarper, bx as LongT5ForConditionalGeneration, yx as LongT5Model, wx as LongT5PreTrainedModel, Mx as M2M100ForConditionalGeneration, vx as M2M100Model, xx as M2M100PreTrainedModel, Hc as M2M100Tokenizer, Jc as MBart50Tokenizer, Lx as MBartForCausalLM, Ix as MBartForConditionalGeneration, Ox as MBartForSequenceClassification, Px as MBartModel, Fx as MBartPreTrainedModel, Xc as MBartTokenizer, Jv as MPNetForMaskedLM, Zv as MPNetForQuestionAnswering, Yv as MPNetForSequenceClassification, Kv as MPNetForTokenClassification, Xv as MPNetModel, Qv as MPNetPreTrainedModel, Zc as MPNetTokenizer, aM as MT5ForConditionalGeneration, rM as MT5Model, sM as MT5PreTrainedModel, Ax as MarianMTModel, Ex as MarianModel, kx as MarianPreTrainedModel, Qc as MarianTokenizer, M_ as Mask2FormerImageProcessor, v_ as MaskFormerFeatureExtractor, Sx as MaskFormerForInstanceSegmentation, x_ as MaskFormerImageProcessor, Tx as MaskFormerModel, Cx as MaskFormerPreTrainedModel, op as MaskedLMOutput, Ip as MaxLengthCriteria, Nx as Metric3DForDepthEstimation, zx as Metric3DPreTrainedModel, Bx as Metric3Dv2ForDepthEstimation, $x as Metric3Dv2PreTrainedModel, Gx as MgpstrForSceneTextRecognition, Dx as MgpstrModelOutput, Rx as MgpstrPreTrainedModel, Mh as MgpstrProcessor, Yc as MgpstrTokenizer, Hx as MimiDecoderModel, Vx as MimiDecoderOutput, Wx as MimiEncoderModel, Ux as MimiEncoderOutput, jx as MimiModel, qx as MimiPreTrainedModel, vp as MinLengthLogitsProcessor, Mp as MinNewTokensLengthLogitsProcessor, Zx as Ministral3ForCausalLM, Kx as Ministral3Model, Yx as Ministral3PreTrainedModel, Jx as MinistralForCausalLM, Xx as MinistralModel, Qx as MinistralPreTrainedModel, sv as Mistral3ForConditionalGeneration, ov as Mistral4ForCausalLM, av as Mistral4Model, rv as Mistral4PreTrainedModel, nv as MistralForCausalLM, tv as MistralModel, ev as MistralPreTrainedModel, cv as MobileBertForMaskedLM, dv as MobileBertForQuestionAnswering, uv as MobileBertForSequenceClassification, lv as MobileBertModel, iv as MobileBertPreTrainedModel, Kc as MobileBertTokenizer, pv as MobileLLMForCausalLM, hv as MobileLLMModel, _v as MobileLLMPreTrainedModel, E_ as MobileNetV1FeatureExtractor, gv as MobileNetV1ForImageClassification, wv as MobileNetV1ForSemanticSegmentation, k_ as MobileNetV1ImageProcessor, mv as MobileNetV1Model, fv as MobileNetV1PreTrainedModel, C_ as MobileNetV2FeatureExtractor, xv as MobileNetV2ForImageClassification, vv as MobileNetV2ForSemanticSegmentation, A_ as MobileNetV2ImageProcessor, bv as MobileNetV2Model, yv as MobileNetV2PreTrainedModel, S_ as MobileNetV3FeatureExtractor, Ev as MobileNetV3ForImageClassification, Av as MobileNetV3ForSemanticSegmentation, T_ as MobileNetV3ImageProcessor, kv as MobileNetV3Model, Mv as MobileNetV3PreTrainedModel, P_ as MobileNetV4FeatureExtractor, Sv as MobileNetV4ForImageClassification, Fv as MobileNetV4ForSemanticSegmentation, F_ as MobileNetV4ImageProcessor, Tv as MobileNetV4Model, Cv as MobileNetV4PreTrainedModel, O_ as MobileViTFeatureExtractor, Ov as MobileViTForImageClassification, I_ as MobileViTImageProcessor, Iv as MobileViTModel, Pv as MobileViTPreTrainedModel, Nv as MobileViTV2ForImageClassification, zv as MobileViTV2Model, Lv as MobileViTV2PreTrainedModel, Ai as ModelFileNotFoundError, np as ModelOutput, lF as ModelRegistry, qv as ModernBertDecoderForCausalLM, Vv as ModernBertDecoderModel, Uv as ModernBertDecoderPreTrainedModel, Dv as ModernBertForMaskedLM, Rv as ModernBertForSequenceClassification, Gv as ModernBertForTokenClassification, Bv as ModernBertModel, $v as ModernBertPreTrainedModel, by as Moondream1ForConditionalGeneration, rd as MoonshineFeatureExtractor, Hv as MoonshineForConditionalGeneration, Wv as MoonshineModel, jv as MoonshinePreTrainedModel, kh as MoonshineProcessor, nM as MptForCausalLM, tM as MptModel, eM as MptPreTrainedModel, iM as MultiModalityCausalLM, oM as MultiModalityPreTrainedModel, uM as MusicgenForCausalLM, dM as MusicgenForConditionalGeneration, cM as MusicgenModel, lM as MusicgenPreTrainedModel, pM as NanoChatForCausalLM, hM as NanoChatModel, _M as NanoChatPreTrainedModel, gM as NemotronHForCausalLM, mM as NemotronHModel, fM as NemotronHPreTrainedModel, bM as NeoBertForMaskedLM, MM as NeoBertForQuestionAnswering, xM as NeoBertForSequenceClassification, vM as NeoBertForTokenClassification, yM as NeoBertModel, wM as NeoBertPreTrainedModel, eu as NllbTokenizer, kp as NoBadWordsLogitsProcessor, bp as NoRepeatNGramLogitsProcessor, EM as NomicBertModel, kM as NomicBertPreTrainedModel, L_ as NougatImageProcessor, tu as NougatTokenizer, WM as OPTForCausalLM, jM as OPTModel, qM as OPTPreTrainedModel, BS as ObjectDetectionPipeline, PM as Olmo2ForCausalLM, FM as Olmo2Model, SM as Olmo2PreTrainedModel, LM as Olmo3ForCausalLM, OM as Olmo3Model, IM as Olmo3PreTrainedModel, TM as OlmoForCausalLM, $M as OlmoHybridForCausalLM, NM as OlmoHybridModel, zM as OlmoHybridPreTrainedModel, CM as OlmoModel, AM as OlmoPreTrainedModel, RM as OpenAIPrivacyFilterForTokenClassification, DM as OpenAIPrivacyFilterModel, BM as OpenAIPrivacyFilterPreTrainedModel, VM as OpenELMForCausalLM, UM as OpenELMModel, GM as OpenELMPreTrainedModel, N_ as OwlViTFeatureExtractor, KM as OwlViTForObjectDetection, z_ as OwlViTImageProcessor, YM as OwlViTModel, JM as OwlViTPreTrainedModel, Eh as OwlViTProcessor, XM as Owlv2ForObjectDetection, $_ as Owlv2ImageProcessor, QM as Owlv2Model, HM as Owlv2PreTrainedModel, ZM as PaliGemmaForConditionalGeneration, Ch as PaliGemmaProcessor, Ku as ParakeetFeatureExtractor, tk as ParakeetForCTC, ek as ParakeetPreTrainedModel, rk as PatchTSMixerForPrediction, sk as PatchTSMixerModel, nk as PatchTSMixerPreTrainedModel, ik as PatchTSTForPrediction, ok as PatchTSTModel, ak as PatchTSTPreTrainedModel, hk as Phi3ForCausalLM, _k as Phi3Model, dk as Phi3PreTrainedModel, fk as Phi3VForCausalLM, V_ as Phi3VImageProcessor, pk as Phi3VPreTrainedModel, Fh as Phi3VProcessor, uk as PhiForCausalLM, ck as PhiModel, lk as PhiPreTrainedModel, q_ as PixtralImageProcessor, Ph as PixtralProcessor, gf as PreTrainedModel, bc as PreTrainedTokenizer, bc as TokenizersBackend, Xh as PretrainedConfig, Eu as Processor, wk as PvtForImageClassification, j_ as PvtImageProcessor, gk as PvtModel, mk as PvtPreTrainedModel, ad as PyAnnoteFeatureExtractor, xk as PyAnnoteForAudioFrameClassification, bk as PyAnnoteModel, yk as PyAnnotePreTrainedModel, Ih as PyAnnoteProcessor, ip as QuestionAnsweringModelOutput, bS as QuestionAnsweringPipeline, kk as Qwen2ForCausalLM, Mk as Qwen2Model, Ck as Qwen2MoeForCausalLM, Ak as Qwen2MoeModel, Ek as Qwen2MoePreTrainedModel, vk as Qwen2PreTrainedModel, nu as Qwen2Tokenizer, Dy as Qwen2VLForCausalLM, By as Qwen2VLForConditionalGeneration, l_ as Qwen2VLImageProcessor, $y as Qwen2VLPreTrainedModel, uh as Qwen2VLProcessor, Gy as Qwen2_5_VLForCausalLM, Ry as Qwen2_5_VLForConditionalGeneration, Oh as Qwen2_5_VLProcessor, Fk as Qwen3ForCausalLM, Sk as Qwen3Model, Ok as Qwen3MoeForCausalLM, Ik as Qwen3MoeModel, Pk as Qwen3MoePreTrainedModel, Nk as Qwen3NextForCausalLM, zk as Qwen3NextModel, Lk as Qwen3NextPreTrainedModel, Tk as Qwen3PreTrainedModel, Bk as Qwen3VLForCausalLM, $k as Qwen3VLForConditionalGeneration, Rk as Qwen3VLMoeForCausalLM, Dk as Qwen3VLMoeForConditionalGeneration, Lh as Qwen3VLProcessor, Uk as Qwen3_5ForCausalLM, Gk as Qwen3_5ForConditionalGeneration, qk as Qwen3_5MoeForCausalLM, Vk as Qwen3_5MoeForConditionalGeneration, Jk as RFDetrForObjectDetection, Xk as RFDetrModel, Yk as RFDetrObjectDetectionOutput, Qk as RFDetrPreTrainedModel, gg as RTDetrForObjectDetection, W_ as RTDetrImageProcessor, mg as RTDetrModel, wg as RTDetrObjectDetectionOutput, fg as RTDetrPreTrainedModel, _E as RTDetrV2ForObjectDetection, dE as RTDetrV2Model, hE as RTDetrV2ObjectDetectionOutput, uE as RTDetrV2PreTrainedModel, Hu as RawAudio, bd as RawImage, nF as RawVideo, tF as RawVideoFrame, xp as RepetitionPenaltyLogitsProcessor, Hk as ResNetForImageClassification, Wk as ResNetModel, jk as ResNetPreTrainedModel, oE as RoFormerForMaskedLM, cE as RoFormerForQuestionAnswering, iE as RoFormerForSequenceClassification, lE as RoFormerForTokenClassification, aE as RoFormerModel, rE as RoFormerPreTrainedModel, ru as RoFormerTokenizer, eE as RobertaForMaskedLM, sE as RobertaForQuestionAnswering, tE as RobertaForSequenceClassification, nE as RobertaForTokenClassification, Zk as RobertaModel, Kk as RobertaPreTrainedModel, su as RobertaTokenizer, H_ as Sam2ImageProcessor, H_ as Sam3ImageProcessor, H_ as SamImageProcessor, gE as Sam2ImageSegmentationOutput, yE as Sam2Model, wE as Sam2PreTrainedModel, Nh as Sam2Processor, $h as Sam2VideoProcessor, xE as Sam3TrackerModel, pE as SamImageSegmentationOutput, mE as SamModel, fE as SamPreTrainedModel, zh as SamProcessor, X_ as SapiensFeatureExtractor, kE as SapiensForDepthEstimation, EE as SapiensForNormalEstimation, ME as SapiensForSemanticSegmentation, Q_ as SapiensImageProcessor, vE as SapiensPreTrainedModel, od as SeamlessM4TFeatureExtractor, Y_ as SegformerFeatureExtractor, TE as SegformerForImageClassification, SE as SegformerForSemanticSegmentation, J_ as SegformerImageProcessor, CE as SegformerModel, AE as SegformerPreTrainedModel, up as Seq2SeqLMOutput, rp as SequenceClassifierOutput, K_ as SiglipImageProcessor, PE as SiglipModel, FE as SiglipPreTrainedModel, IE as SiglipTextModel, au as SiglipTokenizer, OE as SiglipVisionModel, NE as SmolLM3ForCausalLM, zE as SmolLM3Model, LE as SmolLM3PreTrainedModel, $E as SmolVLMForConditionalGeneration, GE as SnacDecoderModel, RE as SnacEncoderModel, id as SnacFeatureExtractor, DE as SnacModel, BE as SnacPreTrainedModel, qE as SolarOpenForCausalLM, VE as SolarOpenModel, UE as SolarOpenPreTrainedModel, ld as SpeechT5FeatureExtractor, HE as SpeechT5ForSpeechToText, QE as SpeechT5ForTextToSpeech, XE as SpeechT5HifiGan, WE as SpeechT5Model, jE as SpeechT5PreTrainedModel, Bh as SpeechT5Processor, ou as SpeechT5Tokenizer, KE as SqueezeBertForMaskedLM, eA as SqueezeBertForQuestionAnswering, ZE as SqueezeBertForSequenceClassification, YE as SqueezeBertModel, JE as SqueezeBertPreTrainedModel, iu as SqueezeBertTokenizer, sA as StableLmForCausalLM, nA as StableLmModel, tA as StableLmPreTrainedModel, oA as Starcoder2ForCausalLM, aA as Starcoder2Model, rA as Starcoder2PreTrainedModel, Fp as StoppingCriteria, Pp as StoppingCriteriaList, lA as StyleTextToSpeech2Model, iA as StyleTextToSpeech2PreTrainedModel, MS as SummarizationPipeline, uA as SupertonicForConditionalGeneration, cA as SupertonicPreTrainedModel, wp as SuppressTokensAtBeginLogitsProcessor, gp as SuppressTokensLogitsProcessor, gA as Swin2SRForImageSuperResolution, Z_ as Swin2SRImageProcessor, mA as Swin2SRModel, fA as Swin2SRPreTrainedModel, hA as SwinForImageClassification, pA as SwinForSemanticSegmentation, _A as SwinModel, dA as SwinPreTrainedModel, bA as T5ForConditionalGeneration, yA as T5Model, wA as T5PreTrainedModel, lu as T5Tokenizer, MA as TableTransformerForObjectDetection, vA as TableTransformerModel, kA as TableTransformerObjectDetectionOutput, xA as TableTransformerPreTrainedModel, Ap as TemperatureLogitsWarper, $l as Tensor, vS as Text2TextGenerationPipeline, mS as TextClassificationPipeline, AS as TextGenerationPipeline, ZS as TextStreamer, PS as TextToAudioPipeline, gS as TokenClassificationPipeline, ap as TokenClassifierOutput, Tp as TopKLogitsWarper, Cp as TopPLogitsWarper, AA as TrOCRForCausalLM, EA as TrOCRPreTrainedModel, kS as TranslationPipeline, gb as UltravoxModel, mb as UltravoxPreTrainedModel, Dh as UltravoxProcessor, SA as UniSpeechForCTC, FA as UniSpeechForSequenceClassification, TA as UniSpeechModel, CA as UniSpeechPreTrainedModel, zA as UniSpeechSatForAudioFrameClassification, OA as UniSpeechSatForCTC, LA as UniSpeechSatForSequenceClassification, IA as UniSpeechSatModel, PA as UniSpeechSatPreTrainedModel, gh as VLChatProcessor, h_ as VLMImageProcessor, BA as VaultGemmaForCausalLM, $A as VaultGemmaModel, NA as VaultGemmaPreTrainedModel, th as ViTFeatureExtractor, UA as ViTForImageClassification, eh as ViTImageProcessor, qA as ViTMAEModel, VA as ViTMAEPreTrainedModel, HA as ViTMSNForImageClassification, WA as ViTMSNModel, jA as ViTMSNPreTrainedModel, GA as ViTModel, RA as ViTPreTrainedModel, DA as VisionEncoderDecoderModel, XA as VitMatteForImageMatting, nh as VitMatteImageProcessor, QA as VitMattePreTrainedModel, YA as VitPoseForPoseEstimation, sh as VitPoseImageProcessor, JA as VitPosePreTrainedModel, eC as VitsModel, KA as VitsModelOutput, ZA as VitsPreTrainedModel, uu as VitsTokenizer, tC as VoxtralForConditionalGeneration, Gh as VoxtralProcessor, dd as VoxtralRealtimeFeatureExtractor, oC as VoxtralRealtimeForConditionalGeneration, aC as VoxtralRealtimePreTrainedModel, Uh as VoxtralRealtimeProcessor, cC as Wav2Vec2BertForCTC, uC as Wav2Vec2BertForSequenceClassification, lC as Wav2Vec2BertModel, iC as Wav2Vec2BertPreTrainedModel, du as Wav2Vec2CTCTokenizer, cd as Wav2Vec2FeatureExtractor, Nb as Wav2Vec2ForAudioFrameClassification, Lb as Wav2Vec2ForCTC, zb as Wav2Vec2ForSequenceClassification, Ob as Wav2Vec2Model, Ib as Wav2Vec2PreTrainedModel, Vh as Wav2Vec2Processor, qh as Wav2Vec2ProcessorWithLM, gC as WavLMForAudioFrameClassification, pC as WavLMForCTC, fC as WavLMForSequenceClassification, mC as WavLMForXVector, hC as WavLMModel, _C as WavLMPreTrainedModel, ud as WeSpeakerFeatureExtractor, yC as WeSpeakerResNetModel, wC as WeSpeakerResNetPreTrainedModel, _d as WhisperFeatureExtractor, MC as WhisperForConditionalGeneration, vC as WhisperModel, xC as WhisperPreTrainedModel, jh as WhisperProcessor, eF as WhisperTextStreamer, yp as WhisperTimeStampLogitsProcessor, mu as WhisperTokenizer, FC as XLMForQuestionAnswering, TC as XLMForSequenceClassification, SC as XLMForTokenClassification, AC as XLMModel, EC as XLMPreTrainedModel, OC as XLMRobertaForMaskedLM, NC as XLMRobertaForQuestionAnswering, LC as XLMRobertaForSequenceClassification, zC as XLMRobertaForTokenClassification, IC as XLMRobertaModel, PC as XLMRobertaPreTrainedModel, gu as XLMRobertaTokenizer, wu as XLMTokenizer, CC as XLMWithLMHeadModel, dC as XVectorOutput, ah as YolosFeatureExtractor, DC as YolosForObjectDetection, rh as YolosImageProcessor, BC as YolosModel, RC as YolosObjectDetectionOutput, $C as YolosPreTrainedModel, VC as YoutuForCausalLM, UC as YoutuModel, GC as YoutuPreTrainedModel, WC as ZayaForCausalLM, jC as ZayaModel, qC as ZayaPreTrainedModel, SS as ZeroShotAudioClassificationPipeline, CS as ZeroShotClassificationPipeline, $S as ZeroShotImageClassificationPipeline, DS as ZeroShotObjectDetectionPipeline, Yl as cat, Ji as cos_sim, Xi as dot, ws as env, rc as full, ac as full_like, Dl as interpolate, Rl as interpolate_4d, Hl as layer_norm, Pu as load_audio, xd as load_image, sF as load_video, Qi as log_softmax, Gl as matmul, tc as mean, Wl as mean_pooling, oc as ones, ic as ones_like, Bl as permute, JS as pipeline, _c as quantize_embeddings, uc as rand, dc as randn, wi as random, Iu as read_audio, Ul as rfft, jl as slice, Hi as softmax, Kl as stack, ec as std_mean, Vl as topk, lc as zeros, cc as zeros_like };
