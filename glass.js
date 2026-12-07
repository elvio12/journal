/* Animations : cartes en cascade, compteurs, courbes tracées, sphères flottantes */
(function(){
  if(!document.querySelector(".g-orb"))["a","b","c","d"].forEach(k=>{const o=document.createElement("div");o.className="g-orb "+k;document.body.prepend(o)});
  const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
  function count(e){
    if(e.dataset.gc)return;e.dataset.gc=1;if(!document.body.classList.contains("g-arm"))return;
    const t=e.textContent,m=t.match(/-?\d[\d\s  ]*(?:[.,]\d+)?/);if(!m)return;
    const raw=m[0],dec=(raw.split(/[.,]/)[1]||"").length,sep=/,/.test(raw)?",":".";
    const v=parseFloat(raw.replace(/[\s  ]/g,"").replace(",","."));if(!isFinite(v))return;
    const pre=t.slice(0,m.index),suf=t.slice(m.index+raw.length),t0=performance.now(),D=900;
    const fmt=n=>{let s=Math.abs(n).toFixed(dec);let[i,f]=s.split(".");i=i.replace(/\B(?=(\d{3})+(?!\d))/g," ");return(n<0?"-":"")+i+(f?sep+f:"")};
    (function f(now){const p=Math.min(1,(now-t0)/D),k=1-Math.pow(1-p,3);e.textContent=pre+(p<1?fmt(v*k):raw)+suf;if(p<1)requestAnimationFrame(f)})(t0);
  }
  /* Les animations ne jouent qu'à l'ouverture d'une page (1,5 s) ; un rafraîchissement ultérieur (synchro) ne les rejoue pas */
  let armT;function arm(){document.body.classList.add("g-arm");clearTimeout(armT);armT=setTimeout(()=>document.body.classList.remove("g-arm"),1500)}
  arm();
  if(typeof goPage==="function"){const g0=goPage;window.goPage=function(){arm();return g0.apply(this,arguments)}}
  let busy=0;
  function anim(){
    if(busy||reduce)return;busy=1;
    let i=0;document.querySelectorAll("main:not([hidden]) .box,main:not([hidden]) .stats div,main:not([hidden]) #board>.tile").forEach(b=>{if(b.dataset.gi)return;b.dataset.gi=1;if(!document.body.classList.contains("g-arm"))return;b.style.setProperty("--i",Math.min(i++,12));b.classList.add("g-in")});
    document.querySelectorAll("#kpis .big").forEach(count);
    document.querySelectorAll("#chart path,#chart polyline").forEach(p=>{if(p.dataset.gp)return;p.dataset.gp=1;const s=p.getAttribute("stroke"),f=p.getAttribute("fill");if(s&&s!=="none"&&(!f||f==="none")){p.setAttribute("pathLength","1");p.classList.add("gd")}});
    setTimeout(()=>busy=0,50);
  }
  const root=document.querySelector("main")||document.body;
  new MutationObserver(()=>anim()).observe(root,{childList:true,subtree:true});
  anim();
})();

/* Thèmes de couleur (10 palettes) : accent + fonds sombre/clair dérivés, compatibles mode clair/sombre */
(function(){
  const P=[["Bleu",218,"#0066ff","#0057d9"],["Vert",156,"#00b86b","#00875a"],["Jaune",46,"#ffc800","#8a6500"],["Orange",16,"#ff5a1f","#d84300"],["Rouge",358,"#ff2a2f","#d4161b"],["Rose",346,"#ff2d5f","#d6154b"],["Violet",257,"#6a2cff","#5b21e6"],["Cyan",193,"#00c8ff","#007a99"],["Beige",35,"#e9cfae","#8a6a3b"],["Mono",0,"#cfcfcf","#222222"]];
  const lum=h=>{const n=parseInt(h.slice(1),16),f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(n>>16)+.7152*f((n>>8)&255)+.0722*f(n&255)};
  const on=h=>lum(h)>.35?"#0b1220":"#ffffff";
  let css="";P.forEach((p,i)=>{const[,h,d,l]=p,s=h===0&&i===9?0:1,S=k=>Math.round(k*s);
    css+=`html[data-pal="${i}"][data-theme="dark"]{--acc:${d};--on:${on(d)};--bg:hsl(${h} ${S(45)}% 5%);--card:hsl(${h} ${S(32)}% 9%);--hover:hsl(${h} ${S(32)}% 14%);--line:hsl(${h} ${S(24)}% 19%)}
html[data-pal="${i}"][data-theme="light"]{--acc:${l};--on:${on(l)};--bg:hsl(${h} ${S(30)}% 96%);--card:#fff;--hover:hsl(${h} ${S(35)}% 92%);--line:hsl(${h} ${S(22)}% 86%)}
`});
  const st=document.createElement("style");st.id="palcss";st.textContent=css;document.head.append(st);
  const root=document.documentElement,K="az-palette";
  const set=i=>{if(i==null||i<0){root.removeAttribute("data-pal")}else root.setAttribute("data-pal",i);try{localStorage.setItem(K,i==null?"":i)}catch{}
    pop.querySelectorAll("button").forEach((b,k)=>b.setAttribute("aria-pressed",String(k===i)))};
  const btn=document.createElement("button");btn.type="button";btn.id="pal";btn.title="Couleurs du thème";btn.setAttribute("aria-label","Choisir une palette de couleurs");btn.innerHTML="<i></i>Thèmes";
  const pop=document.createElement("div");pop.id="palpop";pop.append(Object.assign(document.createElement("p"),{textContent:"Palette de couleurs"}));
  P.forEach((p,i)=>{const b=document.createElement("button");b.type="button";b.title=p[0];b.setAttribute("aria-label",p[0]);b.style.background=p[2];b.onclick=()=>set(i);pop.append(b)});
  btn.onclick=e=>{e.stopPropagation();pop.classList.toggle("on")};document.addEventListener("click",e=>{if(!pop.contains(e.target))pop.classList.remove("on")});
  document.body.append(btn,pop);
  let v=null;try{const s=localStorage.getItem(K);if(s!==""&&s!=null)v=+s}catch{}
  set(v==null?0:v);
})();
