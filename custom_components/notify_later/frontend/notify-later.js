var xe=Object.defineProperty;var Ae=(r,e,t)=>e in r?xe(r,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):r[e]=t;var E=(r,e,t)=>Ae(r,typeof e!="symbol"?e+"":e,t);var z=globalThis,I=z.ShadowRoot&&(z.ShadyCSS===void 0||z.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,B=Symbol(),te=new WeakMap,C=class{constructor(e,t,s){if(this._$cssResult$=!0,s!==B)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(I&&e===void 0){let s=t!==void 0&&t.length===1;s&&(e=te.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),s&&te.set(t,e))}return e}toString(){return this.cssText}},se=r=>new C(typeof r=="string"?r:r+"",void 0,B),k=(r,...e)=>{let t=r.length===1?r[0]:e.reduce((s,i,n)=>s+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+r[n+1],r[0]);return new C(t,r,B)},ie=(r,e)=>{if(I)r.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let s=document.createElement("style"),i=z.litNonce;i!==void 0&&s.setAttribute("nonce",i),s.textContent=t.cssText,r.appendChild(s)}},j=I?r=>r:r=>r instanceof CSSStyleSheet?(e=>{let t="";for(let s of e.cssRules)t+=s.cssText;return se(t)})(r):r;var{is:Se,defineProperty:we,getOwnPropertyDescriptor:Ee,getOwnPropertyNames:Ce,getOwnPropertySymbols:ke,getPrototypeOf:Pe}=Object,V=globalThis,re=V.trustedTypes,He=re?re.emptyScript:"",Me=V.reactiveElementPolyfillSupport,P=(r,e)=>r,W={toAttribute(r,e){switch(e){case Boolean:r=r?He:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,e){let t=r;switch(e){case Boolean:t=r!==null;break;case Number:t=r===null?null:Number(r);break;case Object:case Array:try{t=JSON.parse(r)}catch{t=null}}return t}},oe=(r,e)=>!Se(r,e),ne={attribute:!0,type:String,converter:W,reflect:!1,useDefault:!1,hasChanged:oe};Symbol.metadata??=Symbol("metadata"),V.litPropertyMetadata??=new WeakMap;var _=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=ne){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let s=Symbol(),i=this.getPropertyDescriptor(e,s,t);i!==void 0&&we(this.prototype,e,i)}}static getPropertyDescriptor(e,t,s){let{get:i,set:n}=Ee(this.prototype,e)??{get(){return this[t]},set(a){this[t]=a}};return{get:i,set(a){let c=i?.call(this);n?.call(this,a),this.requestUpdate(e,c,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??ne}static _$Ei(){if(this.hasOwnProperty(P("elementProperties")))return;let e=Pe(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(P("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(P("properties"))){let t=this.properties,s=[...Ce(t),...ke(t)];for(let i of s)this.createProperty(i,t[i])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[s,i]of t)this.elementProperties.set(s,i)}this._$Eh=new Map;for(let[t,s]of this.elementProperties){let i=this._$Eu(t,s);i!==void 0&&this._$Eh.set(i,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let s=new Set(e.flat(1/0).reverse());for(let i of s)t.unshift(j(i))}else e!==void 0&&t.push(j(e));return t}static _$Eu(e,t){let s=t.attribute;return s===!1?void 0:typeof s=="string"?s:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let s of t.keys())this.hasOwnProperty(s)&&(e.set(s,this[s]),delete this[s]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ie(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,s){this._$AK(e,s)}_$ET(e,t){let s=this.constructor.elementProperties.get(e),i=this.constructor._$Eu(e,s);if(i!==void 0&&s.reflect===!0){let n=(s.converter?.toAttribute!==void 0?s.converter:W).toAttribute(t,s.type);this._$Em=e,n==null?this.removeAttribute(i):this.setAttribute(i,n),this._$Em=null}}_$AK(e,t){let s=this.constructor,i=s._$Eh.get(e);if(i!==void 0&&this._$Em!==i){let n=s.getPropertyOptions(i),a=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:W;this._$Em=i;let c=a.fromAttribute(t,n.type);this[i]=c??this._$Ej?.get(i)??c,this._$Em=null}}requestUpdate(e,t,s,i=!1,n){if(e!==void 0){let a=this.constructor;if(i===!1&&(n=this[e]),s??=a.getPropertyOptions(e),!((s.hasChanged??oe)(n,t)||s.useDefault&&s.reflect&&n===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,s))))return;this.C(e,t,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:s,reflect:i,wrapped:n},a){s&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),n!==!0||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||s||(t=void 0),this._$AL.set(e,t)),i===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,n]of this._$Ep)this[i]=n;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[i,n]of s){let{wrapped:a}=n,c=this[i];a!==!0||this._$AL.has(i)||c===void 0||this.C(i,void 0,n,c)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(t)):this._$EM()}catch(s){throw e=!1,this._$EM(),s}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};_.elementStyles=[],_.shadowRootOptions={mode:"open"},_[P("elementProperties")]=new Map,_[P("finalized")]=new Map,Me?.({ReactiveElement:_}),(V.reactiveElementVersions??=[]).push("2.1.2");var Q=globalThis,ae=r=>r,L=Q.trustedTypes,le=L?L.createPolicy("lit-html",{createHTML:r=>r}):void 0,me="$lit$",$=`lit$${Math.random().toFixed(9).slice(2)}$`,_e="?"+$,Te=`<${_e}>`,y=document,M=()=>y.createComment(""),T=r=>r===null||typeof r!="object"&&typeof r!="function",X=Array.isArray,Ne=r=>X(r)||typeof r?.[Symbol.iterator]=="function",q=`[ 	
\f\r]`,H=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,he=/-->/g,ce=/>/g,v=RegExp(`>|${q}(?:([^\\s"'>=/]+)(${q}*=${q}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),de=/'/g,pe=/"/g,ge=/^(?:script|style|textarea|title)$/i,Y=r=>(e,...t)=>({_$litType$:r,strings:e,values:t}),d=Y(1),Fe=Y(2),Ze=Y(3),x=Symbol.for("lit-noChange"),l=Symbol.for("lit-nothing"),ue=new WeakMap,b=y.createTreeWalker(y,129);function fe(r,e){if(!X(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return le!==void 0?le.createHTML(e):e}var Oe=(r,e)=>{let t=r.length-1,s=[],i,n=e===2?"<svg>":e===3?"<math>":"",a=H;for(let c=0;c<t;c++){let o=r[c],p,u,h=-1,m=0;for(;m<o.length&&(a.lastIndex=m,u=a.exec(o),u!==null);)m=a.lastIndex,a===H?u[1]==="!--"?a=he:u[1]!==void 0?a=ce:u[2]!==void 0?(ge.test(u[2])&&(i=RegExp("</"+u[2],"g")),a=v):u[3]!==void 0&&(a=v):a===v?u[0]===">"?(a=i??H,h=-1):u[1]===void 0?h=-2:(h=a.lastIndex-u[2].length,p=u[1],a=u[3]===void 0?v:u[3]==='"'?pe:de):a===pe||a===de?a=v:a===he||a===ce?a=H:(a=v,i=void 0);let f=a===v&&r[c+1].startsWith("/>")?" ":"";n+=a===H?o+Te:h>=0?(s.push(p),o.slice(0,h)+me+o.slice(h)+$+f):o+$+(h===-2?c:f)}return[fe(r,n+(r[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),s]},N=class r{constructor({strings:e,_$litType$:t},s){let i;this.parts=[];let n=0,a=0,c=e.length-1,o=this.parts,[p,u]=Oe(e,t);if(this.el=r.createElement(p,s),b.currentNode=this.el.content,t===2||t===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(i=b.nextNode())!==null&&o.length<c;){if(i.nodeType===1){if(i.hasAttributes())for(let h of i.getAttributeNames())if(h.endsWith(me)){let m=u[a++],f=i.getAttribute(h).split($),D=/([.?@])?(.*)/.exec(m);o.push({type:1,index:n,name:D[2],strings:f,ctor:D[1]==="."?Z:D[1]==="?"?K:D[1]==="@"?G:S}),i.removeAttribute(h)}else h.startsWith($)&&(o.push({type:6,index:n}),i.removeAttribute(h));if(ge.test(i.tagName)){let h=i.textContent.split($),m=h.length-1;if(m>0){i.textContent=L?L.emptyScript:"";for(let f=0;f<m;f++)i.append(h[f],M()),b.nextNode(),o.push({type:2,index:++n});i.append(h[m],M())}}}else if(i.nodeType===8)if(i.data===_e)o.push({type:2,index:n});else{let h=-1;for(;(h=i.data.indexOf($,h+1))!==-1;)o.push({type:7,index:n}),h+=$.length-1}n++}}static createElement(e,t){let s=y.createElement("template");return s.innerHTML=e,s}};function A(r,e,t=r,s){if(e===x)return e;let i=s!==void 0?t._$Co?.[s]:t._$Cl,n=T(e)?void 0:e._$litDirective$;return i?.constructor!==n&&(i?._$AO?.(!1),n===void 0?i=void 0:(i=new n(r),i._$AT(r,t,s)),s!==void 0?(t._$Co??=[])[s]=i:t._$Cl=i),i!==void 0&&(e=A(r,i._$AS(r,e.values),i,s)),e}var F=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:s}=this._$AD,i=(e?.creationScope??y).importNode(t,!0);b.currentNode=i;let n=b.nextNode(),a=0,c=0,o=s[0];for(;o!==void 0;){if(a===o.index){let p;o.type===2?p=new O(n,n.nextSibling,this,e):o.type===1?p=new o.ctor(n,o.name,o.strings,this,e):o.type===6&&(p=new J(n,this,e)),this._$AV.push(p),o=s[++c]}a!==o?.index&&(n=b.nextNode(),a++)}return b.currentNode=y,i}p(e){let t=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(e,s,t),t+=s.strings.length-2):s._$AI(e[t])),t++}},O=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,s,i){this.type=2,this._$AH=l,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=A(this,e,t),T(e)?e===l||e==null||e===""?(this._$AH!==l&&this._$AR(),this._$AH=l):e!==this._$AH&&e!==x&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):Ne(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==l&&T(this._$AH)?this._$AA.nextSibling.data=e:this.T(y.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:s}=e,i=typeof s=="number"?this._$AC(e):(s.el===void 0&&(s.el=N.createElement(fe(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(t);else{let n=new F(i,this),a=n.u(this.options);n.p(t),this.T(a),this._$AH=n}}_$AC(e){let t=ue.get(e.strings);return t===void 0&&ue.set(e.strings,t=new N(e)),t}k(e){X(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,s,i=0;for(let n of e)i===t.length?t.push(s=new r(this.O(M()),this.O(M()),this,this.options)):s=t[i],s._$AI(n),i++;i<t.length&&(this._$AR(s&&s._$AB.nextSibling,i),t.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let s=ae(e).nextSibling;ae(e).remove(),e=s}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},S=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,s,i,n){this.type=1,this._$AH=l,this._$AN=void 0,this.element=e,this.name=t,this._$AM=i,this.options=n,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=l}_$AI(e,t=this,s,i){let n=this.strings,a=!1;if(n===void 0)e=A(this,e,t,0),a=!T(e)||e!==this._$AH&&e!==x,a&&(this._$AH=e);else{let c=e,o,p;for(e=n[0],o=0;o<n.length-1;o++)p=A(this,c[s+o],t,o),p===x&&(p=this._$AH[o]),a||=!T(p)||p!==this._$AH[o],p===l?e=l:e!==l&&(e+=(p??"")+n[o+1]),this._$AH[o]=p}a&&!i&&this.j(e)}j(e){e===l?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},Z=class extends S{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===l?void 0:e}},K=class extends S{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==l)}},G=class extends S{constructor(e,t,s,i,n){super(e,t,s,i,n),this.type=5}_$AI(e,t=this){if((e=A(this,e,t,0)??l)===x)return;let s=this._$AH,i=e===l&&s!==l||e.capture!==s.capture||e.once!==s.once||e.passive!==s.passive,n=e!==l&&(s===l||i);i&&this.element.removeEventListener(this.name,this,s),n&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},J=class{constructor(e,t,s){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(e){A(this,e)}};var Ue=Q.litHtmlPolyfillSupport;Ue?.(N,O),(Q.litHtmlVersions??=[]).push("3.3.3");var $e=(r,e,t)=>{let s=t?.renderBefore??e,i=s._$litPart$;if(i===void 0){let n=t?.renderBefore??null;s._$litPart$=i=new O(e.insertBefore(M(),n),n,void 0,t??{})}return i._$AI(r),i};var ee=globalThis,g=class extends _{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=$e(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return x}};g._$litElement$=!0,g.finalized=!0,ee.litElementHydrateSupport?.({LitElement:g});var Re=ee.litElementPolyfillSupport;Re?.({LitElement:g});(ee.litElementVersions??=[]).push("4.2.2");var De={en:{title:"Notify Later",compose:"New notification",recipients:"Recipients",all:"All",noDevices:"No Companion app device found.",noPush:"cannot receive push",when:"When",in:"In",at:"At",minutes:"minutes",hours:"hours",days:"days",subject:"Title",message:"Message",schedule:"Schedule",scheduled:"Scheduled",sent:"Sent",none:"Nothing here.",cancel:"Cancel",clear:"Remove from devices",clearHint:"On iOS removal may fail if the Companion app has not been used recently. Critical alerts sound even in silent mode.",pickDevice:"Select at least one device.",needMessage:"Write a message.",needTime:"Set when to send it.",inPast:"The time must be in the future.",confirmCancel:"Cancel this notification?",states:{scheduled:"scheduled",sent:"sent",sent_ios:"delivered, status unknown",opened:"opened",dismissed:"dismissed",cleared_remotely:"removed remotely",failed:"failed"},ackTitle:"Notification",ackFor:"Sent to",ackMissing:"This notification no longer exists.",loading:"Loading\u2026"},it:{title:"Notify Later",compose:"Nuova notifica",recipients:"Destinatari",all:"Tutti",noDevices:"Nessun dispositivo Companion app trovato.",noPush:"non pu\xF2 ricevere push",when:"Quando",in:"Tra",at:"Il",minutes:"minuti",hours:"ore",days:"giorni",subject:"Oggetto",message:"Messaggio",schedule:"Programma",scheduled:"Programmate",sent:"Inviate",none:"Nessuna notifica.",cancel:"Annulla",clear:"Rimuovi dai dispositivi",clearHint:"Su iOS la rimozione pu\xF2 fallire se la Companion app non \xE8 stata usata di recente. Gli avvisi critici suonano anche in silenzioso.",pickDevice:"Seleziona almeno un dispositivo.",needMessage:"Scrivi un messaggio.",needTime:"Indica quando inviarla.",inPast:"L'orario deve essere nel futuro.",confirmCancel:"Annullare questa notifica?",states:{scheduled:"programmata",sent:"inviata",sent_ios:"consegnata, stato sconosciuto",opened:"aperta",dismissed:"scartata",cleared_remotely:"rimossa da remoto",failed:"errore"},ackTitle:"Notifica",ackFor:"Inviata a",ackMissing:"Questa notifica non esiste pi\xF9.",loading:"Caricamento\u2026"}},ze={minutes:60,hours:3600,days:86400},ve="M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z",Ie="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",Ve="M17,19H7V5H17M17,1H7C5.89,1 5,1.89 5,3V21A2,2 0 0,0 7,23H17A2,2 0 0,0 19,21V3C19,1.89 18.1,1 17,1Z",w=r=>De[(r?.language||"en").startsWith("it")?"it":"en"];function be(r,e){if(!e)return"";try{return new Intl.DateTimeFormat(r.locale?.language||r.language,{dateStyle:"medium",timeStyle:"short",timeZone:r.config.time_zone}).format(new Date(e))}catch{return new Date(e).toLocaleString()}}var ye=k`
  :host {
    display: block;
    min-height: 100%;
    background: var(--primary-background-color);
    color: var(--primary-text-color);
    font-family: var(--ha-font-family-body, Roboto, sans-serif);
  }
  * {
    box-sizing: border-box;
  }
  header {
    display: flex;
    align-items: center;
    gap: 8px;
    height: var(--header-height, 56px);
    padding: 0 16px;
    background: var(--app-header-background-color, var(--primary-color));
    color: var(--app-header-text-color, var(--text-primary-color, #fff));
  }
  header h1 {
    margin: 0;
    font-size: 20px;
    font-weight: 400;
  }
  .menu {
    background: none;
    border: 0;
    color: inherit;
    padding: 8px;
    cursor: pointer;
    display: flex;
  }
  main {
    max-width: 760px;
    margin: 0 auto;
    padding: 16px;
  }
  .card {
    background: var(--ha-card-background, var(--card-background-color));
    border-radius: var(--ha-card-border-radius, 12px);
    border: 1px solid var(--divider-color);
    padding: 16px;
    margin-bottom: 16px;
  }
  h2 {
    margin: 0 0 12px;
    font-size: 18px;
    font-weight: 500;
  }
  .muted {
    color: var(--secondary-text-color);
    font-size: 14px;
  }
`,U=class extends g{constructor(){super(),this._devices=[],this._items=[],this._sel=new Set,this._mode="in",this._amount=30,this._unit="minutes",this._at="",this._title="",this._message="",this._error="",this._busy=!1}updated(e){e.has("hass")&&this.hass&&!this._unsub&&this._subscribe()}connectedCallback(){super.connectedCallback(),this.hass&&!this._unsub&&this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsub?.then(e=>e()).catch(()=>{}),this._unsub=void 0}_subscribe(){this._unsub=this.hass.connection.subscribeMessage(e=>{this._devices=e.devices,this._items=e.notifications;let t=new Set(e.devices.filter(s=>s.push).map(s=>s.id));this._sel=new Set([...this._sel].filter(s=>t.has(s)))},{type:"notify_later/subscribe"}),this._unsub.catch(e=>this._error=e.message)}_toggle(e,t){let s=new Set(this._sel);t?s.add(e):s.delete(e),this._sel=s}_toggleAll(e){this._sel=new Set(e?this._devices.filter(t=>t.push).map(t=>t.id):[])}async _schedule(e){e.preventDefault();let t=w(this.hass);if(!this._sel.size)return this._error=t.pickDevice;if(!this._message.trim())return this._error=t.needMessage;let s={type:"notify_later/schedule",device_ids:[...this._sel],title:this._title,message:this._message};if(this._mode==="in"){let i=Number(this._amount);if(!Number.isInteger(i)||i<1)return this._error=t.needTime;s.delay=i*ze[this._unit]}else{if(!this._at)return this._error=t.needTime;s.at=this._at}this._busy=!0,this._error="";try{await this.hass.callWS(s),this._title="",this._message=""}catch(i){this._error=i.code==="in_the_past"?t.inPast:i.message}finally{this._busy=!1}}_clearError(){this._error=""}async _call(e,t){if(!(e==="notify_later/cancel"&&!confirm(w(this.hass).confirmCancel)))try{await this.hass.callWS({type:e,notification_id:t})}catch(s){this._error=s.message}}_stateLabel(e){let t=w(this.hass).states;return e.state==="sent"&&e.platform==="ios"?t.sent_ios:t[e.state]||e.state}render(){if(!this.hass)return l;let e=w(this.hass),t=this._items.filter(o=>o.status==="scheduled"),s=this._items.filter(o=>o.status==="sent"),i=this._error||(this._sel.size?"":e.pickDevice),n=this._devices.filter(o=>o.push),a=n.filter(o=>this._sel.has(o.id)).length,c=a===n.length;return d`
      <header>
        ${this.narrow?d`<button class="menu" aria-label="menu" @click=${this._menu}>
              <svg viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d=${ve}></path></svg>
            </button>`:l}
        <h1>${e.title}</h1>
      </header>
      <main>
        <form class="card" @submit=${this._schedule} @input=${this._clearError}>
          <h2 class="compose">
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d=${Ie}></path></svg>
            ${e.compose}
          </h2>
          <fieldset>
            <legend>${e.recipients}</legend>
            ${n.length>1?d`<label class="device all">
                  <input
                    type="checkbox"
                    .checked=${c}
                    .indeterminate=${a>0&&!c}
                    @change=${()=>this._toggleAll(!c)}
                  />
                  <span>${e.all}</span>
                </label>`:l}
            ${this._devices.length?this._devices.map(o=>d`<label class="device">
                    <input
                      type="checkbox"
                      .checked=${this._sel.has(o.id)}
                      ?disabled=${!o.push}
                      @change=${p=>this._toggle(o.id,p.target.checked)}
                    />
                    <span>${o.name}</span>
                    <span class="badge ${o.platform}">${o.platform==="ios"?"iOS":"Android"}</span>
                    ${o.push?l:d`<span class="muted">${e.noPush}</span>`}
                  </label>`):d`<p class="muted">${e.noDevices}</p>`}
          </fieldset>
          <fieldset>
            <legend>${e.when}</legend>
            <div class="row">
              <label><input type="radio" name="mode" .checked=${this._mode==="in"} @change=${()=>this._mode="in"} /> ${e.in}</label>
              <input
                type="number"
                min="1"
                step="1"
                inputmode="numeric"
                .value=${String(this._amount)}
                ?disabled=${this._mode!=="in"}
                @input=${o=>this._amount=o.target.value}
              />
              <select ?disabled=${this._mode!=="in"} @change=${o=>this._unit=o.target.value}>
                ${["minutes","hours","days"].map(o=>d`<option value=${o} ?selected=${this._unit===o}>${e[o]}</option>`)}
              </select>
            </div>
            <div class="row">
              <label><input type="radio" name="mode" .checked=${this._mode==="at"} @change=${()=>this._mode="at"} /> ${e.at}</label>
              <input
                type="datetime-local"
                .value=${this._at}
                ?disabled=${this._mode!=="at"}
                @input=${o=>this._at=o.target.value}
              />
              <span class="muted">${this.hass.config.time_zone}</span>
            </div>
          </fieldset>
          <label class="field">${e.subject}<input maxlength="200" .value=${this._title} @input=${o=>this._title=o.target.value} /></label>
          <label class="field"
            >${e.message}<textarea rows="3" maxlength="2000" .value=${this._message} @input=${o=>this._message=o.target.value}></textarea
          ></label>
          <div class="actions">
            ${i?d`<p class="error" role="alert">${i}</p>`:l}
            <button class="primary" type="submit" ?disabled=${this._busy||!!i}>${e.schedule}</button>
          </div>
        </form>

        <section class="card">
          <h2>${e.scheduled}</h2>
          ${t.length?t.map(o=>this._item(o,!0)):d`<p class="muted">${e.none}</p>`}
        </section>
        <section class="card">
          <h2>${e.sent}</h2>
          <p class="muted">${e.clearHint}</p>
          ${s.length?s.map(o=>this._item(o,!1)):d`<p class="muted">${e.none}</p>`}
        </section>
      </main>
    `}_item(e,t){let s=w(this.hass),i=e.recipients.some(n=>n.state==="sent");return d`<article class="item">
      <div class="head">
        <div>
          <div class="muted">${be(this.hass,t?e.scheduled_at:e.sent_at)}</div>
          <strong>${e.title||e.message}</strong>
        </div>
        ${t?d`<button @click=${()=>this._call("notify_later/cancel",e.id)}>${s.cancel}</button>`:i?d`<button @click=${()=>this._call("notify_later/clear",e.id)}>${s.clear}</button>`:l}
      </div>
      ${e.title?d`<p class="body">${e.message}</p>`:l}
      <ul>
        ${e.recipients.map(n=>d`<li>
            <span class="recipient">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d=${Ve}></path></svg>
              ${n.name}
            </span>
            <span class="state ${n.state}" title=${n.error||""}>${this._stateLabel(n)}</span>
            ${n.error?d`<div class="muted">${n.error}</div>`:l}
          </li>`)}
      </ul>
    </article>`}_menu(){this.dispatchEvent(new Event("hass-toggle-menu",{bubbles:!0,composed:!0}))}};E(U,"properties",{hass:{attribute:!1},narrow:{type:Boolean},route:{attribute:!1},panel:{attribute:!1},_devices:{state:!0},_items:{state:!0},_sel:{state:!0},_mode:{state:!0},_amount:{state:!0},_unit:{state:!0},_at:{state:!0},_title:{state:!0},_message:{state:!0},_error:{state:!0},_busy:{state:!0}}),E(U,"styles",[ye,k`
      fieldset {
        border: 0;
        padding: 0;
        margin: 0 0 16px;
      }
      legend {
        font-weight: 500;
        margin-bottom: 8px;
      }
      .device,
      .row {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        min-height: 40px;
      }
      .device.all {
        border-bottom: 1px solid var(--divider-color);
        margin-bottom: 4px;
      }
      fieldset .row + .row {
        margin-top: 8px;
      }
      h2.compose {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      h2.compose svg {
        flex: none;
      }
      .actions {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .actions .error {
        flex: 1;
        margin: 0;
      }
      .actions button {
        margin-left: auto;
      }
      .badge {
        font-size: 12px;
        padding: 2px 8px;
        border-radius: 10px;
        background: var(--secondary-background-color);
        color: var(--secondary-text-color);
      }
      .field {
        display: flex;
        flex-direction: column;
        gap: 4px;
        margin-bottom: 12px;
      }
      input,
      select,
      textarea,
      button {
        font: inherit;
        font-size: 16px;
        color: var(--primary-text-color);
      }
      input:not([type="checkbox"]):not([type="radio"]),
      select,
      textarea {
        padding: 8px;
        border: 1px solid var(--divider-color);
        border-radius: 8px;
        background: var(--card-background-color);
        min-width: 0;
      }
      input[type="number"] {
        width: 90px;
      }
      input[type="checkbox"],
      input[type="radio"] {
        width: 20px;
        height: 20px;
        accent-color: var(--primary-color);
      }
      button {
        min-height: 40px;
        padding: 6px 14px;
        border-radius: 8px;
        border: 1px solid var(--divider-color);
        background: var(--card-background-color);
        cursor: pointer;
      }
      button.primary {
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
        border-color: var(--primary-color);
      }
      button:disabled {
        opacity: 0.5;
      }
      .error {
        color: var(--error-color);
      }
      .item {
        border-top: 1px solid var(--divider-color);
        padding: 12px 0;
        overflow-wrap: anywhere;
      }
      .head {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 8px;
        flex-wrap: wrap;
      }
      .head > div,
      .recipient {
        min-width: 0;
      }
      .recipient {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .recipient svg {
        flex: none;
        color: var(--secondary-text-color);
      }
      .body {
        white-space: pre-wrap;
        margin: 8px 0;
      }
      ul {
        list-style: none;
        padding: 0;
        margin: 8px 0 0;
      }
      li {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 4px 8px;
        padding: 4px 0;
      }
      li .muted {
        flex-basis: 100%;
      }
      .state {
        font-size: 14px;
        color: var(--secondary-text-color);
      }
      .state.opened,
      .state.cleared_remotely {
        color: var(--success-color);
      }
      .state.failed {
        color: var(--error-color);
      }
      .state.dismissed {
        color: var(--warning-color);
      }
    `]);var R=class extends g{updated(){if(!this.hass||!this.route||this._sentFor===this.route.path)return;this._sentFor=this.route.path;let[e,t]=this.route.path.split("/").filter(Boolean);this._data=void 0,this._failed=!1,this.hass.callWS({type:"notify_later/ack",notification_id:e||"",key:t||""}).then(s=>this._data=s).catch(()=>this._failed=!0)}render(){if(!this.hass)return l;let e=w(this.hass);return d`
      <header>
        ${this.narrow?d`<button class="menu" aria-label="menu" @click=${this._menu}>
              <svg viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d=${ve}></path></svg>
            </button>`:l}
        <h1>${e.ackTitle}</h1>
      </header>
      <main>
        <div class="card">
          ${this._failed?d`<p>${e.ackMissing}</p>`:this._data?d`${this._data.title?d`<h2>${this._data.title}</h2>`:l}
                  <p class="body">${this._data.message}</p>
                  <p class="muted">${e.ackFor} ${this._data.device} · ${be(this.hass,this._data.sent_at)}</p>`:d`<p class="muted">${e.loading}</p>`}
        </div>
      </main>
    `}_menu(){this.dispatchEvent(new Event("hass-toggle-menu",{bubbles:!0,composed:!0}))}};E(R,"properties",{hass:{attribute:!1},narrow:{type:Boolean},route:{attribute:!1},_data:{state:!0},_failed:{state:!0}}),E(R,"styles",[ye,k`
      .body {
        white-space: pre-wrap;
        font-size: 18px;
      }
    `]);for(let[r,e]of[["notify-later-panel",U],["notify-later-ack",R]])customElements.get(r)||customElements.define(r,e);
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
lit-html/lit-html.js:
lit-element/lit-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
