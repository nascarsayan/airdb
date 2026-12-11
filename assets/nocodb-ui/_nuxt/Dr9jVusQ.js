import{o as e,t}from"./BCiCTKAo.js";import{Kg as n,Q_ as r,S_ as i,bl as a,fg as o,l_ as s,ov as c,pl as l,u_ as u,wl as d,xl as f,xm as p}from"./DQa5PHN2.js";import{A as m,C as h,Eo as g,Fi as _,Jc as v,Jo as y,es as b,ff as x,go as S,ko as C,t as w,x as T}from"./CXd3VF6g.js";import"./BvLRQabh.js";import{s as E}from"./C7IwfICA.js";import{b as ee}from"./CYTEzaHj.js";import{vt as D}from"./-QJ_4V5g.js";import{E as O,g as k}from"./By5wzu-D.js";import{t as A}from"./B8ARFcFk.js";var j=e(t(((e,t)=>{(e=>{var t=Object.defineProperty,n=Object.getOwnPropertyDescriptor,r=Object.getOwnPropertyNames,i=Object.prototype.hasOwnProperty,a=(e,n)=>{for(var r in n)t(e,r,{get:n[r],enumerable:!0})},o=(e,a,o,s)=>{if(a&&typeof a==`object`||typeof a==`function`)for(let c of r(a))!i.call(e,c)&&c!==o&&t(e,c,{get:()=>a[c],enumerable:!(s=n(a,c))||s.enumerable});return e},s=e=>o(t({},`__esModule`,{value:!0}),e),c=(e,t,n)=>new Promise((r,i)=>{var a=e=>{try{s(n.next(e))}catch(e){i(e)}},o=e=>{try{s(n.throw(e))}catch(e){i(e)}},s=e=>e.done?r(e.value):Promise.resolve(e.value).then(a,o);s((n=n.apply(e,t)).next())}),l={};a(l,{analyzeMetafile:()=>ge,analyzeMetafileSync:()=>be,build:()=>fe,buildSync:()=>_e,context:()=>pe,default:()=>De,formatMessages:()=>he,formatMessagesSync:()=>ye,initialize:()=>Te,stop:()=>xe,transform:()=>me,transformSync:()=>ve,version:()=>de}),e.exports=s(l);function u(e){let t=e=>{if(e===null)n.write8(0);else if(typeof e==`boolean`)n.write8(1),n.write8(+e);else if(typeof e==`number`)n.write8(2),n.write32(e|0);else if(typeof e==`string`)n.write8(3),n.write(p(e));else if(e instanceof Uint8Array)n.write8(4),n.write(e);else if(e instanceof Array){n.write8(5),n.write32(e.length);for(let n of e)t(n)}else{let r=Object.keys(e);n.write8(6),n.write32(r.length);for(let i of r)n.write(p(i)),t(e[i])}},n=new f;return n.write32(0),n.write32(e.id<<1|!e.isRequest),t(e.value),_(n.buf,n.len-4,0),n.buf.subarray(0,n.len)}function d(e){let t=()=>{switch(n.read8()){case 0:return null;case 1:return!!n.read8();case 2:return n.read32();case 3:return m(n.read());case 4:return n.read();case 5:{let e=n.read32(),r=[];for(let n=0;n<e;n++)r.push(t());return r}case 6:{let e=n.read32(),r={};for(let i=0;i<e;i++)r[m(n.read())]=t();return r}default:throw Error(`Invalid packet`)}},n=new f(e),r=n.read32(),i=!(r&1);r>>>=1;let a=t();if(n.ptr!==e.length)throw Error(`Invalid packet`);return{id:r,isRequest:i,value:a}}var f=class{constructor(e=new Uint8Array(1024)){this.buf=e,this.len=0,this.ptr=0}_write(e){if(this.len+e>this.buf.length){let t=new Uint8Array((this.len+e)*2);t.set(this.buf),this.buf=t}return this.len+=e,this.len-e}write8(e){let t=this._write(1);this.buf[t]=e}write32(e){let t=this._write(4);_(this.buf,e,t)}write(e){let t=this._write(4+e.length);_(this.buf,e.length,t),this.buf.set(e,t+4)}_read(e){if(this.ptr+e>this.buf.length)throw Error(`Invalid packet`);return this.ptr+=e,this.ptr-e}read8(){return this.buf[this._read(1)]}read32(){return g(this.buf,this._read(4))}read(){let e=this.read32(),t=new Uint8Array(e),n=this._read(t.length);return t.set(this.buf.subarray(n,n+e)),t}},p,m,h;if(typeof TextEncoder<`u`&&typeof TextDecoder<`u`){let e=new TextEncoder,t=new TextDecoder;p=t=>e.encode(t),m=e=>t.decode(e),h=`new TextEncoder().encode("")`}else if(typeof Buffer<`u`)p=e=>Buffer.from(e),m=e=>{let{buffer:t,byteOffset:n,byteLength:r}=e;return Buffer.from(t,n,r).toString()},h=`Buffer.from("")`;else throw Error(`No UTF-8 codec found`);if(!(p(``)instanceof Uint8Array))throw Error(`Invariant violation: "${h} instanceof Uint8Array" is incorrectly false

This indicates that your JavaScript environment is broken. You cannot use
esbuild in this environment because esbuild relies on this invariant. This
is not a problem with esbuild. You need to fix your environment instead.
`);function g(e,t){return e[t++]|e[t++]<<8|e[t++]<<16|e[t++]<<24}function _(e,t,n){e[n++]=t,e[n++]=t>>8,e[n++]=t>>16,e[n++]=t>>24}var v=JSON.stringify,y=`warning`,b=`silent`;function x(e,t){let n=[];for(let r of e){if(V(r,t),r.indexOf(`,`)>=0)throw Error(`Invalid ${t}: ${r}`);n.push(r)}return n.join(`,`)}var S=()=>null,C=e=>typeof e==`boolean`?null:`a boolean`,w=e=>typeof e==`string`?null:`a string`,T=e=>e instanceof RegExp?null:`a RegExp object`,E=e=>typeof e==`number`&&e===(e|0)?null:`an integer`,ee=e=>typeof e==`number`&&e===(e|0)&&e>=0&&e<=65535?null:`a valid port number`,D=e=>typeof e==`function`?null:`a function`,O=e=>Array.isArray(e)?null:`an array`,k=e=>Array.isArray(e)&&e.every(e=>typeof e==`string`)?null:`an array of strings`,A=e=>typeof e==`object`&&e&&!Array.isArray(e)?null:`an object`,j=e=>typeof e==`object`&&e?null:`an array or an object`,M=e=>e instanceof WebAssembly.Module?null:`a WebAssembly.Module`,N=e=>typeof e==`object`&&!Array.isArray(e)?null:`an object or null`,P=e=>typeof e==`string`||typeof e==`boolean`?null:`a string or a boolean`,F=e=>typeof e==`string`||typeof e==`object`&&e&&!Array.isArray(e)?null:`a string or an object`,te=e=>typeof e==`string`||Array.isArray(e)&&e.every(e=>typeof e==`string`)?null:`a string or an array of strings`,ne=e=>typeof e==`string`||e instanceof Uint8Array?null:`a string or a Uint8Array`,I=e=>typeof e==`string`||e instanceof URL?null:`a string or a URL`;function L(e,t,n,r){let i=e[n];if(t[n+``]=!0,i===void 0)return;let a=r(i);if(a!==null)throw Error(`${v(n)} must be ${a}`);return i}function R(e,t,n){for(let r in e)if(!(r in t))throw Error(`Invalid option ${n}: ${v(r)}`)}function re(e){let t=Object.create(null),n=L(e,t,`wasmURL`,I),r=L(e,t,`wasmModule`,M),i=L(e,t,`worker`,C);return R(e,t,`in initialize() call`),{wasmURL:n,wasmModule:r,worker:i}}function z(e){let t;if(e!==void 0){t=Object.create(null);for(let n in e){let r=e[n];if(typeof r==`string`||r===!1)t[n]=r;else throw Error(`Expected ${v(n)} in mangle cache to map to either a string or false`)}}return t}function B(e,t,n,r,i){let a=L(t,n,`color`,C),o=L(t,n,`logLevel`,w),s=L(t,n,`logLimit`,E);a===void 0?r&&e.push(`--color=true`):e.push(`--color=${a}`),e.push(`--log-level=${o||i}`),e.push(`--log-limit=${s||0}`)}function V(e,t,n){if(typeof e!=`string`)throw Error(`Expected value for ${t}${n===void 0?``:` `+v(n)} to be a string, got ${typeof e} instead`);return e}function H(e,t,n){let r=L(t,n,`legalComments`,w),i=L(t,n,`sourceRoot`,w),a=L(t,n,`sourcesContent`,C),o=L(t,n,`target`,te),s=L(t,n,`format`,w),c=L(t,n,`globalName`,w),l=L(t,n,`mangleProps`,T),u=L(t,n,`reserveProps`,T),d=L(t,n,`mangleQuoted`,C),f=L(t,n,`minify`,C),p=L(t,n,`minifySyntax`,C),m=L(t,n,`minifyWhitespace`,C),h=L(t,n,`minifyIdentifiers`,C),g=L(t,n,`lineLimit`,E),_=L(t,n,`drop`,k),y=L(t,n,`dropLabels`,k),b=L(t,n,`charset`,w),S=L(t,n,`treeShaking`,C),ee=L(t,n,`ignoreAnnotations`,C),D=L(t,n,`jsx`,w),O=L(t,n,`jsxFactory`,w),j=L(t,n,`jsxFragment`,w),M=L(t,n,`jsxImportSource`,w),N=L(t,n,`jsxDev`,C),P=L(t,n,`jsxSideEffects`,C),ne=L(t,n,`define`,A),I=L(t,n,`logOverride`,A),R=L(t,n,`supported`,A),re=L(t,n,`pure`,k),z=L(t,n,`keepNames`,C),B=L(t,n,`platform`,w),H=L(t,n,`tsconfigRaw`,F),U=L(t,n,`absPaths`,k);if(r&&e.push(`--legal-comments=${r}`),i!==void 0&&e.push(`--source-root=${i}`),a!==void 0&&e.push(`--sources-content=${a}`),o&&e.push(`--target=${x(Array.isArray(o)?o:[o],`target`)}`),s&&e.push(`--format=${s}`),c&&e.push(`--global-name=${c}`),B&&e.push(`--platform=${B}`),H&&e.push(`--tsconfig-raw=${typeof H==`string`?H:JSON.stringify(H)}`),f&&e.push(`--minify`),p&&e.push(`--minify-syntax`),m&&e.push(`--minify-whitespace`),h&&e.push(`--minify-identifiers`),g&&e.push(`--line-limit=${g}`),b&&e.push(`--charset=${b}`),S!==void 0&&e.push(`--tree-shaking=${S}`),ee&&e.push(`--ignore-annotations`),_)for(let t of _)e.push(`--drop:${V(t,`drop`)}`);if(y&&e.push(`--drop-labels=${x(y,`drop label`)}`),U&&e.push(`--abs-paths=${x(U,`abs paths`)}`),l&&e.push(`--mangle-props=${ue(l)}`),u&&e.push(`--reserve-props=${ue(u)}`),d!==void 0&&e.push(`--mangle-quoted=${d}`),D&&e.push(`--jsx=${D}`),O&&e.push(`--jsx-factory=${O}`),j&&e.push(`--jsx-fragment=${j}`),M&&e.push(`--jsx-import-source=${M}`),N&&e.push(`--jsx-dev`),P&&e.push(`--jsx-side-effects`),ne)for(let t in ne){if(t.indexOf(`=`)>=0)throw Error(`Invalid define: ${t}`);e.push(`--define:${t}=${V(ne[t],`define`,t)}`)}if(I)for(let t in I){if(t.indexOf(`=`)>=0)throw Error(`Invalid log override: ${t}`);e.push(`--log-override:${t}=${V(I[t],`log override`,t)}`)}if(R)for(let t in R){if(t.indexOf(`=`)>=0)throw Error(`Invalid supported: ${t}`);let n=R[t];if(typeof n!=`boolean`)throw Error(`Expected value for supported ${v(t)} to be a boolean, got ${typeof n} instead`);e.push(`--supported:${t}=${n}`)}if(re)for(let t of re)e.push(`--pure:${V(t,`pure`)}`);z&&e.push(`--keep-names`)}function U(e,t,n,r,i){let a=[],o=[],s=Object.create(null),c=null,l=null;B(a,t,s,n,r),H(a,t,s);let u=L(t,s,`sourcemap`,P),d=L(t,s,`bundle`,C),f=L(t,s,`splitting`,C),m=L(t,s,`preserveSymlinks`,C),h=L(t,s,`metafile`,C),g=L(t,s,`outfile`,w),_=L(t,s,`outdir`,w),v=L(t,s,`outbase`,w),y=L(t,s,`tsconfig`,w),b=L(t,s,`resolveExtensions`,k),S=L(t,s,`nodePaths`,k),T=L(t,s,`mainFields`,k),E=L(t,s,`conditions`,k),ee=L(t,s,`external`,k),D=L(t,s,`packages`,w),O=L(t,s,`alias`,A),M=L(t,s,`loader`,A),N=L(t,s,`outExtension`,A),F=L(t,s,`publicPath`,w),te=L(t,s,`entryNames`,w),I=L(t,s,`chunkNames`,w),re=L(t,s,`assetNames`,w),U=L(t,s,`inject`,k),W=L(t,s,`banner`,A),ie=L(t,s,`footer`,A),G=L(t,s,`entryPoints`,j),ae=L(t,s,`absWorkingDir`,w),K=L(t,s,`stdin`,A),q=L(t,s,`write`,C)??i,J=L(t,s,`allowOverwrite`,C),Y=L(t,s,`mangleCache`,A);if(s.plugins=!0,R(t,s,`in ${e}() call`),u&&a.push(`--sourcemap${u===!0?``:`=${u}`}`),d&&a.push(`--bundle`),J&&a.push(`--allow-overwrite`),f&&a.push(`--splitting`),m&&a.push(`--preserve-symlinks`),h&&a.push(`--metafile`),g&&a.push(`--outfile=${g}`),_&&a.push(`--outdir=${_}`),v&&a.push(`--outbase=${v}`),y&&a.push(`--tsconfig=${y}`),D&&a.push(`--packages=${D}`),b&&a.push(`--resolve-extensions=${x(b,`resolve extension`)}`),F&&a.push(`--public-path=${F}`),te&&a.push(`--entry-names=${te}`),I&&a.push(`--chunk-names=${I}`),re&&a.push(`--asset-names=${re}`),T&&a.push(`--main-fields=${x(T,`main field`)}`),E&&a.push(`--conditions=${x(E,`condition`)}`),ee)for(let e of ee)a.push(`--external:${V(e,`external`)}`);if(O)for(let e in O){if(e.indexOf(`=`)>=0)throw Error(`Invalid package name in alias: ${e}`);a.push(`--alias:${e}=${V(O[e],`alias`,e)}`)}if(W)for(let e in W){if(e.indexOf(`=`)>=0)throw Error(`Invalid banner file type: ${e}`);a.push(`--banner:${e}=${V(W[e],`banner`,e)}`)}if(ie)for(let e in ie){if(e.indexOf(`=`)>=0)throw Error(`Invalid footer file type: ${e}`);a.push(`--footer:${e}=${V(ie[e],`footer`,e)}`)}if(U)for(let e of U)a.push(`--inject:${V(e,`inject`)}`);if(M)for(let e in M){if(e.indexOf(`=`)>=0)throw Error(`Invalid loader extension: ${e}`);a.push(`--loader:${e}=${V(M[e],`loader`,e)}`)}if(N)for(let e in N){if(e.indexOf(`=`)>=0)throw Error(`Invalid out extension: ${e}`);a.push(`--out-extension:${e}=${V(N[e],`out extension`,e)}`)}if(G){if(Array.isArray(G))for(let e=0,t=G.length;e<t;e++){let t=G[e];if(typeof t==`object`&&t){let n=Object.create(null),r=L(t,n,`in`,w),i=L(t,n,`out`,w);if(R(t,n,`in entry point at index `+e),r===void 0)throw Error(`Missing property "in" for entry point at index `+e);if(i===void 0)throw Error(`Missing property "out" for entry point at index `+e);o.push([i,r])}else o.push([``,V(t,`entry point at index `+e)])}else for(let e in G)o.push([e,V(G[e],`entry point`,e)])}if(K){let e=Object.create(null),t=L(K,e,`contents`,ne),n=L(K,e,`resolveDir`,w),r=L(K,e,`sourcefile`,w),i=L(K,e,`loader`,w);R(K,e,`in "stdin" object`),r&&a.push(`--sourcefile=${r}`),i&&a.push(`--loader=${i}`),n&&(l=n),typeof t==`string`?c=p(t):t instanceof Uint8Array&&(c=t)}let X=[];if(S)for(let e of S)e+=``,X.push(e);return{entries:o,flags:a,write:q,stdinContents:c,stdinResolveDir:l,absWorkingDir:ae,nodePaths:X,mangleCache:z(Y)}}function W(e,t,n,r){let i=[],a=Object.create(null);B(i,t,a,n,r),H(i,t,a);let o=L(t,a,`sourcemap`,P),s=L(t,a,`sourcefile`,w),c=L(t,a,`loader`,w),l=L(t,a,`banner`,w),u=L(t,a,`footer`,w),d=L(t,a,`mangleCache`,A);return R(t,a,`in ${e}() call`),o&&i.push(`--sourcemap=${o===!0?`external`:o}`),s&&i.push(`--sourcefile=${s}`),c&&i.push(`--loader=${c}`),l&&i.push(`--banner=${l}`),u&&i.push(`--footer=${u}`),{flags:i,mangleCache:z(d)}}function ie(e){let t={},n={didClose:!1,reason:``},r={},i=0,a=0,o=new Uint8Array(16384),s=0,l=e=>{let t=s+e.length;if(t>o.length){let e=new Uint8Array(t*2);e.set(o),o=e}o.set(e,s),s+=e.length;let n=0;for(;n+4<=s;){let e=g(o,n);if(n+4+e>s)break;n+=4,x(o.subarray(n,n+e)),n+=e}n>0&&(o.copyWithin(0,n,s),s-=n)},f=e=>{n.didClose=!0,e&&(n.reason=`: `+(e.message||e));let t=`The service was stopped`+n.reason;for(let e in r)r[e](t,null);r={}},m=(t,a,o)=>{if(n.didClose)return o(`The service is no longer running`+n.reason,null);let s=i++;r[s]=(e,n)=>{try{o(e,n)}finally{t&&t.unref()}},t&&t.ref(),e.writeToStdin(u({id:s,isRequest:!0,value:a}))},h=(t,r)=>{if(n.didClose)throw Error(`The service is no longer running`+n.reason);e.writeToStdin(u({id:t,isRequest:!1,value:r}))},_=(n,r)=>c(null,null,function*(){try{if(r.command===`ping`){h(n,{});return}if(typeof r.key==`number`){let e=t[r.key];if(!e)return;let i=e[r.command];if(i){yield i(n,r);return}}throw Error(`Invalid command: `+r.command)}catch(t){let r=[J(t,e,null,void 0,``)];try{h(n,{errors:r})}catch{}}}),y=!0,x=e=>{if(y){y=!1;let t=String.fromCharCode(...e);if(t!==`0.27.2`)throw Error(`Cannot start service: Host version "0.27.2" does not match binary version ${v(t)}`);return}let t=d(e);if(t.isRequest)_(t.id,t.value);else{let e=r[t.id];delete r[t.id],t.value.error?e(t.value.error,{}):e(null,t.value)}};return{readFromStdout:l,afterClose:f,service:{buildOrContext:({callName:n,refs:r,options:i,isTTY:o,defaultWD:s,callback:c})=>{let l=0,u=a++,d={},f={ref(){++l===1&&r&&r.ref()},unref(){--l===0&&(delete t[u],r&&r.unref())}};t[u]=d,f.ref(),G(n,u,m,h,f,e,d,i,o,s,(e,t)=>{try{c(e,t)}finally{f.unref()}})},transform:({callName:t,refs:n,input:r,options:i,isTTY:a,fs:o,callback:s})=>{let c=K(),l=l=>{try{if(typeof r!=`string`&&!(r instanceof Uint8Array))throw Error(`The input to "transform" must be a string or a Uint8Array`);let{flags:e,mangleCache:u}=W(t,i,a,b),d={command:`transform`,flags:e,inputFS:l!==null,input:l===null?typeof r==`string`?p(r):r:p(l)};u&&(d.mangleCache=u),m(n,d,(e,t)=>{if(e)return s(Error(e),null);let n=Z(t.errors,c),r=Z(t.warnings,c),i=1,a=()=>{if(--i===0){let e={warnings:r,code:t.code,map:t.map,mangleCache:void 0,legalComments:void 0};`legalComments`in t&&(e.legalComments=t?.legalComments),t.mangleCache&&(e.mangleCache=t?.mangleCache),s(null,e)}};if(n.length>0)return s(X(`Transform failed`,n,r),null);t.codeFS&&(i++,o.readFile(t.code,(e,n)=>{e===null?(t.code=n,a()):s(e,null)})),t.mapFS&&(i++,o.readFile(t.map,(e,n)=>{e===null?(t.map=n,a()):s(e,null)})),a()})}catch(t){let r=[];try{B(r,i,{},a,b)}catch{}let o=J(t,e,c,void 0,``);m(n,{command:`error`,flags:r,error:o},()=>{o.detail=c.load(o.detail),s(X(`Transform failed`,[o],[]),null)})}};if((typeof r==`string`||r instanceof Uint8Array)&&r.length>1048576){let e=l;l=()=>o.writeFile(r,e)}l(null)},formatMessages:({callName:e,refs:t,messages:n,options:r,callback:i})=>{if(!r)throw Error(`Missing second argument in ${e}() call`);let a={},o=L(r,a,`kind`,w),s=L(r,a,`color`,C),c=L(r,a,`terminalWidth`,E);if(R(r,a,`in ${e}() call`),o===void 0)throw Error(`Missing "kind" in ${e}() call`);if(o!==`error`&&o!==`warning`)throw Error(`Expected "kind" to be "error" or "warning" in ${e}() call`);let l={command:`format-msgs`,messages:Q(n,`messages`,null,``,c),isWarning:o===`warning`};s!==void 0&&(l.color=s),c!==void 0&&(l.terminalWidth=c),m(t,l,(e,t)=>{if(e)return i(Error(e),null);i(null,t.messages)})},analyzeMetafile:({callName:e,refs:t,metafile:n,options:r,callback:i})=>{r===void 0&&(r={});let a={},o=L(r,a,`color`,C),s=L(r,a,`verbose`,C);R(r,a,`in ${e}() call`);let c={command:`analyze-metafile`,metafile:n};o!==void 0&&(c.color=o),s!==void 0&&(c.verbose=s),m(t,c,(e,t)=>{if(e)return i(Error(e),null);i(null,t.result)})}}}}function G(e,t,n,r,i,a,o,s,c,l,u){let d=K(),f=e===`context`,p=(e,t)=>{let r=[];try{B(r,s,{},c,y)}catch{}let o=J(e,a,d,void 0,t);n(i,{command:`error`,flags:r,error:o},()=>{o.detail=d.load(o.detail),u(X(f?`Context failed`:`Build failed`,[o],[]),null)})},h;if(typeof s==`object`){let e=s.plugins;if(e!==void 0){if(!Array.isArray(e))return p(Error(`"plugins" must be an array`),``);h=e}}if(h&&h.length>0){if(a.isSync)return p(Error(`Cannot use plugins in synchronous API calls`),``);ae(t,n,r,i,a,o,s,h,d).then(e=>{if(!e.ok)return p(e.error,e.pluginName);try{g(e.requestPlugins,e.runOnEndCallbacks,e.scheduleOnDisposeCallbacks)}catch(e){p(e,``)}},e=>p(e,``));return}try{g(null,(e,t)=>t([],[]),()=>{})}catch(e){p(e,``)}function g(p,h,g){let _=a.hasFS,{entries:v,flags:b,write:x,stdinContents:S,stdinResolveDir:C,absWorkingDir:T,nodePaths:O,mangleCache:k}=U(e,s,c,y,_);if(x&&!a.hasFS)throw Error(`The "write" option is unavailable in this environment`);let j={command:`build`,key:t,entries:v,flags:b,write:x,stdinContents:S,stdinResolveDir:C,absWorkingDir:T||l,nodePaths:O,context:f};p&&(j.plugins=p),k&&(j.mangleCache=k);let M=(e,t)=>{let n={errors:Z(e.errors,d),warnings:Z(e.warnings,d),outputFiles:void 0,metafile:void 0,mangleCache:void 0},r=n.errors.slice(),i=n.warnings.slice();e.outputFiles&&(n.outputFiles=e.outputFiles.map(le)),e.metafile&&(n.metafile=JSON.parse(e.metafile)),e.mangleCache&&(n.mangleCache=e.mangleCache),e.writeToStdout!==void 0&&console.log(m(e.writeToStdout).replace(/\n$/,``)),h(n,(e,a)=>{if(r.length>0||e.length>0)return t(X(`Build failed`,r.concat(e),i.concat(a)),null,e,a);t(null,n,e,a)})},N,P;f&&(o[`on-end`]=(e,t)=>new Promise(n=>{M(t,(t,i,a,o)=>{let s={errors:a,warnings:o};P&&P(t,i),N=void 0,P=void 0,r(e,s),n()})})),n(i,j,(e,s)=>{if(e)return u(Error(e),null);if(!f)return M(s,(e,t)=>(g(),u(e,t)));if(s.errors.length>0)return u(X(`Context failed`,s.errors,s.warnings),null);let c=!1;i.ref(),u(null,{rebuild:()=>(N||=new Promise((e,r)=>{let a;P=(t,n)=>{a||=()=>t?r(t):e(n)};let o=()=>{n(i,{command:`rebuild`,key:t},(e,t)=>{e?r(Error(e)):a?a():o()})};o()}),N),watch:(e={})=>new Promise((r,o)=>{if(!a.hasFS)throw Error(`Cannot use the "watch" API in this environment`);let s={},c=L(e,s,`delay`,E);R(e,s,`in watch() call`);let l={command:`watch`,key:t};c&&(l.delay=c),n(i,l,e=>{e?o(Error(e)):r(void 0)})}),serve:(e={})=>new Promise((s,c)=>{if(!a.hasFS)throw Error(`Cannot use the "serve" API in this environment`);let l={},u=L(e,l,`port`,ee),d=L(e,l,`host`,w),f=L(e,l,`servedir`,w),p=L(e,l,`keyfile`,w),m=L(e,l,`certfile`,w),h=L(e,l,`fallback`,w),g=L(e,l,`cors`,A),_=L(e,l,`onRequest`,D);R(e,l,`in serve() call`);let v={command:`serve`,key:t,onRequest:!!_};if(u!==void 0&&(v.port=u),d!==void 0&&(v.host=d),f!==void 0&&(v.servedir=f),p!==void 0&&(v.keyfile=p),m!==void 0&&(v.certfile=m),h!==void 0&&(v.fallback=h),g){let e={},t=L(g,e,`origin`,te);R(g,e,`on "cors" object`),Array.isArray(t)?v.corsOrigin=t:t!==void 0&&(v.corsOrigin=[t])}n(i,v,(e,t)=>{if(e)return c(Error(e));_&&(o[`serve-request`]=(e,t)=>{_(t.args),r(e,{})}),s(t)})}),cancel:()=>new Promise(e=>{if(c)return e();n(i,{command:`cancel`,key:t},()=>{e()})}),dispose:()=>new Promise(e=>{if(c)return e();c=!0,n(i,{command:`dispose`,key:t},()=>{e(),g(),i.unref()})})})})}}var ae=(e,t,n,r,i,a,o,s,l)=>c(null,null,function*(){let u=[],d=[],f={},m={},h=[],g=0,_=0,y=[],b=!1;s=[...s];for(let n of s){let a={};if(typeof n!=`object`)throw Error(`Plugin at index ${_} must be an object`);let s=L(n,a,`name`,w);if(typeof s!=`string`||s===``)throw Error(`Plugin at index ${_} is missing a name`);try{let c=L(n,a,`setup`,D);if(typeof c!=`function`)throw Error(`Plugin is missing a setup function`);R(n,a,`on plugin ${v(s)}`);let p={name:s,onStart:!1,onEnd:!1,onResolve:[],onLoad:[]};_++;let x=c({initialOptions:o,resolve:(n,i={})=>{if(!b)throw Error(`Cannot call "resolve" before plugin setup has completed`);if(typeof n!=`string`)throw Error(`The path to resolve must be a string`);let a=Object.create(null),o=L(i,a,`pluginName`,w),c=L(i,a,`importer`,w),u=L(i,a,`namespace`,w),d=L(i,a,`resolveDir`,w),f=L(i,a,`kind`,w),p=L(i,a,`pluginData`,S),m=L(i,a,`with`,A);return R(i,a,`in resolve() call`),new Promise((i,a)=>{let h={command:`resolve`,path:n,key:e,pluginName:s};if(o!=null&&(h.pluginName=o),c!=null&&(h.importer=c),u!=null&&(h.namespace=u),d!=null&&(h.resolveDir=d),f!=null)h.kind=f;else throw Error(`Must specify "kind" when calling "resolve"`);p!=null&&(h.pluginData=l.store(p)),m!=null&&(h.with=ce(m,`with`)),t(r,h,(e,t)=>{e===null?i({errors:Z(t.errors,l),warnings:Z(t.warnings,l),path:t.path,external:t.external,sideEffects:t.sideEffects,namespace:t.namespace,suffix:t.suffix,pluginData:l.load(t.pluginData)}):a(Error(e))})})},onStart(e){let t=q(Error(`This error came from the "onStart" callback registered here:`),i,`onStart`);u.push({name:s,callback:e,note:t}),p.onStart=!0},onEnd(e){let t=q(Error(`This error came from the "onEnd" callback registered here:`),i,`onEnd`);d.push({name:s,callback:e,note:t}),p.onEnd=!0},onResolve(e,t){let n=q(Error(`This error came from the "onResolve" callback registered here:`),i,`onResolve`),r={},a=L(e,r,`filter`,T),o=L(e,r,`namespace`,w);if(R(e,r,`in onResolve() call for plugin ${v(s)}`),a==null)throw Error(`onResolve() call is missing a filter`);let c=g++;f[c]={name:s,callback:t,note:n},p.onResolve.push({id:c,filter:ue(a),namespace:o||``})},onLoad(e,t){let n=q(Error(`This error came from the "onLoad" callback registered here:`),i,`onLoad`),r={},a=L(e,r,`filter`,T),o=L(e,r,`namespace`,w);if(R(e,r,`in onLoad() call for plugin ${v(s)}`),a==null)throw Error(`onLoad() call is missing a filter`);let c=g++;m[c]={name:s,callback:t,note:n},p.onLoad.push({id:c,filter:ue(a),namespace:o||``})},onDispose(e){h.push(e)},esbuild:i.esbuild});x&&(yield x),y.push(p)}catch(e){return{ok:!1,error:e,pluginName:s}}}a[`on-start`]=(e,t)=>c(null,null,function*(){l.clear();let t={errors:[],warnings:[]};yield Promise.all(u.map(e=>c(null,[e],function*({name:e,callback:n,note:r}){try{let r=yield n();if(r!=null){if(typeof r!=`object`)throw Error(`Expected onStart() callback in plugin ${v(e)} to return an object`);let n={},i=L(r,n,`errors`,O),a=L(r,n,`warnings`,O);R(r,n,`from onStart() callback in plugin ${v(e)}`),i!=null&&t.errors.push(...Q(i,`errors`,l,e,void 0)),a!=null&&t.warnings.push(...Q(a,`warnings`,l,e,void 0))}}catch(n){t.errors.push(J(n,i,l,r&&r(),e))}}))),n(e,t)}),a[`on-resolve`]=(e,t)=>c(null,null,function*(){let r={},a=``,o,s;for(let e of t.ids)try{({name:a,callback:o,note:s}=f[e]);let n=yield o({path:t.path,importer:t.importer,namespace:t.namespace,resolveDir:t.resolveDir,kind:t.kind,pluginData:l.load(t.pluginData),with:t.with});if(n!=null){if(typeof n!=`object`)throw Error(`Expected onResolve() callback in plugin ${v(a)} to return an object`);let t={},i=L(n,t,`pluginName`,w),o=L(n,t,`path`,w),s=L(n,t,`namespace`,w),c=L(n,t,`suffix`,w),u=L(n,t,`external`,C),d=L(n,t,`sideEffects`,C),f=L(n,t,`pluginData`,S),p=L(n,t,`errors`,O),m=L(n,t,`warnings`,O),h=L(n,t,`watchFiles`,k),g=L(n,t,`watchDirs`,k);R(n,t,`from onResolve() callback in plugin ${v(a)}`),r.id=e,i!=null&&(r.pluginName=i),o!=null&&(r.path=o),s!=null&&(r.namespace=s),c!=null&&(r.suffix=c),u!=null&&(r.external=u),d!=null&&(r.sideEffects=d),f!=null&&(r.pluginData=l.store(f)),p!=null&&(r.errors=Q(p,`errors`,l,a,void 0)),m!=null&&(r.warnings=Q(m,`warnings`,l,a,void 0)),h!=null&&(r.watchFiles=se(h,`watchFiles`)),g!=null&&(r.watchDirs=se(g,`watchDirs`));break}}catch(t){r={id:e,errors:[J(t,i,l,s&&s(),a)]};break}n(e,r)}),a[`on-load`]=(e,t)=>c(null,null,function*(){let r={},a=``,o,s;for(let e of t.ids)try{({name:a,callback:o,note:s}=m[e]);let n=yield o({path:t.path,namespace:t.namespace,suffix:t.suffix,pluginData:l.load(t.pluginData),with:t.with});if(n!=null){if(typeof n!=`object`)throw Error(`Expected onLoad() callback in plugin ${v(a)} to return an object`);let t={},i=L(n,t,`pluginName`,w),o=L(n,t,`contents`,ne),s=L(n,t,`resolveDir`,w),c=L(n,t,`pluginData`,S),u=L(n,t,`loader`,w),d=L(n,t,`errors`,O),f=L(n,t,`warnings`,O),m=L(n,t,`watchFiles`,k),h=L(n,t,`watchDirs`,k);R(n,t,`from onLoad() callback in plugin ${v(a)}`),r.id=e,i!=null&&(r.pluginName=i),o instanceof Uint8Array?r.contents=o:o!=null&&(r.contents=p(o)),s!=null&&(r.resolveDir=s),c!=null&&(r.pluginData=l.store(c)),u!=null&&(r.loader=u),d!=null&&(r.errors=Q(d,`errors`,l,a,void 0)),f!=null&&(r.warnings=Q(f,`warnings`,l,a,void 0)),m!=null&&(r.watchFiles=se(m,`watchFiles`)),h!=null&&(r.watchDirs=se(h,`watchDirs`));break}}catch(t){r={id:e,errors:[J(t,i,l,s&&s(),a)]};break}n(e,r)});let x=(e,t)=>t([],[]);return d.length>0&&(x=(e,t)=>{c(null,null,function*(){let n=[],r=[];for(let{name:t,callback:a,note:o}of d){let s,c;try{let n=yield a(e);if(n!=null){if(typeof n!=`object`)throw Error(`Expected onEnd() callback in plugin ${v(t)} to return an object`);let e={},r=L(n,e,`errors`,O),i=L(n,e,`warnings`,O);R(n,e,`from onEnd() callback in plugin ${v(t)}`),r!=null&&(s=Q(r,`errors`,l,t,void 0)),i!=null&&(c=Q(i,`warnings`,l,t,void 0))}}catch(e){s=[J(e,i,l,o&&o(),t)]}if(s){n.push(...s);try{e.errors.push(...s)}catch{}}if(c){r.push(...c);try{e.warnings.push(...c)}catch{}}}t(n,r)})}),b=!0,{ok:!0,requestPlugins:y,runOnEndCallbacks:x,scheduleOnDisposeCallbacks:()=>{for(let e of h)setTimeout(()=>e(),0)}}});function K(){let e=new Map,t=0;return{clear(){e.clear()},load(t){return e.get(t)},store(n){if(n===void 0)return-1;let r=t++;return e.set(r,n),r}}}function q(e,t,n){let r,i=!1;return()=>{if(i)return r;i=!0;try{let i=(e.stack+``).split(`
`);i.splice(1,1);let a=Y(t,i,n);if(a)return r={text:e.message,location:a},r}catch{}}}function J(e,t,n,r,i){let a=`Internal error`,o=null;try{a=(e&&e.message||e)+``}catch{}try{o=Y(t,(e.stack+``).split(`
`),``)}catch{}return{id:``,pluginName:i,text:a,location:o,notes:r?[r]:[],detail:n?n.store(e):-1}}function Y(e,t,n){let r=`    at `;if(e.readFileSync&&!t[0].startsWith(r)&&t[1].startsWith(r))for(let i=1;i<t.length;i++){let a=t[i];if(a.startsWith(r))for(a=a.slice(7);;){let r=/^(?:new |async )?\S+ \((.*)\)$/.exec(a);if(r)a=r[1];else if(r=/^eval at \S+ \((.*)\)(?:, \S+:\d+:\d+)?$/.exec(a),r)a=r[1];else{if(r=/^(\S+):(\d+):(\d+)$/.exec(a),r){let i;try{i=e.readFileSync(r[1],`utf8`)}catch{break}let a=i.split(/\r\n|\r|\n|\u2028|\u2029/)[r[2]-1]||``,o=r[3]-1,s=a.slice(o,o+n.length)===n?n.length:0;return{file:r[1],namespace:`file`,line:+r[2],column:p(a.slice(0,o)).length,length:p(a.slice(o,o+s)).length,lineText:a+`
`+t.slice(1).join(`
`),suggestion:``}}break}}}return null}function X(e,t,n){e+=t.length<1?``:` with ${t.length} error${t.length<2?``:`s`}:`+t.slice(0,6).map((e,t)=>{if(t===5)return`
...`;if(!e.location)return`
error: ${e.text}`;let{file:n,line:r,column:i}=e.location;return`
${n}:${r}:${i}: ERROR: ${e.pluginName?`[plugin: ${e.pluginName}] `:``}${e.text}`}).join(``);let r=Error(e);for(let[e,i]of[[`errors`,t],[`warnings`,n]])Object.defineProperty(r,e,{configurable:!0,enumerable:!0,get:()=>i,set:t=>Object.defineProperty(r,e,{configurable:!0,enumerable:!0,value:t})});return r}function Z(e,t){for(let n of e)n.detail=t.load(n.detail);return e}function oe(e,t,n){if(e==null)return null;let r={},i=L(e,r,`file`,w),a=L(e,r,`namespace`,w),o=L(e,r,`line`,E),s=L(e,r,`column`,E),c=L(e,r,`length`,E),l=L(e,r,`lineText`,w),u=L(e,r,`suggestion`,w);if(R(e,r,t),l){let e=l.slice(0,(s&&s>0?s:0)+(c&&c>0?c:0)+(n&&n>0?n:80));!/[\x7F-\uFFFF]/.test(e)&&!/\n/.test(l)&&(l=e)}return{file:i||``,namespace:a||``,line:o||0,column:s||0,length:c||0,lineText:l||``,suggestion:u||``}}function Q(e,t,n,r,i){let a=[],o=0;for(let s of e){let e={},c=L(s,e,`id`,w),l=L(s,e,`pluginName`,w),u=L(s,e,`text`,w),d=L(s,e,`location`,N),f=L(s,e,`notes`,O),p=L(s,e,`detail`,S),m=`in element ${o} of "${t}"`;R(s,e,m);let h=[];if(f)for(let e of f){let t={},n=L(e,t,`text`,w),r=L(e,t,`location`,N);R(e,t,m),h.push({text:n||``,location:oe(r,m,i)})}a.push({id:c||``,pluginName:l||r,text:u||``,location:oe(d,m,i),notes:h,detail:n?n.store(p):-1}),o++}return a}function se(e,t){let n=[];for(let r of e){if(typeof r!=`string`)throw Error(`${v(t)} must be an array of strings`);n.push(r)}return n}function ce(e,t){let n=Object.create(null);for(let r in e){let i=e[r];if(typeof i!=`string`)throw Error(`key ${v(r)} in object ${v(t)} must be a string`);n[r]=i}return n}function le({path:e,contents:t,hash:n}){let r=null;return{path:e,contents:t,hash:n,get text(){let e=this.contents;return(r===null||e!==t)&&(t=e,r=m(e)),r}}}function ue(e){let t=e.source;return e.flags&&(t=`(?${e.flags})${t}`),t}var de=`0.27.2`,fe=e=>we().build(e),pe=e=>we().context(e),me=(e,t)=>we().transform(e,t),he=(e,t)=>we().formatMessages(e,t),ge=(e,t)=>we().analyzeMetafile(e,t),_e=()=>{throw Error(`The "buildSync" API only works in node`)},ve=()=>{throw Error(`The "transformSync" API only works in node`)},ye=()=>{throw Error(`The "formatMessagesSync" API only works in node`)},be=()=>{throw Error(`The "analyzeMetafileSync" API only works in node`)},xe=()=>(Se&&Se(),Promise.resolve()),$,Se,Ce,we=()=>{if(Ce)return Ce;throw Error($?`You need to wait for the promise returned from "initialize" to be resolved before calling this`:`You need to call "initialize" before calling this`)},Te=e=>{e=re(e||{});let t=e.wasmURL,n=e.wasmModule,r=e.worker!==!1;if(!t&&!n)throw Error(`Must provide either the "wasmURL" option or the "wasmModule" option`);if($)throw Error(`Cannot call "initialize" more than once`);return $=Ee(t||``,n,r),$.catch(()=>{$=void 0}),$},Ee=(e,t,n)=>c(null,null,function*(){let r,i,a=new Promise(e=>i=e);if(n){let e=new Blob([`onmessage=((postMessage) => {
      // Copyright 2018 The Go Authors. All rights reserved.
      // Use of this source code is governed by a BSD-style
      // license that can be found in the LICENSE file.
      var __async = (__this, __arguments, generator) => {
        return new Promise((resolve, reject) => {
          var fulfilled = (value) => {
            try {
              step(generator.next(value));
            } catch (e) {
              reject(e);
            }
          };
          var rejected = (value) => {
            try {
              step(generator.throw(value));
            } catch (e) {
              reject(e);
            }
          };
          var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
          step((generator = generator.apply(__this, __arguments)).next());
        });
      };
      let onmessage;
      let globalThis = {};
      for (let o = self; o; o = Object.getPrototypeOf(o))
        for (let k of Object.getOwnPropertyNames(o))
          if (!(k in globalThis))
            Object.defineProperty(globalThis, k, { get: () => self[k] });
      "use strict";
      (() => {
        const enosys = () => {
          const err = new Error("not implemented");
          err.code = "ENOSYS";
          return err;
        };
        if (!globalThis.fs) {
          let outputBuf = "";
          globalThis.fs = {
            constants: { O_WRONLY: -1, O_RDWR: -1, O_CREAT: -1, O_TRUNC: -1, O_APPEND: -1, O_EXCL: -1, O_DIRECTORY: -1 },
            // unused
            writeSync(fd, buf) {
              outputBuf += decoder.decode(buf);
              const nl = outputBuf.lastIndexOf("\\n");
              if (nl != -1) {
                console.log(outputBuf.substring(0, nl));
                outputBuf = outputBuf.substring(nl + 1);
              }
              return buf.length;
            },
            write(fd, buf, offset, length, position, callback) {
              if (offset !== 0 || length !== buf.length || position !== null) {
                callback(enosys());
                return;
              }
              const n = this.writeSync(fd, buf);
              callback(null, n);
            },
            chmod(path, mode, callback) {
              callback(enosys());
            },
            chown(path, uid, gid, callback) {
              callback(enosys());
            },
            close(fd, callback) {
              callback(enosys());
            },
            fchmod(fd, mode, callback) {
              callback(enosys());
            },
            fchown(fd, uid, gid, callback) {
              callback(enosys());
            },
            fstat(fd, callback) {
              callback(enosys());
            },
            fsync(fd, callback) {
              callback(null);
            },
            ftruncate(fd, length, callback) {
              callback(enosys());
            },
            lchown(path, uid, gid, callback) {
              callback(enosys());
            },
            link(path, link, callback) {
              callback(enosys());
            },
            lstat(path, callback) {
              callback(enosys());
            },
            mkdir(path, perm, callback) {
              callback(enosys());
            },
            open(path, flags, mode, callback) {
              callback(enosys());
            },
            read(fd, buffer, offset, length, position, callback) {
              callback(enosys());
            },
            readdir(path, callback) {
              callback(enosys());
            },
            readlink(path, callback) {
              callback(enosys());
            },
            rename(from, to, callback) {
              callback(enosys());
            },
            rmdir(path, callback) {
              callback(enosys());
            },
            stat(path, callback) {
              callback(enosys());
            },
            symlink(path, link, callback) {
              callback(enosys());
            },
            truncate(path, length, callback) {
              callback(enosys());
            },
            unlink(path, callback) {
              callback(enosys());
            },
            utimes(path, atime, mtime, callback) {
              callback(enosys());
            }
          };
        }
        if (!globalThis.process) {
          globalThis.process = {
            getuid() {
              return -1;
            },
            getgid() {
              return -1;
            },
            geteuid() {
              return -1;
            },
            getegid() {
              return -1;
            },
            getgroups() {
              throw enosys();
            },
            pid: -1,
            ppid: -1,
            umask() {
              throw enosys();
            },
            cwd() {
              throw enosys();
            },
            chdir() {
              throw enosys();
            }
          };
        }
        if (!globalThis.path) {
          globalThis.path = {
            resolve(...pathSegments) {
              return pathSegments.join("/");
            }
          };
        }
        if (!globalThis.crypto) {
          throw new Error("globalThis.crypto is not available, polyfill required (crypto.getRandomValues only)");
        }
        if (!globalThis.performance) {
          throw new Error("globalThis.performance is not available, polyfill required (performance.now only)");
        }
        if (!globalThis.TextEncoder) {
          throw new Error("globalThis.TextEncoder is not available, polyfill required");
        }
        if (!globalThis.TextDecoder) {
          throw new Error("globalThis.TextDecoder is not available, polyfill required");
        }
        const encoder = new TextEncoder("utf-8");
        const decoder = new TextDecoder("utf-8");
        globalThis.Go = class {
          constructor() {
            this.argv = ["js"];
            this.env = {};
            this.exit = (code) => {
              if (code !== 0) {
                console.warn("exit code:", code);
              }
            };
            this._exitPromise = new Promise((resolve) => {
              this._resolveExitPromise = resolve;
            });
            this._pendingEvent = null;
            this._scheduledTimeouts = /* @__PURE__ */ new Map();
            this._nextCallbackTimeoutID = 1;
            const setInt64 = (addr, v) => {
              this.mem.setUint32(addr + 0, v, true);
              this.mem.setUint32(addr + 4, Math.floor(v / 4294967296), true);
            };
            const setInt32 = (addr, v) => {
              this.mem.setUint32(addr + 0, v, true);
            };
            const getInt64 = (addr) => {
              const low = this.mem.getUint32(addr + 0, true);
              const high = this.mem.getInt32(addr + 4, true);
              return low + high * 4294967296;
            };
            const loadValue = (addr) => {
              const f = this.mem.getFloat64(addr, true);
              if (f === 0) {
                return void 0;
              }
              if (!isNaN(f)) {
                return f;
              }
              const id = this.mem.getUint32(addr, true);
              return this._values[id];
            };
            const storeValue = (addr, v) => {
              const nanHead = 2146959360;
              if (typeof v === "number" && v !== 0) {
                if (isNaN(v)) {
                  this.mem.setUint32(addr + 4, nanHead, true);
                  this.mem.setUint32(addr, 0, true);
                  return;
                }
                this.mem.setFloat64(addr, v, true);
                return;
              }
              if (v === void 0) {
                this.mem.setFloat64(addr, 0, true);
                return;
              }
              let id = this._ids.get(v);
              if (id === void 0) {
                id = this._idPool.pop();
                if (id === void 0) {
                  id = this._values.length;
                }
                this._values[id] = v;
                this._goRefCounts[id] = 0;
                this._ids.set(v, id);
              }
              this._goRefCounts[id]++;
              let typeFlag = 0;
              switch (typeof v) {
                case "object":
                  if (v !== null) {
                    typeFlag = 1;
                  }
                  break;
                case "string":
                  typeFlag = 2;
                  break;
                case "symbol":
                  typeFlag = 3;
                  break;
                case "function":
                  typeFlag = 4;
                  break;
              }
              this.mem.setUint32(addr + 4, nanHead | typeFlag, true);
              this.mem.setUint32(addr, id, true);
            };
            const loadSlice = (addr) => {
              const array = getInt64(addr + 0);
              const len = getInt64(addr + 8);
              return new Uint8Array(this._inst.exports.mem.buffer, array, len);
            };
            const loadSliceOfValues = (addr) => {
              const array = getInt64(addr + 0);
              const len = getInt64(addr + 8);
              const a = new Array(len);
              for (let i = 0; i < len; i++) {
                a[i] = loadValue(array + i * 8);
              }
              return a;
            };
            const loadString = (addr) => {
              const saddr = getInt64(addr + 0);
              const len = getInt64(addr + 8);
              return decoder.decode(new DataView(this._inst.exports.mem.buffer, saddr, len));
            };
            const testCallExport = (a, b) => {
              this._inst.exports.testExport0();
              return this._inst.exports.testExport(a, b);
            };
            const timeOrigin = Date.now() - performance.now();
            this.importObject = {
              _gotest: {
                add: (a, b) => a + b,
                callExport: testCallExport
              },
              gojs: {
                // Go's SP does not change as long as no Go code is running. Some operations (e.g. calls, getters and setters)
                // may synchronously trigger a Go event handler. This makes Go code get executed in the middle of the imported
                // function. A goroutine can switch to a new stack if the current stack is too small (see morestack function).
                // This changes the SP, thus we have to update the SP used by the imported function.
                // func wasmExit(code int32)
                "runtime.wasmExit": (sp) => {
                  sp >>>= 0;
                  const code = this.mem.getInt32(sp + 8, true);
                  this.exited = true;
                  delete this._inst;
                  delete this._values;
                  delete this._goRefCounts;
                  delete this._ids;
                  delete this._idPool;
                  this.exit(code);
                },
                // func wasmWrite(fd uintptr, p unsafe.Pointer, n int32)
                "runtime.wasmWrite": (sp) => {
                  sp >>>= 0;
                  const fd = getInt64(sp + 8);
                  const p = getInt64(sp + 16);
                  const n = this.mem.getInt32(sp + 24, true);
                  globalThis.fs.writeSync(fd, new Uint8Array(this._inst.exports.mem.buffer, p, n));
                },
                // func resetMemoryDataView()
                "runtime.resetMemoryDataView": (sp) => {
                  sp >>>= 0;
                  this.mem = new DataView(this._inst.exports.mem.buffer);
                },
                // func nanotime1() int64
                "runtime.nanotime1": (sp) => {
                  sp >>>= 0;
                  setInt64(sp + 8, (timeOrigin + performance.now()) * 1e6);
                },
                // func walltime() (sec int64, nsec int32)
                "runtime.walltime": (sp) => {
                  sp >>>= 0;
                  const msec = (/* @__PURE__ */ new Date()).getTime();
                  setInt64(sp + 8, msec / 1e3);
                  this.mem.setInt32(sp + 16, msec % 1e3 * 1e6, true);
                },
                // func scheduleTimeoutEvent(delay int64) int32
                "runtime.scheduleTimeoutEvent": (sp) => {
                  sp >>>= 0;
                  const id = this._nextCallbackTimeoutID;
                  this._nextCallbackTimeoutID++;
                  this._scheduledTimeouts.set(id, setTimeout(
                    () => {
                      this._resume();
                      while (this._scheduledTimeouts.has(id)) {
                        console.warn("scheduleTimeoutEvent: missed timeout event");
                        this._resume();
                      }
                    },
                    getInt64(sp + 8)
                  ));
                  this.mem.setInt32(sp + 16, id, true);
                },
                // func clearTimeoutEvent(id int32)
                "runtime.clearTimeoutEvent": (sp) => {
                  sp >>>= 0;
                  const id = this.mem.getInt32(sp + 8, true);
                  clearTimeout(this._scheduledTimeouts.get(id));
                  this._scheduledTimeouts.delete(id);
                },
                // func getRandomData(r []byte)
                "runtime.getRandomData": (sp) => {
                  sp >>>= 0;
                  crypto.getRandomValues(loadSlice(sp + 8));
                },
                // func finalizeRef(v ref)
                "syscall/js.finalizeRef": (sp) => {
                  sp >>>= 0;
                  const id = this.mem.getUint32(sp + 8, true);
                  this._goRefCounts[id]--;
                  if (this._goRefCounts[id] === 0) {
                    const v = this._values[id];
                    this._values[id] = null;
                    this._ids.delete(v);
                    this._idPool.push(id);
                  }
                },
                // func stringVal(value string) ref
                "syscall/js.stringVal": (sp) => {
                  sp >>>= 0;
                  storeValue(sp + 24, loadString(sp + 8));
                },
                // func valueGet(v ref, p string) ref
                "syscall/js.valueGet": (sp) => {
                  sp >>>= 0;
                  const result = Reflect.get(loadValue(sp + 8), loadString(sp + 16));
                  sp = this._inst.exports.getsp() >>> 0;
                  storeValue(sp + 32, result);
                },
                // func valueSet(v ref, p string, x ref)
                "syscall/js.valueSet": (sp) => {
                  sp >>>= 0;
                  Reflect.set(loadValue(sp + 8), loadString(sp + 16), loadValue(sp + 32));
                },
                // func valueDelete(v ref, p string)
                "syscall/js.valueDelete": (sp) => {
                  sp >>>= 0;
                  Reflect.deleteProperty(loadValue(sp + 8), loadString(sp + 16));
                },
                // func valueIndex(v ref, i int) ref
                "syscall/js.valueIndex": (sp) => {
                  sp >>>= 0;
                  storeValue(sp + 24, Reflect.get(loadValue(sp + 8), getInt64(sp + 16)));
                },
                // valueSetIndex(v ref, i int, x ref)
                "syscall/js.valueSetIndex": (sp) => {
                  sp >>>= 0;
                  Reflect.set(loadValue(sp + 8), getInt64(sp + 16), loadValue(sp + 24));
                },
                // func valueCall(v ref, m string, args []ref) (ref, bool)
                "syscall/js.valueCall": (sp) => {
                  sp >>>= 0;
                  try {
                    const v = loadValue(sp + 8);
                    const m = Reflect.get(v, loadString(sp + 16));
                    const args = loadSliceOfValues(sp + 32);
                    const result = Reflect.apply(m, v, args);
                    sp = this._inst.exports.getsp() >>> 0;
                    storeValue(sp + 56, result);
                    this.mem.setUint8(sp + 64, 1);
                  } catch (err) {
                    sp = this._inst.exports.getsp() >>> 0;
                    storeValue(sp + 56, err);
                    this.mem.setUint8(sp + 64, 0);
                  }
                },
                // func valueInvoke(v ref, args []ref) (ref, bool)
                "syscall/js.valueInvoke": (sp) => {
                  sp >>>= 0;
                  try {
                    const v = loadValue(sp + 8);
                    const args = loadSliceOfValues(sp + 16);
                    const result = Reflect.apply(v, void 0, args);
                    sp = this._inst.exports.getsp() >>> 0;
                    storeValue(sp + 40, result);
                    this.mem.setUint8(sp + 48, 1);
                  } catch (err) {
                    sp = this._inst.exports.getsp() >>> 0;
                    storeValue(sp + 40, err);
                    this.mem.setUint8(sp + 48, 0);
                  }
                },
                // func valueNew(v ref, args []ref) (ref, bool)
                "syscall/js.valueNew": (sp) => {
                  sp >>>= 0;
                  try {
                    const v = loadValue(sp + 8);
                    const args = loadSliceOfValues(sp + 16);
                    const result = Reflect.construct(v, args);
                    sp = this._inst.exports.getsp() >>> 0;
                    storeValue(sp + 40, result);
                    this.mem.setUint8(sp + 48, 1);
                  } catch (err) {
                    sp = this._inst.exports.getsp() >>> 0;
                    storeValue(sp + 40, err);
                    this.mem.setUint8(sp + 48, 0);
                  }
                },
                // func valueLength(v ref) int
                "syscall/js.valueLength": (sp) => {
                  sp >>>= 0;
                  setInt64(sp + 16, parseInt(loadValue(sp + 8).length));
                },
                // valuePrepareString(v ref) (ref, int)
                "syscall/js.valuePrepareString": (sp) => {
                  sp >>>= 0;
                  const str = encoder.encode(String(loadValue(sp + 8)));
                  storeValue(sp + 16, str);
                  setInt64(sp + 24, str.length);
                },
                // valueLoadString(v ref, b []byte)
                "syscall/js.valueLoadString": (sp) => {
                  sp >>>= 0;
                  const str = loadValue(sp + 8);
                  loadSlice(sp + 16).set(str);
                },
                // func valueInstanceOf(v ref, t ref) bool
                "syscall/js.valueInstanceOf": (sp) => {
                  sp >>>= 0;
                  this.mem.setUint8(sp + 24, loadValue(sp + 8) instanceof loadValue(sp + 16) ? 1 : 0);
                },
                // func copyBytesToGo(dst []byte, src ref) (int, bool)
                "syscall/js.copyBytesToGo": (sp) => {
                  sp >>>= 0;
                  const dst = loadSlice(sp + 8);
                  const src = loadValue(sp + 32);
                  if (!(src instanceof Uint8Array || src instanceof Uint8ClampedArray)) {
                    this.mem.setUint8(sp + 48, 0);
                    return;
                  }
                  const toCopy = src.subarray(0, dst.length);
                  dst.set(toCopy);
                  setInt64(sp + 40, toCopy.length);
                  this.mem.setUint8(sp + 48, 1);
                },
                // func copyBytesToJS(dst ref, src []byte) (int, bool)
                "syscall/js.copyBytesToJS": (sp) => {
                  sp >>>= 0;
                  const dst = loadValue(sp + 8);
                  const src = loadSlice(sp + 16);
                  if (!(dst instanceof Uint8Array || dst instanceof Uint8ClampedArray)) {
                    this.mem.setUint8(sp + 48, 0);
                    return;
                  }
                  const toCopy = src.subarray(0, dst.length);
                  dst.set(toCopy);
                  setInt64(sp + 40, toCopy.length);
                  this.mem.setUint8(sp + 48, 1);
                },
                "debug": (value) => {
                  console.log(value);
                }
              }
            };
          }
          run(instance) {
            return __async(this, null, function* () {
              if (!(instance instanceof WebAssembly.Instance)) {
                throw new Error("Go.run: WebAssembly.Instance expected");
              }
              this._inst = instance;
              this.mem = new DataView(this._inst.exports.mem.buffer);
              this._values = [
                // JS values that Go currently has references to, indexed by reference id
                NaN,
                0,
                null,
                true,
                false,
                globalThis,
                this
              ];
              this._goRefCounts = new Array(this._values.length).fill(Infinity);
              this._ids = /* @__PURE__ */ new Map([
                // mapping from JS values to reference ids
                [0, 1],
                [null, 2],
                [true, 3],
                [false, 4],
                [globalThis, 5],
                [this, 6]
              ]);
              this._idPool = [];
              this.exited = false;
              let offset = 4096;
              const strPtr = (str) => {
                const ptr = offset;
                const bytes = encoder.encode(str + "\\0");
                new Uint8Array(this.mem.buffer, offset, bytes.length).set(bytes);
                offset += bytes.length;
                if (offset % 8 !== 0) {
                  offset += 8 - offset % 8;
                }
                return ptr;
              };
              const argc = this.argv.length;
              const argvPtrs = [];
              this.argv.forEach((arg) => {
                argvPtrs.push(strPtr(arg));
              });
              argvPtrs.push(0);
              const keys = Object.keys(this.env).sort();
              keys.forEach((key) => {
                argvPtrs.push(strPtr(\`\${key}=\${this.env[key]}\`));
              });
              argvPtrs.push(0);
              const argv = offset;
              argvPtrs.forEach((ptr) => {
                this.mem.setUint32(offset, ptr, true);
                this.mem.setUint32(offset + 4, 0, true);
                offset += 8;
              });
              const wasmMinDataAddr = 4096 + 8192;
              if (offset >= wasmMinDataAddr) {
                throw new Error("total length of command line and environment variables exceeds limit");
              }
              this._inst.exports.run(argc, argv);
              if (this.exited) {
                this._resolveExitPromise();
              }
              yield this._exitPromise;
            });
          }
          _resume() {
            if (this.exited) {
              throw new Error("Go program has already exited");
            }
            this._inst.exports.resume();
            if (this.exited) {
              this._resolveExitPromise();
            }
          }
          _makeFuncWrapper(id) {
            const go = this;
            return function() {
              const event = { id, this: this, args: arguments };
              go._pendingEvent = event;
              go._resume();
              return event.result;
            };
          }
        };
      })();
      onmessage = ({ data: wasm }) => {
        let decoder = new TextDecoder();
        let fs = globalThis.fs;
        let stderr = "";
        fs.writeSync = (fd, buffer) => {
          if (fd === 1) {
            postMessage(buffer);
          } else if (fd === 2) {
            stderr += decoder.decode(buffer);
            let parts = stderr.split("\\n");
            if (parts.length > 1) console.log(parts.slice(0, -1).join("\\n"));
            stderr = parts[parts.length - 1];
          } else {
            throw new Error("Bad write");
          }
          return buffer.length;
        };
        let stdin = [];
        let resumeStdin;
        let stdinPos = 0;
        onmessage = ({ data }) => {
          if (data.length > 0) {
            stdin.push(data);
            if (resumeStdin) resumeStdin();
          }
          return go;
        };
        fs.read = (fd, buffer, offset, length, position, callback) => {
          if (fd !== 0 || offset !== 0 || length !== buffer.length || position !== null) {
            throw new Error("Bad read");
          }
          if (stdin.length === 0) {
            resumeStdin = () => fs.read(fd, buffer, offset, length, position, callback);
            return;
          }
          let first = stdin[0];
          let count = Math.max(0, Math.min(length, first.length - stdinPos));
          buffer.set(first.subarray(stdinPos, stdinPos + count), offset);
          stdinPos += count;
          if (stdinPos === first.length) {
            stdin.shift();
            stdinPos = 0;
          }
          callback(null, count);
        };
        let go = new globalThis.Go();
        go.argv = ["", \`--service=\${"0.27.2"}\`];
        tryToInstantiateModule(wasm, go).then(
          (instance) => {
            postMessage(null);
            go.run(instance);
          },
          (error) => {
            postMessage(error);
          }
        );
        return go;
      };
      function tryToInstantiateModule(wasm, go) {
        return __async(this, null, function* () {
          if (wasm instanceof WebAssembly.Module) {
            return WebAssembly.instantiate(wasm, go.importObject);
          }
          const res = yield fetch(wasm);
          if (!res.ok) throw new Error(\`Failed to download \${JSON.stringify(wasm)}\`);
          if ("instantiateStreaming" in WebAssembly && /^application\\/wasm($|;)/i.test(res.headers.get("Content-Type") || "")) {
            const result2 = yield WebAssembly.instantiateStreaming(res, go.importObject);
            return result2.instance;
          }
          const bytes = yield res.arrayBuffer();
          const result = yield WebAssembly.instantiate(bytes, go.importObject);
          return result.instance;
        });
      }
      return (m) => onmessage(m);
    })(postMessage)`],{type:`text/javascript`});r=new Worker(URL.createObjectURL(e))}else{let e=(e=>{var t=(e,t,n)=>new Promise((r,i)=>{var a=e=>{try{s(n.next(e))}catch(e){i(e)}},o=e=>{try{s(n.throw(e))}catch(e){i(e)}},s=e=>e.done?r(e.value):Promise.resolve(e.value).then(a,o);s((n=n.apply(e,t)).next())});let n,r={};for(let e=self;e;e=Object.getPrototypeOf(e))for(let t of Object.getOwnPropertyNames(e))t in r||Object.defineProperty(r,t,{get:()=>self[t]});(()=>{let e=()=>{let e=Error(`not implemented`);return e.code=`ENOSYS`,e};if(!r.fs){let t=``;r.fs={constants:{O_WRONLY:-1,O_RDWR:-1,O_CREAT:-1,O_TRUNC:-1,O_APPEND:-1,O_EXCL:-1,O_DIRECTORY:-1},writeSync(e,n){t+=i.decode(n);let r=t.lastIndexOf(`
`);return r!=-1&&(console.log(t.substring(0,r)),t=t.substring(r+1)),n.length},write(t,n,r,i,a,o){r!==0||i!==n.length||a!==null?o(e()):o(null,this.writeSync(t,n))},chmod(t,n,r){r(e())},chown(t,n,r,i){i(e())},close(t,n){n(e())},fchmod(t,n,r){r(e())},fchown(t,n,r,i){i(e())},fstat(t,n){n(e())},fsync(e,t){t(null)},ftruncate(t,n,r){r(e())},lchown(t,n,r,i){i(e())},link(t,n,r){r(e())},lstat(t,n){n(e())},mkdir(t,n,r){r(e())},open(t,n,r,i){i(e())},read(t,n,r,i,a,o){o(e())},readdir(t,n){n(e())},readlink(t,n){n(e())},rename(t,n,r){r(e())},rmdir(t,n){n(e())},stat(t,n){n(e())},symlink(t,n,r){r(e())},truncate(t,n,r){r(e())},unlink(t,n){n(e())},utimes(t,n,r,i){i(e())}}}if(r.process||={getuid(){return-1},getgid(){return-1},geteuid(){return-1},getegid(){return-1},getgroups(){throw e()},pid:-1,ppid:-1,umask(){throw e()},cwd(){throw e()},chdir(){throw e()}},r.path||={resolve(...e){return e.join(`/`)}},!r.crypto)throw Error(`globalThis.crypto is not available, polyfill required (crypto.getRandomValues only)`);if(!r.performance)throw Error(`globalThis.performance is not available, polyfill required (performance.now only)`);if(!r.TextEncoder)throw Error(`globalThis.TextEncoder is not available, polyfill required`);if(!r.TextDecoder)throw Error(`globalThis.TextDecoder is not available, polyfill required`);let n=new TextEncoder(`utf-8`),i=new TextDecoder(`utf-8`);r.Go=class{constructor(){this.argv=[`js`],this.env={},this.exit=e=>{e!==0&&console.warn(`exit code:`,e)},this._exitPromise=new Promise(e=>{this._resolveExitPromise=e}),this._pendingEvent=null,this._scheduledTimeouts=new Map,this._nextCallbackTimeoutID=1;let e=(e,t)=>{this.mem.setUint32(e+0,t,!0),this.mem.setUint32(e+4,Math.floor(t/4294967296),!0)},t=e=>this.mem.getUint32(e+0,!0)+this.mem.getInt32(e+4,!0)*4294967296,a=e=>{let t=this.mem.getFloat64(e,!0);if(t===0)return;if(!isNaN(t))return t;let n=this.mem.getUint32(e,!0);return this._values[n]},o=(e,t)=>{let n=2146959360;if(typeof t==`number`&&t!==0){if(isNaN(t)){this.mem.setUint32(e+4,n,!0),this.mem.setUint32(e,0,!0);return}this.mem.setFloat64(e,t,!0);return}if(t===void 0){this.mem.setFloat64(e,0,!0);return}let r=this._ids.get(t);r===void 0&&(r=this._idPool.pop(),r===void 0&&(r=this._values.length),this._values[r]=t,this._goRefCounts[r]=0,this._ids.set(t,r)),this._goRefCounts[r]++;let i=0;switch(typeof t){case`object`:t!==null&&(i=1);break;case`string`:i=2;break;case`symbol`:i=3;break;case`function`:i=4}this.mem.setUint32(e+4,n|i,!0),this.mem.setUint32(e,r,!0)},s=e=>{let n=t(e+0),r=t(e+8);return new Uint8Array(this._inst.exports.mem.buffer,n,r)},c=e=>{let n=t(e+0),r=t(e+8),i=Array(r);for(let e=0;e<r;e++)i[e]=a(n+e*8);return i},l=e=>{let n=t(e+0),r=t(e+8);return i.decode(new DataView(this._inst.exports.mem.buffer,n,r))},u=(e,t)=>(this._inst.exports.testExport0(),this._inst.exports.testExport(e,t)),d=Date.now()-performance.now();this.importObject={_gotest:{add:(e,t)=>e+t,callExport:u},gojs:{"runtime.wasmExit":e=>{e>>>=0;let t=this.mem.getInt32(e+8,!0);this.exited=!0,delete this._inst,delete this._values,delete this._goRefCounts,delete this._ids,delete this._idPool,this.exit(t)},"runtime.wasmWrite":e=>{e>>>=0;let n=t(e+8),i=t(e+16),a=this.mem.getInt32(e+24,!0);r.fs.writeSync(n,new Uint8Array(this._inst.exports.mem.buffer,i,a))},"runtime.resetMemoryDataView":e=>{e>>>=0,this.mem=new DataView(this._inst.exports.mem.buffer)},"runtime.nanotime1":t=>{t>>>=0,e(t+8,(d+performance.now())*1e6)},"runtime.walltime":t=>{t>>>=0;let n=new Date().getTime();e(t+8,n/1e3),this.mem.setInt32(t+16,n%1e3*1e6,!0)},"runtime.scheduleTimeoutEvent":e=>{e>>>=0;let n=this._nextCallbackTimeoutID;this._nextCallbackTimeoutID++,this._scheduledTimeouts.set(n,setTimeout(()=>{for(this._resume();this._scheduledTimeouts.has(n);)console.warn(`scheduleTimeoutEvent: missed timeout event`),this._resume()},t(e+8))),this.mem.setInt32(e+16,n,!0)},"runtime.clearTimeoutEvent":e=>{e>>>=0;let t=this.mem.getInt32(e+8,!0);clearTimeout(this._scheduledTimeouts.get(t)),this._scheduledTimeouts.delete(t)},"runtime.getRandomData":e=>{e>>>=0,crypto.getRandomValues(s(e+8))},"syscall/js.finalizeRef":e=>{e>>>=0;let t=this.mem.getUint32(e+8,!0);if(this._goRefCounts[t]--,this._goRefCounts[t]===0){let e=this._values[t];this._values[t]=null,this._ids.delete(e),this._idPool.push(t)}},"syscall/js.stringVal":e=>{e>>>=0,o(e+24,l(e+8))},"syscall/js.valueGet":e=>{e>>>=0;let t=Reflect.get(a(e+8),l(e+16));e=this._inst.exports.getsp()>>>0,o(e+32,t)},"syscall/js.valueSet":e=>{e>>>=0,Reflect.set(a(e+8),l(e+16),a(e+32))},"syscall/js.valueDelete":e=>{e>>>=0,Reflect.deleteProperty(a(e+8),l(e+16))},"syscall/js.valueIndex":e=>{e>>>=0,o(e+24,Reflect.get(a(e+8),t(e+16)))},"syscall/js.valueSetIndex":e=>{e>>>=0,Reflect.set(a(e+8),t(e+16),a(e+24))},"syscall/js.valueCall":e=>{e>>>=0;try{let t=a(e+8),n=Reflect.get(t,l(e+16)),r=c(e+32),i=Reflect.apply(n,t,r);e=this._inst.exports.getsp()>>>0,o(e+56,i),this.mem.setUint8(e+64,1)}catch(t){e=this._inst.exports.getsp()>>>0,o(e+56,t),this.mem.setUint8(e+64,0)}},"syscall/js.valueInvoke":e=>{e>>>=0;try{let t=a(e+8),n=c(e+16),r=Reflect.apply(t,void 0,n);e=this._inst.exports.getsp()>>>0,o(e+40,r),this.mem.setUint8(e+48,1)}catch(t){e=this._inst.exports.getsp()>>>0,o(e+40,t),this.mem.setUint8(e+48,0)}},"syscall/js.valueNew":e=>{e>>>=0;try{let t=a(e+8),n=c(e+16),r=Reflect.construct(t,n);e=this._inst.exports.getsp()>>>0,o(e+40,r),this.mem.setUint8(e+48,1)}catch(t){e=this._inst.exports.getsp()>>>0,o(e+40,t),this.mem.setUint8(e+48,0)}},"syscall/js.valueLength":t=>{t>>>=0,e(t+16,parseInt(a(t+8).length))},"syscall/js.valuePrepareString":t=>{t>>>=0;let r=n.encode(String(a(t+8)));o(t+16,r),e(t+24,r.length)},"syscall/js.valueLoadString":e=>{e>>>=0;let t=a(e+8);s(e+16).set(t)},"syscall/js.valueInstanceOf":e=>{e>>>=0,this.mem.setUint8(e+24,+(a(e+8)instanceof a(e+16)))},"syscall/js.copyBytesToGo":t=>{t>>>=0;let n=s(t+8),r=a(t+32);if(!(r instanceof Uint8Array||r instanceof Uint8ClampedArray)){this.mem.setUint8(t+48,0);return}let i=r.subarray(0,n.length);n.set(i),e(t+40,i.length),this.mem.setUint8(t+48,1)},"syscall/js.copyBytesToJS":t=>{t>>>=0;let n=a(t+8),r=s(t+16);if(!(n instanceof Uint8Array||n instanceof Uint8ClampedArray)){this.mem.setUint8(t+48,0);return}let i=r.subarray(0,n.length);n.set(i),e(t+40,i.length),this.mem.setUint8(t+48,1)},debug:e=>{console.log(e)}}}}run(e){return t(this,null,function*(){if(!(e instanceof WebAssembly.Instance))throw Error(`Go.run: WebAssembly.Instance expected`);this._inst=e,this.mem=new DataView(this._inst.exports.mem.buffer),this._values=[NaN,0,null,!0,!1,r,this],this._goRefCounts=Array(this._values.length).fill(1/0),this._ids=new Map([[0,1],[null,2],[!0,3],[!1,4],[r,5],[this,6]]),this._idPool=[],this.exited=!1;let t=4096,i=e=>{let r=t,i=n.encode(e+`\0`);return new Uint8Array(this.mem.buffer,t,i.length).set(i),t+=i.length,t%8!=0&&(t+=8-t%8),r},a=this.argv.length,o=[];this.argv.forEach(e=>{o.push(i(e))}),o.push(0),Object.keys(this.env).sort().forEach(e=>{o.push(i(`${e}=${this.env[e]}`))}),o.push(0);let s=t;if(o.forEach(e=>{this.mem.setUint32(t,e,!0),this.mem.setUint32(t+4,0,!0),t+=8}),t>=12288)throw Error(`total length of command line and environment variables exceeds limit`);this._inst.exports.run(a,s),this.exited&&this._resolveExitPromise(),yield this._exitPromise})}_resume(){if(this.exited)throw Error(`Go program has already exited`);this._inst.exports.resume(),this.exited&&this._resolveExitPromise()}_makeFuncWrapper(e){let t=this;return function(){let n={id:e,this:this,args:arguments};return t._pendingEvent=n,t._resume(),n.result}}}})(),n=({data:t})=>{let a=new TextDecoder,o=r.fs,s=``;o.writeSync=(t,n)=>{if(t===1)e(n);else if(t===2){s+=a.decode(n);let e=s.split(`
`);e.length>1&&console.log(e.slice(0,-1).join(`
`)),s=e[e.length-1]}else throw Error(`Bad write`);return n.length};let c=[],l,u=0;n=({data:e})=>(e.length>0&&(c.push(e),l&&l()),d),o.read=(e,t,n,r,i,a)=>{if(e!==0||n!==0||r!==t.length||i!==null)throw Error(`Bad read`);if(c.length===0){l=()=>o.read(e,t,n,r,i,a);return}let s=c[0],d=Math.max(0,Math.min(r,s.length-u));t.set(s.subarray(u,u+d),n),u+=d,u===s.length&&(c.shift(),u=0),a(null,d)};let d=new r.Go;return d.argv=[``,`--service=0.27.2`],i(t,d).then(t=>{e(null),d.run(t)},t=>{e(t)}),d};function i(e,n){return t(this,null,function*(){if(e instanceof WebAssembly.Module)return WebAssembly.instantiate(e,n.importObject);let t=yield fetch(e);if(!t.ok)throw Error(`Failed to download ${JSON.stringify(e)}`);if(`instantiateStreaming`in WebAssembly&&/^application\/wasm($|;)/i.test(t.headers.get(`Content-Type`)||``))return(yield WebAssembly.instantiateStreaming(t,n.importObject)).instance;let r=yield t.arrayBuffer();return(yield WebAssembly.instantiate(r,n.importObject)).instance})}return e=>n(e)})(e=>r.onmessage({data:e})),t;r={onmessage:null,postMessage:n=>setTimeout(()=>{try{t=e({data:n})}catch(e){i(e)}}),terminate(){if(t)for(let e of t._scheduledTimeouts.values())clearTimeout(e)}}}let o,s,c=new Promise((e,t)=>{o=e,s=t});r.onmessage=({data:e})=>{r.onmessage=({data:e})=>u(e),e?s(e):o()},r.postMessage(t||new URL(e,location.href).toString());let{readFromStdout:u,service:d}=ie({writeToStdin(e){r.postMessage(e)},isSync:!1,hasFS:!1,esbuild:l});yield c,Se=()=>{r.terminate(),$=void 0,Se=void 0,Ce=void 0},Ce={build:e=>new Promise((t,n)=>{a.then(n),d.buildOrContext({callName:`build`,refs:null,options:e,isTTY:!1,defaultWD:`/`,callback:(e,r)=>e?n(e):t(r)})}),context:e=>new Promise((t,n)=>{a.then(n),d.buildOrContext({callName:`context`,refs:null,options:e,isTTY:!1,defaultWD:`/`,callback:(e,r)=>e?n(e):t(r)})}),transform:(e,t)=>new Promise((n,r)=>{a.then(r),d.transform({callName:`transform`,refs:null,input:e,options:t||{},isTTY:!1,fs:{readFile(e,t){t(Error(`Internal error`),null)},writeFile(e,t){t(null)}},callback:(e,t)=>e?r(e):n(t)})}),formatMessages:(e,t)=>new Promise((n,r)=>{a.then(r),d.formatMessages({callName:`formatMessages`,refs:null,messages:e,options:t,callback:(e,t)=>e?r(e):n(t)})}),analyzeMetafile:(e,t)=>new Promise((n,r)=>{a.then(r),d.analyzeMetafile({callName:`analyzeMetafile`,refs:null,metafile:typeof e==`string`?e:JSON.stringify(e),options:t,callback:(e,t)=>e?r(e):n(t)})})}}),De=l})(typeof t==`object`?t:{set exports(e){(typeof self<`u`?self:this).esbuild=e}})}))()),M=``+new URL(`esbuild.DTw9TgNm.wasm`,import.meta.url).href;r();var N=!1,P=null,F=new Map;function te(){let e=c(!1),t=c(),n=async()=>{if(!N)return P||(e.value=!0,t.value=null,P=(async()=>{try{await j.initialize({wasmURL:M}),N=!0}catch(e){console.error(`Failed to initialize esbuild:`,e),t.value=e}finally{e.value=!1,P=null}})(),P)},r=async e=>{let t=[`https://esm.sh/${e}`,`https://unpkg.com/${e}?module`,`https://cdn.skypack.dev/${e}`,`https://cdn.jsdelivr.net/npm/${e}/+esm`];for(let e of t)try{if((await fetch(e,{method:`HEAD`})).ok)return e}catch(t){console.warn(`Failed to check availability of ${e}: ${t}`)}return t[0]},i=()=>({name:`http`,setup(e){e.onResolve({filter:/.*/},async e=>{if(e.namespace===`http-url`)return e.path.startsWith(`/`)?{path:`${new URL(e.importer).origin}${e.path}`,namespace:`http-url`}:e.path.startsWith(`./`)||e.path.startsWith(`../`)?{path:new URL(e.path,e.importer).toString(),namespace:`http-url`}:void 0;if(/^https?:\/\//.test(e.path))return{path:e.path,namespace:`http-url`};if(!/^\./.test(e.path)&&e.namespace!==`file`)return{path:await r(e.path),namespace:`http-url`}}),e.onLoad({filter:/.*/,namespace:`http-url`},async e=>{if(F.has(e.path))return{contents:F.get(e.path),loader:`js`};try{let t=await fetch(e.path);if(!t.ok)throw Error(`HTTP ${t.status}: ${t.statusText}`);let n=await t.text();return F.set(e.path,n),{contents:n,loader:`js`}}catch(t){return{errors:[{text:`Failed to fetch ${e.path}: ${t.message}`}]}}})}});return{initWasm:n,transformWithImports:async e=>{if(await n(),!N)throw Error(`esbuild initialization failed`);try{let t=await j.build({stdin:{contents:e,loader:`ts`},bundle:!0,write:!1,format:`esm`,platform:`browser`,target:`es2020`,sourcemap:`inline`,plugins:[i()],external:[]});return{code:t.outputFiles?.[0]?.text||null,map:null,warnings:t.warnings,error:null}}catch(e){return console.error(`Build error:`,e),{code:null,map:null,warnings:[],error:e instanceof Error?e.message:String(e)}}},isInitializing:e,initError:t}}var ne=function(e){return e.TASK_ADDED=`taskAdded`,e.TASK_STARTED=`taskStarted`,e.TASK_COMPLETED=`taskCompleted`,e.TASK_FAILED=`taskFailed`,e.TASK_RETRIED=`taskRetried`,e.QUEUE_IDLE=`queueIdle`,e.QUEUE_PAUSED=`queuePaused`,e.QUEUE_RESUMED=`queueResumed`,e}({}),I=class{queue=[];runningTasks=new Map;runningCount=0;requestTimestamps=[];rateLimitOptions;taskCounter=0;paused=!1;eventListeners=new Map;options;constructor(e={}){this.options={maxConcurrent:4,autoStart:!0,priorityLevels:1,...e},this.rateLimitOptions={enabled:!1,maxRequestsPerWindow:10,windowSizeMs:1e3,...this.options.rateLimit||{}}}async add(e,t={}){return new Promise((n,r)=>{let i=t.id||`task-${++this.taskCounter}`,a=t.priority===void 0?0:Math.min(Math.max(0,t.priority),(this.options.priorityLevels||1)-1),o=new AbortController;if(t.signal){if(t.signal.aborted){r(Error(`Task was cancelled before being added to queue`));return}t.signal.addEventListener(`abort`,()=>o.abort())}let s={id:i,task:e,priority:a,addedAt:Date.now(),attempts:0,timeout:t.timeout,resolve:n,reject:r,abortController:o};this.queue.push(s),this.sortQueue(),this.emit(`taskAdded`,{id:i,priority:a}),this.options.autoStart&&!this.paused&&this.tryRunNext()})}async addBatch(e,t={}){let n=e.map(e=>this.add(e,{priority:t.priority}));return Promise.all(n)}async executeTask(e){let{id:t,task:n,resolve:r,reject:i}=e;e.attempts++,this.runningTasks.set(t,e),this.runningCount++,this.emit(`taskStarted`,{id:t,attempts:e.attempts});let a=!0;try{if(e.abortController?.signal.aborted)throw Error(`Task was cancelled before execution`);if(await this.waitForRateLimit(),e.abortController?.signal.aborted)throw Error(`Task was cancelled during rate limit wait`);this.rateLimitOptions.enabled&&this.requestTimestamps.push(Date.now());let i;if(this.options.timeout||e.timeout){let t=e.timeout||this.options.timeout;i=await this.withTimeoutAndCancellation(n(),t,e.abortController?.signal)}else i=await this.withCancellation(n(),e.abortController?.signal);r(i),this.emit(`taskCompleted`,{id:t})}catch(n){if(e.abortController?.signal.aborted||n.message.includes(`cancelled`))i(Error(`Task ${t} was cancelled`)),this.emit(`taskFailed`,{id:t,error:`Task cancelled`,attempts:e.attempts});else if(this.shouldRetry(e,n)){this.handleRetry(e,n),a=!1;return}else i(n),this.emit(`taskFailed`,{id:t,error:n,attempts:e.attempts})}finally{a&&(this.runningTasks.delete(t),this.runningCount--,this.queue.length===0&&this.runningCount===0&&this.emit(`queueIdle`,{}),this.paused||this.tryRunNext())}}async withCancellation(e,t){return t?Promise.race([e,new Promise((e,n)=>{t.aborted?n(Error(`Task was cancelled`)):t.addEventListener(`abort`,()=>n(Error(`Task was cancelled`)))})]):e}async withTimeoutAndCancellation(e,t,n){let r=[e];return r.push(new Promise((e,n)=>setTimeout(()=>n(Error(`Task timed out after ${t}ms`)),t))),n&&r.push(new Promise((e,t)=>{n.aborted?t(Error(`Task was cancelled`)):n.addEventListener(`abort`,()=>t(Error(`Task was cancelled`)))})),Promise.race(r)}shouldRetry(e,t){let n=this.options.retryOptions;if(!n)return!1;let r=e.attempts<=n.maxRetries;return n.retryCondition?r&&n.retryCondition(t):r}handleRetry(e,t){let n=this.options.retryOptions;this.runningTasks.delete(e.id),this.runningCount--,e.abortController=new AbortController;let r;r=typeof n.retryDelay==`function`?n.retryDelay(e.attempts):n.retryDelay,this.emit(`taskRetried`,{id:e.id,attempts:e.attempts,delay:r,error:t}),setTimeout(()=>{this.queue.push(e),this.sortQueue(),this.tryRunNext()},r)}async waitForRateLimit(){if(!this.rateLimitOptions.enabled)return;let e=Date.now(),t=e-this.rateLimitOptions.windowSizeMs;if(this.requestTimestamps=this.requestTimestamps.filter(e=>e>t),this.requestTimestamps.length>=this.rateLimitOptions.maxRequestsPerWindow){let t=this.requestTimestamps[0];if(t!==void 0){let n=t+this.rateLimitOptions.windowSizeMs-e;if(n>0)return await new Promise(e=>setTimeout(e,n)),this.waitForRateLimit()}}}sortQueue(){this.queue.sort((e,t)=>t.priority===e.priority?e.addedAt-t.addedAt:t.priority-e.priority)}tryRunNext(){setTimeout(()=>this.runNext(),0)}runNext(){if(this.paused||this.queue.length===0||this.runningCount>=this.options.maxConcurrent)return;let e=this.queue.shift();e&&this.executeTask(e).catch(()=>{})}pause(){this.paused||(this.paused=!0,this.emit(`queuePaused`,{}))}resume(){if(this.paused){this.paused=!1,this.emit(`queueResumed`,{});for(let e=0;e<this.options.maxConcurrent;e++)this.tryRunNext()}}clear(){let e=this.queue.length;for(let e of this.queue)e.abortController?.abort(),e.reject(Error(`Task was cancelled via clear()`));return this.queue=[],e}remove(e){let t=!1,n=this.runningTasks.get(e);return n&&(n.abortController?.abort(),t=!0,this.emit(`taskFailed`,{id:e,error:`Task cancelled via remove()`,attempts:n.attempts})),this.queue=this.queue.filter(n=>n.id!==e||(n.abortController?.abort(),n.reject(Error(`Task ${e} was cancelled`)),t=!0,!1)),t}on(e,t){this.eventListeners.has(e)||this.eventListeners.set(e,[]),this.eventListeners.get(e).push(t)}off(e,t){if(!this.eventListeners.has(e))return;let n=this.eventListeners.get(e),r=n.indexOf(t);r!==-1&&n.splice(r,1)}emit(e,t){if(this.eventListeners.has(e))for(let n of this.eventListeners.get(e))try{n(t)}catch(t){console.error(`Error in ${e} event handler:`,t)}}},L=function(e){return e.LOG=`log`,e.ERROR=`error`,e.WARN=`warn`,e.OUTPUT=`output`,e.CALL_API=`callApi`,e.NC_REQUEST=`ncRequest`,e.NC_DOWNLOAD=`ncDownload`,e.RESPONSE=`response`,e.DONE=`done`,e.INPUT=`input`,e.INPUT_RESOLVED=`inputResolved`,e.UPDATE_PROGRESS=`updateProgress`,e.RESET_PROGRESS=`resetProgress`,e.REMOTE_FETCH=`remoteFetch`,e.ACTION=`action`,e.ACTION_COMPLETE=`action_complete`,e.WORKFLOW_STEP_START=`workflowStepStart`,e.WORKFLOW_STEP_END=`workflowStepEnd`,e.RECORD_UPDATE_START=`recordUpdateStart`,e.RECORD_UPDATE_COMPLETE=`recordUpdateComplete`,e}({}),R=function(e){return e.TEXT=`text`,e.SELECT=`select`,e.FILE=`file`,e.UPLOAD_FILE=`upload_file`,e.BUTTONS=`buttons`,e.VIEW=`view`,e.TABLE=`table`,e.FIELD=`field`,e.RECORD=`record`,e}({});function re(e){let t={};for(let n of e){let e=S.find(e=>e.type===n.type&&e.subType===n.sub_type),r={};for(let t of Object.keys(e?.meta?.configSchema??{}))r[t]=`{{${n.id}.${t}}}`;t[n.type]??=Object.create(null),t[n.type][n.title]=r}return`const integrations = JSON.parse(${JSON.stringify(JSON.stringify(t))})`}function z(){return`
  let __nc_currentStepId = null;
  
  // Export colors and icons as objects for easy access 
  const colors = {
    red: 'red',
    blue: 'blue', 
    green: 'green',
    yellow: 'yellow',
    purple: 'purple',
    orange: 'orange',
    gray: 'gray'
  };
  
  const icons = {
  // Layout & Structure
  columns: 'ncColumns',
  grid: 'ncGrid',
  layout: 'ncLayout',
  sidebar: 'ncSidebar',
  
  // Navigation & Arrows
  arrowUp: 'ncArrowUp',
  arrowDown: 'ncArrowDown2',
  arrowLeft: 'ncArrowLeft',
  arrowRight: 'ncArrowRight',
  arrowUpLeft: 'ncArrowUpLeft',
  arrowUpRight: 'ncArrowUpRight',
  arrowDownLeft: 'ncArrowDownLeft',
  arrowDownRight: 'ncArrowDownRight',
  chevronUp: 'ncChevronUp',
  chevronDown: 'ncChevronDown',
  chevronLeft: 'ncChevronLeft',
  chevronRight: 'ncChevronRight',
  chevronsUp: 'ncChevronsUp',
  chevronsDown: 'ncChevronsDown',
  chevronsLeft: 'ncChevronsLeft',
  chevronsRight: 'ncChevronsRight',
  cornerUpLeft: 'ncCornerUpLeft',
  cornerUpRight: 'ncCornerUpRight',
  cornerDownLeft: 'ncCornerDownLeft',
  cornerDownRight: 'ncCornerDownRight',
  cornerLeftUp: 'ncCornerLeftUp',
  cornerLeftDown: 'ncCornerLeftDown',
  cornerRightUp: 'ncCornerRightUp',
  cornerRightDown: 'ncCornerRightDown',
  
  // Actions & Controls
  play: 'ncPlay',
  pause: 'ncPause',
  stop: 'ncStopCircle',
  skipForward: 'ncSkipForward',
  skipBack: 'ncSkipBack',
  fastForward: 'ncFastForward',
  rewind: 'ncRewind',
  shuffle: 'ncShuffle',
  repeat: 'ncRepeat',
  
  // Media Controls (Circle variants)
  playCircle: 'ncPlayCircle',
  pauseCircle: 'ncPauseCircle',
  arrowUpCircle: 'ncArrowUpCircle',
  arrowDownCircle: 'ncArrowDownCircle',
  arrowLeftCircle: 'ncArrowLeftCircle',
  arrowRightCircle: 'ncArrowRightCircle',
  
  // Basic Actions
  add: 'ncPlus',
  remove: 'ncMinus',
  close: 'ncX',
  check: 'ncCheck',
  edit: 'ncEdit',
  edit2: 'ncEdit2',
  edit3: 'ncEdit3',
  delete: 'ncDelete',
  trash: 'ncTrash',
  trash2: 'ncTrash2',
  copy: 'ncCopy',
  cut: 'ncScissors',
  save: 'ncSave2',
  
  // Circle Actions
  addCircle: 'ncPlusCircle',
  removeCircle: 'ncMinusCircle',
  closeCircle: 'ncXCircle',
  checkCircle: 'ncCheckCircle',
  
  // Square Actions
  addSquare: 'ncPlusSquare',
  removeSquare: 'ncMinusSquare',
  closeSquare: 'ncXSquare',
  checkSquare: 'ncCheckSquare',
  
  // Files & Documents
  file: 'ncFile',
  fileText: 'ncFileText',
  filePlus: 'ncFilePlus',
  fileMinus: 'ncFileMinus',
  fileSearch: 'ncFileSearch',
  folder: 'ncFolder',
  folderPlus: 'ncFolderPlus',
  folderMinus: 'ncFolderMinus',
  document: 'ncFileText',
  
  // Communication
  mail: 'ncMail',
  message: 'ncMessageCircle',
  messageSquare: 'ncMessageSquare',
  phone: 'ncPhone',
  phoneCall: 'ncPhoneCall',
  phoneIncoming: 'ncPhoneIncoming',
  phoneOutgoing: 'ncPhoneOutgoing',
  phoneMissed: 'ncPhoneMissed',
  phoneForwarded: 'ncPhoneForwarded',
  phoneOff: 'ncPhoneOff',
  
  // Users & People
  user: 'ncUser',
  users: 'ncUsers',
  userPlus: 'ncUserPlus',
  userMinus: 'ncUserMinus',
  userCheck: 'ncUserCheck',
  userX: 'ncUserX',
  
  // Technology & Devices
  smartphone: 'ncSmartphone',
  tablet: 'ncTablet',
  monitor: 'ncMonitor',
  tv: 'ncTv',
  camera: 'ncCamera',
  cameraOff: 'ncCameraOff',
  video: 'ncVideo',
  videoOff: 'ncVideoOff',
  mic: 'ncMic',
  micOff: 'ncMicOff',
  
  // Audio & Volume
  volume: 'ncVolume',
  volume1: 'ncVolume1',
  volume2: 'ncVolume2',
  volumeX: 'ncVolumeX',
  speaker: 'ncVolume2',
  mute: 'ncVolumeX',
  headphone: 'ncHeadphone',
  
  // Network & Connectivity
  wifi: 'ncWifi',
  wifiOff: 'ncWifiOff',
  bluetooth: 'ncBluetooth',
  cast: 'ncCast',
  airplay: 'ncAirplay',
  
  // Cloud & Storage
  cloud: 'ncCloud',
  cloudOff: 'ncCloudOff',
  cloudSnow: 'ncCloudSnow',
  uploadCloud: 'ncUploadCloud',
  downloadCloud: 'ncDownloadCloud',
  upload: 'ncUpload',
  download: 'ncDownload',
  
  // Data & Analytics
  database: 'ncDatabase',
  server: 'ncServer',
  hardDrive: 'ncHardDrive',
  barChart: 'ncBarChart',
  barChart2: 'ncBarChart2',
  pieChart: 'ncPieChart',
  trendingUp: 'ncTrendingUp',
  trendingDown: 'ncTrendingDown',
  activity: 'ncActivity',
  
  // Text & Formatting
  type: 'ncType',
  bold: 'ncBold',
  italic: 'ncItalic',
  underline: 'ncUnderline',
  alignLeft: 'ncAlignLeft',
  alignCenter: 'ncAlignCenter',
  alignRight: 'ncAlignRight',
  alignJustify: 'ncAlignJustify',
  heading1: 'ncHeading1',
  heading2: 'ncHeading2',
  heading3: 'ncHeading3',
  quote: 'ncQuote',
  
  // Lists & Organization
  list: 'ncList',
  numberList: 'ncNumberList',
  checkList: 'ncCheckList',
  menu: 'ncMenu',
  
  // Navigation & Interface
  home: 'ncHome',
  search: 'ncSearch',
  searchDuo: 'ncSearchDuo',
  filter: 'ncFilter',
  settings: 'ncSettings',
  settingsDuo: 'ncSettingsDuo',
  sliders: 'sliders',
  more: 'ncMoreHorizontal',
  moreVertical: 'ncMoreVertical',
  
  // Status & Notifications
  bell: 'ncBell',
  bellOff: 'ncBellOff',
  notification: 'ncNotificationDuo',
  alert: 'ncAlertCircle',
  alertFilled: 'ncAlertCircleFilled',
  alertTriangle: 'ncAlertTriangle',
  alertOctagon: 'ncAlertOctagon',
  info: 'ncInfo',
  
  // Security & Privacy
  lock: 'ncLock',
  unlock: 'ncUnlock',
  key: 'ncKey',
  shield: 'ncShield',
  shieldOff: 'ncShieldOff',
  eye: 'ncEye',
  eyeOff: 'ncEyeOff',
  
  // Authentication
  logIn: 'ncLogIn',
  logOut: 'ncLogOut',
  
  // Shapes & Symbols
  circle: 'ncCircle',
  square: 'ncSquare',
  triangle: 'ncTriangle',
  hexagon: 'ncHexagon',
  octagon: 'ncOctagon',
  star: 'ncStar',
  heart: 'ncHeart',
  target: 'ncTarget',
  crosshair: 'ncCrosshair',
  
  // Tools & Utilities
  tool: 'ncTool',
  wrench: 'ncTool',
  paintRoller: 'ncPaintRoller',
  penTool: 'ncPenTool',
  crop: 'ncCrop',
  move: 'ncMove',
  
  // Size & View Controls
  maximize: 'ncMaximize',
  maximize2: 'ncMaximize2',
  minimize: 'ncMinimize',
  minimize2: 'ncMinimize2',
  zoomIn: 'ncZoomIn',
  zoomOut: 'ncZoomOut',
  
  // Rotation & Transform
  rotateCw: 'ncRotateCw',
  rotateCcw: 'ncRotateCcw',
  refreshCw: 'ncRefreshCw',
  refreshCcw: 'ncRefreshCcw',
  refresh: 'ncRefreshCw',
  
  // Toggle & Switch
  toggleLeft: 'ncToggleLeft',
  toggleRight: 'ncToggleRight',
  
  // Links & Sharing
  link: 'ncLink',
  link2: 'ncLink2',
  externalLink: 'ncExternalLink',
  share: 'ncShare',
  share2: 'ncShare2',
  send: 'ncSend',
  
  // Business & Finance
  briefcase: 'ncBriefcase',
  dollarSign: 'ncDollarSign',
  creditCard: 'ncCreditCard',
  package: 'ncPackage',
  
  // Office & Productivity
  clipboard: 'ncClipboard',
  calendar: 'ncCalendar',
  clock: 'ncClock',
  bookmark: 'ncBookmark',
  printer: 'ncPrinter',
  inbox: 'ncInbox',
  
  // Development & Code
  code: 'ncCode',
  codeBlock: 'ncCodeBlock',
  terminal: 'ncTerminal',
  command: 'ncCommand',
  gitBranch: 'ncGitBranch',
  gitCommit: 'ncGitCommit',
  gitPullRequest: 'ncGitPullRequest',
  
  // Geography & Location
  globe: 'ncGlobe',
  mapPin: 'ncMapPin',
  navigation: 'ncNavigation',
  navigation2: 'ncNavigation2',
  compass: 'ncCompass',
  
  // Emotions & Reactions
  smile: 'ncSmile',
  frown: 'ncFrown',
  thumbsUp: 'ncThumbsUp',
  thumbsDown: 'ncThumbsDown',
  
  // Energy & Power
  power: 'ncPower',
  battery: 'ncBattery',
  batteryCharging: 'ncBatteryCharging',
  zap: 'ncZap',
  zapOff: 'ncZapOff',
  
  // Nature & Elements
  droplet: 'ncDroplet',
  moon: 'ncMoon',
  
  // Entertainment & Media
  disc: 'ncDisc',
  film: 'ncFilm',
  radio: 'ncRadio',
  
  // Learning & Knowledge
  book: 'ncBook',
  bookOpen: 'ncBookOpen',
  
  // Symbols & Characters
  hash: 'ncHash',
  atSign: 'ncAtSign',
  percent: 'ncPercent',
  slash: 'ncSlash',
  
  // Organization & Structure
  layers: 'ncLayers',
  flag: 'ncFlag',
  award: 'ncAward',
  
  // Interface Elements
  loader: 'ncLoader',
  mousePointer: 'ncMousePointer',
  image: 'ncImage',
  paperclip: 'ncPaperclip',
  pocket: 'ncPocket',
  
  // Special/Unique
  autoAwesome: 'ncAutoAwesome',
  magic: 'ncAutoAwesome',
  ai: 'ncAutoAwesome',
  rss: 'ncRss',
  webhook: 'ncWebhook',
  megaphone: 'ncMegaPhoneDuo',
  conditions: 'ncConditions',
  integration: 'ncIntegrationDuo',
  base: 'ncBaseOutline',
  baseDuo: 'ncBaseOutlineDuo',
  
  // Social Media & Platforms
  github: 'ncGithub',
  gitlab: 'ncGitlab',
  instagram: 'ncInstagram',
  linkedin: 'ncLinkedin',
  youtube: 'ncYoutube',
  chrome: 'ncChrome',
  
  // Logo Icons - AI & Tools
  openai: 'ncLogoOpenAi',
  claude: 'ncLogoClaude',
  gemini: 'ncLogoGeminiAi',
  groq: 'ncLogoGroqAi',
  ollama: 'ncLogoOllama',
  
  // Logo Icons - Communication
  slack: 'ncLogoSlack',
  discord: 'ncLogoDiscord',
  teams: 'ncLogoTeams',
  telegram: 'ncLogoTelegram',
  whatsapp: 'ncLogoWhatsapp',
  twitter: 'ncLogoTwitter',
  facebook: 'ncLogoFacebook',
  
  // Logo Icons - Productivity
  gmail: 'ncLogoGmail',
  outlook: 'ncLogoOutlook',
  googleDrive: 'ncLogoGoogleDrive',
  dropbox: 'ncLogoDropbox',
  box: 'ncLogoBoxLogo',
  
  // Logo Icons - Project Management
  asana: 'ncLogoAsana',
  jira: 'ncLogoJira',
  trello: 'ncLogoTrello',
  miro: 'ncLogoMiro',
  
  // Logo Icons - Design & Development
  figma: 'ncLogoFigma',
  framer: 'ncLogoFramer',
  bitbucket: 'ncLogoBitbucket',
  
  // Logo Icons - Business & CRM
  salesforce: 'ncLogoSalesforce',
  hubspot: 'ncLogoHubspot',
  pipedrive: 'ncLogoPipedrive',
  zoho: 'ncLogoZoho',
  dynamics: 'ncLogoMsDynamics',
  
  // Logo Icons - HR & Recruiting
  greenhouse: 'ncLogoGreenhouse',
  lever: 'ncLogoLever',
  workday: 'ncLogoWorkday',
  
  // Logo Icons - Support & Service
  zendesk: 'ncLogoZendesk',
  freshdesk: 'ncLogoFreshdesk',
  intercom: 'ncLogoIntercom',
  
  // Logo Icons - Marketing & Analytics
  mailchimp: 'ncLogoMailchimp',
  surveymonkey: 'ncLogoSurveyMonkey',
  typeform: 'ncLogoTypeform',
  
  // Logo Icons - Finance & Payments
  stripe: 'ncLogoStripe',
  quickbooks: 'ncLogoQuickbooks',
  
  // Logo Icons - Communication & APIs
  twilio: 'ncLogoTwilio',
  
  // Logo Icons - Entertainment
  twitch: 'ncLogoTwitch',
};

  const _____nc_mail = (config) => {
    output.text('Send Email is not supported in this environment.');
    return;
  }
  
  const step = (config) => {
    // End previous step if running
    if (__nc_currentStepId) {
      self.postMessage({
        type: '${L.WORKFLOW_STEP_END}',
        payload: { stepId: __nc_currentStepId }
      });
    }
    
    // Generate new step ID
    const stepId = Math.random().toString(36).substr(2, 9);
    __nc_currentStepId = stepId;
    
    // Prepare payload - handle both string and object input
    let payload;
    if (typeof config === 'string') {
      payload = { stepId, title: config };
    } else {
      payload = {
        stepId,
        title: config.title,
        description: config.description,
        icon: config.icon,
        color: config.color
      };
    }
    
    // Clean undefined values
    Object.keys(payload).forEach(key => {
      if (payload[key] === undefined) delete payload[key];
    });
    
    // Send step start message
    self.postMessage({
      type: '${L.WORKFLOW_STEP_START}',
      payload
    });
    
    return stepId;
  };
  
  const clear = () => {
    if (__nc_currentStepId) {
      self.postMessage({
        type: '${L.WORKFLOW_STEP_END}',
        payload: { stepId: __nc_currentStepId }
      });
      __nc_currentStepId = null;
    }
  };
  
  const script = { step, clear, colors, icons, email: _____nc_mail };
  `}function B(){let e=g(),{activeBaseSchema:t}=x(e);return`
  var base = new Base({
    id: '${t.value.id}',
    name: '${t.value.name??``}',
    collaborators: ${JSON.stringify(t.value.collaborators)},
    tables: ${JSON.stringify(t.value.tables)},
  })
    `}function V(){let{activeBaseVariables:e}=x(A()),t=_(),{environments:n,laneEnvironmentKey:r}=x(t),i=r.value?n.value.find(e=>e.key===r.value)?.id:void 0,a={},o=[],s=[];for(let t of e.value){if(!t.key)continue;if(o.push(t.key),t.type===p.SECRET){s.push(t.key);continue}let e=(i?t.environments?.find(e=>e.fk_environment_id===i):void 0)?.value??t.value;e&&e!==`***`&&(a[t.key]=e)}return`
  const __nc_public_variable_values = ${JSON.stringify(a)};
  const __nc_variable_keys = ${JSON.stringify(o)};
  const __nc_secret_variable_keys = new Set(${JSON.stringify(s)});

  const variables = {
    get(key) {
      if (__nc_secret_variable_keys.has(key)) {
        throw new Error("'" + key + "' is a secret variable. Secret values are only available in server-side runs: webhook scripts and workflow script nodes.");
      }
      return Object.prototype.hasOwnProperty.call(__nc_public_variable_values, key)
        ? __nc_public_variable_values[key]
        : undefined;
    },
    has(key) {
      return Object.prototype.hasOwnProperty.call(__nc_public_variable_values, key);
    },
    keys() {
      return [...__nc_variable_keys];
    },
  };
  `}function H(){let{user:e}=w();return`
  const session = {
    currentUser: new Collaborator({
      id: '${e.value?.id}',
      email: '${e.value?.email}',
      name: '${e.value?.display_name??``}'
    })
  }
  `}function U(){return`
// Sends a request to the main thread and resolves with its RESPONSE.
const __nc_callHost = (type, payload) => {
  const id = Math.random().toString(36).substring(2);
  self.postMessage({ type, payload: { id, ...payload } });
  return new Promise((resolve, reject) => {
    function handleMessage(e) {
      const responseMessage = e.data;
      if (responseMessage.type === '${L.RESPONSE}' && responseMessage.payload.id === id) {
        self.removeEventListener('message', handleMessage);

        const response = responseMessage.payload.payload;

        if (response && typeof response === 'object' && response.error) {
          const error = response.error;

          const apiError = new Error(error.message || 'API request failed');
          apiError.name = error.name || 'APIError';

          if (error.method) apiError.method = error.method;
          if (error.status) apiError.status = error.status;
          if (error.statusText) apiError.statusText = error.statusText;
          if (error.code) apiError.code = error.code;
          if (error.responseStatus) apiError.responseStatus = error.responseStatus;
          if (error.responseData) apiError.responseData = error.responseData;
          if (error.stack) apiError.stack = error.stack;

          reject(apiError);
          return;
        }
        resolve(response);
      }
    }
    self.addEventListener('message', handleMessage);
  });
};

const api = new Proxy({}, {
  get(target, prop) {
    if (!target[prop]) {
      target[prop] = (...args) =>
        __nc_callHost('${L.CALL_API}', { method: prop.toString(), args });
    }
    return target[prop];
  }
});`}function W(){return l(`{
    api,
    request: (req) => __nc_callHost('${L.NC_REQUEST}', { req }),
    download: (target) => __nc_callHost('${L.NC_DOWNLOAD}', { target }),
    toError: (e) => __ncScriptRuntime.proxyErrorInfo(e),
    hooks: {
      onRecordUpdateStart: (event) =>
        self.postMessage({ type: '${L.RECORD_UPDATE_START}', payload: event }),
      onRecordUpdateComplete: (event) =>
        self.postMessage({ type: '${L.RECORD_UPDATE_COMPLETE}', payload: event }),
    },
  }`)}function ie(){return`
    const remoteFetchAsync = async (url, options) => {
      return new Promise((resolve, reject) => {
        const id = Math.random().toString(36).substr(2, 9);
        self.postMessage({ 
          type: '${L.REMOTE_FETCH}', 
          payload: { url, options, id } 
        });
        self.addEventListener('message', function handler(event) {
          if (event.data.type === '${L.REMOTE_FETCH}' && event.data.payload.id === id) {
            self.removeEventListener('message', handler);
            
            const response = event.data.payload.value;
            const isError = event.data.payload.error;
            
            if (isError) {
              // Create an error object that mimics axios error structure
              const error = new Error(response.error?.message || 'Request failed');
              error.response = {
                data: response.data,
                status: response.status,
                statusText: response.statusText,
                headers: response.headers,
                config: response.config
              };
              error.config = response.config;
              error.code = response.error?.code;
              error.name = response.error?.name || 'AxiosError';
              
              reject(error);
              return;
            }
            resolve(response);
          }
        });
      })
    };
  `}function G(){return`
    const updateProgress = (type, { rowId, cellId, progress, message, icon } = {}) => {
      const progressMessage = {
        type: '${L.UPDATE_PROGRESS}',
        payload: {
          type,
          data: {
            ...(rowId && { rowId }),
            ...(cellId && { cellId }),
            ...(progress !== undefined && { progress }),
            ...(message && { message }),
            ...(icon && { icon })
          }
        }
      };
      self.postMessage(progressMessage);
    };

    const resetProgress = (type, { rowId, cellId } = {}) => {
      const resetMessage = {
        type: '${L.RESET_PROGRESS}',
        payload: {
          type,
          data: {
            ...(rowId && { rowId }),
            ...(cellId && { cellId })
          }
        }
      };
      self.postMessage(resetMessage);
    };

    self.updateProgress = updateProgress;
    self.resetProgress = resetProgress;
  `}function ae(){return`
    const input = {
      textAsync: async (label, options) => {
        return new Promise((resolve) => {
          const id = Math.random().toString(36).substr(2, 9);
          self.postMessage({ 
            type: '${L.INPUT}', 
            payload: { type: '${R.TEXT}', label, defaultValue: options?.defaultValue, id }, 
            stepId: __nc_currentStepId,
          });
          function handler(event) {
            if (event.data.type === '${L.INPUT_RESOLVED}' && event.data.payload.id === id) {
              self.removeEventListener('message', handler);
              resolve(event.data.payload.value);
            }
          }
          self.addEventListener('message', handler);
        });
      },
      selectAsync: async (label, options, defaultValue) => {
        return new Promise((resolve) => {
          const id = Math.random().toString(36).substr(2, 9);
          
          const processedOptions = options.map(option => {
            if (typeof option === 'string') {
              return { label: option, value: option };
            }
            return option;
          });
          
          self.postMessage({ 
            type: '${L.INPUT}', 
            payload: { type: '${R.SELECT}', label, options: processedOptions, id, defaultValue },
            stepId: __nc_currentStepId,
          });
          function handler(event) {
            if (event.data.type === '${L.INPUT_RESOLVED}' && event.data.payload.id === id) {
              self.removeEventListener('message', handler);
              resolve(event.data.payload.value);
            }
          }
          self.addEventListener('message', handler);
        });
      },
      buttonsAsync: async (label, options) => {
        return new Promise((resolve) => {
          const id = Math.random().toString(36).substr(2, 9);
          
          const processedOptions = options.map(option => {
            if (typeof option === 'string') {
              return { label: option, value: option, variant: 'default' };
            }
            return option;
          });
          
          self.postMessage({ 
            type: '${L.INPUT}', 
            payload: { type: '${R.BUTTONS}', label, options: processedOptions, id },
            stepId: __nc_currentStepId
          });
          function handler(event) {
            if (event.data.type === '${L.INPUT_RESOLVED}' && event.data.payload.id === id) {
              self.removeEventListener('message', handler);
              resolve(event.data.payload.value);
            }
          }
          self.addEventListener('message', handler);
        });
      },
      fileAsync: async (label = ' --Select a file-- ', options = {}) => {
        return new Promise((resolve) => {
          const id = Math.random().toString(36).substr(2, 9);
          self.postMessage({ 
            type: '${L.INPUT}', 
            payload: { 
              label,
              id,
              type: '${R.FILE}', 
              accept: options.allowedFileTypes?.join(',') || '', 
              hasHeaderRow: options.hasHeaderRow,
              useRawValues: options.useRawValues
            },
            stepId: __nc_currentStepId
          });
          function handler(event) {
            if (event.data.type === '${L.INPUT_RESOLVED}' && event.data.payload.id === id) {
              self.removeEventListener('message', handler);
              let data = event.data.payload.value
              
              try {
                data = JSON.parse(data);
              } catch (e) {
                data = data
                // Do nothing
              }
              resolve(data);
            }
          }
          self.addEventListener('message', handler);
        });
      },
      uploadFileAsync: async (label = ' --Select a file-- ', options = {}) => {
        return new Promise((resolve) => {
          const id = Math.random().toString(36).substr(2, 9);
          self.postMessage({ 
            type: '${L.INPUT}', 
            payload: { 
              label,
              id,
              type: '${R.UPLOAD_FILE}', 
              accept: options.allowedFileTypes?.join(',') || '', 
            },
            stepId: __nc_currentStepId
          });
          function handler(event) {
            if (event.data.type === '${L.INPUT_RESOLVED}' && event.data.payload.id === id) {
              self.removeEventListener('message', handler);
              let data = event.data.payload.value
              
              try {
                data = JSON.parse(data);
              } catch (e) {
                data = data
                // Do nothing
              }
              resolve(data);
            }
          }
          self.addEventListener('message', handler);
        });
      },
      tableAsync: async (label) => {
        return new Promise((resolve) => {
          const id = Math.random().toString(36).substr(2, 9);
          self.postMessage({
            type: '${L.INPUT}',
            payload: { type: '${R.TABLE}', label, id },
            stepId: __nc_currentStepId
          })
          function handler(event) {
            if (event.data.type === '${L.INPUT_RESOLVED}' && event.data.payload.id === id) {
              self.removeEventListener('message', handler);
              resolve(base.getTable(event.data.payload.value));
            }
          }
          self.addEventListener('message', handler);
        })
      },
      viewAsync: async (label, tableIdOrTableNameOrTable) => {
        return new Promise((resolve) => {
          const id = Math.random().toString(36).substr(2, 9);
          
          if (!tableIdOrTableNameOrTable) {
            throw new Error('Table is required');
          }
          
          let tableId;
          let table
          
          if (typeof tableIdOrTableNameOrTable === 'string') {
            table = base.getTable(tableIdOrTableNameOrTable);
            tableId = table.id;
          } else if (tableIdOrTableNameOrTable instanceof Table) {
            table = tableIdOrTableNameOrTable
            tableId = tableIdOrTableNameOrTable.id;
          } else {
            tableId = tableIdOrTableNameOrTable;
          }
          
          self.postMessage({
            type: '${L.INPUT}',
            payload: { type: '${R.VIEW}', tableId, label, id },
            stepId: __nc_currentStepId
          })
          function handler(event) {
            if (event.data.type === '${L.INPUT_RESOLVED}' && event.data.payload.id === id) {
              self.removeEventListener('message', handler);
              resolve(table.getView(event.data.payload.value));
            }
          }
          self.addEventListener('message', handler);
        })
      },
      fieldAsync: async (label, tableIdOrTableNameOrTable) => {
        return new Promise((resolve) => {
          const id = Math.random().toString(36).substr(2, 9);
          
          if (!tableIdOrTableNameOrTable) {
            throw new Error('Table is required');
          }
          
          let tableId;
          let table
          
          if (typeof tableIdOrTableNameOrTable === 'string') {
            table = base.getTable(tableIdOrTableNameOrTable);
            tableId = table.id;
          } else if (tableIdOrTableNameOrTable instanceof Table) {
            table = tableIdOrTableNameOrTable
            tableId = tableIdOrTableNameOrTable.id;
          } else {
            tableId = tableIdOrTableNameOrTable;
          }
          
          self.postMessage({
            type: '${L.INPUT}',
            payload: { type: '${R.FIELD}', tableId, label, id },
            stepId: __nc_currentStepId
          })
          function handler(event) {
            if (event.data.type === '${L.INPUT_RESOLVED}' && event.data.payload.id === id) {
              self.removeEventListener('message', handler);
              resolve(table.getField(event.data.payload.value));
            }
          }
          self.addEventListener('message', handler);
        })
      },
      recordAsync: async (label, source, options = {}) => {
        return new Promise((resolve) => {
          const id = Math.random().toString(36).substr(2, 9);
          let tableId, viewId, records;
          if (source instanceof Table) {
            tableId = source.id;
          } else if (source instanceof View) {
            tableId = source.table.id;
            viewId = source.id;
          } else if (source instanceof RecordQueryResult) {
            records = convertRecordsV3ToV2(source.rawData, source.table);
            tableId = source.table.id;
          } else if (Array.isArray(source) && source.length && source[0] instanceof airDBRecord) {
            records = source.map(r => r.raw_data);
            tableId = source[0].table.id;
          }
          
          const fields = []
          
          const table = base.getTable(tableId)

          const pvAndPk = table.fields.filter(f => f.primary_value || f.primary_key).map(f => f.name)
          
          for (const field of options.fields || []) {
            if (typeof field === 'string') {
              const fieldObj = table.getField(field)
              if (!fieldObj) throw new Error(\`Field \${field} not found in table \${table.name}\`)
              fields.push(fieldObj.name)
            } else if (field instanceof Field) {
              fields.push(field.name)
            }
          }
          
          const fieldsToSelect = Array.from(new Set([...fields, ...pvAndPk]))
          
          self.postMessage({
            type: '${L.INPUT}',
            payload: { type: '${R.RECORD}', tableId, viewId, records, label, id, options: { fields: options?.fields ? fieldsToSelect : [] } },
            stepId: __nc_currentStepId
          });
          
          function handler(event) {
            if (event.data.type === '${L.INPUT_RESOLVED}' && event.data.payload.id === id) {
              let data = event.data.payload.value;              
              try {
                data = JSON.parse(data);
                data = new airDBRecord(data, table);
              } catch (e) {
                data = null;
              }
              self.removeEventListener('message', handler);
              resolve(data);
            }
          }
          self.addEventListener('message', handler);
        })
      }
    };
  `}function K(){return`
    const restrictedGlobals = [
      "location",
      "top",
      "parent",
      "frames",
      "opener",
      "eval",
    ];
    
    restrictedGlobals.forEach((name) => {
      Object.defineProperty(self, name, {
        get: () => {
          throw new ReferenceError(name + " is not defined");
        },
        set: () => {
          throw new Error(\`Cannot modify '${name}' in this environment\`);
        },
        configurable: false,
      });
    });
  `}function q(){return`
    self.console = {
      log: (...args) => {
        self.postMessage({ type: '${L.LOG}', payload: { args, stepId: __nc_currentStepId } });
      },
      error: (...args) => {
        self.postMessage({ type: '${L.ERROR}', payload: { args, stepId: __nc_currentStepId } });
      },
      warn: (...args) => {
        self.postMessage({ type: '${L.WARN}', payload: { args, stepId: __nc_currentStepId } });
      },
    };
  `}function J(){return`
    const output = {
      text: (message, type) => {
        self.postMessage({ 
          type: '${L.OUTPUT}', 
          payload: { message: JSON.stringify({ action: 'text', args: [message, type] }), stepId: __nc_currentStepId } 
        });
      },
      markdown: (content) => {
        self.postMessage({ 
          type: '${L.OUTPUT}', 
          payload: { message: JSON.stringify({ action: 'markdown', args: [content] }), stepId: __nc_currentStepId } 
        });
      },
      table: (data) => {
        self.postMessage({ 
          type: '${L.OUTPUT}', 
          payload: { message: JSON.stringify({ action: 'table', args: [data] }), stepId: __nc_currentStepId } 
        });
      },
      clear: () => {
        self.postMessage({ 
          type: '${L.OUTPUT}', 
          payload: { message: JSON.stringify({ action: 'clear', args: [] }) } 
        });
      },
      inspect: (data) => {
        self.postMessage({ 
          type: '${L.OUTPUT}', 
          payload: { message: JSON.stringify({ action: 'inspect', args: [data] }), stepId: __nc_currentStepId } 
        });
      }
    };
  `}function Y(e){return`
    self.onmessage = async function(event) {
      if (event.data.type === 'run') {
        try {
          await (async () => {
            ${e}
          })();
        } catch (e) {
          output.text(\`\${e}\`, 'error');
        } finally {
          const doneMessage = { type: '${L.DONE}', payload: undefined };
          self.postMessage(doneMessage);
        }
      }
    };
  `}function X(){return`
    const viewActions = {
      reloadView: async () => {
        return new Promise((resolve) => {
          const id = Math.random().toString(36).substr(2, 9);
          self.postMessage({
            type: "${L.ACTION}",
            payload: { 
              id,
              action: 'reloadView'
            },
          });
          function handler(event) {
            if (
              event.data.type === "${L.ACTION_COMPLETE}" &&
              event.data.payload.id === id
            ) {
              self.removeEventListener("message", handler);
              resolve(event.data.payload.value);
            }
          }
          self.addEventListener("message", handler);
        });
      },

      reloadRow: async (rowId) => {
        return new Promise((resolve) => {
          const id = Math.random().toString(36).substr(2, 9);
          self.postMessage({
            type: "${L.ACTION}",
            payload: { 
              id,
              action: 'reloadRow',
              rowId 
            },
          });
          function handler(event) {
            if (
              event.data.type === "${L.ACTION_COMPLETE}" &&
              event.data.payload.id === id
            ) {
              self.removeEventListener("message", handler);
              resolve(event.data.payload.value);
            }
          }
          self.addEventListener("message", handler);
        });
      }
    };
  `}function Z(e,t){return`
  
    ${K()}
    ${q()}
    ${J()}
    ${G()}
    ${z()}
    ${ae()}
    ${U()}
    ${X()}
    ${ie()}
    ${W()}
    ${B()}
    ${V()}
    ${t||``}
    ${H()}
    ${Y(e)}
  `}function oe(e){let t={};for(let n of e){let e=S.find(e=>e.type===n.type&&e.subType===n.sub_type),r=``;for(let[t,n]of Object.entries(e?.meta?.configSchema??{}))r+=`${JSON.stringify(t)}: ${n};`;(t[n.type]??=[]).push(`${JSON.stringify(n.title)}: { ${r} };`)}let n=`declare const integrations: {`;for(let[e,r]of Object.entries(t))n+=`\n  ${JSON.stringify(e)}: {\n    ${r.join(`
    `)}\n  };`;return`${n}\n}`}s(),r();var Q=E(()=>{let{internalApi:e,api:t}=T(),{$e:r}=o(),s=g(),{loadScript:l,updateBaseSchema:p}=s,{activeProjectId:S}=x(m()),{activeWorkspace:w}=x(h()),{activeViewTitleOrId:E}=x(b()),{activeTableId:j}=x(C()),{activeScriptId:M,activeBaseSchema:N}=x(s),{aiIntegrations:P}=v(),F=u(D,c(!1)),{transformWithImports:R}=te(),z=ee(k.SmartsheetActions),B=n(()=>F.value?``:oe(P.value)),V=c(!1),H=c(!1),U=c(new Map),W=c(new Map),ie=n(()=>{let e=new Map;return U.value.forEach(t=>{t.pk&&t.fieldId&&e.set(`${t.pk}:${t.fieldId}`,t.status)}),e}),G={log:(e,t,...n)=>{let i=U.value.get(e);if(i){let e={type:`text`,content:n.join(` `),style:`log`};if(t){let n=W.value.get(t);if(n){n.content.children.push(e);return}}i.playground.push(e),r(`a:script:output`,{type:`log`})}},error:(e,t,...n)=>{let i=U.value.get(e);if(i){let e={type:`text`,content:n.join(` `),style:`error`};if(t){let n=W.value.get(t);if(n){n.content.children.push(e);return}}i.playground.push(e),r(`a:script:output`,{type:`error`})}},warn:(e,t,...n)=>{let i=U.value.get(e);if(i){let e={type:`text`,content:n.join(` `),style:`warning`};if(t){let n=W.value.get(t);if(n){n.content.children.push(e);return}}i.playground.push(e),r(`a:script:output`,{type:`warn`})}},output:{text:(e,t,n=`log`,i)=>{let a=U.value.get(e);if(a){let e={type:`text`,content:t,style:n};if(i){let t=W.value.get(i);if(t){t.content.children.push(e);return}}a.playground.push(e),r(`a:script:output`,{type:`text`,style:n})}},markdown:(e,t,n)=>{let i=U.value.get(e);if(i){let e={type:`markdown`,content:t};if(n){let t=W.value.get(n);if(t){t.content.children.push(e);return}}i.playground.push(e),r(`a:script:output`,{type:`markdown`})}},table:(e,t,n)=>{let i=U.value.get(e);if(i){let e={type:`table`,content:t};if(n){let t=W.value.get(n);if(t){t.content.children.push(e);return}}i.playground.push(e),r(`a:script:output`,{type:`table`})}},clear:e=>{let t=U.value.get(e);t&&(t.playground=[],W.value.clear())},inspect:(e,t,n)=>{let i=U.value.get(e);if(i){let e={type:`inspect`,content:t};if(n){let t=W.value.get(n);if(t){t.content.children.push(e);return}}i.playground.push(e),r(`a:script:output`,{type:`inspect`})}}}};async function ae(t,n){let{id:r,method:i,args:a}=n.payload;try{let n=e;if(!n[i])throw Error(`API method not found: ${i}`);let o=await n[i](...a);t.postMessage({type:L.RESPONSE,payload:{id:r,payload:o}})}catch(e){console.error(`Error in API call [${i}]:`,e);let n={error:{message:e.message||`Unknown API error`,name:e.name||`Error`,method:i,args:a?.length||0,...e.status&&{status:e.status},...e.statusText&&{statusText:e.statusText},...e.code&&{code:e.code},...e.response&&{responseStatus:e.response.status,responseData:e.response.data}}};t.postMessage({type:L.RESPONSE,payload:{id:r,payload:n}})}}async function K(e,n){let{id:r,target:i}=n.payload;try{if(!a(i))throw Object.assign(Error(`This file cannot be downloaded from a script`),{status:403});let n=new URL(t.instance.defaults.baseURL||`/`,window.location.origin).href.replace(/\/?$/,`/`),o=`url`in i?i.url:new URL(i.path.replace(/^\//,``),n).href,s=await fetch(o,{credentials:`omit`}),c=await s.arrayBuffer();e.postMessage({type:L.RESPONSE,payload:{id:r,payload:{status:s.status,contentType:s.headers.get(`content-type`),bytes:c}}},[c])}catch(t){e.postMessage({type:L.RESPONSE,payload:{id:r,payload:{error:{message:t.message||`Download failed`,name:t.name||`Error`,...t.status&&{status:t.status}}}}})}}async function q(e,n){let{id:r,req:i}=n.payload;try{if(!f(i?.path,N.value?.id??``))throw Object.assign(Error(`Path ${String(i?.path)} is not allowed`),{status:403});let n=i.method??`GET`;if(![`GET`,`POST`,`PATCH`,`PUT`,`DELETE`].includes(n))throw Object.assign(Error(`Method ${String(n)} is not allowed`),{status:400});let a=await t.instance.request({method:n,url:i.path,params:i.query,data:i.body});e.postMessage({type:L.RESPONSE,payload:{id:r,payload:{status:a.status,data:a.data}}})}catch(t){e.postMessage({type:L.RESPONSE,payload:{id:r,payload:{error:{message:t.message||`Request failed`,name:t.name||`Error`,...t.status&&{status:t.status},...t.code&&{code:t.code},...t.response&&{responseStatus:t.response.status,responseData:t.response.data}}}}})}}function J(e,n,i,a,o){let s=U.value.get(e);if(s)switch(s.playground||=[],n.type){case L.WORKFLOW_STEP_START:{let e={type:`workflow-step`,content:{...n.payload,children:[]}};W.value.set(n.payload.stepId,e),s.playground.push(e),r(`a:script:output`,{type:`workflow-step`,color:n.payload.color}),z.emit(O.UPDATE_STEP_TITLE,{pk:o?.pk,fieldId:o?.fieldId,title:n.payload.title||`Processing...`});break}case L.WORKFLOW_STEP_END:W.value.get(n.payload.stepId)&&W.value.delete(n.payload.stepId);break;case L.LOG:case L.ERROR:case L.WARN:G[n.type](e,n.payload.stepId,...n.payload.args);break;case L.OUTPUT:{let{action:t,args:r}=JSON.parse(n.payload.message);t in G.output&&G.output[t](e,...r,n.payload.stepId);break}case L.CALL_API:ae(i,n);break;case L.NC_REQUEST:q(i,n);break;case L.NC_DOWNLOAD:K(i,n);break;case L.INPUT:{let e={type:`input-request`,content:n.payload,id:n.payload.id,resolve:e=>{typeof e==`object`&&(e=JSON.stringify(e)),i.postMessage({type:L.INPUT_RESOLVED,payload:{id:n.payload.id,value:e}})}};if(n.stepId){let t=W.value.get(n.stepId);if(t){t.content.children.push(e);break}}s.playground.push(e);break}case L.ACTION:{let e=n.payload;switch(e.action){case`reloadView`:z.emit(O.RELOAD_VIEW);break;case`reloadRow`:e.rowId&&z.emit(O.RELOAD_ROW,{rowId:e.rowId});break;default:console.warn(`Unknown action: ${e.action}`)}i.postMessage({type:L.ACTION_COMPLETE,payload:{id:e.id,value:void 0}});break}case L.UPDATE_PROGRESS:z.emit(O.UPDATE_PROGRESS,n.payload);break;case L.RESET_PROGRESS:z.emit(O.RESET_PROGRESS,n.payload);break;case L.REMOTE_FETCH:t.internal.postOperation(w.value?.id,S.value,{operation:`integrationRemoteFetch`},{method:n.payload?.options?.method||`GET`,headers:n.payload?.options?.headers||{},body:n.payload?.options?.body||null,url:n.payload.url}).then(e=>{let t=e.error||e.status>=400&&e.status<600;i.postMessage({type:L.REMOTE_FETCH,payload:{id:n.payload.id,value:e,error:t}})}).catch(e=>{let t={data:null,status:0,statusText:`Network Error`,headers:{},config:{url:n.payload.url,method:n.payload?.options?.method||`GET`,headers:n.payload?.options?.headers||{},data:n.payload?.options?.body||null},error:{message:e.message||`Unknown error`,code:e.code,name:e.name||`Error`,stack:e.stack}};i.postMessage({type:L.REMOTE_FETCH,payload:{id:n.payload.id,value:t,error:!0}})});break;case L.DONE:n?.payload?.error&&U.value.set(e,{...s,error:n.payload.error,status:`error`}),W.value.clear(),a();break;case L.RECORD_UPDATE_START:{let t=n.payload;for(let n of t.fields)z.emit(O.START_CELL_UPDATE,{recordId:t.recordId,fieldId:n.id,fieldName:n.name,scriptId:e});break}case L.RECORD_UPDATE_COMPLETE:{let e=n.payload;for(let t of e.fields)z.emit(O.COMPLETE_CELL_UPDATE,{recordId:e.recordId,fieldId:t.id});break}default:console.warn(`Unknown message type: ${n.type}`)}}let Y=new I({maxConcurrent:10,autoStart:!0,priorityLevels:3,timeout:18e5,rateLimit:{enabled:!0,maxRequestsPerWindow:20,windowSizeMs:1e4}}),X=async(t,n,r)=>{try{N.value||await p(),typeof t==`string`&&(t=await l(t));let n=d(t.script??``,t.config??{}),i=`${t.id}-${Date.now()}-${y()}`;U.value.set(i,{worker:null,status:`running`,result:null,error:null,fieldId:r?.fieldId,pk:r?.pk,playground:[]});let a=async()=>{try{H.value=!1,V.value=!0;let t=`${F.value?``:re(P.value)}

    const cursor = {
      activeBaseId: '${S.value}',
      activeViewId: ${E.value?`'${E.value}'`:`null`},
      activeTableId: ${j.value?`'${j.value}'`:`null`},
    }
    `,a=null;r?.pk&&(a=await e.dbDataTableRowRead(S.value,j.value,r.pk)),a&&(t=`${t}
            if (${a?`true`:`false`}) {
              const ____table = base.getTable('${j.value}')
              cursor.row = new airDBRecord(${JSON.stringify(a)}, ____table)
            }
    `),await Promise.all([A().loadVariables({baseId:S.value}),_().loadEnvironments()]);let o=Z(n??``,t),s=await R(o);if(s.error||!s.code){U.value.set(i,{...U.value.get(i),status:`error`,playground:[...U.value.get(i).playground,{type:`text`,content:s.error,style:`error`}],error:s.error}),V.value=!1,H.value=!0;return}await new Promise((e,t)=>{let n=new Blob([s.code],{type:`application/javascript`}),a=URL.createObjectURL(n),o=new Worker(a,{type:`module`});U.value.set(i,{...U.value.get(i),worker:o}),o.postMessage({type:`run`,scriptId:i}),o.onmessage=t=>{J(i,t.data,o,()=>{o.terminate(),URL.revokeObjectURL(a);let t=U.value.get(i);t&&U.value.set(i,{...t,status:`finished`,worker:null}),z.emit(O.CLEAR_SCRIPT_CELL_UPDATES,{scriptId:i}),V.value=!1,H.value=!0,p(),e()},r)},o.onerror=e=>{o.terminate(),URL.revokeObjectURL(a);let n=U.value.get(i);n&&U.value.set(i,{...n,status:`error`,error:e,worker:null}),z.emit(O.CLEAR_SCRIPT_CELL_UPDATES,{scriptId:i}),V.value=!1,H.value=!0,p(),t(e)}})}catch(e){console.error(`Script execution failed:`,e);let t=U.value.get(i);throw t&&U.value.set(i,{...t,status:`error`,error:e,worker:null}),V.value=!1,H.value=!0,e}};try{return Y.add(a,{id:i,priority:r?.priority||1}),i}catch(e){console.error(`Failed to queue script execution:`,e);let t=U.value.get(i);throw t&&U.value.set(i,{...t,status:`error`,error:e,worker:null}),e}}catch(e){throw console.error(`Failed to run script:`,e),e}},Q=e=>{if(e){let t=U.value.get(e);t&&(t.worker?.terminate(),U.value.delete(e),Y.remove(e))}else U.value.forEach(e=>{e.worker?.terminate()}),U.value.clear(),Y.clear();V.value=!1,H.value=!0},se=()=>{Y.on(ne.TASK_FAILED,e=>{let{id:t,error:n}=e,r=U.value.get(t);if(r){let e=n&&(n.message?.includes(`timed out`)||n.message?.includes(`timeout`));r.worker&&r.worker.terminate(),V.value=!1,H.value=!0,U.value.set(t,{...r,status:`error`,error:n,worker:null,playground:[...r.playground,{type:`text`,content:e?`Script execution timed out`:`Script execution failed: ${n?.message||`Unknown error`}`,style:`error`}]})}})};return i(async()=>{F.value||(await l(M.value),se())}),{runScript:X,stopExecution:Q,eventBus:z,isRunning:V,isFinished:H,activeExecutions:U,activeSteps:W,libCode:B,fieldIDRowMapping:ie,handleWorkerMessage:J}});export{L as n,R as r,Q as t};