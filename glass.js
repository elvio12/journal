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
