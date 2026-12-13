/* Page « Objectifs » : objectifs chiffrés suivis automatiquement + objectifs libres */
(function(){
  const box=document.getElementById("gobox");if(!box)return;
  const LS="journal-objectifs",PID="obj_",CEL="journal-objectifs-fetes";
  const TYPES={profit:["Résultat net à atteindre","Gagner un montant"],winrate:["Taux de réussite minimum (%)","Taux de réussite"],pf:["Profit factor minimum","Profit factor"],trades:["Nombre de trades à prendre","Nombre de trades"],maxloss:["Perte maximale autorisée","Limite de perte"],custom:["Objectif libre (à cocher)","Objectif libre"]};
  const HINT={profit:"Ex. 500",winrate:"Ex. 55",pf:"Ex. 1,5",trades:"Ex. 20",maxloss:"Ex. 200"};
  const PER={week:"cette semaine",month:"ce mois-ci",year:"cette année",all:"depuis le début"};
  const IC={profit:"M3 17l6-6 4 4 8-8M15 7h6v6",winrate:"M12 3l2.600 5.300 5.800.800-4.200 4.100 1 5.800L12 16.300 6.800 19l1-5.800L3.600 9.100l5.800-.8z",pf:"M4 20V10M10 20V4M16 20v-8M22 20H2",trades:"M9 11l3 3 8-8M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h9",maxloss:"M12 3l9 16H3zM12 10v4M12 17h.01",custom:"M5 3v18M5 4h12l-2 4 2 4H5"};
  const NS="http://www.w3.org/2000/svg";
  let goals=[],cloud=false,filter="all",kind="profit";
  const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  const sv=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e};
  const icon=(k,cls)=>{const s=sv("svg",{viewBox:"0 0 24 24","aria-hidden":"true"});if(cls)s.setAttribute("class",cls);s.append(sv("path",{d:IC[k]}));return s};
  const num=v=>{const n=parseFloat(String(v).replace(/\s/g,"").replace(",","."));return isFinite(n)?n:null};
  const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  const fm=v=>typeof money==="function"?money(v):String(v),fn=v=>String(Math.round(v*100)/100).replace(".",",");
  const DAY=864e5;
  function info(p){const n=new Date(),t0=new Date(n.getFullYear(),n.getMonth(),n.getDate());let s,e;
    if(p==="week"){s=new Date(t0);s.setDate(t0.getDate()-((t0.getDay()+6)%7));e=new Date(s);e.setDate(s.getDate()+6)}
    else if(p==="month"){s=new Date(n.getFullYear(),n.getMonth(),1);e=new Date(n.getFullYear(),n.getMonth()+1,0)}
    else if(p==="year"){s=new Date(n.getFullYear(),0,1);e=new Date(n.getFullYear(),11,31)}
    else return null;
    const total=Math.round((e-s)/DAY)+1,elapsed=Math.min(total,Math.round((t0-s)/DAY)+1);return{a:iso(s),b:iso(e),total,elapsed,left:total-elapsed,frac:elapsed/total}}
  const bounds=p=>{const i=info(p);return i?[i.a,"9999"]:["0000","9999"]};
  const tradesIn=p=>{const [a,b]=bounds(p);return (typeof source==="function"?source():trades).filter(t=>t.date>=a&&t.date<=b)};
  const stats=p=>compute(tradesIn(p));
  function evalGoal(g){
    const s=g.kind==="custom"?null:stats(g.period),t=g.target,pi=g.kind==="custom"?null:info(g.period);
    let cur=0,pct=0,ok=false,bad=false,label="",rest="",proj="";
    if(g.kind==="profit"){cur=s.sum;pct=t>0?cur/t:0;ok=cur>=t;label=`${fm(cur)} / ${fm(t)}`;rest=ok?"Objectif atteint":`Il reste ${fm(Math.max(0,t-cur))}`;
      if(!ok&&pi&&pi.elapsed>=3&&cur>0){const p=cur/pi.elapsed*pi.total;proj=`Au rythme actuel : ${fm(p)} à la fin ${p>=t?"(objectif atteignable)":"(en dessous de l'objectif)"}`}}
    else if(g.kind==="winrate"){cur=s.rate==null?0:s.rate;pct=cur/t;ok=s.n>0&&cur>=t;label=`${s.rate==null?"—":fn(cur)+" %"} / ${fn(t)} %`;rest=s.n?`${s.n} trade(s) clôturé(s)`:"Aucun trade clôturé"}
    else if(g.kind==="pf"){cur=s.pf==null?0:s.pf;pct=cur/t;ok=s.pf!=null&&cur>=t;label=`${s.pf==null?"—":fn(cur)} / ${fn(t)}`;rest=ok?"Objectif atteint":"Gains ÷ pertes"}
    else if(g.kind==="trades"){cur=s.n;pct=cur/t;ok=cur>=t;label=`${cur} / ${t}`;rest=ok?"Objectif atteint":`Encore ${t-cur} trade(s)`;
      if(!ok&&pi&&pi.elapsed>=3&&cur>0){const p=Math.round(cur/pi.elapsed*pi.total);proj=`Au rythme actuel : ~${p} trades à la fin`}}
    else if(g.kind==="maxloss"){cur=s.loss||0;pct=t>0?cur/t:0;bad=cur>t;ok=!bad;label=`${fm(cur)} / ${fm(t)} max`;rest=bad?`Limite dépassée de ${fm(cur-t)}`:`Marge restante : ${fm(t-cur)}`}
    else{ok=!!g.done;pct=ok?1:0;label=ok?"Atteint":"En cours";rest=g.due?`Échéance : ${g.due}`:"";
      if(g.due&&!ok){const d=Math.ceil((new Date(g.due+"T23:59:59")-new Date())/DAY);rest=d<0?`Échéance dépassée de ${-d} j`:d===0?"Échéance : aujourd'hui":`Échéance dans ${d} j`}}
    return{pct:Math.max(0,Math.min(1,pct||0)),raw:pct||0,ok,bad,label,rest,proj,pi,warn:g.kind==="maxloss"&&!bad&&pct>=.8,
      ahead:pi&&g.kind!=="maxloss"&&!ok?(pct>=pi.frac):null};
  }
  function load(){try{goals=JSON.parse(localStorage.getItem(LS)||"[]")}catch{goals=[]}}
  const isDemo=()=>typeof demo!=="undefined"&&demo;
  const persist=()=>{if(isDemo())return;try{localStorage.setItem(LS,JSON.stringify(goals))}catch{}};
  const useCloud=()=>typeof moveCol!=="undefined"&&moveCol;
  async function save(g){
    if(isDemo()||!useCloud()){const i=goals.findIndex(x=>x.id===g.id);i<0?goals.push(g):goals[i]=g;persist();draw();return}
    const {id,...b}=g;await moveCol.doc(id).set(b)}
  async function del(id){if(useCloud()&&!isDemo())await moveCol.doc(id).delete();else{goals=goals.filter(g=>g.id!==id);persist();draw()}}
  /* ---- graphique : résultat cumulé de la période face à la cible */
  function spark(g){
    const list=tradesIn(g.period).map(t=>({d:t.date,p:pnl(t)})).filter(x=>x.p!=null).sort((a,b)=>a.d.localeCompare(b.d));
    if(list.length<2)return null;let c=0;const pts=list.map(x=>(c+=x.p));
    const hi=Math.max(g.target,...pts,0)*1.08||1,lo=Math.min(0,...pts),W=300,H=64,y=v=>H-4-(v-lo)/(hi-lo)*(H-8),x=i=>pts.length===1?0:i/(pts.length-1)*W;
    const s=sv("svg",{viewBox:`0 0 ${W} ${H}`,class:"gospark",preserveAspectRatio:"none","aria-hidden":"true"});
    const line=pts.map((v,i)=>`${i?"L":"M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
    s.append(sv("line",{x1:0,x2:W,y1:y(g.target),y2:y(g.target),class:"gtg"}),sv("path",{d:`${line}L${W} ${H}L0 ${H}Z`,class:"gar"}),sv("path",{d:line,class:"gln","vector-effect":"non-scaling-stroke"}));return s}
  const lastW=new Map(),lastR=new Map();let animNext=location.hash==='#objectifs';
  /* ---- composants */
  function ring(pct,size,label,sub){
    const r=size/2-10,c=2*Math.PI*r,w=h("div","goring");w.style.width=w.style.height=size+"px";
    const s=sv("svg",{viewBox:`0 0 ${size} ${size}`});
    const fg=sv("circle",{cx:size/2,cy:size/2,r,fill:"none","stroke-width":10,"stroke-linecap":"round",class:"rfg","stroke-dasharray":c,"stroke-dashoffset":lastR.has(size)?lastR.get(size):c,transform:`rotate(-90 ${size/2} ${size/2})`});
    s.append(sv("circle",{cx:size/2,cy:size/2,r,fill:"none","stroke-width":10,class:"rbg"}),fg);w.append(s);
    const off=c*(1-Math.max(0,Math.min(1,pct)));lastR.set(size,off);requestAnimationFrame(()=>requestAnimationFrame(()=>fg.setAttribute("stroke-dashoffset",off)));
    const t=h("div","gorc");t.append(h("b","",label));if(sub)t.append(h("span","",sub));w.append(t);return w}
  function card(g){
    const e=evalGoal(g),lim=g.kind==="maxloss",st=e.bad?"bad":lim?(e.warn?"warn":"ok"):e.ok?"ok":"run";
    const c=h("article","gocard s-"+st);if(animNext){c.classList.add("goin");c.style.animationDelay=(cardIdx++*70)+"ms"}
    const top=h("div","gotop"),ic=h("span","goic");ic.append(icon(g.kind));top.append(ic);
    const tt=h("div","gott");tt.append(h("b","",g.title||TYPES[g.kind][1]));
    tt.append(h("span","gosub",g.kind==="custom"?"Objectif libre":(g.title?TYPES[g.kind][1]+" · ":"")+PER[g.period][0].toUpperCase()+PER[g.period].slice(1)));top.append(tt);
    top.append(h("span","gochip",e.bad?"Dépassé":lim?(e.warn?"Attention":"Respecté"):e.ok?"Atteint":"En cours"));c.append(top);
    const big=h("div","gobig");const pv=h("span","gopct",g.kind==="custom"?(e.ok?"100 %":"0 %"):Math.round(e.raw*100)+" %");if(animNext&&g.kind!=="custom"){const to=Math.round(e.raw*100),t0=performance.now();(function f(n){const p=Math.min(1,(n-t0)/1100);pv.textContent=Math.round(to*(1-Math.pow(1-p,3)))+" %";if(p<1)requestAnimationFrame(f)})(t0)}big.append(pv,h("span","gobl",lim?"de la limite utilisée":g.kind==="custom"?"":"de l'objectif"));
    if(e.pi&&!e.ok&&!lim)big.append(h("span","gojl",e.pi.left>0?`${e.pi.left} j restants`:"dernier jour"));c.append(big);
    if(e.ahead!==null&&e.pi&&e.pi.elapsed>=2)c.append(h("div","gopace "+(e.ahead?"up":"dn"),e.ahead?"En avance sur le rythme":"En retard sur le rythme"));
    const bar=h("div","gobar");const f=h("i");const wTo=Math.max(e.pct>0?3:0,Math.min(100,Math.round(e.pct*100)))+"%";f.style.width=lastW.get(g.id)||"0%";lastW.set(g.id,wTo);bar.append(f);[25,50,75].forEach(m=>{const k=h("u");k.style.left=m+"%";bar.append(k)});if(e.pi&&g.kind!=="custom"){const nw=h("em");nw.style.left=Math.round(e.pi.frac*100)+"%";nw.title="Aujourd'hui : "+Math.round(e.pi.frac*100)+" % de la période écoulée";bar.append(nw)}c.append(bar);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{f.style.width=wTo}));
    if(g.kind==="profit"){const sp=spark(g);if(sp)c.append(sp)}
    const row=h("div","gorow");row.append(h("span","gol",e.label),h("span","gor",e.rest));c.append(row);
    if(e.proj)c.append(h("p","goproj",e.proj));
    const act=h("div","goact");
    if(g.kind==="custom"){const b=h("button","primary",g.done?"Remettre en cours":"Marquer atteint");b.type="button";b.onclick=()=>save({...g,done:!g.done});act.append(b)}
    else{const m=h("button","","Modifier la cible");m.type="button";m.onclick=()=>{const v=num(prompt("Nouvelle valeur cible :",String(g.target).replace(".",",")));if(v!=null&&v>0)save({...g,target:v})};act.append(m)}
    const d=h("button","","Supprimer");d.type="button";d.onclick=()=>{if(confirm("Supprimer cet objectif ?"))del(g.id)};act.append(d);c.append(act);return c}
  function confetti(){
    if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
    const cv=h("canvas","goconf");cv.width=innerWidth;cv.height=innerHeight;document.body.append(cv);const x=cv.getContext("2d");
    const col=["#2fbf6a","#2a8bff","#ffc800","#ff5a4f","#19c3c9","#a78bfa"],P=Array.from({length:130},()=>({x:innerWidth/2+(Math.random()-.5)*200,y:innerHeight*.35,vx:(Math.random()-.5)*14,vy:-Math.random()*12-4,s:5+Math.random()*6,c:col[Math.random()*6|0],r:Math.random()*6,vr:(Math.random()-.5)*.4}));
    const t0=performance.now();(function f(n){const t=n-t0;x.clearRect(0,0,cv.width,cv.height);P.forEach(p=>{p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.globalAlpha=Math.max(0,1-t/2200);x.fillRect(-p.s/2,-p.s/3,p.s,p.s*.6);x.restore()});t<2300?requestAnimationFrame(f):cv.remove()})(t0)}
  function celebrate(won){
    let seen=null;try{seen=JSON.parse(localStorage.getItem(CEL))}catch{}
    const ids=won.map(g=>g.id);
    if(!Array.isArray(seen)){try{localStorage.setItem(CEL,JSON.stringify(ids))}catch{}return}
    const fresh=ids.filter(i=>!seen.includes(i));
    if(fresh.length){try{localStorage.setItem(CEL,JSON.stringify([...new Set([...seen,...ids])]))}catch{}if(location.hash==="#objectifs")confetti()}}
  let cardIdx=0;
  function draw(){
    const list=document.getElementById("golist");if(!list)return;list.replaceChildren();cardIdx=0;
    const all=[...goals].sort((a,b)=>(a.created||0)-(b.created||0)),ev=new Map(all.map(g=>[g.id,evalGoal(g)]));
    const goalsOnly=all.filter(g=>g.kind!=="maxloss"),limits=all.filter(g=>g.kind==="maxloss");
    const won=goalsOnly.filter(g=>ev.get(g.id).ok),run=goalsOnly.filter(g=>!ev.get(g.id).ok);
    const avg=goalsOnly.length?goalsOnly.reduce((t,g)=>t+ev.get(g.id).pct,0)/goalsOnly.length:0;
    const bad=limits.filter(g=>ev.get(g.id).bad).length,okLim=limits.length-bad;
    const hero=document.getElementById("gohero");hero.replaceChildren();hero.hidden=!all.length;
    if(all.length){
      hero.append(ring(avg,148,Math.round(avg*100)+" %","progression"));
      const mid=h("div","gomid");
      const msg=!goalsOnly.length?"Vos limites de risque sont suivies.":won.length===goalsOnly.length?"Bravo, tous vos objectifs sont atteints !":avg>=.66?"Vous y êtes presque, continuez !":avg>=.33?"Bon rythme, restez régulier.":"C'est le début : un trade après l'autre.";
      mid.append(h("p","gomsg",msg));
      const tiles=h("div","gotiles");const T=(n,l,c)=>{const t=h("div","gotile "+c);t.append(h("b","",String(n)),h("span","",l));return t};
      tiles.append(T(won.length,"Atteint(s)","ok"),T(run.length,"En cours","run"),T(limits.length?okLim+"/"+limits.length:"—","Limites respectées",bad?"bad":"ok"));mid.append(tiles);hero.append(mid)}
    document.getElementById("gosum").textContent=all.length?`${all.length} objectif(s) suivis automatiquement à partir de vos trades.`:"";
    const tabs=document.getElementById("gotabs");tabs.hidden=!all.length;tabs.replaceChildren();
    const F=[["all","Tous",all.length],["run","En cours",run.length],["ok","Atteints",won.length],["lim","Limites",limits.length]];
    F.forEach(([k,l,n])=>{const b=h("button","",l);b.type="button";b.setAttribute("aria-pressed",String(filter===k));b.append(h("span","gocount",String(n)));b.onclick=()=>{filter=k;draw()};tabs.append(b)});
    const show={all:[...run,...limits,...won],run,ok:won,lim:limits}[filter];
    show.forEach(g=>list.append(card(g)));
    if(all.length&&!show.length)list.append(h("p","gonone","Aucun objectif dans cette catégorie."));
    document.getElementById("goempty").hidden=!!all.length;
    badges(all,goalsOnly,limits,won,avg,ev);
    celebrate(won);animNext=false;
  }
  const BADGES=[["Premier pas","Créer un objectif","M5 3v18M5 4h12l-2 4 2 4H5",(c)=>c.all.length>=1],["Objectif atteint","Atteindre un objectif","M5 13l4 4L19 7",(c)=>c.won.length>=1],["Triplé","Atteindre 3 objectifs","M12 3l2.600 5.300 5.800.800-4.200 4.100 1 5.800L12 16.300 6.800 19l1-5.800L3.600 9.100l5.800-.8z",(c)=>c.won.length>=3],["Garde-fou","Respecter une limite de perte","M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z",(c)=>c.limits.length>=1&&c.limits.every(g=>!c.ev.get(g.id).bad)],["Sur la bonne voie","Progression moyenne de 75 %","M3 17l6-6 4 4 8-8M15 7h6v6",(c)=>c.go.length>=1&&c.avg>=.75],["Discipline","Cocher un objectif libre","M9 11l3 3 8-8M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h9",(c)=>c.won.some(g=>g.kind==="custom")]];
  function badges(all,go,limits,won,avg,ev){
    const w=document.getElementById("gobadges");w.replaceChildren();w.hidden=!all.length;if(!all.length)return;
    const c={all,go,limits,won,avg,ev};let n=0;const row=h("div","gobrow");
    BADGES.forEach(([t,d,p,f])=>{const ok=f(c);if(ok)n++;const b=h("div","gobadge"+(ok?" on":""));const i=h("span","gobi");const s=sv("svg",{viewBox:"0 0 24 24","aria-hidden":"true"});s.append(sv("path",{d:p}));i.append(s);const x=h("div","gobt");x.append(h("b","",t),h("span","",ok?"Débloqué":d));b.append(i,x);row.append(b)});
    w.append(h("h3","",`Réussites · ${n}/${BADGES.length}`),row)}
  /* ---- formulaire (fenêtre) */
  function setKind(k){kind=k;const s=document.getElementById("gokind");s.value=k;
    document.querySelectorAll("#gotypes button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.k===k)));
    const c=k==="custom";document.getElementById("gotarget").hidden=c;document.getElementById("goper").hidden=c;document.getElementById("gotl").hidden=c;document.getElementById("gopl").hidden=c;
    document.getElementById("godwrap").hidden=!c;document.getElementById("gotarget").placeholder=HINT[k]||"";document.getElementById("gotitle").placeholder=c?"Ex. Relire mon plan chaque matin":"Titre (facultatif)"}
  const modal=()=>document.getElementById("gomodal");
  const openM=()=>{modal().hidden=false;document.body.style.overflow="hidden";document.getElementById("gomsg").textContent="";setKind(kind)};
  const closeM=()=>{modal().hidden=true;document.body.style.overflow=""};
  const PRESETS=[["Gagner 500 € ce mois","profit",500,"month"],["Taux de réussite 55 %","winrate",55,"month"],["Profit factor 1,5","pf",1.5,"month"],["20 trades ce mois","trades",20,"month"],["Perte max. 200 € / semaine","maxloss",200,"week"]];
  function form(){
    const sel=document.getElementById("gokind"),p=document.getElementById("goper"),t=document.getElementById("gotarget"),ti=document.getElementById("gotitle"),due=document.getElementById("godue");
    Object.entries(TYPES).forEach(([v,x])=>{const o=document.createElement("option");o.value=v;o.textContent=x[0];sel.append(o);
      const b=h("button","");b.type="button";b.dataset.k=v;b.append(icon(v),h("span","",x[1]));b.onclick=()=>setKind(v);document.getElementById("gotypes").append(b)});
    Object.entries(PER).forEach(([v,l])=>{const o=document.createElement("option");o.value=v;o.textContent=l[0].toUpperCase()+l.slice(1);p.append(o)});p.value="month";
    sel.onchange=()=>setKind(sel.value);
    PRESETS.forEach(([l,k,v,pp])=>{const b=h("button","",l);b.type="button";b.onclick=()=>{setKind(k);p.value=pp;t.value=String(v).replace(".",",");t.focus()};document.getElementById("gopre").append(b)});
    document.getElementById("goadd").onclick=openM;document.getElementById("goadd2").onclick=openM;
    document.getElementById("goclose").onclick=closeM;modal().addEventListener("click",e=>{if(e.target===modal())closeM()});addEventListener("keydown",e=>{if(e.key==="Escape"&&!modal().hidden)closeM()});
    document.getElementById("goform").onsubmit=async e=>{e.preventDefault();
      const kd=sel.value,target=num(t.value),m=document.getElementById("gomsg");
      if(kd!=="custom"&&(target==null||target<=0)){m.textContent="Indiquez une valeur supérieure à 0.";return}
      if(kd==="custom"&&!ti.value.trim()){m.textContent="Donnez un titre à votre objectif.";return}
      if(goals.length>=40){m.textContent="Maximum 40 objectifs : supprimez-en un.";return}
      const g={id:PID+Date.now().toString(36)+Math.random().toString(36).slice(2,5),kind:kd,title:ti.value.trim().slice(0,80),created:Date.now()};
      if(kd==="custom"){g.done=false;if(due.value)g.due=due.value}else{g.target=target;g.period=p.value}
      m.textContent="";try{await save(g);t.value=ti.value=due.value="";closeM()}catch{m.textContent="L'objectif n'a pas pu être enregistré."}};
    setKind("profit")}
  function subscribe(){if(!useCloud()||cloud)return;cloud=true;
    moveCol.onSnapshot(s=>{goals=s.docs.filter(d=>d.id.startsWith(PID)).map(d=>({...d.data(),id:d.id}));draw()},()=>{})}
  load();form();draw();
  const r0=window.render;if(typeof r0==="function")window.render=function(){const r=r0.apply(this,arguments);try{draw()}catch{}return r};
  addEventListener("hashchange",()=>{if(location.hash==="#objectifs"){animNext=true;draw()}});
  const iv=setInterval(()=>{subscribe();if(cloud)clearInterval(iv)},500);setTimeout(()=>clearInterval(iv),30000);
})();
