/* Bar Card 4.0.9 */
const CARD_VERSION = "4.0.9";

/******************************************************************************
Copyright (c) Microsoft Corporation.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.
***************************************************************************** */
/* global Reflect, Promise, SuppressedError, Symbol, Iterator */


function __decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}

typeof SuppressedError === "function" ? SuppressedError : function (error, suppressed, message) {
    var e = new Error(message);
    return e.name = "SuppressedError", e.error = error, e.suppressed = suppressed, e;
};

/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const t$2=globalThis,e$3=t$2.ShadowRoot&&(void 0===t$2.ShadyCSS||t$2.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,s$2=Symbol(),o$4=new WeakMap;let n$3 = class n{constructor(t,e,o){if(this._$cssResult$=true,o!==s$2)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e;}get styleSheet(){let t=this.o;const s=this.t;if(e$3&&void 0===t){const e=void 0!==s&&1===s.length;e&&(t=o$4.get(s)),void 0===t&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),e&&o$4.set(s,t));}return t}toString(){return this.cssText}};const r$4=t=>new n$3("string"==typeof t?t:t+"",void 0,s$2),i$4=(t,...e)=>{const o=1===t.length?t[0]:e.reduce((e,s,o)=>e+(t=>{if(true===t._$cssResult$)return t.cssText;if("number"==typeof t)return t;throw Error("Value passed to 'css' function must be a 'css' function result: "+t+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+t[o+1],t[0]);return new n$3(o,t,s$2)},S$1=(s,o)=>{if(e$3)s.adoptedStyleSheets=o.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const e of o){const o=document.createElement("style"),n=t$2.litNonce;void 0!==n&&o.setAttribute("nonce",n),o.textContent=e.cssText,s.appendChild(o);}},c$2=e$3?t=>t:t=>t instanceof CSSStyleSheet?(t=>{let e="";for(const s of t.cssRules)e+=s.cssText;return r$4(e)})(t):t;

/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const{is:i$3,defineProperty:e$2,getOwnPropertyDescriptor:h$1,getOwnPropertyNames:r$3,getOwnPropertySymbols:o$3,getPrototypeOf:n$2}=Object,a$1=globalThis,c$1=a$1.trustedTypes,l$1=c$1?c$1.emptyScript:"",p$1=a$1.reactiveElementPolyfillSupport,d$1=(t,s)=>t,u$1={toAttribute(t,s){switch(s){case Boolean:t=t?l$1:null;break;case Object:case Array:t=null==t?t:JSON.stringify(t);}return t},fromAttribute(t,s){let i=t;switch(s){case Boolean:i=null!==t;break;case Number:i=null===t?null:Number(t);break;case Object:case Array:try{i=JSON.parse(t);}catch(t){i=null;}}return i}},f$1=(t,s)=>!i$3(t,s),b$1={attribute:true,type:String,converter:u$1,reflect:false,useDefault:false,hasChanged:f$1};Symbol.metadata??=Symbol("metadata"),a$1.litPropertyMetadata??=new WeakMap;let y$1 = class y extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t);}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,s=b$1){if(s.state&&(s.attribute=false),this._$Ei(),this.prototype.hasOwnProperty(t)&&((s=Object.create(s)).wrapped=true),this.elementProperties.set(t,s),!s.noAccessor){const i=Symbol(),h=this.getPropertyDescriptor(t,i,s);void 0!==h&&e$2(this.prototype,t,h);}}static getPropertyDescriptor(t,s,i){const{get:e,set:r}=h$1(this.prototype,t)??{get(){return this[s]},set(t){this[s]=t;}};return {get:e,set(s){const h=e?.call(this);r?.call(this,s),this.requestUpdate(t,h,i);},configurable:true,enumerable:true}}static getPropertyOptions(t){return this.elementProperties.get(t)??b$1}static _$Ei(){if(this.hasOwnProperty(d$1("elementProperties")))return;const t=n$2(this);t.finalize(),void 0!==t.l&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties);}static finalize(){if(this.hasOwnProperty(d$1("finalized")))return;if(this.finalized=true,this._$Ei(),this.hasOwnProperty(d$1("properties"))){const t=this.properties,s=[...r$3(t),...o$3(t)];for(const i of s)this.createProperty(i,t[i]);}const t=this[Symbol.metadata];if(null!==t){const s=litPropertyMetadata.get(t);if(void 0!==s)for(const[t,i]of s)this.elementProperties.set(t,i);}this._$Eh=new Map;for(const[t,s]of this.elementProperties){const i=this._$Eu(t,s);void 0!==i&&this._$Eh.set(i,t);}this.elementStyles=this.finalizeStyles(this.styles);}static finalizeStyles(s){const i=[];if(Array.isArray(s)){const e=new Set(s.flat(1/0).reverse());for(const s of e)i.unshift(c$2(s));}else void 0!==s&&i.push(c$2(s));return i}static _$Eu(t,s){const i=s.attribute;return  false===i?void 0:"string"==typeof i?i:"string"==typeof t?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=false,this.hasUpdated=false,this._$Em=null,this._$Ev();}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this));}addController(t){(this._$EO??=new Set).add(t),void 0!==this.renderRoot&&this.isConnected&&t.hostConnected?.();}removeController(t){this._$EO?.delete(t);}_$E_(){const t=new Map,s=this.constructor.elementProperties;for(const i of s.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t);}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return S$1(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(true),this._$EO?.forEach(t=>t.hostConnected?.());}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.());}attributeChangedCallback(t,s,i){this._$AK(t,i);}_$ET(t,s){const i=this.constructor.elementProperties.get(t),e=this.constructor._$Eu(t,i);if(void 0!==e&&true===i.reflect){const h=(void 0!==i.converter?.toAttribute?i.converter:u$1).toAttribute(s,i.type);this._$Em=t,null==h?this.removeAttribute(e):this.setAttribute(e,h),this._$Em=null;}}_$AK(t,s){const i=this.constructor,e=i._$Eh.get(t);if(void 0!==e&&this._$Em!==e){const t=i.getPropertyOptions(e),h="function"==typeof t.converter?{fromAttribute:t.converter}:void 0!==t.converter?.fromAttribute?t.converter:u$1;this._$Em=e;const r=h.fromAttribute(s,t.type);this[e]=r??this._$Ej?.get(e)??r,this._$Em=null;}}requestUpdate(t,s,i,e=false,h){if(void 0!==t){const r=this.constructor;if(false===e&&(h=this[t]),i??=r.getPropertyOptions(t),!((i.hasChanged??f$1)(h,s)||i.useDefault&&i.reflect&&h===this._$Ej?.get(t)&&!this.hasAttribute(r._$Eu(t,i))))return;this.C(t,s,i);} false===this.isUpdatePending&&(this._$ES=this._$EP());}C(t,s,{useDefault:i,reflect:e,wrapped:h},r){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,r??s??this[t]),true!==h||void 0!==r)||(this._$AL.has(t)||(this.hasUpdated||i||(s=void 0),this._$AL.set(t,s)),true===e&&this._$Em!==t&&(this._$Eq??=new Set).add(t));}async _$EP(){this.isUpdatePending=true;try{await this._$ES;}catch(t){Promise.reject(t);}const t=this.scheduleUpdate();return null!=t&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[t,s]of this._$Ep)this[t]=s;this._$Ep=void 0;}const t=this.constructor.elementProperties;if(t.size>0)for(const[s,i]of t){const{wrapped:t}=i,e=this[s];true!==t||this._$AL.has(s)||void 0===e||this.C(s,void 0,i,e);}}let t=false;const s=this._$AL;try{t=this.shouldUpdate(s),t?(this.willUpdate(s),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(s)):this._$EM();}catch(s){throw t=false,this._$EM(),s}t&&this._$AE(s);}willUpdate(t){}_$AE(t){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=true,this.firstUpdated(t)),this.updated(t);}_$EM(){this._$AL=new Map,this.isUpdatePending=false;}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return  true}update(t){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM();}updated(t){}firstUpdated(t){}};y$1.elementStyles=[],y$1.shadowRootOptions={mode:"open"},y$1[d$1("elementProperties")]=new Map,y$1[d$1("finalized")]=new Map,p$1?.({ReactiveElement:y$1}),(a$1.reactiveElementVersions??=[]).push("2.1.2");

