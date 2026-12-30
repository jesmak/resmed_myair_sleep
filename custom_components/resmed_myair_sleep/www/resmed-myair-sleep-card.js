/*! resmed-myair-sleep-card 2.1.1 | MIT License */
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
  constructor(t3, e7, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t3, this.t = e7;
  }
  get styleSheet() {
    let t3 = this.o;
    const s4 = this.t;
    if (e && void 0 === t3) {
      const e7 = void 0 !== s4 && 1 === s4.length;
      e7 && (t3 = o.get(s4)), void 0 === t3 && ((this.o = t3 = new CSSStyleSheet()).replaceSync(this.cssText), e7 && o.set(s4, t3));
    }
    return t3;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t3) => new n("string" == typeof t3 ? t3 : t3 + "", void 0, s);
var i = (t3, ...e7) => {
  const o6 = 1 === t3.length ? t3[0] : e7.reduce((e8, s4, o7) => e8 + ((t4) => {
    if (true === t4._$cssResult$) return t4.cssText;
    if ("number" == typeof t4) return t4;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t4 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s4) + t3[o7 + 1], t3[0]);
  return new n(o6, t3, s);
};
var S = (s4, o6) => {
  if (e) s4.adoptedStyleSheets = o6.map((t3) => t3 instanceof CSSStyleSheet ? t3 : t3.styleSheet);
  else for (const e7 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e7.cssText, s4.appendChild(o7);
  }
};
var c = e ? (t3) => t3 : (t3) => t3 instanceof CSSStyleSheet ? ((t4) => {
  let e7 = "";
  for (const s4 of t4.cssRules) e7 += s4.cssText;
  return r(e7);
})(t3) : t3;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t3, s4) => t3;
var u = { toAttribute(t3, s4) {
  switch (s4) {
    case Boolean:
      t3 = t3 ? l : null;
      break;
    case Object:
    case Array:
      t3 = null == t3 ? t3 : JSON.stringify(t3);
  }
  return t3;
}, fromAttribute(t3, s4) {
  let i7 = t3;
  switch (s4) {
    case Boolean:
      i7 = null !== t3;
      break;
    case Number:
      i7 = null === t3 ? null : Number(t3);
      break;
    case Object:
    case Array:
      try {
        i7 = JSON.parse(t3);
      } catch (t4) {
        i7 = null;
      }
  }
  return i7;
} };
var f = (t3, s4) => !i2(t3, s4);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t3) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t3);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t3, s4 = b) {
    if (s4.state && (s4.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t3) && ((s4 = Object.create(s4)).wrapped = true), this.elementProperties.set(t3, s4), !s4.noAccessor) {
      const i7 = /* @__PURE__ */ Symbol(), h3 = this.getPropertyDescriptor(t3, i7, s4);
      void 0 !== h3 && e2(this.prototype, t3, h3);
    }
  }
  static getPropertyDescriptor(t3, s4, i7) {
    const { get: e7, set: r6 } = h(this.prototype, t3) ?? { get() {
      return this[s4];
    }, set(t4) {
      this[s4] = t4;
    } };
    return { get: e7, set(s5) {
      const h3 = e7?.call(this);
      r6?.call(this, s5), this.requestUpdate(t3, h3, i7);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t3) {
    return this.elementProperties.get(t3) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t3 = n2(this);
    t3.finalize(), void 0 !== t3.l && (this.l = [...t3.l]), this.elementProperties = new Map(t3.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t4 = this.properties, s4 = [...r2(t4), ...o2(t4)];
      for (const i7 of s4) this.createProperty(i7, t4[i7]);
    }
    const t3 = this[Symbol.metadata];
    if (null !== t3) {
      const s4 = litPropertyMetadata.get(t3);
      if (void 0 !== s4) for (const [t4, i7] of s4) this.elementProperties.set(t4, i7);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t4, s4] of this.elementProperties) {
      const i7 = this._$Eu(t4, s4);
      void 0 !== i7 && this._$Eh.set(i7, t4);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s4) {
    const i7 = [];
    if (Array.isArray(s4)) {
      const e7 = new Set(s4.flat(1 / 0).reverse());
      for (const s5 of e7) i7.unshift(c(s5));
    } else void 0 !== s4 && i7.push(c(s4));
    return i7;
  }
  static _$Eu(t3, s4) {
    const i7 = s4.attribute;
    return false === i7 ? void 0 : "string" == typeof i7 ? i7 : "string" == typeof t3 ? t3.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t3) => this.enableUpdating = t3), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t3) => t3(this));
  }
  addController(t3) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t3), void 0 !== this.renderRoot && this.isConnected && t3.hostConnected?.();
  }
  removeController(t3) {
    this._$EO?.delete(t3);
  }
  _$E_() {
    const t3 = /* @__PURE__ */ new Map(), s4 = this.constructor.elementProperties;
    for (const i7 of s4.keys()) this.hasOwnProperty(i7) && (t3.set(i7, this[i7]), delete this[i7]);
    t3.size > 0 && (this._$Ep = t3);
  }
  createRenderRoot() {
    const t3 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t3, this.constructor.elementStyles), t3;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t3) => t3.hostConnected?.());
  }
  enableUpdating(t3) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t3) => t3.hostDisconnected?.());
  }
  attributeChangedCallback(t3, s4, i7) {
    this._$AK(t3, i7);
  }
  _$ET(t3, s4) {
    const i7 = this.constructor.elementProperties.get(t3), e7 = this.constructor._$Eu(t3, i7);
    if (void 0 !== e7 && true === i7.reflect) {
      const h3 = (void 0 !== i7.converter?.toAttribute ? i7.converter : u).toAttribute(s4, i7.type);
      this._$Em = t3, null == h3 ? this.removeAttribute(e7) : this.setAttribute(e7, h3), this._$Em = null;
    }
  }
  _$AK(t3, s4) {
    const i7 = this.constructor, e7 = i7._$Eh.get(t3);
    if (void 0 !== e7 && this._$Em !== e7) {
      const t4 = i7.getPropertyOptions(e7), h3 = "function" == typeof t4.converter ? { fromAttribute: t4.converter } : void 0 !== t4.converter?.fromAttribute ? t4.converter : u;
      this._$Em = e7;
      const r6 = h3.fromAttribute(s4, t4.type);
      this[e7] = r6 ?? this._$Ej?.get(e7) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t3, s4, i7, e7 = false, h3) {
    if (void 0 !== t3) {
      const r6 = this.constructor;
      if (false === e7 && (h3 = this[t3]), i7 ?? (i7 = r6.getPropertyOptions(t3)), !((i7.hasChanged ?? f)(h3, s4) || i7.useDefault && i7.reflect && h3 === this._$Ej?.get(t3) && !this.hasAttribute(r6._$Eu(t3, i7)))) return;
      this.C(t3, s4, i7);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t3, s4, { useDefault: i7, reflect: e7, wrapped: h3 }, r6) {
    i7 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t3) && (this._$Ej.set(t3, r6 ?? s4 ?? this[t3]), true !== h3 || void 0 !== r6) || (this._$AL.has(t3) || (this.hasUpdated || i7 || (s4 = void 0), this._$AL.set(t3, s4)), true === e7 && this._$Em !== t3 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t3));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t4) {
      Promise.reject(t4);
    }
    const t3 = this.scheduleUpdate();
    return null != t3 && await t3, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t5, s5] of this._$Ep) this[t5] = s5;
        this._$Ep = void 0;
      }
      const t4 = this.constructor.elementProperties;
      if (t4.size > 0) for (const [s5, i7] of t4) {
        const { wrapped: t5 } = i7, e7 = this[s5];
        true !== t5 || this._$AL.has(s5) || void 0 === e7 || this.C(s5, void 0, i7, e7);
      }
    }
    let t3 = false;
    const s4 = this._$AL;
    try {
      t3 = this.shouldUpdate(s4), t3 ? (this.willUpdate(s4), this._$EO?.forEach((t4) => t4.hostUpdate?.()), this.update(s4)) : this._$EM();
    } catch (s5) {
      throw t3 = false, this._$EM(), s5;
    }
    t3 && this._$AE(s4);
  }
  willUpdate(t3) {
  }
  _$AE(t3) {
    this._$EO?.forEach((t4) => t4.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t3)), this.updated(t3);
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
  shouldUpdate(t3) {
    return true;
  }
  update(t3) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t4) => this._$ET(t4, this[t4]))), this._$EM();
  }
  updated(t3) {
  }
  firstUpdated(t3) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t3) => t3;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t3) => t3 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t3) => null === t3 || "object" != typeof t3 && "function" != typeof t3;
