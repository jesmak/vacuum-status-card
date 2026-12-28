/*! vacuum-status-card 1.0.1 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i7 = decorators.length - 1, decorator; i7 >= 0; i7--)
    if (decorator = decorators[i7])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// node_modules/@lit/reactive-element/css-tag.js
var t = globalThis;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var o = /* @__PURE__ */ new WeakMap();
var n = class {
  constructor(t6, e7, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t6, this.t = e7;
  }
  get styleSheet() {
    let t6 = this.o;
    const s5 = this.t;
    if (e && void 0 === t6) {
      const e7 = void 0 !== s5 && 1 === s5.length;
      e7 && (t6 = o.get(s5)), void 0 === t6 && ((this.o = t6 = new CSSStyleSheet()).replaceSync(this.cssText), e7 && o.set(s5, t6));
    }
    return t6;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t6) => new n("string" == typeof t6 ? t6 : t6 + "", void 0, s);
var i = (t6, ...e7) => {
  const o6 = 1 === t6.length ? t6[0] : e7.reduce((e8, s5, o7) => e8 + ((t7) => {
    if (true === t7._$cssResult$) return t7.cssText;
    if ("number" == typeof t7) return t7;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t7 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s5) + t6[o7 + 1], t6[0]);
  return new n(o6, t6, s);
};
var S = (s5, o6) => {
  if (e) s5.adoptedStyleSheets = o6.map((t6) => t6 instanceof CSSStyleSheet ? t6 : t6.styleSheet);
  else for (const e7 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e7.cssText, s5.appendChild(o7);
  }
};
var c = e ? (t6) => t6 : (t6) => t6 instanceof CSSStyleSheet ? ((t7) => {
  let e7 = "";
  for (const s5 of t7.cssRules) e7 += s5.cssText;
  return r(e7);
})(t6) : t6;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t6, s5) => t6;
var u = { toAttribute(t6, s5) {
  switch (s5) {
    case Boolean:
      t6 = t6 ? l : null;
      break;
    case Object:
    case Array:
      t6 = null == t6 ? t6 : JSON.stringify(t6);
  }
  return t6;
}, fromAttribute(t6, s5) {
  let i7 = t6;
  switch (s5) {
    case Boolean:
      i7 = null !== t6;
      break;
    case Number:
      i7 = null === t6 ? null : Number(t6);
      break;
    case Object:
    case Array:
      try {
        i7 = JSON.parse(t6);
      } catch (t7) {
        i7 = null;
      }
  }
  return i7;
} };
var f = (t6, s5) => !i2(t6, s5);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t6) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t6);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t6, s5 = b) {
    if (s5.state && (s5.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t6) && ((s5 = Object.create(s5)).wrapped = true), this.elementProperties.set(t6, s5), !s5.noAccessor) {
      const i7 = /* @__PURE__ */ Symbol(), h4 = this.getPropertyDescriptor(t6, i7, s5);
      void 0 !== h4 && e2(this.prototype, t6, h4);
    }
  }
  static getPropertyDescriptor(t6, s5, i7) {
    const { get: e7, set: r6 } = h(this.prototype, t6) ?? { get() {
      return this[s5];
    }, set(t7) {
      this[s5] = t7;
    } };
    return { get: e7, set(s6) {
      const h4 = e7?.call(this);
      r6?.call(this, s6), this.requestUpdate(t6, h4, i7);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t6) {
    return this.elementProperties.get(t6) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t6 = n2(this);
    t6.finalize(), void 0 !== t6.l && (this.l = [...t6.l]), this.elementProperties = new Map(t6.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t7 = this.properties, s5 = [...r2(t7), ...o2(t7)];
      for (const i7 of s5) this.createProperty(i7, t7[i7]);
    }
    const t6 = this[Symbol.metadata];
    if (null !== t6) {
      const s5 = litPropertyMetadata.get(t6);
      if (void 0 !== s5) for (const [t7, i7] of s5) this.elementProperties.set(t7, i7);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t7, s5] of this.elementProperties) {
      const i7 = this._$Eu(t7, s5);
      void 0 !== i7 && this._$Eh.set(i7, t7);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s5) {
    const i7 = [];
    if (Array.isArray(s5)) {
      const e7 = new Set(s5.flat(1 / 0).reverse());
      for (const s6 of e7) i7.unshift(c(s6));
    } else void 0 !== s5 && i7.push(c(s5));
    return i7;
  }
  static _$Eu(t6, s5) {
    const i7 = s5.attribute;
    return false === i7 ? void 0 : "string" == typeof i7 ? i7 : "string" == typeof t6 ? t6.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t6) => this.enableUpdating = t6), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t6) => t6(this));
  }
  addController(t6) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t6), void 0 !== this.renderRoot && this.isConnected && t6.hostConnected?.();
  }
  removeController(t6) {
    this._$EO?.delete(t6);
  }
  _$E_() {
    const t6 = /* @__PURE__ */ new Map(), s5 = this.constructor.elementProperties;
    for (const i7 of s5.keys()) this.hasOwnProperty(i7) && (t6.set(i7, this[i7]), delete this[i7]);
    t6.size > 0 && (this._$Ep = t6);
  }
  createRenderRoot() {
    const t6 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t6, this.constructor.elementStyles), t6;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t6) => t6.hostConnected?.());
  }
  enableUpdating(t6) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t6) => t6.hostDisconnected?.());
  }
  attributeChangedCallback(t6, s5, i7) {
    this._$AK(t6, i7);
  }
  _$ET(t6, s5) {
    const i7 = this.constructor.elementProperties.get(t6), e7 = this.constructor._$Eu(t6, i7);
    if (void 0 !== e7 && true === i7.reflect) {
      const h4 = (void 0 !== i7.converter?.toAttribute ? i7.converter : u).toAttribute(s5, i7.type);
      this._$Em = t6, null == h4 ? this.removeAttribute(e7) : this.setAttribute(e7, h4), this._$Em = null;
    }
  }
  _$AK(t6, s5) {
    const i7 = this.constructor, e7 = i7._$Eh.get(t6);
    if (void 0 !== e7 && this._$Em !== e7) {
      const t7 = i7.getPropertyOptions(e7), h4 = "function" == typeof t7.converter ? { fromAttribute: t7.converter } : void 0 !== t7.converter?.fromAttribute ? t7.converter : u;
      this._$Em = e7;
      const r6 = h4.fromAttribute(s5, t7.type);
      this[e7] = r6 ?? this._$Ej?.get(e7) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t6, s5, i7, e7 = false, h4) {
    if (void 0 !== t6) {
      const r6 = this.constructor;
      if (false === e7 && (h4 = this[t6]), i7 ?? (i7 = r6.getPropertyOptions(t6)), !((i7.hasChanged ?? f)(h4, s5) || i7.useDefault && i7.reflect && h4 === this._$Ej?.get(t6) && !this.hasAttribute(r6._$Eu(t6, i7)))) return;
      this.C(t6, s5, i7);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t6, s5, { useDefault: i7, reflect: e7, wrapped: h4 }, r6) {
    i7 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t6) && (this._$Ej.set(t6, r6 ?? s5 ?? this[t6]), true !== h4 || void 0 !== r6) || (this._$AL.has(t6) || (this.hasUpdated || i7 || (s5 = void 0), this._$AL.set(t6, s5)), true === e7 && this._$Em !== t6 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t6));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t7) {
      Promise.reject(t7);
    }
    const t6 = this.scheduleUpdate();
    return null != t6 && await t6, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t8, s6] of this._$Ep) this[t8] = s6;
        this._$Ep = void 0;
      }
      const t7 = this.constructor.elementProperties;
      if (t7.size > 0) for (const [s6, i7] of t7) {
        const { wrapped: t8 } = i7, e7 = this[s6];
        true !== t8 || this._$AL.has(s6) || void 0 === e7 || this.C(s6, void 0, i7, e7);
      }
    }
    let t6 = false;
    const s5 = this._$AL;
    try {
      t6 = this.shouldUpdate(s5), t6 ? (this.willUpdate(s5), this._$EO?.forEach((t7) => t7.hostUpdate?.()), this.update(s5)) : this._$EM();
    } catch (s6) {
      throw t6 = false, this._$EM(), s6;
    }
    t6 && this._$AE(s5);
  }
  willUpdate(t6) {
  }
  _$AE(t6) {
    this._$EO?.forEach((t7) => t7.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t6)), this.updated(t6);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t6) {
    return true;
  }
  update(t6) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t7) => this._$ET(t7, this[t7]))), this._$EM();
  }
  updated(t6) {
  }
  firstUpdated(t6) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t6) => t6;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t6) => t6 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t6) => null === t6 || "object" != typeof t6 && "function" != typeof t6;
