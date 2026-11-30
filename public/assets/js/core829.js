/* ==========================================================================
   CORE829 Cybersecurity — interazioni e motion design
   Nessuna dipendenza esterna. Rispetta prefers-reduced-motion.
   ========================================================================== */

const root = document.documentElement;
root.classList.add("js");

const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const T0 = performance.now();

/* Lingua della pagina (it, en, ro, de) e scelta del testo: L({ it: "…", en: "…" }) → testo nella lingua, altrimenti italiano. */
const LANG = (root.lang || "it").slice(0, 2);
const L = (dict) => dict[LANG] ?? dict.it;

/* Simbolo CORE829 (viewBox 0 0 1022 692) */
const MARK_PATHS = [
  "M464.805 29.531A331 346 0 1 0 629.059 195.526A14 14 0 0 0 609.015 189.485A166 180 0 0 0 525 346A194 208 0 1 1 377.278 144.005A14 14 0 0 0 392.621 138.032A359 374 0 0 1 467.853 53.027A14 14 0 0 0 464.805 29.531Z",
  "M557.195 662.469A331 346 0 1 0 392.941 496.474A14 14 0 0 0 412.985 502.515A166 180 0 0 0 497 346A194 208 0 1 1 644.722 547.995A14 14 0 0 0 629.379 553.968A359 374 0 0 1 554.147 638.973A14 14 0 0 0 557.195 662.469Z",
];
const MARK_W = 1022;
const MARK_H = 692;

/*! Lenis 1.3.29 — scorrimento fluido. (c) darkroom.engineering — Licenza MIT: https://github.com/darkroomengineering/lenis/blob/main/LICENSE
    Incorporato nel sito (nessuna risorsa esterna, CSP invariata). Espone globalThis.Lenis.
    Modifica locale: tolta la riga "globalThis.Lenis.prototype=m.prototype", superflua e vietata in modalità strict
    (il pacchetto del sito è un modulo ES), dove bloccava tutto lo script. */
