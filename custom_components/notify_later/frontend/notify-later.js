var xt=Object.defineProperty;var At=(r,t,e)=>t in r?xt(r,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):r[t]=e;var E=(r,t,e)=>At(r,typeof t!="symbol"?t+"":t,e);var z=globalThis,I=z.ShadowRoot&&(z.ShadyCSS===void 0||z.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,j=Symbol(),et=new WeakMap,C=class{constructor(t,e,s){if(this._$cssResult$=!0,s!==j)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(I&&t===void 0){let s=e!==void 0&&e.length===1;s&&(t=et.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&et.set(e,t))}return t}toString(){return this.cssText}},st=r=>new C(typeof r=="string"?r:r+"",void 0,j),k=(r,...t)=>{let e=r.length===1?r[0]:t.reduce((s,i,n)=>s+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+r[n+1],r[0]);return new C(e,r,j)},it=(r,t)=>{if(I)r.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let s=document.createElement("style"),i=z.litNonce;i!==void 0&&s.setAttribute("nonce",i),s.textContent=e.cssText,r.appendChild(s)}},B=I?r=>r:r=>r instanceof CSSStyleSheet?(t=>{let e="";for(let s of t.cssRules)e+=s.cssText;return st(e)})(r):r;var{is:St,defineProperty:wt,getOwnPropertyDescriptor:Et,getOwnPropertyNames:Ct,getOwnPropertySymbols:kt,getPrototypeOf:Pt}=Object,L=globalThis,rt=L.trustedTypes,Ht=rt?rt.emptyScript:"",Mt=L.reactiveElementPolyfillSupport,P=(r,t)=>r,W={toAttribute(r,t){switch(t){case Boolean:r=r?Ht:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,t){let e=r;switch(t){case Boolean:e=r!==null;break;case Number:e=r===null?null:Number(r);break;case Object:case Array:try{e=JSON.parse(r)}catch{e=null}}return e}},ot=(r,t)=>!St(r,t),nt={attribute:!0,type:String,converter:W,reflect:!1,useDefault:!1,hasChanged:ot};Symbol.metadata??=Symbol("metadata"),L.litPropertyMetadata??=new WeakMap;var _=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=nt){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let s=Symbol(),i=this.getPropertyDescriptor(t,s,e);i!==void 0&&wt(this.prototype,t,i)}}static getPropertyDescriptor(t,e,s){let{get:i,set:n}=Et(this.prototype,t)??{get(){return this[e]},set(a){this[e]=a}};return{get:i,set(a){let c=i?.call(this);n?.call(this,a),this.requestUpdate(t,c,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??nt}static _$Ei(){if(this.hasOwnProperty(P("elementProperties")))return;let t=Pt(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(P("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(P("properties"))){let e=this.properties,s=[...Ct(e),...kt(e)];for(let i of s)this.createProperty(i,e[i])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[s,i]of e)this.elementProperties.set(s,i)}this._$Eh=new Map;for(let[e,s]of this.elementProperties){let i=this._$Eu(e,s);i!==void 0&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let s=new Set(t.flat(1/0).reverse());for(let i of s)e.unshift(B(i))}else t!==void 0&&e.push(B(t));return e}static _$Eu(t,e){let s=e.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let s of e.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return it(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,s){this._$AK(t,s)}_$ET(t,e){let s=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,s);if(i!==void 0&&s.reflect===!0){let n=(s.converter?.toAttribute!==void 0?s.converter:W).toAttribute(e,s.type);this._$Em=t,n==null?this.removeAttribute(i):this.setAttribute(i,n),this._$Em=null}}_$AK(t,e){let s=this.constructor,i=s._$Eh.get(t);if(i!==void 0&&this._$Em!==i){let n=s.getPropertyOptions(i),a=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:W;this._$Em=i;let c=a.fromAttribute(e,n.type);this[i]=c??this._$Ej?.get(i)??c,this._$Em=null}}requestUpdate(t,e,s,i=!1,n){if(t!==void 0){let a=this.constructor;if(i===!1&&(n=this[t]),s??=a.getPropertyOptions(t),!((s.hasChanged??ot)(n,e)||s.useDefault&&s.reflect&&n===this._$Ej?.get(t)&&!this.hasAttribute(a._$Eu(t,s))))return;this.C(t,e,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:s,reflect:i,wrapped:n},a){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,a??e??this[t]),n!==!0||a!==void 0)||(this._$AL.has(t)||(this.hasUpdated||s||(e=void 0),this._$AL.set(t,e)),i===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,n]of this._$Ep)this[i]=n;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[i,n]of s){let{wrapped:a}=n,c=this[i];a!==!0||this._$AL.has(i)||c===void 0||this.C(i,void 0,n,c)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(e)):this._$EM()}catch(s){throw t=!1,this._$EM(),s}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};_.elementStyles=[],_.shadowRootOptions={mode:"open"},_[P("elementProperties")]=new Map,_[P("finalized")]=new Map,Mt?.({ReactiveElement:_}),(L.reactiveElementVersions??=[]).push("2.1.2");var Q=globalThis,at=r=>r,V=Q.trustedTypes,lt=V?V.createPolicy("lit-html",{createHTML:r=>r}):void 0,mt="$lit$",g=`lit$${Math.random().toFixed(9).slice(2)}$`,_t="?"+g,Tt=`<${_t}>`,y=document,M=()=>y.createComment(""),T=r=>r===null||typeof r!="object"&&typeof r!="function",X=Array.isArray,Nt=r=>X(r)||typeof r?.[Symbol.iterator]=="function",q=`[ 	
\f\r]`,H=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,ht=/-->/g,ct=/>/g,v=RegExp(`>|${q}(?:([^\\s"'>=/]+)(${q}*=${q}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),dt=/'/g,pt=/"/g,$t=/^(?:script|style|textarea|title)$/i,Y=r=>(t,...e)=>({_$litType$:r,strings:t,values:e}),d=Y(1),qt=Y(2),Ft=Y(3),x=Symbol.for("lit-noChange"),l=Symbol.for("lit-nothing"),ut=new WeakMap,b=y.createTreeWalker(y,129);function ft(r,t){if(!X(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return lt!==void 0?lt.createHTML(t):t}var Ut=(r,t)=>{let e=r.length-1,s=[],i,n=t===2?"<svg>":t===3?"<math>":"",a=H;for(let c=0;c<e;c++){let o=r[c],p,u,h=-1,m=0;for(;m<o.length&&(a.lastIndex=m,u=a.exec(o),u!==null);)m=a.lastIndex,a===H?u[1]==="!--"?a=ht:u[1]!==void 0?a=ct:u[2]!==void 0?($t.test(u[2])&&(i=RegExp("</"+u[2],"g")),a=v):u[3]!==void 0&&(a=v):a===v?u[0]===">"?(a=i??H,h=-1):u[1]===void 0?h=-2:(h=a.lastIndex-u[2].length,p=u[1],a=u[3]===void 0?v:u[3]==='"'?pt:dt):a===pt||a===dt?a=v:a===ht||a===ct?a=H:(a=v,i=void 0);let f=a===v&&r[c+1].startsWith("/>")?" ":"";n+=a===H?o+Tt:h>=0?(s.push(p),o.slice(0,h)+mt+o.slice(h)+g+f):o+g+(h===-2?c:f)}return[ft(r,n+(r[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),s]},N=class r{constructor({strings:t,_$litType$:e},s){let i;this.parts=[];let n=0,a=0,c=t.length-1,o=this.parts,[p,u]=Ut(t,e);if(this.el=r.createElement(p,s),b.currentNode=this.el.content,e===2||e===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(i=b.nextNode())!==null&&o.length<c;){if(i.nodeType===1){if(i.hasAttributes())for(let h of i.getAttributeNames())if(h.endsWith(mt)){let m=u[a++],f=i.getAttribute(h).split(g),D=/([.?@])?(.*)/.exec(m);o.push({type:1,index:n,name:D[2],strings:f,ctor:D[1]==="."?K:D[1]==="?"?Z:D[1]==="@"?G:S}),i.removeAttribute(h)}else h.startsWith(g)&&(o.push({type:6,index:n}),i.removeAttribute(h));if($t.test(i.tagName)){let h=i.textContent.split(g),m=h.length-1;if(m>0){i.textContent=V?V.emptyScript:"";for(let f=0;f<m;f++)i.append(h[f],M()),b.nextNode(),o.push({type:2,index:++n});i.append(h[m],M())}}}else if(i.nodeType===8)if(i.data===_t)o.push({type:2,index:n});else{let h=-1;for(;(h=i.data.indexOf(g,h+1))!==-1;)o.push({type:7,index:n}),h+=g.length-1}n++}}static createElement(t,e){let s=y.createElement("template");return s.innerHTML=t,s}};function A(r,t,e=r,s){if(t===x)return t;let i=s!==void 0?e._$Co?.[s]:e._$Cl,n=T(t)?void 0:t._$litDirective$;return i?.constructor!==n&&(i?._$AO?.(!1),n===void 0?i=void 0:(i=new n(r),i._$AT(r,e,s)),s!==void 0?(e._$Co??=[])[s]=i:e._$Cl=i),i!==void 0&&(t=A(r,i._$AS(r,t.values),i,s)),t}var F=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:s}=this._$AD,i=(t?.creationScope??y).importNode(e,!0);b.currentNode=i;let n=b.nextNode(),a=0,c=0,o=s[0];for(;o!==void 0;){if(a===o.index){let p;o.type===2?p=new U(n,n.nextSibling,this,t):o.type===1?p=new o.ctor(n,o.name,o.strings,this,t):o.type===6&&(p=new J(n,this,t)),this._$AV.push(p),o=s[++c]}a!==o?.index&&(n=b.nextNode(),a++)}return b.currentNode=y,i}p(t){let e=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,e),e+=s.strings.length-2):s._$AI(t[e])),e++}},U=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,s,i){this.type=2,this._$AH=l,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=A(this,t,e),T(t)?t===l||t==null||t===""?(this._$AH!==l&&this._$AR(),this._$AH=l):t!==this._$AH&&t!==x&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Nt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==l&&T(this._$AH)?this._$AA.nextSibling.data=t:this.T(y.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:s}=t,i=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=N.createElement(ft(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(e);else{let n=new F(i,this),a=n.u(this.options);n.p(e),this.T(a),this._$AH=n}}_$AC(t){let e=ut.get(t.strings);return e===void 0&&ut.set(t.strings,e=new N(t)),e}k(t){X(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,s,i=0;for(let n of t)i===e.length?e.push(s=new r(this.O(M()),this.O(M()),this,this.options)):s=e[i],s._$AI(n),i++;i<e.length&&(this._$AR(s&&s._$AB.nextSibling,i),e.length=i)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let s=at(t).nextSibling;at(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},S=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,s,i,n){this.type=1,this._$AH=l,this._$AN=void 0,this.element=t,this.name=e,this._$AM=i,this.options=n,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=l}_$AI(t,e=this,s,i){let n=this.strings,a=!1;if(n===void 0)t=A(this,t,e,0),a=!T(t)||t!==this._$AH&&t!==x,a&&(this._$AH=t);else{let c=t,o,p;for(t=n[0],o=0;o<n.length-1;o++)p=A(this,c[s+o],e,o),p===x&&(p=this._$AH[o]),a||=!T(p)||p!==this._$AH[o],p===l?t=l:t!==l&&(t+=(p??"")+n[o+1]),this._$AH[o]=p}a&&!i&&this.j(t)}j(t){t===l?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},K=class extends S{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===l?void 0:t}},Z=class extends S{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==l)}},G=class extends S{constructor(t,e,s,i,n){super(t,e,s,i,n),this.type=5}_$AI(t,e=this){if((t=A(this,t,e,0)??l)===x)return;let s=this._$AH,i=t===l&&s!==l||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,n=t!==l&&(s===l||i);i&&this.element.removeEventListener(this.name,this,s),n&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},J=class{constructor(t,e,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){A(this,t)}};var Ot=Q.litHtmlPolyfillSupport;Ot?.(N,U),(Q.litHtmlVersions??=[]).push("3.3.3");var gt=(r,t,e)=>{let s=e?.renderBefore??t,i=s._$litPart$;if(i===void 0){let n=e?.renderBefore??null;s._$litPart$=i=new U(t.insertBefore(M(),n),n,void 0,e??{})}return i._$AI(r),i};var tt=globalThis,$=class extends _{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=gt(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return x}};$._$litElement$=!0,$.finalized=!0,tt.litElementHydrateSupport?.({LitElement:$});var Rt=tt.litElementPolyfillSupport;Rt?.({LitElement:$});(tt.litElementVersions??=[]).push("4.2.2");var Dt={en:{title:"Notify Later",compose:"New notification",recipients:"Recipients",all:"All",noDevices:"No Companion app device found.",noPush:"cannot receive push",when:"When",in:"In",at:"At",minutes:"minutes",hours:"hours",days:"days",subject:"Title",message:"Message",schedule:"Schedule",scheduled:"Scheduled",sent:"Sent",none:"Nothing here.",cancel:"Cancel",clear:"Remove from devices",clearHint:"On iOS removal may fail if the Companion app has not been used recently. Critical alerts sound even in silent mode.",pickDevice:"Select at least one device.",needMessage:"Write a message.",needTime:"Set when to send it.",inPast:"The time must be in the future.",confirmCancel:"Cancel this notification?",states:{scheduled:"scheduled",sent:"sent",sent_ios:"delivered, status unknown",opened:"opened",dismissed:"dismissed",cleared_remotely:"removed remotely",failed:"failed"},ackTitle:"Notification",ackFor:"Sent to",ackMissing:"This notification no longer exists.",loading:"Loading\u2026"},it:{title:"Notify Later",compose:"Nuova notifica",recipients:"Destinatari",all:"Tutti",noDevices:"Nessun dispositivo Companion app trovato.",noPush:"non pu\xF2 ricevere push",when:"Quando",in:"Tra",at:"Il",minutes:"minuti",hours:"ore",days:"giorni",subject:"Oggetto",message:"Messaggio",schedule:"Programma",scheduled:"Programmate",sent:"Inviate",none:"Nessuna notifica.",cancel:"Annulla",clear:"Rimuovi dai dispositivi",clearHint:"Su iOS la rimozione pu\xF2 fallire se la Companion app non \xE8 stata usata di recente. Gli avvisi critici suonano anche in silenzioso.",pickDevice:"Seleziona almeno un dispositivo.",needMessage:"Scrivi un messaggio.",needTime:"Indica quando inviarla.",inPast:"L'orario deve essere nel futuro.",confirmCancel:"Annullare questa notifica?",states:{scheduled:"programmata",sent:"inviata",sent_ios:"consegnata, stato sconosciuto",opened:"aperta",dismissed:"scartata",cleared_remotely:"rimossa da remoto",failed:"errore"},ackTitle:"Notifica",ackFor:"Inviata a",ackMissing:"Questa notifica non esiste pi\xF9.",loading:"Caricamento\u2026"}},zt={minutes:60,hours:3600,days:86400},vt="M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z",It="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",w=r=>Dt[(r?.language||"en").startsWith("it")?"it":"en"];function bt(r,t){if(!t)return"";try{return new Intl.DateTimeFormat(r.locale?.language||r.language,{dateStyle:"medium",timeStyle:"short",timeZone:r.config.time_zone}).format(new Date(t))}catch{return new Date(t).toLocaleString()}}var yt=k`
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
`,O=class extends ${constructor(){super(),this._devices=[],this._items=[],this._sel=new Set,this._mode="in",this._amount=30,this._unit="minutes",this._at="",this._title="",this._message="",this._error="",this._busy=!1}updated(t){t.has("hass")&&this.hass&&!this._unsub&&this._subscribe()}connectedCallback(){super.connectedCallback(),this.hass&&!this._unsub&&this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsub?.then(t=>t()).catch(()=>{}),this._unsub=void 0}_subscribe(){this._unsub=this.hass.connection.subscribeMessage(t=>{this._devices=t.devices,this._items=t.notifications;let e=new Set(t.devices.filter(s=>s.push).map(s=>s.id));this._sel=new Set([...this._sel].filter(s=>e.has(s)))},{type:"notify_later/subscribe"}),this._unsub.catch(t=>this._error=t.message)}_toggle(t,e){let s=new Set(this._sel);e?s.add(t):s.delete(t),this._sel=s}_toggleAll(t){this._sel=new Set(t?this._devices.filter(e=>e.push).map(e=>e.id):[])}async _schedule(t){t.preventDefault();let e=w(this.hass);if(!this._sel.size)return this._error=e.pickDevice;if(!this._message.trim())return this._error=e.needMessage;let s={type:"notify_later/schedule",device_ids:[...this._sel],title:this._title,message:this._message};if(this._mode==="in"){let i=Number(this._amount);if(!Number.isInteger(i)||i<1)return this._error=e.needTime;s.delay=i*zt[this._unit]}else{if(!this._at)return this._error=e.needTime;s.at=this._at}this._busy=!0,this._error="";try{await this.hass.callWS(s),this._title="",this._message=""}catch(i){this._error=i.code==="in_the_past"?e.inPast:i.message}finally{this._busy=!1}}_clearError(){this._error=""}async _call(t,e){if(!(t==="notify_later/cancel"&&!confirm(w(this.hass).confirmCancel)))try{await this.hass.callWS({type:t,notification_id:e})}catch(s){this._error=s.message}}_stateLabel(t){let e=w(this.hass).states;return t.state==="sent"&&t.platform==="ios"?e.sent_ios:e[t.state]||t.state}render(){if(!this.hass)return l;let t=w(this.hass),e=this._items.filter(o=>o.status==="scheduled"),s=this._items.filter(o=>o.status==="sent"),i=this._error||(this._sel.size?"":t.pickDevice),n=this._devices.filter(o=>o.push),a=n.filter(o=>this._sel.has(o.id)).length,c=a===n.length;return d`
      <header>
        ${this.narrow?d`<button class="menu" aria-label="menu" @click=${this._menu}>
              <svg viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d=${vt}></path></svg>
            </button>`:l}
        <h1>${t.title}</h1>
      </header>
      <main>
        <form class="card" @submit=${this._schedule} @input=${this._clearError}>
          <h2 class="compose">
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d=${It}></path></svg>
            ${t.compose}
          </h2>
          <fieldset>
            <legend>${t.recipients}</legend>
            ${n.length>1?d`<label class="device all">
                  <input
                    type="checkbox"
                    .checked=${c}
                    .indeterminate=${a>0&&!c}
                    @change=${()=>this._toggleAll(!c)}
                  />
                  <span>${t.all}</span>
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
                    ${o.push?l:d`<span class="muted">${t.noPush}</span>`}
                  </label>`):d`<p class="muted">${t.noDevices}</p>`}
          </fieldset>
          <fieldset>
            <legend>${t.when}</legend>
            <div class="row">
              <label><input type="radio" name="mode" .checked=${this._mode==="in"} @change=${()=>this._mode="in"} /> ${t.in}</label>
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
                ${["minutes","hours","days"].map(o=>d`<option value=${o} ?selected=${this._unit===o}>${t[o]}</option>`)}
              </select>
            </div>
            <div class="row">
              <label><input type="radio" name="mode" .checked=${this._mode==="at"} @change=${()=>this._mode="at"} /> ${t.at}</label>
              <input
                type="datetime-local"
                .value=${this._at}
                ?disabled=${this._mode!=="at"}
                @input=${o=>this._at=o.target.value}
              />
              <span class="muted">${this.hass.config.time_zone}</span>
            </div>
          </fieldset>
          <label class="field">${t.subject}<input maxlength="200" .value=${this._title} @input=${o=>this._title=o.target.value} /></label>
          <label class="field"
            >${t.message}<textarea rows="3" maxlength="2000" .value=${this._message} @input=${o=>this._message=o.target.value}></textarea
          ></label>
          <div class="actions">
            ${i?d`<p class="error" role="alert">${i}</p>`:l}
            <button class="primary" type="submit" ?disabled=${this._busy||!!i}>${t.schedule}</button>
          </div>
        </form>

        <section class="card">
          <h2>${t.scheduled}</h2>
          ${e.length?e.map(o=>this._item(o,!0)):d`<p class="muted">${t.none}</p>`}
        </section>
        <section class="card">
          <h2>${t.sent}</h2>
          <p class="muted">${t.clearHint}</p>
          ${s.length?s.map(o=>this._item(o,!1)):d`<p class="muted">${t.none}</p>`}
        </section>
      </main>
    `}_item(t,e){let s=w(this.hass),i=t.recipients.some(n=>n.state==="sent");return d`<article class="item">
      <div class="head">
        <div>
          <strong>${t.title||t.message}</strong>
          <div class="muted">${bt(this.hass,e?t.scheduled_at:t.sent_at)}</div>
        </div>
        ${e?d`<button @click=${()=>this._call("notify_later/cancel",t.id)}>${s.cancel}</button>`:i?d`<button @click=${()=>this._call("notify_later/clear",t.id)}>${s.clear}</button>`:l}
      </div>
      ${t.title?d`<p class="body">${t.message}</p>`:l}
      <ul>
        ${t.recipients.map(n=>d`<li>
            <span>${n.name}</span>
            <span class="state ${n.state}" title=${n.error||""}>${this._stateLabel(n)}</span>
            ${n.error?d`<div class="muted">${n.error}</div>`:l}
          </li>`)}
      </ul>
    </article>`}_menu(){this.dispatchEvent(new Event("hass-toggle-menu",{bubbles:!0,composed:!0}))}};E(O,"properties",{hass:{attribute:!1},narrow:{type:Boolean},route:{attribute:!1},panel:{attribute:!1},_devices:{state:!0},_items:{state:!0},_sel:{state:!0},_mode:{state:!0},_amount:{state:!0},_unit:{state:!0},_at:{state:!0},_title:{state:!0},_message:{state:!0},_error:{state:!0},_busy:{state:!0}}),E(O,"styles",[yt,k`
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
      }
      .head {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 8px;
        flex-wrap: wrap;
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
    `]);var R=class extends ${updated(){if(!this.hass||!this.route||this._sentFor===this.route.path)return;this._sentFor=this.route.path;let[t,e]=this.route.path.split("/").filter(Boolean);this._data=void 0,this._failed=!1,this.hass.callWS({type:"notify_later/ack",notification_id:t||"",key:e||""}).then(s=>this._data=s).catch(()=>this._failed=!0)}render(){if(!this.hass)return l;let t=w(this.hass);return d`
      <header>
        ${this.narrow?d`<button class="menu" aria-label="menu" @click=${this._menu}>
              <svg viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d=${vt}></path></svg>
            </button>`:l}
        <h1>${t.ackTitle}</h1>
      </header>
      <main>
        <div class="card">
          ${this._failed?d`<p>${t.ackMissing}</p>`:this._data?d`${this._data.title?d`<h2>${this._data.title}</h2>`:l}
                  <p class="body">${this._data.message}</p>
                  <p class="muted">${t.ackFor} ${this._data.device} · ${bt(this.hass,this._data.sent_at)}</p>`:d`<p class="muted">${t.loading}</p>`}
        </div>
      </main>
    `}_menu(){this.dispatchEvent(new Event("hass-toggle-menu",{bubbles:!0,composed:!0}))}};E(R,"properties",{hass:{attribute:!1},narrow:{type:Boolean},route:{attribute:!1},_data:{state:!0},_failed:{state:!0}}),E(R,"styles",[yt,k`
      .body {
        white-space: pre-wrap;
        font-size: 18px;
      }
    `]);for(let[r,t]of[["notify-later-panel",O],["notify-later-ack",R]])customElements.get(r)||customElements.define(r,t);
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
