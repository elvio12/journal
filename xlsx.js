/* Excel (.xlsx) : export au style du journal (bleu marine + or) et import (fichiers exportés ici ou modifiés dans Excel). Aucune bibliothèque externe. */
(function(){
  "use strict";
  let NAVY="FF2B1A4A",GOLD="FFE4577A",L1H="FFE6DAF2";
  const esc=s=>String(s).replace(/[<>&"]/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;"}[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"");
  // ---------- ZIP (sans compression) ----------
  const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
  const crc=u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
  function zip(files){
    const te=new TextEncoder(),parts=[],cen=[];let off=0;
    const u16=v=>[v&255,v>>8&255],u32=v=>[v&255,v>>8&255,v>>16&255,v>>24&255];
    for(const [name,data] of files){const nm=te.encode(name),d=typeof data==="string"?te.encode(data):data,c=crc(d);
      const lh=new Uint8Array([0x50,0x4b,3,4,...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(c),...u32(d.length),...u32(d.length),...u16(nm.length),...u16(0)]);
      parts.push(lh,nm,d);
      cen.push(new Uint8Array([0x50,0x4b,1,2,...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(c),...u32(d.length),...u32(d.length),...u16(nm.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]),nm);
      off+=lh.length+nm.length+d.length}
    let cl=0;for(const c of cen)cl+=c.length;
    const end=new Uint8Array([0x50,0x4b,5,6,0,0,0,0,...u16(files.length),...u16(files.length),...u32(cl),...u32(off),0,0]);
    return new Blob([...parts,...cen,end],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})}
  // ---------- feuille ----------
  const colL=i=>{let s="";i++;while(i>0){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s};
  const serial=iso=>/^\d{4}-\d{2}-\d{2}$/.test(iso||"")?Math.round(Date.parse(iso+"T00:00:00Z")/864e5)+25569:null;
  function sheet(head,rows,widths,kinds,dv){
    // kinds : t=texte d=date n=nombre p=résultat signé
    let x='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><tabColor rgb="'+NAVY+'"/><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="18"/><cols>'+widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join("")+'</cols><sheetData>';
    x+='<row r="1" ht="30" customHeight="1">'+head.map((h,i)=>`<c r="${colL(i)}1" s="1" t="inlineStr"><is><t>${esc(h)}</t></is></c>`).join("")+"</row>";
    rows.forEach((r,ri)=>{const z=ri%2?1:0,rn=ri+2;x+=`<row r="${rn}">`;
      r.forEach((v,i)=>{const ref=colL(i)+rn,k=kinds[i];
        if(v==null||v===""||(typeof v==="number"&&!isFinite(v)))x+=`<c r="${ref}" s="${2+z}"/>`;
        else if(k==="d"){const sn=serial(v);x+=sn?`<c r="${ref}" s="${4+z}"><v>${sn}</v></c>`:`<c r="${ref}" s="${2+z}" t="inlineStr"><is><t>${esc(v)}</t></is></c>`}
        else if((k==="n"||k==="p")&&typeof v==="number")x+=`<c r="${ref}" s="${k==="p"?plS(v,z):6+z}"><v>${v}</v></c>`;
        else x+=`<c r="${ref}" s="${2+z}" t="inlineStr"><is><t>${esc(v)}</t></is></c>`});
      x+="</row>"});
    return x+`</sheetData><autoFilter ref="A1:${colL(head.length-1)}${rows.length+1}"/>${dv||""}<pageMargins left="0.5" right="0.5" top="0.8" bottom="0.6" header="0.3" footer="0.3"/><pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/><headerFooter><oddHeader>&amp;L&amp;"Calibri,Bold"&amp;12AZJOURNALTRADE&amp;R&amp;"Calibri,Regular"&amp;9Journal de trading</oddHeader><oddFooter>&amp;LDocument personnel&amp;RPage &amp;P / &amp;N</oddFooter></headerFooter></worksheet>`}
  const STYLES=()=>`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="5"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/><numFmt numFmtId="165" formatCode="#,##0.00###"/><numFmt numFmtId="166" formatCode="[Color10]+#,##0.00;[Red]\\-#,##0.00;0.00"/><numFmt numFmtId="167" formatCode="0.0&quot; %&quot;"/><numFmt numFmtId="168" formatCode="+#,##0.00;\\-#,##0.00;0.00"/></numFmts>
<fonts count="12"><font><sz val="11"/><color rgb="FF1A1F2B"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="26"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="10"/><color rgb="${GOLD}"/><name val="Calibri"/></font><font><sz val="10"/><color rgb="${L1H}"/><name val="Calibri"/></font><font><b/><sz val="10"/><color rgb="${NAVY}"/><name val="Calibri"/></font><font><b/><sz val="8"/><color rgb="FF6B7280"/><name val="Calibri"/></font><font><b/><sz val="16"/><color rgb="FF1A1F2B"/><name val="Calibri"/></font><font><b/><sz val="16"/><color rgb="FF0B8A55"/><name val="Calibri"/></font><font><b/><sz val="16"/><color rgb="FFC0392B"/><name val="Calibri"/></font><font><sz val="11"/><color rgb="FF0B8A55"/><name val="Calibri"/></font><font><sz val="11"/><color rgb="FFC0392B"/><name val="Calibri"/></font></fonts>
<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="${NAVY}"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF4F5F8"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="3"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FFD9DCE4"/></bottom><diagonal/></border><border><left/><right/><top/><bottom style="medium"><color rgb="${GOLD}"/></bottom><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="27"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="2" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="164" fontId="0" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="165" fontId="0" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="166" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="166" fontId="0" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="2" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" indent="1"/></xf>
<xf numFmtId="0" fontId="3" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" indent="1"/></xf>
<xf numFmtId="0" fontId="4" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" indent="1"/></xf>
<xf numFmtId="0" fontId="5" fillId="0" borderId="2" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="bottom"/></xf>
<xf numFmtId="0" fontId="6" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" indent="1"/></xf>
<xf numFmtId="0" fontId="7" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" indent="1"/></xf>
<xf numFmtId="0" fontId="8" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" indent="1"/></xf>
<xf numFmtId="0" fontId="9" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" indent="1"/></xf>
<xf numFmtId="167" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="167" fontId="0" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="0" fillId="2" borderId="0" xfId="0" applyFill="1"/><xf numFmtId="168" fontId="10" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="168" fontId="10" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="168" fontId="11" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="168" fontId="11" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="1" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="1" fontId="0" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
</cellXfs></styleSheet>`;
  const plS=(v,z)=>v>0?21+z:v<0?23+z:6+z;
  // feuille « Résumé » (marque, indicateurs, capital, actifs, mois)
  function summarySheet(list,per){
    const st=window.__jstats(list),s=st.s;let led=null;try{led=ledger()}catch{}
    const cells={},merges=[],heights={};const cur=(money(0).match(/\S+$/)||[""])[0];
    const put=(r,c,v,sty)=>{cells[r+","+c]={v,s:sty}};
    for(let r=1;r<=4;r++)for(let c=0;c<8;c++)put(r,c,"",20);
    put(1,0,"AZJOURNALTRADE",10);merges.push("A1:H2");heights[1]=26;heights[2]=26;
    put(3,0,"ANALYTICS TERMINAL  •  JOURNAL DE TRADING",11);merges.push("A3:H3");heights[3]=20;
    const trader=(document.getElementById("hello")&&!document.getElementById("hello").hidden?(/Bonjour,\s*([^·]+)/.exec(document.getElementById("hello").textContent)||[])[1]:"")||"";
    put(4,0,"Rapport du "+new Date().toLocaleDateString("fr-FR")+"  ·  Période : "+per+(trader?"  ·  Trader : "+trader.trim():"")+(demo?"  ·  EXEMPLE FICTIF":""),12);merges.push("A4:H4");heights[4]=20;
    let r=6;put(r,0,"PERFORMANCE",13);for(let c=1;c<8;c++)put(r,c,"",13);merges.push(`A${r}:H${r}`);r+=1;
    const f2=v=>v==null?"—":(Math.round(v*100)/100).toLocaleString("fr-FR",{minimumFractionDigits:2,maximumFractionDigits:2});
    const sg=v=>v==null?"—":(v>0?"+":v<0?"−":"")+f2(Math.abs(v))+" "+cur;
    const kp=[["RÉSULTAT NET",sg(s.sum),s.sum>=0?16:17],["TRADES CLÔTURÉS",String(s.n)+(s.open?" (+"+s.open+" en cours)":""),15],["TAUX DE RÉUSSITE",s.rate==null?"—":f2(s.rate)+" %",15],["PROFIT FACTOR",s.pf==null?"—":f2(s.pf),15],
      ["GAIN MOYEN",sg(s.aw),16],["PERTE MOYENNE",sg(s.al),17],["DRAWDOWN MAX",s.dd?sg(-s.dd):"0,00 "+cur,17],["ESPÉRANCE / TRADE",sg(s.exp),s.exp>=0?16:17]];
    for(let g=0;g<2;g++){const lr=r+g*3,vr=lr+1;heights[lr]=18;heights[vr]=32;
      for(let k=0;k<4;k++){const [lab,val,sty]=kp[g*4+k],c=k*2;put(lr,c,lab,14);put(lr,c+1,"",14);put(vr,c,val,sty);put(vr,c+1,"",sty);merges.push(`${colL(c)}${lr}:${colL(c+1)}${lr}`,`${colL(c)}${vr}:${colL(c+1)}${vr}`)}}
    r+=7;
    put(r,0,"CAPITAL",13);for(let c=1;c<4;c++)put(r,c,"",13);merges.push(`A${r}:D${r}`);put(r,4,"PAR ACTIF",13);for(let c=5;c<8;c++)put(r,c,"",13);merges.push(`E${r}:H${r}`);r++;
    const cap=led?[["Capital de départ",led.start],["Dépôts",led.sum.dep],["Retraits",-led.sum.ret],["Gains",led.sum.gain],["Pertes",-led.sum.perte],["Solde actuel",led.balance]]:[];
    cap.forEach(([k,v],i)=>{put(r+i,0,k,2);put(r+i,1,"",2);put(r+i,2,v,i===5?6:plS(v,0))});
    ["Actif","Trades","Réussite","Résultat"].forEach((h,i)=>put(r,4+i,h,1));
    st.assets.slice(0,8).forEach((a,i)=>{const z=(i+1)%2?0:1,rr=r+1+i;put(rr,4,a.sym,2+z);put(rr,5,a.n,25+z);put(rr,6,100*a.w/a.n,18+z);put(rr,7,Math.round(a.sum*100)/100,plS(a.sum,z))});
    // l'en-tête « Actif » occupe la ligne r ; le capital démarre donc une ligne plus bas
    r+=Math.max(cap.length,Math.min(8,st.assets.length)+1)+2;
    if(st.months.length){put(r,0,"RÉSULTATS PAR MOIS",13);for(let c=1;c<8;c++)put(r,c,"",13);merges.push(`A${r}:H${r}`);r++;
      ["Mois","","Trades","Réussite","Résultat"].forEach((h,i)=>put(r,i,h,1));merges.push(`A${r}:B${r}`);
      st.months.forEach((m,i)=>{const z=i%2,rr=r+1+i;put(rr,0,m.m.slice(5)+" / "+m.m.slice(0,4),2+z);put(rr,1,"",2+z);merges.push(`A${rr}:B${rr}`);put(rr,2,m.n,25+z);put(rr,3,100*m.w/m.n,18+z);put(rr,4,Math.round(m.sum*100)/100,plS(m.sum,z))});r+=st.months.length+2}
    for(let c=0;c<8;c++)put(r,c,"",20);put(r,0,"Document personnel • Le trading comporte un risque de perte en capital.",12);merges.push(`A${r}:H${r}`);
    let x='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><tabColor rgb="'+GOLD+'"/><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" showGridLines="0" tabSelected="1"/></sheetViews><sheetFormatPr defaultRowHeight="20"/><cols><col min="1" max="8" width="19" customWidth="1"/></cols><sheetData>';
    const rows={};for(const k in cells){const [rr,cc]=k.split(",").map(Number);(rows[rr]=rows[rr]||[]).push([cc,cells[k]])}
    Object.keys(rows).map(Number).sort((a,b)=>a-b).forEach(rr=>{x+=`<row r="${rr}"${heights[rr]?` ht="${heights[rr]}" customHeight="1"`:""}>`;rows[rr].sort((a,b)=>a[0]-b[0]).forEach(([cc,{v,s}])=>{const ref=colL(cc)+rr;
      if(v===""||v==null)x+=`<c r="${ref}" s="${s}"/>`;else if(typeof v==="number")x+=`<c r="${ref}" s="${s}"><v>${v}</v></c>`;else x+=`<c r="${ref}" s="${s}" t="inlineStr"><is><t>${esc(v)}</t></is></c>`});x+="</row>"});
    return x+`</sheetData><mergeCells count="${merges.length}">${merges.map(m=>`<mergeCell ref="${m}"/>`).join("")}</mergeCells><pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup orientation="portrait" fitToWidth="1" fitToHeight="0"/><headerFooter><oddFooter>&amp;LAZJOURNALTRADE&amp;RPage &amp;P / &amp;N</oddFooter></headerFooter></worksheet>`}
  function dvXml(){const L=(col,list)=>`<dataValidation type="list" allowBlank="1" showErrorMessage="0" sqref="${col}2:${col}1000"><formula1>"${list}"</formula1></dataValidation>`;
    return '<dataValidations count="4">'+L("C","Achat,Vente")+L("L","Calme,Confiant,Hésitant,Stressé,Impulsif (FOMO),Revanche")+L("M","Oui,Non")+`<dataValidation type="date" operator="greaterThan" allowBlank="1" showErrorMessage="0" sqref="A2:A1000"><formula1>36526</formula1></dataValidation></dataValidations>`}
  function exportXlsx(blank){
    blank=blank===true;if(!blank&&!source().length)return;
    try{(window.__jthemeApply||(()=>{}))();const t=window.__jtheme;if(t){NAVY=t.navy;GOLD=t.acc;L1H=t.l1}}catch{}
    const head=["Date","Actif","Sens","Stratégie","Entrée","Sortie","Quantité","Valeur du point","Stop","Frais","Notes","État d'esprit","Plan respecté","TP1","TP2","TP3","Quantité TP1","Quantité TP2","Quantité TP3","Heure d'entrée","Heure de sortie","Résultat net","R"];
    const kinds=["d","t","t","t","n","n","n","n","n","n","t","t","t","n","n","n","n","n","n","t","t","p","n"];
    let list=blank?[]:[...source()].sort((a,b)=>a.date.localeCompare(b.date)||(a.created||0)-(b.created||0));
    const per=blank?"":(document.getElementById("fper")&&document.getElementById("fper").selectedOptions[0]?document.getElementById("fper").selectedOptions[0].textContent:"Toute la période");
    const rows=list.map(t=>FIELDS.map(f=>f==="side"?(t.side==="short"||t.side==="vente"?"Vente":"Achat"):t[f]).concat([pnl(t)==null?null:Math.round(pnl(t)*100)/100,rmult(t)==null?null:Math.round(rmult(t)*100)/100]));
    const widths=[12,12,9,20,11,11,11,13,11,9,36,16,14,10,10,10,12,12,12,13,13,15,8];
    const s1=sheet(head,rows,widths,kinds,dvXml());
    let s2=null;if(!blank)try{const L=ledger(),K={dep:"Dépôt",ret:"Retrait",gain:"Gain",perte:"Perte",zero:"À zéro"};
      s2=sheet(["Date","Type","Détail","Montant","Solde","Capital versé"],[["",  "Capital de départ","",L.start,L.start,L.start],...L.events.map(e=>[e.date,K[e.kind]||e.kind,e.detail,e.amount,e.balance,e.put])],[13,18,44,15,15,15],["d","t","t","p","n","n"])}catch{}
    const sheets=[];if(!blank)sheets.push(["Résumé",summarySheet(list,per)]);sheets.push(["Journal",s1]);if(s2)sheets.push(["Capital",s2]);
    const files=[["[Content_Types].xml",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")+"</Types>"],
      ["_rels/.rels",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>'],
      ["xl/workbook.xml",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+sheets.map(([n],i)=>`<sheet name="${n}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join("")+"</sheets></workbook>"],
      ["xl/_rels/workbook.xml.rels",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join("")+`<Relationship Id="rId${sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ["docProps/core.xml",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>AZJOURNALTRADE – Journal de trading</dc:title><dc:creator>AZJOURNALTRADE</dc:creator></cp:coreProperties>'],
      ["xl/styles.xml",STYLES()],...sheets.map(([,x],i)=>[`xl/worksheets/sheet${i+1}.xml`,x])];
    const a=document.createElement("a");a.href=URL.createObjectURL(zip(files));a.download=blank?"modele-vierge-journal-trading.xlsx":"journal-trading.xlsx";document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
  // ---------- lecture ----------
  async function unzip(buf){
    const dv=new DataView(buf),u=new Uint8Array(buf),td=new TextDecoder();let e=u.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error("zip");
    const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const out={};
    for(let i=0;i<n;i++){const meth=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true),name=td.decode(u.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;
      if(!/^xl\/(worksheets\/sheet\d+\.xml|sharedStrings\.xml|workbook\.xml|_rels\/workbook\.xml\.rels)$/.test(name))continue;
      const ds=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true);let raw=u.subarray(ds,ds+cs);
      if(meth===8){const r=new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw")));raw=new Uint8Array(await r.arrayBuffer())}else if(meth!==0)continue;
      out[name]=td.decode(raw)}
    return out}
  const parseXml=s=>new DOMParser().parseFromString(s,"application/xml");
  const colIdx=ref=>{let n=0;for(const ch of ref.replace(/\d+/g,""))n=n*26+ch.charCodeAt(0)-64;return n-1};
  async function xlsxRows(file){
    const f=await unzip(await file.arrayBuffer());
    // première feuille du classeur
    let path="xl/worksheets/sheet1.xml";try{const wb=parseXml(f["xl/workbook.xml"]),rel=parseXml(f["xl/_rels/workbook.xml.rels"]),shs=[...wb.getElementsByTagName("sheet")],sh=shs.find(x=>x.getAttribute("name")==="Journal")||shs[0],rid=sh.getAttribute("r:id")||sh.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships","id");
      for(const r of rel.getElementsByTagName("Relationship"))if(r.getAttribute("Id")===rid)path="xl/"+r.getAttribute("Target").replace(/^\/?(xl\/)?/,"")}catch{}
    if(!f[path])throw new Error("feuille introuvable");
    const ss=[];if(f["xl/sharedStrings.xml"])for(const si of parseXml(f["xl/sharedStrings.xml"]).getElementsByTagName("si"))ss.push([...si.getElementsByTagName("t")].map(t=>t.textContent).join(""));
    const rows=[];for(const r of parseXml(f[path]).getElementsByTagName("row")){const row=[];
      for(const c of r.getElementsByTagName("c")){const i=colIdx(c.getAttribute("r")||"A"),t=c.getAttribute("t"),v=c.getElementsByTagName("v")[0];let val="";
        if(t==="s")val=ss[+v.textContent]??"";else if(t==="inlineStr")val=[...c.getElementsByTagName("t")].map(x=>x.textContent).join("");else if(v)val=t==="str"||t==="b"||t==="e"?v.textContent:Number(v.textContent);
        row[i]=val}
      for(let k=0;k<row.length;k++)if(row[k]===undefined)row[k]="";rows.push(row)}
    if(!rows.length)return[[]];
    const head=rows[0].map(String),di=head.indexOf("Date"),hi=[head.indexOf("Heure d'entrée"),head.indexOf("Heure de sortie")];
    return rows.map((r,ri)=>r.map((v,i)=>{if(ri===0)return String(v);
      if(typeof v==="number"){if(i===di)return new Date(Math.round((v-25569)*864e5)).toISOString().slice(0,10);if(hi.includes(i)){const m=Math.round(v*1440);return String(Math.floor(m/60)%24).padStart(2,"0")+":"+String(m%60).padStart(2,"0")}return String(v)}return String(v)}))}
  window.readTable=async file=>/\.xlsx$/i.test(file.name)?await xlsxRows(file):parseCSV(await file.text());
  // ---------- bouton ----------
  const ref=document.getElementById("hpdf")||document.getElementById("export");
  if(ref){const b=document.createElement("button");b.type="button";b.id="hxlsx";b.className=ref.className;b.textContent="Exporter en Excel";b.onclick=()=>exportXlsx();ref.after(b);const b3=document.createElement("button");b3.type="button";b3.id="hxblank";b3.className=ref.className;b3.textContent="Modèle Excel vierge";b3.onclick=()=>exportXlsx(true);b.after(b3);setInterval(()=>{b.disabled=!source().length},1000)}
  window.exportJournalXlsx=exportXlsx;window.exportBlankXlsx=()=>exportXlsx(true);
})();