;(function(){var e=`1.3.29`;function t(e,t,n){return Math.max(e,Math.min(t,n))}function n(e,t,n){return(1-n)*e+n*t}function r(e,t,r,i){return n(e,t,1-Math.exp(-r*i))}function i(e,t){return(e%t+t)%t}var a=class{isRunning=!1;value=0;from=0;to=0;currentTime=0;lerp;duration;easing;onUpdate;advance(e){if(!this.isRunning)return;let n=!1;if(this.duration&&this.easing){this.currentTime+=e;let r=t(0,this.currentTime/this.duration,1);n=r>=1;let i=n?1:this.easing(r);this.value=this.from+(this.to-this.from)*i}else this.lerp?(this.value=r(this.value,this.to,this.lerp*60,e),Math.abs(this.to-this.value)<.5&&(this.value=this.to,n=!0)):(this.value=this.to,n=!0);n&&this.stop(),this.onUpdate?.(this.value,n)}stop(){this.isRunning=!1}fromTo(e,t,{lerp:n,duration:r,easing:i,onStart:a,onUpdate:o}){this.from=this.value=e,this.to=t,this.lerp=n,this.duration=r,this.easing=i,this.currentTime=0,this.isRunning=!0,a?.(),this.onUpdate=o}};function o(e,t){let n;return function(...r){clearTimeout(n),n=setTimeout(()=>{n=void 0,e.apply(this,r)},t)}}var s=class{wrapper;content;width=0;height=0;scrollHeight=0;scrollWidth=0;debouncedResize;wrapperResizeObserver;contentResizeObserver;constructor(e,t,{autoResize:n=!0,debounce:r=250}={}){this.wrapper=e,this.content=t,n&&(this.debouncedResize=o(this.resize,r),this.wrapper instanceof Window?window.addEventListener(`resize`,this.debouncedResize):(this.wrapperResizeObserver=new ResizeObserver(this.debouncedResize),this.wrapperResizeObserver.observe(this.wrapper)),this.contentResizeObserver=new ResizeObserver(this.debouncedResize),this.contentResizeObserver.observe(this.content)),this.resize()}destroy(){this.wrapperResizeObserver?.disconnect(),this.contentResizeObserver?.disconnect(),this.wrapper===window&&this.debouncedResize&&window.removeEventListener(`resize`,this.debouncedResize)}resize=()=>{this.onWrapperResize(),this.onContentResize()};onWrapperResize=()=>{this.wrapper instanceof Window?(this.width=window.innerWidth,this.height=window.innerHeight):(this.width=this.wrapper.clientWidth,this.height=this.wrapper.clientHeight)};onContentResize=()=>{this.wrapper instanceof Window?(this.scrollHeight=this.content.scrollHeight,this.scrollWidth=this.content.scrollWidth):(this.scrollHeight=this.wrapper.scrollHeight,this.scrollWidth=this.wrapper.scrollWidth)};get limit(){return{x:this.scrollWidth-this.width,y:this.scrollHeight-this.height}}},c=class{events={};emit(e,...t){let n=this.events[e]||[];for(let e=0,r=n.length;e<r;e++)n[e]?.(...t)}on(e,t){return this.events[e]?this.events[e].push(t):this.events[e]=[t],()=>{this.events[e]=this.events[e]?.filter(e=>t!==e)}}off(e,t){this.events[e]=this.events[e]?.filter(e=>t!==e)}destroy(){this.events={}}};let l={passive:!1};function u(e,t){return e===1?16.666666666666668:e===2?t:1}var d=class{element;options;touchStart={x:0,y:0};lastDelta={x:0,y:0};window={width:0,height:0};emitter=new c;constructor(e,t={wheelMultiplier:1,touchMultiplier:1}){this.element=e,this.options=t,window.addEventListener(`resize`,this.onWindowResize),this.onWindowResize(),this.element.addEventListener(`wheel`,this.onWheel,l),this.element.addEventListener(`touchstart`,this.onTouchStart,l),this.element.addEventListener(`touchmove`,this.onTouchMove,l),this.element.addEventListener(`touchend`,this.onTouchEnd,l)}on(e,t){return this.emitter.on(e,t)}destroy(){this.emitter.destroy(),window.removeEventListener(`resize`,this.onWindowResize),this.element.removeEventListener(`wheel`,this.onWheel,l),this.element.removeEventListener(`touchstart`,this.onTouchStart,l),this.element.removeEventListener(`touchmove`,this.onTouchMove,l),this.element.removeEventListener(`touchend`,this.onTouchEnd,l)}onTouchStart=e=>{let{clientX:t,clientY:n}=e.targetTouches?e.targetTouches[0]:e;this.touchStart.x=t,this.touchStart.y=n,this.lastDelta={x:0,y:0},this.emitter.emit(`scroll`,{deltaX:0,deltaY:0,event:e})};onTouchMove=e=>{let{clientX:t,clientY:n}=e.targetTouches?e.targetTouches[0]:e,r=-(t-this.touchStart.x)*this.options.touchMultiplier,i=-(n-this.touchStart.y)*this.options.touchMultiplier;this.touchStart.x=t,this.touchStart.y=n,this.lastDelta={x:r,y:i},this.emitter.emit(`scroll`,{deltaX:r,deltaY:i,event:e})};onTouchEnd=e=>{this.emitter.emit(`scroll`,{deltaX:this.lastDelta.x,deltaY:this.lastDelta.y,event:e})};onWheel=e=>{let{deltaX:t,deltaY:n,deltaMode:r}=e,i=u(r,this.window.width),a=u(r,this.window.height);t*=i,n*=a,t*=this.options.wheelMultiplier,n*=this.options.wheelMultiplier,this.emitter.emit(`scroll`,{deltaX:t,deltaY:n,event:e})};onWindowResize=()=>{this.window={width:window.innerWidth,height:window.innerHeight}}};let f=e=>Math.min(1,1.001-2**(-10*e)),p=/* @__PURE__ */ new WeakMap;var m=class n{_isScrolling=!1;_isStopped=!1;_isLocked=!1;_preventNextNativeScrollEvent=!1;_resetVelocityTimeout=null;_rafId=null;_isDraggingSelection=!1;nestedInstances=/* @__PURE__ */ new Set;_nestedSweepFrame=0;_isAdopted=!1;reducedMotionMediaQuery=window.matchMedia(`(prefers-reduced-motion: reduce)`);isTouching;isIos;time=0;userData={};lastVelocity=0;velocity=0;direction=0;options;targetScroll;animatedScroll;animate=new a;emitter=new c;dimensions;virtualScroll;static get(e){return p.get(e)}constructor({wrapper:t=window,content:n=document.documentElement,eventsTarget:r=t,smoothWheel:i=!0,syncTouch:a=!1,syncTouchLerp:o=.075,touchInertiaExponent:c=1.7,duration:l,easing:u,lerp:m=.1,infinite:h=!1,orientation:g=`vertical`,gestureOrientation:_=g===`horizontal`?`both`:`vertical`,touchMultiplier:v=1,wheelMultiplier:y=1,autoResize:b=!0,prevent:x,virtualScroll:S,overscroll:C=!0,autoRaf:w=!1,anchors:T=!1,autoToggle:E=!1,allowNestedScroll:D=!1,__experimental__naiveDimensions:O=!1,naiveDimensions:k=O,stopInertiaOnNavigate:A=!1,respectReducedMotion:j=!0}={}){window.lenisVersion=e,window.lenis||(window.lenis={}),window.lenis.version=e,g===`horizontal`&&(window.lenis.horizontal=!0),a===!0&&(window.lenis.touch=!0),this.isIos=/(iPad|iPhone|iPod)/g.test(navigator.userAgent),t&&t!==document.documentElement||(t=window),typeof l==`number`&&typeof u!=`function`?u=f:typeof u==`function`&&typeof l!=`number`&&(l=1),this.options={wrapper:t,content:n,eventsTarget:r,smoothWheel:i,syncTouch:a,syncTouchLerp:o,touchInertiaExponent:c,duration:l,easing:u,lerp:m,infinite:h,gestureOrientation:_,orientation:g,touchMultiplier:v,wheelMultiplier:y,autoResize:b,prevent:x,virtualScroll:S,overscroll:C,autoRaf:w,anchors:T,autoToggle:E,allowNestedScroll:D,naiveDimensions:k,stopInertiaOnNavigate:A,respectReducedMotion:j},this.dimensions=new s(t,n,{autoResize:b}),this.updateClassName(),this.targetScroll=this.animatedScroll=this.actualScroll,this.options.wrapper.addEventListener(`scroll`,this.onNativeScroll),this.options.wrapper.addEventListener(`scrollend`,this.onScrollEnd,{capture:!0}),(this.options.anchors||this.options.stopInertiaOnNavigate)&&this.options.wrapper.addEventListener(`click`,this.onClick),this.options.wrapper.addEventListener(`pointerdown`,this.onPointerDown),this.virtualScroll=new d(r,{touchMultiplier:v,wheelMultiplier:y}),this.virtualScroll.on(`scroll`,this.onVirtualScroll),this.options.autoToggle&&(this.checkOverflow(),this.rootElement.addEventListener(`transitionend`,this.onTransitionEnd)),p.set(this.rootElement,this),this.options.autoRaf&&(this._rafId=requestAnimationFrame(this.raf))}destroy(){for(let e of this.nestedInstances)e.destroy();this.nestedInstances.clear(),p.get(this.rootElement)===this&&p.delete(this.rootElement),this.emitter.destroy(),this._resetVelocityTimeout!==null&&(clearTimeout(this._resetVelocityTimeout),this._resetVelocityTimeout=null),this.options.wrapper.removeEventListener(`scroll`,this.onNativeScroll),this.options.wrapper.removeEventListener(`scrollend`,this.onScrollEnd,{capture:!0}),this.options.wrapper.removeEventListener(`pointerdown`,this.onPointerDown),(this.options.anchors||this.options.stopInertiaOnNavigate)&&this.options.wrapper.removeEventListener(`click`,this.onClick),this.options.autoToggle&&this.rootElement.removeEventListener(`transitionend`,this.onTransitionEnd),this.virtualScroll.destroy(),this.dimensions.destroy(),this.cleanUpClassName(),this._rafId&&cancelAnimationFrame(this._rafId)}on(e,t){return this.emitter.on(e,t)}off(e,t){return this.emitter.off(e,t)}onScrollEnd=e=>{e instanceof CustomEvent||(this.isScrolling===`smooth`||this.isScrolling===!1)&&e.stopPropagation()};dispatchScrollendEvent=()=>{this.options.wrapper.dispatchEvent(new CustomEvent(`scrollend`,{bubbles:this.options.wrapper===window,detail:{lenisScrollEnd:!0}}))};get overflow(){let e=this.isHorizontal?`overflow-x`:`overflow-y`;return getComputedStyle(this.rootElement)[e]}checkOverflow(){[`hidden`,`clip`].includes(this.overflow)?this.internalStop():this.internalStart()}onTransitionEnd=e=>{e.propertyName?.includes(`overflow`)&&e.target===this.rootElement&&this.checkOverflow()};setScroll(e){this.isHorizontal?this.options.wrapper.scrollTo({left:e,behavior:`instant`}):this.options.wrapper.scrollTo({top:e,behavior:`instant`})}onClick=e=>{let t=e.composedPath().filter(e=>e instanceof HTMLAnchorElement&&e.href).map(e=>new URL(e.href)),n=new URL(window.location.href);if(this.options.anchors){let e=t.find(e=>n.host===e.host&&n.pathname===e.pathname&&e.hash);if(e){let t=typeof this.options.anchors==`object`&&this.options.anchors?this.options.anchors:void 0,n=decodeURIComponent(e.hash);this.scrollTo(n,t);return}}this.options.stopInertiaOnNavigate&&t.some(e=>n.host===e.host&&n.pathname!==e.pathname)&&this.reset()};onPointerDown=e=>{e.button===1&&this.reset()};isTouchOnSelectionHandle(e){let t=window.getSelection();if(!t||t.isCollapsed||t.rangeCount===0)return!1;let n=e.targetTouches[0]??e.changedTouches[0];if(!n)return!1;let r=t.getRangeAt(0).getClientRects();if(r.length===0)return!1;let i=r[0],a=r[r.length-1],o=Math.hypot(n.clientX-i.left,n.clientY-i.top)<=40,s=Math.hypot(n.clientX-a.right,n.clientY-a.bottom)<=40;return o||s}onVirtualScroll=e=>{if(typeof this.options.virtualScroll==`function`&&this.options.virtualScroll(e)===!1)return;let{deltaX:t,deltaY:n,event:r}=e;if(this.emitter.emit(`virtual-scroll`,{deltaX:t,deltaY:n,event:r}),r.ctrlKey||r.lenisStopPropagation)return;let i=r.type.includes(`touch`),a=r.type.includes(`wheel`);if(i&&this.isIos&&(r.type===`touchstart`&&(this._isDraggingSelection=this.isTouchOnSelectionHandle(r)),this._isDraggingSelection)){r.type===`touchend`&&(this._isDraggingSelection=!1);return}this.isTouching=r.type===`touchstart`||r.type===`touchmove`;let o=t===0&&n===0;if(this.options.syncTouch&&i&&r.type===`touchstart`&&o&&!this.isStopped&&!this.isLocked){this.reset();return}let s=this.options.gestureOrientation===`vertical`&&n===0||this.options.gestureOrientation===`horizontal`&&t===0,c=this.options.allowNestedScroll===`smooth`;if(o||s&&!c)return;let l=Math.abs(t)>=Math.abs(n)?`horizontal`:`vertical`;if(this._isAdopted&&l!==(this.isHorizontal?`horizontal`:`vertical`))return;let u=r.composedPath();u=u.slice(0,u.indexOf(this.rootElement));let d=this.options.prevent,f=e=>typeof d==`function`&&d?.(e)||e.hasAttribute?.(`data-lenis-prevent`)||l===`vertical`&&e.hasAttribute?.(`data-lenis-prevent-vertical`)||l===`horizontal`&&e.hasAttribute?.(`data-lenis-prevent-horizontal`)||i&&e.hasAttribute?.(`data-lenis-prevent-touch`)||a&&e.hasAttribute?.(`data-lenis-prevent-wheel`),p=u.find(e=>e instanceof HTMLElement&&(f(e)||this.options.allowNestedScroll&&this.hasNestedScroll(e,{deltaX:t,deltaY:n})));if(p){c&&(a&&this.options.smoothWheel||i&&this.options.syncTouch)&&!u.slice(u.indexOf(p)).some(e=>e instanceof HTMLElement&&f(e))&&this.isNestedAdoptable(p)&&this.adoptNestedScroller(p,e);return}if(s)return;if(this.isStopped||this.isLocked){r.cancelable&&r.preventDefault();return}if(!(this.options.syncTouch&&i||this.options.smoothWheel&&a)){this.isScrolling=`native`,this.animate.stop(),this.settleNativeScrollLater(),r.lenisStopPropagation=!0;return}let m=n;this.options.gestureOrientation===`both`?m=Math.abs(n)>Math.abs(t)?n:t:this.options.gestureOrientation===`horizontal`&&(m=t),(!this.options.overscroll||this.options.infinite||this.options.wrapper!==window&&this.limit>0&&(this.animatedScroll>0&&this.animatedScroll<this.limit||this.animatedScroll===0&&(this._isAdopted?m:n)>0||this.animatedScroll===this.limit&&(this._isAdopted?m:n)<0))&&(r.lenisStopPropagation=!0),r.cancelable&&r.preventDefault();let h=i&&this.options.syncTouch,g=i&&r.type===`touchend`;g&&(m=Math.sign(m)*Math.abs(this.velocity)**this.options.touchInertiaExponent),this.scrollTo(this.targetScroll+m,{programmatic:!1,...h?{lerp:g?this.options.syncTouchLerp:1}:{lerp:this.options.lerp,duration:this.options.duration,easing:this.options.easing}})};resize(){this.sweepNestedInstances(),this.dimensions.resize(),this.animatedScroll=this.targetScroll=this.actualScroll,this.emit()}emit(){this.emitter.emit(`scroll`,this)}onNativeScroll=()=>{if(this._resetVelocityTimeout!==null&&(clearTimeout(this._resetVelocityTimeout),this._resetVelocityTimeout=null),this._preventNextNativeScrollEvent)this._preventNextNativeScrollEvent=!1;else if(this.isScrolling===!1||this.isScrolling===`native`){let e=this.animatedScroll;this.animatedScroll=this.targetScroll=this.actualScroll,this.lastVelocity=this.velocity,this.velocity=this.animatedScroll-e,this.direction=Math.sign(this.animatedScroll-e),this.isStopped||(this.isScrolling=`native`),this.emit(),this.settleNativeScrollLater()}};settleNativeScrollLater(){this._resetVelocityTimeout!==null&&clearTimeout(this._resetVelocityTimeout),this._resetVelocityTimeout=setTimeout(()=>{this._resetVelocityTimeout=null,this.isScrolling!==`smooth`&&(this.isScrolling!==!1||this.velocity!==0)&&(this.lastVelocity=this.velocity,this.velocity=0,this.isScrolling=!1,this.emit())},400)}reset(){this.isLocked=!1,this.isScrolling=!1,this.animatedScroll=this.targetScroll=this.actualScroll,this.lastVelocity=this.velocity=0,this.animate.stop()}start(){this.isStopped&&(this.options.autoToggle?this.rootElement.style.removeProperty(`overflow`):this.internalStart())}internalStart(){this.isStopped&&(this.reset(),this.isStopped=!1,this.emit())}stop(){this.isStopped||(this.options.autoToggle?this.rootElement.style.setProperty(`overflow`,`clip`):this.internalStop())}internalStop(){this.isStopped||(this.reset(),this.isStopped=!0,this.emit())}raf=e=>{let t=e-(this.time||e);if(this.time=e,this.animate.advance(t*.001),this.nestedInstances.size>0){for(let t of this.nestedInstances)t.raf(e);++this._nestedSweepFrame>=60&&(this._nestedSweepFrame=0,this.sweepNestedInstances())}this.options.autoRaf&&(this._rafId=requestAnimationFrame(this.raf))};scrollTo(e,{offset:n=0,immediate:r=!1,lock:i=!1,programmatic:a=!0,lerp:o=a?this.options.lerp:void 0,duration:s=a?this.options.duration:void 0,easing:c=a?this.options.easing:void 0,onStart:l,onComplete:u,force:d=!1,userData:p}={}){if(this.prefersReducedMotion&&(a?r=!0:(o=1,s=void 0,c=void 0)),(this.isStopped||this.isLocked)&&!d)return;let m=e,h=n;if(typeof m==`string`&&[`top`,`left`,`start`,`#`].includes(m))m=0;else if(typeof m==`string`&&[`bottom`,`right`,`end`].includes(m))m=this.limit;else{let e=null;if(typeof m==`string`?(e=m.startsWith(`#`)?document.getElementById(m.slice(1)):document.querySelector(m),e||(m===`#top`?m=0:console.warn(`Lenis: Target not found`,m))):m instanceof Element&&(e=m),e){if(this.options.wrapper!==window){let e=this.rootElement.getBoundingClientRect();h-=this.isHorizontal?e.left:e.top}let t=e.getBoundingClientRect(),n=getComputedStyle(e),r=this.isHorizontal?Number.parseFloat(n.scrollMarginLeft):Number.parseFloat(n.scrollMarginTop),i=getComputedStyle(this.rootElement),a=this.isHorizontal?Number.parseFloat(i.scrollPaddingLeft):Number.parseFloat(i.scrollPaddingTop);m=(this.isHorizontal?t.left:t.top)+this.animatedScroll-(Number.isNaN(r)?0:r)-(Number.isNaN(a)?0:a)}}if(typeof m==`number`){if(m+=h,this.options.infinite){if(a){this.targetScroll=this.animatedScroll=this.scroll;let e=m-this.animatedScroll;e>this.limit/2?m-=this.limit:e<-this.limit/2&&(m+=this.limit)}}else m=t(0,m,this.limit);m===this.targetScroll?(l?.(this),u?.(this)):(this.userData=p??{},r?(this.animatedScroll=this.targetScroll=m,this.setScroll(this.scroll),this.reset(),this.preventNextNativeScrollEvent(),this.emit(),u?.(this),this.userData={},requestAnimationFrame(()=>{this.dispatchScrollendEvent()})):(a||(this.targetScroll=m),typeof s==`number`&&typeof c!=`function`?c=f:typeof c==`function`&&typeof s!=`number`&&(s=1),this.animate.fromTo(this.animatedScroll,m,{duration:s,easing:c,lerp:o,onStart:()=>{i&&(this.isLocked=!0),this.isScrolling=`smooth`,l?.(this)},onUpdate:(e,t)=>{this.isScrolling=`smooth`,this.lastVelocity=this.velocity,this.velocity=e-this.animatedScroll,this.direction=Math.sign(this.velocity),this.animatedScroll=e,this.setScroll(this.scroll),a&&(this.targetScroll=e),t||this.emit(),t&&(this.reset(),this.emit(),u?.(this),this.userData={},requestAnimationFrame(()=>{this.dispatchScrollendEvent()}),this.preventNextNativeScrollEvent())}})))}}preventNextNativeScrollEvent(){this._preventNextNativeScrollEvent=!0,requestAnimationFrame(()=>{this._preventNextNativeScrollEvent=!1})}sweepNestedInstances(){for(let e of this.nestedInstances)e.rootElement.isConnected||(this.nestedInstances.delete(e),e.destroy())}isNestedAdoptable(e){return!(p.has(e)||e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement||e instanceof HTMLSelectElement||e.isContentEditable)}adoptNestedScroller(e,t){let r=getComputedStyle(e),i=[`auto`,`overlay`,`scroll`].includes(r.overflowX)&&e.scrollWidth>e.clientWidth,a=[`auto`,`overlay`,`scroll`].includes(r.overflowY)&&e.scrollHeight>e.clientHeight,o=i&&!a?`horizontal`:`vertical`,s=window.lenis?.horizontal,c=new n({wrapper:e,content:e.firstElementChild??e,eventsTarget:e,orientation:o,gestureOrientation:o,smoothWheel:this.options.smoothWheel,syncTouch:this.options.syncTouch,syncTouchLerp:this.options.syncTouchLerp,touchInertiaExponent:this.options.touchInertiaExponent,duration:this.options.duration,easing:this.options.easing,lerp:this.options.lerp,touchMultiplier:this.options.touchMultiplier,wheelMultiplier:this.options.wheelMultiplier,autoResize:this.options.autoResize,prevent:this.options.prevent,overscroll:this.options.overscroll,allowNestedScroll:this.options.allowNestedScroll,naiveDimensions:this.options.naiveDimensions,respectReducedMotion:this.options.respectReducedMotion,infinite:!1,anchors:!1,autoToggle:!1,stopInertiaOnNavigate:!1,autoRaf:!1});c._isAdopted=!0,window.lenis&&(window.lenis.horizontal=s),this.nestedInstances.add(c),t.event.type.includes(`touch`)&&(c.virtualScroll.touchStart.x=this.virtualScroll.touchStart.x,c.virtualScroll.touchStart.y=this.virtualScroll.touchStart.y,c.virtualScroll.lastDelta.x=this.virtualScroll.lastDelta.x,c.virtualScroll.lastDelta.y=this.virtualScroll.lastDelta.y),c.onVirtualScroll(t)}hasNestedScroll(e,{deltaX:t,deltaY:n}){let r=Date.now();e._lenis||={};let i=e._lenis,a,o,s,c,l,u,d,f,p,m;if(r-(i.time??0)>2e3){i.time=Date.now();let t=window.getComputedStyle(e);if(i.computedStyle=t,a=[`auto`,`overlay`,`scroll`].includes(t.overflowX),o=[`auto`,`overlay`,`scroll`].includes(t.overflowY),l=[`auto`].includes(t.overscrollBehaviorX),u=[`auto`].includes(t.overscrollBehaviorY),i.hasOverflowX=a,i.hasOverflowY=o,!(a||o))return!1;d=e.scrollWidth,f=e.scrollHeight,p=e.clientWidth,m=e.clientHeight,s=d>p,c=f>m,i.isScrollableX=s,i.isScrollableY=c,i.scrollWidth=d,i.scrollHeight=f,i.clientWidth=p,i.clientHeight=m,i.hasOverscrollBehaviorX=l,i.hasOverscrollBehaviorY=u}else s=i.isScrollableX,c=i.isScrollableY,a=i.hasOverflowX,o=i.hasOverflowY,d=i.scrollWidth,f=i.scrollHeight,p=i.clientWidth,m=i.clientHeight,l=i.hasOverscrollBehaviorX,u=i.hasOverscrollBehaviorY;if(!(a&&s||o&&c))return!1;let h=Math.abs(t)>=Math.abs(n)?`horizontal`:`vertical`,g,_,v,y,b,x;if(h===`horizontal`)g=Math.round(e.scrollLeft),_=d-p,v=t,y=a,b=s,x=l;else if(h===`vertical`)g=Math.round(e.scrollTop),_=f-m,v=n,y=o,b=c,x=u;else return!1;return!x&&(g>=_||g<=0)||(v>0?g<_:g>0)&&y&&b}get rootElement(){return this.options.wrapper===window?document.documentElement:this.options.wrapper}get limit(){return this.options.naiveDimensions?this.isHorizontal?this.rootElement.scrollWidth-this.rootElement.clientWidth:this.rootElement.scrollHeight-this.rootElement.clientHeight:this.dimensions.limit[this.isHorizontal?`x`:`y`]}get isHorizontal(){return this.options.orientation===`horizontal`}get actualScroll(){let e=this.options.wrapper;return this.isHorizontal?e.scrollX??e.scrollLeft:e.scrollY??e.scrollTop}get scroll(){return this.options.infinite?i(this.animatedScroll,this.limit):this.animatedScroll}get progress(){return this.limit===0?1:this.scroll/this.limit}get isScrolling(){return this._isScrolling}set isScrolling(e){this._isScrolling!==e&&(this._isScrolling=e,this.updateClassName())}get isStopped(){return this._isStopped}set isStopped(e){this._isStopped!==e&&(this._isStopped=e,this.updateClassName())}get isLocked(){return this._isLocked}set isLocked(e){this._isLocked!==e&&(this._isLocked=e,this.updateClassName())}get isSmooth(){return this.isScrolling===`smooth`}get prefersReducedMotion(){return this.options.respectReducedMotion&&this.reducedMotionMediaQuery.matches}get className(){let e=`lenis`;return this.options.autoToggle&&(e+=` lenis-autoToggle`),this.isStopped&&(e+=` lenis-stopped`),this.isLocked&&(e+=` lenis-locked`),this.isScrolling&&(e+=` lenis-scrolling`),this.isScrolling===`smooth`&&(e+=` lenis-smooth`),e}updateClassName(){this.cleanUpClassName(),this.className.split(` `).forEach(e=>{this.rootElement.classList.add(e)})}cleanUpClassName(){for(let e of Array.from(this.rootElement.classList))(e===`lenis`||e.startsWith(`lenis-`))&&this.rootElement.classList.remove(e)}};globalThis.Lenis=m})();