/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const t$1=globalThis,i$2=t=>t,s$1=t$1.trustedTypes,e$1=s$1?s$1.createPolicy("lit-html",{createHTML:t=>t}):void 0,h="$lit$",o$2=`lit$${Math.random().toFixed(9).slice(2)}$`,n$1="?"+o$2,r$2=`<${n$1}>`,l=document,c=()=>l.createComment(""),a=t=>null===t||"object"!=typeof t&&"function"!=typeof t,u=Array.isArray,d=t=>u(t)||"function"==typeof t?.[Symbol.iterator],f="[ \t\n\f\r]",v=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,_=/-->/g,m=/>/g,p=RegExp(`>|${f}(?:([^\\s"'>=/]+)(${f}*=${f}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),g=/'/g,$=/"/g,y=/^(?:script|style|textarea|title)$/i,x=t=>(i,...s)=>({_$litType$:t,strings:i,values:s}),b=x(1),E=Symbol.for("lit-noChange"),A=Symbol.for("lit-nothing"),C=new WeakMap,P=l.createTreeWalker(l,129);function V(t,i){if(!u(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==e$1?e$1.createHTML(i):i}const N=(t,i)=>{const s=t.length-1,e=[];let n,l=2===i?"<svg>":3===i?"<math>":"",c=v;for(let i=0;i<s;i++){const s=t[i];let a,u,d=-1,f=0;for(;f<s.length&&(c.lastIndex=f,u=c.exec(s),null!==u);)f=c.lastIndex,c===v?"!--"===u[1]?c=_:void 0!==u[1]?c=m:void 0!==u[2]?(y.test(u[2])&&(n=RegExp("</"+u[2],"g")),c=p):void 0!==u[3]&&(c=p):c===p?">"===u[0]?(c=n??v,d=-1):void 0===u[1]?d=-2:(d=c.lastIndex-u[2].length,a=u[1],c=void 0===u[3]?p:'"'===u[3]?$:g):c===$||c===g?c=p:c===_||c===m?c=v:(c=p,n=void 0);const x=c===p&&t[i+1].startsWith("/>")?" ":"";l+=c===v?s+r$2:d>=0?(e.push(a),s.slice(0,d)+h+s.slice(d)+o$2+x):s+o$2+(-2===d?i:x);}return [V(t,l+(t[s]||"<?>")+(2===i?"</svg>":3===i?"</math>":"")),e]};class S{constructor({strings:t,_$litType$:i},e){let r;this.parts=[];let l=0,a=0;const u=t.length-1,d=this.parts,[f,v]=N(t,i);if(this.el=S.createElement(f,e),P.currentNode=this.el.content,2===i||3===i){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes);}for(;null!==(r=P.nextNode())&&d.length<u;){if(1===r.nodeType){if(r.hasAttributes())for(const t of r.getAttributeNames())if(t.endsWith(h)){const i=v[a++],s=r.getAttribute(t).split(o$2),e=/([.?@])?(.*)/.exec(i);d.push({type:1,index:l,name:e[2],strings:s,ctor:"."===e[1]?I:"?"===e[1]?L:"@"===e[1]?z:H}),r.removeAttribute(t);}else t.startsWith(o$2)&&(d.push({type:6,index:l}),r.removeAttribute(t));if(y.test(r.tagName)){const t=r.textContent.split(o$2),i=t.length-1;if(i>0){r.textContent=s$1?s$1.emptyScript:"";for(let s=0;s<i;s++)r.append(t[s],c()),P.nextNode(),d.push({type:2,index:++l});r.append(t[i],c());}}}else if(8===r.nodeType)if(r.data===n$1)d.push({type:2,index:l});else {let t=-1;for(;-1!==(t=r.data.indexOf(o$2,t+1));)d.push({type:7,index:l}),t+=o$2.length-1;}l++;}}static createElement(t,i){const s=l.createElement("template");return s.innerHTML=t,s}}function M(t,i,s=t,e){if(i===E)return i;let h=void 0!==e?s._$Co?.[e]:s._$Cl;const o=a(i)?void 0:i._$litDirective$;return h?.constructor!==o&&(h?._$AO?.(false),void 0===o?h=void 0:(h=new o(t),h._$AT(t,s,e)),void 0!==e?(s._$Co??=[])[e]=h:s._$Cl=h),void 0!==h&&(i=M(t,h._$AS(t,i.values),h,e)),i}class R{constructor(t,i){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=i;}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:i},parts:s}=this._$AD,e=(t?.creationScope??l).importNode(i,true);P.currentNode=e;let h=P.nextNode(),o=0,n=0,r=s[0];for(;void 0!==r;){if(o===r.index){let i;2===r.type?i=new k(h,h.nextSibling,this,t):1===r.type?i=new r.ctor(h,r.name,r.strings,this,t):6===r.type&&(i=new Z(h,this,t)),this._$AV.push(i),r=s[++n];}o!==r?.index&&(h=P.nextNode(),o++);}return P.currentNode=l,e}p(t){let i=0;for(const s of this._$AV) void 0!==s&&(void 0!==s.strings?(s._$AI(t,s,i),i+=s.strings.length-2):s._$AI(t[i])),i++;}}class k{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,i,s,e){this.type=2,this._$AH=A,this._$AN=void 0,this._$AA=t,this._$AB=i,this._$AM=s,this.options=e,this._$Cv=e?.isConnected??true;}get parentNode(){let t=this._$AA.parentNode;const i=this._$AM;return void 0!==i&&11===t?.nodeType&&(t=i.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,i=this){t=M(this,t,i),a(t)?t===A||null==t||""===t?(this._$AH!==A&&this._$AR(),this._$AH=A):t!==this._$AH&&t!==E&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):d(t)?this.k(t):this._(t);}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t));}_(t){this._$AH!==A&&a(this._$AH)?this._$AA.nextSibling.data=t:this.T(l.createTextNode(t)),this._$AH=t;}$(t){const{values:i,_$litType$:s}=t,e="number"==typeof s?this._$AC(t):(void 0===s.el&&(s.el=S.createElement(V(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===e)this._$AH.p(i);else {const t=new R(e,this),s=t.u(this.options);t.p(i),this.T(s),this._$AH=t;}}_$AC(t){let i=C.get(t.strings);return void 0===i&&C.set(t.strings,i=new S(t)),i}k(t){u(this._$AH)||(this._$AH=[],this._$AR());const i=this._$AH;let s,e=0;for(const h of t)e===i.length?i.push(s=new k(this.O(c()),this.O(c()),this,this.options)):s=i[e],s._$AI(h),e++;e<i.length&&(this._$AR(s&&s._$AB.nextSibling,e),i.length=e);}_$AR(t=this._$AA.nextSibling,s){for(this._$AP?.(false,true,s);t!==this._$AB;){const s=i$2(t).nextSibling;i$2(t).remove(),t=s;}}setConnected(t){ void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t));}}class H{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,i,s,e,h){this.type=1,this._$AH=A,this._$AN=void 0,this.element=t,this.name=i,this._$AM=e,this.options=h,s.length>2||""!==s[0]||""!==s[1]?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=A;}_$AI(t,i=this,s,e){const h=this.strings;let o=false;if(void 0===h)t=M(this,t,i,0),o=!a(t)||t!==this._$AH&&t!==E,o&&(this._$AH=t);else {const e=t;let n,r;for(t=h[0],n=0;n<h.length-1;n++)r=M(this,e[s+n],i,n),r===E&&(r=this._$AH[n]),o||=!a(r)||r!==this._$AH[n],r===A?t=A:t!==A&&(t+=(r??"")+h[n+1]),this._$AH[n]=r;}o&&!e&&this.j(t);}j(t){t===A?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"");}}class I extends H{constructor(){super(...arguments),this.type=3;}j(t){this.element[this.name]=t===A?void 0:t;}}class L extends H{constructor(){super(...arguments),this.type=4;}j(t){this.element.toggleAttribute(this.name,!!t&&t!==A);}}class z extends H{constructor(t,i,s,e,h){super(t,i,s,e,h),this.type=5;}_$AI(t,i=this){if((t=M(this,t,i,0)??A)===E)return;const s=this._$AH,e=t===A&&s!==A||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,h=t!==A&&(s===A||e);e&&this.element.removeEventListener(this.name,this,s),h&&this.element.addEventListener(this.name,this,t),this._$AH=t;}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t);}}class Z{constructor(t,i,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=i,this.options=s;}get _$AU(){return this._$AM._$AU}_$AI(t){M(this,t);}}const B=t$1.litHtmlPolyfillSupport;B?.(S,k),(t$1.litHtmlVersions??=[]).push("3.3.3");const D=(t,i,s)=>{const e=s?.renderBefore??i;let h=e._$litPart$;if(void 0===h){const t=s?.renderBefore??null;e._$litPart$=h=new k(i.insertBefore(c(),t),t,void 0,s??{});}return h._$AI(t),h};

/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const s=globalThis;let i$1 = class i extends y$1{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0;}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const r=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=D(r,this.renderRoot,this.renderOptions);}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(true);}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(false);}render(){return E}};i$1._$litElement$=true,i$1["finalized"]=true,s.litElementHydrateSupport?.({LitElement:i$1});const o$1=s.litElementPolyfillSupport;o$1?.({LitElement:i$1});(s.litElementVersions??=[]).push("4.2.2");

/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const o={attribute:true,type:String,converter:u$1,reflect:false,hasChanged:f$1},r$1=(t=o,e,r)=>{const{kind:n,metadata:i}=r;let s=globalThis.litPropertyMetadata.get(i);if(void 0===s&&globalThis.litPropertyMetadata.set(i,s=new Map),"setter"===n&&((t=Object.create(t)).wrapped=true),s.set(r.name,t),"accessor"===n){const{name:o}=r;return {set(r){const n=e.get.call(this);e.set.call(this,r),this.requestUpdate(o,n,t,true,r);},init(e){return void 0!==e&&this.C(o,void 0,t,e),e}}}if("setter"===n){const{name:o}=r;return function(r){const n=this[o];e.call(this,r),this.requestUpdate(o,n,t,true,r);}}throw Error("Unsupported decorator location: "+n)};function n(t){return (e,o)=>"object"==typeof o?r$1(t,e,o):((t,e,o)=>{const r=e.hasOwnProperty(o);return e.constructor.createProperty(o,t),r?Object.getOwnPropertyDescriptor(e,o):void 0})(t,e,o)}

/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */function r(r){return n({...r,state:true,attribute:false})}

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
/**
 * Deep merge into a new object. Objects merge key by key; arrays concatenate (an entity's
 * severity list is added after the card's, and the last matching section wins). The inputs
 * are not modified: HA passes a frozen config.
 */
function mergeDeep(...objects) {
    return objects.reduce((prev, obj) => {
        Object.keys(obj).forEach((key) => {
            const pVal = prev[key];
            const oVal = obj[key];
            if (Array.isArray(pVal) && Array.isArray(oVal)) {
                prev[key] = [...pVal, ...oVal];
            }
            else if (isObject(pVal) && isObject(oVal)) {
                prev[key] = mergeDeep(pVal, oVal);
            }
            else if (isObject(oVal)) {
                prev[key] = mergeDeep(oVal);
            }
            else {
                prev[key] = oVal;
            }
        });
        return prev;
    }, {});
}
/** One config per bar: the card config merged with each entry of `entities`. */
function createConfigArray(config) {
    if (!Array.isArray(config.entities))
        return [config];
    const base = { ...config };
    delete base.entities;
    return config.entities.map((entry) => {
        const own = typeof entry === 'string' ? { entity: entry } : entry;
        return mergeDeep(base, own);
    });
}
/**
 * A number from a state or attribute value, or NaN. Only numbers and numeric strings count:
 * Number('') is 0 and Number(true) is 1, which would show an empty or boolean value as a reading.
 */
function toNumber(value) {
    if (typeof value === 'number')
        return value;
    if (typeof value === 'string' && value.trim() !== '')
        return Number(value);
    return NaN;
}
/** A min, max or target: a number, a numeric string, or the id of an entity whose state is numeric. */
function resolveNumber(hass, value) {
    const direct = toNumber(value);
    if (!Number.isNaN(direct))
        return direct;
    if (typeof value === 'string' && hass?.states[value]) {
        return toNumber(hass.states[value].state);
    }
    return NaN;
}
/** Entity ids a bar reads: its entity plus any min, max, target or origin given as an entity. */
function referencedEntities(config) {
    const ids = [];
    if (typeof config.entity === 'string' && config.entity)
        ids.push(config.entity);
    for (const value of [config.min, config.max, config.target, config.origin]) {
        if (typeof value === 'string' && Number.isNaN(toNumber(value)) && value.includes('.'))
            ids.push(value);
    }
    return ids;
}
/** Digits after the decimal point in a number as written ("42.50" -> 2, 7 -> 0). */
function decimalsOf(value) {
    const text = String(value);
    const dot = text.indexOf('.');
    return dot === -1 || /e/i.test(text) ? 0 : text.length - dot - 1;
}
/** A decimal places setting as an integer 0-20, or undefined when unset or invalid. */
function toPrecision(value) {
    const n = toNumber(value);
    return Number.isInteger(n) && n >= 0 && n <= 20 ? n : undefined;
}
// The locale for a number format, as HA's frontend maps it (src/common/number/format_number.ts).
function numberLocale(locale) {
    switch (locale?.number_format) {
        case 'comma_decimal':
            return ['en-US', 'en'];
        case 'decimal_comma':
            return ['de', 'es', 'it'];
        case 'space_comma':
            return ['fr', 'sv', 'cs'];
        case 'quote_decimal':
            return ['de-CH'];
        case 'system':
            return undefined;
        case 'none':
            return 'en-US';
        default:
            return locale?.language;
    }
}
const formatters = new Map();
/**
 * A number with `digits` decimal places in the user's number format, as HA shows states:
 * 1234.5 is "1,234.5" in English, "1.234,5" in German, "1234.5" with number format none.
 * A negative value that rounds to zero is "0", not "-0".
 */
function formatNumber(value, digits, locale) {
    const fraction = Math.min(digits, 100);
    const grouping = locale?.number_format !== 'none';
    const key = JSON.stringify([locale?.number_format, locale?.language, fraction]);
    let formatter = formatters.get(key);
    if (!formatter) {
        const options = { minimumFractionDigits: fraction, maximumFractionDigits: fraction, useGrouping: grouping };
        try {
            formatter = new Intl.NumberFormat(numberLocale(locale), options);
        }
        catch {
            // A language tag Intl does not accept
            formatter = new Intl.NumberFormat('en-US', options);
        }
        formatters.set(key, formatter);
    }
    return formatter.format(value <= 0 && formatter.format(-value) === formatter.format(0) ? 0 : value);
}
function fireEvent(node, type, detail) {
    node.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
}
/**
 * A number field's value for the config, or undefined to remove the key. HA's number selector
 * sends undefined when a field is cleared; Number() of that would save NaN.
 */
function editorNumber(value) {
    if (value === '' || value === null || value === undefined)
        return undefined;
    const n = Number(value);
    return Number.isFinite(n) ? n : undefined;
}

const POSITION_KEYS = ['icon', 'indicator', 'name', 'minmax', 'value'];
const POSITION_LABELS = {
    icon: 'Icon',
    indicator: 'Change indicator',
    name: 'Name',
    minmax: 'Min / max',
    value: 'Value',
};
// The card's defaults (bar-card.ts DEFAULTS), shown when a key is unset.
const POSITION_DEFAULTS = {
    icon: 'outside',
    indicator: 'outside',
    name: 'inside',
    minmax: 'off',
    value: 'inside',
};
const POSITION_OPTIONS = [
    { value: 'inside', label: 'Inside the bar' },
    { value: 'outside', label: 'Outside the bar' },
    { value: 'off', label: 'Hidden' },
];
const COLOR_ERROR = 'is not a valid color. Use a hex code (#FF0000), a color name (red), or var(--token).';
/** A min, max or target as typed: a number when numeric, else an entity id; blank removes it. */
function numberOrEntity(value) {
    const text = String(value).trim();
    if (text === '')
        return undefined;
    const n = toNumber(text);
    return Number.isNaN(n) ? text : n;
}
/** A height or width as typed: a number of pixels, or a CSS length such as "40px" or "80%". */
function lengthValue(value) {
    return numberOrEntity(value);
}
function isValidColor(value) {
    return CSS.supports('color', value);
}
class BarCardEditor extends i$1 {
    // Renders from the config HA passes; nothing is rewritten until the user changes a field.
    // The old editor turned `entity` into an `entities` list as soon as it opened, which
    // dropped the entities of a card that had both (issue #16).
    setConfig(config) {
        this._config = config;
    }
    get _multi() {
        return Array.isArray(this._config?.entities);
    }
    get _entities() {
        // Only read while the config has an entities list (_multi).
        return this._config.entities.map((entry) => typeof entry === 'string' ? { entity: entry } : { ...entry });
    }
    _fire(config) {
        this._config = config;
        fireEvent(this, 'config-changed', { config });
    }
    // A cleared field is removed, so the card's default (or the card-level value) applies.
    _set(key, value) {
        const config = { ...this._config };
        if (value === undefined || value === '')
            delete config[key];
        else
            config[key] = value;
        this._fire(config);
    }
    _setNested(key, sub, value) {
        const nested = { ...(this._config[key] ?? {}) };
        if (value === undefined || value === '')
            delete nested[sub];
        else
            nested[sub] = value;
        this._set(key, Object.keys(nested).length ? nested : undefined);
    }
    _setEntity(index, key, value) {
        const entities = this._entities;
        if (value === undefined || value === '')
            delete entities[index][key];
        else
            entities[index][key] = value;
        this._set('entities', entities);
    }
    _addEntity() {
        // The first Add turns a single-entity card into a list, keeping its entity first.
        const entities = this._multi ? this._entities : this._config.entity ? [{ entity: this._config.entity }] : [];
        const config = { ...this._config, entities: [...entities, { entity: '' }] };
        delete config.entity;
        this._fire(config);
    }
    _removeEntity(index) {
        const entities = this._entities;
        entities.splice(index, 1);
        this._set('entities', entities);
        this._focusControl('add-entity');
    }
    _moveEntity(index, offset) {
        const entities = this._entities;
        const [moved] = entities.splice(index, 1);
        entities.splice(index + offset, 0, moved);
        this._set('entities', entities);
        // The clicked button may now be disabled (first or last row); keep focus on the moved row.
        this._focusControl(`move-${offset < 0 ? 'up' : 'down'}-${index + offset}`, `remove-entity-${index + offset}`);
    }
    get _severity() {
        return Array.isArray(this._config?.severity) ? this._config.severity.map((s) => ({ ...s })) : [];
    }
    _addSeverity() {
        this._set('severity', [...this._severity, { from: 0, to: 100, color: 'red' }]);
    }
    _removeSeverity(index) {
        const severity = this._severity;
        severity.splice(index, 1);
        this._set('severity', severity.length ? severity : undefined);
        this._focusControl('add-severity');
    }
    _setSeverity(index, key, value) {
        const severity = this._severity;
        const row = severity[index];
        if (value === undefined || value === '' || value === false)
            delete row[key];
        else
            row[key] = value;
        this._set('severity', severity);
    }
    // Focus a control that survives the re-render (guide A6): the list's Add button after a
    // Remove, the moved row's button after a Move. Rows render by position, so the button at
    // the new index already exists and shows the moved entity once HA passes the config back.
    _focusControl(...keys) {
        for (const key of keys) {
            const el = this.shadowRoot?.querySelector(`[data-focus-key="${key}"]`);
            if (el && !el.hasAttribute('disabled')) {
                el.focus();
                return;
            }
        }
    }
    // Switch with a visible label. In current HA only slotted text names ha-switch's inner
    // input; the host aria-label covers older releases (guide A1).
    _renderToggle(label, checked, onChange) {
        return b `
      <div class="toggle-row">
        <span>${label}</span>
        <ha-switch
          aria-label=${label}
          .checked=${checked}
          @change=${(ev) => onChange(ev.target.checked)}
          ><span class="visually-hidden">${label}</span></ha-switch
        >
      </div>
    `;
    }
    _renderText(label, value, onChange, helper) {
        return b `
      <ha-selector
        .hass=${this.hass}
        .required=${false}
        .label=${label}
        .helper=${helper}
        .value=${value === undefined || value === null ? '' : String(value)}
        .selector=${{ text: {} }}
        @value-changed=${(ev) => onChange(ev.detail.value ?? '')}
      ></ha-selector>
    `;
    }
    _renderNumber(label, value, range, onChange, helper) {
        return b `
      <ha-selector
        .hass=${this.hass}
        .required=${false}
        .label=${label}
        .helper=${helper}
        .value=${value}
        .selector=${{ number: { mode: 'box', step: 1, ...range } }}
        @value-changed=${(ev) => onChange(editorNumber(ev.detail.value))}
      ></ha-selector>
    `;
    }
    _renderSelect(label, value, options, onChange) {
        return b `
      <ha-selector
        .hass=${this.hass}
        .required=${false}
        .label=${label}
        .value=${value}
        .selector=${{ select: { mode: 'dropdown', options } }}
        @value-changed=${(ev) => onChange(ev.detail.value)}
      ></ha-selector>
    `;
    }
    // ha-selector keeps its input in a shadow root, so aria-describedby cannot reach it; the
    // error is an always-rendered live region whose content changes only when validity flips (A7).
    _renderColorField(label, value, onChange, helper) {
        const text = value === undefined || value === null ? '' : String(value);
        const invalid = text !== '' && !isValidColor(text);
        return b `
      <div class="color-field">
        ${this._renderText(label, text, onChange, helper)}
        <!-- One line: whitespace inside would stop .error-text:empty from hiding the red bar -->
        <div class="error-text" aria-live="polite">${invalid
            ? b `<ha-icon icon="mdi:alert-circle" aria-hidden="true"></ha-icon><span><strong>Error:</strong> ${label} ${COLOR_ERROR}</span>`
            : A}</div>
      </div>
    `;
    }
    // Min, max, target and origin take a number or an entity id.
    _renderRange(values, onChange) {
        const helper = 'A number, or an entity whose state is a number.';
        return b `
      ${this._renderText('Minimum', values.min, (v) => onChange('min', numberOrEntity(v)), helper)}
      ${this._renderText('Maximum', values.max, (v) => onChange('max', numberOrEntity(v)), helper)}
      ${this._renderText('Target', values.target, (v) => onChange('target', numberOrEntity(v)), `${helper} Adds a target marker.`)}
      ${this._renderText('Zero point', values.origin, (v) => onChange('origin', numberOrEntity(v)), `${helper} The bar fills from here to the value, so values below it fill the other way. Blank fills from the minimum.`)}
    `;
    }
    render() {
        if (!this._config || !this.hass)
            return A;
        return b `
      <div class="card-config">
        ${this._renderEntitiesSection()} ${this._renderBarSection()} ${this._renderValueSection()}
        ${this._renderPositions()} ${this._renderSeverity()} ${this._renderAnimation()} ${this._renderActions()}
      </div>
    `;
    }
    _renderEntitiesSection() {
        const config = this._config;
        return b `
      <div class="section">
        <h3>Entities</h3>
        ${this._multi
            ? b `
              <p class="helper-text">Each entity is one bar. Settings in an entity's panel override the card settings below.</p>
              ${this._entities.length === 0 ? b `<p class="info-text">No entities yet. Add at least one.</p>` : A}
              ${this._entities.map((entry, index) => this._renderEntity(entry, index))}
            `
            : b `
              <ha-selector
                .hass=${this.hass}
                .required=${true}
                .label=${'Entity'}
                .value=${config.entity ?? ''}
                .selector=${{ entity: {} }}
                @value-changed=${(ev) => this._set('entity', ev.detail.value)}
              ></ha-selector>
            `}
        <ha-button data-focus-key="add-entity" @click=${this._addEntity}>Add entity</ha-button>
      </div>
    `;
    }
    _renderEntity(entry, index) {
        const count = this._entities.length;
        const title = entry.name || entry.entity || `Entity ${index + 1}`;
        const set = (key, value) => this._setEntity(index, key, value);
        return b `
      <ha-expansion-panel outlined .header=${title}>
        <div class="panel-content">
          <ha-selector
            .hass=${this.hass}
            .required=${true}
            .label=${'Entity'}
            .value=${entry.entity ?? ''}
            .selector=${{ entity: {} }}
            @value-changed=${(ev) => set('entity', ev.detail.value)}
          ></ha-selector>
          ${this._renderText('Name', entry.name, (v) => set('name', v), 'Blank uses the entity name.')}
          <ha-selector
            .hass=${this.hass}
            .required=${false}
            .label=${'Icon'}
            .value=${entry.icon ?? ''}
            .selector=${{ icon: {} }}
            @value-changed=${(ev) => set('icon', ev.detail.value)}
          ></ha-selector>
          ${this._renderAttribute(entry.entity, entry.attribute, (v) => set('attribute', v))}
          ${this._renderColorField('Color', entry.color, (v) => set('color', v), 'Blank uses the card color.')}
          ${this._renderRange(entry, set)}
          ${this._renderNumber('Decimal places', entry.decimal, { min: 0, max: 20 }, (v) => set('decimal', v))}
          ${this._renderText('Unit', entry.unit_of_measurement, (v) => set('unit_of_measurement', v))}
          <div class="button-row">
            <ha-button
              appearance="plain"
              data-focus-key="move-up-${index}"
              ?disabled=${index === 0}
              @click=${() => this._moveEntity(index, -1)}
              >Move up<span class="visually-hidden"> ${title}</span></ha-button
            >
            <ha-button
              appearance="plain"
              data-focus-key="move-down-${index}"
              ?disabled=${index === count - 1}
              @click=${() => this._moveEntity(index, 1)}
              >Move down<span class="visually-hidden"> ${title}</span></ha-button
            >
            <ha-button
              appearance="plain"
              variant="danger"
              data-focus-key="remove-entity-${index}"
              @click=${() => this._removeEntity(index)}
              >Remove<span class="visually-hidden"> ${title}</span></ha-button
            >
          </div>
        </div>
      </ha-expansion-panel>
    `;
    }
    _renderAttribute(entityId, value, onChange) {
        return b `
      <ha-selector
        .hass=${this.hass}
        .required=${false}
        .label=${'Attribute'}
        .helper=${'Show an attribute instead of the state. Blank shows the state.'}
        .value=${value ?? ''}
        .selector=${{ attribute: { entity_id: entityId ?? '' } }}
        @value-changed=${(ev) => onChange(ev.detail.value ?? '')}
      ></ha-selector>
    `;
    }
    _renderBarSection() {
        const config = this._config;
        return b `
      <div class="section">
        <h3>Card</h3>
        ${this._renderText('Title', config.title, (v) => this._set('title', v))}
        ${this._multi
            ? A
            : b `
              ${this._renderText('Name', config.name, (v) => this._set('name', v), 'Blank uses the entity name.')}
              <ha-selector
                .hass=${this.hass}
                .required=${false}
                .label=${'Icon'}
                .value=${config.icon ?? ''}
                .selector=${{ icon: {} }}
                @value-changed=${(ev) => this._set('icon', ev.detail.value)}
              ></ha-selector>
              ${this._renderAttribute(config.entity, config.attribute, (v) => this._set('attribute', v))}
            `}
        ${this._renderColorField('Color', config.color, (v) => this._set('color', v), 'Blank uses the theme color.')}
        ${this._renderText('Height', config.height, (v) => this._set('height', lengthValue(v)), 'Bar height: a number of pixels or a CSS length (40px). Blank fits two lines of text.')}
        ${this._renderText('Width', config.width, (v) => this._set('width', v), 'Bar width as a CSS length (70%). Blank fills the row.')}
        ${this._renderText('Corner radius', config.border_radius, (v) => this._set('border_radius', lengthValue(v)), 'A number of pixels or a CSS length (8px). Blank uses the theme.')}
        ${this._renderSelect('Direction', config.direction ?? 'right', [
            { value: 'right', label: 'Right (horizontal bar)' },
            { value: 'up', label: 'Up (vertical bar)' },
        ], (v) => this._set('direction', v))}
        ${this._multi
            ? b `
              ${this._renderNumber('Columns', config.columns, { min: 1 }, (v) => this._set('columns', v), 'Bars per row.')}
              ${this._renderToggle('All bars on one row', config.stack === 'horizontal', (checked) => this._set('stack', checked ? 'horizontal' : undefined))}
            `
            : A}
        ${this._renderToggle('Entity row (no card background)', config.entity_row === true, (checked) => this._set('entity_row', checked || undefined))}
      </div>
    `;
    }
    _renderValueSection() {
        const config = this._config;
        return b `
      <div class="section">
        <h3>Value</h3>
        ${this._renderRange(config, (key, value) => this._set(key, value))}
        ${this._renderNumber('Decimal places', config.decimal, { min: 0, max: 20 }, (v) => this._set('decimal', v), "Blank uses the entity's display precision.")}
        ${this._renderText('Unit', config.unit_of_measurement, (v) => this._set('unit_of_measurement', v), "Blank uses the entity's unit.")}
        ${this._renderToggle('Limit value to min and max', config.limit_value === true, (checked) => this._set('limit_value', checked || undefined))}
        ${this._renderToggle('Show remaining (max minus value)', config.complementary === true, (checked) => this._set('complementary', checked || undefined))}
      </div>
    `;
    }
    _renderPositions() {
        const positions = (this._config.positions ?? {});
        return b `
      <ha-expansion-panel outlined .header=${'Positions'}>
        <div class="panel-content">
          ${POSITION_KEYS.map((key) => this._renderSelect(POSITION_LABELS[key], positions[key] ?? POSITION_DEFAULTS[key], POSITION_OPTIONS, (v) => this._setNested('positions', key, v)))}
        </div>
      </ha-expansion-panel>
    `;
    }
    _renderSeverity() {
        const severity = this._severity;
        return b `
      <ha-expansion-panel outlined .header=${'Severity colors'}>
        <div class="panel-content">
          <p class="helper-text">
            Bar color and icon by value. A row matches values from its From value to its To value, or a text state such as
            "on" when Text is set. The last matching row wins.
          </p>
          ${severity.length === 0 ? b `<p class="info-text">No severity rows. The bar uses the card color.</p>` : A}
          ${severity.map((row, index) => this._renderSeverityRow(row, index))}
          <ha-button data-focus-key="add-severity" @click=${this._addSeverity}>Add severity</ha-button>
        </div>
      </ha-expansion-panel>
    `;
    }
    _renderSeverityRow(row, index) {
        const n = index + 1;
        const color = row.color ?? '';
        const invalid = color === '' || !isValidColor(color);
        const errorId = `severity-color-error-${index}`;
        const input = (label, key, type = 'text', convert = (v) => v) => b `
      <label class="row-field">
        <span>${label}</span>
        <input
          type=${type}
          class="row-input"
          aria-label="Severity ${n} ${label.toLowerCase()}"
          .value=${row[key] === undefined || row[key] === null ? '' : String(row[key])}
          @change=${(ev) => this._setSeverity(index, key, convert(ev.target.value))}
        />
      </label>
    `;
        return b `
      <div class="severity-row">
        <span class="row-title">Severity ${n}</span>
        <div class="severity-fields">
          ${input('From', 'from', 'number', editorNumber)} ${input('To', 'to', 'number', editorNumber)} ${input('Text', 'text')}
          <label class="row-field">
            <span>Color</span>
            <input
              type="text"
              class="row-input"
              aria-label="Severity ${n} color"
              aria-invalid=${invalid ? 'true' : 'false'}
              aria-describedby=${invalid ? errorId : A}
              .value=${color}
              @input=${(ev) => this._setSeverity(index, 'color', ev.target.value)}
            />
          </label>
          ${input('Icon', 'icon')}
        </div>
        ${invalid
            ? b `<p id=${errorId} class="error-text">
              <ha-icon icon="mdi:alert-circle" aria-hidden="true"></ha-icon>
              <span><strong>Error:</strong> Severity ${n} color ${COLOR_ERROR}</span>
            </p>`
            : A}
        <div class="button-row">
          ${this._renderToggle(`Hide bar (severity ${n})`, row.hide === true, (checked) => this._setSeverity(index, 'hide', checked))}
          <ha-button appearance="plain" variant="danger" @click=${() => this._removeSeverity(index)}
            >Remove<span class="visually-hidden"> severity ${n}</span></ha-button
          >
        </div>
      </div>
    `;
    }
    _renderAnimation() {
        const animation = (this._config.animation ?? {});
        return b `
      <ha-expansion-panel outlined .header=${'Animation'}>
        <div class="panel-content">
          ${this._renderToggle('Animate value changes', animation.state === 'on', (checked) => this._setNested('animation', 'state', checked ? 'on' : undefined))}
          ${this._renderNumber('Animation speed (seconds)', animation.speed ?? 5, { min: 1 }, (v) => this._setNested('animation', 'speed', v))}
        </div>
      </ha-expansion-panel>
    `;
    }
    _renderActions() {
        const config = this._config;
        const actions = [
            ['tap_action', 'Tap action'],
            ['hold_action', 'Hold action'],
            ['double_tap_action', 'Double tap action'],
        ];
        return b `
      <ha-expansion-panel outlined .header=${'Actions'}>
        <div class="panel-content">
          <p class="helper-text">Unset tap and hold actions open the entity's more-info dialog.</p>
          ${actions.map(([key, label]) => b `
              <ha-selector
                .hass=${this.hass}
                .required=${false}
                .label=${label}
                .value=${config[key]}
                .selector=${{ ui_action: {} }}
                @value-changed=${(ev) => this._set(key, ev.detail.value)}
              ></ha-selector>
            `)}
        </div>
      </ha-expansion-panel>
    `;
    }
}
BarCardEditor.styles = i$4 `
    :host {
      display: block;
    }
    .card-config {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    h3 {
      margin: 0 0 12px 0;
      font-size: 16px;
      font-weight: 500;
      color: var(--primary-text-color);
    }
    ha-selector {
      display: block;
      margin-bottom: 12px;
    }
    ha-expansion-panel {
      display: block;
      margin-bottom: 12px;
    }
    .panel-content {
      padding: 12px 0;
    }
    .toggle-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      padding: 8px 0;
    }
    .toggle-row span {
      font-size: 14px;
      color: var(--primary-text-color);
    }
    .button-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      justify-content: flex-end;
    }
    .button-row .toggle-row {
      margin-right: auto;
    }
    .severity-row {
      padding: 8px 0 12px 0;
      border-bottom: 1px solid var(--divider-color);
      margin-bottom: 8px;
    }
    .row-title {
      display: block;
      font-size: 14px;
      font-weight: 500;
      color: var(--primary-text-color);
      margin-bottom: 4px;
    }
    .severity-fields {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 110px), 1fr));
      gap: 8px;
    }
    .row-field {
      display: flex;
      flex-direction: column;
      gap: 2px;
      font-size: 12px;
      color: var(--secondary-text-color);
      min-width: 0;
    }
    /* Border uses secondary text color for 3:1 against the background (A4) */
    .row-input {
      width: 100%;
      box-sizing: border-box;
      min-width: 0;
      padding: 4px 8px;
      font-size: 14px;
      border: 1px solid var(--secondary-text-color, #727272);
      border-radius: 4px;
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color);
    }
    .row-input[aria-invalid='true'] {
      border: 2px solid var(--error-color, #db4437);
    }
    /* Text stays primary color for 4.5:1; red only on the bar and icon (A5) */
    .error-text {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      font-size: 12px;
      color: var(--primary-text-color);
      margin: 6px 0 0 0;
      padding: 4px 8px;
      border-left: 3px solid var(--error-color, #db4437);
    }
    .error-text:empty {
      display: none;
    }
    .error-text ha-icon {
      flex: 0 0 auto;
      color: var(--error-color, #db4437);
      --mdc-icon-size: 16px;
    }
    .color-field {
      margin-bottom: 12px;
    }
    .color-field ha-selector {
      margin-bottom: 0;
    }
    .helper-text {
      font-size: 12px;
      color: var(--secondary-text-color);
      margin: 0 0 12px 0;
    }
    .info-text {
      font-size: 13px;
      color: var(--secondary-text-color);
      font-style: italic;
      margin: 8px 0;
    }
    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }
  `;
__decorate([
    n({ attribute: false })
], BarCardEditor.prototype, "hass", void 0);
__decorate([
    r()
], BarCardEditor.prototype, "_config", void 0);
if (!customElements.get('bar-card-editor')) {
    customElements.define('bar-card-editor', BarCardEditor);
}

var common$1 = {
	invalid_configuration: "Invalid configuration",
	entity_not_available: "Entity not available",
	no_entity: "No entity set"
};
var en = {
	common: common$1
};

var common = {
	invalid_configuration: "Ikke gyldig konfiguration"
};
var nb = {
	common: common
};

const languages = { en, nb };
// The user's HA language (hass.locale, then hass.language), falling back to English for a
// language or a string that has no translation. The card used to read localStorage, which
// HA no longer sets, so it always showed English.
function localize(key, hass) {
    const [section, name] = key.split('.');
    const lang = (hass?.locale?.language ?? hass?.language ?? 'en').toLowerCase();
    const strings = languages[lang] ?? languages[lang.split('-')[0]];
    // Every key the card uses is in en.json.
    return strings?.[section]?.[name] ?? en[section][name];
}

// A <style> element in the template rather than static styles: card-mod adds its own <style>
// to the shadow root, and adopted static styles would come after it in the cascade and
// override every card-mod rule of equal specificity.
const styles = b `
  <style>
    :host {
      display: block;
      height: 100%;
    }
    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }
    .warning {
      display: block;
      color: black;
      background-color: #fce588;
      padding: 8px;
    }
    #states {
      display: flex;
      flex-direction: column;
      flex-grow: 1;
    }
    #states > * {
      margin-bottom: 8px;
    }
    #states > :last-child {
      margin-top: 0px;
      margin-bottom: 0px;
    }
    #states > :first-child {
      margin-top: 0px;
    }
    ha-card {
      display: flex;
      flex-direction: column;
      height: 100%;
      box-sizing: border-box;
    }
    /* Rows set in a sections view's Layout tab fix the slot height: the card fills it, and
       bars that need more room are cut at the card's edge instead of drawing over the card
       below (guide D7) */
    ha-card.fill {
      overflow: hidden;
    }
    bar-card-row {
      display: flex;
      flex-grow: 1;
    }
    bar-card-row > div {
      flex-basis: 100%;
    }
    bar-card-row:empty {
      display: none;
    }
    bar-card-card {
      display: flex;
      flex-basis: 100%;
      flex-direction: row;
      margin-right: 8px;
    }
    bar-card-card:last-child {
      margin-right: 0px;
    }
    bar-card-background {
      flex-grow: 1;
      position: relative;
    }
    bar-card-background[role='button'] {
      cursor: pointer;
    }
    bar-card-background:focus-visible {
      outline: 2px solid var(--primary-text-color);
      outline-offset: 2px;
    }
    bar-card-name {
      overflow-wrap: anywhere;
    }
    bar-card-iconbar {
      color: var(--ha-icon-color);
      align-items: center;
      align-self: center;
      display: flex;
      height: 40px;
      justify-content: center;
      position: relative;
      width: 40px;
    }
    bar-card-currentbar,
    bar-card-backgroundbar,
    bar-card-contentbar,
    bar-card-targetbar,
    bar-card-animationbar {
      position: absolute;
      height: 100%;
      width: 100%;
      border-radius: var(--bar-card-border-radius, var(--ha-card-border-radius));
    }
    bar-card-contentbar {
      align-items: center;
      color: var(--primary-text-color);
      display: flex;
      justify-content: flex-start;
      /* Text inside the bar sits on the bar color, which no single text color can read
         against in both themes (dark theme text on the default blue was 2.0:1). A 1px
         outline in the card background color puts the text on that color instead:
         primary text 18.4:1 light, 13.0:1 dark (guide D1). --bar-card-text-shadow: none
         turns it off. */
      --bar-card-halo: var(--ha-card-background, var(--card-background-color, #fff));
      text-shadow: var(
        --bar-card-text-shadow,
        -1px -1px 0 var(--bar-card-halo),
        1px -1px 0 var(--bar-card-halo),
        -1px 1px 0 var(--bar-card-halo),
        1px 1px 0 var(--bar-card-halo),
        0 0 3px var(--bar-card-halo)
      );
    }
    .contentbar-direction-right {
      flex-direction: row;
    }
    .contentbar-direction-up {
      flex-direction: column;
    }
    bar-card-backgroundbar {
      background: var(--bar-color);
      filter: brightness(0.5);
      opacity: 0.25;
    }
    /* The fill is the bar color clipped to --bar-start-percent .. --bar-percent, with the
       bar's corner radius on both ends of the fill (issue #15). The 0px fallback matters: an
       undefined radius would make the whole clip-path invalid and show a full bar. */
    bar-card-currentbar {
      --bar-card-fill-radius: var(--bar-card-border-radius, var(--ha-card-border-radius, 0px));
      background: var(--bar-color);
      clip-path: inset(
        0 calc(100% - var(--bar-percent)) 0 var(--bar-start-percent, 0%) round var(--bar-card-fill-radius)
      );
    }
    bar-card-currentbar.currentbar-direction-up {
      clip-path: inset(
        calc(100% - var(--bar-percent)) 0 var(--bar-start-percent, 0%) 0 round var(--bar-card-fill-radius)
      );
    }
    bar-card-targetbar {
      background: linear-gradient(
        to var(--bar-direction),
        #0000 var(--bar-percent),
        var(--bar-color) var(--bar-percent),
        var(--bar-color) var(--bar-target-percent),
        #0000 var(--bar-target-percent)
      );
      display: var(--target-display);
      filter: brightness(0.66);
      opacity: 0.33;
    }
    bar-card-markerbar,
    bar-card-originbar {
      background: var(--bar-color);
      filter: brightness(0.75);
      opacity: 50%;
      position: absolute;
    }
    bar-card-animationbar {
      background-repeat: no-repeat;
      filter: brightness(0.75);
      opacity: 0%;
    }
    .animationbar-horizontal {
      background: linear-gradient(to var(--animation-direction), var(--bar-color) 0%, var(--bar-color) 1%, #0000 1%);
    }
    .animationbar-vertical {
      background: linear-gradient(to var(--animation-direction), #0000 0%, #0000 1%, var(--bar-color) 1%);
    }
    @keyframes animation-increase {
      0% {
        opacity: 50%;
        background-size: var(--bar-percent) 100%;
      }
      100% {
        opacity: 0%;
        background-size: 10000% 100%;
      }
    }
    @keyframes animation-decrease {
      0% {
        opacity: 0%;
        background-size: 10000%;
      }
      100% {
        opacity: 50%;
        background-size: var(--bar-percent);
      }
    }
    @keyframes animation-increase-vertical {
      0% {
        opacity: 50%;
        background-size: 100% var(--bar-percent);
      }
      100% {
        background-size: 100% 0%;
        opacity: 0%;
      }
    }
    @keyframes animation-decrease-vertical {
      0% {
        background-size: 100% 100%;
        opacity: 0%;
      }
      100% {
        opacity: 50%;
        background-size: 100% var(--bar-percent);
      }
    }
    bar-card-indicator {
      align-self: center;
      color: var(--bar-color);
      filter: brightness(0.75);
      height: 16px;
      width: 16px;
      position: relative;
      text-align: center;
      opacity: 0;
    }
    .indicator-direction-right {
      margin-right: -16px;
      left: -6px;
    }
    .indicator-direction-up {
      margin: 4px;
    }
    @keyframes bar-card-indicator-fade-a {
      0% { opacity: 1; }
      100% { opacity: 0; }
    }
    @keyframes bar-card-indicator-fade-b {
      0% { opacity: 1; }
      100% { opacity: 0; }
    }
    bar-card-name {
      align-items: center;
      align-self: center;
      justify-content: center;
      margin: 4px;
      overflow: hidden;
      position: relative;
      text-align: left;
      text-overflow: ellipsis;
    }
    bar-card-name,
    bar-card-value {
      line-height: 1;      /* makes line-height = font-size */
    }
    .name-outside {
      margin-left: 16px;
    }
    bar-card-value,
    bar-card-min,
    bar-card-max,
    bar-card-divider {
      align-self: center;
      position: relative;
    }
    /* Secondary text color, not primary at half opacity (2.7:1 light, 1.4:1 dark on the
       bar): 4.8:1 light, 6.1:1 dark on the card or the halo (guide D1) */
    bar-card-min,
    bar-card-max,
    bar-card-divider {
      color: var(--secondary-text-color);
      font-size: 10px;
      margin: 2px;
    }
    .min-direction-up {
      margin-top: auto;
    }
    .min-direction-right {
      margin-left: auto;
    }
    bar-card-divider {
      margin-left: 0px;
      margin-right: 0px;
    }
    bar-card-value {
      white-space: nowrap;
      margin: 4px;
    }
    .value-direction-right {
      margin-left: auto;
    }
    .value-direction-up {
      margin-top: auto;
    }
  </style>
`;

/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const t={ELEMENT:6},e=t=>(...e)=>({_$litDirective$:t,values:e});class i{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,i){this._$Ct=t,this._$AM=e,this._$Ci=i;}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}}

const HOLD_MS = 500;
const DOUBLE_TAP_MS = 250;
/**
 * Turns pointer and keyboard input on a bar into tap, hold and double_tap, fired as an
 * `action` event with `detail.action`. Options are read when an event happens, so a config
 * change (a double tap action added in the editor) applies without binding again.
 *
 * Keyboard: Enter or Space is a tap, Shift+Enter a hold (guide D4: an action reachable only
 * by long-press needs a keyboard equivalent).
 */
function bindActionHandler(element, options) {
    element._barActionOptions = options;
    if (element._barActionBound)
        return;
    element._barActionBound = true;
    let holdTimer;
    let tapTimer;
    let held = false;
    let pressed = false;
    const fire = (action) => {
        element.dispatchEvent(new CustomEvent('action', { detail: { action }, bubbles: false, composed: false }));
    };
    const cancel = () => {
        clearTimeout(holdTimer);
        holdTimer = undefined;
        pressed = false;
    };
    const release = () => {
        const wasHeld = held;
        cancel();
        held = false;
        if (wasHeld) {
            fire('hold');
        }
        else if (element._barActionOptions?.hasDoubleClick) {
            if (tapTimer !== undefined) {
                clearTimeout(tapTimer);
                tapTimer = undefined;
                fire('double_tap');
            }
            else {
                tapTimer = setTimeout(() => {
                    tapTimer = undefined;
                    fire('tap');
                }, DOUBLE_TAP_MS);
            }
        }
        else {
            fire('tap');
        }
    };
    element.addEventListener('pointerdown', (ev) => {
        if (ev.button > 0)
            return;
        pressed = true;
        held = false;
        clearTimeout(holdTimer);
        holdTimer = setTimeout(() => {
            held = true;
        }, HOLD_MS);
    });
    element.addEventListener('pointerup', () => {
        if (pressed)
            release();
    });
    // A scroll or a pointer leaving the bar is not a tap.
    element.addEventListener('pointercancel', cancel);
    element.addEventListener('pointerleave', cancel);
    // A long press on touch screens opens the context menu; hold replaces it.
    element.addEventListener('contextmenu', (ev) => ev.preventDefault());
    element.addEventListener('keydown', (ev) => {
        const key = ev;
        if (key.repeat || (key.key !== 'Enter' && key.key !== ' '))
            return;
        key.preventDefault();
        fire(key.key === 'Enter' && key.shiftKey ? 'hold' : 'tap');
    });
}
class ActionHandlerDirective extends i {
    constructor(partInfo) {
        super(partInfo);
        if (partInfo.type !== t.ELEMENT) {
            throw new Error('actionHandler must be used on an element');
        }
    }
    update(part, [options]) {
        bindActionHandler(part.element, options);
        return E;
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    render(_options) {
        return E;
    }
}
const actionHandler = e(ActionHandlerDirective);

const DEFAULTS = {
    animation: { state: 'off', speed: 5 },
    color: 'var(--bar-card-color, var(--primary-color))',
    columns: 1,
    direction: 'right',
    max: 100,
    min: 0,
    positions: { icon: 'outside', indicator: 'outside', name: 'inside', minmax: 'off', value: 'inside' },
};
// States that mean "no reading": an empty bar, never a full one.
const NO_READING = new Set(['unavailable', 'unknown']);
const REVERSE_DIRECTIONS = new Set(['right-reverse', 'left-reverse', 'up-reverse', 'down-reverse']);
// An unset tap or hold action still does something: HA opens more-info.
const isActive = (action) => (action?.action ?? 'more-info') !== 'none';
function percentOf(value, min, max, direction) {
    const pct = Math.min(100, Math.max(0, (100 * (value - min)) / (max - min)));
    return REVERSE_DIRECTIONS.has(direction) ? 100 - pct : pct;
}
/** The last severity section that matches: text sections by the raw state, the others by range. */
function severitySection(sections, raw, value) {
    if (!Array.isArray(sections))
        return undefined;
    let match;
    for (const section of sections) {
        if (section.text !== undefined && section.text !== null) {
            if (String(section.text) === raw)
                match = section;
        }
        else if (!Number.isNaN(value) && value >= toNumber(section.from) && value <= toNumber(section.to)) {
            match = section;
        }
    }
    return match;
}
/** Work out one bar. Returns undefined when the entity is missing from hass.states. */
function computeBar(hass, config) {
    const stateObj = config.entity ? hass.states[config.entity] : undefined;
    if (!stateObj)
        return undefined;
    const attrValue = config.attribute ? stateObj.attributes[config.attribute] : stateObj.state;
    // A missing attribute is no reading, not a full bar.
    const raw = attrValue === undefined || attrValue === null ? 'unknown' : String(attrValue);
    let value = toNumber(attrValue);
    let max = resolveNumber(hass, config.max);
    let min = resolveNumber(hass, config.min);
    if (Number.isNaN(max))
        max = 0;
    if (Number.isNaN(min))
        min = 0;
    // Keep max above min; a max entity that is unavailable resolves to 0.
    if (max <= min) {
        if (max === 0 && min === 0)
            max = 100;
        else
            max = min + Math.max(1, Math.abs(min) * 0.1);
    }
    if (config.limit_value && !Number.isNaN(value)) {
        value = Math.min(Math.max(value, min), max);
    }
    // Decimal places: the card's `decimal`, else the entity's display precision (state only).
    const precision = toPrecision(config.decimal)
        ?? (config.attribute ? undefined : toPrecision(hass.entities?.[config.entity]?.display_precision));
    let display;
    if (Number.isNaN(value)) {
        display = config.attribute
            ? hass.formatEntityAttributeValue?.(stateObj, config.attribute, attrValue) ?? raw
            : hass.formatEntityState?.(stateObj) ?? raw;
    }
    else if (config.complementary) {
        // Without a precision, round to the inputs' own decimals so 1 - 0.9 shows 0.1, not 0.09999999999999998.
        display = formatNumber(max - value, precision ?? Math.max(decimalsOf(attrValue), decimalsOf(max)), hass.locale);
    }
    else {
        // Without a precision, as many decimals as the entity reports ("42.50" keeps two), or as clamped.
        const reported = value === toNumber(attrValue) ? attrValue : value;
        display =
            precision === undefined && /e/i.test(String(reported))
                ? String(reported) // exponent notation ("1e+21") is shown as reported
                : formatNumber(value, precision ?? decimalsOf(reported), hass.locale);
    }
    // Severity and the trend indicator follow the value as shown, before complementary.
    const shownValue = precision !== undefined && !Number.isNaN(value) ? Number(value.toFixed(precision)) : value;
    const section = severitySection(config.severity, raw, shownValue);
    let color;
    if (section?.color)
        color = section.color;
    else if (raw === 'unavailable')
        color = `var(--bar-card-disabled-color, ${config.color})`;
    else
        color = config.color;
    const unit = Number.isNaN(value)
        ? ''
        : config.unit_of_measurement ?? (config.attribute ? '' : String(stateObj.attributes.unit_of_measurement ?? ''));
    let percent;
    if (!Number.isNaN(value))
        percent = percentOf(value, min, max, config.direction);
    else
        percent = NO_READING.has(raw) ? 0 : 100;
    const target = resolveNumber(hass, config.target);
    // An origin above the minimum fills from there to the value, both ways (issue #11):
    // with -12000 to 12000 and origin 0, 3000 fills 50-62.5% and -3000 fills 37.5-50%.
    const origin = resolveNumber(hass, config.origin);
    const originPercent = !Number.isNaN(origin) && origin > min ? percentOf(Math.min(origin, max), min, max, config.direction) : undefined;
    let fillStart = 0;
    let fillEnd = percent;
    if (originPercent !== undefined) {
        const from = Number.isNaN(value) ? originPercent : percent;
        fillStart = Math.min(originPercent, from);
        fillEnd = Math.max(originPercent, from);
    }
    return {
        config,
        stateObj,
        raw,
        value: shownValue,
        display,
        unit,
        name: config.name ?? String(stateObj.attributes.friendly_name ?? config.entity),
        icon: section?.icon || config.icon || undefined,
        color,
        min,
        max,
        minText: formatNumber(min, decimalsOf(min), hass.locale),
        maxText: formatNumber(max, decimalsOf(max), hass.locale),
        percent,
        originPercent,
        fillStart,
        fillEnd,
        targetPercent: Number.isNaN(target) ? undefined : percentOf(target, min, max, config.direction),
        hidden: section?.hide === true,
    };
}
/** The first sensor with a numeric state, for a new card added from the card picker. */
function stubEntity(hass) {
    if (!hass)
        return '';
    const ids = Object.keys(hass.states).filter((id) => id.startsWith('sensor.'));
    return ids.find((id) => !Number.isNaN(toNumber(hass.states[id].state))) ?? ids[0] ?? '';
}
class BarCard extends i$1 {
    constructor() {
        super(...arguments);
        this._configArray = [];
        this._indicators = new Map();
    }
    static async getConfigElement() {
        return document.createElement('bar-card-editor');
    }
    static getStubConfig(hass) {
        return { entity: stubEntity(hass) };
    }
    setConfig(config) {
        if (!config || typeof config !== 'object' || (config.entities !== undefined && !Array.isArray(config.entities))) {
            throw new Error(localize('common.invalid_configuration', this.hass));
        }
        const merged = mergeDeep(DEFAULTS, config);
        // stack: horizontal puts every bar on one row.
        if (merged.stack === 'horizontal' && Array.isArray(merged.entities))
            merged.columns = merged.entities.length;
        this._config = merged;
        this._configArray = createConfigArray(merged);
    }
    // Repaint only when one of the entities a bar reads changed (or the config, layout or
    // language). The max, min and target entities count too: a bar scaled by an entity
    // stayed stale when only that entity changed.
    shouldUpdate(changedProps) {
        if (!this._config)
            return false;
        if ([...changedProps.keys()].some((key) => key !== 'hass'))
            return true;
        const oldHass = changedProps.get('hass');
        if (!oldHass || !this.hass)
            return true;
        if (oldHass.locale?.language !== this.hass.locale?.language)
            return true;
        return this._configArray.some((config) => referencedEntities(config).some((id) => oldHass.states[id] !== this.hass.states[id]));
    }
    _columns() {
        const columns = Math.floor(toNumber(this._config?.columns));
        return columns >= 1 ? columns : 1;
    }
    // Indicator text and animation class for a bar, updated only when its value changes, so
    // a repaint for another bar does not cut its fade short.
    _indicator(key, value) {
        const memory = this._indicators.get(key) ?? { value: NaN, text: '', toggle: false, animation: '' };
        if (Number.isNaN(value)) {
            memory.text = '';
        }
        else if (!Number.isNaN(memory.value) && value !== memory.value) {
            const up = value > memory.value;
            memory.text = up ? '▲' : '▼';
            memory.animation = up ? 'increase' : 'decrease';
            memory.toggle = !memory.toggle;
        }
        memory.value = value;
        this._indicators.set(key, memory);
        return memory;
    }
    _fireAction(config, action) {
        const actionConfig = { entity: config.entity };
        for (const key of ['tap_action', 'hold_action', 'double_tap_action']) {
            if (config[key])
                actionConfig[key] = config[key];
        }
        // HA's own action handling (HA 2023.7+): every action type, confirmations and defaults
        // (tap and hold open more-info) behave as on HA's own cards.
        fireEvent(this, 'hass-action', { config: actionConfig, action });
    }
    render() {
        if (!this._config || !this.hass)
            return A;
        const config = this._config;
        const fill = this.layout === 'grid' && config.grid_options?.rows !== undefined && config.grid_options.rows !== 'auto';
        return b `
      <ha-card
        class=${fill ? 'fill' : ''}
        .header=${config.title ? config.title : undefined}
        style="${config.entity_row ? 'background: #0000; box-shadow: none;' : ''}"
      >
        <div
          id="states"
          class="card-content"
          style="${config.entity_row ? 'padding: 0px;' : ''} ${config.direction == 'up' ? '' : 'flex-grow: 0;'}"
        >
          ${this._renderRows()}
        </div>
      </ha-card>
      ${styles}
    `;
    }
    _renderRows() {
        const columns = this._columns();
        const rows = [];
        this._configArray.forEach((config, index) => {
            const rowIndex = Math.floor(index / columns);
            rows[rowIndex] ?? (rows[rowIndex] = []);
            const bar = this._renderBar(config, index);
            if (bar)
                rows[rowIndex].push(bar);
        });
        return rows.map((row) => b `<bar-card-row style="flex-direction: row;">${row}</bar-card-row>`);
    }
    _renderBar(config, index) {
        const hass = this.hass;
        if (!config.entity) {
            return b `<div class="warning" style="margin-bottom: 8px;">${localize('common.no_entity', hass)}</div>`;
        }
        const bar = computeBar(hass, config);
        if (!bar) {
            return b `
        <div class="warning" style="margin-bottom: 8px;">
          ${localize('common.entity_not_available', hass)}: ${config.entity}
        </div>
      `;
        }
        if (bar.hidden)
            return undefined;
        const up = config.direction == 'up';
        const positions = config.positions;
        const indicator = this._indicator(`${index}:${config.entity}`, bar.value);
        // Pixel height: the configured height, else two lines of text.
        const barHeight = config.height ?? Math.round(this._lineHeightPx() * 2);
        let alignItems = 'stretch';
        let backgroundMargin = up ? '0px' : '0px 0px 0px 13px';
        const barDirection = up ? 'top' : 'right';
        const flexDirection = up ? 'column-reverse' : 'row';
        const markerDirection = up ? 'bottom' : 'left';
        const markerStyle = up ? 'height: 2px; width: 100%;' : 'height: 100%; width: 2px;';
        const iconTemplate = b `
      <bar-card-iconbar>
        ${bar.icon
            ? b `<ha-icon icon="${bar.icon}" aria-hidden="true"></ha-icon>`
            : b `<ha-state-icon .hass=${hass} .stateObj=${bar.stateObj} aria-hidden="true"></ha-state-icon>`}
      </bar-card-iconbar>
    `;
        let iconOutside;
        let iconInside;
        switch (positions.icon) {
            case 'outside':
                iconOutside = iconTemplate;
                break;
            case 'inside':
                iconInside = iconTemplate;
                backgroundMargin = '0px';
                break;
            case 'off':
                backgroundMargin = '0px';
                break;
        }
        let nameOutside;
        let nameInside;
        switch (positions.name) {
            case 'outside':
                nameOutside = b `
          <bar-card-name
            class="${config.entity_row ? 'name-outside' : ''}"
            style="${up ? '' : config.width ? `width: calc(100% - ${config.width});` : ''}"
            >${bar.name}</bar-card-name
          >
        `;
                backgroundMargin = '0px';
                break;
            case 'inside':
                nameInside = b `<bar-card-name>${bar.name}</bar-card-name>`;
                break;
        }
        const unit = bar.unit;
        let minMaxOutside;
        let minMaxInside;
        switch (positions.minmax) {
            case 'outside':
                minMaxOutside = b `
          <bar-card-min>${bar.minText}${unit}</bar-card-min>
          <bar-card-divider>/</bar-card-divider>
          <bar-card-max>${bar.maxText}${unit}</bar-card-max>
        `;
                break;
            case 'inside':
                minMaxInside = b `
          <bar-card-min class="${up ? 'min-direction-up' : 'min-direction-right'}">${bar.minText}${unit}</bar-card-min>
          <bar-card-divider>/</bar-card-divider>
          <bar-card-max>${bar.maxText}${unit}</bar-card-max>
        `;
                break;
        }
        const valueText = unit ? `${bar.display} ${unit}` : bar.display;
        let valueOutside;
        let valueInside;
        switch (positions.value) {
            case 'outside':
                valueOutside = b `
          <bar-card-value class="${up ? 'value-direction-up' : 'value-direction-right'}">${valueText}</bar-card-value>
        `;
                break;
            case 'inside':
                valueInside = b `
          <bar-card-value
            class="${positions.minmax == 'inside' ? '' : up ? 'value-direction-up' : 'value-direction-right'}"
            >${valueText}</bar-card-value
          >
        `;
                break;
            case 'off':
                backgroundMargin = '0px';
                break;
        }
        const fadeName = indicator.toggle ? 'bar-card-indicator-fade-a' : 'bar-card-indicator-fade-b';
        const indicatorStyleFade = indicator.text ? `opacity:1; animation: ${fadeName} 2s forwards;` : '';
        let indicatorOutside;
        let indicatorInside;
        switch (positions.indicator) {
            case 'outside':
                indicatorOutside = b `
          <bar-card-indicator
            aria-hidden="true"
            class="${up ? '' : 'indicator-direction-right'}"
            style="--bar-color: ${bar.color}; ${indicatorStyleFade}"
            >${indicator.text}</bar-card-indicator
          >
        `;
                break;
            case 'inside':
                indicatorInside = b `
          <bar-card-indicator aria-hidden="true" style="--bar-color: ${bar.color}; ${indicatorStyleFade}"
            >${indicator.text}</bar-card-indicator
          >
        `;
                break;
        }
        let targetStart = bar.percent;
        let targetEnd = bar.targetPercent ?? bar.percent;
        if (targetEnd < targetStart)
            [targetStart, targetEnd] = [targetEnd, targetStart];
        let barWidth = '';
        if (config.width) {
            alignItems = 'center';
            barWidth = `width: ${config.width}`;
        }
        // border_radius sets the corner radius of the bar and its fill (issue #15). It is set on
        // the background, so a theme's value is replaced but a card-mod rule on the bars still wins.
        const radius = config.border_radius;
        const barRadius = radius === undefined || radius === null || radius === ''
            ? ''
            : `--bar-card-border-radius: ${typeof radius === 'number' ? `${radius}px` : radius};`;
        // The background-size animation draws 1% of a gradient image, so its size is percent x 100.
        const animation = indicator.animation ? `animation-${indicator.animation}${up ? '-vertical' : ''}` : '';
        const animationDirection = up ? 'bottom' : 'right';
        const animationClass = up ? 'animationbar-vertical' : 'animationbar-horizontal';
        const animationPercent = up ? (100 - bar.percent) * 100 : bar.percent * 100;
        // Keyboard and screen readers: the bar is a button when it has an action (tap and hold
        // open more-info unless set to none), and its name says what it shows (guide D4, D5).
        const interactive = isActive(config.tap_action) || isActive(config.hold_action)
            || (config.double_tap_action !== undefined && isActive(config.double_tap_action));
        const label = `${bar.name}: ${valueText}`;
        return b `
      <bar-card-card style="flex-direction: ${flexDirection}; align-items: ${alignItems};">
        ${iconOutside} ${indicatorOutside} ${nameOutside}
        <bar-card-background
          style="margin: ${backgroundMargin}; height: ${barHeight}${typeof barHeight === 'number' ? 'px' : ''}; ${barWidth} ${barRadius}"
          role=${interactive ? 'button' : 'img'}
          tabindex=${interactive ? '0' : A}
          aria-label=${label}
          aria-keyshortcuts=${interactive && config.hold_action ? 'Shift+Enter' : A}
          ${actionHandler({ hasDoubleClick: config.double_tap_action !== undefined })}
          @action=${(ev) => this._fireAction(config, ev.detail.action)}
        >
          <bar-card-backgroundbar style="--bar-color: ${bar.color};"></bar-card-backgroundbar>
          ${config.animation?.state === 'on' && bar.originPercent === undefined
            ? b `
                <bar-card-animationbar
                  style="animation: ${animation} ${config.animation.speed}s infinite ease-out;
                         --bar-percent: ${animationPercent}%;
                         --bar-color: ${bar.color};
                         --animation-direction: ${animationDirection};"
                  class="${animationClass}"
                ></bar-card-animationbar>
              `
            : ''}
          <bar-card-currentbar
            class="${up ? 'currentbar-direction-up' : ''}"
            style="--bar-color: ${bar.color}; --bar-start-percent: ${bar.fillStart}%; --bar-percent: ${bar.fillEnd}%; --bar-direction: ${barDirection}"
          ></bar-card-currentbar>
          ${bar.originPercent !== undefined
            ? b `<bar-card-originbar
                style="--bar-color: ${bar.color}; ${markerDirection}: calc(${bar.originPercent}% - 1px); ${markerStyle}"
              ></bar-card-originbar>`
            : ''}
          ${bar.targetPercent !== undefined
            ? b `
                <bar-card-targetbar
                  style="--bar-color: ${bar.color};
                         --bar-percent: ${targetStart}%;
                         --bar-target-percent: ${targetEnd}%;
                         --bar-direction: ${barDirection};"
                ></bar-card-targetbar>
                <bar-card-markerbar
                  style="--bar-color: ${bar.color};
                         --bar-target-percent: ${bar.targetPercent}%;
                         ${markerDirection}: calc(${bar.targetPercent}% - 1px);
                         ${markerStyle}"
                ></bar-card-markerbar>
              `
            : ''}
          <bar-card-contentbar class="${up ? 'contentbar-direction-up' : 'contentbar-direction-right'}">
            ${iconInside} ${indicatorInside} ${nameInside} ${minMaxInside} ${valueInside}
          </bar-card-contentbar>
        </bar-card-background>
        ${minMaxOutside} ${valueOutside}
      </bar-card-card>
    `;
    }
    // The page's line height in pixels; never throws or returns NaN.
    _lineHeightPx() {
        try {
            const style = getComputedStyle(document.body);
            const px = parseFloat(style.lineHeight);
            if (Number.isFinite(px))
                return px;
            const font = parseFloat(style.fontSize) || 14;
            const mult = parseFloat(style.getPropertyValue('--ha-line-height-normal'));
            if (Number.isFinite(mult))
                return font * mult;
        }
        catch {
            // Fall through to the fixed default.
        }
        return 20;
    }
    // Masonry view height in 50px units. A height that is not in pixels ("3em") gave NaN.
    getCardSize() {
        const rows = this._configArray.length / this._columns();
        const height = parseFloat(String(this._config?.height ?? ''));
        if (Number.isFinite(height) && height > 0)
            return Math.trunc((height / 50) * rows) + 1;
        return Math.ceil(rows) + 1;
    }
    // Sections view: as tall as its bars, unless rows are set in the Layout tab.
    getGridOptions() {
        return { columns: 12, rows: 'auto', min_columns: 3 };
    }
}
__decorate([
    n({ attribute: false })
], BarCard.prototype, "hass", void 0);
__decorate([
    n({ attribute: false })
], BarCard.prototype, "layout", void 0);
__decorate([
    r()
], BarCard.prototype, "_config", void 0);
// Guarded so a second copy of the file (HACS and /local both registered) does not throw.
if (!customElements.get('bar-card')) {
    customElements.define('bar-card', BarCard);
    console.info(`%c BAR-CARD %c ${CARD_VERSION} `, 'color: white; background: #555; font-weight: 700;', 'color: white; background: #1e88e5;');
    const win = window;
    win.customCards = win.customCards ?? [];
    win.customCards.push({
        type: 'bar-card',
        name: 'Bar Card',
        description: 'Shows entity values as horizontal or vertical bars.',
        preview: true,
        documentationURL: 'https://github.com/spacerokk/bar-card',
    });
}

export { BarCard, bindActionHandler, computeBar, severitySection, stubEntity };
