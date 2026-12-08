/* Export PDF du journal : généré dans le navigateur (aucun service externe) */
(function(){
  const W=842,H=595,M=36;
  const enc=s=>{let o="";for(const ch of String(s??"")){let c=ch.charCodeAt(0);if(c===0x202f||c===0xa0)c=32;else if(ch==="€")c=0x80;else if(ch==="—"||ch==="–")c=0x97;else if(ch==="’")c=0x92;else if(c>255)c=63;o+=String.fromCharCode(c)}return o.replace(/([\\()])/g,"\\$1")};
  const fmt=v=>v==null?"—":(typeof v==="number"?String(Math.round(v*1e6)/1e6).replace(".",","):v);
  function build(secs){
    const pages=[];let cur,y;
    const txt=(x,yy,s,size,bold,rgb)=>`BT /${bold?"F2":"F1"} ${size} Tf ${rgb||"0.1 0.12 0.16"} rg ${x} ${yy} Td (${enc(s)}) Tj ET\n`;
    const trunc=(s,n)=>{s=String(s??"");return s.length>n?s.slice(0,n-1)+"…":s};
    for(const sec of secs){
      const cols=sec.cols;let n=0;
      const newPage=first=>{cur="";pages.push(cur);y=H-M;
        cur+=`0.12 0.4 0.95 rg ${M} ${H-M-4} 4 22 re f\n`+txt(M+12,H-M,sec.title,16,true)+txt(M+12,H-M-14,sec.sub,9,false,"0.4 0.45 0.5");y=H-M-40;
        if(first){let x=M;for(const [k,v,col] of sec.summary){cur+=`0.95 0.96 0.98 rg ${x} ${y-30} 120 36 re f\n`+txt(x+8,y-8,k,8,false,"0.4 0.45 0.5")+txt(x+8,y-24,v,12,true,col||"0.1 0.12 0.16");x+=128}y-=52}
        let x=M;cur+=`0.12 0.4 0.95 rg ${M} ${y-4} ${W-2*M} 18 re f\n`;for(const [nm,w,a] of cols){cur+=txt(a==="r"?x+w-6-nm.length*4.6:x+6,y,nm,9,true,"1 1 1");x+=w}y-=20};
      newPage(true);
      for(const row of sec.rows){if(y<M+16){pages[pages.length-1]=cur;newPage(false)}
        if(n%2)cur+=`0.97 0.97 0.99 rg ${M} ${y-4} ${W-2*M} 15 re f\n`;
        let x=M;row.cells.forEach((v,i)=>{const [,w,a,mx]=cols[i];v=trunc(v,mx||40);const col=row.color&&row.color[i]?row.color[i]:null;cur+=txt(a==="r"?x+w-6-String(v).length*4.4:x+6,y,v,8.5,false,col);x+=w});
        y-=15;n++}
      pages[pages.length-1]=cur}
    const objs=[];const add=s=>{objs.push(s);return objs.length};
    add("<< /Type /Catalog /Pages 2 0 R >>");add("");add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
    const kids=[];pages.forEach((c,i)=>{const foot=`BT /F1 8 Tf 0.5 0.5 0.55 rg ${W-M-60} 18 Td (Page ${i+1} / ${pages.length}) Tj ET\n`;const s=c+foot;const cid=objs.length+2;const pid=add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${cid} 0 R >>`);add(`<< /Length ${s.length} >>\nstream\n${s}endstream`);kids.push(pid+" 0 R")});
    objs[1]=`<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${kids.length} >>`;
    let out="%PDF-1.4\n",off=[];objs.forEach((o,i)=>{off.push(out.length);out+=`${i+1} 0 obj\n${o}\nendobj\n`});
    const xr=out.length;out+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+off.map(o=>String(o).padStart(10,"0")+" 00000 n \n").join("")+`trailer\n<< /Size ${objs.length+1} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`;
    const u=new Uint8Array(out.length);for(let i=0;i<out.length;i++)u[i]=out.charCodeAt(i)&255;return new Blob([u],{type:"application/pdf"});
  }
  const GREEN="0 0.55 0.33",RED="0.8 0.2 0.15";
  function capitalSec(){
    const L=ledger(),K={dep:"Dépôt",ret:"Retrait",gain:"Gain",perte:"Perte",zero:"À zéro"};
    return{title:"Capital",sub:"Dépôts, retraits et résultats des trades"+(demo?" · EXEMPLE FICTIF":""),
      summary:[["Capital de départ",money(L.start)],["Dépôts",signed(L.sum.dep),GREEN],["Retraits",L.sum.ret?signed(-L.sum.ret):money(0),RED],["Gains",signed(L.sum.gain),GREEN],["Pertes",L.sum.perte?signed(-L.sum.perte):money(0),RED],["Solde actuel",money(L.balance)]],
      cols:[["Date",70,"l"],["Type",80,"l"],["Détail",250,"l",44],["Montant",110,"r"],["Solde",110,"r"],["Capital versé",110,"r"]],
      rows:L.events.slice().reverse().map(e=>({cells:[e.date,K[e.kind]||e.kind,e.detail,signed(e.amount),money(e.balance),money(e.put)],color:{3:e.amount>=0?GREEN:RED}}))};
  }
  function exportPdf(){
    let list=[...source()];const from=since("fper");if(from)list=list.filter(t=>t.date>=from);
    list.sort((a,b)=>b.date.localeCompare(a.date)||(b.created||0)-(a.created||0));
    const s=compute(list),per=$("fper").selectedOptions[0]?.textContent||"Toute la période";
    const sum=[["Résultat net",signed(s.sum),s.sum>=0?GREEN:RED],["Trades clôturés",String(s.n)],["Taux de réussite",s.rate==null?"—":fmt(Math.round(s.rate*10)/10)+" %"],["Profit factor",s.pf==null?"—":fmt(Math.round(s.pf*100)/100)],["Gains",signed(s.win),GREEN],["Pertes",s.loss?signed(-s.loss):money(0),RED]];
    const cols=[["Date",58,"l"],["Actif",70,"l"],["Sens",46,"l"],["Stratégie",120,"l",20],["Entrée",62,"r"],["Sortie",62,"r"],["Qté",50,"r"],["Résultat net",96,"r"],["R",42,"r"],["État d'esprit",150,"l",26]];
    const rows=list.map(t=>{const p=pnl(t),r=rmult(t);return{cells:[t.date,t.sym,t.side==="short"||t.side==="vente"?"Vente":"Achat",t.strat,fmt(t.entry),fmt(t.exit),fmt(t.qty),p==null?"En cours":signed(p),r==null?"—":fmt(Math.round(r*100)/100),t.mood],color:{7:p==null?null:p>=0?GREEN:RED}}});
    const secs=[{title:"AZJOURNALTRADE — Journal de trading",sub:`${per} · ${list.length} trade(s) · édité le ${new Date().toLocaleDateString("fr-FR")}${demo?" · EXEMPLE FICTIF":""}`,summary:sum,cols,rows}];
    try{secs.push(capitalSec())}catch{}
    const blob=build(secs);
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="journal-trading.pdf";document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);
  }
  /* CSV : un seul fichier. Le tableau du journal vient en premier (réimportable), puis une section « # CAPITAL » que l'import ignore. */
  async function saveCsv(){
    if(!dl)return;const K={dep:"Dépôt",ret:"Retrait",gain:"Gain",perte:"Perte",zero:"À zéro"};
    const q=v=>{let s=String(v??"");if(typeof v==="string"&&/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'},fr=v=>typeof v==="number"?String(v).replace(".",","):v,row=r=>r.map(fr).map(q).join(";");
    const head=["Date","Actif","Sens","Stratégie","Entrée","Sortie","Quantité","Valeur du point","Stop","Frais","Notes","État d'esprit","Plan respecté","TP1","TP2","TP3","Quantité TP1","Quantité TP2","Quantité TP3","Heure d'entrée","Heure de sortie","Résultat net","R"];
    const lines=[head,...trades.map(t=>[...FIELDS.map(f=>t[f]),pnl(t),rmult(t)])].map(row);
    try{const L=ledger();lines.push("","# CAPITAL",row(["Date","Type","Détail","Montant","Solde","Capital versé"]),row(["","Capital de départ","",L.start,L.start,L.start]),...L.events.map(e=>row([e.date,K[e.kind]||e.kind,e.detail,e.amount,e.balance,e.put])))}catch{}
    try{await dl.save({filename:"journal-trading.csv",data:"\ufeff"+lines.join("\r\n")})}catch(e){if(e.code!=="declined")$("status").textContent="L'export n'a pas abouti. Réessayez."}
  }
  const ex=document.getElementById("export");if(ex)ex.onclick=saveCsv;
  window.exportJournalPdf=exportPdf;
  const ref=document.getElementById("hexport")||document.getElementById("import");
  const b=document.createElement("button");b.type="button";b.id="hpdf";b.className=ref?ref.className:"";b.textContent="Exporter en PDF";b.onclick=exportPdf;
  ref.after(b);
  const sync=()=>{b.disabled=!source().length;b.hidden=false};setInterval(sync,1000);sync();
})();