/* --------------------------------------------------------------------------
   Scorrimento fluido (Lenis): rotella e trackpad più morbidi, ancore con il giusto
   spazio sotto l'header. Disattivato con prefers-reduced-motion; sul touch resta
   lo scorrimento nativo del telefono.
   -------------------------------------------------------------------------- */
let lenis = null;
function initSmoothScroll() {
  if (REDUCED || typeof globalThis.Lenis !== "function") return;
  const navH = () => parseFloat(getComputedStyle(root).getPropertyValue("--nav-h")) || 72;
  lenis = new globalThis.Lenis({
    lerp: 0.1,
    smoothWheel: true,
    autoRaf: true,
    anchors: { offset: -(navH() + 16) },
  });
  // Arrivo su una pagina con #ancora (es. /contatti#richiesta): stessa posizione dello scorrimento nativo.
  if (location.hash) {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) requestAnimationFrame(() => lenis.scrollTo(target, { offset: -(navH() + 16), immediate: true }));
  }
}

/* --------------------------------------------------------------------------
   Navigazione, progresso di lettura, menu mobile
   -------------------------------------------------------------------------- */
function initNav() {
  const nav = $("[data-nav]");
  const bar = $("[data-progress]");
  const menu = $("[data-menu]");
  const toggle = $("[data-menu-toggle]");
  let lastY = scrollY;
  let ticking = false;

  const update = () => {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    nav?.classList.toggle("is-scrolled", y > 24);
    const menuOpen = menu?.classList.contains("is-open");
    nav?.classList.toggle("is-hidden", !menuOpen && y > 480 && y > lastY + 4);
    if (y < lastY - 4 || y < 480) nav?.classList.remove("is-hidden");
    lastY = y;
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();

  if (toggle && menu) {
    const set = (open) => {
      menu.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      $(".sr-only", toggle).textContent = open ? toggle.dataset.labelClose : toggle.dataset.labelOpen;
    };
    toggle.addEventListener("click", () => set(!menu.classList.contains("is-open")));
    $$("a", menu).forEach((a) => a.addEventListener("click", () => set(false)));
    addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
  }
}

/* --------------------------------------------------------------------------
   Comparsa allo scroll + effetti collegati
   -------------------------------------------------------------------------- */
const onReveal = new Map(); // elemento -> callback eseguita alla prima comparsa

function initReveal() {
  // ritardo progressivo automatico per i figli dei gruppi [data-stagger]
  $$("[data-stagger]").forEach((group) => {
    [...group.children].forEach((el, i) => el.style.setProperty("--d", `${Math.min(i, 8) * 0.07}s`));
  });
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add("is-in");
      onReveal.get(e.target)?.();
      io.unobserve(e.target);
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  $$(".reveal, [data-scramble], [data-count]").forEach((el) => io.observe(el));
}

/* Effetto "decrittazione" sul testo */
const GLYPHS = "!<>-_\\/[]{}=+*^?#01ABCDEFX§%";
function scramble(el, duration = 1000) {
  if (REDUCED || el.dataset.scrambled) return;
  el.dataset.scrambled = "1";
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) nodes.push(walker.currentNode);
  const finals = nodes.map((n) => n.nodeValue);
  const total = finals.reduce((a, s) => a + s.length, 0);
  const label = el.textContent.replace(/\s+/g, " ").trim();
  el.setAttribute("aria-label", label);
  const start = performance.now();

  const frame = (now) => {
    const p = clamp((now - start) / duration, 0, 1);
    let offset = 0;
    nodes.forEach((node, i) => {
      const f = finals[i];
      let out = "";
      for (let c = 0; c < f.length; c++) {
        const ch = f[c];
        const threshold = (offset + c) / total;
        out += ch === " " || ch === "\n" || p >= threshold * 0.85 + 0.15 ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      node.nodeValue = out;
      offset += f.length;
    });
    if (p < 1) requestAnimationFrame(frame);
    else { nodes.forEach((n, i) => (n.nodeValue = finals[i])); el.removeAttribute("aria-label"); }
  };
  requestAnimationFrame(frame);
}

function initScramble() {
  $$("[data-scramble]").forEach((el) => {
    if (el.closest(".hero, .lost, .phead")) setTimeout(() => scramble(el, 1300), 150);
    else onReveal.set(el, () => scramble(el, 800));
  });
}

/* Contatori numerici */
function initCounters() {
  $$("[data-count]").forEach((el) => {
    const target = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.decimals || "0", 10);
    const fmt = (v) => v.toFixed(dec).replace(".", ",");
    if (REDUCED) { el.textContent = fmt(target); return; }
    el.textContent = fmt(0);
    onReveal.set(el, () => {
      const start = performance.now();
      const dur = 1600;
      const tick = (now) => {
        const p = clamp((now - start) / dur, 0, 1);
        el.textContent = fmt(target * (1 - Math.pow(1 - p, 4)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  });
}

/* Ora locale nell'HUD */
function initClock() {
  const el = $("[data-clock]");
  if (!el) return;
  const set = () => {
    const d = new Date();
    el.textContent = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    el.dateTime = d.toISOString();
  };
  set();
  setInterval(set, 15000);
}

/* Luce che segue il cursore sulle card + bottoni magnetici */
function initPointerFx() {
  if (!matchMedia("(hover: hover)").matches) return;
  $$("[data-spotlight]").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });
  if (REDUCED) return;
  // bottoni magnetici: inseguimento smorzato, un solo frame per movimento
  $$("[data-magnetic]").forEach((el) => {
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const step = () => {
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.1 ? requestAnimationFrame(step) : 0;
      if (!raf && !tx && !ty) el.style.transform = "";
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      tx = (e.clientX - r.left - r.width / 2) * 0.18;
      ty = (e.clientY - r.top - r.height / 2) * 0.3;
      kick();
    });
    el.addEventListener("pointerleave", () => { tx = 0; ty = 0; kick(); });
  });
}

/* --------------------------------------------------------------------------
   HERO — costellazione di particelle che compone il simbolo CORE829

   Ottimizzazioni: i punti vengono raggruppati per colore e opacità in pochi
   Path2D (una manciata di fill per frame invece di migliaia di cambi di stile),
   le posizioni del puntatore non leggono il layout, il ciclo si ferma fuori
   schermo o a scheda nascosta, e sui dispositivi deboli i punti sono meno.
   -------------------------------------------------------------------------- */
function initConstellation() {
  const canvas = $("[data-constellation]");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const hero = canvas.parentElement;
  const DPR = Math.min(devicePixelRatio || 1, 1.75);
  const LOW_POWER = (navigator.hardwareConcurrency || 8) <= 4 || navigator.connection?.saveData === true;
  const LEVELS = 6; // livelli di opacità per i batch
  let W = 0, H = 0, lastW = 0, heroTop = 0, particles = [], ambient = [], running = false, raf = 0;
  const mouse = { x: -9999, y: -9999, active: false };
  let lastBurst = performance.now();
  let scanY = -1;

  function sampleMark(cx, cy, width, step) {
    const height = width * (MARK_H / MARK_W);
    const off = document.createElement("canvas");
    off.width = Math.ceil(width);
    off.height = Math.ceil(height);
    const o = off.getContext("2d", { willReadFrequently: true });
    o.scale(width / MARK_W, height / MARK_H);
    MARK_PATHS.forEach((d) => o.fill(new Path2D(d)));
    const data = o.getImageData(0, 0, off.width, off.height).data;
    const pts = [];
    for (let y = 0; y < off.height; y += step) {
      for (let x = 0; x < off.width; x += step) {
        if (data[(y * off.width + x) * 4 + 3] > 128) {
          pts.push({ x: cx - width / 2 + x + (Math.random() - 0.5) * step * 0.5, y: cy - height / 2 + y + (Math.random() - 0.5) * step * 0.5 });
        }
      }
    }
    return pts;
  }

  function build() {
    const r = hero.getBoundingClientRect();
    W = r.width; H = r.height; lastW = W;
    heroTop = r.top + scrollY;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    const desktop = W > 980;
    const width = desktop ? Math.min(W * 0.58, 860) : Math.min(W * 1.15, 560);
    // il simbolo si forma dietro la console demo, su ogni dimensione di schermo
    const demo = $(".hero__demo", hero)?.getBoundingClientRect();
    const cx = demo ? demo.left - r.left + demo.width / 2 : W * 0.7;
    const cy = demo ? demo.top - r.top + demo.height / 2 : H * 0.5;
    const step = (desktop ? 9 : 8) + (LOW_POWER ? 3 : 0);

    particles = sampleMark(cx, cy, width, step).map((t) => ({
      tx: t.x, ty: t.y,
      x: REDUCED ? t.x : Math.random() * W,
      y: REDUCED ? t.y : Math.random() * H,
      vx: 0, vy: 0,
      s: Math.random() < 0.12 ? 2 : 1.25,
      w: Math.random() < 0.08, // alcuni punti bianchi
      ph: Math.random() * Math.PI * 2,
    }));

    const n = (desktop ? 90 : 40) >> (LOW_POWER ? 1 : 0);
    ambient = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
    }));
  }

  const newBuckets = () => Array.from({ length: LEVELS }, () => new Path2D());
  const level = (a) => Math.min(LEVELS - 1, Math.max(0, Math.round(a * (LEVELS - 1))));
  const fillBuckets = (buckets, rgb, maxAlpha) => {
    buckets.forEach((path, i) => {
      ctx.fillStyle = `rgba(${rgb},${((i + 1) / LEVELS) * maxAlpha})`;
      ctx.fill(path);
    });
  };
  const strokeBuckets = (buckets, rgb, maxAlpha) => {
    buckets.forEach((path, i) => {
      ctx.strokeStyle = `rgba(${rgb},${((i + 1) / LEVELS) * maxAlpha})`;
      ctx.stroke(path);
    });
  };

  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    const t = now / 1000;
    const baseAlpha = W > 980 ? 0.85 : 0.4;

    // Raffica periodica: le particelle si disperdono e si ricompongono
    if (!REDUCED && now - lastBurst > 9000) {
      lastBurst = now;
      scanY = 0;
      for (const p of particles) {
        const a = Math.random() * Math.PI * 2;
        const f = 2 + Math.random() * 6;
        p.vx += Math.cos(a) * f;
        p.vy += Math.sin(a) * f;
      }
    }
    if (scanY >= 0) { scanY += 9; if (scanY > H) scanY = -1; }

    // Particelle ambientali + collegamenti (raggruppati per opacità)
    const lines = newBuckets(), mouseLines = newBuckets(), dots = new Path2D();
    for (const a of ambient) {
      a.x += a.vx; a.y += a.vy;
      if (a.x < 0 || a.x > W) a.vx *= -1;
      if (a.y < 0 || a.y > H) a.vy *= -1;
    }
    const R = 130, R2 = R * R, M2 = 180 * 180;
    for (let i = 0; i < ambient.length; i++) {
      const a = ambient[i];
      for (let j = i + 1; j < ambient.length; j++) {
        const b = ambient[j];
        const dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < R2) {
          const path = lines[level(1 - Math.sqrt(d2) / R)];
          path.moveTo(a.x, a.y); path.lineTo(b.x, b.y);
        }
      }
      if (mouse.active) {
        const dx = a.x - mouse.x, dy = a.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < M2) {
          const path = mouseLines[level(1 - Math.sqrt(d2) / 180)];
          path.moveTo(a.x, a.y); path.lineTo(mouse.x, mouse.y);
        }
      }
      dots.rect(a.x - 0.75, a.y - 0.75, 1.5, 1.5);
    }
    ctx.lineWidth = 1;
    strokeBuckets(lines, "248,248,248", 0.07);
    if (mouse.active) strokeBuckets(mouseLines, "255,39,67", 0.35);
    ctx.fillStyle = "rgba(248,248,248,0.35)";
    ctx.fill(dots);

    // Particelle del simbolo: molla verso il bersaglio + repulsione dal cursore
    const red = newBuckets(), white = newBuckets();
    const P = 110, P2 = P * P;
    for (const p of particles) {
      if (!REDUCED) {
        p.vx += (p.tx + Math.sin(t * 1.3 + p.ph) * 1.2 - p.x) * 0.028;
        p.vy += (p.ty + Math.cos(t * 1.1 + p.ph) * 1.2 - p.y) * 0.028;
        if (mouse.active) {
          const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
          if (d2 < P2 && d2 > 0.01) {
            const d = Math.sqrt(d2), f = (1 - d / P) * 2.4;
            p.vx += (dx / d) * f; p.vy += (dy / d) * f;
          }
        }
        p.vx *= 0.84; p.vy *= 0.84;
        p.x += p.vx; p.y += p.vy;
      }
      const near = scanY >= 0 && Math.abs(p.y - scanY) < 18;
      const alpha = near ? 1 : 0.55 + 0.45 * Math.sin(t * 2 + p.ph * 3);
      (p.w || near ? white : red)[level(alpha)].rect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
    }
    fillBuckets(red, "255,39,67", baseAlpha);
    fillBuckets(white, "248,248,248", baseAlpha);

    if (scanY >= 0) {
      const g = ctx.createLinearGradient(0, scanY - 40, 0, scanY + 2);
      g.addColorStop(0, "rgba(255,39,67,0)");
      g.addColorStop(1, "rgba(255,39,67,0.18)");
      ctx.fillStyle = g;
      ctx.fillRect(0, scanY - 40, W, 42);
    }
  }

  const loop = (now) => { draw(now); if (running) raf = requestAnimationFrame(loop); };
  const start = () => { if (!running && !REDUCED && !document.hidden) { running = true; raf = requestAnimationFrame(loop); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  build();
  if (REDUCED) draw(performance.now());

  // su mobile la barra degli indirizzi cambia solo l'altezza: ricostruiamo solo se cambia la larghezza
  let resizeTimer;
  addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (Math.abs(hero.getBoundingClientRect().width - lastW) < 1) return;
      build();
      if (REDUCED) draw(performance.now());
    }, 150);
  });
  hero.addEventListener("pointermove", (e) => {
    mouse.x = e.pageX; mouse.y = e.pageY - heroTop; mouse.active = true;
  }, { passive: true });
  hero.addEventListener("pointerleave", () => (mouse.active = false));
  new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(hero);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
}

