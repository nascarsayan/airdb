import{$v as e,C_ as t,Dv as n,Gv as r,Jg as i,K_ as a,Kg as o,O_ as s,Q_ as c,T_ as l,Xg as u,Yg as d,e_ as f,hv as p,j_ as m,l_ as h,ov as g,q_ as _,qg as v,r_ as y,t_ as b,tv as ee,zg as x}from"./DQa5PHN2.js";import{Ba as te,Eo as S,Va as ne,dl as re,ff as C,ml as w,pl as T,vl as E,xl as D}from"./CXd3VF6g.js";import{m as O}from"./CMnsNUS3.js";import{t as ie}from"./C0gTQOf0.js";import{n as k}from"./BaxbmBDJ.js";import{p as A,t as ae}from"./D1EEqnN7.js";import{t as j}from"./B8-75djU.js";import{t as M}from"./BDNMzG2s.js";import{t as N}from"./F4l3ClfW.js";import{t as P}from"./C858CUjt.js";c(),h();var F=[{type:`Letter (8.5 x 11 inches)`,format:`letter`,width:8.5,height:11},{type:`Legal (8.5 x 14 inches)`,format:`legal`,width:8.5,height:14},{type:`A4 (8.268 x 11.693 inches)`,format:`a4`,width:8.268,height:11.693}],I=[{type:`Portrait`,value:`portrait`},{type:`Landscape`,value:`landscape`}],L=()=>{let e=g(`Letter (8.5 x 11 inches)`),n=g(`Portrait`),r=g(!1),i=o(()=>F),a=o(()=>I),s=null,c=()=>{let t=document.getElementById(`playground-print-styles`);t&&t.remove();let r=F.find(t=>t.type===e.value),i=n.value===`Landscape`?`landscape`:`portrait`,a=document.createElement(`style`);a.id=`playground-print-styles`,a.textContent=`
      @media print {
        /* Hide everything except print container */
        body > *:not(.print-playground-container) {
          display: none !important;
        }
        
        /* Page setup */
        @page {
          size: ${r?.format||`letter`} ${i};
          margin: 0.5in;
        }
        
        /* Reset body and html for print */
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          background: white !important;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif !important;
          font-size: 11pt !important;
          line-height: 1.6 !important;
          color: black !important;
          height: auto !important;
          overflow: visible !important;
        }
        
        /* Style the print container */
        .print-playground-container {
          display: block !important;
          position: static !important;
          overflow: visible !important;
          height: auto !important;
          max-height: none !important;
          width: 100% !important;
          max-width: none !important;
          margin: 0 !important;
          padding: 0 !important;
          background: white !important;
          box-shadow: none !important;
          border: none !important;
        }
        
        .print-playground-container .playground-wrapper {
          width: 100% !important;
          max-width: none !important;
          padding-bottom: 0 !important;
        }
        
        /* Ensure all content flows properly */
        .print-playground-container * {
          overflow: visible !important;
          max-height: none !important;
        }
        
        /* Page break controls */
        h1, h2, h3, h4, h5, h6 {
          page-break-after: avoid !important;
          page-break-inside: avoid !important;
        }
        
        .playground-item {
          page-break-inside: avoid !important;
        }
        
        .workflow-step-card {
          page-break-inside: avoid !important;
        }
        
        pre, blockquote, table, .nc-scripts-table {
          page-break-inside: avoid !important;
        }
      }
    `,document.head.appendChild(a)},l=()=>{let e=document.getElementById(`playground-print-styles`);e&&e.remove()};return t(()=>{s&&document.body.contains(s)&&document.body.removeChild(s),l()}),{selectedPageSize:e,selectedOrientation:n,pageSizes:i,orientations:a,printPlayground:async()=>{let e=document.querySelector(`.nc-playground-container`);if(!e)O.error(`Playground content not found`);else{r.value=!0;try{s=e.cloneNode(!0),s.classList.add(`print-playground-container`),s.classList.remove(`nc-playground-container`),c(),document.body.appendChild(s),await A(100),window.print()}catch(e){console.error(`Error opening print dialog:`,e),O.error(`Failed to print`)}finally{setTimeout(()=>{s&&document.body.contains(s)&&(document.body.removeChild(s),s=null),l(),r.value=!1},500)}}},isGenerating:r}};h(),c(),n();var R={key:0,class:`flex items-center gap-2`},z={class:`flex gap-2 items-center`},B={class:`flex items-center justify-between w-full gap-2`},V={class:`flex items-center flex-1 justify-between w-full gap-2`},H={class:`w-full flex-1`},oe={class:`flex items-center gap-2 text-nc-content-brand`},se={class:`font-semibold`},ce={class:`flex items-center`},le={class:`flex gap-2 items-center`},ue={class:`flex gap-2 items-center`},U=Object.assign(M(y({__name:`ScriptAction`,setup(t){let{t:n}=k(),c=P(),h=S(),{activeScript:y,isLoadingScript:O,isSettingsOpen:A}=C(h),M=o(()=>c?.isRunning.value??!1),F=o(()=>c?.playground.value??[]),I=o(()=>c?.isValidConfig.value??!1),U=o(()=>c?.shouldShowSettings.value??!1),W=()=>c?.runScript(),G=()=>c?.stopExecution(),K=()=>c?.restartScript(),{selectedPageSize:q,selectedOrientation:J,pageSizes:de,orientations:fe,printPlayground:Y,isGenerating:X}=L(),Z=g(!1),Q=()=>{A.value=!A.value},pe=async()=>{await Y(),Z.value=!1},$=o(()=>F.value&&F.value.length>0);return E(()=>`script-actions:${y.value?.id??``}`,`view`,()=>{if(!c||O.value||!y.value)return{commands:[]};let e=n(`labels.commandPalette.sections.script`),t=[];return M.value?t.push({id:`script:stop`,priority:D.primary,title:n(`labels.commandPalette.script.stop`),section:e,icon:{type:`icon`,name:`ncStopCircle`},run:G},{id:`script:restart`,priority:D.high,title:n(`labels.commandPalette.script.restart`),section:e,icon:{type:`icon`,name:`ncRotateCcw`},run:K}):I.value&&t.push({id:`script:run`,priority:D.primary,title:n(`labels.commandPalette.script.run`),section:e,icon:{type:`icon`,name:`ncPlay`},run:W}),U.value&&t.push({id:`script:toggle-settings`,priority:D.high,title:n(`labels.commandPalette.script.toggleSettings`),section:e,icon:{type:`icon`,name:`ncSettings2`},checked:A.value,run:Q}),$.value&&!X.value&&t.push({id:`script:print`,priority:D.low,title:n(`labels.commandPalette.script.print`),section:e,icon:{type:`icon`,name:`ncPrinter`},run:Y}),{commands:t}}),(t,n)=>{let o=j,h=w,g=T,S=N,C=ne,E=re,D=ie,k=te,P=ae,F=m(`e`);return p(c)&&!p(O)&&p(y)?(l(),u(`div`,R,[p(U)?_((l(),i(h,{key:0,class:r({"!bg-nc-bg-brand !hover:bg-brand-100/70 !text-nc-content-brand is-settings-open":p(A)}),type:`secondary`,size:`small`,"data-testid":`nc-script-settings-btn`,onClick:Q},{default:a(()=>[b(o,{icon:`ncSettings2`})]),_:1},8,[`class`])),[[F,[`a:script:settings:toggle`,{visible:!p(A)}]]]):d(``,!0),b(P,{visible:p(Z),"onUpdate:visible":n[0]||=e=>ee(Z)?Z.value=e:null,disabled:!p($)||p(X)},{overlay:a(()=>[b(k,{variant:`medium`,class:`nc-print-page-size-menu`},{default:a(()=>[b(S,{class:`!capitalize`},{default:a(()=>[f(e(t.$t(`labels.pageSize`)),1)]),_:1}),(l(!0),u(x,null,s(p(de),t=>(l(),i(C,{key:t.type,class:`!py-2`,onClick:e=>q.value=t.type},{default:a(()=>[v(`div`,B,[v(`span`,null,e(t.type),1),p(q)===t.type?(l(),i(o,{key:0,icon:`check`,class:`text-nc-content-brand`})):d(``,!0)])]),_:2},1032,[`onClick`]))),128)),b(E),b(S,{class:`!capitalize`},{default:a(()=>[f(e(t.$t(`labels.orientation`)),1)]),_:1}),(l(!0),u(x,null,s(p(fe),t=>(l(),i(C,{key:t.type,class:`!py-2`,onClick:e=>J.value=t.type},{default:a(()=>[v(`div`,V,[v(`span`,H,e(t.type),1),p(J)===t.type?(l(),i(o,{key:0,icon:`check`,class:`text-nc-content-brand`})):d(``,!0)])]),_:2},1032,[`onClick`]))),128)),b(E),_((l(),i(C,{onClick:pe},{default:a(()=>[v(`div`,oe,[p(X)?(l(),i(D,{key:0})):(l(),i(o,{key:1,icon:`ncPrinter`})),v(`span`,se,e(t.$t(`labels.generatePDF`)),1)])]),_:1})),[[F,[`a:script:print`,{pageSize:p(q),orientation:p(J)}]]])]),_:1})]),default:a(()=>[b(g,{disabled:p($)&&!p(X)},{title:a(()=>[f(e(p(X)?t.$t(`labels.generatingPDF`):t.$t(`labels.executeScriptToPrint`)),1)]),default:a(()=>[b(h,{type:`secondary`,size:`small`,disabled:!p($)||p(X),loading:p(X),"data-testid":`nc-script-print-btn`},{default:a(()=>[v(`div`,z,[p(X)?d(``,!0):(l(),i(o,{key:0,icon:`ncPrinter`})),f(` `+e(p(X)?t.$t(`labels.generatingPDF`):t.$t(`labels.print`)),1)])]),_:1},8,[`disabled`,`loading`])]),_:1},8,[`disabled`])]),_:1},8,[`visible`,`disabled`]),p(M)?(l(),u(x,{key:1},[b(h,{type:`text`,size:`small`,class:`!text-nc-content-brand !hover:bg-nc-bg-default`,loading:p(M),"data-testid":`nc-script-running-indicator`},{default:a(()=>[f(e(t.$t(`labels.runningScript`)),1)]),_:1},8,[`loading`]),v(`div`,ce,[_((l(),i(h,{type:`secondary`,size:`small`,class:`!rounded-r-none`,"data-testid":`nc-script-stop-btn`,onClick:G},{default:a(()=>[v(`div`,le,[b(o,{icon:`ncStopCircle`}),f(` `+e(t.$t(`general.stop`)),1)])]),_:1})),[[F,[`a:script:stop`]]]),_((l(),i(h,{type:`secondary`,size:`small`,class:`!rounded-l-none !border-l-0`,"data-testid":`nc-script-restart-btn`,onClick:K},{default:a(()=>[b(o,{icon:`ncRotateCcw`})]),_:1})),[[F,[`a:script:restart`]]])])],64)):(l(),i(g,{key:2,disabled:p(I)},{title:a(()=>[f(e(t.$t(`tooltip.setupScriptSettingsToRun`)),1)]),default:a(()=>[b(h,{size:`small`,disabled:p(M)||!p(I),loading:p(M),"data-testid":`nc-script-run-btn`,onClick:W},{default:a(()=>[v(`div`,ue,[b(o,{icon:`ncPlay`}),f(` `+e(t.$t(`general.run`)),1)])]),_:1},8,[`disabled`,`loading`])]),_:1},8,[`disabled`]))])):d(``,!0)}}}),[[`__scopeId`,`data-v-8f23ce56`]]),{__name:`SmartsheetTopbarScriptAction`});export{U as default};