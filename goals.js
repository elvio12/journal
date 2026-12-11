/* Page « Objectifs » : objectifs chiffrés suivis automatiquement + objectifs libres */
(function(){
  const box=document.getElementById("gobox");if(!box)return;
  const LS="journal-objectifs",PID="obj_";
  const TYPES={profit:["Résultat net à atteindre","money","Ex. 500"],winrate:["Taux de réussite minimum (%)","pct","Ex. 55"],pf:["Profit factor minimum","num","Ex. 1,5"],trades:["Nombre de trades à prendre","int","Ex. 20"],maxloss:["Perte maximale autorisée","money","Ex. 200"],custom:["Objectif libre (à cocher)","none","—"]};
  const PER={week:"cette semaine",month:"ce mois-ci",year:"cette année",all:"depuis le début"};
  let goals=[],cloud=false;
  const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  const num=v=>{const n=parseFloat(String(v).replace(/\s/g,"").replace(",","."));return isFinite(n)?n:null};
  const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  function range(p){const n=new Date(),y=n.getFullYear(),m=n.getMonth();
    if(p==="week"){const d=new Date(n);d.setDate(n.getDate()-((n.getDay()+6)%7));return[iso(d),"9999"]}
    if(p==="month")return[iso(new Date(y,m,1)),"9999"];if(p==="year")return[y+"-01-01","9999"];return["0000","9999"]}
  function stats(p){const [a,b]=range(p);return compute((typeof source==="function"?source():trades).filter(t=>t.date>=a&&t.date<=b))}
  const fm=v=>typeof money==="function"?money(v):String(v);
  const fn=v=>String(Math.round(v*100)/100).replace(".",",");
  function evalGoal(g){
    const s=g.kind==="custom"?null:stats(g.period),t=g.target;let cur=0,pct=0,ok=false,bad=false,label="",rest="";
    if(g.kind==="profit"){cur=s.sum;pct=t>0?cur/t:0;ok=cur>=t;label=`${fm(cur)} / ${fm(t)}`;rest=ok?"Objectif atteint":`Il reste ${fm(Math.max(0,t-cur))}`}
    else if(g.kind==="winrate"){cur=s.rate==null?0:s.rate;pct=cur/t;ok=s.n>0&&cur>=t;label=`${s.rate==null?"—":fn(cur)+" %"} / ${fn(t)} %`;rest=s.n?`${s.n} trade(s) clôturé(s)`:"Aucun trade clôturé"}
    else if(g.kind==="pf"){cur=s.pf==null?0:s.pf;pct=cur/t;ok=s.pf!=null&&cur>=t;label=`${s.pf==null?"—":fn(cur)} / ${fn(t)}`;rest=ok?"Objectif atteint":"Gains ÷ pertes"}
    else if(g.kind==="trades"){cur=s.n;pct=cur/t;ok=cur>=t;label=`${cur} / ${t}`;rest=ok?"Objectif atteint":`Encore ${t-cur} trade(s)`}
    else if(g.kind==="maxloss"){cur=s.loss||0;pct=t>0?cur/t:0;bad=cur>t;ok=!bad;label=`${fm(cur)} / ${fm(t)} max`;rest=bad?`Limite dépassée de ${fm(cur-t)}`:`Marge restante : ${fm(t-cur)}`}
    else{ok=!!g.done;pct=ok?1:0;label=ok?"Atteint":"En cours";rest=g.due?`Échéance : ${g.due}`:""}
    return{pct:Math.max(0,Math.min(1,pct||0)),ok,bad,label,rest,warn:g.kind==="maxloss"&&!bad&&pct>=.8};
  }
  function load(){try{goals=JSON.parse(localStorage.getItem(LS)||"[]")}catch{goals=[]}}
  const persist=()=>{if(typeof demo!=="undefined"&&demo)return;try{localStorage.setItem(LS,JSON.stringify(goals))}catch{}};
  const useCloud=()=>typeof moveCol!=="undefined"&&moveCol;
  async function save(g){
    if(typeof demo!=="undefined"&&demo){const i=goals.findIndex(x=>x.id===g.id);i<0?goals.push(g):goals[i]=g;draw();return}
    if(useCloud()){const {id,...b}=g;await moveCol.doc(id).set(b)}else{const i=goals.findIndex(x=>x.id===g.id);i<0?goals.push(g):goals[i]=g;persist();draw()}}
  async function del(id){if(useCloud()&&!(typeof demo!=="undefined"&&demo))await moveCol.doc(id).delete();else{goals=goals.filter(g=>g.id!==id);persist();draw()}}
  function card(g){
    const e=evalGoal(g),c=h("div","gocard"+(e.ok&&g.kind!=="maxloss"?" gook":"")+(e.bad?" gobad":""));
    const top=h("div","gotop");top.append(h("b","",g.title||TYPES[g.kind][0]));
    const chip=h("span","gochip"+(e.bad?" bad":e.ok?" ok":e.warn?" warn":""),e.bad?"Dépassé":g.kind==="maxloss"?(e.warn?"Attention":"Respecté"):e.ok?"Atteint":"En cours");top.append(chip);c.append(top);
    c.append(h("div","gosub",g.kind==="custom"?"Objectif libre":(g.title?TYPES[g.kind][0]+" · ":"")+PER[g.period][0].toUpperCase()+PER[g.period].slice(1)));
    const bar=h("div","gobar"),f=h("i");f.style.width=Math.round(e.pct*100)+"%";bar.append(f);c.append(bar);
    const row=h("div","gorow");row.append(h("span","gol",e.label),h("span","gor",e.rest));c.append(row);
    const act=h("div","goact");
    if(g.kind==="custom"){const b=h("button","",g.done?"Marquer en cours":"Marquer atteint");b.type="button";b.onclick=()=>save({...g,done:!g.done});act.append(b)}
    const d=h("button","","Supprimer");d.type="button";d.onclick=()=>{if(confirm("Supprimer cet objectif ?"))del(g.id)};act.append(d);c.append(act);return c}
  function draw(){
    const list=document.getElementById("golist");if(!list)return;list.replaceChildren();
    const sorted=[...goals].sort((a,b)=>(a.created||0)-(b.created||0));
    sorted.forEach(g=>list.append(card(g)));
    const ev=sorted.map(evalGoal),won=ev.filter((e,i)=>e.ok&&sorted[i].kind!=="maxloss"||sorted[i].kind==="maxloss"&&e.ok&&false).length;
    const okc=ev.filter((e,i)=>sorted[i].kind==="maxloss"?false:e.ok).length,tot=sorted.filter(g=>g.kind!=="maxloss").length;
    document.getElementById("gosum").textContent=sorted.length?`${okc} objectif(s) atteint(s) sur ${tot}${sorted.some(g=>g.kind==="maxloss")?" · limites de perte suivies":""}`:"Aucun objectif pour l'instant. Ajoutez-en un ci-dessous.";
    document.getElementById("goempty").hidden=!!sorted.length;
  }
  function form(){
    const k=document.getElementById("gokind"),p=document.getElementById("goper"),t=document.getElementById("gotarget"),ti=document.getElementById("gotitle"),due=document.getElementById("godue");
    Object.entries(TYPES).forEach(([v,x])=>{const o=document.createElement("option");o.value=v;o.textContent=x[0];k.append(o)});
    Object.entries(PER).forEach(([v,l])=>{const o=document.createElement("option");o.value=v;o.textContent=l[0].toUpperCase()+l.slice(1);p.append(o)});p.value="month";
    const sync=()=>{const c=k.value==="custom";t.hidden=c;p.hidden=c;document.getElementById("godwrap").hidden=!c;t.placeholder=TYPES[k.value][2];ti.placeholder=c?"Ex. Relire mon plan chaque matin":"Titre (facultatif)"};
    k.onchange=sync;sync();
    document.getElementById("goform").onsubmit=async e=>{e.preventDefault();
      const kind=k.value,target=num(t.value),m=document.getElementById("gomsg");
      if(kind!=="custom"&&(target==null||target<=0)){m.textContent="Indiquez une valeur supérieure à 0.";return}
      if(kind==="custom"&&!ti.value.trim()){m.textContent="Donnez un titre à votre objectif.";return}
      if(goals.length>=40){m.textContent="Maximum 40 objectifs : supprimez-en un.";return}
      const g={id:PID+Date.now().toString(36)+Math.random().toString(36).slice(2,5),kind,title:ti.value.trim().slice(0,80),created:Date.now()};
      if(kind==="custom"){g.done=false;if(due.value)g.due=due.value}else{g.target=target;g.period=p.value}
      m.textContent="";try{await save(g);t.value=ti.value=due.value="";m.textContent="Objectif ajouté."}catch{m.textContent="L'objectif n'a pas pu être enregistré."}};
  }
  function subscribe(){if(!useCloud()||cloud)return;cloud=true;
    moveCol.onSnapshot(s=>{goals=s.docs.filter(d=>d.id.startsWith(PID)).map(d=>({...d.data(),id:d.id}));draw()},()=>{})}
  load();form();draw();
  const r0=window.render;if(typeof r0==="function")window.render=function(){const r=r0.apply(this,arguments);try{draw()}catch{}return r};
  const iv=setInterval(()=>{subscribe();if(cloud)clearInterval(iv)},500);setTimeout(()=>clearInterval(iv),30000);
})();