/* --------------------------------------------------------------------------
   Console di attacco (demo)
   -------------------------------------------------------------------------- */
/* Ogni passo: [ritardo ms, tipo, agente, testo, dettagli?]
   tipo: "run" = in corso, "ok" = completato, "find" = vulnerabilità dimostrata.
   Una campagna per scenario, in ogni lingua (stessi tempi, agenti e gravità). */
const CAMPAIGNS_I18N = {
  it: {
    ecommerce: {
      target: "shop.esempio.it",
      mode: "Campagna di test · black-box",
      agents: 6,
      steps: [
        [500, "run", "RECON", "mappatura della superficie di attacco"],
        [1500, "ok", "RECON", "48 endpoint · 6 moduli · 1 API di pagamento"],
        [900, "run", "INJ", "test parametri su /prodotti?cerca="],
        [900, "run", "ACL", "accesso a /account/ordini/{id} con un altro utente"],
        [1700, "find", "ACL", "Ordini di altri clienti visibili (IDOR)", { sev: "high", cvss: "8.1", poc: "GET /account/ordini/10431 → 200 OK · dati di un altro cliente" }],
        [1100, "run", "LOGIC", "manipolazione del carrello in fase di conferma"],
        [1800, "find", "LOGIC", "Prezzo del carrello modificabile dal browser", { sev: "crit", cvss: "9.1", poc: "POST /api/carrello/conferma · prezzo: 0.01 → ordine creato" }],
        [900, "run", "XSS", "payload nelle recensioni dei prodotti"],
        [1400, "find", "XSS", "XSS memorizzato nelle recensioni", { sev: "med", cvss: "5.4", poc: "<img onerror> eseguito nella pagina prodotto" }],
        [1000, "ok", "REPORT", "3 vulnerabilità dimostrate · correzioni pronte"],
      ],
    },
    saas: {
      target: "app.esempio.io",
      mode: "Campagna di test · autenticato",
      agents: 7,
      steps: [
        [500, "run", "RECON", "lettura specifica OpenAPI e ruoli utente"],
        [1400, "ok", "RECON", "112 endpoint · 3 ruoli · multi-tenant"],
        [900, "run", "AUTH", "analisi dei token di sessione JWT"],
        [1700, "find", "AUTH", "Token JWT accettato senza firma", { sev: "crit", cvss: "9.8", poc: 'alg: "none" · role: "admin" → accesso al pannello' }],
        [1000, "run", "ACL", "accesso ai workspace di altri clienti"],
        [1700, "find", "ACL", "Dati di un altro cliente leggibili", { sev: "high", cvss: "8.8", poc: "GET /api/v1/workspaces/2207/fatture → 200 OK" }],
        [900, "run", "API", "assegnazione di campi protetti"],
        [1400, "find", "API", "Un utente può cambiarsi il ruolo", { sev: "high", cvss: "8.1", poc: 'PATCH /api/v1/me { "ruolo": "owner" } → 200 OK' }],
        [1000, "ok", "REPORT", "3 vulnerabilità dimostrate · correzioni pronte"],
      ],
    },
    sanita: {
      target: "prenota.esempio-clinica.it",
      mode: "Campagna di test · black-box",
      agents: 5,
      steps: [
        [500, "run", "RECON", "mappatura area pazienti e prenotazioni"],
        [1400, "ok", "RECON", "31 endpoint · area riservata · download referti"],
        [900, "run", "ACL", "download dei referti senza autenticazione"],
        [1800, "find", "ACL", "Referti scaricabili senza login", { sev: "crit", cvss: "9.1", poc: "GET /referti/download?id=88213 → PDF di un paziente" }],
        [1000, "run", "SESS", "durata e invalidazione delle sessioni"],
        [1400, "find", "SESS", "La sessione resta valida dopo il logout", { sev: "med", cvss: "5.9", poc: "cookie riutilizzato dopo /logout → 200 OK" }],
        [900, "run", "CONFIG", "header di sicurezza e servizi esposti"],
        [1300, "find", "CONFIG", "Header di sicurezza mancanti", { sev: "low", cvss: "3.1", poc: "assenti Content-Security-Policy e HSTS" }],
        [1000, "ok", "REPORT", "3 vulnerabilità dimostrate · correzioni pronte"],
      ],
    },
    wordpress: {
      target: "www.esempio-azienda.it",
      mode: "Campagna di test · black-box",
      agents: 5,
      steps: [
        [500, "run", "RECON", "rilevamento tema, plugin e versioni"],
        [1400, "ok", "RECON", "WordPress · 14 plugin · 2 moduli di contatto"],
        [900, "run", "VULN", "confronto versioni con vulnerabilità note"],
        [1700, "find", "VULN", "Plugin obsoleto con vulnerabilità nota", { sev: "high", cvss: "8.8", poc: "upload di file non autorizzato · versione vulnerabile confermata" }],
        [1000, "run", "AUTH", "protezioni del pannello /wp-admin"],
        [1500, "find", "AUTH", "Login senza limite di tentativi", { sev: "med", cvss: "5.3", poc: "200 tentativi in 60 s · nessun blocco" }],
        [900, "run", "INFO", "enumerazione utenti e file esposti"],
        [1300, "find", "INFO", "Nomi utente amministratore esposti", { sev: "low", cvss: "3.7", poc: "GET /wp-json/wp/v2/users → elenco utenti" }],
        [1000, "ok", "REPORT", "3 vulnerabilità dimostrate · correzioni pronte"],
      ],
    },
    api: {
      target: "api.esempio.com",
      mode: "Campagna di test · autenticato",
      agents: 6,
      steps: [
        [500, "run", "RECON", "import collezione Postman e schemi"],
        [1400, "ok", "RECON", "76 endpoint · 2 versioni dell'API"],
        [900, "run", "SSRF", "parametri che accettano URL esterni"],
        [1800, "find", "SSRF", "Il server scarica URL interni (SSRF)", { sev: "high", cvss: "8.6", poc: "url=http://169.254.169.254/ → metadati cloud" }],
        [1000, "run", "INJ", "iniezioni nei filtri di ricerca"],
        [1700, "find", "INJ", "SQL injection nel filtro ordini", { sev: "crit", cvss: "9.8", poc: "?stato=' OR 1=1-- → tutti gli ordini restituiti" }],
        [900, "run", "RATE", "limiti di frequenza su login e OTP"],
        [1300, "find", "RATE", "Codice OTP indovinabile per tentativi", { sev: "high", cvss: "7.5", poc: "10.000 tentativi senza blocco su /v2/otp" }],
        [1000, "ok", "REPORT", "3 vulnerabilità dimostrate · correzioni pronte"],
      ],
    },
  },
  en: {
    ecommerce: {
      target: "shop.example.com",
      mode: "Test campaign · black-box",
      agents: 6,
      steps: [
        [500, "run", "RECON", "mapping the attack surface"],
        [1500, "ok", "RECON", "48 endpoints · 6 forms · 1 payment API"],
        [900, "run", "INJ", "testing parameters on /products?search="],
        [900, "run", "ACL", "accessing /account/orders/{id} as another user"],
        [1700, "find", "ACL", "Other customers' orders visible (IDOR)", { sev: "high", cvss: "8.1", poc: "GET /account/orders/10431 → 200 OK · another customer's data" }],
        [1100, "run", "LOGIC", "tampering with the cart at checkout"],
        [1800, "find", "LOGIC", "Cart price can be changed from the browser", { sev: "crit", cvss: "9.1", poc: "POST /api/cart/confirm · price: 0.01 → order created" }],
        [900, "run", "XSS", "payloads in product reviews"],
        [1400, "find", "XSS", "Stored XSS in reviews", { sev: "med", cvss: "5.4", poc: "<img onerror> executed on the product page" }],
        [1000, "ok", "REPORT", "3 vulnerabilities proven · fixes ready"],
      ],
    },
    saas: {
      target: "app.example.io",
      mode: "Test campaign · authenticated",
      agents: 7,
      steps: [
        [500, "run", "RECON", "reading the OpenAPI spec and user roles"],
        [1400, "ok", "RECON", "112 endpoints · 3 roles · multi-tenant"],
        [900, "run", "AUTH", "analysing JWT session tokens"],
        [1700, "find", "AUTH", "JWT token accepted without a signature", { sev: "crit", cvss: "9.8", poc: 'alg: "none" · role: "admin" → admin panel access' }],
        [1000, "run", "ACL", "accessing other customers' workspaces"],
        [1700, "find", "ACL", "Another customer's data readable", { sev: "high", cvss: "8.8", poc: "GET /api/v1/workspaces/2207/invoices → 200 OK" }],
        [900, "run", "API", "mass assignment of protected fields"],
        [1400, "find", "API", "A user can change their own role", { sev: "high", cvss: "8.1", poc: 'PATCH /api/v1/me { "role": "owner" } → 200 OK' }],
        [1000, "ok", "REPORT", "3 vulnerabilities proven · fixes ready"],
      ],
    },
    sanita: {
      target: "book.example-clinic.com",
      mode: "Test campaign · black-box",
      agents: 5,
      steps: [
        [500, "run", "RECON", "mapping the patient area and bookings"],
        [1400, "ok", "RECON", "31 endpoints · private area · report downloads"],
        [900, "run", "ACL", "downloading medical reports without authentication"],
        [1800, "find", "ACL", "Medical reports downloadable without login", { sev: "crit", cvss: "9.1", poc: "GET /reports/download?id=88213 → a patient's PDF" }],
        [1000, "run", "SESS", "session lifetime and invalidation"],
        [1400, "find", "SESS", "Session stays valid after logout", { sev: "med", cvss: "5.9", poc: "cookie reused after /logout → 200 OK" }],
        [900, "run", "CONFIG", "security headers and exposed services"],
        [1300, "find", "CONFIG", "Missing security headers", { sev: "low", cvss: "3.1", poc: "no Content-Security-Policy or HSTS" }],
        [1000, "ok", "REPORT", "3 vulnerabilities proven · fixes ready"],
      ],
    },
    wordpress: {
      target: "www.example-company.com",
      mode: "Test campaign · black-box",
      agents: 5,
      steps: [
        [500, "run", "RECON", "detecting theme, plugins and versions"],
        [1400, "ok", "RECON", "WordPress · 14 plugins · 2 contact forms"],
        [900, "run", "VULN", "matching versions against known vulnerabilities"],
        [1700, "find", "VULN", "Outdated plugin with a known vulnerability", { sev: "high", cvss: "8.8", poc: "unauthorised file upload · vulnerable version confirmed" }],
        [1000, "run", "AUTH", "protections of the /wp-admin panel"],
        [1500, "find", "AUTH", "Login with no attempt limit", { sev: "med", cvss: "5.3", poc: "200 attempts in 60 s · no lockout" }],
        [900, "run", "INFO", "enumerating users and exposed files"],
        [1300, "find", "INFO", "Administrator usernames exposed", { sev: "low", cvss: "3.7", poc: "GET /wp-json/wp/v2/users → user list" }],
        [1000, "ok", "REPORT", "3 vulnerabilities proven · fixes ready"],
      ],
    },
    api: {
      target: "api.example.com",
      mode: "Test campaign · authenticated",
      agents: 6,
      steps: [
        [500, "run", "RECON", "importing the Postman collection and schemas"],
        [1400, "ok", "RECON", "76 endpoints · 2 API versions"],
        [900, "run", "SSRF", "parameters that accept external URLs"],
        [1800, "find", "SSRF", "The server fetches internal URLs (SSRF)", { sev: "high", cvss: "8.6", poc: "url=http://169.254.169.254/ → cloud metadata" }],
        [1000, "run", "INJ", "injections in search filters"],
        [1700, "find", "INJ", "SQL injection in the order filter", { sev: "crit", cvss: "9.8", poc: "?status=' OR 1=1-- → all orders returned" }],
        [900, "run", "RATE", "rate limits on login and OTP"],
        [1300, "find", "RATE", "OTP code guessable by brute force", { sev: "high", cvss: "7.5", poc: "10,000 attempts without lockout on /v2/otp" }],
        [1000, "ok", "REPORT", "3 vulnerabilities proven · fixes ready"],
      ],
    },
  },
  ro: {
    ecommerce: {
      target: "shop.exemplu.ro",
      mode: "Campanie de test · black-box",
      agents: 6,
      steps: [
        [500, "run", "RECON", "cartografierea suprafeței de atac"],
        [1500, "ok", "RECON", "48 endpoint-uri · 6 formulare · 1 API de plată"],
        [900, "run", "INJ", "testarea parametrilor pe /produse?cauta="],
        [900, "run", "ACL", "acces la /cont/comenzi/{id} cu alt utilizator"],
        [1700, "find", "ACL", "Comenzile altor clienți sunt vizibile (IDOR)", { sev: "high", cvss: "8.1", poc: "GET /cont/comenzi/10431 → 200 OK · datele altui client" }],
        [1100, "run", "LOGIC", "manipularea coșului la confirmarea comenzii"],
        [1800, "find", "LOGIC", "Prețul din coș poate fi modificat din browser", { sev: "crit", cvss: "9.1", poc: "POST /api/cos/confirma · pret: 0.01 → comandă creată" }],
        [900, "run", "XSS", "payload-uri în recenziile produselor"],
        [1400, "find", "XSS", "XSS stocat în recenzii", { sev: "med", cvss: "5.4", poc: "<img onerror> executat în pagina produsului" }],
        [1000, "ok", "REPORT", "3 vulnerabilități demonstrate · corecturi pregătite"],
      ],
    },
    saas: {
      target: "app.exemplu.io",
      mode: "Campanie de test · autentificat",
      agents: 7,
      steps: [
        [500, "run", "RECON", "citirea specificației OpenAPI și a rolurilor"],
        [1400, "ok", "RECON", "112 endpoint-uri · 3 roluri · multi-tenant"],
        [900, "run", "AUTH", "analiza token-urilor de sesiune JWT"],
        [1700, "find", "AUTH", "Token JWT acceptat fără semnătură", { sev: "crit", cvss: "9.8", poc: 'alg: "none" · role: "admin" → acces la panou' }],
        [1000, "run", "ACL", "acces la workspace-urile altor clienți"],
        [1700, "find", "ACL", "Datele altui client pot fi citite", { sev: "high", cvss: "8.8", poc: "GET /api/v1/workspaces/2207/facturi → 200 OK" }],
        [900, "run", "API", "atribuirea câmpurilor protejate"],
        [1400, "find", "API", "Un utilizator își poate schimba singur rolul", { sev: "high", cvss: "8.1", poc: 'PATCH /api/v1/me { "rol": "owner" } → 200 OK' }],
        [1000, "ok", "REPORT", "3 vulnerabilități demonstrate · corecturi pregătite"],
      ],
    },
    sanita: {
      target: "programari.exemplu-clinica.ro",
      mode: "Campanie de test · black-box",
      agents: 5,
      steps: [
        [500, "run", "RECON", "cartografierea zonei pacienților și a programărilor"],
        [1400, "ok", "RECON", "31 endpoint-uri · zonă privată · descărcare rezultate"],
        [900, "run", "ACL", "descărcarea rezultatelor fără autentificare"],
        [1800, "find", "ACL", "Rezultate medicale descărcabile fără login", { sev: "crit", cvss: "9.1", poc: "GET /rezultate/descarca?id=88213 → PDF-ul unui pacient" }],
        [1000, "run", "SESS", "durata și invalidarea sesiunilor"],
        [1400, "find", "SESS", "Sesiunea rămâne validă după logout", { sev: "med", cvss: "5.9", poc: "cookie refolosit după /logout → 200 OK" }],
        [900, "run", "CONFIG", "header-e de securitate și servicii expuse"],
        [1300, "find", "CONFIG", "Lipsesc header-ele de securitate", { sev: "low", cvss: "3.1", poc: "lipsesc Content-Security-Policy și HSTS" }],
        [1000, "ok", "REPORT", "3 vulnerabilități demonstrate · corecturi pregătite"],
      ],
    },
    wordpress: {
      target: "www.exemplu-firma.ro",
      mode: "Campanie de test · black-box",
      agents: 5,
      steps: [
        [500, "run", "RECON", "detectarea temei, a plugin-urilor și a versiunilor"],
        [1400, "ok", "RECON", "WordPress · 14 plugin-uri · 2 formulare de contact"],
        [900, "run", "VULN", "compararea versiunilor cu vulnerabilități cunoscute"],
        [1700, "find", "VULN", "Plugin învechit cu vulnerabilitate cunoscută", { sev: "high", cvss: "8.8", poc: "încărcare de fișiere neautorizată · versiune vulnerabilă confirmată" }],
        [1000, "run", "AUTH", "protecțiile panoului /wp-admin"],
        [1500, "find", "AUTH", "Login fără limită de încercări", { sev: "med", cvss: "5.3", poc: "200 de încercări în 60 s · nicio blocare" }],
        [900, "run", "INFO", "enumerarea utilizatorilor și a fișierelor expuse"],
        [1300, "find", "INFO", "Numele utilizatorilor administratori sunt expuse", { sev: "low", cvss: "3.7", poc: "GET /wp-json/wp/v2/users → lista utilizatorilor" }],
        [1000, "ok", "REPORT", "3 vulnerabilități demonstrate · corecturi pregătite"],
      ],
    },
    api: {
      target: "api.exemplu.com",
      mode: "Campanie de test · autentificat",
      agents: 6,
      steps: [
        [500, "run", "RECON", "importul colecției Postman și al schemelor"],
        [1400, "ok", "RECON", "76 endpoint-uri · 2 versiuni ale API-ului"],
        [900, "run", "SSRF", "parametri care acceptă URL-uri externe"],
        [1800, "find", "SSRF", "Serverul descarcă URL-uri interne (SSRF)", { sev: "high", cvss: "8.6", poc: "url=http://169.254.169.254/ → metadate cloud" }],
        [1000, "run", "INJ", "injecții în filtrele de căutare"],
        [1700, "find", "INJ", "SQL injection în filtrul de comenzi", { sev: "crit", cvss: "9.8", poc: "?stare=' OR 1=1-- → toate comenzile returnate" }],
        [900, "run", "RATE", "limite de frecvență la login și OTP"],
        [1300, "find", "RATE", "Codul OTP poate fi ghicit prin încercări", { sev: "high", cvss: "7.5", poc: "10.000 de încercări fără blocare pe /v2/otp" }],
        [1000, "ok", "REPORT", "3 vulnerabilități demonstrate · corecturi pregătite"],
      ],
    },
  },
  de: {
    ecommerce: {
      target: "shop.beispiel.de",
      mode: "Testkampagne · Black-Box",
      agents: 6,
      steps: [
        [500, "run", "RECON", "Angriffsfläche wird kartiert"],
        [1500, "ok", "RECON", "48 Endpunkte · 6 Formulare · 1 Zahlungs-API"],
        [900, "run", "INJ", "Parametertest auf /produkte?suche="],
        [900, "run", "ACL", "Zugriff auf /konto/bestellungen/{id} mit anderem Nutzer"],
        [1700, "find", "ACL", "Bestellungen anderer Kunden sichtbar (IDOR)", { sev: "high", cvss: "8.1", poc: "GET /konto/bestellungen/10431 → 200 OK · Daten eines anderen Kunden" }],
        [1100, "run", "LOGIC", "Manipulation des Warenkorbs beim Bestellabschluss"],
        [1800, "find", "LOGIC", "Warenkorbpreis im Browser änderbar", { sev: "crit", cvss: "9.1", poc: "POST /api/warenkorb/bestaetigen · preis: 0.01 → Bestellung angelegt" }],
        [900, "run", "XSS", "Payloads in Produktbewertungen"],
        [1400, "find", "XSS", "Gespeichertes XSS in Bewertungen", { sev: "med", cvss: "5.4", poc: "<img onerror> auf der Produktseite ausgeführt" }],
        [1000, "ok", "REPORT", "3 Schwachstellen nachgewiesen · Korrekturen bereit"],
      ],
    },
    saas: {
      target: "app.beispiel.io",
      mode: "Testkampagne · authentifiziert",
      agents: 7,
      steps: [
        [500, "run", "RECON", "OpenAPI-Spezifikation und Nutzerrollen werden gelesen"],
        [1400, "ok", "RECON", "112 Endpunkte · 3 Rollen · mandantenfähig"],
        [900, "run", "AUTH", "Analyse der JWT-Sitzungstoken"],
        [1700, "find", "AUTH", "JWT-Token ohne Signatur akzeptiert", { sev: "crit", cvss: "9.8", poc: 'alg: "none" · role: "admin" → Zugriff auf das Admin-Panel' }],
        [1000, "run", "ACL", "Zugriff auf Workspaces anderer Kunden"],
        [1700, "find", "ACL", "Daten eines anderen Kunden lesbar", { sev: "high", cvss: "8.8", poc: "GET /api/v1/workspaces/2207/rechnungen → 200 OK" }],
        [900, "run", "API", "Zuweisung geschützter Felder"],
        [1400, "find", "API", "Ein Nutzer kann seine eigene Rolle ändern", { sev: "high", cvss: "8.1", poc: 'PATCH /api/v1/me { "rolle": "owner" } → 200 OK' }],
        [1000, "ok", "REPORT", "3 Schwachstellen nachgewiesen · Korrekturen bereit"],
      ],
    },
    sanita: {
      target: "termine.beispiel-klinik.de",
      mode: "Testkampagne · Black-Box",
      agents: 5,
      steps: [
        [500, "run", "RECON", "Patientenbereich und Terminbuchung werden kartiert"],
        [1400, "ok", "RECON", "31 Endpunkte · geschützter Bereich · Befund-Downloads"],
        [900, "run", "ACL", "Download von Befunden ohne Anmeldung"],
        [1800, "find", "ACL", "Befunde ohne Login herunterladbar", { sev: "crit", cvss: "9.1", poc: "GET /befunde/download?id=88213 → PDF eines Patienten" }],
        [1000, "run", "SESS", "Dauer und Ungültigmachung von Sitzungen"],
        [1400, "find", "SESS", "Sitzung bleibt nach dem Logout gültig", { sev: "med", cvss: "5.9", poc: "Cookie nach /logout wiederverwendet → 200 OK" }],
        [900, "run", "CONFIG", "Sicherheits-Header und offene Dienste"],
        [1300, "find", "CONFIG", "Fehlende Sicherheits-Header", { sev: "low", cvss: "3.1", poc: "kein Content-Security-Policy und kein HSTS" }],
        [1000, "ok", "REPORT", "3 Schwachstellen nachgewiesen · Korrekturen bereit"],
      ],
    },
    wordpress: {
      target: "www.beispiel-firma.de",
      mode: "Testkampagne · Black-Box",
      agents: 5,
      steps: [
        [500, "run", "RECON", "Erkennung von Theme, Plugins und Versionen"],
        [1400, "ok", "RECON", "WordPress · 14 Plugins · 2 Kontaktformulare"],
        [900, "run", "VULN", "Abgleich der Versionen mit bekannten Schwachstellen"],
        [1700, "find", "VULN", "Veraltetes Plugin mit bekannter Schwachstelle", { sev: "high", cvss: "8.8", poc: "unbefugter Datei-Upload · verwundbare Version bestätigt" }],
        [1000, "run", "AUTH", "Schutz des Bereichs /wp-admin"],
        [1500, "find", "AUTH", "Login ohne Begrenzung der Versuche", { sev: "med", cvss: "5.3", poc: "200 Versuche in 60 s · keine Sperre" }],
        [900, "run", "INFO", "Auflistung von Nutzern und offenen Dateien"],
        [1300, "find", "INFO", "Administrator-Nutzernamen sichtbar", { sev: "low", cvss: "3.7", poc: "GET /wp-json/wp/v2/users → Nutzerliste" }],
        [1000, "ok", "REPORT", "3 Schwachstellen nachgewiesen · Korrekturen bereit"],
      ],
    },
    api: {
      target: "api.beispiel.com",
      mode: "Testkampagne · authentifiziert",
      agents: 6,
      steps: [
        [500, "run", "RECON", "Import von Postman-Collection und Schemas"],
        [1400, "ok", "RECON", "76 Endpunkte · 2 API-Versionen"],
        [900, "run", "SSRF", "Parameter, die externe URLs akzeptieren"],
        [1800, "find", "SSRF", "Der Server ruft interne URLs ab (SSRF)", { sev: "high", cvss: "8.6", poc: "url=http://169.254.169.254/ → Cloud-Metadaten" }],
        [1000, "run", "INJ", "Injections in Suchfiltern"],
        [1700, "find", "INJ", "SQL-Injection im Bestellfilter", { sev: "crit", cvss: "9.8", poc: "?status=' OR 1=1-- → alle Bestellungen zurückgegeben" }],
        [900, "run", "RATE", "Ratenbegrenzung bei Login und OTP"],
        [1300, "find", "RATE", "OTP-Code durch Ausprobieren erratbar", { sev: "high", cvss: "7.5", poc: "10.000 Versuche ohne Sperre auf /v2/otp" }],
        [1000, "ok", "REPORT", "3 Schwachstellen nachgewiesen · Korrekturen bereit"],
      ],
    },
  },
};
const CAMPAIGNS = L(CAMPAIGNS_I18N);