var u2 = Array.isArray;
var d2 = (t3) => u2(t3) || "function" == typeof t3?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t3) => (i7, ...s4) => ({ _$litType$: t3, strings: i7, values: s4 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t3, i7) {
  if (!u2(t3) || !t3.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i7) : i7;
}
var N = (t3, i7) => {
  const s4 = t3.length - 1, e7 = [];
  let n5, l3 = 2 === i7 ? "<svg>" : 3 === i7 ? "<math>" : "", c4 = v;
  for (let i8 = 0; i8 < s4; i8++) {
    const s5 = t3[i8];
    let a3, u3, d3 = -1, f3 = 0;
    for (; f3 < s5.length && (c4.lastIndex = f3, u3 = c4.exec(s5), null !== u3); ) f3 = c4.lastIndex, c4 === v ? "!--" === u3[1] ? c4 = _ : void 0 !== u3[1] ? c4 = m : void 0 !== u3[2] ? (y2.test(u3[2]) && (n5 = RegExp("</" + u3[2], "g")), c4 = p2) : void 0 !== u3[3] && (c4 = p2) : c4 === p2 ? ">" === u3[0] ? (c4 = n5 ?? v, d3 = -1) : void 0 === u3[1] ? d3 = -2 : (d3 = c4.lastIndex - u3[2].length, a3 = u3[1], c4 = void 0 === u3[3] ? p2 : '"' === u3[3] ? $ : g) : c4 === $ || c4 === g ? c4 = p2 : c4 === _ || c4 === m ? c4 = v : (c4 = p2, n5 = void 0);
    const x2 = c4 === p2 && t3[i8 + 1].startsWith("/>") ? " " : "";
    l3 += c4 === v ? s5 + r3 : d3 >= 0 ? (e7.push(a3), s5.slice(0, d3) + h2 + s5.slice(d3) + o3 + x2) : s5 + o3 + (-2 === d3 ? i8 : x2);
  }
  return [V(t3, l3 + (t3[s4] || "<?>") + (2 === i7 ? "</svg>" : 3 === i7 ? "</math>" : "")), e7];
};
var S2 = class _S {
  constructor({ strings: t3, _$litType$: i7 }, e7) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u3 = t3.length - 1, d3 = this.parts, [f3, v2] = N(t3, i7);
    if (this.el = _S.createElement(f3, e7), P.currentNode = this.el.content, 2 === i7 || 3 === i7) {
      const t4 = this.el.content.firstChild;
      t4.replaceWith(...t4.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u3; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t4 of r6.getAttributeNames()) if (t4.endsWith(h2)) {
          const i8 = v2[a3++], s4 = r6.getAttribute(t4).split(o3), e8 = /([.?@])?(.*)/.exec(i8);
          d3.push({ type: 1, index: l3, name: e8[2], strings: s4, ctor: "." === e8[1] ? I : "?" === e8[1] ? L : "@" === e8[1] ? z : H }), r6.removeAttribute(t4);
        } else t4.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t4));
        if (y2.test(r6.tagName)) {
          const t4 = r6.textContent.split(o3), i8 = t4.length - 1;
          if (i8 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s4 = 0; s4 < i8; s4++) r6.append(t4[s4], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t4[i8], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t4 = -1;
        for (; -1 !== (t4 = r6.data.indexOf(o3, t4 + 1)); ) d3.push({ type: 7, index: l3 }), t4 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t3, i7) {
    const s4 = l2.createElement("template");
    return s4.innerHTML = t3, s4;
  }
};
function M(t3, i7, s4 = t3, e7) {
  if (i7 === E) return i7;
  let h3 = void 0 !== e7 ? s4._$Co?.[e7] : s4._$Cl;
  const o6 = a2(i7) ? void 0 : i7._$litDirective$;
  return h3?.constructor !== o6 && (h3?._$AO?.(false), void 0 === o6 ? h3 = void 0 : (h3 = new o6(t3), h3._$AT(t3, s4, e7)), void 0 !== e7 ? (s4._$Co ?? (s4._$Co = []))[e7] = h3 : s4._$Cl = h3), void 0 !== h3 && (i7 = M(t3, h3._$AS(t3, i7.values), h3, e7)), i7;
}
var R = class {
  constructor(t3, i7) {
    this._$AV = [], this._$AN = void 0, this._$AD = t3, this._$AM = i7;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t3) {
    const { el: { content: i7 }, parts: s4 } = this._$AD, e7 = (t3?.creationScope ?? l2).importNode(i7, true);
    P.currentNode = e7;
    let h3 = P.nextNode(), o6 = 0, n5 = 0, r6 = s4[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i8;
        2 === r6.type ? i8 = new k(h3, h3.nextSibling, this, t3) : 1 === r6.type ? i8 = new r6.ctor(h3, r6.name, r6.strings, this, t3) : 6 === r6.type && (i8 = new Z(h3, this, t3)), this._$AV.push(i8), r6 = s4[++n5];
      }
      o6 !== r6?.index && (h3 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e7;
  }
  p(t3) {
    let i7 = 0;
    for (const s4 of this._$AV) void 0 !== s4 && (void 0 !== s4.strings ? (s4._$AI(t3, s4, i7), i7 += s4.strings.length - 2) : s4._$AI(t3[i7])), i7++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t3, i7, s4, e7) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t3, this._$AB = i7, this._$AM = s4, this.options = e7, this._$Cv = e7?.isConnected ?? true;
  }
  get parentNode() {
    let t3 = this._$AA.parentNode;
    const i7 = this._$AM;
    return void 0 !== i7 && 11 === t3?.nodeType && (t3 = i7.parentNode), t3;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t3, i7 = this) {
    t3 = M(this, t3, i7), a2(t3) ? t3 === A || null == t3 || "" === t3 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t3 !== this._$AH && t3 !== E && this._(t3) : void 0 !== t3._$litType$ ? this.$(t3) : void 0 !== t3.nodeType ? this.T(t3) : d2(t3) ? this.k(t3) : this._(t3);
  }
  O(t3) {
    return this._$AA.parentNode.insertBefore(t3, this._$AB);
  }
  T(t3) {
    this._$AH !== t3 && (this._$AR(), this._$AH = this.O(t3));
  }
  _(t3) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t3 : this.T(l2.createTextNode(t3)), this._$AH = t3;
  }
  $(t3) {
    const { values: i7, _$litType$: s4 } = t3, e7 = "number" == typeof s4 ? this._$AC(t3) : (void 0 === s4.el && (s4.el = S2.createElement(V(s4.h, s4.h[0]), this.options)), s4);
    if (this._$AH?._$AD === e7) this._$AH.p(i7);
    else {
      const t4 = new R(e7, this), s5 = t4.u(this.options);
      t4.p(i7), this.T(s5), this._$AH = t4;
    }
  }
  _$AC(t3) {
    let i7 = C.get(t3.strings);
    return void 0 === i7 && C.set(t3.strings, i7 = new S2(t3)), i7;
  }
  k(t3) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i7 = this._$AH;
    let s4, e7 = 0;
    for (const h3 of t3) e7 === i7.length ? i7.push(s4 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s4 = i7[e7], s4._$AI(h3), e7++;
    e7 < i7.length && (this._$AR(s4 && s4._$AB.nextSibling, e7), i7.length = e7);
  }
  _$AR(t3 = this._$AA.nextSibling, s4) {
    for (this._$AP?.(false, true, s4); t3 !== this._$AB; ) {
      const s5 = i3(t3).nextSibling;
      i3(t3).remove(), t3 = s5;
    }
  }
  setConnected(t3) {
    void 0 === this._$AM && (this._$Cv = t3, this._$AP?.(t3));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t3, i7, s4, e7, h3) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t3, this.name = i7, this._$AM = e7, this.options = h3, s4.length > 2 || "" !== s4[0] || "" !== s4[1] ? (this._$AH = Array(s4.length - 1).fill(new String()), this.strings = s4) : this._$AH = A;
  }
  _$AI(t3, i7 = this, s4, e7) {
    const h3 = this.strings;
    let o6 = false;
    if (void 0 === h3) t3 = M(this, t3, i7, 0), o6 = !a2(t3) || t3 !== this._$AH && t3 !== E, o6 && (this._$AH = t3);
    else {
      const e8 = t3;
      let n5, r6;
      for (t3 = h3[0], n5 = 0; n5 < h3.length - 1; n5++) r6 = M(this, e8[s4 + n5], i7, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t3 = A : t3 !== A && (t3 += (r6 ?? "") + h3[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e7 && this.j(t3);
  }
  j(t3) {
    t3 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t3 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t3) {
    this.element[this.name] = t3 === A ? void 0 : t3;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t3) {
    this.element.toggleAttribute(this.name, !!t3 && t3 !== A);
  }
};
var z = class extends H {
  constructor(t3, i7, s4, e7, h3) {
    super(t3, i7, s4, e7, h3), this.type = 5;
  }
  _$AI(t3, i7 = this) {
    if ((t3 = M(this, t3, i7, 0) ?? A) === E) return;
    const s4 = this._$AH, e7 = t3 === A && s4 !== A || t3.capture !== s4.capture || t3.once !== s4.once || t3.passive !== s4.passive, h3 = t3 !== A && (s4 === A || e7);
    e7 && this.element.removeEventListener(this.name, this, s4), h3 && this.element.addEventListener(this.name, this, t3), this._$AH = t3;
  }
  handleEvent(t3) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t3) : this._$AH.handleEvent(t3);
  }
};
var Z = class {
  constructor(t3, i7, s4) {
    this.element = t3, this.type = 6, this._$AN = void 0, this._$AM = i7, this.options = s4;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t3) {
    M(this, t3);
  }
};
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t3, i7, s4) => {
  const e7 = s4?.renderBefore ?? i7;
  let h3 = e7._$litPart$;
  if (void 0 === h3) {
    const t4 = s4?.renderBefore ?? null;
    e7._$litPart$ = h3 = new k(i7.insertBefore(c3(), t4), t4, void 0, s4 ?? {});
  }
  return h3._$AI(t3), h3;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t3 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t3.firstChild), t3;
  }
  update(t3) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t3), this._$Do = D(r6, this.renderRoot, this.renderOptions);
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

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t3 = o5, e7, r6) => {
  const { kind: n5, metadata: i7 } = r6;
  let s4 = globalThis.litPropertyMetadata.get(i7);
  if (void 0 === s4 && globalThis.litPropertyMetadata.set(i7, s4 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t3 = Object.create(t3)).wrapped = true), s4.set(r6.name, t3), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e7.get.call(this);
      e7.set.call(this, r7), this.requestUpdate(o6, n6, t3, true, r7);
    }, init(e8) {
      return void 0 !== e8 && this.C(o6, void 0, t3, e8), e8;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e7.call(this, r7), this.requestUpdate(o6, n6, t3, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t3) {
  return (e7, o6) => "object" == typeof o6 ? r4(t3, e7, o6) : ((t4, e8, o7) => {
    const r6 = e8.hasOwnProperty(o7);
    return e8.constructor.createProperty(o7, t4), r6 ? Object.getOwnPropertyDescriptor(e8, o7) : void 0;
  })(t3, e7, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// node_modules/lit-html/directive.js
var e5 = (t3) => (...e7) => ({ _$litDirective$: t3, values: e7 });
var i5 = class {
  constructor(t3) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(t3, e7, i7) {
    this._$Ct = t3, this._$AM = e7, this._$Ci = i7;
  }
  _$AS(t3, e7) {
    return this.update(t3, e7);
  }
  update(t3, e7) {
    return this.render(...e7);
  }
};

// node_modules/lit-html/directives/guard.js
var e6 = {};
var i6 = e5(class extends i5 {
  constructor() {
    super(...arguments), this.ot = e6;
  }
  render(r6, t3) {
    return t3();
  }
  update(t3, [s4, e7]) {
    if (Array.isArray(s4)) {
      if (Array.isArray(this.ot) && this.ot.length === s4.length && s4.every((r6, t4) => r6 === this.ot[t4])) return E;
    } else if (this.ot === s4) return E;
    return this.ot = Array.isArray(s4) ? Array.from(s4) : s4, this.render(s4, e7);
  }
});

// src/list-size.ts
var ROW_PX = 56;
var ROW_GAP_PX = 8;
var REMOVED_OPTIONS = ["height_mode", "max_height", "row_step", "scroll_indicator"];
function removedOptions(config) {
  return REMOVED_OPTIONS.filter((name) => name in config);
}
function rowsHeight(rows) {
  return rows * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX;
}
function validListRows(config) {
  const rows = config.list_rows;
  return rows === void 0 || rows === null || Number.isInteger(rows) && rows >= 1;
}
function layoutRows(config) {
  return config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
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

// src/types.ts
var VIEWS = ["last_night", "nights", "room"];
var LAYOUTS = ["full", "line"];
var METRICS_LAYOUTS = ["chooser", "charts"];
var ROOM_CHARTS = ["bins", "scatter"];
var METRICS = ["ahi", "usage", "leak", "score"];
var ROOMS = ["temperature", "humidity"];
var LINES = ["none", ...ROOMS];
var DEFAULT_ICON = "mdi:weather-night";
var DEFAULT_DAYS = 90;
var DEFAULT_CALENDAR_DAYS = 360;
function iconOf(config) {
  return String(config.icon ?? DEFAULT_ICON).trim();
}
function colorsIcon(config) {
  return (config.view ?? "last_night") === "last_night" && !isLine(config) && iconOf(config) !== "";
}
function metricsOf(config) {
  return METRICS.filter((metric) => config.metrics?.includes(metric) ?? true);
}
function roomsOf(config) {
  return ROOMS.filter((room) => config.rooms?.includes(room) ?? true);
}
function asCharts(config) {
  return config.metrics_layout === "charts" && metricsOf(config).length > 1;
}
function hasCalendar(config) {
  return config.view === "nights" && !asCharts(config) && metricsOf(config).some((metric) => config.calendars?.includes(metric));
}
function hasBars(config) {
  return config.view === "nights" && !asCharts(config) && metricsOf(config).some((metric) => !config.calendars?.includes(metric));
}
function isLine(config) {
  return config.layout === "line" && (config.view ?? "last_night") === "last_night";
}

// src/size.ts
var ROW_STEP_PX = 64;
var ROW_GAP_PX2 = 8;
var PART_GAP = 12;
var EDGES = 2 * 16 + 2 * 1;
var HEADER = 32;
var SEGMENTS = 28;
var PILLS = 26;
var AXIS = 18;
var SMALL_LABEL = 18;
var SMALL_GAP = 6;
var CALENDAR_LEGEND = 16;
var BINS_HEAD = 18;
var BIN = 28;
var BARS = { least: 40, preferred: 80 };
var SMALL = { least: 40, preferred: 50 };
var SCATTER = { least: 60, preferred: 100 };
var LIST_LEAST = { calendar: 64, bins: 48 };
var DEFAULT_LIST_ROWS = 3;
var LAST_NIGHT = { least: 4, preferred: 5 };
function titleOf(config, fallback) {
  return config.title === void 0 || config.title === null ? fallback : String(config.title).trim();
}
function hasHeader(config) {
  return config.view !== "nights" || hasCalendar(config) || iconOf(config) !== "" || titleOf(config, "-") !== "";
}
function listMost(config) {
  return (config.list_rows ?? DEFAULT_LIST_ROWS) * ROW_STEP_PX;
}
function above(config, choices) {
  return EDGES + (hasHeader(config) ? HEADER + PART_GAP : 0) + (choices > 1 ? SEGMENTS + PART_GAP : 0);
}
function smallRest(count) {
  return count * SMALL_LABEL + (count - 1) * SMALL_GAP + AXIS;
}
function contentHeight(config, room, bins2) {
  if (config.view === "room") {
    const top2 = above(config, roomsOf(config).length);
    if (config.room_chart === "scatter") return top2 + SCATTER[room] + AXIS;
    return top2 + BINS_HEAD + (room === "least" ? LIST_LEAST.bins : Math.min(Math.max(1, bins2) * BIN, listMost(config)));
  }
  const count = metricsOf(config).length;
  if (asCharts(config)) return above(config, 1) + smallRest(count) + count * SMALL[room];
  const top = above(config, count);
  const bars = hasBars(config) ? top + BARS[room] + AXIS + PART_GAP + PILLS : 0;
  const list = room === "least" ? LIST_LEAST.calendar : listMost(config);
  const calendar = hasCalendar(config) ? top + list + PART_GAP + CALENDAR_LEGEND : 0;
  return Math.max(bars, calendar);
}
function rowsFor(pixels) {
  return Math.ceil((pixels + ROW_GAP_PX2) / ROW_STEP_PX - 1e-9);
}
function leastRows(config) {
  if (isLine(config)) return 1;
  return (config.view ?? "last_night") === "last_night" ? LAST_NIGHT.least : rowsFor(contentHeight(config, "least", 1));
}
function ownRows(config, bins2) {
  if (isLine(config)) return 1;
  if ((config.view ?? "last_night") === "last_night") return LAST_NIGHT.preferred;
  return Math.max(leastRows(config), rowsFor(contentHeight(config, "preferred", bins2)));
}
function layoutRows2(config) {
  const rows = config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
  return typeof rows === "number" ? rows : void 0;
}
function cardHeight(config, layout, bins2) {
  const least = leastRows(config);
  const set = (layout === "grid" ? layoutRows2(config) : void 0) ?? config.rows ?? void 0;
  if (isLine(config)) return rowsHeight(1);
  if (set !== void 0) return rowsHeight(Math.max(least, set));
  if (typeof config.height === "number") return Math.max(rowsHeight(least), config.height);
  return rowsHeight(ownRows(config, bins2));
}

// src/charts.ts
var BORDER = 2;
var NUMBER_HEIGHT = 15;
var NUMBER_GAP = 3;
var LABEL_HALF = 18;
var NUMBERS = 34;
var EDGE = 10;
var LEGEND = 24;
var LEGEND_SHARE = 0.3;
var legendRoom = (plot) => Math.min(LEGEND, plot * LEGEND_SHARE);
function axisLabel(x2, width, y3, label) {
  const anchor = x2 < LABEL_HALF ? "start" : x2 > width - LABEL_HALF ? "end" : "middle";
  return w`<text class="axis" x=${anchor === "start" ? 0 : anchor === "end" ? width : x2} y=${y3} text-anchor=${anchor}>${label}</text>`;
}
var numberAt = (y3, label) => b2`<span class="look-plate number" style="top: ${y3 + NUMBER_GAP}px">${label}</span>`;
function goalLabel(y3, label, widest, headroom) {
  const over = y3 - NUMBER_HEIGHT - NUMBER_GAP;
  const top = over < headroom + NUMBER_GAP ? y3 + NUMBER_GAP : over;
  return b2`<span class="look-plate number goal-label" style="top: ${top}px; left: max(60px, calc(${widest}ch + 18px))"
        >${label}</span
    >`;
}
function roundTop(value) {
  const step = value / 4;
  const power = 10 ** Math.floor(Math.log10(step || 1));
  const nice = [1, 2, 2.5, 5, 10].find((factor) => factor * power >= step) ?? 10;
  return nice * power * 4;
}
function barChart(bars, options) {
  const { goal, dates: dates2, line } = options;
  const hovered = bars.findIndex((bar) => bar.date === options.hovered);
  const width = options.width - BORDER;
  const plot = options.height - BORDER - (dates2 ? AXIS : 0);
  const values = bars.flatMap((bar) => bar.value === void 0 ? [] : [bar.value]);
  const { cut = Infinity } = options;
  const top = roundTop(Math.max(1, ...values.filter((value) => value <= cut), goal ? goal.value * 1.25 : 0));
  const headroom = options.legend ? legendRoom(plot) : 0;
  const y3 = (value) => headroom + (1 - value / top) * (plot - headroom);
  const slot = width / Math.max(1, bars.length);
  const barWidth = Math.max(1, slot * 0.7);
  const scale = line && lineScale(line);
  const topLabel = [options.number(top), options.unit].filter(Boolean).join(" ");
  return b2`<div class="look-plot" style="height: ${plot + BORDER}px">
            <svg width=${width} height=${plot} role="img">
                <line class="grid" x1="0" x2=${width} y1=${y3(top / 2)} y2=${y3(top / 2)}></line>
                ${headroom ? w`<line class="grid" x1="0" x2=${width} y1=${headroom} y2=${headroom}></line>` : A}
                ${hovered < 0 ? A : w`<rect class="hover" x=${hovered * slot} y="0" width=${slot} height=${plot}></rect>`}
                ${bars.map(
    (bar, index) => bar.value === void 0 ? A : w`<rect x=${index * slot + (slot - barWidth) / 2} y=${Math.min(plot - 1, Math.max(headroom, y3(bar.value)))} width=${barWidth}
                              height=${Math.min(plot - headroom, Math.max(1, plot - y3(bar.value)))} rx=${Math.min(2, barWidth / 3)} fill=${bar.color}
                              fill-opacity=${line ? 0.5 : 1}></rect>
                              ${bar.value > top ? cutMark(index * slot + slot / 2, headroom, barWidth, bar.color) : A}`
  )}
                ${goal ? w`<line class="goal" x1="0" x2=${width} y1=${y3(goal.value)} y2=${y3(goal.value)}></line>` : A}
                ${line && scale ? lineOver(line, scale, { plot, headroom }, slot) : A}
                ${bars.map((bar, index) => w`<rect class="hit" data-date=${bar.date} x=${index * slot} y="0" width=${slot} height=${plot}></rect>`)}
            </svg>
            ${numberAt(headroom, topLabel)} ${numberAt(y3(top / 2), options.number(top / 2))}
            ${goal ? goalLabel(y3(goal.value), goal.label, topLabel.length, headroom) : A}
            ${line && scale ? b2`<span class="look-plate number right" style="top: ${headroom + NUMBER_GAP}px">${line.label(scale.high)}</span
                          ><span class="look-plate number right" style="bottom: ${NUMBER_GAP}px">${line.label(scale.low)}</span>` : A}
            ${options.legend ?? A}
        </div>
        ${dates2 ? b2`<svg width=${options.width} height=${AXIS}>
                      ${[...dates2].map(([index, label]) => axisLabel(index * slot + slot / 2 + 1, options.width, AXIS - 4, label))}
                  </svg>` : A}`;
}
function cutMark(x2, y3, width, color) {
  const half = width / 2 + 3;
  return w`<path class="break" d="M${x2 - half},${y3 + 13}l${2 * half},-5M${x2 - half},${y3 + 18}l${2 * half},-5"></path>
        <path d="M${x2 - 4},${y3 + 5}l4,-4l4,4" fill="none" stroke=${color} stroke-width="1.5"></path>`;
}
var TIP_GAP = 6;
function tooltipPosition(part, card, top, scale) {
  const middle = (part.left + part.width / 2 - card.left) / scale;
  const width = card.width / scale;
  const flip = middle > width / 2;
  const gap = part.width / scale / 2 + TIP_GAP;
  return { x: flip ? width - middle + gap : middle + gap, top: (top - card.top) / scale, flip };
}
function lineScale(line) {
  const present = line.values.flatMap((value) => value === void 0 ? [] : [value]);
  return present.length ? { low: Math.floor(Math.min(...present)) - 1, high: Math.ceil(Math.max(...present)) + 1 } : void 0;
}
function lineOver(line, { low, high }, { plot, headroom }, slot) {
  const y3 = (value) => headroom + (1 - (value - low) / (high - low)) * (plot - headroom);
  const x2 = (index) => index * slot + slot / 2;
  let path = "";
  let drawing = false;
  line.values.forEach((value, index) => {
    if (value === void 0) {
      drawing = false;
      return;
    }
    path += `${drawing ? "L" : "M"}${x2(index).toFixed(1)},${y3(value).toFixed(1)}`;
    drawing = true;
  });
  return w`<path class="halo" d=${path}></path>
        <path d=${path} fill="none" stroke=${line.color} stroke-width="2.5" stroke-linejoin="round"></path>
        ${line.values.map(
    (value, index) => value === void 0 ? A : w`<circle class="dot" cx=${x2(index)} cy=${y3(value)} r="2.6" fill=${line.color}></circle>`
  )}`;
}
function scatter(points, options) {
  const { step } = options;
  const width = options.width - BORDER;
  const plot = options.height - BORDER - AXIS;
  const headroom = legendRoom(plot);
  const xs = points.map((point) => point.x);
  const low = Math.floor(Math.min(...xs) - step / 2);
  const high = Math.ceil(Math.max(...xs) + step / 2);
  const top = roundTop(Math.max(options.goal ? options.goal * 1.6 : 0, ...points.map((point) => point.y)));
  const x2 = (value) => NUMBERS + (value - low) / (high - low) * (width - NUMBERS - EDGE);
  const y3 = (value) => headroom + (1 - value / top) * (plot - headroom);
  const ticks2 = [];
  for (let tick = Math.ceil(low / step) * step; tick <= high; tick += step) {
    ticks2.push(tick);
  }
  const quarters = y3(0) - y3(top / 4) < NUMBER_HEIGHT + NUMBER_GAP ? [1, 2] : [1, 2, 3, 4];
  const lines = quarters.map((quarter) => top / quarters.length * quarter);
  return b2`<div class="look-plot" style="height: ${plot + BORDER}px">
            <svg width=${width} height=${plot} role="img">
                ${lines.filter((tick) => y3(tick) > 0).map((tick) => w`<line class="grid" x1="0" x2=${width} y1=${y3(tick)} y2=${y3(tick)}></line>`)}
                ${ticks2.map((tick) => w`<line class="grid" x1=${x2(tick)} x2=${x2(tick)} y1="0" y2=${plot}></line>`)}
                ${options.goal === void 0 ? A : w`<line class="goal" x1="0" x2=${width} y1=${y3(options.goal)} y2=${y3(options.goal)}></line>`}
            </svg>
            ${lines.map((tick) => numberAt(y3(tick), tick === top ? `${options.number(tick)} ${options.unit}` : options.number(tick)))}
            <svg class="dots" width=${width} height=${plot}>
                ${points.filter((point) => !point.hidden).map(
    (point) => w`<circle cx=${x2(point.x)} cy=${y3(point.y)} r="4.5" fill=${point.color} fill-opacity="0.85"
                                class="hit" data-date=${point.date}></circle>`
  )}
            </svg>
            ${options.legend}
        </div>
        <svg width=${options.width} height=${AXIS}>
            ${ticks2.map((tick) => axisLabel(x2(tick) + 1, options.width, AXIS - 4, options.xLabel(tick)))}
        </svg>`;
}

// src/const.ts
var CARD_VERSION = "2.1.1";

// src/format.ts
var dates = /* @__PURE__ */ new Map();
var numbers = /* @__PURE__ */ new Map();
function dateFormat(locale, options) {
  const key = JSON.stringify([locale, options]);
  let format = dates.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(locale, options);
    dates.set(key, format);
  }
  return format;
}
function numberFormat(locale, options) {
  const key = JSON.stringify([locale, options]);
  let format = numbers.get(key);
  if (!format) {
    format = new Intl.NumberFormat(locale, options);
    numbers.set(key, format);
  }
  return format;
}

// src/data.ts
var DEFAULT_LIMITS = { ahi_limit: 5, leak_limit: 24, usage_hours: 4 };
function addDays(date, days) {
  const day = /* @__PURE__ */ new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + days);
  return day.toISOString().slice(0, 10);
}
function metricValue(night, metric) {
  if (!night) {
    return void 0;
  }
  return metric === "usage" ? night.usage_minutes === void 0 ? void 0 : night.usage_minutes / 60 : night[metric];
}
function used(night) {
  return (night?.usage_minutes ?? 0) > 0;
}
function badOver(metric, limits) {
  return metric === "ahi" ? 2 * limits.ahi_limit : Math.round(limits.leak_limit * 50 / 3) / 10;
}
function level(metric, value, limits) {
  if (value === void 0) {
    return void 0;
  }
  switch (metric) {
    case "ahi":
      return value < limits.ahi_limit ? "good" : value <= badOver("ahi", limits) ? "high" : "bad";
    case "leak":
      return value < limits.leak_limit ? "good" : value <= badOver("leak", limits) ? "high" : "bad";
    case "usage":
      return value >= limits.usage_hours ? "good" : value > 0 ? "high" : "bad";
    case "score":
      return value >= 80 ? "good" : value >= 60 ? "high" : "bad";
  }
}
function latestNight(nights) {
  return [...nights].reverse().find(used) ?? nights.at(-1);
}
function steppedNights(nights) {
  const stepped = nights.filter(used);
  return stepped.length ? stepped : nights;
}
var CUT_TIMES = 10;
function cutOver(metric, limits) {
  return metric === "ahi" ? CUT_TIMES * limits.ahi_limit : metric === "leak" ? CUT_TIMES * limits.leak_limit : void 0;
}
function windowEnd(nights, today) {
  const yesterday = addDays(today, -1);
  const newest = nights.at(-1)?.date;
  return newest && newest > yesterday ? newest : yesterday;
}
function complianceEnd(nights, today) {
  const beforeLast = addDays(today, -2);
  const yesterday = addDays(today, -1);
  const newest = nights.at(-1)?.date;
  const end = newest && newest > beforeLast ? newest : beforeLast;
  return end < yesterday ? end : yesterday;
}
function nightsIn(nights, end, days) {
  const byDate = new Map(nights.map((night) => [night.date, night]));
  return Array.from({ length: days }, (_2, index) => {
    const date = addDays(end, index - days + 1);
    return { date, night: byDate.get(date) };
  });
}
function compliance(nights, end, limits) {
  const days = nightsIn(nights, end, 30);
  const kept = days.filter(({ night }) => (night?.usage_minutes ?? 0) >= limits.usage_hours * 60).length;
  return Math.round(kept / days.length * 100);
}
function roomStep(room) {
  return room === "temperature" ? 1 : 5;
}
function bins(nights, room) {
  const step = roomStep(room);
  const groups = /* @__PURE__ */ new Map();
  for (const night of nights) {
    const value = night[room];
    if (!used(night) || value === void 0 || night.ahi === void 0) {
      continue;
    }
    const from = Math.floor(value / step) * step;
    groups.set(from, [...groups.get(from) ?? [], night.ahi]);
  }
  return [...groups.entries()].sort(([a3], [b3]) => a3 - b3).map(([from, values]) => ({
    from,
    to: from + step,
    average: values.reduce((sum, value) => sum + value, 0) / values.length,
    least: Math.min(...values),
    most: Math.max(...values),
    count: values.length
  }));
}
function roomNights(nights, room) {
  return nights.filter((night) => used(night) && night.ahi !== void 0 && night[room] !== void 0);
}
var NIGHT = { from: 20, to: 36, every: 4 };
function placeOfHour(hour) {
  const { from, to } = NIGHT;
  return (Math.min(to, Math.max(from, hour)) - from) / (to - from) * 100;
}
function hourOfNight(iso, date, timeZone) {
  const parts = dateFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(new Date(iso));
  const part = (type) => parts.find((entry) => entry.type === type)?.value ?? "0";
  const day = `${part("year")}-${part("month")}-${part("day")}`;
  const hour = Number(part("hour")) + Number(part("minute")) / 60;
  return day > date ? hour + 24 : hour;
}
function sessionBar(night, timeZone) {
  if (!night.start || !night.end) {
    return void 0;
  }
  const left = Math.min(99, placeOfHour(hourOfNight(night.start, night.date, timeZone)));
  return { left, width: Math.max(1, placeOfHour(hourOfNight(night.end, night.date, timeZone)) - left) };
}
function monthDays(month, windowStart) {
  const weekday = (date) => ((/* @__PURE__ */ new Date(`${date}T00:00:00Z`)).getUTCDay() + 6) % 7;
  const first = `${month}-01`;
  const week = addDays(windowStart, -weekday(windowStart));
  const from = windowStart > first && week > first ? week : first;
  const length = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 0)).getUTCDate();
  const dates2 = Array.from({ length: length - Number(from.slice(8)) + 1 }, (_2, index) => addDays(from, index));
  return { blanks: weekday(from), dates: dates2 };
}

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
function listRowsField(held) {
  return held ? [] : [{ name: "list_rows", selector: { number: { min: 1, max: 20, step: 1, mode: "box" } } }];
}
var TYPING_MS = 350;
function typedOnly(after, before, texts) {
  const a3 = after ?? {};
  const b3 = before ?? {};
  const changed = [.../* @__PURE__ */ new Set([...Object.keys(a3), ...Object.keys(b3)])].filter((key) => JSON.stringify(a3[key]) !== JSON.stringify(b3[key]));
  return changed.length > 0 && changed.every((key) => texts.includes(key));
}
var Typing = class {
  constructor(host, send) {
    this.send = send;
    host.addEventListener("focusout", () => {
      if (this.pending !== void 0) this.now();
    });
  }
  /** A change made: a typed one waits, any other goes now. */
  changed(typed) {
    window.clearTimeout(this.pending);
    if (typed) this.pending = window.setTimeout(() => this.now(), TYPING_MS);
    else this.now();
  }
  now() {
    window.clearTimeout(this.pending);
    this.pending = void 0;
    this.send();
  }
};

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "ResMed myAir Sleep",
    description: "A CPAP's last night, how the nights have gone, and AHI against the bedroom's temperature and humidity",
    no_nights: "No nights yet",
    close: "Close",
    duration: "{hours} h {minutes} min",
    hours: "h",
    minutes: "min"
  },
  view: {
    last_night: "Last night",
    nights: "Nights",
    room: "Sleep and the room",
    night: "Night"
  },
  metric: {
    ahi: "AHI",
    usage: "Usage",
    leak: "Leak",
    score: "Score"
  },
  goal: {
    below: "below {value}",
    at_least: "at least {value}"
  },
  last: {
    points_short: "p",
    no_session: "The start time isn't known",
    mask_pairs: "Mask on/off",
    mask_pairs_short: "On/off",
    earlier: "Earlier night",
    later: "Later night"
  },
  calendar: {
    compliance: "{value} % kept, 30 days",
    unused: "no use"
  },
  room: {
    temperature: "Temperature",
    humidity: "Humidity",
    none: "No line",
    nights: "{count} nights",
    empty: "No night has the bedroom's temperature or humidity yet",
    average_ahi: "average AHI",
    ahi_nights: "avg AHI \xB7 nights",
    range_ahi: "range",
    nights_label: "nights"
  },
  editor: {
    entity: "Sensor of the machine",
    view: "View",
    view_last_night: "Last night",
    view_nights: "Nights over time",
    view_room: "Sleep and the room",
    layout: "Layout",
    layout_full: "Full",
    layout_line: "Line",
    title: "Title",
    title_helper: "Left empty, the title shown is the view's name. If a space is set as its content, the title is hidden. With no title and no icon the whole header is hidden, unless it says something else too.",
    icon: "Icon",
    icon_color: "Colour the icon by state",
    night_arrows: "Arrows to earlier nights",
    metrics: "Details shown",
    metrics_layout: "How they are shown",
    metrics_layout_chooser: "One at a time",
    metrics_layout_charts: "All as small charts",
    metric: "Shown first",
    metric_ahi: "AHI",
    metric_usage: "Usage",
    metric_leak: "Leak",
    metric_score: "Score",
    shown_as: "{name}, shown as",
    shown_as_bars: "Bars",
    shown_as_calendar: "Calendar",
    room_line: "Line over the bars",
    room_line_none: "None",
    room_line_temperature: "Temperature",
    room_line_humidity: "Humidity",
    room_chart: "Chart",
    room_chart_bins: "Averages by range",
    room_chart_scatter: "Each night as a dot",
    rooms: "Details shown",
    room: "Shown first",
    room_temperature: "Temperature",
    room_humidity: "Humidity",
    days: "Length of the chart",
    calendar_days: "Length of the calendar",
    days_unit: "days",
    list_rows: "Greatest height of the list, in rows",
    list_rows_calendar: "Height of the calendar, in rows",
    list_rows_helper: "Rows mean the rows of a sections view. Content longer than this scrolls.",
    limits: "Limits for the colours",
    ahi_limit: "AHI is good below",
    leak_limit: "Leak is good below (L/min)",
    usage_hours: "Usage is good from (h)"
  },
  error: {
    removed_options: "These options are no longer used, {options}. Remove them. The README's upgrade section has more.",
    invalid_option: "Unknown value in {options}",
    no_entity: "Select a ResMed myAir sensor in the card's settings",
    not_found: "Sensor not found",
    wrong_entity: "The selected sensor is not a ResMed myAir sensor",
    unavailable: "The nights are not available right now"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "ResMed myAir -uni",
    description: "CPAP-laitteen viime y\xF6, \xF6iden kehitys ja AHI:n vaihtelu makuuhuoneen l\xE4mp\xF6tilan ja kosteuden mukaan",
    no_nights: "Ei viel\xE4 \xF6it\xE4",
    close: "Sulje",
    duration: "{hours} h {minutes} min",
    hours: "h",
    minutes: "min"
  },
  view: {
    last_night: "Viime y\xF6",
    nights: "Y\xF6t",
    room: "Uni ja huone",
    night: "Y\xF6"
  },
  metric: {
    ahi: "AHI",
    usage: "K\xE4ytt\xF6",
    leak: "Vuoto",
    score: "Pisteet"
  },
  goal: {
    below: "alle {value}",
    at_least: "v\xE4hint\xE4\xE4n {value}"
  },
  last: {
    points_short: "p",
    no_session: "Alkamisaika ei ole tiedossa",
    mask_pairs: "Maskin irrotukset",
    mask_pairs_short: "Irrotukset",
    earlier: "Edellinen y\xF6",
    later: "Seuraava y\xF6"
  },
  calendar: {
    compliance: "Hoitoon sitoutuminen {value} %, 30 pv",
    unused: "ei k\xE4ytt\xF6\xE4"
  },
  room: {
    temperature: "L\xE4mp\xF6tila",
    humidity: "Kosteus",
    none: "Ei viivaa",
    nights: "{count} y\xF6t\xE4",
    empty: "Yhdelt\xE4k\xE4\xE4n y\xF6lt\xE4 ei ole viel\xE4 makuuhuoneen l\xE4mp\xF6tilaa tai kosteutta",
    average_ahi: "keskim\xE4\xE4r\xE4inen AHI",
    ahi_nights: "ka. AHI \xB7 \xF6it\xE4",
    range_ahi: "vaihteluv\xE4li",
    nights_label: "\xF6it\xE4"
  },
  editor: {
    entity: "Laitteen anturi",
    view: "N\xE4kym\xE4",
    view_last_night: "Viime y\xF6",
    view_nights: "\xD6iden kehitys",
    view_room: "Uni ja huone",
    layout: "Asettelu",
    layout_full: "T\xE4ysi",
    layout_line: "Rivi",
    title: "Otsikko",
    title_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 otsikkona n\xE4ytet\xE4\xE4n n\xE4kym\xE4n nimi. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, otsikko piilotetaan. Ilman otsikkoa ja kuvaketta koko otsikkorivi piilotetaan, jos siin\xE4 ei ole muuta tietoa.",
    icon: "Kuvake",
    icon_color: "V\xE4rit\xE4 kuvake tilan mukaan",
    night_arrows: "Nuolet aiempiin \xF6ihin",
    metrics: "N\xE4ytett\xE4v\xE4t tiedot",
    metrics_layout: "Tietojen esitys",
    metrics_layout_chooser: "Yksi kerrallaan",
    metrics_layout_charts: "Kaikki pienin\xE4 kaavioina",
    metric: "Aluksi n\xE4ytett\xE4v\xE4 tieto",
    metric_ahi: "AHI",
    metric_usage: "K\xE4ytt\xF6",
    metric_leak: "Vuoto",
    metric_score: "Pisteet",
    shown_as: "{name}, esitystapa",
    shown_as_bars: "Pylv\xE4\xE4t",
    shown_as_calendar: "Kalenteri",
    room_line: "Viiva pylv\xE4iden p\xE4\xE4ll\xE4",
    room_line_none: "Ei mit\xE4\xE4n",
    room_line_temperature: "L\xE4mp\xF6tila",
    room_line_humidity: "Kosteus",
    room_chart: "Kaavio",
    room_chart_bins: "Keskiarvot ryhmitt\xE4in",
    room_chart_scatter: "Jokainen y\xF6 pisteen\xE4",
    rooms: "N\xE4ytett\xE4v\xE4t tiedot",
    room: "Aluksi n\xE4ytett\xE4v\xE4 tieto",
    room_temperature: "L\xE4mp\xF6tila",
    room_humidity: "Kosteus",
    days: "Kaavion pituus",
    calendar_days: "Kalenterin pituus",
    days_unit: "pv",
    list_rows: "Listan suurin korkeus rivein\xE4",
    list_rows_calendar: "Kalenterin korkeus rivein\xE4",
    list_rows_helper: "Riveill\xE4 tarkoitetaan osiot-n\xE4kym\xE4n rivej\xE4. T\xE4t\xE4 pidempi sis\xE4lt\xF6 vierii.",
    limits: "V\xE4rien rajat",
    ahi_limit: "AHI on hyv\xE4 alle",
    leak_limit: "Vuoto on hyv\xE4 alle (L/min)",
    usage_hours: "K\xE4ytt\xF6 on hyv\xE4 v\xE4hint\xE4\xE4n (h)"
  },
  error: {
    removed_options: "N\xE4m\xE4 asetukset eiv\xE4t ole en\xE4\xE4 k\xE4yt\xF6ss\xE4, {options}. Poista ne. Lis\xE4tietoja README:n p\xE4ivitysosiosta.",
    invalid_option: "Tuntematon arvo asetuksessa {options}",
    no_entity: "Valitse ResMed myAir -laitteen anturi kortin asetuksista",
    not_found: "Anturia ei l\xF6ydy",
    wrong_entity: "Valittu anturi ei ole ResMed myAir -laitteen anturi",
    unavailable: "\xD6iden tiedot eiv\xE4t ole juuri nyt saatavilla"
  }
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
function translate(language, key) {
  for (const code of languageCodes(language)) {
    const text = read(LANGUAGES[code], key);
    if (text !== void 0) {
      return text;
    }
  }
  return read(LANGUAGES.en, key) ?? key;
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
var DEFAULTS = {
  view: "last_night",
  layout: "full",
  icon: DEFAULT_ICON,
  icon_color: true,
  night_arrows: false,
  metrics_layout: "chooser",
  room_chart: "bins",
  room_line: "temperature",
  days: DEFAULT_DAYS,
  calendar_days: DEFAULT_CALENDAR_DAYS,
  ...DEFAULT_LIMITS
};
var SHOWN_AS = "shown_as_";
function cardEntities(hass) {
  return Object.values(hass.entities ?? {}).filter(
    (entry) => entry?.platform === "resmed_myair_sleep" && entry.entity_id.startsWith("sensor.") && hass.states[entry.entity_id]
  ).sort((a3, b3) => Number(b3?.translation_key === "ahi") - Number(a3?.translation_key === "ahi")).map((entry) => entry?.entity_id ?? "");
}
function formData(config) {
  const metrics = metricsOf(config);
  const rooms = roomsOf(config);
  return {
    ...DEFAULTS,
    ...config,
    metrics,
    rooms,
    metric: config.metric && metrics.includes(config.metric) ? config.metric : metrics[0],
    room: config.room && rooms.includes(config.room) ? config.room : rooms[0],
    ...Object.fromEntries(METRICS.map((metric) => [`${SHOWN_AS}${metric}`, config.calendars?.includes(metric) ? "calendar" : "bars"]))
  };
}
function configFromForm(data, before) {
  const config = Object.fromEntries(Object.entries(data).filter(([key]) => !key.startsWith(SHOWN_AS)));
  const ticked = (key, all, shown) => {
    const picked = all.filter((item) => config[key]?.includes(item));
    const kept = picked.length ? picked : shown;
    if (kept.length === all.length) {
      delete config[key];
    } else {
      config[key] = kept;
    }
    return kept;
  };
  const metrics = ticked("metrics", METRICS, metricsOf(before));
  const rooms = ticked("rooms", ROOMS, roomsOf(before));
  if (config.metric === metrics[0] || !metrics.includes(config.metric)) {
    delete config.metric;
  }
  if (config.room === rooms[0] || !rooms.includes(config.room)) {
    delete config.room;
  }
  const calendars = METRICS.filter((metric) => data[`${SHOWN_AS}${metric}`] === "calendar");
  if (calendars.length) {
    config.calendars = calendars;
  } else {
    delete config.calendars;
  }
  config.icon ?? (config.icon = "");
  for (const [key, value] of Object.entries(DEFAULTS)) {
    if (config[key] === value) {
      delete config[key];
    }
  }
  for (const [key, value] of Object.entries(config)) {
    if (value === void 0 || value === null || value === "" && key !== "icon") {
      delete config[key];
    }
  }
  return config;
}
function ticks(name, values, label) {
  return {
    name,
    selector: { select: { multiple: true, mode: "list", options: values.map((value) => ({ value, label: label(value) })) } }
  };
}
function viewSchema(config, text) {
  const days = (name) => ({
    name,
    selector: { number: { min: 7, max: 3650, mode: "box", unit_of_measurement: text("editor.days_unit") } }
  });
  if (config.view === "nights") {
    const metrics = metricsOf(config);
    const several = metrics.length > 1;
    const charts = asCharts(config);
    return [
      ticks("metrics", METRICS, (metric) => text(`metric.${metric}`)),
      ...several ? [dropdown("metrics_layout", METRICS_LAYOUTS, text)] : [],
      ...several && !charts ? [dropdown("metric", metrics, text)] : [],
      ...charts ? [] : metrics.map((metric) => ({
        name: `${SHOWN_AS}${metric}`,
        required: true,
        selector: {
          select: {
            mode: "dropdown",
            options: ["bars", "calendar"].map((value) => ({ value, label: text(`editor.shown_as_${value}`) }))
          }
        }
      })),
      ...hasBars(config) ? [dropdown("room_line", LINES, text)] : [],
      ...charts || hasBars(config) ? [days("days")] : [],
      ...hasCalendar(config) ? [days("calendar_days")] : []
    ];
  }
  if (config.view === "room") {
    return [
      dropdown("room_chart", ROOM_CHARTS, text),
      ticks("rooms", ROOMS, (room) => text(`room.${room}`)),
      ...roomsOf(config).length > 1 ? [dropdown("room", ROOMS, text)] : [],
      days("days")
    ];
  }
  return isLine(config) ? [] : [{ name: "night_arrows", selector: { boolean: {} } }];
}
function schema(config, text) {
  const number = (name, step) => ({ name, selector: { number: { min: step, step, mode: "box" } } });
  const lastNight = (config.view ?? "last_night") === "last_night";
  const list = hasCalendar(config) || config.view === "room" && config.room_chart !== "scatter";
  return [
    dropdown("view", VIEWS, text),
    ...lastNight ? [layoutField(LAYOUTS, text)] : [],
    { name: "title", selector: { text: {} } },
    // The line's disc holds the score.
    ...isLine(config) ? [] : [{ name: "icon", selector: { icon: {} } }],
    ...colorsIcon(config) ? [{ name: "icon_color", selector: { boolean: {} } }] : [],
    { name: "entity", required: true, selector: { entity: { filter: [{ integration: "resmed_myair_sleep" }] } } },
    ...viewSchema(config, text),
    ...list ? listRowsField(heightStyle(config, "grid") !== "") : [],
    {
      name: "limits",
      type: "expandable",
      flatten: true,
      schema: [number("ahi_limit", 0.5), number("leak_limit", 1), number("usage_hours", 0.5)]
    }
  ];
}
var ResmedMyairSleepCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:resmed-myair-sleep-card" };
    this.typing = new Typing(this, () => this.send());
  }
  setConfig(config) {
    this.config = { ...config };
  }
  render() {
    if (!this.hass) {
      return A;
    }
    const text = (key) => this.text(key);
    return b2`
            <ha-form
                .hass=${this.hass}
                .data=${formData(this.config)}
                .schema=${schema(this.config, text)}
                .computeLabel=${(entry) => this.label(entry.name)}
                .computeHelper=${(entry) => helperOf(text, entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>
        `;
  }
  label(name) {
    if (name.startsWith(SHOWN_AS)) {
      return this.text("editor.shown_as").replace("{name}", this.text(`metric.${name.slice(SHOWN_AS.length)}`));
    }
    return this.text(name === "list_rows" && hasCalendar(this.config) ? "editor.list_rows_calendar" : `editor.${name}`);
  }
  valueChanged(event) {
    event.stopPropagation();
    const config = configFromForm(event.detail.value, this.config);
    const typed = typedOnly(config, this.config, ["title", "days", "calendar_days"]);
    this.config = config;
    this.typing.changed(typed);
  }
  send() {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
  }
  text(key) {
    return translate(this.language(), key);
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
};
__decorateClass([
  n4({ attribute: false })
], ResmedMyairSleepCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], ResmedMyairSleepCardEditor.prototype, "config", 2);
if (!customElements.get("resmed-myair-sleep-card-editor")) {
  customElements.define("resmed-myair-sleep-card-editor", ResmedMyairSleepCardEditor);
}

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
var lookSegments = /* @__PURE__ */ (() => i`
    .look-segments {
        flex: none;
        display: flex;
        box-sizing: border-box;
        height: 28px;
        border: 1px solid var(--divider-color);
        border-radius: 14px;
        overflow: hidden;
    }

    .look-segment {
        flex: 1 1 0;
        min-width: 0;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        padding: 0 4px;
        border: 0;
        background: none;
        font: inherit;
        font-size: 12px;
        line-height: 16px;
        white-space: nowrap;
        color: var(--secondary-text-color);
        cursor: pointer;
        --mdc-icon-size: 16px;
    }

    .look-segment ha-icon {
        flex: none;
        display: flex;
    }

    .look-segment-count {
        flex: none;
        font-weight: 600;
        color: var(--primary-text-color);
    }

    .look-segment.on,
    .look-segment.on .look-segment-count {
        color: var(--primary-color);
    }

    .look-segment.on {
        font-weight: 500;
        background: color-mix(in srgb, var(--primary-color) 14%, transparent);
    }

    .look-segment .look-segment-count.look-warns {
        color: var(--warning-color, #ffa600);
    }

    .look-segments.look-names ha-icon {
        display: none;
    }

    /* Out of the way but laid out, so it can still be measured. */
    .look-segments.look-icons .look-segment-name {
        position: absolute;
        visibility: hidden;
    }

    .look-segment:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: -2px;
        border-radius: 14px;
    }

    @media (hover: hover) {
        .look-segment:not(.on):hover {
            color: var(--primary-text-color);
        }
    }
`)();
function segments(choices, chosen, pick) {
  return b2`<div class="look-segments" role="group">
        ${choices.map(
    ({ value, name, icon, count, warns }) => b2`<button
                    type="button"
                    class="look-segment ${value === chosen ? "on" : ""}"
                    aria-pressed=${value === chosen ? "true" : "false"}
                    aria-label=${count === void 0 ? name : `${name} ${count}`}
                    @click=${() => pick(value)}
                >
                    <ha-icon icon=${icon}></ha-icon>
                    <span class="look-segment-name">${name}</span>
                    ${count === void 0 ? A : b2`<b class="look-segment-count ${warns ? "look-warns" : ""}">${count}</b>`}
                </button>`
  )}
    </div>`;
}
var SEGMENT = { gap: 4, icon: 20, padding: 12, bold: 1.04 };
function fitSegments(root) {
  for (const control of root.querySelectorAll(".look-segments")) {
    const all = [...control.querySelectorAll(".look-segment")];
    if (!all.length || !control.clientWidth) continue;
    const name = (segment) => segment.querySelector(".look-segment-name");
    const widest = Math.max(
      ...all.map((segment) => {
        const count = segment.querySelector(".look-segment-count");
        return name(segment).scrollWidth * SEGMENT.bold + (count ? count.offsetWidth + SEGMENT.gap : 0);
      })
    );
    const room = control.clientWidth / all.length - SEGMENT.padding;
    const icons = widest > room;
    control.classList.toggle("look-icons", icons);
    control.classList.toggle("look-names", !icons && widest + SEGMENT.icon > room);
    for (const segment of all) segment.title = icons ? name(segment).textContent : "";
  }
}
var lookLine = /* @__PURE__ */ (() => i`
    .look-line {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 10px;
        box-sizing: border-box;
        height: 56px;
        padding: 12px;
    }

    /* A line inside a card of 56 px, rather than the card itself, has what the card's border leaves, or it runs past the
       card's inside and its content sits below the middle. A panel view and some themes set the border's width to a 0
       without a unit, which makes the sum invalid, so the least height fills the card where a line has no disc. */
    .look-line.look-line-inset {
        height: calc(56px - 2 * var(--ha-card-border-width, 1px));
        min-height: min(56px, 100%);
    }

    .look-line-main {
        flex: 0 1 auto;
        min-width: 0;
        font-size: 16px;
        line-height: 24px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* Its basis is 0, so the main text has the first claim on the room. The words and the icons lie in one cell, the
       hidden one keeping its width, so each can be measured whichever is shown. */
    .look-line-rest {
        flex: 1 1 0;
        min-width: 0;
        display: grid;
        justify-items: end;
        font-size: 13px;
        line-height: 20px;
        color: var(--secondary-text-color);
    }

    .look-rest-long,
    .look-rest-short {
        grid-area: 1 / 1;
        max-width: 100%;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .look-rest-short {
        display: flex;
        align-items: center;
        gap: 10px;
        visibility: hidden;
    }

    .look-fit-icons .look-rest-long,
    .look-fit-none .look-rest-long {
        visibility: hidden;
    }

    .look-fit-icons .look-rest-short {
        visibility: visible;
    }

    .look-rest-item {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        --mdc-icon-size: 16px;
    }

    .look-rest-item ha-icon {
        display: flex;
    }

    /* A part that is only an icon, in the words before the rest. */
    .look-rest-icon {
        display: inline-flex;
        vertical-align: -3px;
        margin-inline-end: 6px;
        --mdc-icon-size: 16px;
    }

    .look-rest-short .look-rest-icon {
        margin-inline-end: 0;
    }

    /* Hidden but still laid out, out of the flow at the row's end, so measureLine() can read the room it needs. */
    .look-line-iconic .look-line-label {
        position: absolute;
        inset-inline-end: 0;
        visibility: hidden;
        white-space: nowrap;
        pointer-events: none;
    }
`)();
function lineRest(parts, fit) {
  const icon = (part) => {
    const title = part.title ?? part.long ?? "";
    return b2`<ha-icon
            class="look-rest-icon ${part.tone ?? ""}"
            icon=${part.icon ?? ""}
            title=${title}
            aria-label=${title}
        ></ha-icon>`;
  };
  const worded = parts.filter((part) => part.long);
  return b2`<span class="look-line-rest">
        <span class="look-rest-long" aria-hidden=${fit.rest === "words" ? "false" : "true"}
            >${parts.filter((part) => !part.long && part.icon).map(icon)}${worded.map(
    (part, index) => b2`${index ? " \xB7 " : ""}<span class=${part.tone ?? ""} title=${part.title ?? A}>${part.long}</span>`
  )}</span
        >
        <span class="look-rest-short" aria-hidden=${fit.rest === "icons" ? "false" : "true"}>
            ${parts.filter((part) => part.icon && !part.minor).map(
    (part) => part.long || part.short !== void 0 ? b2`<span
                              class="look-rest-item ${part.tone ?? ""}"
                              title=${part.title ?? part.long ?? ""}
                              aria-label=${part.title ?? part.long ?? ""}
                              ><ha-icon icon=${part.icon}></ha-icon>${part.short ?? A}</span
                          >` : icon(part)
  )}
        </span>
    </span>`;
}
var SLACK_PX = 0.01;
var LABEL_ROOM_PX = 24;
function measureLine(root, drawn) {
  const cut = (part) => !!part && part.scrollWidth > part.clientWidth + SLACK_PX;
  const empty = (part) => !part || !part.textContent?.trim() && !part.childElementCount;
  const main = root.querySelector(".look-line-main");
  const text = root.querySelector(".look-line-label");
  let label = true;
  if (text && main) {
    if (drawn.label) {
      label = !cut(main);
    } else {
      const free = root.querySelector(".look-line-rest")?.clientWidth ?? 0;
      label = !cut(main) && free >= text.offsetWidth + LABEL_ROOM_PX;
    }
  }
  const long = root.querySelector(".look-rest-long");
  const short = root.querySelector(".look-rest-short");
  const rest = empty(long) || !cut(long) ? "words" : !empty(short) && !cut(short) ? "icons" : "none";
  return { rest, label };
}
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
var lookTip = /* @__PURE__ */ (() => i`
    .look-tip {
        position: absolute;
        z-index: 2;
        box-sizing: border-box;
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        white-space: nowrap;
        pointer-events: none;
    }

    .look-tip[hidden] {
        display: none;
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
  const above2 = at.top - IDS_GAP_PX - height;
  popup.style.left = `${Math.max(left, IDS_EDGE_PX)}px`;
  popup.style.top = `${above2 >= IDS_EDGE_PX ? above2 : at.bottom + IDS_GAP_PX}px`;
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
function nothingToShow(icon, text, { middle = false, beside = false } = {}) {
  return message(`${middle ? "look-middle" : ""} ${middle && beside ? "look-beside" : ""}`.trim(), icon, text, []);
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
        /* The dialog itself takes the focus after a press on nothing in it, and a key then outlines all of it. */
        outline: none;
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
  const lowest = window.innerHeight - dialog.offsetHeight - DIALOG_EDGE_PX;
  dialog.style.top = `${Math.max(Math.min(box.top, lowest), DIALOG_EDGE_PX)}px`;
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

// src/styles.ts
var cardStyles = [
  lookHeader,
  lookScroll,
  lookPills,
  lookSegments,
  lookMessage,
  lookLine,
  lookPlot,
  lookTip,
  lookDialog,
  fadeStyles,
  i`
        :host {
            display: block;
            --sleep-good: var(--sleep-good-color, var(--success-color, #43a047));
            --sleep-high: var(--sleep-high-color, var(--warning-color, #ffa600));
            --sleep-bad: var(--sleep-bad-color, var(--error-color, #db4437));
            --sleep-session: var(--sleep-score-color, var(--primary-color, #03a9f4));
            --sleep-temperature: var(--sleep-temperature-color, #9c6ade);
            --sleep-humidity: var(--sleep-humidity-color, var(--info-color, #039be5));
            --plot-border: color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
            --plot-ground: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
            --plot-grid: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            --sleep-track: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
            --sleep-slide: 0.6s ease-out;
        }
        ha-card {
            display: flex;
            flex-direction: column;
            gap: ${PART_GAP}px;
            box-sizing: border-box;
            position: relative;
            padding: 16px;
            overflow: hidden;
            transition: none;
        }
        ha-card.narrow {
            padding: 12px;
        }
        ha-card.narrow > * {
            --look-pad: 12px;
        }
        ha-card.line {
            padding: 0;
            gap: 0;
        }
        ha-card > * {
            flex: none;
        }
        /* The card's own gap is between them already. */
        .look-header + .look-message:not(.look-middle) {
            margin-top: 0;
        }
        .muted {
            color: var(--secondary-text-color);
        }
        .tap {
            cursor: pointer;
        }
        .tap:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: 1px;
        }

        /* The header's right: the night's date, between arrows when asked for, or a small text. */
        .aside {
            flex: none;
            font-size: 12px;
            color: var(--secondary-text-color);
            white-space: nowrap;
        }
        .date {
            flex: none;
            font-size: 13px;
            color: var(--secondary-text-color);
            white-space: nowrap;
        }
        .date.chosen {
            color: var(--primary-color);
        }
        .stepper {
            flex: none;
            display: flex;
            align-items: center;
            margin-inline-end: -6px;
        }
        /* Centred on its capitals rather than its line box, so it is level with the chevrons. */
        .stepper .date {
            min-width: 64px;
            text-align: center;
            text-box: trim-both cap alphabetic;
        }
        .arrow {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 32px;
            height: 32px;
            padding: 0;
            border: none;
            border-radius: 50%;
            background: none;
            color: var(--secondary-text-color);
            cursor: pointer;
            --mdc-icon-size: 20px;
        }
        .arrow:disabled {
            opacity: 0.3;
            cursor: default;
        }

        .close {
            flex: none;
            display: grid;
            place-items: center;
            width: 40px;
            height: 40px;
            margin: -4px -8px -4px 0;
            padding: 0;
            border: none;
            border-radius: 50%;
            background: none;
            color: var(--secondary-text-color);
            line-height: 0;
            cursor: pointer;
            --mdc-icon-size: 20px;
        }
        .close:focus-visible,
        .arrow:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: 1px;
        }

        /* Last night: the score's ring beside the night, whose track is level with the ring's centre. */
        .night {
            display: flex;
            align-items: flex-start;
            gap: 12px;
        }
        .ring {
            flex: none;
            position: relative;
            width: 46px;
            height: 46px;
            border-radius: 50%;
        }
        .ring svg {
            display: block;
            transform: rotate(-90deg);
        }
        .ring circle {
            fill: none;
        }
        .ring-track {
            stroke: var(--sleep-track);
        }
        .ring-fill {
            stroke-linecap: round;
            transition:
                stroke-dasharray var(--sleep-slide),
                stroke var(--sleep-slide);
        }
        .ring > span {
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 16px;
            font-weight: 600;
        }
        .timeline {
            flex: 1 1 auto;
            min-width: 0;
            margin-top: 9px;
        }
        .track {
            position: relative;
            height: 28px;
            box-sizing: border-box;
            border: 1px solid var(--plot-border);
            border-radius: 7px;
            background: var(--plot-ground);
            overflow: hidden;
        }
        .track i {
            position: absolute;
            inset: 0 auto;
            width: 1px;
            background: var(--plot-grid);
        }
        .session {
            position: absolute;
            inset: 3px auto;
            box-sizing: border-box;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 5px;
            border: 1px solid var(--sleep-session);
            border-radius: 4px;
            background: color-mix(in srgb, var(--sleep-session) 35%, transparent);
            overflow: hidden;
        }
        .session,
        .session-beside,
        .no-session {
            font-size: 11px;
            white-space: nowrap;
        }
        .session-beside,
        .no-session {
            position: absolute;
            line-height: 26px;
        }
        .no-session {
            inset: 0;
            text-align: center;
            color: var(--secondary-text-color);
        }
        .hours {
            position: relative;
            height: ${AXIS}px;
            font-size: 10.5px;
            line-height: ${AXIS}px;
            color: var(--secondary-text-color);
        }
        .hours span {
            position: absolute;
            transform: translateX(-50%);
        }
        .hours span:first-child {
            transform: none;
        }
        .hours span:last-child {
            transform: translateX(-100%);
        }
        .tiles {
            flex: 1 1 0;
            min-height: 0;
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            grid-auto-rows: minmax(0, 1fr);
            gap: 8px;
            container-type: inline-size;
        }
        /* The hours' line ends in 4 px of its own air, and a low card needs it. */
        .tiles:not(.large) {
            margin-top: -6px;
        }
        .tile {
            min-width: 0;
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
            justify-content: center;
            padding: 3px 7px;
            border-radius: 12px;
            background: var(--plot-ground);
            white-space: nowrap;
        }
        .tile-head {
            display: flex;
            justify-content: space-between;
            gap: 4px;
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
        }
        .tile-name {
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .tile-head > span + span,
        .tile-under {
            font-size: 11px;
        }
        /* Smaller on a narrow card, where the longest usage and leak would run over the tile. */
        .tile-value {
            font-size: min(20px, 6.2cqi);
            line-height: 24px;
            font-weight: 500;
        }
        .tile-value small {
            margin-inline-start: 2px;
            font-size: 11px;
            font-weight: 400;
            color: var(--secondary-text-color);
        }
        .tile-under {
            line-height: 14px;
            color: var(--secondary-text-color);
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .progress,
        .meter {
            display: block;
            border-radius: 99px;
            background: var(--sleep-track);
            overflow: hidden;
        }
        .progress {
            height: 4px;
            margin: 3px 0 2px;
        }
        .progress i,
        .meter i {
            display: block;
            height: 100%;
            border-radius: 99px;
            transition:
                width var(--sleep-slide),
                background-color var(--sleep-slide);
        }

        /* Last night in one row. */
        .look-line.tap:focus-visible {
            outline-offset: -2px;
            border-radius: calc(var(--ha-card-border-radius, 12px) - 1px);
        }
        .look-disc.score {
            color: var(--look-state);
            font-size: 14px;
            font-weight: 600;
            line-height: 32px;
        }
        .look-disc.wide {
            font-size: 12px;
        }
        .look-disc.score small {
            font-size: 10px;
            font-weight: 500;
            margin-inline-start: 1px;
            color: var(--primary-text-color);
        }
        .look-rest-long .high,
        .look-rest-item.high ha-icon {
            color: var(--sleep-high);
        }
        .look-rest-long .bad,
        .look-rest-item.bad ha-icon {
            color: var(--sleep-bad);
        }
        .look-dialog {
            padding: 0;
            overflow: auto;
        }
        /* The whole card in the dialog draws no frame of its own, as the dialog is its card. Set on the card, not on the
           dialog, whose own background reads the same variable. */
        :host([in-dialog]) ha-card {
            --ha-card-border-width: 0;
            --ha-card-box-shadow: none;
            --ha-card-background: transparent;
        }

        /* The charts. The chart takes what the other parts leave, and is drawn to fit. */
        .chart {
            flex: 1 1 0;
            min-height: 0;
            overflow: hidden;
        }
        .look-plot.empty {
            height: 100%;
        }
        svg {
            display: block;
            overflow: visible;
            font-family: inherit;
        }
        svg text {
            font-size: 10.5px;
            fill: var(--secondary-text-color);
        }
        svg .grid {
            stroke: var(--plot-grid);
        }
        svg .goal {
            stroke: var(--sleep-high);
            stroke-width: 1.2;
        }
        svg .hover {
            fill: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }
        svg rect.hit {
            fill: transparent;
        }
        svg .halo {
            fill: none;
            stroke: var(--card-background-color);
            stroke-width: 6px;
            stroke-linejoin: round;
            stroke-opacity: 0.85;
        }
        svg .dot {
            stroke: var(--card-background-color);
            stroke-width: 1.2px;
        }
        /* A cut bar's two gaps, in the card's colour. */
        svg .break {
            fill: none;
            stroke: var(--card-background-color);
            stroke-width: 2.5px;
        }
        .dots {
            position: absolute;
            inset: 0;
        }
        .number {
            left: 3px;
            font-variant-numeric: tabular-nums;
        }
        .number.right {
            left: auto;
            right: 3px;
        }
        .number.goal-label {
            color: var(--sleep-high);
        }
        .small-label {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            font-size: 12px;
            line-height: ${SMALL_LABEL}px;
            color: var(--secondary-text-color);
        }
        .look-plot + .small-label {
            margin-top: ${SMALL_GAP}px;
        }

        /* A legend: what each colour means. In a plot it is the shared plate at its top right. */
        .legend {
            display: flex;
            gap: 8px;
            font-size: 11px;
            line-height: 16px;
            color: var(--secondary-text-color);
            white-space: nowrap;
        }
        .legend.look-legend {
            top: 3px;
            right: 3px;
            line-height: 18px;
            pointer-events: auto;
        }
        .legend button {
            all: unset;
            cursor: pointer;
        }
        .legend button:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: 1px;
            border-radius: 4px;
        }
        .legend button.off {
            opacity: 0.45;
            text-decoration: line-through;
        }
        .legend > [class]::before {
            content: "";
            display: inline-block;
            width: 8px;
            height: 8px;
            border-radius: 50%;
            margin-inline-end: 4px;
        }
        .legend .good::before {
            background: var(--sleep-good);
        }
        .legend .high::before {
            background: var(--sleep-high);
        }
        .legend .bad::before {
            background: var(--sleep-bad);
        }
        .legend .unused::before {
            background: color-mix(in srgb, var(--sleep-bad) 25%, transparent);
        }

        /* The calendar. */
        .months {
            flex: 1 1 0;
            min-height: 0;
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(136px, 1fr));
            align-content: start;
            gap: 8px;
        }
        .month {
            padding: 6px;
            border-radius: 7px;
            background: var(--plot-ground);
        }
        .month-name {
            margin-bottom: 4px;
            font-size: 12px;
            line-height: 16px;
            text-align: center;
            color: var(--secondary-text-color);
        }
        .month .grid {
            display: grid;
            grid-template-columns: repeat(7, minmax(0, 1fr));
            gap: 2px;
        }
        .weekday {
            font-size: 11px;
            line-height: 16px;
            text-align: center;
            color: var(--secondary-text-color);
        }
        .day {
            aspect-ratio: 1;
            display: grid;
            place-items: center;
            border-radius: 4px;
            font-size: 11px;
        }
        .day span {
            text-box: trim-both cap alphabetic;
        }
        .day.good {
            background: color-mix(in srgb, var(--sleep-good) 55%, transparent);
        }
        .day.high {
            background: color-mix(in srgb, var(--sleep-high) 60%, transparent);
        }
        .day.bad {
            background: color-mix(in srgb, var(--sleep-bad) 65%, transparent);
        }
        .day.unused {
            background: color-mix(in srgb, var(--sleep-bad) 12%, transparent);
        }

        /* The room's ranges. Their rows share what the card's last row leaves over. */
        .ranges {
            flex: 1 1 0;
            min-height: 0;
            display: flex;
            flex-direction: column;
        }
        .bins-head {
            flex: none;
            display: flex;
            justify-content: space-between;
            gap: 8px;
            font-size: 11px;
            line-height: ${BINS_HEAD}px;
            white-space: nowrap;
            color: var(--secondary-text-color);
        }
        /* As wide as the ranges under it, so the legend starts where the meters do. */
        .bins-head > :first-child {
            flex: none;
            width: 78px;
        }
        .bins-head .legend {
            flex: 1 1 0;
            min-width: 0;
            overflow: hidden;
            gap: 6px;
            line-height: ${BINS_HEAD}px;
        }
        .bins {
            flex: 1 1 0;
            min-height: 0;
            display: flex;
            flex-direction: column;
        }
        .bin {
            flex: 1 0 ${BIN}px;
            max-height: ${BIN + 16}px;
            display: grid;
            grid-template-columns: 78px minmax(0, 1fr) 64px;
            gap: 8px;
            align-items: center;
            font-size: 13px;
        }
        .meter {
            height: 8px;
        }
        .bin-value {
            font-weight: 600;
            text-align: end;
            white-space: nowrap;
        }
        .bin-value .muted {
            font-weight: 400;
        }

        /* The tooltip: a line for each value, with its colour. */
        .tip-heading {
            font-weight: 600;
        }
        .tip-line {
            display: flex;
            align-items: center;
            gap: 6px;
        }
        .tip-line i {
            width: 8px;
            height: 8px;
            border-radius: 50%;
        }
        .tip-line b {
            margin-inline-start: auto;
            padding-inline-start: 10px;
            font-weight: 600;
            font-variant-numeric: tabular-nums;
        }

        @media (hover: hover) {
            .arrow:not(:disabled):hover,
            .close:hover,
            .look-line.tap:hover,
            .ring.tap:hover {
                background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            }
            .arrow:not(:disabled):hover,
            .close:hover,
            .legend button:hover {
                color: var(--primary-text-color);
            }
            .tile.tap:hover {
                background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
            }
        }
        @media (prefers-reduced-motion: reduce) {
            .ring-fill,
            .progress i,
            .meter i {
                transition: none;
            }
        }
    `
];

// src/resmed-myair-sleep-card.ts
var RETRY = 6e4;
var REMOVED_OPTIONS2 = ["nights_chart"];
var NARROW_PX = 400;
var SESSION_TEXT = { character: 6, rest: 16 };
var RING = { size: 46, line: 4 };
var POINTS = { usage: 70, ahi: 5, mask: 5, leak: 20 };
var TIP = { edge: 4, edges: 14, line: 15 };
var LEVEL_COLORS = {
  good: "var(--sleep-good)",
  high: "var(--sleep-high)",
  bad: "var(--sleep-bad)"
};
var NO_NIGHTS_ICON = "mdi:bed-empty";
var ROOM_COLORS = { temperature: "var(--sleep-temperature)", humidity: "var(--sleep-humidity)" };
var ICONS = {
  ahi: "mdi:lungs",
  usage: "mdi:timer-outline",
  leak: "mdi:face-mask",
  score: "mdi:star-outline",
  temperature: "mdi:thermometer",
  humidity: "mdi:water-percent"
};
function numberLocale(hass, language) {
  switch (hass?.locale?.number_format) {
    case "comma_decimal":
      return ["en-US", "en"];
    case "decimal_comma":
      return ["de", "es", "it"];
    case "space_comma":
      return ["fr", "sv", "cs"];
    case "quote_decimal":
      return ["de-CH"];
    case "none":
      return "en-US";
    case "system":
      return void 0;
    default:
      return language;
  }
}
var ResmedMyairSleepCard = class extends i4 {
  constructor() {
    super();
    this.picked = {};
    this.narrow = false;
    this.plot = { width: 0, height: 0 };
    this.trackWidth = 0;
    this.lineFit = { rest: "words", label: true };
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.measure());
    this.openDialog = () => {
      const dialog = this.renderRoot.querySelector("dialog");
      const line = this.renderRoot.querySelector("ha-card");
      if (!dialog || !line || dialog.open || !this.config) {
        return;
      }
      const inner = document.createElement("resmed-myair-sleep-card");
      const full = { ...this.config };
      for (const key of ["layout", "rows", "height", "grid_options", "layout_options"]) {
        delete full[key];
      }
      inner.setConfig(full);
      inner.hass = this.hass;
      inner.nights = this.nights;
      inner.fetchedFor = this.fetchedFor;
      inner.toggleAttribute("in-dialog", true);
      this.inner = inner;
      dialog.replaceChildren(inner);
      dialog.showModal();
      placeDialog(dialog, line);
      void inner.updateComplete.then(() => dialog.open && placeDialog(dialog, line));
      window.addEventListener("resize", this.place);
      window.addEventListener("scroll", this.place, true);
    };
    this.place = () => {
      const dialog = this.renderRoot.querySelector("dialog");
      const line = this.renderRoot.querySelector("ha-card");
      if (dialog?.open && line) {
        placeDialog(dialog, line);
      }
    };
    this.dialogClosed = () => {
      this.stopFollowing();
      this.renderRoot.querySelector("dialog")?.replaceChildren();
      this.inner = void 0;
      this.renderRoot.querySelector(".look-line")?.focus();
    };
    // ---- The tooltip ----
    /** A night or a range under the pointer. A touch keeps its tooltip until the next touch elsewhere. */
    this.point = (event) => {
      const card = this.renderRoot.querySelector("ha-card");
      const hit = event.target.closest?.(".hit");
      if (!card || !hit) {
        if (this.tip && event.type === "pointerdown") {
          this.tip = void 0;
        } else if (event.pointerType !== "touch") {
          this.tip = void 0;
        }
        return;
      }
      const { date, bin } = hit.dataset;
      const part = hit.localName === "rect" ? hit.closest(".look-plot") : hit;
      const box = card.getBoundingClientRect();
      const scale = box.width / card.offsetWidth || 1;
      const place = tooltipPosition(hit.getBoundingClientRect(), box, part.getBoundingClientRect().top, scale);
      const tip = { date, bin: bin === void 0 ? void 0 : Number(bin), ...place };
      const height = TIP.edges + TIP.line * (1 + this.tipLines(tip).length);
      tip.top = Math.max(TIP.edge, Math.min(tip.top, card.offsetHeight - height - TIP.edge));
      if (JSON.stringify(tip) !== JSON.stringify(this.tip)) {
        this.tip = tip;
      }
    };
    this.unpoint = (event) => {
      if (!(event instanceof PointerEvent) || event.pointerType !== "touch") {
        this.tip = void 0;
      }
    };
    this.touchedElsewhere = (event) => {
      if (this.tip && !event.composedPath().includes(this)) {
        this.tip = void 0;
      }
    };
    new ScrollFade(this, () => this.renderRoot.querySelectorAll(".look-scroll"));
  }
  static getConfigElement() {
    return document.createElement("resmed-myair-sleep-card-editor");
  }
  /** Offers the integration's first machine when the card is added from the picker. */
  static getStubConfig(hass) {
    return { entity: (hass ? cardEntities(hass)[0] : void 0) ?? "" };
  }
  setConfig(config) {
    const fail = (key, replacements) => {
      throw new Error(this.text(`error.${key}`, replacements));
    };
    const removed = [...REMOVED_OPTIONS2.filter((option) => option in config), ...removedOptions(config)];
    if (removed.length) {
      fail("removed_options", { options: removed.join(", ") });
    }
    const oneOf = (allowed) => (value) => allowed.includes(value);
    const someOf = (allowed, least) => (value) => Array.isArray(value) && value.length >= least && value.every(oneOf(allowed));
    const positive = (value) => typeof value === "number" && value > 0;
    const whole = (value) => positive(value) && Number.isInteger(value);
    const valid = {
      entity: (value) => typeof value === "string",
      icon_color: (value) => typeof value === "boolean",
      view: oneOf(VIEWS),
      layout: oneOf(LAYOUTS),
      metrics_layout: oneOf(METRICS_LAYOUTS),
      room_chart: oneOf(ROOM_CHARTS),
      metric: oneOf(METRICS),
      room: oneOf(ROOMS),
      room_line: oneOf(LINES),
      metrics: someOf(METRICS, 1),
      rooms: someOf(ROOMS, 1),
      calendars: someOf(METRICS, 0),
      ahi_limit: positive,
      leak_limit: positive,
      usage_hours: positive,
      height: positive,
      days: whole,
      calendar_days: whole,
      rows: whole,
      list_rows: () => validListRows(config)
    };
    const wrong = Object.entries(valid).filter(([option, isValid]) => {
      const value = config[option];
      return value != null && !isValid(value);
    });
    if (wrong.length) {
      fail("invalid_option", { options: wrong.map(([option]) => option).join(", ") });
    }
    if (config.entity !== this.config?.entity) {
      this.nights = void 0;
      this.fetchedFor = void 0;
      this.error = void 0;
      window.clearTimeout(this.retry);
      this.retry = void 0;
    }
    this.picked = {};
    this.tip = void 0;
    this.config = withoutEmpty(config);
  }
  /** The card's height in 50 px units, as Home Assistant counts it, a pixel less so its own rounding takes no row more. */
  getCardSize() {
    return (this.height() - 1) / 50;
  }
  getGridOptions() {
    const config = this.config;
    const columns = { columns: 12, min_columns: 12, max_columns: 12 };
    if (!config) {
      return columns;
    }
    if (isLine(config)) {
      return { ...columns, rows: 1, min_rows: 1, max_rows: 1 };
    }
    const follows = config.view === "room" && config.room_chart !== "scatter" && config.rows === void 0 && config.height === void 0;
    return { ...columns, ...follows ? {} : { rows: rowsFor(cardHeight(config, void 0, 0)) }, min_rows: leastRows(config) };
  }
  connectedCallback() {
    super.connectedCallback();
    document.addEventListener("pointerdown", this.touchedElsewhere);
    if (this.hass) {
      this.requestUpdate();
    }
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener("pointerdown", this.touchedElsewhere);
    this.stopFollowing();
    this.resizes?.disconnect();
    this.observed = void 0;
    this.renderRoot.querySelector("dialog[open]")?.close();
    if (this.retry !== void 0) {
      window.clearTimeout(this.retry);
      this.retry = void 0;
      this.fetchedFor = void 0;
    }
  }
  shouldUpdate(changed) {
    if ([...changed.keys()].some((key) => key !== "hass") || !this.config) {
      return true;
    }
    const previous = changed.get("hass");
    return !previous || // A card moved to another place starts following its size again at its next render.
    !this.observed || this.deviceEntities().some((id) => previous.states[id] !== this.hass?.states[id]) || previous.entities !== this.hass?.entities || previous.locale !== this.hass?.locale || previous.language !== this.hass?.language;
  }
  render() {
    if (!this.hass || !this.config) {
      return A;
    }
    const line = isLine(this.config);
    const trouble = this.trouble(line);
    const body = trouble ? line ? b2`<div class="look-line look-line-inset">${trouble}</div>` : b2`${this.ownHeader()} ${trouble}` : this.nights ? this.shown(line, this.nights) : A;
    return b2`
            <ha-card
                class="${this.narrow ? "narrow" : ""} ${line ? "line" : ""}"
                style="height: ${this.height()}px"
                @pointermove=${this.point}
                @pointerdown=${this.point}
                @pointerleave=${this.unpoint}
            >
                ${body} ${trouble ? A : this.tooltip()}
            </ha-card>
            ${line ? b2`<dialog
                          class="look-dialog"
                          aria-label=${this.lineTitle()}
                          @close=${this.dialogClosed}
                          @pointerdown=${closeBeside}
                          @click=${closeBeside}
                      ></dialog>` : A}
        `;
  }
  /** What keeps the card from showing anything: no sensor chosen, one that is gone or isn't a machine's, or no answer. */
  trouble(beside) {
    const entity = this.config?.entity;
    if (!entity) {
      return problem("setup", this.text("error.no_entity"), { beside });
    }
    const ids = [entity];
    if (!this.hass?.states[entity]) {
      return problem("missing", this.text("error.not_found"), { ids, beside });
    }
    if (this.error === "wrong") {
      return problem("missing", this.text("error.wrong_entity"), { ids, beside });
    }
    return this.error ? problem("unavailable", this.text("error.unavailable"), { beside }) : void 0;
  }
  shown(line, nights) {
    if (nights.length) {
      return line ? this.line(nights) : this.content(this.view(), nights);
    }
    const none = nothingToShow(NO_NIGHTS_ICON, this.text("common.no_nights"));
    return line ? b2`<div class="look-line look-line-inset">${none}</div>` : b2`${this.head(this.viewTitle())} ${none}`;
  }
  /** The title the view has without one of its own. */
  viewTitle() {
    const view = this.view();
    return view === "nights" ? this.nightsTitle() : this.text(`view.${view}`);
  }
  lineTitle() {
    return titleOf(this.config ?? {}, "") || this.text("view.last_night");
  }
  updated(changed) {
    void this.fetch();
    if (this.inner && changed.has("hass")) {
      this.inner.hass = this.hass;
    }
    const card = this.renderRoot.querySelector("ha-card");
    if (card && card !== this.observed) {
      this.resizes?.disconnect();
      this.resizes?.observe(card, { box: "border-box" });
      this.observed = card;
    }
    markBar(this, this.renderRoot.querySelector(".look-scroll"));
    if ([...changed.keys()].some((key) => key !== "tip")) {
      this.measure();
    }
  }
  // ---- Data ----
  async fetch() {
    const hass = this.hass;
    const entity = this.config?.entity;
    if (!hass?.callWS || !entity || !hass.states[entity] || this.retry !== void 0) {
      return;
    }
    const key = [entity, ...this.deviceEntities().map((id) => hass.states[id]?.last_updated ?? "")].join("|");
    if (key === this.fetchedFor) {
      return;
    }
    this.fetchedFor = key;
    try {
      const result = await hass.callWS({ type: "resmed_myair_sleep/nights", entity_id: entity });
      if (key === this.fetchedFor) {
        this.nights = result.nights;
        this.error = void 0;
      }
    } catch (error) {
      if (key !== this.fetchedFor) {
        return;
      }
      if (error?.code === "not_found") {
        this.error = "wrong";
        return;
      }
      this.error = "unavailable";
      this.retry = window.setTimeout(() => {
        this.retry = void 0;
        this.fetchedFor = void 0;
        this.error = void 0;
      }, RETRY);
    }
  }
  /**
   * The card's sensor and the other sensors of its machine, found through its device in the registry. They are looked up
   * again only when the registry changes, as it can have thousands of entities and this is asked at every state change.
   */
  deviceEntities() {
    const entity = this.config?.entity ?? "";
    const entities = this.hass?.entities;
    if (this.machine?.entity !== entity || this.machine.entities !== entities) {
      const device = entities?.[entity]?.device_id;
      const ids = device ? Object.values(entities ?? {}).flatMap((entry) => entry?.device_id === device ? [entry.entity_id] : []) : [entity];
      this.machine = { entity, entities, ids };
    }
    return this.machine.ids;
  }
  // ---- Settings ----
  view() {
    return this.config?.view ?? "last_night";
  }
  limits() {
    return {
      ahi_limit: this.config?.ahi_limit ?? DEFAULT_LIMITS.ahi_limit,
      leak_limit: this.config?.leak_limit ?? DEFAULT_LIMITS.leak_limit,
      usage_hours: this.config?.usage_hours ?? DEFAULT_LIMITS.usage_hours
    };
  }
  /** The figures the card has. */
  metrics() {
    return metricsOf(this.config ?? {});
  }
  metric() {
    const metrics = this.metrics();
    const asked = this.picked.metric ?? this.config?.metric;
    return asked && metrics.includes(asked) ? asked : metrics[0] ?? "ahi";
  }
  roomLine() {
    return this.picked.line ?? this.config?.room_line ?? "temperature";
  }
  room() {
    const rooms = roomsOf(this.config ?? {});
    const asked = this.picked.room ?? this.config?.room;
    return asked && rooms.includes(asked) ? asked : rooms[0] ?? "temperature";
  }
  /** The days the card's charts cover, oldest first, or its calendar's. */
  window(nights, days = this.config?.days ?? DEFAULT_DAYS) {
    return nightsIn(nights, windowEnd(nights, this.today()), days);
  }
  windowNights(nights) {
    return this.window(nights).flatMap(({ night }) => night ? [night] : []);
  }
  /** The card's height. The ranges are counted for the room's value that has the most of them, so choosing one moves nothing. */
  height() {
    const config = this.config;
    if (!config) {
      return rowsHeight(LAST_NIGHT.preferred);
    }
    const nights = config.view === "room" && config.room_chart !== "scatter" ? this.windowNights(this.nights ?? []) : [];
    return cardHeight(config, this.layout, Math.max(0, ...roomsOf(config).map((room) => bins(nights, room).length)));
  }
  // ---- Views ----
  content(view, nights) {
    if (view === "last_night") {
      return this.lastNight(nights);
    }
    if (view === "nights") {
      if (asCharts(this.config)) {
        return this.smallCharts(nights);
      }
      return this.config?.calendars?.includes(this.metric()) ? this.calendar(nights) : this.bars(nights);
    }
    return this.config?.room_chart === "scatter" ? this.scatterView(nights) : this.binsView(nights);
  }
  /** The card's header. The icon takes a `state` colour unless the configuration switches it off. */
  head(own, aside = "", state) {
    const config = this.config;
    if (!hasHeader(config)) {
      return A;
    }
    const title = titleOf(config, own);
    return b2`<div class="look-header">
            ${this.disc(iconOf(config), config.icon_color === false ? void 0 : state)}
            <span class="look-title" title=${title}>${title}</span
            >${typeof aside === "string" ? aside ? b2`<span class="aside">${aside}</span>` : A : aside}${this.closeButton()}
        </div>`;
  }
  disc(icon, state) {
    return icon ? b2`<div class="look-disc" style=${state ? `--look-state: ${state}` : A}><ha-icon icon=${icon}></ha-icon></div>` : A;
  }
  /** The header over a problem, with only the icon and the title that the configuration itself has, and a dialog's button. */
  ownHeader() {
    const title = titleOf(this.config ?? {}, "");
    const icon = this.config?.icon?.trim() ?? "";
    return title || icon || this.inDialog() ? b2`<div class="look-header">
                  ${this.disc(icon)} <span class="look-title" title=${title || A}>${title}</span> ${this.closeButton()}
              </div>` : A;
  }
  /** Whether this is the whole card in a line's dialog, which then has the dialog's close button in its header. */
  inDialog() {
    return this.hasAttribute("in-dialog");
  }
  closeButton() {
    const label = this.text("common.close");
    return this.inDialog() ? b2`<button class="close" title=${label} aria-label=${label} @click=${() => this.closest("dialog")?.close()}>
                  <ha-icon icon="mdi:close"></ha-icon>
              </button>` : A;
  }
  /** The control that chooses what the whole card shows, when there is something to choose. */
  segments(options, chosen, pick, label) {
    if (options.length < 2) {
      return A;
    }
    return segments(
      options.map((value) => ({ value, name: label(value), icon: ICONS[value] })),
      chosen,
      pick
    );
  }
  metricSegments() {
    return this.segments(
      this.metrics(),
      this.metric(),
      (metric) => this.picked = { ...this.picked, metric },
      (metric) => this.text(`metric.${metric}`)
    );
  }
  roomSegments() {
    return this.segments(
      roomsOf(this.config ?? {}),
      this.room(),
      (room) => this.picked = { ...this.picked, room },
      (room) => this.text(`room.${room}`)
    );
  }
  /** The nights view's title: the figure's name when there is only one. */
  nightsTitle() {
    const metrics = this.metrics();
    return metrics.length === 1 ? this.text(`metric.${metrics[0]}`) : this.text("view.nights");
  }
  // ---- Last night ----
  lastNight(nights) {
    const stepped = steppedNights(nights);
    const newest = latestNight(nights);
    const picked = stepped.findIndex((night2) => night2.date === this.picked.night);
    const at = picked < 0 ? stepped.indexOf(newest) : picked;
    const night = stepped[at] ?? newest;
    const isNewest = night === newest;
    const date = `${this.weekdayLabel(night.date)} ${this.dayLabel(night.date)}`;
    const step = (by) => {
      const next = stepped[at + by];
      if (next) {
        this.picked = { ...this.picked, night: next === newest ? void 0 : next.date };
      }
    };
    const arrow = (by, icon, key, disabled) => b2`<button class="arrow" ?disabled=${disabled} aria-label=${this.text(key)} title=${this.text(key)} @click=${() => step(by)}>
                <ha-icon icon=${icon}></ha-icon>
            </button>`;
    const aside = this.config?.night_arrows ? b2`<div class="stepper">
                  ${arrow(-1, "mdi:chevron-left", "last.earlier", at === 0)}
                  <span class="date ${isNewest ? "" : "chosen"}">${date}</span>
                  ${arrow(1, "mdi:chevron-right", "last.later", isNewest)}
              </div>` : b2`<span class="date">${date}</span>`;
    const large = this.height() >= rowsHeight(LAST_NIGHT.preferred);
    return b2`
            ${this.head(this.text(isNewest ? "view.last_night" : "view.night"), aside, night.score ? this.color("score", night.score) : void 0)}
            <div class="night">${this.ring(night)} ${this.session(night)}</div>
            <div class="tiles ${large ? "large" : ""}">${this.tiles(night).map((tile) => this.tile(tile, large))}</div>
        `;
  }
  /** The score as a ring filled by it, in its level's colour. */
  ring(night) {
    const { size, line } = RING;
    const radius = (size - line) / 2;
    const length = 2 * Math.PI * radius;
    const score = night.score;
    const color = this.color("score", score);
    const label = `${this.text("metric.score")} ${this.number(score, 0)}`;
    return this.tappable(
      "score",
      b2`<svg width=${size} height=${size} aria-hidden="true">
                    <circle class="ring-track" cx=${size / 2} cy=${size / 2} r=${radius} stroke-width=${line}></circle>
                    <circle
                        class="ring-fill"
                        cx=${size / 2}
                        cy=${size / 2}
                        r=${radius}
                        stroke-width=${line}
                        stroke-dasharray="${length * (score ?? 0) / 100} ${length}"
                        style="stroke: ${color}${score ? "" : "; opacity: 0"}"
                    ></circle>
                </svg>
                <span>${this.number(score, 0)}</span>`,
      "ring",
      label
    );
  }
  /** The night from 20:00 to noon, with the session as a bar on it and its times in the bar, or beside a short one. */
  session(night) {
    const { from, to, every } = NIGHT;
    const hours = Array.from({ length: (to - from) / every + 1 }, (_2, index) => from + index * every);
    let bar = b2`<span class="no-session">${this.text("last.no_session")}</span>`;
    const place = sessionBar(night, this.zone());
    if (place && night.start && night.end) {
      const { left, width } = place;
      const times = [this.time(night.start), this.time(night.end)];
      const inside = width / 100 * this.trackWidth >= times.join("").length * SESSION_TEXT.character + SESSION_TEXT.rest;
      const beside = left + width / 2 < 50 ? `left: calc(${left + width}% + 6px)` : `right: calc(${100 - left}% + 6px)`;
      bar = b2`<span class="session" style="left: ${left}%; width: ${width}%"
                    >${inside ? times.map((time) => b2`<span>${time}</span>`) : A}</span
                >${inside || !this.trackWidth ? A : b2`<span class="session-beside" style=${beside}>${times.join("\u2013")}</span>`}`;
    }
    return b2`<div class="timeline">
            <div class="track">${hours.slice(1, -1).map((hour) => b2`<i style="left: ${placeOfHour(hour)}%"></i>`)} ${bar}</div>
            <div class="hours">
                ${hours.map((hour) => b2`<span style="left: ${placeOfHour(hour)}%">${String(hour % 24).padStart(2, "0")}</span>`)}
            </div>
        </div>`;
  }
  tiles(night) {
    const limits = this.limits();
    const usage = night.usage_minutes;
    const range = (least, most, decimals) => least === void 0 || most === void 0 ? "\u2013" : `${this.number(least, decimals)}\u2013${this.number(most, decimals)}`;
    const withUnit = (value, decimals, unit) => b2`${this.number(value, decimals)}${value === void 0 ? A : b2`<small>${unit}</small>`}`;
    const [h3, min] = [this.text("common.hours"), this.text("common.minutes")];
    return [
      {
        sensor: "ahi",
        name: this.text("metric.ahi"),
        value: this.number(night.ahi, 1),
        level: level("ahi", night.ahi, limits),
        points: night.ahi_score,
        most: POINTS.ahi
      },
      {
        sensor: "usage",
        name: this.text("metric.usage"),
        value: usage === void 0 ? "\u2013" : b2`${Math.floor(usage / 60)}<small>${h3}</small> ${String(usage % 60).padStart(2, "0")}<small>${min}</small>`,
        level: level("usage", metricValue(night, "usage"), limits),
        points: night.usage_score,
        most: POINTS.usage
      },
      {
        sensor: "leak",
        name: this.text("metric.leak"),
        value: withUnit(night.leak, 1, "L/min"),
        level: level("leak", night.leak, limits),
        points: night.leak_score,
        most: POINTS.leak
      },
      {
        sensor: "mask_pairs",
        name: this.text("last.mask_pairs_short"),
        long: this.text("last.mask_pairs"),
        value: this.number(night.mask_pairs, 0),
        points: night.mask_score,
        most: POINTS.mask
      },
      {
        sensor: "temperature",
        name: this.text("room.temperature"),
        value: withUnit(night.temperature, 1, this.temperatureUnit()),
        range: range(night.temperature_min, night.temperature_max, 1)
      },
      {
        sensor: "humidity",
        name: this.text("room.humidity"),
        value: withUnit(night.humidity, 0, "%"),
        range: range(night.humidity_min, night.humidity_max, 0)
      }
    ];
  }
  /** A tile: large, with its points as a line or its range under the value, or low, with its points in the corner. */
  tile(tile, large) {
    const { points, most } = tile;
    const color = tile.level ? LEVEL_COLORS[tile.level] : "var(--secondary-text-color)";
    const over = tile.level === "high" || tile.level === "bad";
    const given = most === void 0 ? void 0 : `${points ?? "\u2013"}/${most}`;
    const under = given === void 0 ? tile.range : `${given} ${this.text("last.points_short")}`;
    return this.tappable(
      tile.sensor,
      b2`<span class="tile-head"
                    ><span class="tile-name" title=${tile.long ?? tile.name}>${tile.name}</span
                    >${!large && given ? b2`<span>${given}</span>` : A}</span
                >
                <span class="tile-value" style=${over ? `color: ${color}` : ""}>${tile.value}</span>
                ${large && most !== void 0 ? b2`<span class="progress"
                              ><i style="width: ${(points ?? 0) / most * 100}%; background-color: ${color}"></i
                          ></span>` : A}
                ${large ? b2`<span class="tile-under">${under}</span>` : A}`,
      "tile"
    );
  }
  /** Last night in one row. It opens the whole card in a dialog. */
  line(nights) {
    const night = latestNight(nights);
    const score = night.score;
    const limits = this.limits();
    const tone = (metric) => {
      const mark = level(metric, metricValue(night, metric), limits);
      return mark === "high" || mark === "bad" ? mark : void 0;
    };
    const usage = this.value("usage", metricValue(night, "usage"));
    return b2`<div
            class="look-line look-line-inset tap look-fit-${this.lineFit.rest}"
            role="button"
            tabindex="0"
            aria-haspopup="dialog"
            aria-label="${this.lineTitle()}, ${this.text("metric.score")} ${this.number(score, 0)}, ${usage}"
            @click=${this.openDialog}
            @keydown=${(event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        this.openDialog();
      }
    }}
        >
            <span class="look-disc score ${(score ?? 0) > 99 ? "wide" : ""}" style="--look-state: ${this.color("score", score)}"
                ><span
                    >${this.number(score, 0)}${score === void 0 ? A : b2`<small>${this.text("last.points_short")}</small>`}</span
                ></span
            >
            <span class="look-line-main">${usage}</span>
            ${lineRest(
      [
        {
          long: `${this.text("metric.ahi")} ${this.number(night.ahi, 1)}`,
          short: this.number(night.ahi, 1),
          icon: ICONS.ahi,
          tone: tone("ahi")
        },
        {
          long: `${this.text("metric.leak")} ${this.value("leak", night.leak)}`,
          short: this.number(night.leak, 1),
          icon: ICONS.leak,
          tone: tone("leak")
        }
      ],
      this.lineFit
    )}
        </div>`;
  }
  stopFollowing() {
    window.removeEventListener("resize", this.place);
    window.removeEventListener("scroll", this.place, true);
  }
  // ---- The figures' own sensors ----
  /** The machine's sensor with a translation key, or undefined for one that is disabled or not there. */
  sensor(key) {
    return this.deviceEntities().find((id) => this.hass?.entities?.[id]?.translation_key === key && this.hass.states[id]);
  }
  /** A part that stands for a sensor, which a tap opens, or the part alone when there is nothing to open. */
  tappable(key, content, part, label) {
    const entityId = this.sensor(key);
    if (!entityId) {
      return b2`<div class=${part} aria-label=${label ?? A}>${content}</div>`;
    }
    const open = () => this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
    return b2`<div
            class="${part} tap"
            role="button"
            tabindex="0"
            aria-label=${label ?? A}
            @click=${open}
            @keydown=${(event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open();
      }
    }}
        >
            ${content}
        </div>`;
  }
  // ---- The nights ----
  /** The nights of the window, each as a bar of the figure, coloured by its level. */
  bars(nights) {
    const metric = this.metric();
    const days = this.window(nights);
    const line = this.roomLine();
    return b2`
            ${this.head(this.nightsTitle())} ${this.metricSegments()}
            <div class="chart">
                ${this.plot.width ? barChart(this.barsOf(days, metric), {
      ...this.barOptions(metric),
      ...this.plot,
      legend: b2`<div class="look-plate look-legend legend">${this.legendEntries(metric)}</div>`,
      dates: this.dateLabels(days.map(({ date }) => date)),
      line: line === "none" ? void 0 : {
        values: days.map(({ night }) => used(night) ? night?.[line] : void 0),
        color: ROOM_COLORS[line],
        label: (value) => `${this.number(value, 0)}${line === "temperature" ? "\xB0" : "%"}`
      }
    }) : A}
            </div>
            <div class="look-pills">
                ${LINES.map(
      (value) => b2`<button
                            class="look-pill ${value === line ? "on" : ""}"
                            aria-pressed=${value === line}
                            @click=${() => this.picked = { ...this.picked, line: value }}
                        >
                            ${this.text(`room.${value}`)}
                        </button>`
    )}
            </div>
        `;
  }
  /** What each colour means for a figure, the last one with its unit. A usage of none has no bar, and the calendar names it. */
  ranges(metric) {
    const { ahi_limit, leak_limit, usage_hours } = this.limits();
    const number = (value) => this.limit(value);
    const over = (limit, most, unit) => [
      ["good", `< ${number(limit)}`],
      ["high", `${number(limit)}\u2013${number(most)}`],
      ["bad", `> ${number(most)}${unit}`]
    ];
    switch (metric) {
      case "ahi":
        return over(ahi_limit, badOver("ahi", this.limits()), "");
      case "leak":
        return over(leak_limit, badOver("leak", this.limits()), " L/min");
      case "usage":
        return [
          ["good", `\u2265 ${number(usage_hours)} h`],
          ["high", `< ${number(usage_hours)} h`]
        ];
      case "score":
        return [
          ["good", "\u2265 80"],
          ["high", "60\u201379"],
          ["bad", "< 60"]
        ];
    }
  }
  legendEntries(metric) {
    return this.ranges(metric).map(([value, label]) => b2`<span class=${value}>${label}</span>`);
  }
  barOptions(metric) {
    return {
      hovered: this.tip?.date,
      goal: this.goal(metric),
      cut: cutOver(metric, this.limits()),
      number: (value) => this.number(value, value % 1 ? 1 : 0),
      unit: this.unit(metric)
    };
  }
  smallCharts(nights) {
    const days = this.window(nights);
    const metrics = this.metrics();
    const count = metrics.length;
    const height = Math.floor((this.plot.height - AXIS - count * SMALL_LABEL - (count - 1) * SMALL_GAP) / count);
    return b2`
            ${this.head(this.nightsTitle())}
            <div class="chart">
                ${this.plot.width && height > 0 ? metrics.map((metric, index) => {
      const last = index === count - 1;
      return b2`<div class="small-label">
                                      <span>${this.text(`metric.${metric}`)}</span><span class="legend">${this.legendEntries(metric)}</span>
                                  </div>
                                  ${barChart(this.barsOf(days, metric), {
        ...this.barOptions(metric),
        width: this.plot.width,
        height: height + (last ? AXIS : 0),
        dates: last ? this.dateLabels(days.map(({ date }) => date)) : void 0
      })}`;
    }) : A}
            </div>
        `;
  }
  calendar(nights) {
    const metric = this.metric();
    const limits = this.limits();
    const days = this.window(nights, this.config?.calendar_days ?? DEFAULT_CALENDAR_DAYS);
    const byDate = new Map(days.map((day) => [day.date, day.night]));
    const months = [...new Set(days.map(({ date }) => date.slice(0, 7)))].reverse();
    const weekdays = Array.from(
      { length: 7 },
      (_2, index) => dateFormat(this.language(), { weekday: "narrow", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 1 + index)))
    );
    const cell = (date) => {
      if (!byDate.has(date)) {
        return b2`<div class="day outside"></div>`;
      }
      const night = byDate.get(date);
      const unused = !used(night);
      const mark = unused ? void 0 : level(metric, metricValue(night, metric), limits);
      const label = [this.dayLabel(date), ...this.nightLines(night, [metric]).map((line) => `${line.name} ${line.value}`)].join(", ");
      return b2`<div class="day hit ${unused ? "unused" : mark ?? ""}" data-date=${date} role="img" aria-label=${label}>
                <span>${Number(date.slice(8))}</span>
            </div>`;
    };
    return b2`
            ${this.head(this.nightsTitle(), this.text("calendar.compliance", { value: String(compliance(nights, complianceEnd(nights, this.today()), limits)) }))}
            ${this.metricSegments()}
            <div class="months look-scroll" @scroll=${this.unpoint}>
                ${i6(
      [nights, this.config, this.picked, this.today(), this.hass?.locale, this.hass?.language],
      () => months.map((month) => {
        const first = `${month}-01`;
        const { blanks, dates: dates2 } = monthDays(month, days[0]?.date ?? first);
        return b2`<div class="month">
                            <div class="month-name">${this.monthLabel(first)}</div>
                            <div class="grid">${weekdays.map((day) => b2`<div class="weekday">${day}</div>`)}</div>
                            <div class="grid">${Array.from({ length: blanks }, () => b2`<div></div>`)} ${dates2.map(cell)}</div>
                        </div>`;
      })
    )}
            </div>
            <div class="legend">${this.legendEntries(metric)}<span class="unused">${this.text("calendar.unused")}</span></div>
        `;
  }
  // ---- Sleep and the room ----
  scatterView(nights) {
    const room = this.room();
    const limits = this.limits();
    const points = roomNights(this.windowNights(nights), room);
    const hidden = this.picked.hidden ?? [];
    const isHidden = (night) => {
      const leak = level("leak", night.leak, limits);
      return leak !== void 0 && hidden.includes(leak);
    };
    const legend = b2`<div class="look-plate look-legend legend">
            <span>${this.text("metric.leak")}</span>
            ${this.ranges("leak").map(
      ([value, label]) => b2`<button
                        class="${value} ${hidden.includes(value) ? "off" : ""}"
                        aria-pressed=${!hidden.includes(value)}
                        @click=${() => this.picked = {
        ...this.picked,
        hidden: hidden.includes(value) ? hidden.filter((other) => other !== value) : [...hidden, value]
      }}
                    >
                        ${label}
                    </button>`
    )}
        </div>`;
    return b2`
            ${this.head(this.text("view.room"), this.text("room.nights", { count: String(points.length) }))} ${this.roomSegments()}
            <div class="chart">
                ${!points.length ? b2`<div class="look-plot empty">${nothingToShow(ICONS[room], this.text("room.empty"), { middle: true })}</div>` : this.plot.width ? scatter(
      points.map((night) => ({
        date: night.date,
        x: night[room],
        y: night.ahi,
        color: this.color("leak", night.leak),
        hidden: isHidden(night)
      })),
      {
        ...this.plot,
        step: roomStep(room),
        goal: limits.ahi_limit,
        unit: this.text("metric.ahi"),
        legend,
        number: (value) => this.number(value, value % 1 ? 1 : 0),
        xLabel: (value) => `${this.number(value, 0)}${room === "temperature" ? "\xB0" : " %"}`
      }
    ) : A}
            </div>
        `;
  }
  binRange(bin) {
    return `${this.number(bin.from, 0)}\u2013${this.number(bin.to, 0)} ${this.room() === "temperature" ? this.temperatureUnit() : "%"}`;
  }
  binsView(nights) {
    const room = this.room();
    const limits = this.limits();
    const list = bins(this.windowNights(nights), room);
    const most = Math.max(2 * limits.ahi_limit, ...list.map((bin) => bin.average));
    const count = list.reduce((sum, bin) => sum + bin.count, 0);
    return b2`
            ${this.head(this.text("view.room"), this.text("room.nights", { count: String(count) }))} ${this.roomSegments()}
            ${list.length ? b2`<div class="ranges">
                          <div class="bins-head">
                              <span>${this.text(`room.${room}`)}</span><span class="legend">${this.legendEntries("ahi")}</span
                              ><span>${this.text("room.ahi_nights")}</span>
                          </div>
                          <div class="bins look-scroll" @scroll=${this.unpoint}>
                              ${list.map(
      (bin) => b2`<div class="bin hit" data-bin=${bin.from}>
                                          <span class="muted">${this.binRange(bin)}</span>
                                          <span class="meter"
                                              ><i
                                                  style="width: ${bin.average / most * 100}%; background-color: ${LEVEL_COLORS[level("ahi", bin.average, limits) ?? "good"]}"
                                              ></i
                                          ></span>
                                          <span class="bin-value"
                                              >${this.number(bin.average, 1)} <span class="muted">· ${bin.count}</span></span
                                          >
                                      </div>`
    )}
                          </div>
                      </div>` : nothingToShow(ICONS[room], this.text("room.empty"))}
        `;
  }
  /** A night's values for the figures asked, or that it wasn't used. */
  nightLines(night, metrics) {
    if (!used(night)) {
      return [{ name: this.text("calendar.unused"), value: "" }];
    }
    return metrics.map((metric) => {
      const value = metricValue(night, metric);
      return { name: this.text(`metric.${metric}`), value: this.value(metric, value), color: this.color(metric, value) };
    });
  }
  /** What the tooltip says under its heading: the figures its view shows, and the room's value where that is drawn too. */
  tipLines(tip) {
    const nights = this.nights ?? [];
    if (tip.bin !== void 0) {
      const bin = bins(this.windowNights(nights), this.room()).find(({ from }) => from === tip.bin);
      return bin ? [
        { name: this.text("room.average_ahi"), value: this.number(bin.average, 1) },
        { name: this.text("room.range_ahi"), value: `${this.number(bin.least, 1)}\u2013${this.number(bin.most, 1)}` },
        { name: this.text("room.nights_label"), value: String(bin.count) }
      ] : [];
    }
    const night = nights.find(({ date }) => date === tip.date);
    const roomValue = (room, color) => room === "none" || !used(night) || night?.[room] === void 0 ? [] : [{ name: this.text(`room.${room}`), value: this.roomValue(room, night[room]), color }];
    if (this.view() === "room") {
      return [...this.nightLines(night, ["ahi", "leak"]), ...roomValue(this.room())];
    }
    if (asCharts(this.config)) {
      return this.nightLines(night, this.metrics());
    }
    const line = this.config?.calendars?.includes(this.metric()) ? "none" : this.roomLine();
    return [...this.nightLines(night, [this.metric()]), ...line === "none" ? [] : roomValue(line, ROOM_COLORS[line])];
  }
  tooltip() {
    const tip = this.tip;
    const lines = tip ? this.tipLines(tip) : [];
    if (!tip || !lines.length) {
      return A;
    }
    const bin = tip.bin === void 0 ? void 0 : { from: tip.bin, to: tip.bin + roomStep(this.room()) };
    const heading = bin ? this.binRange(bin) : `${this.weekdayLabel(tip.date)} ${this.dayLabel(tip.date)}`;
    return b2`<div class="look-tip" role="tooltip" style="${tip.flip ? "right" : "left"}: ${tip.x}px; top: ${tip.top}px">
            <div class="tip-heading">${heading}</div>
            ${lines.map(
      (line) => b2`<div class="tip-line">
                        ${line.color ? b2`<i style="background: ${line.color}"></i>` : A}<span>${line.name}</span>${line.value ? b2`<b>${line.value}</b>` : A}
                    </div>`
    )}
        </div>`;
  }
  /** A figure's colour by its level. */
  color(metric, value) {
    const mark = level(metric, value, this.limits());
    return mark ? LEVEL_COLORS[mark] : "var(--secondary-text-color)";
  }
  barsOf(days, metric) {
    return days.map(({ date, night }) => {
      const value = used(night) ? metricValue(night, metric) : void 0;
      return { date, value, color: this.color(metric, value) };
    });
  }
  goal(metric) {
    const limits = this.limits();
    switch (metric) {
      case "ahi":
        return { value: limits.ahi_limit, label: this.text("goal.below", { value: this.limit(limits.ahi_limit) }) };
      case "leak":
        return {
          value: limits.leak_limit,
          label: this.text("goal.below", { value: `${this.limit(limits.leak_limit)} L/min` })
        };
      case "usage":
        return {
          value: limits.usage_hours,
          label: this.text("goal.at_least", { value: `${this.limit(limits.usage_hours)} h` })
        };
      default:
        return void 0;
    }
  }
  /** What a metric's scale is in, where its name alone doesn't say it. */
  unit(metric) {
    return metric === "usage" ? "h" : metric === "leak" ? "L/min" : void 0;
  }
  /** About five dates under the bars, by the bars' index. */
  dateLabels(dates2) {
    const step = Math.max(1, Math.ceil(dates2.length / Math.max(2, Math.floor(this.plot.width / 70))));
    return new Map(dates2.flatMap((date, index) => index % step === 0 ? [[index, this.dayLabel(date)]] : []));
  }
  // ---- Measuring ----
  /**
   * What follows the card's size: its padding, the chart's room, and how the segments and the line fit. None changes its
   * height. Measured in the observer and after a render, not in the next frame, so a resized card is never painted half
   * settled.
   */
  measure() {
    const card = this.renderRoot.querySelector("ha-card");
    if (!card?.offsetWidth || !this.config) {
      return;
    }
    this.narrow = card.offsetWidth < NARROW_PX;
    const chart = card.querySelector(".chart");
    if (chart && (chart.clientWidth !== this.plot.width || chart.clientHeight !== this.plot.height)) {
      this.plot = { width: chart.clientWidth, height: chart.clientHeight };
    }
    this.trackWidth = card.querySelector(".track")?.clientWidth ?? this.trackWidth;
    fitSegments(card);
    if (isLine(this.config) && card.querySelector(".look-line")) {
      const fit = measureLine(card, this.lineFit);
      if (fit.rest !== this.lineFit.rest) {
        this.lineFit = fit;
      }
    }
  }
  // ---- Formats ----
  zone() {
    return this.hass?.locale?.time_zone === "server" ? this.hass.config?.time_zone : void 0;
  }
  today() {
    return dateFormat("en-CA", { timeZone: this.zone(), year: "numeric", month: "2-digit", day: "2-digit" }).format(/* @__PURE__ */ new Date());
  }
  /** A limit with the decimals it was set with, two at the most. */
  limit(value) {
    const decimals = [0, 1].find((count) => Number(value.toFixed(count)) === value) ?? 2;
    return this.number(value, decimals);
  }
  /** A time by the profile's clock. "system" follows the browser's own locale, as Home Assistant itself does. */
  time(iso) {
    const format = this.hass?.locale?.time_format;
    const hourCycle = format === "12" ? "h12" : format === "24" ? "h23" : format === "system" ? dateFormat(void 0, { hour: "numeric" }).resolvedOptions().hourCycle : void 0;
    return dateFormat(this.language(), {
      timeZone: this.zone(),
      hour: "2-digit",
      minute: "2-digit",
      hourCycle
    }).format(new Date(iso));
  }
  dayLabel(date) {
    return dateFormat(this.language(), { timeZone: "UTC", day: "numeric", month: "numeric" }).format(/* @__PURE__ */ new Date(`${date}T00:00:00Z`));
  }
  weekdayLabel(date) {
    return dateFormat(this.language(), { timeZone: "UTC", weekday: "short" }).format(/* @__PURE__ */ new Date(`${date}T00:00:00Z`));
  }
  monthLabel(date) {
    return dateFormat(this.language(), { timeZone: "UTC", month: "long", year: "numeric" }).format(/* @__PURE__ */ new Date(`${date}T00:00:00Z`));
  }
  number(value, decimals) {
    if (value === void 0) {
      return "\u2013";
    }
    return numberFormat(numberLocale(this.hass, this.language()), {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: this.hass?.locale?.number_format !== "none"
    }).format(value);
  }
  duration(minutes) {
    return this.text("common.duration", { hours: String(Math.floor(minutes / 60)), minutes: String(minutes % 60).padStart(2, "0") });
  }
  value(metric, value) {
    if (value === void 0) {
      return "\u2013";
    }
    switch (metric) {
      case "usage":
        return this.duration(Math.round(value * 60));
      case "leak":
        return `${this.number(value, 1)} L/min`;
      case "score":
        return this.number(value, 0);
      default:
        return this.number(value, 1);
    }
  }
  roomValue(room, value) {
    return room === "temperature" ? `${this.number(value, 1)} ${this.temperatureUnit()}` : `${this.number(value, 0)} %`;
  }
  /** The unit of the machine's temperature sensor, which is the room's own sensor's. */
  temperatureUnit() {
    const id = this.deviceEntities().find((entity) => this.hass?.entities?.[entity]?.translation_key === "temperature");
    const unit = id ? this.hass?.states[id]?.attributes.unit_of_measurement : void 0;
    return typeof unit === "string" ? unit : "\xB0C";
  }
  text(key, replacements = {}) {
    let text = translate(this.language(), key);
    for (const [name, value] of Object.entries(replacements)) {
      text = text.replaceAll(`{${name}}`, value);
    }
    return text;
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
};
ResmedMyairSleepCard.styles = cardStyles;
__decorateClass([
  n4({ attribute: false })
], ResmedMyairSleepCard.prototype, "hass", 2);
__decorateClass([
  n4({ attribute: false })
], ResmedMyairSleepCard.prototype, "layout", 2);
__decorateClass([
  r5()
], ResmedMyairSleepCard.prototype, "config", 2);
__decorateClass([
  r5()
], ResmedMyairSleepCard.prototype, "nights", 2);
__decorateClass([
  r5()
], ResmedMyairSleepCard.prototype, "error", 2);
__decorateClass([
  r5()
], ResmedMyairSleepCard.prototype, "picked", 2);
__decorateClass([
  r5()
], ResmedMyairSleepCard.prototype, "narrow", 2);
__decorateClass([
  r5()
], ResmedMyairSleepCard.prototype, "plot", 2);
__decorateClass([
  r5()
], ResmedMyairSleepCard.prototype, "trackWidth", 2);
__decorateClass([
  r5()
], ResmedMyairSleepCard.prototype, "lineFit", 2);
__decorateClass([
  r5()
], ResmedMyairSleepCard.prototype, "tip", 2);
function withoutEmpty(config) {
  return Object.fromEntries(Object.entries(config).filter(([, value]) => value !== null));
}
if (!customElements.get("resmed-myair-sleep-card")) {
  console.info(
    `%c  RESMED-MYAIR-SLEEP-CARD 
%c  ${CARD_VERSION}    `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray"
  );
  const registry = window;
  registry.customCards = registry.customCards ?? [];
  registry.customCards.push({
    type: "resmed-myair-sleep-card",
    name: translate(browserLanguage(), "common.name"),
    description: translate(browserLanguage(), "common.description"),
    documentationURL: "https://github.com/jesmak/resmed_myair_sleep#sleep-card",
    preview: true
  });
  customElements.define("resmed-myair-sleep-card", ResmedMyairSleepCard);
}
export {
  ResmedMyairSleepCard
};