var u2 = Array.isArray;
var d2 = (t6) => u2(t6) || "function" == typeof t6?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t6) => (i7, ...s5) => ({ _$litType$: t6, strings: i7, values: s5 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t6, i7) {
  if (!u2(t6) || !t6.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i7) : i7;
}
var N = (t6, i7) => {
  const s5 = t6.length - 1, e7 = [];
  let n5, l3 = 2 === i7 ? "<svg>" : 3 === i7 ? "<math>" : "", c5 = v;
  for (let i8 = 0; i8 < s5; i8++) {
    const s6 = t6[i8];
    let a3, u5, d3 = -1, f3 = 0;
    for (; f3 < s6.length && (c5.lastIndex = f3, u5 = c5.exec(s6), null !== u5); ) f3 = c5.lastIndex, c5 === v ? "!--" === u5[1] ? c5 = _ : void 0 !== u5[1] ? c5 = m : void 0 !== u5[2] ? (y2.test(u5[2]) && (n5 = RegExp("</" + u5[2], "g")), c5 = p2) : void 0 !== u5[3] && (c5 = p2) : c5 === p2 ? ">" === u5[0] ? (c5 = n5 ?? v, d3 = -1) : void 0 === u5[1] ? d3 = -2 : (d3 = c5.lastIndex - u5[2].length, a3 = u5[1], c5 = void 0 === u5[3] ? p2 : '"' === u5[3] ? $ : g) : c5 === $ || c5 === g ? c5 = p2 : c5 === _ || c5 === m ? c5 = v : (c5 = p2, n5 = void 0);
    const x2 = c5 === p2 && t6[i8 + 1].startsWith("/>") ? " " : "";
    l3 += c5 === v ? s6 + r3 : d3 >= 0 ? (e7.push(a3), s6.slice(0, d3) + h2 + s6.slice(d3) + o3 + x2) : s6 + o3 + (-2 === d3 ? i8 : x2);
  }
  return [V(t6, l3 + (t6[s5] || "<?>") + (2 === i7 ? "</svg>" : 3 === i7 ? "</math>" : "")), e7];
};
var S2 = class _S {
  constructor({ strings: t6, _$litType$: i7 }, e7) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u5 = t6.length - 1, d3 = this.parts, [f3, v3] = N(t6, i7);
    if (this.el = _S.createElement(f3, e7), P.currentNode = this.el.content, 2 === i7 || 3 === i7) {
      const t7 = this.el.content.firstChild;
      t7.replaceWith(...t7.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u5; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t7 of r6.getAttributeNames()) if (t7.endsWith(h2)) {
          const i8 = v3[a3++], s5 = r6.getAttribute(t7).split(o3), e8 = /([.?@])?(.*)/.exec(i8);
          d3.push({ type: 1, index: l3, name: e8[2], strings: s5, ctor: "." === e8[1] ? I : "?" === e8[1] ? L : "@" === e8[1] ? z : H }), r6.removeAttribute(t7);
        } else t7.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t7));
        if (y2.test(r6.tagName)) {
          const t7 = r6.textContent.split(o3), i8 = t7.length - 1;
          if (i8 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s5 = 0; s5 < i8; s5++) r6.append(t7[s5], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t7[i8], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t7 = -1;
        for (; -1 !== (t7 = r6.data.indexOf(o3, t7 + 1)); ) d3.push({ type: 7, index: l3 }), t7 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t6, i7) {
    const s5 = l2.createElement("template");
    return s5.innerHTML = t6, s5;
  }
};
function M(t6, i7, s5 = t6, e7) {
  if (i7 === E) return i7;
  let h4 = void 0 !== e7 ? s5._$Co?.[e7] : s5._$Cl;
  const o6 = a2(i7) ? void 0 : i7._$litDirective$;
  return h4?.constructor !== o6 && (h4?._$AO?.(false), void 0 === o6 ? h4 = void 0 : (h4 = new o6(t6), h4._$AT(t6, s5, e7)), void 0 !== e7 ? (s5._$Co ?? (s5._$Co = []))[e7] = h4 : s5._$Cl = h4), void 0 !== h4 && (i7 = M(t6, h4._$AS(t6, i7.values), h4, e7)), i7;
}
var R = class {
  constructor(t6, i7) {
    this._$AV = [], this._$AN = void 0, this._$AD = t6, this._$AM = i7;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t6) {
    const { el: { content: i7 }, parts: s5 } = this._$AD, e7 = (t6?.creationScope ?? l2).importNode(i7, true);
    P.currentNode = e7;
    let h4 = P.nextNode(), o6 = 0, n5 = 0, r6 = s5[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i8;
        2 === r6.type ? i8 = new k(h4, h4.nextSibling, this, t6) : 1 === r6.type ? i8 = new r6.ctor(h4, r6.name, r6.strings, this, t6) : 6 === r6.type && (i8 = new Z(h4, this, t6)), this._$AV.push(i8), r6 = s5[++n5];
      }
      o6 !== r6?.index && (h4 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e7;
  }
  p(t6) {
    let i7 = 0;
    for (const s5 of this._$AV) void 0 !== s5 && (void 0 !== s5.strings ? (s5._$AI(t6, s5, i7), i7 += s5.strings.length - 2) : s5._$AI(t6[i7])), i7++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t6, i7, s5, e7) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t6, this._$AB = i7, this._$AM = s5, this.options = e7, this._$Cv = e7?.isConnected ?? true;
  }
  get parentNode() {
    let t6 = this._$AA.parentNode;
    const i7 = this._$AM;
    return void 0 !== i7 && 11 === t6?.nodeType && (t6 = i7.parentNode), t6;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t6, i7 = this) {
    t6 = M(this, t6, i7), a2(t6) ? t6 === A || null == t6 || "" === t6 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t6 !== this._$AH && t6 !== E && this._(t6) : void 0 !== t6._$litType$ ? this.$(t6) : void 0 !== t6.nodeType ? this.T(t6) : d2(t6) ? this.k(t6) : this._(t6);
  }
  O(t6) {
    return this._$AA.parentNode.insertBefore(t6, this._$AB);
  }
  T(t6) {
    this._$AH !== t6 && (this._$AR(), this._$AH = this.O(t6));
  }
  _(t6) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t6 : this.T(l2.createTextNode(t6)), this._$AH = t6;
  }
  $(t6) {
    const { values: i7, _$litType$: s5 } = t6, e7 = "number" == typeof s5 ? this._$AC(t6) : (void 0 === s5.el && (s5.el = S2.createElement(V(s5.h, s5.h[0]), this.options)), s5);
    if (this._$AH?._$AD === e7) this._$AH.p(i7);
    else {
      const t7 = new R(e7, this), s6 = t7.u(this.options);
      t7.p(i7), this.T(s6), this._$AH = t7;
    }
  }
  _$AC(t6) {
    let i7 = C.get(t6.strings);
    return void 0 === i7 && C.set(t6.strings, i7 = new S2(t6)), i7;
  }
  k(t6) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i7 = this._$AH;
    let s5, e7 = 0;
    for (const h4 of t6) e7 === i7.length ? i7.push(s5 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s5 = i7[e7], s5._$AI(h4), e7++;
    e7 < i7.length && (this._$AR(s5 && s5._$AB.nextSibling, e7), i7.length = e7);
  }
  _$AR(t6 = this._$AA.nextSibling, s5) {
    for (this._$AP?.(false, true, s5); t6 !== this._$AB; ) {
      const s6 = i3(t6).nextSibling;
      i3(t6).remove(), t6 = s6;
    }
  }
  setConnected(t6) {
    void 0 === this._$AM && (this._$Cv = t6, this._$AP?.(t6));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t6, i7, s5, e7, h4) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t6, this.name = i7, this._$AM = e7, this.options = h4, s5.length > 2 || "" !== s5[0] || "" !== s5[1] ? (this._$AH = Array(s5.length - 1).fill(new String()), this.strings = s5) : this._$AH = A;
  }
  _$AI(t6, i7 = this, s5, e7) {
    const h4 = this.strings;
    let o6 = false;
    if (void 0 === h4) t6 = M(this, t6, i7, 0), o6 = !a2(t6) || t6 !== this._$AH && t6 !== E, o6 && (this._$AH = t6);
    else {
      const e8 = t6;
      let n5, r6;
      for (t6 = h4[0], n5 = 0; n5 < h4.length - 1; n5++) r6 = M(this, e8[s5 + n5], i7, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t6 = A : t6 !== A && (t6 += (r6 ?? "") + h4[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e7 && this.j(t6);
  }
  j(t6) {
    t6 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t6 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t6) {
    this.element[this.name] = t6 === A ? void 0 : t6;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t6) {
    this.element.toggleAttribute(this.name, !!t6 && t6 !== A);
  }
};
var z = class extends H {
  constructor(t6, i7, s5, e7, h4) {
    super(t6, i7, s5, e7, h4), this.type = 5;
  }
  _$AI(t6, i7 = this) {
    if ((t6 = M(this, t6, i7, 0) ?? A) === E) return;
    const s5 = this._$AH, e7 = t6 === A && s5 !== A || t6.capture !== s5.capture || t6.once !== s5.once || t6.passive !== s5.passive, h4 = t6 !== A && (s5 === A || e7);
    e7 && this.element.removeEventListener(this.name, this, s5), h4 && this.element.addEventListener(this.name, this, t6), this._$AH = t6;
  }
  handleEvent(t6) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t6) : this._$AH.handleEvent(t6);
  }
};
var Z = class {
  constructor(t6, i7, s5) {
    this.element = t6, this.type = 6, this._$AN = void 0, this._$AM = i7, this.options = s5;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t6) {
    M(this, t6);
  }
};
var j = { M: h2, P: o3, A: n3, C: 1, L: N, R, D: d2, V: M, I: k, H, N: L, U: z, B: I, F: Z };
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t6, i7, s5) => {
  const e7 = s5?.renderBefore ?? i7;
  let h4 = e7._$litPart$;
  if (void 0 === h4) {
    const t7 = s5?.renderBefore ?? null;
    e7._$litPart$ = h4 = new k(i7.insertBefore(c3(), t7), t7, void 0, s5 ?? {});
  }
  return h4._$AI(t6), h4;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t6 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t6.firstChild), t6;
  }
  update(t6) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t6), this._$Do = D(r6, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
var o4 = s3.litElementPolyfillSupport;
o4?.({ LitElement: i4 });
(s3.litElementVersions ?? (s3.litElementVersions = [])).push("4.2.2");

// node_modules/@lit/reactive-element/decorators/custom-element.js
var t3 = (t6) => (e7, o6) => {
  void 0 !== o6 ? o6.addInitializer(() => {
    customElements.define(t6, e7);
  }) : customElements.define(t6, e7);
};

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t6 = o5, e7, r6) => {
  const { kind: n5, metadata: i7 } = r6;
  let s5 = globalThis.litPropertyMetadata.get(i7);
  if (void 0 === s5 && globalThis.litPropertyMetadata.set(i7, s5 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t6 = Object.create(t6)).wrapped = true), s5.set(r6.name, t6), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e7.get.call(this);
      e7.set.call(this, r7), this.requestUpdate(o6, n6, t6, true, r7);
    }, init(e8) {
      return void 0 !== e8 && this.C(o6, void 0, t6, e8), e8;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e7.call(this, r7), this.requestUpdate(o6, n6, t6, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t6) {
  return (e7, o6) => "object" == typeof o6 ? r4(t6, e7, o6) : ((t7, e8, o7) => {
    const r6 = e8.hasOwnProperty(o7);
    return e8.constructor.createProperty(o7, t7), r6 ? Object.getOwnPropertyDescriptor(e8, o7) : void 0;
  })(t6, e7, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// node_modules/lit-html/directive.js
var t4 = { ATTRIBUTE: 1, CHILD: 2, PROPERTY: 3, BOOLEAN_ATTRIBUTE: 4, EVENT: 5, ELEMENT: 6 };
var e5 = (t6) => (...e7) => ({ _$litDirective$: t6, values: e7 });
var i5 = class {
  constructor(t6) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(t6, e7, i7) {
    this._$Ct = t6, this._$AM = e7, this._$Ci = i7;
  }
  _$AS(t6, e7) {
    return this.update(t6, e7);
  }
  update(t6, e7) {
    return this.render(...e7);
  }
};

// node_modules/lit-html/directives/class-map.js
var e6 = e5(class extends i5 {
  constructor(t6) {
    if (super(t6), t6.type !== t4.ATTRIBUTE || "class" !== t6.name || t6.strings?.length > 2) throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.");
  }
  render(t6) {
    return " " + Object.keys(t6).filter((s5) => t6[s5]).join(" ") + " ";
  }
  update(s5, [i7]) {
    if (void 0 === this.st) {
      this.st = /* @__PURE__ */ new Set(), void 0 !== s5.strings && (this.nt = new Set(s5.strings.join(" ").split(/\s/).filter((t6) => "" !== t6)));
      for (const t6 in i7) i7[t6] && !this.nt?.has(t6) && this.st.add(t6);
      return this.render(i7);
    }
    const r6 = s5.element.classList;
    for (const t6 of this.st) t6 in i7 || (r6.remove(t6), this.st.delete(t6));
    for (const t6 in i7) {
      const s6 = !!i7[t6];
      s6 === this.st.has(t6) || this.nt?.has(t6) || (s6 ? (r6.add(t6), this.st.add(t6)) : (r6.remove(t6), this.st.delete(t6)));
    }
    return E;
  }
});

// node_modules/lit-html/directive-helpers.js
var { I: t5 } = j;
var i6 = (o6) => o6;
var s4 = () => document.createComment("");
var v2 = (o6, n5, e7) => {
  const l3 = o6._$AA.parentNode, d3 = void 0 === n5 ? o6._$AB : n5._$AA;
  if (void 0 === e7) {
    const i7 = l3.insertBefore(s4(), d3), n6 = l3.insertBefore(s4(), d3);
    e7 = new t5(i7, n6, o6, o6.options);
  } else {
    const t6 = e7._$AB.nextSibling, n6 = e7._$AM, c5 = n6 !== o6;
    if (c5) {
      let t7;
      e7._$AQ?.(o6), e7._$AM = o6, void 0 !== e7._$AP && (t7 = o6._$AU) !== n6._$AU && e7._$AP(t7);
    }
    if (t6 !== d3 || c5) {
      let o7 = e7._$AA;
      for (; o7 !== t6; ) {
        const t7 = i6(o7).nextSibling;
        i6(l3).insertBefore(o7, d3), o7 = t7;
      }
    }
  }
  return e7;
};
var u3 = (o6, t6, i7 = o6) => (o6._$AI(t6, i7), o6);
var m2 = {};
var p3 = (o6, t6 = m2) => o6._$AH = t6;
var M2 = (o6) => o6._$AH;
var h3 = (o6) => {
  o6._$AR(), o6._$AA.remove();
};

// node_modules/lit-html/directives/repeat.js
var u4 = (e7, s5, t6) => {
  const r6 = /* @__PURE__ */ new Map();
  for (let l3 = s5; l3 <= t6; l3++) r6.set(e7[l3], l3);
  return r6;
};
var c4 = e5(class extends i5 {
  constructor(e7) {
    if (super(e7), e7.type !== t4.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(e7, s5, t6) {
    let r6;
    void 0 === t6 ? t6 = s5 : void 0 !== s5 && (r6 = s5);
    const l3 = [], o6 = [];
    let i7 = 0;
    for (const s6 of e7) l3[i7] = r6 ? r6(s6, i7) : i7, o6[i7] = t6(s6, i7), i7++;
    return { values: o6, keys: l3 };
  }
  render(e7, s5, t6) {
    return this.dt(e7, s5, t6).values;
  }
  update(s5, [t6, r6, c5]) {
    const d3 = M2(s5), { values: p4, keys: a3 } = this.dt(t6, r6, c5);
    if (!Array.isArray(d3)) return this.ut = a3, p4;
    const h4 = this.ut ?? (this.ut = []), v3 = [];
    let m3, y3, x2 = 0, j2 = d3.length - 1, k2 = 0, w2 = p4.length - 1;
    for (; x2 <= j2 && k2 <= w2; ) if (null === d3[x2]) x2++;
    else if (null === d3[j2]) j2--;
    else if (h4[x2] === a3[k2]) v3[k2] = u3(d3[x2], p4[k2]), x2++, k2++;
    else if (h4[j2] === a3[w2]) v3[w2] = u3(d3[j2], p4[w2]), j2--, w2--;
    else if (h4[x2] === a3[w2]) v3[w2] = u3(d3[x2], p4[w2]), v2(s5, v3[w2 + 1], d3[x2]), x2++, w2--;
    else if (h4[j2] === a3[k2]) v3[k2] = u3(d3[j2], p4[k2]), v2(s5, d3[x2], d3[j2]), j2--, k2++;
    else if (void 0 === m3 && (m3 = u4(a3, k2, w2), y3 = u4(h4, x2, j2)), m3.has(h4[x2])) if (m3.has(h4[j2])) {
      const e7 = y3.get(a3[k2]), t7 = void 0 !== e7 ? d3[e7] : null;
      if (null === t7) {
        const e8 = v2(s5, d3[x2]);
        u3(e8, p4[k2]), v3[k2] = e8;
      } else v3[k2] = u3(t7, p4[k2]), v2(s5, d3[x2], t7), d3[e7] = null;
      k2++;
    } else h3(d3[j2]), j2--;
    else h3(d3[x2]), x2++;
    for (; k2 <= w2; ) {
      const e7 = v2(s5, v3[w2 + 1]);
      u3(e7, p4[k2]), v3[k2++] = e7;
    }
    for (; x2 <= j2; ) {
      const e7 = d3[x2++];
      null !== e7 && h3(e7);
    }
    return this.ut = a3, p3(s5, v3), E;
  }
});

// src/actions.ts
var HOLD_MS = 500;
var DOUBLE_TAP_MS = 250;
function hasAction(action) {
  return action !== void 0 && action.action !== "none";
}
function hasGestures(config) {
  return config.tap_action === void 0 || [config.tap_action, config.hold_action, config.double_tap_action].some(hasAction);
}
var GestureDetector = class {
  constructor(config, fire) {
    this.config = config;
    this.fire = fire;
    this.held = false;
  }
  pointerDown(event) {
    this.held = false;
    clearTimeout(this.holdTimer);
    if (event.button === 0 && hasAction(this.config()?.hold_action)) {
      this.holdTimer = setTimeout(() => {
        this.held = true;
        this.fire("hold");
      }, HOLD_MS);
    }
  }
  pointerUp() {
    clearTimeout(this.holdTimer);
  }
  click() {
    if (this.held) {
      this.held = false;
      return;
    }
    if (!hasAction(this.config()?.double_tap_action)) {
      this.fire("tap");
      return;
    }
    if (this.tapTimer !== void 0) {
      clearTimeout(this.tapTimer);
      this.tapTimer = void 0;
      this.fire("double_tap");
      return;
    }
    this.tapTimer = setTimeout(() => {
      this.tapTimer = void 0;
      this.fire("tap");
    }, DOUBLE_TAP_MS);
  }
  dispose() {
    clearTimeout(this.holdTimer);
    clearTimeout(this.tapTimer);
    this.tapTimer = void 0;
  }
};

// src/types.ts
var SLOTS = ["map", "battery", "room", "area", "time", "last_clean", "count", "error", "dock_error"];
var LISTS = ["selects", "consumables", "problems"];
var MOST_SELECTS = 3;
var NONE = "none";
var LAYOUTS = ["full", "compact", "line"];
var PARTS = ["map", "rooms", "details", "settings"];
var MIN_MAP_ROWS = 2;
var MAX_MAP_ROWS = 12;
var ICON_MODES = ["auto", "custom"];
function iconModeOf(config) {
  return config.icon_mode ?? (config.icon ? "custom" : "auto");
}

// src/companions.ts
var SLOT_DOMAINS = {
  map: ["image", "camera"],
  battery: ["sensor"],
  room: ["sensor"],
  area: ["sensor"],
  time: ["sensor"],
  last_clean: ["sensor"],
  count: ["sensor"],
  error: ["sensor"],
  dock_error: ["sensor"]
};
var LIST_DOMAINS = {
  selects: ["select", "input_select"],
  consumables: ["sensor"],
  problems: ["binary_sensor", "sensor"]
};
var SETTINGS = ["water", "cycles", "mode"];
var PART_KINDS = {
  main_brush: "main_brush",
  brush: "main_brush",
  brush_main: "main_brush",
  side_brush: "side_brush",
  brush_side_left: "side_brush",
  brush_side_right: "side_brush",
  filter: "filter",
  filter_main: "filter",
  dust_case_heap: "filter",
  sensor: "sensors",
  cleaning_sensor: "sensors",
  unit_care: "sensors",
  mop: "mop",
  mop_all: "mop",
  mop_main: "mop",
  round_mop: "mop",
  bin_dock: "dust_bag",
  dust_bag: "dust_bag"
};
var ROLES = {
  mqtt: {
    MapData: { slot: "map" },
    battery_level: { slot: "battery" },
    error: { slot: "error" },
    dock_status: { slot: "dock_error" },
    CurrentStatisticsCapability_area: { slot: "area" },
    CurrentStatisticsCapability_time: { slot: "time" },
    TotalStatisticsCapability_count: { slot: "count" },
    WaterUsageControlCapability: { select: "water" },
    OperationModeControlCapability: { select: "mode" },
    water_tank_clean_dock_component: { problem: "clean_water" },
    water_tank_dirty_dock_component: { problem: "dirty_water" },
    dustbag_dock_component: { problem: "dust_bag" },
    detergent_dock_component: { problem: "detergent" }
  },
  roborock: {
    current_room: { slot: "room" },
    cleaning_area: { slot: "area" },
    cleaning_time: { slot: "time" },
    last_clean_end: { slot: "last_clean" },
    total_cleaning_count: { slot: "count" },
    vacuum_error: { slot: "error" },
    dock_error: { slot: "dock_error" },
    mop_intensity: { select: "water" },
    water_flow: { select: "water" },
    cleaning_cycles: { select: "cycles" },
    cleaning_mode: { select: "mode" },
    main_brush_time_left: { part: "main_brush" },
    reset_main_brush_consumable: { reset: "main_brush" },
    side_brush_time_left: { part: "side_brush" },
    reset_side_brush_consumable: { reset: "side_brush" },
    filter_time_left: { part: "filter" },
    reset_air_filter_consumable: { reset: "filter" },
    sensor_time_left: { part: "sensor" },
    reset_sensor_consumable: { reset: "sensor" },
    mop_life_time_left: { part: "mop" },
    // What is left of a Q10's parts.
    main_brush_life: { part: "main_brush" },
    side_brush_life: { part: "side_brush" },
    filter_life: { part: "filter" },
    sensor_life: { part: "sensor" },
    strainer_time_left: { part: "strainer" },
    reset_dock_strainer_consumable: { reset: "strainer" },
    cleaning_brush_time_left: { part: "cleaning_brush" },
    reset_dock_cleaning_brush_consumable: { reset: "cleaning_brush" },
    water_shortage: { problem: "clean_water" },
    clean_box_empty: { problem: "clean_water" },
    dirty_box_full: { problem: "dirty_water" },
    clean_fluid_empty: { problem: "detergent" }
  },
  ecovacs: {
    map: { slot: "map" },
    stats_area: { slot: "area" },
    stats_time: { slot: "time" },
    total_stats_cleanings: { slot: "count" },
    error: { slot: "error" },
    water_amount: { select: "water" },
    work_mode: { select: "mode" }
  },
  xiaomi_miio: {
    clean_area: { slot: "area" },
    clean_time: { slot: "time" },
    last_clean_end: { slot: "last_clean" },
    count: { slot: "count" },
    main_brush_left: { part: "main_brush" },
    reset_vacuum_main_brush: { reset: "main_brush" },
    side_brush_left: { part: "side_brush" },
    reset_vacuum_side_brush: { reset: "side_brush" },
    filter_left: { part: "filter" },
    reset_vacuum_filter: { reset: "filter" },
    sensor_dirty_left: { part: "sensor" },
    reset_vacuum_sensor_dirty: { reset: "sensor" },
    is_water_shortage: { problem: "clean_water" }
  },
  roomba: {
    total_missions: { slot: "count" },
    bin_full: { problem: "dustbin" }
  },
  romy: {
    total_number_of_cleaning_runs: { slot: "count" },
    water_tank_empty: { problem: "clean_water" }
  },
  matter: {
    clean_mode: { select: "mode" }
  }
};
var PART_KEYS = {
  mqtt: { reset: /^ConsumableMonitoringCapability_(.+)_reset$/, part: /^ConsumableMonitoringCapability_(.+)$/ },
  ecovacs: { reset: /^reset_lifespan_(.+)$/, part: /^lifespan_(.+)$/ }
};
function roleOf(platform, key) {
  const known = ROLES[platform]?.[key];
  const keys = PART_KEYS[platform];
  if (known || !keys) return known;
  const reset = keys.reset.exec(key)?.[1];
  if (reset) return { reset };
  const part = keys.part.exec(key)?.[1];
  return part ? { part } : void 0;
}
function askRegistry(hass, vacuum) {
  const others = platformOf(hass, vacuum) === "mqtt" ? deviceEntities(hass, vacuum) : [];
  return hass.callWS({ type: "config/entity_registry/get_entries", entity_ids: [vacuum, ...others] });
}
function domain(entityId) {
  return entityId.split(".")[0];
}
function platformOf(hass, vacuum) {
  return hass.entities?.[vacuum]?.platform;
}
function devicesOf(hass, vacuum) {
  const device = hass.entities?.[vacuum]?.device_id;
  if (!device) return /* @__PURE__ */ new Set();
  const docks = new Set((hass.devices?.[device]?.identifiers ?? []).map(([owner, id]) => `${owner} ${id}_dock`));
  const others = Object.values(hass.devices ?? {}).filter(
    (other) => other?.identifiers?.some(([owner, id]) => docks.has(`${owner} ${id}`))
  );
  return /* @__PURE__ */ new Set([device, ...others.map((other) => other.id)]);
}
var onDevices = /* @__PURE__ */ new WeakMap();
function deviceEntities(hass, vacuum) {
  const registry2 = hass.entities;
  if (!registry2) return [];
  let vacuums = onDevices.get(registry2);
  if (!vacuums) {
    vacuums = /* @__PURE__ */ new Map();
    onDevices.set(registry2, vacuums);
  }
  const known = vacuums.get(vacuum);
  if (known && known.devices === hass.devices) return known.ids;
  const devices = devicesOf(hass, vacuum);
  const ids = Object.values(registry2).filter((entry) => !!entry?.device_id && devices.has(entry.device_id) && entry.entity_id !== vacuum).sort((a3, b3) => Number(!!a3.hidden) - Number(!!b3.hidden) || a3.entity_id.localeCompare(b3.entity_id)).map((entry) => entry.entity_id);
  vacuums.set(vacuum, { devices: hass.devices, ids });
  return ids;
}
var VALETUDO_ID = /^.*?_(?:sensor|button|select|camera)_(.+)$/;
function keyOf(hass, id, registry2) {
  if (platformOf(hass, id) === "mqtt") return VALETUDO_ID.exec(registry2[id]?.unique_id ?? "")?.[1] ?? "";
  return hass.entities?.[id]?.translation_key ?? "";
}
function genericSlot(platform, entity) {
  if (!entity) return void 0;
  const kind = domain(entity.entity_id);
  if (kind === "sensor" && entity.attributes.device_class === "battery") return "battery";
  if (kind === "image" && (platform === "roborock" || /map/.test(entity.entity_id))) return "map";
  return kind === "camera" && /map/.test(entity.entity_id) ? "map" : void 0;
}
function currentMap(hass, maps, floor) {
  const told = floor && maps.find(({ entity_id }) => hass.entities?.[entity_id]?.name === floor);
  const updated = (map) => Date.parse(map.state) || 0;
  const later = (last, map) => domain(map.entity_id) === domain(last.entity_id) && updated(map) > updated(last) ? map : last;
  return (told || (maps.length ? maps.reduce(later) : void 0))?.entity_id;
}
function findCompanions(hass, vacuum, registry2) {
  var _a, _b;
  const found = { slots: {}, selects: [], consumables: [], problems: [], settings: {}, parts: {}, kinds: {}, resets: {} };
  const generic = {};
  const sensors = /* @__PURE__ */ new Map();
  const buttons = /* @__PURE__ */ new Map();
  const maps = [];
  for (const id of deviceEntities(hass, vacuum)) {
    const platform = platformOf(hass, id) ?? "";
    const kind = domain(id);
    const entity = hass.states[id];
    const key = keyOf(hass, id, registry2);
    const role = roleOf(platform, key) ?? {};
    if (role.slot && SLOT_DOMAINS[role.slot].includes(kind)) (_a = found.slots)[_b = role.slot] ?? (_a[_b] = id);
    if (role.select && LIST_DOMAINS.selects.includes(kind)) found.settings[id] = role.select;
    if (role.part && kind === "sensor" && !sensors.has(role.part)) sensors.set(role.part, id);
    if (role.reset && kind === "button" && !buttons.has(role.reset)) buttons.set(role.reset, id);
    if (role.problem || kind === "binary_sensor" && entity?.attributes.device_class === "problem") {
      found.problems.push(id);
      found.kinds[id] = role.problem ?? "other";
    }
    const slot = genericSlot(platform, entity);
    if (slot === "map") maps.push(entity);
    else if (slot) generic[slot] ?? (generic[slot] = id);
    if (platform === "roborock" && key === "selected_map") found.floor = id;
  }
  const map = currentMap(hass, maps, hass.states[found.floor ?? ""]?.state);
  if (map) generic.map = map;
  found.slots = { ...generic, ...found.slots };
  const place = (id) => SETTINGS.indexOf(found.settings[id]);
  found.selects = Object.keys(found.settings).sort((a3, b3) => place(a3) - place(b3)).slice(0, MOST_SELECTS);
  for (const [part, id] of sensors) {
    found.consumables.push(id);
    found.parts[id] = PART_KINDS[part] ?? "other";
    const reset = buttons.get(part);
    if (reset) found.resets[id] = reset;
  }
  return found;
}
function withChanges(found, config) {
  const slots = { ...found.slots };
  for (const slot of SLOTS) {
    const chosen = config.entities?.[slot];
    if (chosen === NONE) delete slots[slot];
    else if (chosen) slots[slot] = chosen;
  }
  return {
    ...found,
    slots,
    selects: (config.selects ?? found.selects).slice(0, MOST_SELECTS),
    consumables: config.consumables ?? found.consumables,
    problems: config.problems ?? found.problems
  };
}
function missingEntities(hass, config) {
  const named = [...SLOTS.map((slot) => config.entities?.[slot]), ...LISTS.flatMap((list) => config[list] ?? [])];
  return [...new Set(named)].filter((id) => !!id && id !== NONE && !hass.states[id]);
}
function slotChanges(found, chosen, previous = {}) {
  const changes = {};
  for (const slot of SLOTS) {
    const value = chosen[slot] || void 0;
    if (value !== (found[slot] || void 0)) changes[slot] = value ?? NONE;
    else if (!value && previous[slot] === NONE) changes[slot] = NONE;
  }
  return changes;
}
function roomsOf(hass, registered) {
  return Object.entries(registered?.options?.vacuum?.area_mapping ?? {}).filter(([area, segments]) => segments.length > 0 && hass.areas?.[area]).map(([area, segments]) => ({ area, name: hass.areas[area].name, segments: segments.map(String) }));
}

// src/const.ts
var CARD_VERSION = "1.0.1";
var HISTORY_DAYS = 10;
var STATISTICS_DAYS = 400;
var TICK_MS = 6e4;
var MAP_POLL_MS = 5e3;
var FEATURE_PAUSE = 4;
var FEATURE_STOP = 8;
var FEATURE_RETURN_HOME = 16;
var FEATURE_FAN_SPEED = 32;
var FEATURE_LOCATE = 512;
var FEATURE_START = 8192;
var FEATURE_CLEAN_AREA = 16384;
var DEFAULT_ICON = "mdi:robot-vacuum";

// src/editor-parts.ts
function helperOf(text, name, title = "") {
  const key = `editor.${name}_helper`;
  const helper = text(key);
  return helper === key ? void 0 : helper.replace("{title}", () => title);
}
function dropdown(name, values, text) {
  return {
    name,
    required: true,
    selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } }
  };
}
function layoutField(layouts, text) {
  return dropdown("layout", layouts, text);
}
function interactionsSection() {
  return {
    type: "expandable",
    name: "interactions",
    flatten: true,
    schema: [
      { name: "tap_action", selector: { ui_action: { default_action: "more-info" } } },
      { name: "hold_action", selector: { ui_action: { default_action: "none" } } },
      { name: "double_tap_action", selector: { ui_action: { default_action: "none" } } }
    ]
  };
}
function shownField(offered, label) {
  return {
    name: "shown",
    selector: { select: { multiple: true, mode: "list", options: offered.map((value) => ({ value, label: label(value) })) } }
  };
}
function shownOf(offered, hidden) {
  return offered.filter((part) => !(hidden ?? []).includes(part));
}
function hiddenOf(all, offered, shown2, hidden) {
  return all.filter((part) => offered.includes(part) ? !shown2.includes(part) : (hidden ?? []).includes(part));
}
var editorHelperStyle = /* @__PURE__ */ (() => i`
    .editor-helper {
        margin: 8px 0 24px;
        padding: 0 16px;
        font-size: 12px;
        line-height: 1.4;
        color: var(--secondary-text-color);
    }
`)();

// src/list-size.ts
var ROW_PX = 56;
var ROW_GAP_PX = 8;
function rowsHeight(rows) {
  return rows * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX;
}
function rowsOf(height) {
  return Math.max(1, Math.ceil((height + ROW_GAP_PX) / (ROW_PX + ROW_GAP_PX)));
}
function validRows(config, minRows) {
  const rows = config.rows;
  return rows === void 0 || rows === null || Number.isInteger(rows) && rows >= minRows;
}
function validHeight(config, minRows) {
  const height = config.height;
  return height === void 0 || height === null || typeof height === "number" && height >= rowsHeight(minRows);
}
function layoutRows(config) {
  return config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
}
function wholeRows(height) {
  return rowsHeight(rowsOf(height));
}
function ownHeight(config) {
  if (typeof config.rows === "number") {
    return rowsHeight(config.rows);
  }
  return typeof config.height === "number" ? config.height : void 0;
}
function heightStyle(config, layout) {
  if (layout === "grid" && typeof layoutRows(config) === "number") {
    return "height: 100%";
  }
  const height = ownHeight(config);
  return height === void 0 ? "" : `height: ${height}px`;
}

// src/localize/languages/de.json
var de_default = {
  common: {
    name: "Staubsaugerstatus",
    description: "Status, Karte, zu reinigende R\xE4ume, Einstellungen, Verschlei\xDFteile und Tasten eines Saugroboters",
    map: "Karte",
    invalid_configuration: "Ung\xFCltige Konfiguration. W\xE4hle einen Saugroboter aus.",
    invalid_layout: "Ung\xFCltiges layout. Erlaubt sind full, compact oder line.",
    invalid_icon_mode: "Ung\xFCltiger icon_mode. Erlaubt sind auto oder custom.",
    invalid_icon_color: "Ung\xFCltige icon_color. Erlaubt sind true oder false.",
    invalid_hide: "Ung\xFCltiges hide. Es muss eine Liste aus map, rooms, details und settings sein.",
    invalid_lists: "Ung\xFCltige selects, consumables oder problems. Jede Option muss eine Liste von Entit\xE4ten sein.",
    invalid_map_rows: "Ung\xFCltige map_rows. Erlaubt ist eine Zahl von 2 bis 12.",
    invalid_rows: "Ung\xFCltige rows oder height. Die Karte braucht mindestens 2 Zeilen.",
    no_entity: "Saugroboter nicht gefunden",
    no_vacuum: "W\xE4hle in den Einstellungen der Karte einen Saugroboter aus",
    no_map: "Die Karte ist gerade nicht verf\xFCgbar"
  },
  when: {
    today: "heute",
    yesterday: "gestern",
    time: "um {clock}",
    format: "{day} {time}"
  },
  duration: {
    minutes: "{minutes} min",
    hours: "{hours} h {minutes} min"
  },
  state: {
    cleaning: "Reinigt",
    docked: "Angedockt",
    idle: "Unt\xE4tig",
    paused: "Pausiert",
    returning: "Kehrt zur Station zur\xFCck",
    error: "Durch einen Fehler gestoppt",
    unavailable: "Antwortet nicht"
  },
  details: {
    last: "Zuletzt gereinigt: {when}",
    last_long_ago: "Letzte Reinigung vor \xFCber {days} Tagen",
    started: "Gestartet: {when}",
    link_rooms: "Ordne die R\xE4ume Bereichen zu, um sie hier auszuw\xE4hlen",
    away: "Das sind die letzten bekannten Informationen"
  },
  action: {
    clean: "Reinigen",
    clean_all: "Alles reinigen",
    clean_room: "Raum reinigen",
    clean_rooms: "{count} R\xE4ume reinigen",
    pause: "Pausieren",
    stop: "Stoppen",
    continue: "Fortsetzen",
    dock: "Zur Station zur\xFCckkehren",
    locate: "Staubsauger orten",
    clear: "Auswahl aufheben"
  },
  setting: {
    suction: "Saugkraft",
    water: "Wasser",
    cycles: "Durchg\xE4nge",
    mode: "Modus"
  },
  speed: {
    off: "Aus",
    min: "Minimum",
    low: "Niedrig",
    medium: "Mittel",
    high: "Hoch",
    max: "Max",
    turbo: "Turbo",
    quiet: "Leise",
    silent: "Lautlos",
    gentle: "Sanft",
    standard: "Standard",
    normal: "Normal",
    balanced: "Ausgewogen",
    strong: "Stark",
    auto: "Auto",
    eco: "Eco"
  },
  notice: {
    error: "Fehler",
    error_text: "Der Staubsauger meldet einen Fehler.",
    dock_error: "Fehler der Station",
    dock_error_text: "Die Station meldet einen Fehler.",
    missing_one: "Entit\xE4t nicht gefunden",
    missing_other: "{count} Entit\xE4ten nicht gefunden"
  },
  problem: {
    clean_water: "Wasser leer",
    clean_water_text: "F\xFClle den Frischwassertank auf.",
    clean_water_missing: "Kein Frischwassertank",
    dirty_water: "Schmutzwassertank voll",
    dirty_water_text: "Leere den Schmutzwassertank.",
    dirty_water_missing: "Kein Schmutzwassertank",
    detergent: "Reinigungsmittel leer",
    detergent_text: "F\xFClle Reinigungsmittel in die Station.",
    detergent_missing: "Kein Reinigungsmittel",
    dustbin: "Staubbeh\xE4lter voll",
    dustbin_text: "Leere den Staubbeh\xE4lter des Staubsaugers.",
    dustbin_missing: "Kein Staubbeh\xE4lter",
    dust_bag: "Staubbeutel voll",
    dust_bag_text: "Wechsle den Staubbeutel der Station.",
    dust_bag_missing: "Kein Staubbeutel",
    missing_text: "Setze das Teil wieder ein.",
    other_text: "Der Sensor meldet ein Problem."
  },
  part: {
    main_brush: "Hauptb\xFCrste wechseln",
    side_brush: "Seitenb\xFCrste wechseln",
    filter: "Filter wechseln",
    sensors: "Sensoren reinigen",
    mop: "Mopp wechseln",
    dust_bag: "Staubbeutel wechseln",
    text: "Die Lebensdauer ist abgelaufen.",
    sensors_text: "Es ist Zeit, die Sensoren zu reinigen.",
    other_text: "Es ist Zeit, das Teil zu wechseln oder zu reinigen.",
    changed: "Als gewechselt markieren",
    cleaned: "Als gereinigt markieren",
    done: "Als erledigt markieren"
  },
  editor: {
    layout: "Layout",
    layout_helper: "Vollst\xE4ndig zeigt die Karte, die R\xE4ume und die Einstellungen. Kompakt zeigt nur den Status, die Probleme und die Tasten. Zeile ist eine einzelne Zeile, die die vollst\xE4ndige Karte \xF6ffnet.",
    layout_full: "Vollst\xE4ndig",
    layout_compact: "Kompakt",
    layout_line: "Zeile",
    name: "Name",
    name_helper: "Bleibt das Feld leer, wird der Name des Ger\xE4ts angezeigt. Mit einem Leerzeichen als Inhalt wird der Name ausgeblendet. An seiner Stelle steht dann der Status des Staubsaugers.",
    icon_mode: "Symbol",
    icon_mode_auto: "Automatisch",
    icon_mode_custom: "Benutzerdefiniert",
    icon: "Benutzerdefiniertes Symbol",
    icon_helper: "Bleibt das Feld leer, wird kein Symbol angezeigt",
    icon_color: "Symbol nach Status einf\xE4rben",
    entity: "Saugroboter",
    entities: "Entit\xE4ten",
    entities_helper: "Die Karte versucht, diese Entit\xE4ten automatisch am Ger\xE4t des Staubsaugers zu finden. W\xE4hle eine andere Entit\xE4t oder leere das Feld, wenn die Auswahl falsch ist.",
    shown: "Angezeigte Details",
    shown_map: "Karte",
    shown_rooms: "Zu reinigende R\xE4ume",
    shown_details: "Letzte und laufende Reinigung",
    shown_settings: "Saugkraft und andere Einstellungen",
    map_rows: "H\xF6he der Karte in Zeilen",
    map_rows_helper: "Bleibt das Feld leer, richtet sich die H\xF6he nach der Form der Karte",
    interactions: "Interaktionen",
    tap_action: "Tippen",
    hold_action: "Halten",
    double_tap_action: "Doppeltippen"
  },
  slot: {
    map: "Karte",
    battery: "Batterie",
    room: "Aktueller Raum",
    area: "Gereinigte Fl\xE4che",
    time: "Reinigungsdauer",
    last_clean: "Ende der letzten Reinigung",
    count: "Anzahl der Reinigungen",
    error: "Fehler",
    dock_error: "Fehler der Station",
    selects: "Einstellungen",
    selects_helper: "Bis zu drei Auswahl-Entit\xE4ten, zum Beispiel f\xFCr das Wasser und die Anzahl der Durchg\xE4nge. Die Saugkraft wird immer angezeigt.",
    consumables: "Verschlei\xDFteile",
    consumables_helper: "Sensoren f\xFCr die verbleibende Zeit oder den verbleibenden Anteil eines Teils. Die Karte meldet, wenn ein Wert null erreicht.",
    problems: "Probleme",
    problems_helper: "Sensoren, die eingeschaltet sind, wenn etwas nicht stimmt"
  }
};

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "Vacuum status",
    description: "A robot vacuum's state, map, rooms to clean, settings, worn parts and buttons",
    map: "Map",
    invalid_configuration: "Invalid configuration. Choose a robot vacuum.",
    invalid_layout: "Invalid layout. It must be full, compact or line.",
    invalid_icon_mode: "Invalid icon_mode. It must be auto or custom.",
    invalid_icon_color: "Invalid icon_color. It must be true or false.",
    invalid_hide: "Invalid hide. It must be a list of map, rooms, details and settings.",
    invalid_lists: "Invalid selects, consumables or problems. Each must be a list of entities.",
    invalid_map_rows: "Invalid map_rows. It must be a number from 2 to 12.",
    invalid_rows: "Invalid rows or height. The card needs at least 2 rows.",
    no_entity: "Robot vacuum not found",
    no_vacuum: "Select a robot vacuum in the card's settings",
    no_map: "The map is not available right now"
  },
  when: {
    today: "today",
    yesterday: "yesterday",
    time: "at {clock}",
    format: "{day} {time}"
  },
  duration: {
    minutes: "{minutes} min",
    hours: "{hours} h {minutes} min"
  },
  state: {
    cleaning: "Cleaning",
    docked: "Docked",
    idle: "Idle",
    paused: "Paused",
    returning: "Returning to dock",
    error: "Stopped by an error",
    unavailable: "Not responding"
  },
  details: {
    last: "Last cleaned {when}",
    last_long_ago: "Last cleaned over {days} days ago",
    started: "Started {when}",
    link_rooms: "Link the rooms to areas to pick them here",
    away: "This is the last known information"
  },
  action: {
    clean: "Clean",
    clean_all: "Clean everything",
    clean_room: "Clean the room",
    clean_rooms: "Clean {count} rooms",
    pause: "Pause",
    stop: "Stop",
    continue: "Continue",
    dock: "Return to dock",
    locate: "Locate the vacuum",
    clear: "Clear the selection"
  },
  setting: {
    suction: "Suction",
    water: "Water",
    cycles: "Passes",
    mode: "Mode"
  },
  speed: {
    off: "Off",
    min: "Minimum",
    low: "Low",
    medium: "Medium",
    high: "High",
    max: "Max",
    turbo: "Turbo",
    quiet: "Quiet",
    silent: "Silent",
    gentle: "Gentle",
    standard: "Standard",
    normal: "Normal",
    balanced: "Balanced",
    strong: "Strong",
    auto: "Auto",
    eco: "Eco"
  },
  notice: {
    error: "Error",
    error_text: "The vacuum reports an error.",
    dock_error: "Dock error",
    dock_error_text: "The dock reports an error.",
    missing_one: "Entity not found",
    missing_other: "{count} entities not found"
  },
  problem: {
    clean_water: "Out of water",
    clean_water_text: "Fill the clean water tank.",
    clean_water_missing: "No clean water tank",
    dirty_water: "Dirty water tank full",
    dirty_water_text: "Empty the dirty water tank.",
    dirty_water_missing: "No dirty water tank",
    detergent: "Out of detergent",
    detergent_text: "Add detergent to the dock.",
    detergent_missing: "No detergent",
    dustbin: "Dustbin full",
    dustbin_text: "Empty the vacuum's dustbin.",
    dustbin_missing: "No dustbin",
    dust_bag: "Dust bag full",
    dust_bag_text: "Change the dock's dust bag.",
    dust_bag_missing: "No dust bag",
    missing_text: "Put it back in its place.",
    other_text: "The sensor reports a problem."
  },
  part: {
    main_brush: "Change the main brush",
    side_brush: "Change the side brush",
    filter: "Change the filter",
    sensors: "Clean the sensors",
    mop: "Change the mop",
    dust_bag: "Change the dust bag",
    text: "Its service life is over.",
    sensors_text: "It is time to clean the sensors.",
    other_text: "It is time to change or clean this.",
    changed: "Mark as changed",
    cleaned: "Mark as cleaned",
    done: "Mark as done"
  },
  editor: {
    layout: "Layout",
    layout_helper: "Full shows the map, the rooms and the settings. Compact has only the state, the problems and the buttons. Line is a single row that opens the full card.",
    layout_full: "Full",
    layout_compact: "Compact",
    layout_line: "Line",
    name: "Name",
    name_helper: "Left empty, the name shown is the device's name. If a space is set as its content, the name is hidden. In place of a hidden name, the vacuum's state is shown.",
    icon_mode: "Icon",
    icon_mode_auto: "Automatic",
    icon_mode_custom: "Custom",
    icon: "Custom icon",
    icon_helper: "Left empty, no icon is shown",
    icon_color: "Colour the icon by state",
    entity: "Robot vacuum",
    entities: "Entities",
    entities_helper: "The card tries to find these on the vacuum's device automatically. Pick another entity or empty the field if the choice is wrong.",
    shown: "Details shown",
    shown_map: "Map",
    shown_rooms: "Rooms to clean",
    shown_details: "Last cleaning and the one under way",
    shown_settings: "Suction and other settings",
    map_rows: "Height of the map, in rows",
    map_rows_helper: "Left empty, the height follows the shape of the map",
    interactions: "Interactions",
    tap_action: "Tap",
    hold_action: "Hold",
    double_tap_action: "Double tap"
  },
  slot: {
    map: "Map",
    battery: "Battery",
    room: "Current room",
    area: "Cleaned area",
    time: "Cleaning time",
    last_clean: "End of the last cleaning",
    count: "Number of cleanings",
    error: "Error",
    dock_error: "Dock error",
    selects: "Settings",
    selects_helper: "Up to three selects, such as the water and the number of passes. The suction is always shown.",
    consumables: "Parts that wear",
    consumables_helper: "Sensors of the time or the share a part has left. The card tells when one reaches zero.",
    problems: "Problems",
    problems_helper: "Sensors that are on when something is wrong"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "Imurin tila",
    description: "Robotti-imurin tila, kartta, siivottavat huoneet, asetukset, kuluneet osat ja painikkeet",
    map: "Kartta",
    invalid_configuration: "Virheellinen konfiguraatio. Valitse robotti-imuri.",
    invalid_layout: "Virheellinen layout. Sen on oltava full, compact tai line.",
    invalid_icon_mode: "Virheellinen icon_mode. Sen on oltava auto tai custom.",
    invalid_icon_color: "Virheellinen icon_color. Sen on oltava true tai false.",
    invalid_hide: "Virheellinen hide. Sen on oltava lista, jossa voi olla map, rooms, details ja settings.",
    invalid_lists: "Virheellinen selects, consumables tai problems. Kunkin on oltava lista entiteettej\xE4.",
    invalid_map_rows: "Virheellinen map_rows. Sen on oltava luku v\xE4lilt\xE4 2\u201312.",
    invalid_rows: "Virheellinen rows tai height. Kortti tarvitsee v\xE4hint\xE4\xE4n 2 rivi\xE4.",
    no_entity: "Robotti-imuria ei l\xF6ydy",
    no_vacuum: "Valitse robotti-imuri kortin asetuksista",
    no_map: "Kartta ei ole juuri nyt saatavilla"
  },
  when: {
    today: "t\xE4n\xE4\xE4n",
    yesterday: "eilen",
    time: "klo {clock}",
    format: "{day} {time}"
  },
  duration: {
    minutes: "{minutes} min",
    hours: "{hours} h {minutes} min"
  },
  state: {
    cleaning: "Siivoaa",
    docked: "Telakassa",
    idle: "Odottaa",
    paused: "Tauolla",
    returning: "Palaa telakkaan",
    error: "Pys\xE4htynyt vikaan",
    unavailable: "Ei vastaa"
  },
  details: {
    last: "Siivottu viimeksi {when}",
    last_long_ago: "Siivottu viimeksi yli {days} p\xE4iv\xE4\xE4 sitten",
    started: "Aloitettu {when}",
    link_rooms: "Yhdist\xE4 huoneet alueisiin, niin voit valita ne",
    away: "Tiedot ovat viimeisimm\xE4t tiedossa olleet"
  },
  action: {
    clean: "Siivoa",
    clean_all: "Siivoa kaikki",
    clean_room: "Siivoa huone",
    clean_rooms: "Siivoa {count} huonetta",
    pause: "Tauko",
    stop: "Pys\xE4yt\xE4",
    continue: "Jatka",
    dock: "Telakkaan",
    locate: "Etsi imuri",
    clear: "Poista valinnat"
  },
  setting: {
    suction: "Imuteho",
    water: "Vesi",
    cycles: "Toistot",
    mode: "Tila"
  },
  speed: {
    off: "Pois",
    min: "Pienin",
    low: "Hiljainen",
    medium: "Normaali",
    high: "Tehokas",
    max: "Maksimi",
    turbo: "Turbo",
    quiet: "Hiljainen",
    silent: "\xC4\xE4net\xF6n",
    gentle: "Hell\xE4",
    standard: "Vakio",
    normal: "Normaali",
    balanced: "Tasapaino",
    strong: "Tehokas",
    auto: "Automaattinen",
    eco: "S\xE4\xE4st\xF6"
  },
  notice: {
    error: "Vika",
    error_text: "Imuri ilmoittaa viasta.",
    dock_error: "Telakan vika",
    dock_error_text: "Telakka ilmoittaa viasta.",
    missing_one: "Entiteetti\xE4 ei l\xF6ydy",
    missing_other: "{count} entiteetti\xE4 ei l\xF6ydy"
  },
  problem: {
    clean_water: "Vesi lopussa",
    clean_water_text: "T\xE4yt\xE4 puhtaan veden s\xE4ili\xF6.",
    clean_water_missing: "Puhtaan veden s\xE4ili\xF6 puuttuu",
    dirty_water: "Likavesis\xE4ili\xF6 t\xE4ynn\xE4",
    dirty_water_text: "Tyhjenn\xE4 likaveden s\xE4ili\xF6.",
    dirty_water_missing: "Likavesis\xE4ili\xF6 puuttuu",
    detergent: "Pesuaine lopussa",
    detergent_text: "Lis\xE4\xE4 telakkaan pesuainetta.",
    detergent_missing: "Pesuaine puuttuu",
    dustbin: "P\xF6lys\xE4ili\xF6 t\xE4ynn\xE4",
    dustbin_text: "Tyhjenn\xE4 imurin p\xF6lys\xE4ili\xF6.",
    dustbin_missing: "P\xF6lys\xE4ili\xF6 puuttuu",
    dust_bag: "P\xF6lypussi t\xE4ynn\xE4",
    dust_bag_text: "Vaihda telakan p\xF6lypussi.",
    dust_bag_missing: "P\xF6lypussi puuttuu",
    missing_text: "Laita se takaisin paikalleen.",
    other_text: "Anturi ilmoittaa ongelmasta."
  },
  part: {
    main_brush: "Vaihda p\xE4\xE4harja",
    side_brush: "Vaihda sivuharja",
    filter: "Vaihda suodatin",
    sensors: "Puhdista anturit",
    mop: "Vaihda moppi",
    dust_bag: "Vaihda p\xF6lypussi",
    text: "K\xE4ytt\xF6ik\xE4 on lopussa.",
    sensors_text: "On aika puhdistaa anturit.",
    other_text: "On aika vaihtaa tai puhdistaa t\xE4m\xE4.",
    changed: "Kuittaa vaihdetuksi",
    cleaned: "Kuittaa puhdistetuksi",
    done: "Kuittaa tehdyksi"
  },
  editor: {
    layout: "Asettelu",
    layout_helper: "T\xE4ysi n\xE4ytt\xE4\xE4 kartan, huoneet ja asetukset. Tiiviiss\xE4 on vain tila, ongelmat ja painikkeet. Rivi on yksi ainoa rivi, joka avaa koko kortin.",
    layout_full: "T\xE4ysi",
    layout_compact: "Tiivis",
    layout_line: "Rivi",
    name: "Nimi",
    name_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 nimen\xE4 n\xE4ytet\xE4\xE4n laitteen nimi. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, nimi piilotetaan. Piilotetun nimen tilalla n\xE4ytet\xE4\xE4n imurin tila.",
    icon_mode: "Kuvake",
    icon_mode_auto: "Automaattinen",
    icon_mode_custom: "Oma",
    icon: "Oma kuvake",
    icon_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 kuvaketta ei n\xE4ytet\xE4",
    icon_color: "V\xE4rit\xE4 kuvake tilan mukaan",
    entity: "Robotti-imuri",
    entities: "Entiteetit",
    entities_helper: "Kortti yritt\xE4\xE4 l\xF6yt\xE4\xE4 n\xE4m\xE4 imurin laitteesta automaattisesti. Valitse toinen entiteetti tai tyhjenn\xE4 kentt\xE4, jos valinta on v\xE4\xE4r\xE4.",
    shown: "N\xE4ytett\xE4v\xE4t tiedot",
    shown_map: "Kartta",
    shown_rooms: "Siivottavat huoneet",
    shown_details: "Viimeisin ja k\xE4ynniss\xE4 oleva siivous",
    shown_settings: "Imuteho ja muut asetukset",
    map_rows: "Kartan korkeus rivein\xE4",
    map_rows_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 korkeus m\xE4\xE4r\xE4ytyy kartan muodosta",
    interactions: "Toiminnot",
    tap_action: "Napautus",
    hold_action: "Pitk\xE4 painallus",
    double_tap_action: "Kaksoisnapautus"
  },
  slot: {
    map: "Kartta",
    battery: "Akku",
    room: "Nykyinen huone",
    area: "Siivottu ala",
    time: "Siivousaika",
    last_clean: "Viimeisimm\xE4n siivouksen p\xE4\xE4ttyminen",
    count: "Siivousten m\xE4\xE4r\xE4",
    error: "Vika",
    dock_error: "Telakan vika",
    selects: "Asetukset",
    selects_helper: "Enint\xE4\xE4n kolme valintaa, esimerkiksi vesi ja toistojen m\xE4\xE4r\xE4. Imuteho n\xE4ytet\xE4\xE4n aina.",
    consumables: "Kuluvat osat",
    consumables_helper: "Anturit, jotka kertovat osan j\xE4ljell\xE4 olevan ajan tai osuuden. Kortti ilmoittaa, kun jokin niist\xE4 on nollassa.",
    problems: "Ongelmat",
    problems_helper: "Anturit, jotka ovat p\xE4\xE4ll\xE4, kun jokin on vialla"
  }
};

// src/localize/localize.ts
var FILES = { "./languages/de.json": de_default, "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
function translate(language, key) {
  return translateOwn(language, key) ?? read(LANGUAGES.en, key) ?? key;
}
function translateOwn(language, key) {
  for (const code of languageCodes(language)) {
    const text = read(LANGUAGES[code], key);
    if (text !== void 0) {
      return text;
    }
  }
  return void 0;
}
function languageCodes(language) {
  const tag = (language ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const base = tag.split("-")[0];
  return tag === base ? [base] : [tag, base];
}
function read(table, key) {
  let value = table;
  for (const part of key.split(".")) {
    if (value === null || typeof value !== "object") {
      return void 0;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : void 0;
}
function browserLanguage() {
  return document.documentElement.lang || navigator.language || "en";
}

// src/editor.ts
var DEFAULTS = { layout: "full", icon_color: true };
function sourceSchema(config, text) {
  const custom = iconModeOf(config) === "custom";
  return [
    layoutField(LAYOUTS, text),
    { name: "name", selector: { text: {} } },
    dropdown("icon_mode", ICON_MODES, text),
    ...custom ? [{ name: "icon", selector: { icon: {} } }] : [],
    ...custom && !config.icon ? [] : [{ name: "icon_color", selector: { boolean: {} } }],
    { name: "entity", required: true, selector: { entity: { domain: "vacuum" } } }
  ];
}
function restSchema(config, text) {
  const compact = config.layout === "compact";
  const sized = !compact && !config.hide?.includes("map") && heightStyle(config, "grid") === "";
  return [
    ...compact ? [] : [shownField(PARTS, (part) => text(`editor.shown_${part}`))],
    ...sized ? [{ name: "map_rows", selector: { number: { min: MIN_MAP_ROWS, max: MAX_MAP_ROWS, step: 1, mode: "box" } } }] : [],
    ...config.layout === "line" ? [] : [interactionsSection()]
  ];
}
var FULL_ONLY = ["map", "area", "time", "last_clean", "count", "selects"];
function entitiesSchema(compact) {
  return [
    ...SLOTS.map((slot) => ({ name: slot, selector: { entity: { domain: SLOT_DOMAINS[slot] } } })),
    ...LISTS.map((list) => ({ name: list, selector: { entity: { domain: LIST_DOMAINS[list], multiple: true } } }))
  ].filter(({ name }) => !compact || !FULL_ONLY.includes(name));
}
var VacuumStatusCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:vacuum-status-card", entity: "" };
    this.registry = {};
    this.registryFor = "";
  }
  setConfig(config) {
    this.config = { ...config };
  }
  willUpdate() {
    const { entity } = this.config;
    if (!this.hass || !entity || entity === this.registryFor) return;
    this.registryFor = entity;
    this.registry = {};
    askRegistry(this.hass, entity).then(
      (answer) => {
        if (this.registryFor === entity) this.registry = answer;
      },
      () => {
      }
    );
  }
  render() {
    if (!this.hass) {
      return A;
    }
    const data = { ...DEFAULTS, ...this.config, icon_mode: iconModeOf(this.config), shown: shownOf(PARTS, this.config.hide) };
    const text = (key) => this.text(key);
    const form = (schema) => b2`<ha-form
                .hass=${this.hass}
                .data=${data}
                .schema=${schema}
                .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry) => helperOf(text, entry.name)}
                @value-changed=${this.mainChanged}
            ></ha-form>`;
    return b2`${form(sourceSchema(this.config, text))} ${this.config.entity ? this.entitiesPanel() : A}
        ${form(restSchema(this.config, text))}`;
  }
  /** Each field shows what is used: what was found, what was chosen instead, or nothing when it was turned off. */
  entitiesPanel() {
    const found = findCompanions(this.hass, this.config.entity, this.registry);
    const { slots, selects, consumables, problems } = withChanges(found, this.config);
    return b2`
            <ha-expansion-panel outlined .header=${this.text("editor.entities")} .leftChevron=${true}>
                <ha-icon slot="leading-icon" icon="mdi:format-list-bulleted"></ha-icon>
                <p class="editor-helper">${this.text("editor.entities_helper")}</p>
                <ha-form
                    .hass=${this.hass}
                    .data=${{ ...slots, selects, consumables, problems }}
                    .schema=${entitiesSchema(this.config.layout === "compact")}
                    .computeLabel=${(entry) => this.text(`slot.${entry.name}`)}
                    .computeHelper=${(entry) => this.slotHelper(entry.name)}
                    @value-changed=${(event) => this.entitiesChanged(found, event.detail.value)}
                ></ha-form>
            </ha-expansion-panel>
        `;
  }
  slotHelper(name) {
    const key = `slot.${name}_helper`;
    const helper = this.text(key);
    return helper === key ? void 0 : helper;
  }
  static get styles() {
    return [
      editorHelperStyle,
      i`
                ha-expansion-panel {
                    display: block;
                    margin: 24px 0;
                }
            `
    ];
  }
  mainChanged(event) {
    const { shown: shown2, ...config } = event.detail.value;
    if (config.entity !== this.config.entity) {
      for (const key of ["entities", "name", ...LISTS]) delete config[key];
    }
    if (shown2) {
      const hide = hiddenOf(PARTS, PARTS, shown2, this.config.hide);
      if (hide.length) config.hide = hide;
      else delete config.hide;
    }
    if (config.icon_mode === ICON_MODES[0]) {
      delete config.icon_mode;
      delete config.icon;
    }
    for (const key of ["name", "icon", "map_rows"]) {
      if (config[key] === "" || config[key] === void 0 || config[key] === null) delete config[key];
    }
    for (const [key, value] of Object.entries(DEFAULTS)) {
      if (config[key] === value || config[key] === void 0 || config[key] === null) delete config[key];
    }
    this.fire(config);
  }
  entitiesChanged(found, chosen) {
    const config = { ...this.config };
    const changes = slotChanges(found.slots, chosen, this.config.entities);
    if (Object.keys(changes).length) config.entities = changes;
    else delete config.entities;
    for (const list of LISTS) {
      const entities = (chosen[list] ?? []).slice(0, list === "selects" ? MOST_SELECTS : void 0);
      if (entities.join() === found[list].join()) delete config[list];
      else config[list] = entities;
    }
    this.fire(config);
  }
  fire(config) {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
  }
  text(key) {
    return translate(this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage(), key);
  }
};
__decorateClass([
  n4({ attribute: false })
], VacuumStatusCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], VacuumStatusCardEditor.prototype, "config", 2);
__decorateClass([
  r5()
], VacuumStatusCardEditor.prototype, "registry", 2);
VacuumStatusCardEditor = __decorateClass([
  t3("vacuum-status-card-editor")
], VacuumStatusCardEditor);

// src/fade.ts
var fadeStyles = i`
    .fades {
        --fade-length: min(24px, 25%);
        scroll-padding-block: calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)) var(--fade-length, 24px);
    }

    .fade-top {
        mask-image:
            linear-gradient(
                to bottom,
                #000 var(--fade-top-offset, 0px),
                transparent var(--fade-top-offset, 0px),
                #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px))
            ),
            linear-gradient(#000, #000);
    }

    .fade-bottom {
        mask-image: linear-gradient(to top, transparent, #000 var(--fade-length, 24px)), linear-gradient(#000, #000);
    }

    .fade-top.fade-bottom {
        mask-image:
            linear-gradient(
                to bottom,
                #000 var(--fade-top-offset, 0px),
                transparent var(--fade-top-offset, 0px),
                #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)),
                #000 calc(100% - var(--fade-length, 24px)),
                transparent
            ),
            linear-gradient(#000, #000);
    }

    /*
     * The fade stops short of the part's own scrollbar, which a second layer keeps whole. --look-bar is what the bar
     * takes, from look.ts, and nothing in a card without it.
     */
    .fade-top,
    .fade-bottom {
        mask-size:
            calc(100% - var(--look-bar, 0px)) 100%,
            var(--look-bar, 0px) 100%;
        mask-position:
            0 0,
            100% 0;
        mask-repeat: no-repeat;
    }

    /* Over the card's own scrollbar style, whatever its selector. */
    .scroll-hidden {
        scrollbar-width: none !important;
    }

    .scroll-hidden::-webkit-scrollbar {
        display: none;
    }
`;
function markFade(part) {
  const hidden = part.scrollHeight - part.clientHeight;
  part.classList.toggle("fade-top", hidden > 1 && part.scrollTop > 1);
  part.classList.toggle("fade-bottom", hidden > 1 && hidden - part.scrollTop > 1);
}
var onScroll = (event) => markFade(event.currentTarget);
var ScrollFade = class {
  constructor(host, parts, hidesBar = () => false) {
    this.host = host;
    this.parts = parts;
    this.hidesBar = hidesBar;
    /** Each followed part with the children whose size it watches. */
    this.followed = /* @__PURE__ */ new Map();
    this.resized = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver((entries) => {
      for (const { target } of entries) {
        const part = this.followed.has(target) ? target : target.parentElement;
        if (part && this.followed.has(part)) {
          markFade(part);
        }
      }
    });
    host.addController(this);
  }
  hostConnected() {
    if (this.host.hasUpdated) {
      this.follow();
    }
  }
  hostUpdated() {
    if (this.host.isConnected) {
      this.follow();
    }
  }
  hostDisconnected() {
    for (const part of [...this.followed.keys()]) {
      this.forget(part);
    }
  }
  follow() {
    const hidesBar = this.hidesBar();
    const now = new Set(this.parts());
    for (const part of [...this.followed.keys()]) {
      if (!now.has(part)) {
        this.forget(part);
      }
    }
    for (const part of now) {
      if (!this.followed.has(part)) {
        part.addEventListener("scroll", onScroll, { passive: true });
        this.resized?.observe(part);
      }
      part.classList.add("fades");
      part.classList.toggle("scroll-hidden", hidesBar);
      const before = this.followed.get(part) ?? [];
      const children = [...part.children];
      before.filter((child) => !children.includes(child)).forEach((child) => this.resized?.unobserve(child));
      children.filter((child) => !before.includes(child)).forEach((child) => this.resized?.observe(child));
      this.followed.set(part, children);
      markFade(part);
    }
  }
  forget(part) {
    this.followed.get(part)?.forEach((child) => this.resized?.unobserve(child));
    this.followed.delete(part);
    part.removeEventListener("scroll", onScroll);
    this.resized?.unobserve(part);
    part.classList.remove("fades", "fade-top", "fade-bottom", "scroll-hidden");
  }
};

// src/fit.ts
var SLACK_PX = 0.01;
function pillsAndMarks(widths, room, gap, mark, markGap) {
  let used = 0;
  const ends = widths.map((width, index) => used += width + (index ? gap : 0));
  if (!widths.length || ends.at(-1) <= room + SLACK_PX) return { words: widths.length, marks: 0 };
  for (let words = widths.length - 1; words > 0; words--) {
    const left = room - ends[words - 1] - gap;
    if (left + SLACK_PX >= mark) return { words, marks: marksThatFit(widths.length - words, left, mark, markGap) };
  }
  return { words: 0, marks: marksThatFit(widths.length, room, mark, markGap) };
}
function marksThatFit(count, room, mark, gap) {
  if (!count) return 0;
  return Math.min(count, Math.max(1, Math.floor((room + gap + SLACK_PX) / (mark + gap))));
}

// src/format.ts
var formats = /* @__PURE__ */ new Map();
function kept(key, make) {
  let format = formats.get(key);
  if (!format) {
    format = make();
    formats.set(key, format);
  }
  return format;
}
function dateFormat(language, options) {
  return kept(`date ${language} ${JSON.stringify(options)}`, () => new Intl.DateTimeFormat(language, options));
}
function numberFormat(language, options) {
  return kept(`number ${language} ${JSON.stringify(options)}`, () => new Intl.NumberFormat(language, options));
}
function percentText(value, language) {
  return numberFormat(language, { style: "percent", maximumFractionDigits: 0 }).format(value / 100);
}
var SQUARE_FEET = 10.7639;
function areaText(squareMetres, hass, language) {
  const feet = hass.config?.unit_system?.area === "ft\xB2";
  const value = numberFormat(language, { maximumFractionDigits: 0 }).format(feet ? squareMetres * SQUARE_FEET : squareMetres);
  return `${value}\xA0${feet ? "ft\xB2" : "m\xB2"}`;
}
function durationText(minutes, text) {
  const total = Math.round(minutes);
  return total < 60 ? text("duration.minutes", { minutes: String(total) }) : text("duration.hours", { hours: String(Math.floor(total / 60)), minutes: String(total % 60) });
}
function whenText(time, dayOnly, hass, language, text) {
  const timeZone = hass.locale?.time_zone === "server" ? hass.config?.time_zone : void 0;
  const dayNumber = (value) => {
    const parts = dateFormat("en", { timeZone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(value);
    const part = (type) => Number(parts.find((entry) => entry.type === type)?.value);
    return Date.UTC(part("year"), part("month") - 1, part("day")) / 864e5;
  };
  const daysAgo = dayNumber(Date.now()) - dayNumber(time);
  if (daysAgo > 1) {
    return dateFormat(language, { timeZone, day: "numeric", month: "numeric" }).format(time);
  }
  const day = text(daysAgo === 1 ? "when.yesterday" : "when.today");
  return dayOnly ? day : text("when.format", { day, time: text("when.time", { clock: clockText(time, timeZone, hass, language) }) });
}
function clockText(time, timeZone, hass, language) {
  const format = hass.locale?.time_format;
  const hour12 = format === "12" ? true : format === "24" ? false : format === "system" ? dateFormat(void 0, { hour: "numeric" }).resolvedOptions().hour12 : void 0;
  return dateFormat(language, { timeZone, hour: "numeric", minute: "2-digit", hour12 }).format(time);
}
var canvas;
function textWidth(text, font) {
  canvas ?? (canvas = document.createElement("canvas").getContext("2d"));
  if (!canvas?.measureText) {
    return text.length * parseFloat(/([\d.]+)px/.exec(font)?.[1] ?? "12") * 0.55;
  }
  canvas.font = font;
  return canvas.measureText(text).width;
}

// src/look.ts
var lookHeader = /* @__PURE__ */ (() => i`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();
var lookScroll = /* @__PURE__ */ (() => i`
    .look-scroll {
        overflow-y: auto;
        scrollbar-gutter: stable;
        scrollbar-color: auto;
        --look-before-bar: max(4px, (var(--look-pad, 16px) - var(--look-bar, 0px)) / 2);
        margin-inline-end: calc(-1 * (var(--look-before-bar) + var(--look-bar, 0px)));
        padding-inline-end: var(--look-before-bar);
    }

    .look-scroll::-webkit-scrollbar {
        width: 4px;
    }

    .look-scroll::-webkit-scrollbar-thumb {
        border-radius: 999px;
        background: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
    }

    .look-scroll::-webkit-scrollbar-thumb:hover {
        background: var(--secondary-text-color);
    }

    /* While a fold slides, set by the card on an ancestor, the thumb would change size on every frame. */
    .look-sliding .look-scroll::-webkit-scrollbar-thumb {
        background: transparent;
    }

    @supports not selector(::-webkit-scrollbar) {
        .look-scroll {
            scrollbar-width: thin;
            scrollbar-color: color-mix(in srgb, var(--secondary-text-color) 45%, transparent) transparent;
        }
    }
`)();
function markBar(host, scroller) {
  host.style.setProperty("--look-bar", `${scroller ? scroller.offsetWidth - scroller.clientWidth : 0}px`);
}
var lookPills = /* @__PURE__ */ (() => i`
    .look-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
    }

    .look-pill {
        font: inherit;
        font-size: 12px;
        line-height: 18px;
        border: 1px solid var(--divider-color);
        background: none;
        color: var(--primary-text-color);
        border-radius: 999px;
        padding: 3px 10px;
        white-space: nowrap;
        cursor: pointer;
    }

    .look-pill.on {
        border-color: var(--primary-color);
        color: var(--primary-color);
        background: color-mix(in srgb, var(--primary-color) 12%, transparent);
    }

    .look-pill:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
    }

    @media (hover: hover) {
        .look-pill:not(.on):hover {
            border-color: var(--secondary-text-color);
        }
    }
`)();
var lookPlot = /* @__PURE__ */ (() => i`
    .look-plot {
        position: relative;
        box-sizing: border-box;
        overflow: hidden;
        border: 1px solid var(--plot-border, color-mix(in srgb, var(--secondary-text-color) 22%, transparent));
        border-radius: var(--plot-radius, 7px);
        background: var(--plot-ground, color-mix(in srgb, var(--secondary-text-color) 6%, transparent));
    }

    .look-plate {
        position: absolute;
        padding: 0 3px;
        border-radius: 3px;
        font-size: 10.5px;
        line-height: 15px;
        white-space: nowrap;
        color: var(--secondary-text-color);
        background: color-mix(in srgb, var(--card-background-color, #fff) 85%, transparent);
        pointer-events: none;
    }

    .look-plate.look-legend {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 0 5px;
        font-size: 11px;
        line-height: 18px;
    }

    .look-axis-in {
        position: absolute;
        inset: auto 3px 3px;
        height: 15px;
        pointer-events: none;
    }

    .look-axis-in > .look-plate {
        bottom: 0;
        transform: translateX(-50%);
    }

    .look-axis-in > .look-plate:first-child {
        transform: none;
    }

    .look-axis-in > .look-plate:last-child {
        transform: translateX(-100%);
    }
`)();
var PROBLEM_ICONS = {
  /** Nothing has been chosen in the card's settings yet. */
  setup: "mdi:cog-outline",
  /** What is chosen doesn't exist, or the card can't draw it. */
  missing: "mdi:help-circle-outline",
  /** It exists, but has no data right now. */
  unavailable: "mdi:cloud-off-outline"
};
var IDS_GAP_PX = 6;
var IDS_EDGE_PX = 8;
var lookMessage = /* @__PURE__ */ (() => i`
    .look-message {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        font-size: 13px;
        line-height: 18px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }

    .look-message > ha-icon {
        flex: none;
        display: flex;
    }

    .look-message-text {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .look-header + .look-message:not(.look-middle) {
        margin-top: 8px;
    }

    .look-message.look-middle {
        flex: 1 1 auto;
        box-sizing: border-box;
        justify-content: center;
        text-align: center;
    }

    .look-message.look-middle:not(.look-beside) {
        flex-direction: column;
        gap: 6px;
        --mdc-icon-size: 24px;
    }

    .look-plot > .look-message.look-middle {
        position: absolute;
        inset: 0;
        padding: 0 12px;
    }

    /* Beside its icon the text has one line, and the button after it stays whole. */
    .look-message.look-beside .look-message-text {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .look-message.look-beside .look-message-words {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A 24 px target that leaves the line 18 px high. */
    .look-ids-button {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 24px;
        height: 24px;
        margin: -3px 0;
        padding: 0;
        border: 0;
        border-radius: 50%;
        vertical-align: middle;
        line-height: 0;
        background: none;
        color: inherit;
        cursor: pointer;
        --mdc-icon-size: 16px;
    }

    .look-ids-button ha-icon {
        display: flex;
    }

    .look-ids-button.look-pinned {
        background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
    }

    .look-ids-button:focus-visible {
        outline: 2px solid var(--primary-color);
    }

    @media (hover: hover) {
        .look-ids-button:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
        }
    }

    /* The tooltip's box, in the top layer, where no card clips it. */
    .look-ids {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        max-width: calc(100vw - 16px);
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        text-align: start;
        overflow-wrap: anywhere;
        user-select: text;
    }
`)();
var shownIds;
function hideIds() {
  shownIds?.togglePopover(false);
}
function showIds(button) {
  const popup = button.nextElementSibling;
  popup.togglePopover(true);
  const at = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - IDS_EDGE_PX);
  const above = at.top - IDS_GAP_PX - height;
  popup.style.left = `${Math.max(left, IDS_EDGE_PX)}px`;
  popup.style.top = `${above >= IDS_EDGE_PX ? above : at.bottom + IDS_GAP_PX}px`;
  shownIds = popup;
  window.addEventListener("scroll", hideIds, true);
}
function enterIds(event) {
  const button = event.currentTarget;
  button.popoverTargetElement = button.nextElementSibling;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) showIds(button);
}
function leaveIds(event) {
  const button = event.currentTarget;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) {
    button.nextElementSibling.togglePopover(false);
  }
}
function pinIds(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.classList.toggle("look-pinned")) showIds(button);
  else button.nextElementSibling.togglePopover(false);
}
function closingIds(event) {
  if (event.newState !== "closed") return;
  const popup = event.currentTarget;
  popup.previousElementSibling?.classList.remove("look-pinned");
  if (shownIds === popup) {
    shownIds = void 0;
    window.removeEventListener("scroll", hideIds, true);
  }
}
function idsInfo(ids) {
  return b2`<button
            class="look-ids-button"
            type="button"
            aria-label=${ids.join(", ")}
            @pointerenter=${enterIds}
            @pointerleave=${leaveIds}
            @click=${pinIds}
        >
            <ha-icon icon="mdi:information-outline"></ha-icon>
        </button>
        <div class="look-ids" popover="auto" @beforetoggle=${closingIds} @click=${(event) => event.stopPropagation()}>
            ${ids.map((id) => b2`<div>${id}</div>`)}
        </div>`;
}
function message(classes, icon, text, ids) {
  return b2`<div class="look-message ${classes}">
        <ha-icon icon=${icon}></ha-icon>
        <div class="look-message-text">
            <span class="look-message-words" title=${classes.includes("look-beside") ? text : A}>${text}</span>
            ${ids.length ? idsInfo(ids) : A}
        </div>
    </div>`;
}
function problem(kind, text, { ids = [], beside = false } = {}) {
  return message(beside ? "look-middle look-beside" : "look-middle", PROBLEM_ICONS[kind], text, ids);
}
var DIALOG_MIN_PX = 320;
var DIALOG_EDGE_PX = 8;
var lookDialog = /* @__PURE__ */ (() => i`
    .look-dialog {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        flex-direction: column;
        /* The browser's own limit leaves a dialog narrower than its card in a narrow window. */
        max-width: none;
        max-height: min(70vh, 480px);
        border: 1px solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
        border-radius: var(--ha-card-border-radius, 12px);
        background:
            linear-gradient(
                var(--ha-card-background, var(--card-background-color, #fff)),
                var(--ha-card-background, var(--card-background-color, #fff))
            ),
            var(--primary-background-color, #fff);
        color: var(--primary-text-color);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
        animation: look-dialog-in var(--ha-animation-duration-normal, 250ms) ease;
    }

    .look-dialog[open] {
        display: flex;
    }

    .look-dialog::backdrop {
        background: rgba(0, 0, 0, 0.2);
    }

    /* A dialog over a whole card dims that card alone. The backdrop stays, clear, as it takes the clicks beside it. */
    .look-dims {
        position: relative;
    }

    .look-dims dialog::backdrop {
        background: none;
    }

    .look-dims:has(dialog:modal)::after {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 10;
        border-radius: inherit;
        background: rgba(0, 0, 0, 0.6);
        animation: look-dim-in var(--ha-animation-duration-normal, 250ms) ease;
    }

    @keyframes look-dim-in {
        from {
            opacity: 0;
        }
    }

    @keyframes look-dialog-in {
        from {
            opacity: 0;
            transform: scale(0.97);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .look-dialog,
        .look-dims:has(dialog:modal)::after {
            animation: none;
        }
    }
`)();
function placeDialog(dialog, line) {
  const box = line.getBoundingClientRect();
  const width = Math.min(Math.max(box.width, DIALOG_MIN_PX), window.innerWidth - 2 * DIALOG_EDGE_PX);
  dialog.style.width = `${width}px`;
  dialog.style.left = `${Math.min(Math.max(box.left, DIALOG_EDGE_PX), window.innerWidth - width - DIALOG_EDGE_PX)}px`;
  const height = dialog.offsetHeight;
  const top = box.top + height <= window.innerHeight - DIALOG_EDGE_PX ? box.top : box.bottom - height;
  dialog.style.top = `${Math.max(top, DIALOG_EDGE_PX)}px`;
}
var pressedBeside = /* @__PURE__ */ new WeakSet();
function closeBeside(event) {
  const dialog = event.currentTarget;
  const { clientX: x2, clientY: y3 } = event;
  const box = dialog.getBoundingClientRect();
  const beside = event.target === dialog && (x2 < box.left || x2 > box.right || y3 < box.top || y3 > box.bottom);
  if (event.type === "pointerdown") {
    pressedBeside[beside ? "add" : "delete"](dialog);
  } else if (beside && pressedBeside.has(dialog)) {
    dialog.close();
  }
}

// src/map.ts
var PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];
var KEYWORD = "ValetudoMap\0\0";
async function valetudoMap(bytes) {
  const view = new DataView(bytes);
  if (bytes.byteLength < PNG_SIGNATURE.length || PNG_SIGNATURE.some((byte, index) => view.getUint8(index) !== byte)) return void 0;
  for (let at = PNG_SIGNATURE.length; at + 12 <= bytes.byteLength; ) {
    const length = view.getUint32(at);
    const start = at + 8;
    if (start + length > bytes.byteLength) return void 0;
    if (ascii(view, at + 4, 4) === "zTXt" && length > KEYWORD.length && ascii(view, start, KEYWORD.length) === KEYWORD) {
      return JSON.parse(await inflate(bytes.slice(start + KEYWORD.length, start + length)));
    }
    at = start + length + 4;
  }
  return void 0;
}
function ascii(view, start, length) {
  return Array.from({ length }, (_2, index) => String.fromCharCode(view.getUint8(start + index))).join("");
}
async function inflate(bytes) {
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate"))).text();
}
var MARGIN = 5;
function runsOf(layer) {
  const pixels = layer.compressedPixels ?? [];
  return Array.from({ length: Math.floor(pixels.length / 3) }, (_2, index) => pixels.slice(index * 3, index * 3 + 3));
}
var FURNITURE_CM = 200;
function filled(runs, most, rows) {
  const whole = [];
  for (const [x2, y3, length] of [...runs].sort((a3, b3) => a3[1] - b3[1] || a3[0] - b3[0])) {
    const last = whole.at(-1);
    const end = last?.[1] === y3 ? last[0] + last[2] : -Infinity;
    const empty = x2 - end <= most && !rows.get(y3)?.some(([from, , width]) => from < x2 && from + width > end);
    if (last && empty) last[2] = x2 + length - last[0];
    else whole.push([x2, y3, length]);
  }
  return whole;
}
function shapeOf(map) {
  const layers = map.layers.map((layer) => ({ ...layer, runs: runsOf(layer) }));
  const rooms = layers.filter((layer) => layer.type === "segment" && layer.runs.length);
  const floors = layers.filter((layer) => layer.type === "floor" && layer.runs.length);
  const ground = (rooms.length ? rooms : floors).flatMap((layer) => layer.runs);
  if (!ground.length) return void 0;
  let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x2, y3, length] of ground) {
    left = Math.min(left, x2);
    top = Math.min(top, y3);
    right = Math.max(right, x2 + length);
    bottom = Math.max(bottom, y3 + 1);
  }
  left -= MARGIN;
  top -= MARGIN;
  const width = right + MARGIN - left;
  const height = bottom + MARGIN - top;
  const rows = /* @__PURE__ */ new Map();
  for (const run of rooms.flatMap((room) => room.runs)) rows.set(run[1], [...rows.get(run[1]) ?? [], run]);
  const pathOf = (runs) => runs.map(([x2, y3, length]) => {
    const from = Math.max(x2 - left, 0);
    const to = Math.min(x2 + length - left, width);
    const row = y3 - top;
    return row >= 0 && row < height && from < to ? `M${from} ${row}h${to - from}v1h${from - to}z` : "";
  }).join("");
  const point = (type) => {
    const points = map.entities.find((entity) => entity.type === type)?.points ?? [];
    return points.length < 2 ? void 0 : { x: points[0] / map.pixelSize - left, y: points[1] / map.pixelSize - top };
  };
  const robot = point("robot_position");
  const track = map.entities.filter((entity) => entity.type === "path").flatMap((entity) => entity.points);
  const at = robot && [Math.floor(robot.x + left), Math.floor(robot.y + top)];
  const robotRoom = at && rooms.find((room) => room.runs.some(([x2, y3, length]) => y3 === at[1] && x2 <= at[0] && at[0] < x2 + length));
  return {
    width,
    height,
    rooms: rooms.map(({ metaData, runs }) => {
      const middle = middleOf(runs);
      const pixels = runs.reduce((sum, [, , length]) => sum + length, 0);
      return {
        id: String(metaData.segmentId),
        name: metaData.name ?? "",
        area: (metaData.area ?? pixels * map.pixelSize ** 2) / 1e4,
        width: runs.reduce((most, [x2, , length]) => Math.max(most, x2 + length), 0) - runs.reduce((least, [x2]) => Math.min(least, x2), Infinity),
        path: pathOf(runs),
        press: pathOf(filled(runs, FURNITURE_CM / map.pixelSize, rows)),
        x: middle.x - left,
        y: middle.y - top
      };
    }),
    floor: pathOf(floors.flatMap((layer) => layer.runs)),
    walls: pathOf(layers.filter((layer) => layer.type === "wall").flatMap((layer) => layer.runs)),
    track: Array.from(
      { length: Math.floor(track.length / 2) },
      (_2, index) => [track[index * 2] / map.pixelSize - left, track[index * 2 + 1] / map.pixelSize - top].map((value) => value.toFixed(1)).join()
    ).join(" "),
    dock: point("charger_location"),
    robot,
    robotRoom: robotRoom ? String(robotRoom.metaData.segmentId) : void 0
  };
}
function middleOf(runs) {
  const left = runs.reduce((least, [x3]) => Math.min(least, x3), Infinity) - 1;
  const top = runs.reduce((least, [, y4]) => Math.min(least, y4), Infinity) - 1;
  const width = runs.reduce((most, [x3, , length]) => Math.max(most, x3 + length), 0) - left + 1;
  const height = runs.reduce((most, [, y4]) => Math.max(most, y4 + 1), 0) - top + 1;
  const depths = new Int16Array(width * height);
  for (const [x3, y4, length] of runs) {
    const start = (y4 - top) * width + x3 - left;
    depths.fill(-1, start, start + length);
  }
  const pixels = [];
  depths.forEach((depth, pixel) => depth && pixels.push(pixel));
  const steps = [1, -1, width, -width];
  let edge = pixels.filter((pixel) => steps.some((step) => depths[pixel + step] === 0));
  edge.forEach((pixel) => depths[pixel] = 1);
  let deepest = 1;
  while (edge.length) {
    const inner = [];
    for (const pixel of edge) {
      for (const step of steps) {
        if (depths[pixel + step] !== -1) continue;
        depths[pixel + step] = deepest + 1;
        inner.push(pixel + step);
      }
    }
    if (inner.length) deepest++;
    edge = inner;
  }
  const best = pixels.filter((pixel) => depths[pixel] >= deepest * 0.85);
  const columns = best.map((pixel) => pixel % width);
  const rows = best.map((pixel) => Math.floor(pixel / width));
  const x2 = columns.reduce((sum, value) => sum + value, 0) / best.length;
  const y3 = rows.reduce((sum, value) => sum + value, 0) / best.length;
  const off = (index) => Math.hypot(columns[index] - x2, rows[index] - y3);
  const nearest = best.reduce((least, _2, index) => off(index) < off(least) ? index : least, 0);
  return { x: columns[nearest] + left + 0.5, y: rows[nearest] + top + 0.5 };
}
var LABEL_PX = 13;
var LABEL_GAP_PX = 4;
var DOCK_PX = { width: 20, height: 18 };
var LABEL_SHIFTS = [0, -7, 7, -13, 13, -16, 16];
var LABEL_OVER = { share: 1.9, px: 14 };
function labelsOf(shape, names, scale, measure) {
  const taken = [];
  if (shape.dock) taken.push({ x: shape.dock.x * scale, y: shape.dock.y * scale, ...DOCK_PX });
  const labels = [];
  for (const room of [...shape.rooms].sort((a3, b3) => b3.area - a3.area)) {
    const name = names.get(room.id) ?? room.name;
    if (!name) continue;
    const width = measure(name);
    if (width > shape.width * scale || width > room.width * scale * LABEL_OVER.share + LABEL_OVER.px) continue;
    const x2 = Math.min(shape.width * scale - width / 2, Math.max(width / 2, room.x * scale));
    for (const shift of LABEL_SHIFTS) {
      const y3 = room.y * scale + shift;
      const free = y3 >= LABEL_PX / 2 && y3 <= shape.height * scale - LABEL_PX / 2 && taken.every(
        (other) => Math.abs(other.x - x2) >= (other.width + width) / 2 + LABEL_GAP_PX || Math.abs(other.y - y3) >= (other.height + LABEL_PX) / 2
      );
      if (!free) continue;
      taken.push({ x: x2, y: y3, width, height: LABEL_PX });
      labels.push({ id: room.id, name, x: x2, y: y3 });
      break;
    }
  }
  return labels;
}

// src/map-source.ts
var MapSource = class {
  constructor(changed) {
    this.changed = changed;
    /** Whether the last read failed, or its picture held nothing to show. */
    this.failed = false;
    this.reading = false;
    /** Whether something changed while a map was being read, so it is read once more. */
    this.again = false;
    /** Whether the card is off the page, which it may never come back to. */
    this.paused = false;
  }
  /**
   * Follows an entity's picture. It is read when the entity's state changes, which for an image is its time, when the
   * robot's does, and from a camera every few seconds while the robot is `moving`.
   */
  follow(entity, robotState, moving) {
    this.paused = false;
    if (entity?.entity_id !== this.entity?.entity_id) {
      this.drop();
    }
    this.entity = entity;
    const polls = !!entity && moving && entity.entity_id.startsWith("camera.");
    if (polls && this.timer === void 0) {
      this.timer = setInterval(() => void this.read(), MAP_POLL_MS);
    } else if (!polls) {
      this.stop();
    }
    const key = entity && `${entity.entity_id}|${entity.state}|${robotState}`;
    if (key !== this.readFor) {
      this.readFor = key;
      void this.read();
    }
  }
  /** Off the page nothing is read, and no picture is kept in memory. The next `follow` reads the map again. */
  pause() {
    this.stop();
    this.readFor = void 0;
    this.paused = true;
    if (this.map && "picture" in this.map) {
      this.release();
      this.map = void 0;
    }
  }
  /** Reads a map that couldn't be read once more. */
  retry() {
    if (this.failed) void this.read();
  }
  /** Reads the map now, or right after the read under way. A hidden page reads nothing. */
  async read() {
    const entity = this.entity;
    const address = entity?.attributes.entity_picture;
    if (!entity || this.paused || document.visibilityState === "hidden") {
      return;
    }
    if (this.reading) {
      this.again = true;
      return;
    }
    this.again = false;
    this.reading = true;
    let map;
    try {
      const response = address ? await fetch(address, { cache: "no-store" }) : void 0;
      if (response?.ok) {
        const picture = await response.blob();
        const drawn = await valetudoMap(await picture.arrayBuffer());
        const shape = drawn && shapeOf(drawn);
        map = shape ? { shape } : drawn ? void 0 : { picture: URL.createObjectURL(picture) };
      }
    } catch {
    }
    this.reading = false;
    if (this.paused || entity.entity_id !== this.entity?.entity_id) {
      if (map && "picture" in map) URL.revokeObjectURL(map.picture);
      void this.read();
      return;
    }
    this.failed = !map;
    if (map) {
      this.release();
      this.map = map;
    }
    this.changed();
    if (this.again) void this.read();
  }
  stop() {
    clearInterval(this.timer);
    this.timer = void 0;
  }
  drop() {
    this.stop();
    this.release();
    this.map = void 0;
    this.failed = false;
    this.readFor = void 0;
  }
  release() {
    if (this.map && "picture" in this.map) URL.revokeObjectURL(this.map.picture);
  }
};

// src/popup.ts
var GAP_PX = 6;
var EDGE_PX = 8;
var shown;
function hideShown() {
  shown?.togglePopover(false);
}
function popupOf(button) {
  return button.nextElementSibling;
}
function show(button) {
  const popup = popupOf(button);
  popup.togglePopover(true);
  const at = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - EDGE_PX);
  const below = at.bottom + GAP_PX;
  popup.style.left = `${Math.max(left, EDGE_PX)}px`;
  popup.style.top = `${below + height <= window.innerHeight - EDGE_PX ? below : Math.max(at.top - GAP_PX - height, EDGE_PX)}px`;
  shown = popup;
  window.addEventListener("scroll", hideShown, true);
}
function enterPopup(event) {
  const button = event.currentTarget;
  button.popoverTargetElement = popupOf(button);
  if (event.pointerType === "mouse" && !button.classList.contains("open")) show(button);
}
function leavePopup(event) {
  const button = event.currentTarget;
  if (event.pointerType === "mouse" && !button.classList.contains("open")) popupOf(button).togglePopover(false);
}
function pinPopup(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.classList.toggle("open")) show(button);
  else popupOf(button).togglePopover(false);
}
function closingPopup(event) {
  if (event.newState !== "closed") return;
  const popup = event.currentTarget;
  popup.previousElementSibling?.classList.remove("open");
  if (shown === popup) {
    shown = void 0;
    window.removeEventListener("scroll", hideShown, true);
  }
}

// src/words.ts
var EMPTY = /* @__PURE__ */ new Set(["", "unknown", "unavailable", "none", "null"]);
function isEmpty(state) {
  return EMPTY.has(state.toLowerCase());
}
var NO_ERROR = /* @__PURE__ */ new Set(["no error", "no_error", "ok", "0"]);
var SPEEDS = [
  "off",
  "min",
  "low",
  "medium",
  "high",
  "max",
  "turbo",
  "quiet",
  "silent",
  "gentle",
  "standard",
  "normal",
  "balanced",
  "strong",
  "auto",
  "eco"
];
function speedKey(speed) {
  const word = speed.trim().toLowerCase();
  return SPEEDS.includes(word) ? `speed.${word}` : void 0;
}
function plainWord(word) {
  const text = word.replace(/_/g, " ").trim();
  return text.charAt(0).toLocaleUpperCase() + text.slice(1);
}
function offFirst(speeds) {
  const isOff = (speed) => speed.toLowerCase() === "off";
  return [...speeds.filter(isOff), ...speeds.filter((speed) => !isOff(speed))];
}
var SPEED_ICONS = ["mdi:fan-speed-1", "mdi:fan-speed-2", "mdi:fan-speed-3", "mdi:fan"];
function speedIcons(speeds) {
  let place = 0;
  return speeds.map((speed) => {
    if (speed.toLowerCase() === "off") return "mdi:fan-off";
    if (speed.toLowerCase() === "auto") return "mdi:fan-auto";
    return SPEED_ICONS[Math.min(place++, SPEED_ICONS.length - 1)];
  });
}

// src/robot.ts
function isOut(state) {
  return ["cleaning", "paused", "returning", "error"].includes(state);
}
function isMoving(state) {
  return state === "cleaning" || state === "returning";
}
function mainAction(state, features) {
  if (isMoving(state)) {
    if (features & FEATURE_PAUSE) return "pause";
    if (features & FEATURE_STOP) return "stop";
    return state === "cleaning" && features & FEATURE_RETURN_HOME ? "dock" : void 0;
  }
  if (!(features & FEATURE_START)) return void 0;
  return isOut(state) ? "continue" : "start";
}
function numberOf(entity) {
  if (!entity || isEmpty(entity.state)) {
    return null;
  }
  const value = Number(entity.state);
  return Number.isFinite(value) ? value : null;
}
function converted(entity, factors, usual) {
  const value = numberOf(entity);
  const factor = factors[String(entity?.attributes.unit_of_measurement ?? usual)];
  return value === null || factor === void 0 ? null : value * factor;
}
function minutesOf(entity) {
  return converted(entity, { s: 1 / 60, min: 1, h: 60, d: 1440 }, "min");
}
function squareMetresOf(entity) {
  return converted(entity, { "cm\xB2": 1e-4, "m\xB2": 1, "in\xB2": 64516e-8, "ft\xB2": 0.09290304, "yd\xB2": 0.83612736 }, "m\xB2");
}
function lastCleanInHistory(rows) {
  for (let index = rows.length - 1; index > 0; index--) {
    if (rows[index - 1].s === "cleaning" && rows[index].s !== "cleaning") {
      return { end: (rows[index].lc ?? rows[index].lu) * 1e3, dayOnly: false };
    }
  }
  return rows.length ? { since: rows[0].lu * 1e3 } : void 0;
}
function lastCleanInStatistics(days) {
  const last = days.filter((day) => (day.change ?? 0) > 0).at(-1);
  return last && { end: last.start, dayOnly: true };
}
var DOCK_PROBLEMS = { water_empty: "clean_water", waste_water_tank_full: "dirty_water" };
var DOCK_STATES = ["idle", "pause", "emptying", "cleaning", "drying"];
var TANK_PROBLEMS = ["empty", "full", "missing"];
var PROBLEM_ICONS2 = {
  clean_water: "mdi:water-alert-outline",
  dirty_water: "mdi:water-alert",
  detergent: "mdi:bottle-tonic-outline",
  dustbin: "mdi:delete-alert-outline",
  dust_bag: "mdi:delete-alert-outline",
  other: "mdi:alert-outline"
};
var PART_ICONS = {
  main_brush: "mdi:broom",
  side_brush: "mdi:broom",
  filter: "mdi:air-filter",
  sensors: "mdi:broom",
  mop: "mdi:square-rounded-outline",
  dust_bag: "mdi:delete-alert-outline",
  other: "mdi:wrench-outline"
};
function errorText(entity, hass) {
  const description = entity.attributes.description;
  const text = typeof description === "string" && description ? description : hass.formatEntityState(entity);
  return text.charAt(0).toLocaleUpperCase() + text.slice(1);
}
function isError(entity) {
  return !!entity && !isEmpty(entity.state) && !NO_ERROR.has(entity.state.toLowerCase());
}
function noticesOf(hass, vacuum, companions, name, text) {
  const notices = [];
  const slot = (key) => hass.states[companions.slots[key] ?? ""];
  const error = slot("error");
  if (vacuum.state === "error" || isError(error)) {
    notices.push({
      id: "error",
      level: "error",
      icon: "mdi:alert-circle-outline",
      label: text("notice.error"),
      text: isError(error) ? errorText(error, hass) : text("notice.error_text")
    });
  }
  const problems = companions.problems.flatMap((id) => {
    const entity = hass.states[id];
    const kind = companions.kinds[id] ?? "other";
    if (!entity || !(entity.state === "on" || TANK_PROBLEMS.includes(entity.state))) return [];
    const missing = entity.state === "missing";
    const label = kind === "other" ? name(entity) : text(missing ? `problem.${kind}_missing` : `problem.${kind}`);
    const say = kind === "other" ? "problem.other_text" : missing ? "problem.missing_text" : `problem.${kind}_text`;
    return [{ id, level: "warning", icon: PROBLEM_ICONS2[kind], label, text: text(say) }];
  });
  const dock = slot("dock_error");
  if (isError(dock) && !DOCK_STATES.includes(dock.state)) {
    const same = DOCK_PROBLEMS[dock.state];
    const told = same && companions.problems.some((id) => companions.kinds[id] === same && hass.states[id]?.state === "on");
    if (!told) {
      notices.push({
        id: "dock_error",
        level: "error",
        icon: "mdi:home-alert-outline",
        label: text("notice.dock_error"),
        text: dock.state === "error" ? text("notice.dock_error_text") : errorText(dock, hass)
      });
    }
  }
  notices.push(...problems);
  for (const id of companions.consumables) {
    const entity = hass.states[id];
    const left = numberOf(entity);
    if (!entity || left === null || left > 0) continue;
    const kind = companions.parts[id] ?? "other";
    const cleaned = kind === "sensors";
    const reset = companions.resets[id];
    notices.push({
      id,
      level: "warning",
      icon: PART_ICONS[kind],
      label: kind === "other" ? name(entity) : text(`part.${kind}`),
      text: text(cleaned ? "part.sensors_text" : kind === "other" ? "part.other_text" : "part.text"),
      reset: reset && hass.states[reset] ? { entity: reset, label: text(cleaned ? "part.cleaned" : kind === "other" ? "part.done" : "part.changed") } : void 0
    });
  }
  return notices;
}

// src/size.ts
var ROWS = { compact: 2, line: 1 };
var MIN_COLUMNS = 9;
var NARROW_PX = 400;
var GAP_PX2 = 10;
var MAP_SHAPE = { least: 0.4, most: 0.9 };
var MAP_SQUEEZE = 0.09;
var LEAST_MAP_PX = 96;
var PART_PX = { header: 46, rooms: 26, details: 20, tray: 42, menus: 39, buttons: 36 };
function isHeld(config, layout) {
  return heightStyle(config, layout) !== "";
}
function mapHeight(config, width, shape) {
  if (config.map_rows) return rowsHeight(config.map_rows);
  return width * Math.min(MAP_SHAPE.most, Math.max(MAP_SHAPE.least, shape));
}
function filledMap(config, rest, map) {
  const card = wholeRows(rest + map * (config.map_rows ? 1 : 1 - MAP_SQUEEZE) - 0.01);
  return { card, map: card - rest };
}
function leastRows(shown2) {
  const parts = [
    PART_PX.header,
    ...shown2.map ? [LEAST_MAP_PX] : [],
    ...shown2.rooms ? [PART_PX.rooms] : [],
    ...shown2.details ? [PART_PX.details] : [],
    ...shown2.settings ? [PART_PX.tray + (shown2.settings > 2 ? PART_PX.menus : 0)] : [],
    PART_PX.buttons
  ];
  const content = parts.reduce((sum, height) => sum + height, 0) + (parts.length - 1) * GAP_PX2 + 2 * 12 + 2;
  return Math.ceil((content + 8) / 64);
}

// src/styles.ts
var styles = i`
    ha-card {
        box-sizing: border-box;
        /* ha-card's own transition covers every property, so the card would change size slowly. */
        transition: none;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 10px;
        position: relative;
        padding: 16px;
        --look-pad: 16px;
        container-type: inline-size;
        font-variant-numeric: tabular-nums;
    }

    ha-card.narrow {
        padding: 12px;
        --look-pad: 12px;
    }

    ha-card.compact {
        gap: 4px;
        padding-block: 12px;
    }

    button {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        padding: 0;
        cursor: pointer;
        text-align: inherit;
    }

    button:disabled,
    select:disabled {
        cursor: default;
    }

    button:focus-visible,
    .menu:has(select:focus-visible) {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
    }

    ha-icon,
    ha-state-icon {
        flex: none;
        display: flex;
    }

    .info {
        --state: var(--info-color, #039be5);
    }

    .error {
        --state: var(--error-color, #db4437);
    }

    .warning {
        --state: var(--warning-color, #ffa600);
    }

    /* The header: the disc, the name over the state, and what is wrong at its right. */
    .head {
        flex: none;
        display: flex;
        align-items: flex-start;
        gap: 8px;
        height: 46px;
        min-width: 0;
    }

    .look-disc {
        --look-state: var(--state);
    }

    .texts {
        flex: 1 1 0;
        min-width: 0;
    }

    /* The name shares the disc's centre line, as every card's title does. */
    .head .texts {
        padding-top: 4px;
    }

    .head .state {
        margin-top: 2px;
    }

    .texts > * {
        display: block;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .state {
        font-size: 12px;
        line-height: 16px;
        color: var(--state, var(--secondary-text-color));
    }

    /* The state in a hidden name's place. */
    .toned {
        color: var(--state, inherit);
    }

    /* A hold on a touch screen would otherwise select the text. */
    .acts {
        user-select: none;
        -webkit-touch-callout: none;
    }

    /* Pills that open a popup, as wide as their words where the header has the room, and marks where it hasn't. */
    .marks {
        flex: none;
        display: flex;
        align-items: center;
        gap: 6px;
        height: 32px;
    }

    .pill {
        position: relative;
        display: flex;
        align-items: center;
        gap: 4px;
        box-sizing: border-box;
        height: 26px;
        padding: 3px 10px 3px 8px;
        border: 1px solid transparent;
        border-radius: 999px;
        font-size: 12px;
        line-height: 18px;
        white-space: nowrap;
        color: var(--primary-text-color);
        background: color-mix(in srgb, var(--state) 15%, transparent);
        --mdc-icon-size: 16px;
    }

    .pill ha-icon {
        color: var(--state);
    }

    .pill.mark {
        justify-content: center;
        width: 24px;
        height: 24px;
        padding: 0;
    }

    .pill.open {
        border-color: var(--state);
    }

    .badge {
        position: absolute;
        top: -4px;
        right: -5px;
        min-width: 15px;
        height: 15px;
        box-sizing: border-box;
        padding: 0 3px;
        border-radius: 999px;
        font-size: 11px;
        line-height: 15px;
        font-weight: 700;
        text-align: center;
        color: var(--ha-card-background, var(--card-background-color, #fff));
        background: var(--state);
    }

    .popup {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        width: max-content;
        max-width: min(270px, calc(100vw - 16px));
        padding: 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        pointer-events: none;
    }

    .open + .popup {
        pointer-events: auto;
    }

    .block + .block {
        margin-top: 8px;
    }

    .block-title {
        display: flex;
        align-items: center;
        gap: 4px;
        margin-bottom: 4px;
        font-weight: 600;
        --mdc-icon-size: 13px;
    }

    .block-title ha-icon {
        color: var(--state);
    }

    .block-text {
        white-space: pre-line;
        overflow-wrap: anywhere;
    }

    .block-buttons {
        display: flex;
        justify-content: flex-end;
        margin-top: 6px;
    }

    .reset {
        padding: 1px 8px;
        border: 1px solid var(--divider-color);
        border-radius: 999px;
    }

    /* The map, in a chart's frame. */
    .map {
        flex: none;
        display: grid;
        place-items: center;
        --plot-ground: color-mix(in srgb, var(--secondary-text-color) 5%, transparent);
    }

    .held .map {
        flex: 1 1 0;
        min-height: 96px;
    }

    .away .map > * {
        opacity: 0.4;
    }

    .drawing {
        position: relative;
    }

    .drawing svg {
        display: block;
        width: 100%;
        height: 100%;
        overflow: visible;
    }

    .map img {
        display: block;
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: contain;
    }

    .floor {
        fill: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
    }

    .room path {
        fill: color-mix(in srgb, var(--secondary-text-color) 24%, transparent);
    }

    .room path.press,
    .room circle {
        fill: transparent;
        stroke: none;
    }

    .room:nth-child(even) path:not(.press) {
        fill: color-mix(in srgb, var(--secondary-text-color) 32%, transparent);
    }

    .room[role] {
        cursor: pointer;
        outline: none;
    }

    .room.on path:not(.press) {
        fill: color-mix(in srgb, var(--primary-color) 48%, transparent);
    }

    .room:focus-visible path:not(.press) {
        stroke: var(--primary-color);
        stroke-width: 2px;
        vector-effect: non-scaling-stroke;
    }

    .walls {
        fill: color-mix(in srgb, var(--secondary-text-color) 75%, transparent);
        pointer-events: none;
    }

    .track {
        fill: none;
        stroke: var(--primary-text-color);
        stroke-opacity: 0.55;
        stroke-width: 1px;
        vector-effect: non-scaling-stroke;
        pointer-events: none;
    }

    .label,
    .place {
        position: absolute;
        transform: translate(-50%, -50%);
        pointer-events: none;
    }

    .label {
        font-size: 11px;
        line-height: 13px;
        white-space: nowrap;
        text-shadow:
            0 0 3px var(--card-background-color, #fff),
            0 0 3px var(--card-background-color, #fff);
    }

    .label.unlinked {
        color: var(--secondary-text-color);
    }

    .place {
        display: grid;
        place-items: center;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        color: var(--card-background-color, #fff);
        background: var(--primary-text-color);
        box-shadow: 0 0 0 2px var(--card-background-color, #fff);
        --mdc-icon-size: 14px;
    }

    .place.dock {
        width: 16px;
        height: 16px;
        background: var(--success-color, #43a047);
        --mdc-icon-size: 12px;
    }

    /* The rooms as pills, which scroll in a card held to a height. */
    .rooms {
        flex: none;
    }

    /* With room for the focus rings, which the scroller would cut. */
    .held .rooms {
        flex: 0 1 auto;
        min-height: 32px;
        box-sizing: border-box;
        margin-block: -3px;
        margin-inline-start: -3px;
        padding-block: 3px;
        padding-inline-start: 3px;
    }

    .look-pill:disabled {
        opacity: 0.5;
    }

    .details {
        flex: none;
        height: 20px;
        font-size: 13px;
        line-height: 20px;
        color: var(--secondary-text-color);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* The settings: a tray of buttons for the suction, or of menus. */
    .tray {
        flex: none;
        display: grid;
        grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
        gap: 3px;
        padding: 3px;
        border-radius: 10px;
        background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
    }

    /* A third menu under two has their row's width. */
    .pairs .menu:last-child:nth-child(odd) {
        grid-column: 1 / -1;
    }

    .speed {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        height: 36px;
        border-radius: 8px;
        font-size: 12px;
        line-height: 16px;
        white-space: nowrap;
        color: var(--secondary-text-color);
        --mdc-icon-size: 18px;
    }

    .speed.on {
        color: var(--primary-color);
        font-weight: 500;
        background: color-mix(in srgb, var(--primary-color) 14%, transparent);
    }

    .menu {
        position: relative;
        display: grid;
        grid-template-columns: minmax(0, 1fr) 16px;
        align-items: center;
        gap: 4px;
        height: 36px;
        padding: 0 6px 0 10px;
        border-radius: 8px;
        --mdc-icon-size: 16px;
    }

    .menu ha-icon,
    .menu small {
        color: var(--secondary-text-color);
    }

    .menu small,
    .menu b {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .menu small {
        font-size: 11px;
        line-height: 14px;
    }

    .menu b {
        font-size: 12px;
        line-height: 16px;
        font-weight: 500;
    }

    /* The browser's own menu, over its drawn button. */
    .menu select {
        position: absolute;
        inset: 0;
        width: 100%;
        opacity: 0;
        cursor: pointer;
        font: inherit;
        font-size: 14px;
    }

    .menu option {
        color: var(--primary-text-color);
        background: var(--card-background-color, #fff);
    }

    /* The buttons: the main one a filled pill in the primary colour, the others round, all 36 px. */
    .buttons {
        flex: none;
        display: flex;
        gap: 8px;
        min-width: 0;
    }

    /* A press just outside a button counts too, to the middle of the gap, so a finger has 44 px. */
    .buttons > button {
        position: relative;
    }

    .buttons > button::after {
        content: "";
        position: absolute;
        inset: -4px;
    }

    .main {
        flex: 1 1 auto;
        min-width: 0;
        height: 36px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 0 12px;
        border-radius: 999px;
        font-size: 14px;
        font-weight: 500;
        color: var(--text-primary-color, #fff);
        background: var(--primary-color);
        --mdc-icon-size: 18px;
    }

    .main span {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .round {
        flex: none;
        display: grid;
        place-items: center;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        color: var(--primary-text-color);
        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        --mdc-icon-size: 18px;
    }

    .main:disabled,
    .round:disabled,
    .tray:has(:disabled) {
        opacity: 0.38;
    }

    /* Where the main button is too narrow for its words beside its icon, the icon goes first. */
    @container (max-width: 250px) {
        .main ha-icon {
            display: none;
        }
    }

    /* The line: the disc, the name over the state, a mark and the main button, over a button that opens the whole card. */
    ha-card.line {
        flex-direction: row;
        align-items: center;
        justify-content: flex-start;
        padding: 0 12px;
    }

    .cover {
        position: absolute;
        inset: 0;
        border-radius: inherit;
    }

    .cover:focus-visible {
        outline-offset: -2px;
    }

    .line .look-disc,
    .line .texts {
        pointer-events: none;
    }

    .line .marks,
    .line .round {
        position: relative;
    }

    .line b {
        font-size: 14px;
        line-height: 18px;
        font-weight: 500;
    }

    .line .round {
        width: 32px;
        height: 32px;
        --mdc-icon-size: 18px;
    }

    /* The dialog is as high as the window lets it be, and it is its card's frame. The frame is unset on the card, as the
       dialog's own background reads the same variable. */
    .look-dialog {
        padding: 0;
        max-height: calc(100dvh - 16px);
        overflow: auto;
    }

    .look-dialog > * {
        flex: none;
        width: 100%;
    }

    :host([in-dialog]) ha-card {
        --ha-card-border-width: 0;
        --ha-card-box-shadow: none;
        --ha-card-background: transparent;
    }

    @media (hover: hover) {
        .look-disc.acts:hover {
            background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 30%, transparent);
        }

        .state.acts:hover,
        .toned.acts:hover {
            text-decoration: underline;
        }

        .pill:not(.open):hover,
        .reset:hover {
            border-color: var(--secondary-text-color);
        }

        .room[role]:not(.on):hover path:not(.press) {
            fill: color-mix(in srgb, var(--secondary-text-color) 44%, transparent);
        }

        .look-pill:disabled:hover {
            border-color: var(--divider-color);
        }

        .speed:not(.on):not(:disabled):hover,
        .menu:hover:has(select:not(:disabled)) ha-icon {
            color: var(--primary-text-color);
        }

        .menu:hover:has(select:not(:disabled)),
        .cover:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }

        .main:not(:disabled):hover {
            filter: brightness(1.1);
        }

        .round:not(:disabled):hover {
            background: color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
        }
    }
`;

// src/vacuum-status-card.ts
console.info(
  `%c  VACUUM-STATUS-CARD 
%c  ${CARD_VERSION}    `,
  "color: orange; font-weight: bold; background: black",
  "color: white; font-weight: bold; background: dimgray"
);
var registry = window;
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
  type: "vacuum-status-card",
  name: translate(browserLanguage(), "common.name"),
  description: translate(browserLanguage(), "common.description"),
  documentationURL: "https://github.com/jesmak/vacuum-status-card",
  preview: true
});
var registries = /* @__PURE__ */ new Map();
var drawnMaps = /* @__PURE__ */ new Set();
var LINE_OPTIONS = ["layout", "rows", "height", "grid_options", "layout_options", "tap_action", "hold_action", "double_tap_action"];
var PILL_PX = 40;
var MARK_PX = 24;
var MARK_GAP_PX = 6;
var MAP_AIR_PX = 5;
var FINGER_PX = 34;
var MOST_SPEED_BUTTONS = 5;
var SPEED_AIR_PX = 10;
var SPEED_ICON_PX = 24;
var MENU_PX = 90;
var PENDING_MS = 5e3;
var EMPTY_ROWS = 3;
var USUAL_SHAPE = 0.6;
var MAIN_ICONS = {
  pause: "mdi:pause",
  stop: "mdi:stop",
  dock: "mdi:home-import-outline",
  continue: "mdi:play",
  start: "mdi:play"
};
var VacuumStatusCard = class extends i4 {
  constructor() {
    super();
    this.registry = {};
    this.picked = [];
    this.width = 0;
    this.font = "sans-serif";
    this.plot = { width: 0, height: 0 };
    /** Settings chosen a moment ago, by their entity, until the robot confirms them. */
    this.pending = /* @__PURE__ */ new Map();
    this.companions = findNothing();
    this.rooms = [];
    this.notices = [];
    /** When the area and the time had last changed when the robot was last seen in. Until they change again, they are the last cleaning's. */
    this.past = {};
    this.map = new MapSource(() => this.requestUpdate());
    this.gestures = new GestureDetector(
      () => this.config,
      (gesture) => this.act(gesture)
    );
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.fit());
    this.pageShown = () => {
      if (document.visibilityState !== "hidden") void this.map.read();
    };
    this.pictureLoaded = (event) => {
      const { naturalWidth, naturalHeight } = event.target;
      if (!naturalWidth) return;
      try {
        localStorage.setItem(`vacuum-status-card.map.${this.companions.slots.map}`, String(naturalHeight / naturalWidth));
      } catch {
      }
      this.fit();
    };
    this.press = () => {
      const { entity } = this.config;
      const action = this.action();
      if (action === "start" && this.picked.length) {
        this.perform("vacuum.clean_area", entity, { cleaning_area_id: this.picked });
      } else if (action) {
        const services = { pause: "pause", stop: "stop", dock: "return_to_base", continue: "start", start: "start" };
        this.perform(`vacuum.${services[action]}`, entity);
      }
    };
    this.openWhole = () => {
      const dialog = this.renderRoot.querySelector(".look-dialog");
      if (!dialog || dialog.open || !this.config) return;
      const inner = document.createElement("vacuum-status-card");
      inner.toggleAttribute("in-dialog", true);
      inner.setConfig(
        Object.fromEntries(Object.entries(this.config).filter(([key]) => !LINE_OPTIONS.includes(key)))
      );
      inner.hass = this.hass;
      this.inner = inner;
      dialog.replaceChildren(inner);
      dialog.showModal();
      this.place();
      this.dialogResizes?.observe(dialog);
      window.addEventListener("resize", this.place);
      window.addEventListener("scroll", this.place, true);
      void inner.updateComplete.then(this.place);
    };
    /** Over the card, where it stays through scrolls and resizes. */
    this.place = () => {
      const dialog = this.renderRoot.querySelector("dialog[open]");
      const card = this.renderRoot.querySelector("ha-card");
      if (dialog && card) placeDialog(dialog, card);
    };
    this.dialogResizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(this.place);
    this.dialogClosed = () => {
      this.stopFollowing();
      this.renderRoot.querySelector(".look-dialog")?.replaceChildren();
      this.inner = void 0;
      this.renderRoot.querySelector(".cover")?.focus();
    };
    /** What the whole card opens, such as the robot's own dialog, takes the place of this one. What it tells the robot doesn't. */
    this.innerActed = (event) => {
      if (event.detail.config.tap_action?.action !== "perform-action") {
        event.currentTarget.close();
      }
    };
    /** A text in the viewer's language, with each `{name}` in it replaced, so a translation can put the value where it reads right. */
    this.text = (key, values = {}) => translate(this.language(), key).replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
    new ScrollFade(this, () => this.renderRoot.querySelectorAll(".rooms.look-scroll"));
  }
  static getConfigElement() {
    return document.createElement("vacuum-status-card-editor");
  }
  /** Offers the first vacuum there is when the card is added from the picker. */
  static getStubConfig(hass) {
    return { entity: Object.keys(hass?.states ?? {}).find((id) => domain(id) === "vacuum") ?? "" };
  }
  setConfig(config) {
    const fail = (key) => {
      throw new Error(translate(browserLanguage(), `common.${key}`));
    };
    if (!config || typeof config.entity !== "string" || config.entity !== "" && domain(config.entity) !== "vacuum") {
      fail("invalid_configuration");
    }
    if (config.layout != null && !LAYOUTS.includes(config.layout)) fail("invalid_layout");
    if (config.icon_mode != null && !ICON_MODES.includes(config.icon_mode)) fail("invalid_icon_mode");
    if (config.icon_color != null && typeof config.icon_color !== "boolean") fail("invalid_icon_color");
    const hide = config.hide;
    if (hide != null && !(Array.isArray(hide) && hide.every((part) => PARTS.includes(part)))) fail("invalid_hide");
    if (LISTS.some((list) => config[list] != null && !Array.isArray(config[list]))) fail("invalid_lists");
    const rows = config.map_rows;
    if (rows != null && !(typeof rows === "number" && rows >= MIN_MAP_ROWS && rows <= MAX_MAP_ROWS)) fail("invalid_map_rows");
    if (!validRows(config, ROWS.compact) || !validHeight(config, ROWS.compact)) fail("invalid_rows");
    this.config = config.name == null ? { ...config } : { ...config, name: String(config.name) };
  }
  getCardSize() {
    const kind = this.kind();
    return kind === "full" ? Math.ceil(rowsHeight(this.mapEntity() ? 7 : 3) / 50) : ROWS[kind];
  }
  /** The full layout follows its content, so its rows are automatic until the layout tab holds it to some. */
  getGridOptions() {
    const kind = this.kind();
    if (!this.isConnected) this.find();
    const columns = { columns: 12, min_columns: MIN_COLUMNS, max_columns: 12 };
    if (kind === "full") return { ...columns, min_rows: leastRows(this.shownParts()) };
    return { ...columns, rows: ROWS[kind], min_rows: ROWS[kind], max_rows: ROWS[kind] };
  }
  // ---- The card's life ----
  connectedCallback() {
    super.connectedCallback();
    this.requestUpdate();
    this.ticker = setInterval(() => {
      this.map.retry();
      this.requestUpdate();
    }, TICK_MS);
    document.addEventListener("visibilitychange", this.pageShown);
    void document.fonts?.ready.then(() => this.requestUpdate());
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this.ticker);
    document.removeEventListener("visibilitychange", this.pageShown);
    this.resizes?.disconnect();
    this.observed = void 0;
    this.gestures.dispose();
    this.map.pause();
    this.stopFollowing();
    this.renderRoot.querySelector("dialog[open]")?.close();
  }
  shouldUpdate(changed) {
    const previous = changed.get("hass");
    if (!this.config || !this.observed || !changed.has("hass") || !previous || changed.size > 1) {
      return true;
    }
    const same = ["entities", "devices", "areas", "locale", "config", "language", "localize", "formatEntityState"];
    if (same.some((key) => previous[key] !== this.hass?.[key])) {
      return true;
    }
    const { slots, resets, selects, consumables, problems, floor = "" } = this.companions;
    const own = [this.config.entity, floor, ...Object.values(slots), ...Object.values(resets), ...selects, ...consumables, ...problems];
    return own.some((id) => previous.states[id] !== this.hass?.states[id]);
  }
  willUpdate(changed) {
    if (!this.hass || !this.config) {
      return;
    }
    const { entity } = this.config;
    if (changed.get("config")?.entity !== entity && changed.has("config")) {
      this.registry = registries.get(entity) ?? {};
      this.registryFor = void 0;
      this.picked = [];
      this.lastClean = void 0;
      this.lastCleanFor = void 0;
      this.past = {};
    }
    const vacuum = this.hass.states[entity];
    this.askRegistry(entity);
    this.find();
    if (vacuum && !this.isAway() && !isOut(vacuum.state)) {
      this.past = { area: this.slotState("area")?.last_changed, time: this.slotState("time")?.last_changed };
    }
    const kept2 = this.picksRooms() ? this.picked.filter((area) => this.rooms.some((room) => room.area === area)) : [];
    if (kept2.length !== this.picked.length) this.picked = kept2;
    this.notices = vacuum ? this.findNotices(vacuum) : [];
    if (this.isConnected) {
      const state = vacuum?.state ?? "";
      this.map.follow(this.kind() === "full" ? this.mapEntity() : void 0, state, isMoving(state));
    }
    if (this.kind() === "full" && this.shows("details")) this.readLastClean(vacuum);
  }
  /** The robot's companion entities and rooms, by what is known of them so far. */
  find() {
    if (!this.hass || !this.config) return;
    const { entity } = this.config;
    const registry2 = this.isConnected ? this.registry : registries.get(entity) ?? {};
    this.companions = withChanges(findCompanions(this.hass, entity, registry2), this.config);
    this.rooms = this.shows("rooms") && this.can(FEATURE_CLEAN_AREA) ? roomsOf(this.hass, registry2[entity]) : [];
  }
  updated() {
    if (this.inner) this.inner.hass = this.hass;
    if (!this.isConnected) return;
    const card = this.renderRoot.querySelector("ha-card") ?? void 0;
    if (card !== this.observed) {
      if (this.observed) this.resizes?.unobserve(this.observed);
      if (card) this.resizes?.observe(card, { box: "border-box" });
      this.observed = card;
    }
    this.fit();
  }
  /**
   * Measures the card, and gives the map its height. A card that follows its content ends on a whole row in a sections
   * view, and what that leaves over goes to the map. Held to a height, the card's styles share it out.
   */
  fit() {
    const card = this.renderRoot.querySelector("ha-card");
    if (!card?.offsetWidth) return;
    const style = getComputedStyle(card);
    this.width = card.offsetWidth;
    this.font = style.fontFamily || this.font;
    if (this.kind() !== "full") return;
    if (!this.vacuum()) {
      card.style.minHeight = this.layout === "grid" && !isHeld(this.config, this.layout) ? `${rowsHeight(EMPTY_ROWS)}px` : "";
      return;
    }
    const plot = card.querySelector(":scope > .map");
    if (isHeld(this.config, this.layout)) {
      card.style.minHeight = "";
      plot?.style.removeProperty("height");
    } else {
      const parts = [...card.querySelectorAll(":scope > .part")];
      const around = [style.paddingTop, style.paddingBottom, style.borderTopWidth, style.borderBottomWidth];
      const rest = parts.reduce((sum, part) => sum + (part === plot ? 0 : part.offsetHeight), 0) + (parts.length - 1) * GAP_PX2 + around.reduce((sum, side) => sum + (parseFloat(side) || 0), 0);
      const natural = plot ? mapHeight(this.config, plot.clientWidth, this.mapShape()) : 0;
      const grid = this.layout === "grid";
      const filled2 = plot && grid ? filledMap(this.config, rest, natural) : { card: wholeRows(rest - 0.01), map: natural };
      card.style.minHeight = grid ? `${filled2.card}px` : "";
      if (plot) plot.style.height = `${Math.floor(filled2.map)}px`;
    }
    markBar(this, card.querySelector(".look-scroll"));
    if (plot && (plot.clientWidth !== this.plot.width || plot.clientHeight !== this.plot.height)) {
      this.plot = { width: plot.clientWidth, height: plot.clientHeight };
    }
  }
  // ---- What the card knows ----
  kind() {
    return this.config?.layout ?? "full";
  }
  shows(part) {
    return !this.config?.hide?.includes(part);
  }
  vacuum() {
    return this.hass?.states[this.config?.entity ?? ""];
  }
  can(feature) {
    return !!(Number(this.vacuum()?.attributes.supported_features ?? 0) & feature);
  }
  isAway() {
    return ["unavailable", "unknown"].includes(this.vacuum()?.state ?? "unavailable");
  }
  action() {
    const vacuum = this.vacuum();
    return vacuum && mainAction(vacuum.state, Number(vacuum.attributes.supported_features ?? 0));
  }
  picksRooms() {
    return this.action() === "start" && !this.isAway();
  }
  slotState(slot) {
    return this.hass?.states[this.companions.slots[slot] ?? ""];
  }
  mapEntity() {
    return this.shows("map") ? this.slotState("map") : void 0;
  }
  /** The map the card draws itself, if it has one. */
  drawn() {
    return this.map.map && "shape" in this.map.map ? this.map.map.shape : void 0;
  }
  /** Whether the rooms are pills: when the card doesn't draw a map to pick them from, nor is about to. */
  hasRoomPills() {
    const map = this.mapEntity();
    if (map && this.drawn()) drawnMaps.add(map.entity_id);
    const reading = !!map && !this.map.map && !this.map.failed && (this.isConnected || drawnMaps.has(map.entity_id));
    return this.rooms.length > 0 && !this.drawn() && !reading;
  }
  speeds() {
    const speeds = this.vacuum()?.attributes.fan_speed_list;
    return this.can(FEATURE_FAN_SPEED) && Array.isArray(speeds) ? offFirst(speeds.map(String)) : [];
  }
  /** The settings' entities that are there and have something to choose from. */
  selects() {
    return this.companions.selects.map((id) => this.hass?.states[id]).filter((entity) => Array.isArray(entity?.attributes.options));
  }
  shownParts() {
    return {
      map: !!this.mapEntity(),
      rooms: this.hasRoomPills(),
      details: this.shows("details"),
      settings: this.shows("settings") ? this.selects().length + (this.speeds().length ? 1 : 0) : 0
    };
  }
  /** The map's height by its width. Until it is read, that of the last one seen in this browser, so the card doesn't jump. */
  mapShape() {
    const drawn = this.drawn();
    const key = `vacuum-status-card.map.${this.companions.slots.map}`;
    try {
      if (drawn) localStorage.setItem(key, String(drawn.height / drawn.width));
      return Number(localStorage.getItem(key)) || USUAL_SHAPE;
    } catch {
      return drawn ? drawn.height / drawn.width : USUAL_SHAPE;
    }
  }
  /** Asks the registry again whenever an entity in it changes, such as when the vacuum's rooms have been linked. */
  askRegistry(entity) {
    const key = this.hass.entities;
    if (!entity || !key || key === this.registryFor) return;
    this.registryFor = key;
    askRegistry(this.hass, entity).then(
      (answer) => {
        registries.set(entity, answer);
        if (this.config?.entity === entity) this.registry = answer;
      },
      () => {
      }
    );
  }
  findNotices(vacuum) {
    const missing = missingEntities(this.hass, this.config);
    const notices = this.isAway() ? [] : noticesOf(this.hass, vacuum, this.companions, (entity) => this.entityName(entity), this.text);
    if (missing.length) {
      notices.push({
        id: "missing",
        level: "warning",
        icon: "mdi:help-circle-outline",
        label: this.text(missing.length === 1 ? "notice.missing_one" : "notice.missing_other", { count: String(missing.length) }),
        text: missing.join("\n")
      });
    }
    return notices;
  }
  /**
   * Finds when the robot last cleaned: from the sensor that tells it, else from its history, else from the statistics
   * of its count of cleanings, which go back further than the history.
   */
  readLastClean(vacuum) {
    const told = Date.parse(this.slotState("last_clean")?.state ?? "");
    if (!Number.isNaN(told)) {
      this.lastClean = { end: told, dayOnly: false };
      this.lastCleanFor = void 0;
      return;
    }
    if (!vacuum) return;
    const count = this.companions.slots.count;
    const key = `${vacuum.entity_id}|${vacuum.state}|${vacuum.last_changed}|${count}`;
    if (key === this.lastCleanFor) return;
    this.lastCleanFor = key;
    this.searchLastClean(vacuum, count).then(
      (found) => {
        if (this.lastCleanFor === key) this.lastClean = found;
      },
      () => {
      }
    );
  }
  async searchLastClean(vacuum, count) {
    const since = (days) => new Date(Date.now() - days * 864e5).toISOString();
    const history = await this.hass.callWS({
      type: "history/history_during_period",
      start_time: since(HISTORY_DAYS),
      entity_ids: [vacuum.entity_id],
      minimal_response: true,
      no_attributes: true,
      significant_changes_only: false
    });
    const rows = [...history[vacuum.entity_id] ?? []];
    if (rows.length && rows.at(-1).s !== vacuum.state) {
      rows.push({ s: vacuum.state, lu: Date.parse(vacuum.last_changed) / 1e3 });
    }
    const recent = lastCleanInHistory(rows);
    if (!count || recent && "end" in recent) return recent;
    const statistics = await this.hass.callWS({
      type: "recorder/statistics_during_period",
      start_time: since(STATISTICS_DAYS),
      statistic_ids: [count],
      period: "day",
      types: ["change"]
    });
    return lastCleanInStatistics(statistics[count] ?? []) ?? recent;
  }
  // ---- Drawing ----
  render() {
    if (!this.hass || !this.config) {
      return A;
    }
    const kind = this.kind();
    const vacuum = this.vacuum();
    const held = kind === "full" && isHeld(this.config, this.layout);
    const classes = [kind, this.width && this.width < NARROW_PX ? "narrow" : "", held ? "held" : "", this.isAway() ? "away" : ""];
    const style = kind === "full" ? heightStyle(this.config, this.layout) : `height: ${rowsHeight(ROWS[kind])}px`;
    return b2`<ha-card class=${classes.filter(Boolean).join(" ")} style=${style} lang=${this.language()}>
            ${!vacuum ? this.noVacuum(kind) : kind === "line" ? this.lineLayout(vacuum) : b2`${this.header(vacuum)} ${kind === "full" ? this.fullParts(vacuum) : A} ${this.buttons()}`}
        </ha-card>`;
  }
  /** The card without a robot to show: none chosen yet, or the one chosen is missing. */
  noVacuum(kind) {
    const { entity, name } = this.config;
    const beside = kind === "line";
    const trouble = entity ? problem("missing", this.text("common.no_entity"), { ids: [entity], beside }) : problem("setup", this.text("common.no_vacuum"), { beside });
    const title = name?.trim() ?? "";
    const disc = this.disc();
    if (beside || !title && disc === A) return trouble;
    return b2`<div class="part look-header">
                ${disc}
                <div class="look-title" title=${title || A}>${title}</div>
            </div>
            ${trouble}`;
  }
  /** The robot's icon, or the user's own, in the state's colour unless the user has turned it off. */
  disc(vacuum) {
    const custom = iconModeOf(this.config) === "custom";
    const icon = this.config.icon;
    if (custom && !icon) return A;
    const picture = custom || !vacuum ? b2`<ha-icon icon=${custom ? icon : DEFAULT_ICON}></ha-icon>` : b2`<ha-state-icon .hass=${this.hass} .stateObj=${vacuum}></ha-state-icon>`;
    const tone = this.config.icon_color === false || !vacuum ? "" : this.tone();
    if (!vacuum || this.kind() === "line") return b2`<span class="look-disc ${tone}">${picture}</span>`;
    return this.opener(`look-disc ${tone}`, this.name(), picture);
  }
  /** A part that stands for the robot and takes the card's actions, or only shows itself when none of them does anything. */
  opener(classes, label, content) {
    if (!hasGestures(this.config)) return b2`<div class=${classes} title=${label}>${content}</div>`;
    const released = () => this.gestures.pointerUp();
    return b2`<button
            class="${classes} acts"
            title=${label}
            aria-label=${label}
            @pointerdown=${(event) => this.gestures.pointerDown(event)}
            @pointerup=${released}
            @pointercancel=${released}
            @pointerleave=${released}
            @click=${() => this.gestures.click()}
        >
            ${content}
        </button>`;
  }
  act(action) {
    const { entity, tap_action, hold_action, double_tap_action } = this.config;
    const config = { entity, tap_action, hold_action, double_tap_action };
    this.dispatchEvent(new CustomEvent("hass-action", { detail: { config, action }, bubbles: true, composed: true }));
  }
  /** On the move in the info colour, an error in the error colour, no answer in the warning colour, anything else neutral. */
  tone() {
    if (this.isAway()) return "warning";
    const state = this.vacuum().state;
    return state === "error" ? "error" : isMoving(state) ? "info" : "";
  }
  /** The state in words, with the room the robot is in, and its battery. */
  stateParts(vacuum) {
    if (this.isAway()) return [this.text("state.unavailable")];
    const word = translateOwn(this.language(), `state.${vacuum.state}`) ?? (this.hass.localize(`component.vacuum.entity_component._.state.${vacuum.state}`) || this.hass.formatEntityState(vacuum));
    const room = vacuum.state === "cleaning" ? this.currentRoom() : void 0;
    const battery = numberOf(this.slotState("battery")) ?? vacuum.attributes.battery_level;
    return [room ? `${word}, ${room}` : word, ...typeof battery === "number" ? [percentText(battery, this.language())] : []];
  }
  /** The room the robot says it is in, or the one it is in on the map. */
  currentRoom() {
    const told = this.slotState("room");
    if (told && !["unknown", "unavailable", "none", ""].includes(told.state.toLowerCase())) return this.hass.formatEntityState(told);
    const shape = this.drawn();
    const room = shape?.rooms.find(({ id }) => id === shape.robotRoom);
    return room && (this.roomNames(shape).get(room.id) || room.name || void 0);
  }
  /** The disc, the name over the state, and what is wrong as pills, or as marks where they don't fit. */
  header(vacuum) {
    const parts = this.stateParts(vacuum);
    const nameless = !!this.config.name && !this.config.name.trim();
    const title = nameless ? parts[0] : this.name();
    const state = (nameless ? parts.slice(1) : parts).join(" \xB7 ");
    const disc = this.disc(vacuum);
    const padding = this.width < NARROW_PX ? 12 : 16;
    const words = Math.max(textWidth(title, `400 20px ${this.font}`), textWidth(state, `400 12px ${this.font}`));
    const room = this.width - 2 * padding - 2 - (disc === A ? 0 : 40) - words - 12;
    return b2`<div class="part head">
            ${disc}
            <div class="texts ${this.tone()}">
                ${nameless ? this.opener("look-title toned", title, title) : b2`<span class="look-title" title=${title}>${title}</span>`}
                ${state ? this.opener("state", state, state) : A}
            </div>
            ${this.marks(room)}
        </div>`;
  }
  /** What is wrong, as pills as far as `room` lets, and as marks after them, the last one standing for the rest. */
  marks(room) {
    if (!this.notices.length) return A;
    const widths = this.notices.map(({ label }) => textWidth(label, `400 12px ${this.font}`) + PILL_PX);
    const { words, marks } = pillsAndMarks(widths, room, MARK_GAP_PX, MARK_PX, MARK_GAP_PX);
    const groups = this.notices.slice(0, words + marks).map((notice) => [notice]);
    groups.at(-1).push(...this.notices.slice(words + marks));
    return b2`<div class="marks">
            ${c4(
      groups,
      ([{ id }]) => id,
      (group, index) => b2`<button
                            class="pill ${e6({ [group[0].level]: true, mark: index >= words })}"
                            aria-label=${group.map(({ label }) => label).join(", ")}
                            @pointerenter=${enterPopup}
                            @pointerleave=${leavePopup}
                            @click=${pinPopup}
                        >
                            <ha-icon icon=${group[0].icon}></ha-icon>${index < words ? group[0].label : A}
                            ${group.length > 1 ? b2`<span class="badge">${group.length}</span>` : A}
                        </button>
                        <div class="popup" popover="auto" @beforetoggle=${closingPopup}>${group.map((notice) => this.block(notice))}</div>`
    )}
        </div>`;
  }
  block({ level, icon, label, text, reset }) {
    return b2`<div class="block ${level}">
            <div class="block-title"><ha-icon icon=${icon}></ha-icon>${label}</div>
            <div class="block-text">${text}</div>
            ${reset ? b2`<div class="block-buttons">
                          <button
                              class="reset"
                              @click=${(event) => {
      event.currentTarget.closest(".popup")?.hidePopover();
      this.perform("button.press", reset.entity);
    }}
                          >
                              ${reset.label}
                          </button>
                      </div>` : A}
        </div>`;
  }
  fullParts(vacuum) {
    return b2`${this.mapPart()} ${this.hasRoomPills() ? this.roomPills() : A}
        ${this.shows("details") ? this.details(vacuum) : A} ${this.shows("settings") ? this.settings(vacuum) : A}`;
  }
  mapPart() {
    if (!this.mapEntity()) return A;
    const map = this.map.map;
    const content = !map ? this.map.failed ? problem("unavailable", this.text("common.no_map")) : A : "shape" in map ? this.drawing(map.shape) : b2`<img src=${map.picture} alt=${this.text("common.map")} @load=${this.pictureLoaded} />`;
    return b2`<div class="part map look-plot">${content}</div>`;
  }
  /** Each room's name by its place on the map: its area's, on the largest of the area's parts only. */
  roomNames(shape) {
    const names = /* @__PURE__ */ new Map();
    for (const { name, segments } of this.rooms) {
      const parts = shape.rooms.filter(({ id }) => segments.includes(id)).sort((a3, b3) => b3.area - a3.area);
      parts.forEach(({ id }, index) => names.set(id, index ? "" : name));
    }
    return names;
  }
  drawing(shape) {
    const scale = Math.min((this.plot.width - 2 * MAP_AIR_PX) / shape.width, (this.plot.height - 2 * MAP_AIR_PX) / shape.height);
    if (scale <= 0) return A;
    const names = this.roomNames(shape);
    const labels = labelsOf(shape, names, scale, (name) => textWidth(name, `400 11px ${this.font}`));
    const out = isOut(this.vacuum().state);
    const at = ({ x: x2, y: y3 }) => `left: ${x2}px; top: ${y3}px`;
    const place = ({ x: x2, y: y3 }) => at({ x: x2 * scale, y: y3 * scale });
    const rooms = [...shape.rooms].sort((a3, b3) => b3.area - a3.area);
    return b2`<div class="drawing" style="width: ${shape.width * scale}px; height: ${shape.height * scale}px">
            <svg viewBox="0 0 ${shape.width} ${shape.height}">
                <path class="floor" d=${shape.floor}></path>
                <g>${rooms.map((room) => this.roomShape(room, scale))}</g>
                <path class="walls" d=${shape.walls}></path>
                ${out ? w`<polyline class="track" points=${shape.track}></polyline>` : A}
            </svg>
            ${labels.map(
      (label) => b2`<span class="label ${names.size && !names.has(label.id) ? "unlinked" : ""}" style=${at(label)}
                        >${label.name}</span
                    >`
    )}
            ${shape.dock ? b2`<span class="place dock" style=${place(shape.dock)}><ha-icon icon="mdi:flash"></ha-icon></span>` : A}
            ${out && shape.robot ? b2`<span class="place" style=${place(shape.robot)}><ha-icon icon=${DEFAULT_ICON}></ha-icon></span>` : A}
        </div>`;
  }
  roomShape(shape, scale) {
    const room = this.rooms.find(({ segments }) => segments.includes(shape.id));
    const name = room?.name ?? shape.name;
    const label = [name, areaText(shape.area, this.hass, this.language())].filter(Boolean).join(", ");
    const picks = room && this.picksRooms();
    const on = !!room && this.picked.includes(room.area);
    const finger = picks && shape.width * scale < FINGER_PX;
    return w`<g
            class="room ${on ? "on" : ""}"
            role=${picks ? "button" : A}
            tabindex=${picks ? "0" : A}
            aria-pressed=${picks ? String(on) : A}
            aria-label=${picks ? label : A}
            @click=${picks ? () => this.pick(room.area) : void 0}
            @keydown=${picks ? (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      this.pick(room.area);
    } : void 0}
        >
            <title>${label}</title>
            <path d=${shape.path}></path>
            ${picks ? w`<path class="press" d=${shape.press}></path>` : A}
            ${finger ? w`<circle cx=${shape.x} cy=${shape.y} r=${FINGER_PX / 2 / scale}></circle>` : A}
        </g>`;
  }
  roomPills() {
    const held = isHeld(this.config, this.layout);
    return b2`<div class="part rooms look-pills ${held ? "look-scroll" : ""}" role="group">
            ${this.rooms.map(({ area, name }) => {
      const on = this.picked.includes(area);
      return b2`<button
                    class="look-pill ${on ? "on" : ""}"
                    aria-pressed=${String(on)}
                    ?disabled=${!this.picksRooms()}
                    @click=${() => this.pick(area)}
                >
                    ${name}
                </button>`;
    })}
        </div>`;
  }
  pick(area) {
    this.picked = this.picked.includes(area) ? this.picked.filter((other) => other !== area) : [...this.picked, area];
  }
  /** One line: the rooms picked, how the cleaning is going, how to pick rooms, or the last cleaning. */
  details(vacuum) {
    const text = this.detailsText(vacuum);
    return b2`<div class="part details" title=${text || A}>${text}</div>`;
  }
  detailsText(vacuum) {
    if (this.isAway()) return this.text("details.away");
    if (this.picked.length) {
      const rooms = this.picked.map((area2) => this.rooms.find((room) => room.area === area2));
      const shapes = this.drawn()?.rooms.filter(({ id }) => rooms.some(({ segments }) => segments.includes(id))) ?? [];
      const names = rooms.map(({ name }) => name).join(", ");
      return shapes.length ? `${names} \xB7 ${this.areaOf(shapes.reduce((sum, { area: area2 }) => sum + area2, 0))}` : names;
    }
    const current = (slot) => {
      const entity = this.slotState(slot);
      return isOut(vacuum.state) && entity?.last_changed === this.past[slot] ? void 0 : entity;
    };
    const area = squareMetresOf(current("area"));
    const minutes = minutesOf(current("time"));
    const numbers = [...area ? [this.areaOf(area)] : [], ...minutes ? [durationText(minutes, this.text)] : []];
    if (isOut(vacuum.state)) {
      if (numbers.length || vacuum.state !== "cleaning") return numbers.join(" \xB7 ");
      return this.text("details.started", { when: this.when(Date.parse(vacuum.last_changed)) });
    }
    const known = !!this.registry[vacuum.entity_id];
    if (known && this.can(FEATURE_CLEAN_AREA) && this.shows("rooms") && !this.rooms.length) return this.text("details.link_rooms");
    if (!this.lastClean) return "";
    if ("since" in this.lastClean) {
      const days = Math.floor((Date.now() - this.lastClean.since) / 864e5);
      return days >= 2 ? this.text("details.last_long_ago", { days: String(days) }) : "";
    }
    return [this.text("details.last", { when: this.when(this.lastClean.end, this.lastClean.dayOnly) }), ...numbers].join(" \xB7 ");
  }
  /** The suction as buttons when that is all there is and its words fit, otherwise every setting as a menu. */
  settings(vacuum) {
    const speeds = this.speeds();
    const selects = this.selects();
    const count = selects.length + (speeds.length ? 1 : 0);
    if (!count) return A;
    const room = this.width - 2 * (this.width < NARROW_PX ? 12 : 16) - 2 - 6;
    const share = (parts) => (room - 3 * (parts - 1)) / parts;
    const fan = this.chosen(vacuum.entity_id, String(vacuum.attributes.fan_speed ?? ""));
    if (!selects.length && speeds.length <= MOST_SPEED_BUTTONS) {
      const names = speeds.map((speed) => this.speedName(vacuum, speed));
      const widest = Math.max(...names.map((name) => textWidth(name, `500 12px ${this.font}`))) + SPEED_AIR_PX;
      if (widest <= share(speeds.length)) {
        const icons = widest + SPEED_ICON_PX <= share(speeds.length) ? speedIcons(speeds) : void 0;
        return b2`<div
                    class="part tray"
                    style="--columns: ${speeds.length}"
                    role="group"
                    aria-label=${this.text("setting.suction")}
                >
                    ${speeds.map(
          (speed, index) => b2`<button
                                class="speed ${speed === fan ? "on" : ""}"
                                aria-pressed=${String(speed === fan)}
                                ?disabled=${this.isAway()}
                                @click=${() => this.setSpeed(speed)}
                            >
                                ${icons ? b2`<ha-icon icon=${icons[index]}></ha-icon>` : A}${names[index]}
                            </button>`
        )}
                </div>`;
      }
    }
    const columns = share(count) >= MENU_PX ? count : Math.min(count, 2);
    return b2`<div class="part tray ${columns < count ? "pairs" : ""}" style="--columns: ${columns}">
            ${speeds.length ? this.menu(
      this.text("setting.suction"),
      speeds.map((speed) => ({ value: speed, label: this.speedName(vacuum, speed) })),
      fan,
      (speed) => this.setSpeed(speed)
    ) : A}
            ${selects.map((entity) => {
      const kind = this.companions.settings[entity.entity_id];
      return this.menu(
        kind ? this.text(`setting.${kind}`) : this.entityName(entity),
        entity.attributes.options.map((value) => ({ value, label: this.optionName(entity, value) })),
        this.chosen(entity.entity_id, entity.state),
        (option) => {
          this.expect(entity.entity_id, option, entity.state);
          this.perform(`${domain(entity.entity_id)}.select_option`, entity.entity_id, { option });
        }
      );
    })}
        </div>`;
  }
  menu(name, options, chosen, choose) {
    const label = options.find(({ value }) => value === chosen)?.label ?? "\u2013";
    return b2`<label class="menu" title="${name}, ${label}">
            <span><small>${name}</small><b>${label}</b></span>
            <ha-icon icon="mdi:chevron-down"></ha-icon>
            <select
                aria-label=${name}
                ?disabled=${this.isAway()}
                @change=${(event) => choose(event.currentTarget.value)}
            >
                ${options.map(({ value, label: label2 }) => b2`<option value=${value} .selected=${value === chosen}>${label2}</option>`)}
            </select>
        </label>`;
  }
  /** What a setting is, or what it was just set to, until the robot answers or takes too long to. */
  chosen(entity, value) {
    const pending = this.pending.get(entity);
    if (!pending) return value;
    if (pending.before === value && Date.now() < pending.until) return pending.value;
    this.pending.delete(entity);
    return value;
  }
  expect(entity, value, before) {
    this.pending.set(entity, { value, before, until: Date.now() + PENDING_MS });
    this.requestUpdate();
    setTimeout(() => this.requestUpdate(), PENDING_MS + 100);
  }
  setSpeed(speed) {
    const { entity_id, attributes } = this.vacuum();
    this.expect(entity_id, speed, String(attributes.fan_speed ?? ""));
    this.perform("vacuum.set_fan_speed", entity_id, { fan_speed: speed });
  }
  /** A speed in Home Assistant's words where it has them, else in the card's, else in the integration's own. */
  speedName(vacuum, speed) {
    const told = this.hass.formatEntityAttributeValue?.(vacuum, "fan_speed", speed);
    if (told && told !== speed) return told;
    const key = speedKey(speed);
    return key ? this.text(key) : plainWord(speed);
  }
  optionName(entity, option) {
    const told = this.hass.formatEntityState(entity, option);
    return told && told !== option ? told : plainWord(option);
  }
  /** The main button's words by what it does, and by what there is to clean. */
  mainLabel(action) {
    if (action !== "start") return this.text(`action.${action}`);
    if (this.picked.length > 1) return this.text("action.clean_rooms", { count: String(this.picked.length) });
    return this.text(this.picked.length ? "action.clean_room" : this.rooms.length ? "action.clean_all" : "action.clean");
  }
  buttons() {
    const action = this.action();
    const state = this.vacuum().state;
    const label = this.mainLabel(action ?? "start");
    const round = (icon, key, press) => b2`<button class="round" title=${this.text(key)} aria-label=${this.text(key)} ?disabled=${this.isAway()} @click=${press}>
                <ha-icon icon=${icon}></ha-icon>
            </button>`;
    const { entity } = this.config;
    const canDock = this.can(FEATURE_RETURN_HOME) && action !== "dock" && ["cleaning", "paused", "error", "idle"].includes(state);
    return b2`<div class="part buttons">
            <button class="main" title=${label} ?disabled=${!action || this.isAway()} @click=${this.press}>
                <ha-icon icon=${MAIN_ICONS[action ?? "start"]}></ha-icon><span>${label}</span>
            </button>
            ${this.picked.length ? round("mdi:close", "action.clear", () => this.picked = []) : A}
            ${canDock ? round("mdi:home-import-outline", "action.dock", () => this.perform("vacuum.return_to_base", entity)) : A}
            ${this.can(FEATURE_LOCATE) ? round("mdi:map-marker-radius-outline", "action.locate", () => this.perform("vacuum.locate", entity)) : A}
        </div>`;
  }
  /** Through Home Assistant's own action handling, so a failure shows as its own notice. */
  perform(action, entity, data) {
    const tap = { action: "perform-action", perform_action: action, target: { entity_id: entity }, data };
    this.dispatchEvent(
      new CustomEvent("hass-action", {
        detail: { config: { entity, tap_action: tap }, action: "tap" },
        bubbles: true,
        composed: true
      })
    );
  }
  // ---- The line and the whole card it opens ----
  /** One row: the disc, the name over the state, what is wrong as one mark, and the main button. A press opens the rest. */
  lineLayout(vacuum) {
    const state = this.stateParts(vacuum).join(" \xB7 ");
    const nameless = !!this.config.name && !this.config.name.trim();
    const title = nameless ? state : this.name();
    const whole = nameless ? state : `${title}, ${state}`;
    const action = this.action();
    const label = this.mainLabel(action ?? "start");
    return b2`<button class="cover" aria-haspopup="dialog" aria-label=${whole} title=${whole} @click=${this.openWhole}></button>
            ${this.disc(vacuum)}
            <div class="texts ${this.tone()}">
                <b class=${nameless ? "toned" : ""}>${title}</b>${nameless ? A : b2`<span class="state">${state}</span>`}
            </div>
            ${this.marks(0)}
            <button class="round" title=${label} aria-label=${label} ?disabled=${!action || this.isAway()} @click=${this.press}>
                <ha-icon icon=${MAIN_ICONS[action ?? "start"]}></ha-icon>
            </button>
            <dialog
                class="look-dialog"
                @pointerdown=${closeBeside}
                @click=${closeBeside}
                @close=${this.dialogClosed}
                @hass-action=${this.innerActed}
            ></dialog>`;
  }
  stopFollowing() {
    this.dialogResizes?.disconnect();
    window.removeEventListener("resize", this.place);
    window.removeEventListener("scroll", this.place, true);
  }
  // ---- Texts ----
  name() {
    const entity = this.vacuum();
    const deviceId = this.hass?.entities?.[this.config.entity]?.device_id;
    const device = deviceId ? this.hass?.devices?.[deviceId] : void 0;
    return this.config?.name?.trim() || device?.name_by_user || device?.name || entity && this.hass?.formatEntityName?.(entity, [{ type: "device" }, { type: "entity" }]) || String(entity?.attributes.friendly_name ?? this.config.entity);
  }
  /** An entity's own name, without its device's. */
  entityName(entity) {
    return this.hass?.formatEntityName?.(entity, [{ type: "entity" }]) || String(entity.attributes.friendly_name ?? entity.entity_id);
  }
  areaOf(squareMetres) {
    return areaText(squareMetres, this.hass, this.language());
  }
  when(time, dayOnly = false) {
    return whenText(time, dayOnly, this.hass, this.language(), this.text);
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
  static get styles() {
    return [lookHeader, lookPlot, lookPills, lookScroll, lookMessage, lookDialog, fadeStyles, styles];
  }
};
__decorateClass([
  n4({ attribute: false })
], VacuumStatusCard.prototype, "hass", 2);
__decorateClass([
  n4({ attribute: false })
], VacuumStatusCard.prototype, "layout", 2);
__decorateClass([
  r5()
], VacuumStatusCard.prototype, "config", 2);
__decorateClass([
  r5()
], VacuumStatusCard.prototype, "registry", 2);
__decorateClass([
  r5()
], VacuumStatusCard.prototype, "picked", 2);
__decorateClass([
  r5()
], VacuumStatusCard.prototype, "lastClean", 2);
__decorateClass([
  r5()
], VacuumStatusCard.prototype, "width", 2);
__decorateClass([
  r5()
], VacuumStatusCard.prototype, "font", 2);
__decorateClass([
  r5()
], VacuumStatusCard.prototype, "plot", 2);
VacuumStatusCard = __decorateClass([
  t3("vacuum-status-card")
], VacuumStatusCard);
function findNothing() {
  return { slots: {}, selects: [], consumables: [], problems: [], settings: {}, parts: {}, kinds: {}, resets: {} };
}
export {
  VacuumStatusCard
};