const CONSOLE_TXT = L({
  it: { sev: { crit: "CRITICA", high: "ALTA", med: "MEDIA", low: "BASSA" }, agents: (n) => `${n} agenti attivi`, done: "campagna completata", found: "vulnerabilità dimostrata", poc: "✓ PoC verificata" },
  en: { sev: { crit: "CRITICAL", high: "HIGH", med: "MEDIUM", low: "LOW" }, agents: (n) => `${n} agents active`, done: "campaign completed", found: "vulnerability proven", poc: "✓ PoC verified" },
  ro: { sev: { crit: "CRITICĂ", high: "RIDICATĂ", med: "MEDIE", low: "SCĂZUTĂ" }, agents: (n) => `${n} agenți activi`, done: "campanie finalizată", found: "vulnerabilitate demonstrată", poc: "✓ PoC verificat" },
  de: { sev: { crit: "KRITISCH", high: "HOCH", med: "MITTEL", low: "NIEDRIG" }, agents: (n) => `${n} Agenten aktiv`, done: "Kampagne abgeschlossen", found: "Schwachstelle nachgewiesen", poc: "✓ PoC verifiziert" },
});
const SEV_LABEL = CONSOLE_TXT.sev;

class ConsoleDemo {
  constructor(el) {
    this.el = el;
    this.log = $("[data-console-log]", el);
    this.target = $("[data-console-target]", el);
    this.mode = $("[data-console-mode]", el);
    this.agents = $("[data-console-agents]", el);
    this.time = $("[data-console-time]", el);
    this.sev = Object.fromEntries($$("[data-sev]", el).map((b) => [b.dataset.sev, b]));
    this.run = 0;
    this.visible = false;
    this.started = false;
    this.t0 = 0;
    new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible && !this.started) { this.started = true; this.play(el.dataset.console); }
    }, { threshold: 0.25 }).observe(el);
    setInterval(() => this.tick(), 250);
  }

  tick() {
    if (!this.t0 || !this.visible) return;
    const s = Math.floor((performance.now() - this.t0) / 1000);
    this.time.textContent = [s / 3600, (s / 60) % 60, s % 60].map((n) => String(Math.floor(n)).padStart(2, "0")).join(":");
  }

  async wait(ms, id) {
    const end = performance.now() + ms;
    while (performance.now() < end || !this.visible || document.hidden) {
      if (id !== this.run) throw new Error("stop");
      await sleep(Math.min(80, Math.max(16, end - performance.now())));
    }
    if (id !== this.run) throw new Error("stop");
  }

  reset(c) {
    this.log.replaceChildren();
    Object.values(this.sev).forEach((b) => { b.textContent = "0"; b.parentElement.classList.remove("is-hit"); });
    this.target.textContent = c.target;
    this.mode.textContent = c.mode;
    this.agents.textContent = CONSOLE_TXT.agents(c.agents);
    this.t0 = performance.now();
  }

  line(kind, agent, text, stamp) {
    const p = document.createElement("p");
    p.className = `cl cl--${kind}`;
    const t = document.createElement("span"); t.className = "cl__t"; t.textContent = stamp;
    const a = document.createElement("span"); a.className = "cl__a"; a.textContent = agent;
    const m = document.createElement("span"); m.className = "cl__m";
    m.textContent = (kind === "run" ? "▸ " : kind === "ok" ? "✓ " : "■ ") + text;
    p.append(t, a, m);
    this.log.appendChild(p);
    while (this.log.children.length > 14) this.log.firstElementChild.remove();
    return p;
  }

  finding(d, title) {
    const f = document.createElement("div");
    f.className = `finding finding--${d.sev}`;
    const top = document.createElement("div"); top.className = "finding__top";
    const pill = document.createElement("span"); pill.className = `sev-pill sev-pill--${d.sev}`; pill.textContent = `${SEV_LABEL[d.sev]} · CVSS ${d.cvss}`;
    const ok = document.createElement("span"); ok.className = "finding__ok"; ok.textContent = CONSOLE_TXT.poc;
    top.append(pill, ok);
    const h = document.createElement("p"); h.className = "finding__title"; h.textContent = title;
    const poc = document.createElement("p"); poc.className = "finding__pocline"; poc.textContent = d.poc;
    f.append(top, h, poc);
    this.log.appendChild(f);
    const b = this.sev[d.sev];
    b.textContent = String(Number(b.textContent) + 1);
    b.parentElement.classList.remove("is-hit"); void b.offsetWidth; b.parentElement.classList.add("is-hit");
  }

  stamp() {
    const s = Math.floor((performance.now() - this.t0) / 1000);
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  async play(key) {
    const id = ++this.run;
    const c = CAMPAIGNS[key] || CAMPAIGNS.ecommerce;
    this.el.dataset.console = key;
    this.reset(c);

    if (REDUCED) {
      for (const [, kind, agent, text, d] of c.steps) {
        if (kind === "find") this.finding(d, text); else this.line(kind, agent, text, "--:--");
      }
      return;
    }
    try {
      for (;;) {
        for (const [delay, kind, agent, text, d] of c.steps) {
          await this.wait(delay, id);
          if (kind === "find") {
            this.line("find", agent, CONSOLE_TXT.found, this.stamp());
            await this.wait(350, id);
            this.finding(d, text);
          } else {
            this.line(kind, agent, text, this.stamp());
          }
        }
        this.agents.textContent = CONSOLE_TXT.done;
        await this.wait(6000, id);
        this.log.style.transition = "opacity .5s";
        this.log.style.opacity = "0";
        await this.wait(550, id);
        this.reset(c);
        this.log.style.opacity = "1";
      }
    } catch { /* riproduzione interrotta (cambio scenario) */ }
  }
}

