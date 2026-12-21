/* Export PDF du journal (style « journal de trading professionnel ») : généré dans le navigateur, aucun service externe */
(function(){
  const W=595,H=842,M=36,CW=W-2*M;
  let NAVY="0.17 0.10 0.29",GOLD="0.89 0.34 0.48",ACC2="0.98 0.55 0.66",L1="0.92 0.86 0.96",L2="0.78 0.70 0.86";const GRAY="0.42 0.45 0.5",INK="0.1 0.12 0.16",LIGHT="0.955 0.96 0.97",GREEN="0 0.55 0.33",RED="0.8 0.2 0.15",WHITE="1 1 1";
  const enc=s=>{let o="";for(const ch of String(s??"")){let c=ch.charCodeAt(0);if(c===0x202f||c===0xa0)c=32;else if(ch==="€")c=0x80;else if(ch==="—"||ch==="–")c=0x97;else if(ch==="’"||ch==="‘")c=0x92;else if(ch==="•")c=0x95;else if(ch==="…")c=0x85;else if(ch==="→")c=0x2d;else if(c>255)c=63;o+=String.fromCharCode(c)}return o.replace(/([\\()])/g,"\\$1")};
  const fmt=v=>v==null||v===""?"—":(typeof v==="number"?String(Math.round(v*1e6)/1e6).replace(".",","):v);
  const tw=(s,size,bold)=>String(s).length*size*(bold?.56:.5);
  const trunc=(s,n)=>{s=String(s??"");return s.length>n?s.slice(0,n-1)+"…":s};
  const dfr=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||"")?d.slice(8)+" / "+d.slice(5,7)+" / "+d.slice(0,4):"____ / ____ / 20____";
  function wrap(s,n){const out=[];for(const para of String(s||"").split(/\r?\n/)){let l="";for(const w of para.split(/\s+/)){if(!w)continue;if((l+" "+w).trim().length>n){if(l)out.push(l);l=w}else l=(l+" "+w).trim()}out.push(l)}return out.filter((x,i,a)=>x||i<a.length-1)}
  /* pages : on stocke directement le contenu */
  function build(builder){
    const pages=[];let cur="",y=0;
    const ctx={
      get y(){return y},set y(v){y=v},add(s){cur+=s},
      page(first,meta){if(pages.length||cur)pages.push(cur);cur="";y=0;this._first=first;this._meta=meta;header(first,meta)}
    };
    const T=(x,yy,s,size,font,rgb)=>`BT /${font||"F1"} ${size} Tf ${rgb||INK} rg ${x.toFixed(1)} ${yy.toFixed(1)} Td (${enc(s)}) Tj ET\n`;
    const R=(x,yy,w,h,rgb)=>`${rgb} rg ${x} ${yy} ${w} ${h} re f\n`;
    const Ln=(x1,y1,x2,y2,rgb,lw)=>`${rgb||"0.85 0.86 0.9"} RG ${lw||.5} w ${x1} ${y1} m ${x2} ${y2} l S\n`;
    const BOX=(x,yy,s,on,rgb,fill)=>`${rgb} RG 0.8 w ${x} ${yy} ${s} ${s} re S\n`+(on?`${fill||rgb} rg ${x+1.6} ${yy+1.6} ${s-3.2} ${s-3.2} re f\n`:"");
    function header(first,meta){
      if(first){y=H-100;return}
      else{cur+=R(0,H-30,W,30,NAVY)+R(0,H-33,W,3,GOLD)+T(M,H-20,"AZJOURNAL",10,"F2",WHITE)+T(M+"AZJOURNAL".length*10*.7,H-20,"TRADE",10,"F2",ACC2);if(meta&&typeof meta==="string")cur+=T(W-M-tw(meta,8),H-20,meta,8,"F1",GOLD);y=H-33-16}}
    builder({ctx,T,R,Ln,BOX});
    pages.push(cur);
    const objs=[];const add=s=>{objs.push(s);return objs.length};
    add("<< /Type /Catalog /Pages 2 0 R >>");add("");
    add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>");
    const kids=[];pages.forEach((c,i)=>{const foot=R(M,28,CW,0.6,"0.85 0.86 0.9")+T(M,18,"AZJOURNALTRADE  •  Document personnel  •  Le trading comporte un risque de perte en capital.",7,"F1",GRAY)+T(W-M-tw("Page "+(i+1)+" / "+pages.length,7),18,"Page "+(i+1)+" / "+pages.length,7,"F1",GRAY);const s=c+foot;const cid=objs.length+2;const pid=add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${cid} 0 R >>`);add(`<< /Length ${s.length} >>\nstream\n${s}endstream`);kids.push(pid+" 0 R")});
    objs[1]=`<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${kids.length} >>`;
    let out="%PDF-1.4\n",off=[];objs.forEach((o,i)=>{off.push(out.length);out+=`${i+1} 0 obj\n${o}\nendobj\n`});
    const xr=out.length;out+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+off.map(o=>String(o).padStart(10,"0")+" 00000 n \n").join("")+`trailer\n<< /Size ${objs.length+1} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`;
    const u=new Uint8Array(out.length);for(let i=0;i<out.length;i++)u[i]=out.charCodeAt(i)&255;return new Blob([u],{type:"application/pdf"});
  }
  /* Couleurs : suivent la palette choisie (bouton « Thèmes ») ; sans choix, prune et corail */
  const hsl=(h,s,l)=>{s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return[f(0),f(8),f(4)]};
  const hex2=h=>{const n=parseInt(h.slice(1),16);return[(n>>16)/255,((n>>8)&255)/255,(n&255)/255]};
  const rgbS=c=>c.map(v=>v.toFixed(3)).join(" "),rgbH=c=>"FF"+c.map(v=>Math.round(Math.max(0,Math.min(1,v))*255).toString(16).padStart(2,"0")).join("").toUpperCase();
  const mix=(a,b,t)=>a.map((v,i)=>v*(1-t)+b[i]*t);
  function getTheme(){
    let pal=null;try{const v=localStorage.getItem("az-palette");if(v!==""&&v!=null)pal=v}catch{}
    const out={navy:[.17,.10,.29],acc:[.89,.34,.48],acc2:[.98,.55,.66],l1:[.92,.86,.96],l2:[.78,.70,.86]};
    if(pal!=null){try{const cs=getComputedStyle(document.documentElement),acc=cs.getPropertyValue("--acc").trim(),bg=/hsl\(\s*([\d.]+)\s+([\d.]+)%/.exec(cs.getPropertyValue("--bg"));
      if(/^#[0-9a-f]{6}$/i.test(acc)&&bg){const h=+bg[1],sat=Math.min(55,+bg[2]*1.1)||0;out.navy=hsl(h,sat,17);out.acc=hex2(acc);const lum=.3*out.acc[0]+.59*out.acc[1]+.11*out.acc[2];out.acc=lum<.38?mix(out.acc,[1,1,1],.35):out.acc;out.acc2=mix(out.acc,[1,1,1],.3);out.l1=hsl(h,sat?40:0,88);out.l2=hsl(h,sat?30:0,74)}}catch{}}
    return out}
  function applyTheme(){const t=getTheme();NAVY=rgbS(t.navy);GOLD=rgbS(t.acc);ACC2=rgbS(t.acc2);L1=rgbS(t.l1);L2=rgbS(t.l2);window.__jtheme={navy:rgbH(t.navy),acc:rgbH(t.acc),l1:rgbH(t.l1)}}
  const isShort=t=>t.side==="short"||t.side==="vente";
  const NAME1="AZJOURNAL",NAME2="TRADE",TAG="ANALYTICS TERMINAL  •  JOURNAL DE TRADING";
  /* ---- statistiques partagées (PDF + Excel) ---- */
  function stats(list){
    const s=compute(list),closed=list.filter(t=>pnl(t)!=null),by={},mo={};
    for(const t of closed){const p=pnl(t);const a=by[t.sym]=by[t.sym]||{sym:t.sym,n:0,sum:0,w:0};a.n++;a.sum+=p;if(p>0)a.w++;const m=t.date.slice(0,7),b=mo[m]=mo[m]||{m,n:0,sum:0,w:0};b.n++;b.sum+=p;if(p>0)b.w++}
    const ps=closed.map(pnl);
    return{s,assets:Object.values(by).sort((x,y)=>y.sum-x.sum),months:Object.values(mo).sort((x,y)=>x.m.localeCompare(y.m)),best:ps.length?Math.max(...ps):null,worst:ps.length?Math.min(...ps):null,
      plan:{ok:list.filter(t=>t.plan==="Oui").length,tot:list.filter(t=>t.plan).length}}}
  window.__jstats=stats;
  const who=()=>{const h=document.getElementById("hello");const m=h&&!h.hidden?/Bonjour,\s*([^·]+)/.exec(h.textContent):null;return m?m[1].trim():""};
  /* logo vectoriel : chandeliers + courbe */
  const logo=(x,yy,k)=>{const u=k/44;let o=`0.09 0.05 0.16 rg ${x} ${yy} ${k} ${k} re f\n`;
    [[8,10,8,16,ACC2],[19,14,8,18,GOLD],[30,8,8,22,ACC2]].forEach(([cx,by,w,h,c])=>{o+=`${c} rg ${x+cx*u} ${yy+by*u} ${w*u} ${h*u} re f\n`});
    o+=`1 1 1 RG ${1.6*u} w ${x+6*u} ${yy+16*u} m ${x+17*u} ${yy+26*u} l ${x+25*u} ${yy+20*u} l ${x+38*u} ${yy+36*u} l S\n0.98 0.55 0.66 rg ${x+36*u} ${yy+34*u} ${4*u} ${4*u} re f\n`;return o};
  function blankMode(t){return !t||t.__blank}
  function card(ctx,P,t,i,blank){
    const {T,R,Ln,BOX}=P;const CH=200,x=M,w=CW;if(ctx.y-CH<40)ctx.page(false,ctx.runTitle);
    const top=ctx.y,p=blank?null:pnl(t),r=blank?null:rmult(t),dot=(xx,yy,ww)=>`0.6 0.62 0.68 RG 0.6 w [1.2 2] 0 d ${xx} ${yy} m ${xx+ww} ${yy} l S [] 0 d\n`;
    ctx.add(R(x,top-22,w,22,NAVY)+R(x,top-22,5,22,GOLD)+T(x+16,top-15,"POSITION N° "+String(i+1).padStart(2,"0"),10,"F2",WHITE)+T(x+150,top-14.5,"DIRECTION",6.5,"F2",L2));
    const sh=!blank&&isShort(t);let bx=x+200;
    [["ACHAT (LONG)",!blank&&!sh],["VENTE (SHORT)",sh]].forEach(([l,on])=>{ctx.add(BOX(bx,top-17,7,on,WHITE,WHITE)+T(bx+11,top-15,l,7.5,"F1",WHITE));bx+=88});
    const dt="Date : "+(blank?"____ / ____ / 20____":dfr(t.date));ctx.add(T(x+w-10-tw(dt,8.5),top-15,dt,8.5,"F1",WHITE));
    ctx.add(`${NAVY} RG 0.9 w ${x} ${top-CH} ${w} ${CH-22} re S\n`);
    const cell=(col,row,label,val,rgb,bold)=>{const cw=w/3,cx=x+col*cw+8,ry=top-22-row*30;ctx.add(T(cx,ry-10,label,6.5,"F2",GRAY));
      if(blank)ctx.add(dot(cx,ry-25,cw-18));else ctx.add(T(cx,ry-24,trunc(val,Math.floor((cw-14)/5.2)),10,bold?"F2":"F1",rgb||INK));
      if(col)ctx.add(Ln(x+col*cw,ry,x+col*cw,ry-30,"0.9 0.91 0.94"));ctx.add(Ln(x,ry-30,x+w,ry-30,"0.9 0.91 0.94"))};
    const hrs=blank?"":[t.tin,t.tout].filter(Boolean).join(" → ");
    if(blank){cell(0,0,"ACTIF / INDICE");cell(1,0,"SETUP / STRATÉGIE");cell(2,0,"TIMEFRAME");cell(0,1,"ENTRÉE (PRIX / HEURE)");cell(1,1,"STOP LOSS / TAKE PROFIT");cell(2,1,"RATIO R:R");cell(0,2,"TAILLE (LOTS / % RISQUE)");cell(1,2,"SORTIE (PRIX / HEURE)");cell(2,2,"RÉSULTAT NET (P/L)")}
    else{cell(0,0,"ACTIF / INDICE",t.sym||"—",null,true);cell(1,0,"SETUP / STRATÉGIE",t.strat||"—");cell(2,0,"HEURES (ENTRÉE → SORTIE)",hrs||"—");
      cell(0,1,"ENTRÉE (PRIX)",fmt(t.entry));cell(1,1,"STOP LOSS / TAKE PROFIT",(t.stop!=null?"SL "+fmt(t.stop):"SL —")+"  ·  "+(t.tp1!=null?"TP "+fmt(t.tp1):"TP —"));cell(2,1,"RATIO R:R",r==null?"—":fmt(Math.round(r*100)/100)+" R");
      cell(0,2,"TAILLE (LOTS)",fmt(t.qty));cell(1,2,"SORTIE (PRIX)",t.exit==null?"En cours":fmt(t.exit));cell(2,2,"RÉSULTAT NET (P/L)",p==null?"En cours":signed(p),p==null?GRAY:p>=0?GREEN:RED,true)}
    const by=top-22-90;ctx.add(R(x+.5,by-30,w-1,29.5,LIGHT));
    const grp=(cx,label,opts)=>{ctx.add(T(cx,by-10,label,6.5,"F2",GRAY));let ox=cx;opts.forEach(([l,on])=>{ctx.add(BOX(ox,by-25,7,on,"0.35 0.38 0.45",NAVY)+T(ox+11,by-24,l,8,"F1",INK));ox+=14+tw(l,8)+10})};
    if(blank){grp(x+8,"ISSUE",[["Gain"],["Perte"],["Break-even"]]);grp(x+w/3+8,"PLAN RESPECTÉ ?",[["Oui"],["Partiellement"],["Non"]]);grp(x+2*w/3+8,"ÉTAT ÉMOTIONNEL (1 – 5)",[["1"],["2"],["3"],["4"],["5"]])}
    else{grp(x+8,"ISSUE",[["Gain",p!=null&&p>0],["Perte",p!=null&&p<0],["Break-even",p===0]]);grp(x+w/3+8,"PLAN RESPECTÉ ?",[["Oui",t.plan==="Oui"],["Non",t.plan==="Non"]]);
      ctx.add(T(x+2*w/3+8,by-10,"ÉTAT ÉMOTIONNEL",6.5,"F2",GRAY)+T(x+2*w/3+8,by-24,trunc(t.mood||"Non précisé",28),9,t.mood?"F2":"F1",t.mood?INK:GRAY))}
    const ny=by-30;ctx.add(T(x+8,ny-11,"ANALYSE PSYCHOLOGIQUE & COMMENTAIRES TECHNIQUES",6.5,"F2",GRAY));
    const lines=blank?[]:wrap(t.memo,104).slice(0,3);for(let k=0;k<3;k++){const ly=ny-28-k*14;ctx.add(Ln(x+8,ly-3,x+w-8,ly-3,"0.82 0.84 0.88"));if(lines[k])ctx.add(T(x+9,ly,trunc(lines[k],112),8.5,"F1",INK))}
    ctx.y=top-CH-12}
  function summaryBand(ctx,P,vals,blank){const {T,R}=P;if(ctx.y-60<40)ctx.page(false,ctx.runTitle);const sy=ctx.y;ctx.add(R(M,sy-54,CW,54,NAVY)+R(M,sy-3,CW,3,GOLD));
    vals.forEach(([k,v,rgb],i)=>{const cx=M+i*CW/4+12;ctx.add(T(cx,sy-20,k,7,"F2",GOLD));if(blank)ctx.add(`${L2} RG 0.6 w [1.2 2] 0 d ${cx} ${sy-42} m ${cx+CW/4-26} ${sy-42} l S [] 0 d\n`);else ctx.add(T(cx,sy-40,v,13,"F2",rgb||WHITE))});ctx.y=sy-54-14}
  function bandHeader(P,ctx,sub){const {T,R}=P;ctx.add(R(0,H-96,W,96,NAVY)+R(0,H-100,W,4,GOLD)+logo(M,H-72,44)+T(M+58,H-44,NAME1,26,"F2",WHITE)+T(M+58+NAME1.length*26*.7,H-44,NAME2,26,"F2",ACC2)+T(M+58,H-62,TAG,8,"F1",GOLD)+T(M+58,H-76,sub,8.5,"F1",L1));
    const q="« Le risque vient de ne pas savoir ce que l’on fait. »";ctx.add(T(W-M-tw(q,8),H-78,q,8,"F3",L1)+T(W-M-tw("Warren Buffett",7.5),H-90,"Warren Buffett",7.5,"F1",L2))}
  function metaBand(P,ctx,meta,blank){const {T,R,Ln}=P;const y=ctx.y;ctx.add(R(M,y-40,CW,40,LIGHT)+`0.86 0.87 0.9 RG 0.5 w ${M} ${y-40} ${CW} 40 re S\n`);const cw=CW/4;
    meta.forEach(([k,v],i)=>{const x=M+i*cw+10;if(i)ctx.add(Ln(M+i*cw,y-6,M+i*cw,y-34));ctx.add(T(x,y-14,k,6.8,"F2",GRAY));if(blank)ctx.add(`0.6 0.62 0.68 RG 0.6 w [1.2 2] 0 d ${x} ${y-31} m ${x+cw-20} ${y-31} l S [] 0 d\n`);else ctx.add(T(x,y-30,trunc(v,24),10.5,"F2",INK))});ctx.y=y-54}
  const sect=(P,ctx,label)=>{const {T,R}=P;ctx.add(T(M,ctx.y-8,label,8,"F2",NAVY)+R(M,ctx.y-13,CW,0.8,GOLD));ctx.y-=24};
  function out(blob,name){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
  function exportPdf(){
    applyTheme();let list=[...source()];const from=since("fper");if(from)list=list.filter(t=>t.date>=from);
    list.sort((a,b)=>a.date.localeCompare(b.date)||(a.created||0)-(b.created||0));
    const per=$("fper").selectedOptions[0]?.textContent||"Toute la période",st=stats(list),s=st.s;
    let led=null;try{led=ledger()}catch{}
    const meta=[["PÉRIODE",per],["TRADER",who()||"—"],["CAPITAL DE DÉPART",led?money(led.start):"—"],["SOLDE ACTUEL",led?money(led.balance):"—"]];
    const blob=build(P=>{const {ctx,T,R,Ln}=P;
      ctx.runTitle=per+" · "+list.length+" trade(s)";
      ctx.page(true,null);bandHeader(P,ctx,"Rapport du "+new Date().toLocaleDateString("fr-FR")+(demo?"  ·  EXEMPLE FICTIF":""));ctx.y=H-100-14;metaBand(P,ctx,meta);
      // KPI
      sect(P,ctx,"PERFORMANCE");
      const kp=[["RÉSULTAT NET",signed(s.sum),s.sum>=0?GREEN:RED],["TRADES CLÔTURÉS",String(s.n)+(s.open?" (+"+s.open+" en cours)":"")],["TAUX DE RÉUSSITE",s.rate==null?"—":fmt(Math.round(s.rate*10)/10)+" %"],["PROFIT FACTOR",s.pf==null?"—":fmt(Math.round(s.pf*100)/100)],
        ["GAIN MOYEN",s.aw==null?"—":signed(s.aw),GREEN],["PERTE MOYENNE",s.al==null?"—":signed(s.al),RED],["DRAWDOWN MAX",s.dd?signed(-s.dd):money(0),RED],["ESPÉRANCE / TRADE",s.exp==null?"—":signed(s.exp),s.exp>=0?GREEN:RED]];
      const kw=(CW-24)/4;kp.forEach(([k,v,c],i)=>{const cx=M+(i%4)*(kw+8),cy=ctx.y-Math.floor(i/4)*52;ctx.add(R(cx,cy-44,kw,44,LIGHT)+R(cx,cy-44,2.5,44,GOLD)+T(cx+10,cy-14,k,6.5,"F2",GRAY)+T(cx+10,cy-33,trunc(v,16),13,"F2",c||INK))});ctx.y-=108;
      // courbe
      sect(P,ctx,"COURBE DES RÉSULTATS CUMULÉS");
      const ch=150,cx0=M+46,cw=CW-56,cy0=ctx.y-ch;ctx.add(`0.88 0.89 0.92 RG 0.5 w ${M} ${cy0-14} ${CW} ${ch+14} re S\n`);
      const pts=s.curve.map(c=>c.sum);
      if(pts.length>1){const all=[0,...pts],mn=Math.min(...all),mx=Math.max(...all),rg=(mx-mn)||1,X=i=>cx0+cw*i/(pts.length-1),Y=v=>cy0+8+(ch-26)*(v-mn)/rg;
        for(const v of [mn,0,mx])if(mx!==mn||v===0){ctx.add(`0.9 0.91 0.94 RG 0.5 w ${cx0} ${Y(v).toFixed(1)} m ${cx0+cw} ${Y(v).toFixed(1)} l S\n`+T(M+6,Y(v)-2.5,signed(v).replace(/\s/g,""),6.5,"F1",GRAY))}
        let d=`${X(0).toFixed(1)} ${Y(pts[0]).toFixed(1)} m `;pts.forEach((v,i)=>{if(i)d+=`${X(i).toFixed(1)} ${Y(v).toFixed(1)} l `});
        ctx.add(`${s.sum>=0?"0.1 0.55 0.4":"0.8 0.25 0.2"} RG 1.6 w ${d}S\n`);
        const e=pts.length-1;ctx.add(`${NAVY} rg ${X(e)-2.5} ${Y(pts[e])-2.5} 5 5 re f\n`+T(cx0,cy0-8,s.curve[0].t.date,6.5,"F1",GRAY)+T(cx0+cw-tw(s.curve[e].t.date,6.5),cy0-8,s.curve[e].t.date,6.5,"F1",GRAY))}
      else ctx.add(T(M+16,cy0+ch/2,"Pas assez de trades clôturés pour tracer la courbe.",9,"F1",GRAY));
      ctx.y=cy0-30;
      // actifs + capital
      const colw=(CW-16)/2,ty=ctx.y;ctx.add(T(M,ty-8,"PAR ACTIF",8,"F2",NAVY)+R(M,ty-13,colw,0.8,GOLD)+T(M+colw+16,ty-8,"CAPITAL",8,"F2",NAVY)+R(M+colw+16,ty-13,colw,0.8,GOLD));
      let ay=ty-28;ctx.add(T(M+4,ay,"Actif",7,"F2",GRAY)+T(M+90,ay,"Trades",7,"F2",GRAY)+T(M+130,ay,"Réussite",7,"F2",GRAY)+T(M+colw-4-tw("Résultat",7,true),ay,"Résultat",7,"F2",GRAY));ay-=13;
      st.assets.slice(0,6).forEach(a=>{ctx.add(T(M+4,ay,trunc(a.sym,12),8.5,"F2",INK)+T(M+94,ay,String(a.n),8.5,"F1",INK)+T(M+134,ay,Math.round(100*a.w/a.n)+" %",8.5,"F1",INK)+T(M+colw-4-tw(signed(a.sum),8.5),ay,signed(a.sum),8.5,"F2",a.sum>=0?GREEN:RED));ay-=13});
      if(!st.assets.length)ctx.add(T(M+4,ay,"Aucun trade clôturé.",8.5,"F1",GRAY));
      let cyy=ty-28;const cx2=M+colw+16;
      const caprows=led?[["Capital de départ",money(led.start)],["Dépôts",signed(led.sum.dep)],["Retraits",led.sum.ret?signed(-led.sum.ret):money(0)],["Gains",signed(led.sum.gain)],["Pertes",led.sum.perte?signed(-led.sum.perte):money(0)],["Solde actuel",money(led.balance)]]:[];
      caprows.forEach(([k,v],i)=>{ctx.add((i===5?R(cx2,cyy-4,colw,14,LIGHT):"")+T(cx2+4,cyy,k,8.5,i===5?"F2":"F1",INK)+T(cx2+colw-4-tw(v,8.5,i===5),cyy,v,8.5,i===5?"F2":"F1",INK));cyy-=14});
      ctx.y=Math.min(ay,cyy)-10;
      // positions
      ctx.page(false,ctx.runTitle);
      if(!list.length)ctx.add(T(M,ctx.y-20,"Aucun trade sur cette période.",11,"F1",GRAY));
      list.forEach((t,i)=>card(ctx,P,t,i,false));
      summaryBand(ctx,P,[["NB DE TRADES",String(list.length)],["GAGNANTS / PERDANTS",s.nw+" / "+s.nl],["RÉSULTAT NET",signed(s.sum),s.sum>=0?"0.45 0.9 0.65":"1 0.55 0.5"],["RESPECT DU PLAN",st.plan.tot?st.plan.ok+" / "+st.plan.tot+" ("+Math.round(100*st.plan.ok/st.plan.tot)+" %)":"—"]],false);
      // mois
      if(st.months.length>1){if(ctx.y<200)ctx.page(false,ctx.runTitle);sect(P,ctx,"RÉSULTATS PAR MOIS");
        const mc=[["Mois",110,"l"],["Trades",70,"r"],["Réussite",80,"r"],["Résultat",120,"r"]];let x=M;ctx.add(R(M,ctx.y-4,CW,17,NAVY)+R(M,ctx.y-5,CW,1.5,GOLD));
        for(const [nm,w2,a] of mc){ctx.add(T(a==="r"?x+w2-6-tw(nm,8,true):x+6,ctx.y,nm,8,"F2",WHITE));x+=w2}ctx.y-=20;
        st.months.forEach((m,k)=>{if(ctx.y<52)ctx.page(false,ctx.runTitle);if(k%2)ctx.add(R(M,ctx.y-4,CW,14,"0.965 0.97 0.98"));const vs=[m.m.slice(5)+" / "+m.m.slice(0,4),String(m.n),Math.round(100*m.w/m.n)+" %",signed(m.sum)];let xx=M;
          mc.forEach(([,w2,a],ci)=>{ctx.add(T(a==="r"?xx+w2-6-tw(vs[ci],8):xx+6,ctx.y,vs[ci],8,"F1",ci===3?(m.sum>=0?GREEN:RED):INK));xx+=w2});ctx.y-=14});ctx.y-=10}
      // capital détaillé
      try{const Lg=ledger(),K={dep:"Dépôt",ret:"Retrait",gain:"Gain",perte:"Perte",zero:"À zéro"};
        ctx.page(false,"Capital");ctx.add(T(M,ctx.y-6,"Capital",16,"F2",NAVY)+T(M,ctx.y-20,"Dépôts, retraits et résultats des trades"+(demo?" · EXEMPLE FICTIF":""),8,"F1",GRAY));ctx.y-=34;
        const cols=[["Date",62,"l"],["Type",58,"l"],["Détail",187,"l",36],["Montant",74,"r"],["Solde",72,"r"],["Capital versé",70,"r"]];
        const head=()=>{ctx.add(R(M,ctx.y-4,CW,17,NAVY)+R(M,ctx.y-5,CW,1.5,GOLD));let x=M;for(const [nm,cw2,a] of cols){ctx.add(T(a==="r"?x+cw2-6-tw(nm,8,true):x+6,ctx.y,nm,8,"F2",WHITE));x+=cw2}ctx.y-=20};head();
        Lg.events.slice().reverse().forEach((e,k)=>{if(ctx.y<52){ctx.page(false,"Capital");head()}
          if(k%2)ctx.add(R(M,ctx.y-4,CW,14,"0.965 0.97 0.98"));
          const vals=[e.date,K[e.kind]||e.kind,trunc(e.detail,36),signed(e.amount),money(e.balance),money(e.put)];let x=M;
          cols.forEach(([,cw2,a],ci)=>{const v=String(vals[ci]??"");ctx.add(T(a==="r"?x+cw2-6-tw(v,8):x+6,ctx.y,v,8,"F1",ci===3?(e.amount>=0?GREEN:RED):INK));x+=cw2});ctx.y-=14})}catch(e){}
    });
    out(blob,"journal-trading.pdf");
  }
  function exportBlank(){
    applyTheme();
    const blob=build(P=>{const {ctx,T}=P;ctx.runTitle="Feuille de session";ctx.page(false,"FEUILLE DE SESSION  •  à imprimer et à remplir à la main");
      metaBand(P,ctx,[["DATE DE SESSION"],["CAPITAL DE DÉPART"],["RISQUE MAX / JOUR"],["PLAN DE LA SESSION"]],true);
      for(let i=0;i<3;i++)card(ctx,P,{__blank:1},i,true);
      summaryBand(ctx,P,[["NB DE TRADES"],["GAGNANTS / PERDANTS"],["RÉSULTAT DU JOUR"],["RESPECT DU PLAN"]],true)});
    out(blob,"feuille-vierge-journal.pdf")}
  window.__jthemeApply=applyTheme;window.exportJournalPdf=exportPdf;window.exportBlankSheet=exportBlank;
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
  const ref=document.getElementById("hexport")||document.getElementById("import");
  const b=document.createElement("button");b.type="button";b.id="hpdf";b.className=ref?ref.className:"";b.textContent="Exporter en PDF";b.onclick=exportPdf;
  ref.after(b);
  const b2=document.createElement("button");b2.type="button";b2.id="hblank";b2.className=ref?ref.className:"";b2.textContent="Feuille vierge (PDF)";b2.onclick=exportBlank;b.after(b2);
  const sync=()=>{b.disabled=!source().length;b.hidden=false};setInterval(sync,1000);sync();
})();
