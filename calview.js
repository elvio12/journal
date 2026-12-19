/* Calendrier : tuiles détaillées (gain, nombre de trades, % de réussite) + résumé par semaine */
(function(){
  "use strict";
  const fmt=v=>(v>0?"+":v<0?"−":"")+new Intl.NumberFormat("fr-FR",{notation:"compact",maximumFractionDigits:2}).format(Math.abs(v));
  const E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  window.calExtra=function(m,days,list,closed){
    try{
      const cal=document.getElementById("cal");if(!cal)return;
      const [y,mo]=m.split("-").map(Number),nd=new Date(y,mo,0).getDate(),lead=(new Date(y,mo-1,1).getDay()+6)%7;
      const byDay={};for(const t of closed)if(t.date.startsWith(m)){const d=+t.date.slice(8);(byDay[d]=byDay[d]||[]).push(t)}
      const total=Object.values(days).reduce((a,b)=>a+b,0),nTrade=days&&Object.values(byDay).reduce((a,b)=>a+b.length,0),nDays=Object.keys(byDay).length;
      // barre du haut
      let hd=document.getElementById("calhd");
      if(!hd){hd=E("div");hd.id="calhd";cal.parentNode.insertBefore(hd,cal);
        const today=E("button","small","Ce mois-ci");today.type="button";today.id="caltoday";today.onclick=()=>{month=new Date().toLocaleDateString("sv-SE").slice(0,7);day=null;drawCal()};
        hd.append(today,E("span","calsp"),E("span","calsl","Stats du mois :"),E("b","calpl"),E("span","calpd"))}
      const pl=hd.querySelector(".calpl");pl.textContent=fmt(total);pl.className="calpl "+(total>0?"up":total<0?"down":"");
      hd.querySelector(".calpd").textContent=nDays+" jour"+(nDays>1?"s":"");
      // grille
      const tod=new Date().toLocaleDateString("sv-SE"),cells=[];
      ["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"].forEach(x=>cells.push(E("div",x==="Sam"||x==="Dim"?"h we":"h",x)));cells.push(E("div","h wkh",""));
      const old=[...cal.querySelectorAll("button")];
      const btn={};old.forEach(b=>{if(b.dataset.d)btn[+b.dataset.d.slice(8)]=b});
      let col=0,wk=1,ws=0,wd=0,wt=0;
      const flush=()=>{const c=E("div","wk"+(ws>0?" up":ws<0?" down":""));c.append(E("span","wkn","Semaine "+wk),E("b","wkv",wd?fmt(ws):"0"),E("span","wkd",wd+" jour"+(wd>1?"s":"")));cells.push(c);wk++;ws=0;wd=0;wt=0;col=0};
      for(let i=0;i<lead;i++){cells.push(E("div","v"));col++}
      for(let d=1;d<=nd;d++){
        const b=btn[d];if(!b){continue}
        const ts=byDay[d]||[],v=days[d];
        b.classList.add("cd");
        if(ts.length){const w=ts.filter(t=>pnl(t)>0).length;
          const tr=E("span","ct",ts.length+" trade"+(ts.length>1?"s":"")),wr=E("span","cw",Math.round(100*w/ts.length)+"%");
          const big=b.querySelector("b");if(big)big.textContent=fmt(v);
          b.insertBefore(tr,b.querySelector(".dots"));b.insertBefore(wr,b.querySelector(".dots"));ws+=v;wd++;wt+=ts.length}
        const date=m+"-"+String(d).padStart(2,"0");if(date===tod)b.classList.add("istoday");
        cells.push(b);col++;if(col===7)flush()}
      if(col>0){while(col<7){cells.push(E("div","v"));col++}flush()}
      cal.replaceChildren(...cells);cal.classList.add("cal2");
    }catch(e){}
  };
})();