function initConsoles() {
  $$("[data-console]").forEach((el) => {
    const demo = new ConsoleDemo(el);
    if (el.closest(".sectors__demo")) {
      const tabs = $$("[data-sector-tabs] [role=tab]");
      tabs.forEach((tab, i) => {
        tab.addEventListener("click", () => {
          tabs.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
          demo.started = true;
          demo.play(tab.dataset.sector);
        });
        tab.addEventListener("keydown", (e) => {
          const dir = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
          if (!dir) return;
          e.preventDefault();
          const next = tabs[(i + dir + tabs.length) % tabs.length];
          next.focus(); next.click();
        });
      });
    }
  });
}

/* --------------------------------------------------------------------------
   Terminale del perimetro di test
   -------------------------------------------------------------------------- */
const TERM = L({
  it: {
    esterno: { hint: "Perimetro del test · dall'esterno", out: ["autorizzazione firmata", "dominio verificato (record DNS)", "6 agenti avviati nella finestra concordata"] },
    login: { hint: "Perimetro del test · con login", out: ["autorizzazione firmata", "utenti di test ricevuti", "7 agenti avviati su 2 ruoli"] },
    codice: { hint: "Perimetro del test · codice sorgente", out: ["accesso in sola lettura al repository", "analisi del codice + test sull'app in staging", "test collegati alle pull request"] },
  },
  en: {
    esterno: { hint: "Test scope · from the outside", out: ["authorisation signed", "domain verified (DNS record)", "6 agents started in the agreed window"] },
    login: { hint: "Test scope · with login", out: ["authorisation signed", "test users received", "7 agents started on 2 roles"] },
    codice: { hint: "Test scope · source code", out: ["read-only access to the repository", "code analysis + tests on the staging app", "tests linked to pull requests"] },
  },
  ro: {
    esterno: { hint: "Perimetrul testului · din exterior", out: ["autorizare semnată", "domeniu verificat (înregistrare DNS)", "6 agenți porniți în intervalul stabilit"] },
    login: { hint: "Perimetrul testului · cu login", out: ["autorizare semnată", "utilizatori de test primiți", "7 agenți porniți pe 2 roluri"] },
    codice: { hint: "Perimetrul testului · cod sursă", out: ["acces doar în citire la repository", "analiza codului + teste pe aplicația din staging", "teste legate de pull request-uri"] },
  },
  de: {
    esterno: { hint: "Testumfang · von außen", out: ["Beauftragung unterschrieben", "Domain verifiziert (DNS-Eintrag)", "6 Agenten im vereinbarten Zeitfenster gestartet"] },
    login: { hint: "Testumfang · mit Login", out: ["Beauftragung unterschrieben", "Testnutzer erhalten", "7 Agenten auf 2 Rollen gestartet"] },
    codice: { hint: "Testumfang · Quellcode", out: ["Lesezugriff auf das Repository", "Codeanalyse + Tests auf der Staging-App", "Tests mit Pull Requests verknüpft"] },
  },
});

