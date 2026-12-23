import{i as e}from"./rolldown-runtime-9C0vUP4u.js";import{DG as t,Gh as n,Jj as r,Nm as i,a,aK as o,bu as s,dK as c,eN as l,fK as u,ft as d,kh as f,lt as p,oK as m,r as h,sK as g}from"./ownerWindow-jvhaQfmE.js";import{r as _}from"./filePreview-DlpJLsCE.js";var v=t(),y=e(c(),1),b=e(u(),1),x=`flex h-10 min-h-10 shrink-0 items-center gap-2 border-b border-border/60 bg-background px-3 in-data-[preview-panel-mode=inline]:mb-3 in-data-[preview-panel-mode=inline]:h-7 in-data-[preview-panel-mode=inline]:min-h-7 in-data-[preview-panel-mode=inline]:border-b-transparent`,S=`data-file-link-reveal`,C=`
  ${a}

  diffs-container {
    --diffs-bg: var(--code-background, var(--background)) !important;
    --diffs-light-bg: var(--code-background, var(--background)) !important;
    --diffs-dark-bg: var(--code-background, var(--background)) !important;
    background-color: var(--code-background, var(--background)) !important;
    color: var(--code-foreground, var(--foreground)) !important;
  }

  /* Tint through --diffs-line-bg, not background-color. The editor paints row
     tints on a layer below its text selection; a background on the row itself
     covers the selection and makes selected text on this line invisible. */
  [${S}][data-line] {
    --diffs-line-bg: light-dark(
      color-mix(
        in lab,
        var(--diffs-computed-diff-line-bg) 82%,
        var(--diffs-bg-selection-override, var(--diffs-selection-base))
      ),
      color-mix(
        in lab,
        var(--diffs-computed-diff-line-bg) 75%,
        var(--diffs-bg-selection-override, var(--diffs-selection-base))
      )
    ) !important;
  }

  [${S}][data-column-number] {
    background-color: light-dark(
      color-mix(
        in lab,
        var(--diffs-computed-diff-line-bg) 75%,
        var(--diffs-bg-selection-number-override, var(--diffs-selection-base))
      ),
      color-mix(
        in lab,
        var(--diffs-computed-diff-line-bg) 60%,
        var(--diffs-bg-selection-number-override, var(--diffs-selection-base))
      )
    ) !important;
    color: var(--diffs-selection-number-fg) !important;
  }
`;function w(e){let t=(0,v.c)(11),r=e.pressed,a=e.disabled??!1,o=a&&e.focusableWhenDisabled===!0,s;t[0]!==a||t[1]!==o||t[2]!==r||t[3]!==e.children||t[4]!==e.disabled||t[5]!==e.label||t[6]!==e.onPress?(s=r===void 0?(0,b.jsx)(n,{type:`button`,className:`shrink-0`,disabled:a&&!o,"aria-disabled":o||void 0,onClick:o?void 0:e.onPress,"aria-label":e.label,variant:`ghost`,size:`icon-sm`,children:e.children}):(0,b.jsx)(p,{className:`shrink-0`,pressed:r,disabled:e.disabled??!1,onPressedChange:e.onPress,"aria-label":e.label,variant:`ghost`,size:`sm`,children:e.children}),t[0]=a,t[1]=o,t[2]=r,t[3]=e.children,t[4]=e.disabled,t[5]=e.label,t[6]=e.onPress,t[7]=s):s=t[7];let c;return t[8]!==e.label||t[9]!==s?(c=(0,b.jsx)(i,{render:s,label:e.label}),t[8]=e.label,t[9]=s,t[10]=c):c=t[10],c}function T(e){let t=(0,v.c)(2),n;return t[0]===e.children?n=t[1]:(n=(0,b.jsx)(`div`,{role:`status`,className:`shrink-0 border-b border-warning/20 bg-warning-surface px-3 py-1.5 text-2xs text-warning-foreground`,children:e.children}),t[0]=e.children,t[1]=n),n}function E(e){let t=(0,v.c)(8),n=m(),r;t[0]===n?r=t[1]:(r=n({$_hash:`ae5369a4ed8ad286`,$_tree:`Loading file`}),t[0]=n,t[1]=r);let i;t[2]===e.className?i=t[3]:(i=s(`flex min-h-0 flex-1 items-center justify-center text-muted-foreground`,e.className),t[2]=e.className,t[3]=i);let a;t[4]===Symbol.for(`react.memo_cache_sentinel`)?(a=(0,b.jsx)(f,{size:`lg`}),t[4]=a):a=t[4];let o;return t[5]!==r||t[6]!==i?(o=(0,b.jsx)(`div`,{role:`status`,"aria-label":r,className:i,children:a}),t[5]=r,t[6]=i,t[7]=o):o=t[7],o}function D(e){let t=(0,v.c)(8),{src:n,sizeBytes:i}=e,a=o(),s=d(),[c,l]=(0,y.useState)(),u,f;t[0]!==i||t[1]!==n?(u=()=>{if((i??0)>0||!n)return;let e=new AbortController;return _(n,e.signal).then(t=>{e.signal.aborted||l(t)}),()=>e.abort()},f=[n,i],t[0]=i,t[1]=n,t[2]=u,t[3]=f):(u=t[2],f=t[3]),(0,y.useEffect)(u,f);let p=(i||c)??0,m;return t[4]!==s||t[5]!==a||t[6]!==p?(m=p>0?(0,b.jsx)(`p`,{className:`text-muted-foreground tabular-nums`,children:r(p,a,s)}):null,t[4]=s,t[5]=a,t[6]=p,t[7]=m):m=t[7],m}function O(e){let t=(0,v.c)(15),r=e.onLoadAnyway??e.onRetry,i;t[0]===e.message?i=t[1]:(i=(0,b.jsx)(`p`,{className:`text-destructive`,children:e.message}),t[0]=e.message,t[1]=i);let a;t[2]!==e.downloadSize||t[3]!==e.onLoadAnyway?(a=e.onLoadAnyway&&e.downloadSize?(0,b.jsx)(D,{...e.downloadSize},e.downloadSize.src):null,t[2]=e.downloadSize,t[3]=e.onLoadAnyway,t[4]=a):a=t[4];let o;t[5]!==i||t[6]!==a?(o=(0,b.jsxs)(`div`,{className:`space-y-1`,children:[i,a]}),t[5]=i,t[6]=a,t[7]=o):o=t[7];let s;t[8]!==r||t[9]!==e.actions||t[10]!==e.onLoadAnyway?(s=r||e.actions?(0,b.jsxs)(`div`,{className:`flex items-center gap-1`,children:[r?(0,b.jsx)(n,{type:`button`,size:`xs`,variant:`outline`,onClick:r,children:e.onLoadAnyway?(0,b.jsx)(g,{_hash:`e94ce5cca0d498b3`,children:`Load anyway`}):(0,b.jsx)(g,{_hash:`be1da3273ffdb5bd`,children:`Try again`})}):null,e.actions]}):null,t[8]=r,t[9]=e.actions,t[10]=e.onLoadAnyway,t[11]=s):s=t[11];let c;return t[12]!==o||t[13]!==s?(c=(0,b.jsxs)(`div`,{role:`alert`,className:`flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-6 text-center text-xs leading-relaxed`,children:[o,s]}),t[12]=o,t[13]=s,t[14]=c):c=t[14],c}function k(e){if(e.defaultPrevented||e.nativeEvent.isComposing)return!1;let t=l(navigator.platform);return e.key.toLowerCase()===`a`&&(t?e.metaKey&&!e.ctrlKey:e.ctrlKey&&!e.metaKey)&&!e.shiftKey&&!e.altKey&&h(e.target)&&e.currentTarget.contains(e.target)}function A(e){let t=e.nativeEvent.composedPath()[0];!k(e)||t&&h(t)&&t.matches(`input, textarea`)||(e.preventDefault(),e.currentTarget.ownerDocument.getSelection()?.selectAllChildren(e.currentTarget))}export{O as a,k as c,w as i,A as l,C as n,E as o,x as r,T as s,S as t};
//# sourceMappingURL=fileSurfaceChrome-K-E-ZCgh.js.map