function highlight(code, text) {
  code.replaceChildren();
  text.split("\n").forEach((row, i) => {
    if (i) code.append(document.createTextNode("\n"));
    const m = row.match(/^(\s*[\p{L}\w-]+:)(.*)$/u);
    if (!m) { code.append(document.createTextNode(row)); return; }
    const k = document.createElement("span"); k.className = "t-tag"; k.textContent = m[1];
    const v = document.createElement("span"); v.className = "t-str"; v.textContent = m[2];
    code.append(k, v);
  });
}

function initTerminal() {
  const term = $("[data-terminal]");
  if (!term) return;
  const code = $("[data-term-code]", term);
  const hint = $("[data-term-hint]", term);
  const out = $("[data-term-out]", term);
  const tabs = $$("[role=tab]", term);
  let current = "esterno", run = 0, visible = false;
  const src = (k) => $(`[data-term-src="${k}"]`, term).dataset.text.trim();

  async function play(key) {
    const id = ++run;
    current = key;
    const text = src(key);
    const cfg = TERM[key];
    hint.textContent = cfg.hint;
    out.replaceChildren();
    code.textContent = "";
    if (REDUCED) { highlight(code, text); cfg.out.forEach((l) => addLine(l)); return; }
    for (let i = 1; i <= text.length; i++) {
      if (id !== run) return;
      code.textContent = text.slice(0, i);
      await sleep(text[i - 1] === "\n" ? 160 : 18);
    }
    highlight(code, text);
    for (const l of cfg.out) {
      await sleep(420);
      if (id !== run) return;
      addLine(l);
    }
  }
  function addLine(l) {
    const p = document.createElement("p");
    const b = document.createElement("b"); b.textContent = "✓ ";
    p.append(b, document.createTextNode(l));
    out.appendChild(p);
  }

  tabs.forEach((t) => t.addEventListener("click", () => {
    tabs.forEach((x) => x.setAttribute("aria-selected", String(x === t)));
    play(t.dataset.tab);
  }));
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !visible) { visible = true; play(current); }
  }, { threshold: 0.35 }).observe(term);
}

/* Linea di avanzamento dei passaggi */
function initSteps() {
  const steps = $("[data-steps]");
  if (!steps) return;
  const items = $$(".step", steps);
  let ticking = false;
  const update = () => {
    ticking = false;
    const r = steps.getBoundingClientRect();
    const p = clamp((innerHeight * 0.72 - r.top) / (r.height * 0.9), 0, 1);
    steps.style.setProperty("--p", p.toFixed(3));
    const desktop = innerWidth > 980;
    items.forEach((it, i) => {
      const lit = desktop ? p >= i / (items.length - 1) - 0.02 : it.getBoundingClientRect().top < innerHeight * 0.7;
      it.classList.toggle("is-lit", REDUCED || lit);
    });
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", update);
  update();
}

/* --------------------------------------------------------------------------
   Preselezione dal link: /contatti?servizio=completo&tipo=agenzia#richiesta
   -------------------------------------------------------------------------- */
function initPrefill() {
  const form = $("[data-request-form]");
  if (!form) return;
  const q = new URLSearchParams(location.search);
  const set = (name, value) => {
    const el = form.elements[name];
    if (el && value && [...el.options].some((o) => o.value === value)) el.value = value;
  };
  set("servizio", q.get("servizio"));
  set("tipo", q.get("tipo"));
  if (location.hash === "#richiesta" && matchMedia("(hover: hover)").matches) {
    setTimeout(() => $("#f-nome")?.focus({ preventScroll: true }), 600);
  }
}

/* --------------------------------------------------------------------------
   Modulo di richiesta
   -------------------------------------------------------------------------- */
function initForm() {
  const form = $("[data-request-form]");
  if (!form) return;
  const status = $("[data-form-status]", form);
  const submit = $("[data-submit]", form);
  const label = $("[data-submit-label]", form);
  const done = $("[data-form-done]", form);

  const setError = (name, msg) => {
    const err = $(`#e-${name}`, form);
    const input = form.elements[name];
    const field = input?.closest(".field");
    field?.classList.toggle("is-invalid", !!msg);
    if (err) err.textContent = msg || "";
    if (input) {
      if (msg) { input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", `e-${name}`); }
      else { input.removeAttribute("aria-invalid"); input.removeAttribute("aria-describedby"); }
    }
  };

  const MSG = L({
    it: {
      nome: "Inserisci nome e cognome.", azienda: "Inserisci il nome dell'azienda.", email: "Inserisci un indirizzo email valido.",
      telefono: "Il numero può contenere solo cifre, spazi e +.", target: "Inserisci l'indirizzo da testare, es. www.tuosito.it",
      tipo: "Seleziona il tipo di sistema.",
      autorizzazione: "Possiamo testare solo sistemi di cui sei titolare o per cui hai l'autorizzazione del titolare.",
      privacy: "Per inviare la richiesta serve il consenso all'informativa.",
      check: "Controlla i campi evidenziati.", sending: "Invio in corso…", send: "Invia richiesta",
      error: "Si è verificato un errore. Riprova.", offline: "Connessione non riuscita. Riprova o scrivici a hello@core829.net.",
    },
    en: {
      nome: "Enter your full name.", azienda: "Enter your company name.", email: "Enter a valid email address.",
      telefono: "The number can only contain digits, spaces and +.", target: "Enter the address to test, e.g. www.yoursite.com",
      tipo: "Select the type of system.",
      autorizzazione: "We can only test systems you own or are authorised by the owner to have tested.",
      privacy: "To send the request you need to accept the privacy notice.",
      check: "Check the highlighted fields.", sending: "Sending…", send: "Send request",
      error: "Something went wrong. Please try again.", offline: "Connection failed. Try again or email us at hello@core829.net.",
    },
    ro: {
      nome: "Introdu numele și prenumele.", azienda: "Introdu numele companiei.", email: "Introdu o adresă de email validă.",
      telefono: "Numărul poate conține doar cifre, spații și +.", target: "Introdu adresa de testat, de ex. www.siteultau.ro",
      tipo: "Selectează tipul de sistem.",
      autorizzazione: "Putem testa doar sisteme pe care le deții sau pentru care ai autorizarea titularului.",
      privacy: "Pentru a trimite cererea trebuie să accepți informarea privind confidențialitatea.",
      check: "Verifică câmpurile evidențiate.", sending: "Se trimite…", send: "Trimite cererea",
      error: "A apărut o eroare. Încearcă din nou.", offline: "Conexiune eșuată. Încearcă din nou sau scrie-ne la hello@core829.net.",
    },
    de: {
      nome: "Bitte Vor- und Nachnamen eingeben.", azienda: "Bitte den Firmennamen eingeben.", email: "Bitte eine gültige E-Mail-Adresse eingeben.",
      telefono: "Die Nummer darf nur Ziffern, Leerzeichen und + enthalten.", target: "Bitte die zu testende Adresse eingeben, z. B. www.ihreseite.de",
      tipo: "Bitte die Art des Systems auswählen.",
      autorizzazione: "Wir testen nur Systeme, deren Inhaber Sie sind oder für die Sie die Erlaubnis des Inhabers haben.",
      privacy: "Zum Senden der Anfrage ist die Zustimmung zur Datenschutzerklärung nötig.",
      check: "Bitte die markierten Felder prüfen.", sending: "Wird gesendet…", send: "Anfrage senden",
      error: "Ein Fehler ist aufgetreten. Bitte erneut versuchen.", offline: "Verbindung fehlgeschlagen. Bitte erneut versuchen oder an hello@core829.net schreiben.",
    },
  });

  const RULES = {
    nome: (v) => (v.trim().length < 2 ? MSG.nome : ""),
    azienda: (v) => (v.trim().length < 2 ? MSG.azienda : ""),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : MSG.email),
    telefono: (v) => (v && !/^[\d\s+().\-/]+$/.test(v) ? MSG.telefono : ""),
    target: (v) => (/^(https?:\/\/)?[\w.-]+\.[a-z]{2,}(:\d+)?([/?#].*)?$/i.test(v.trim()) ? "" : MSG.target),
    tipo: (v) => (v ? "" : MSG.tipo),
  };

  const CHECKS = { autorizzazione: MSG.autorizzazione, privacy: MSG.privacy };
  const FIELDS = [...Object.keys(RULES), ...Object.keys(CHECKS)];

  const validateField = (name) => {
    if (CHECKS[name]) {
      const msg = form.elements[name].checked ? "" : CHECKS[name];
      setError(name, msg);
      return !msg;
    }
    const rule = RULES[name];
    if (!rule) return true;
    const msg = rule(form.elements[name].value);
    setError(name, msg);
    return !msg;
  };

  FIELDS.forEach((name) => {
    const el = form.elements[name];
    el?.addEventListener("blur", () => { if (el.value || el.closest(".field").classList.contains("is-invalid")) validateField(name); });
    el?.addEventListener("change", () => { if (el.closest(".field").classList.contains("is-invalid")) validateField(name); });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.textContent = "";
    status.classList.remove("is-error");
    const ok = FIELDS.map(validateField).every(Boolean);
    if (!ok) {
      status.textContent = MSG.check;
      status.classList.add("is-error");
      form.querySelector(".is-invalid input, .is-invalid select")?.focus();
      return;
    }

    const f = form.elements;
    const payload = {
      nome: f.nome.value, azienda: f.azienda.value, email: f.email.value, telefono: f.telefono.value,
      target: f.target.value, tipo: f.tipo.value, servizio: f.servizio.value, messaggio: f.messaggio.value,
      autorizzazione: f.autorizzazione.checked, privacy: f.privacy.checked, fax: f.fax.value, elapsed_ms: Math.round(performance.now() - T0),
      lang: LANG,
    };

    submit.classList.add("is-loading");
    submit.setAttribute("aria-busy", "true");
    label.textContent = MSG.sending;
    try {
      const res = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        done.hidden = false;
        done.focus();
        form.reset();
        return;
      }
      if (data.errors) Object.entries(data.errors).forEach(([k, m]) => setError(k, m));
      status.textContent = data.message || MSG.error;
      status.classList.add("is-error");
    } catch {
      status.textContent = MSG.offline;
      status.classList.add("is-error");
    } finally {
      submit.classList.remove("is-loading");
      submit.removeAttribute("aria-busy");
      label.textContent = MSG.send;
    }
  });
}

/* --------------------------------------------------------------------------
   Avvio: ogni modulo controlla da sé se la pagina contiene i suoi elementi
   -------------------------------------------------------------------------- */
initSmoothScroll();
initNav();
initScramble();
initCounters();
initReveal();
initClock();
initPointerFx();
initConstellation();
initConsoles();
initTerminal();
initSteps();
initPrefill();
initForm();

