/* Agent « capture d'écran » : lit une capture MT5 (OCR local, sans envoi de données) et pré-remplit le formulaire de trade */
(function(){
  "use strict";
  const $=id=>document.getElementById(id);
  const NUM="(?:\\d{1,3}(?:[ \\u00a0]\\d{3})+|\\d+)(?:[.,]\\d+)?";
  const NUMD="(?:\\d{1,3}(?:[ \\u00a0]\\d{3})+|\\d+)[.,]\\d+";
  const ARROW="[^\\dA-Za-z\\n]{1,8}?";
  const toN=s=>{if(s==null)return NaN;return parseFloat(String(s).replace(/[−–]/g,"-").replace(/[ \u00a0]/g,"").replace(",","."))};
  function parse(text){
    const t0=text.replace(/\r/g,"").replace(/[|¦]/g," ").replace(/[ \t]+/g," ");
    const out={},notes=[];
    const RX="([A-Za-z][A-Za-z0-9.#_]{2,14})\\s*[,;.]?\\s+(buy|sell|achat|vente)(?:\\s+(?:limit|stop|stop limit))?\\s+("+NUM+")";
    const all=[...t0.matchAll(new RegExp(RX,"gi"))],m=all[0];
    if(!m)return{out,notes:["Je n'ai pas trouvé « SYMBOLE, buy/sell volume » dans la capture."]};
    const t=t0.slice(0,all[1]?all[1].index:t0.length);if(all.length>1)notes.push(all.length+" positions détectées : seule la première est utilisée (recadrez la capture pour en choisir une autre).");
    out.sym=m[1].toUpperCase().replace(/[,;.]+$/,"");out.side=/^(buy|achat)$/i.test(m[2])?"long":"short";out.qty=toN(m[3]);
    const after=t.slice(m.index+m[0].length),lineEnd=after.indexOf("\n"),sameLine=lineEnd<0?after:after.slice(0,lineEnd);
    const pair=new RegExp("("+NUMD+")[ \\t]*"+ARROW+"[ \\t]*("+NUMD+")").exec(after.split("\n").slice(0,5).join("\n"));
    if(pair){out.entry=toN(pair[1]);out.exit=toN(pair[2])}
    else{const o=new RegExp("(?:open price|prix d.ouverture)\\s*[:=]?\\s*("+NUMD+")","i").exec(t);
      if(o){out.entry=toN(o[1]);const rest=t.replace(o[0]," "),c=new RegExp("(?:close price|(?:^|[^a-z])price|prix)\\s*[:=]?\\s*("+NUMD+")","i").exec(rest);if(c)out.exit=toN(c[1])}
      else{const dec=[...after.matchAll(new RegExp(NUMD,"g"))].map(x=>x[0]).filter(x=>/[.,]\d{3,}/.test(x)).map(toN);if(dec.length){out.entry=dec[0];if(dec[1])out.exit=dec[1]}}}
    const g=(re)=>{const r=new RegExp(re,"i").exec(t);return r?toN(r[1]):NaN};
    const slv=g("S\\s*/\\s*L\\s*[:=]?\\s*("+NUM+")"),tpv=g("T\\s*/\\s*P\\s*[:=]?\\s*("+NUM+")");
    if(slv>0)out.stop=slv;if(tpv>0)out.tp1=tpv;
    // profit : mot-clé, sinon dernier nombre de la ligne du symbole
    let pf=g("(?:profit|profits|bénéfice|resultat|résultat)\\s*[:=]?\\s*([-−–]?\\s*"+NUM+")");
    if(isNaN(pf)){const mm=sameLine.match(new RegExp("[-−–]?\\s?"+NUM+"\\s*$"));if(mm&&/[.,]\d{2}\s*$/.test(mm[0]))pf=toN(mm[0]);}
    if(isNaN(pf)&&pair){const rest=after.slice(after.indexOf(pair[0])+pair[0].length).split("\n").slice(0,3);for(const l of rest){const q=/^\s*([-−–]?\s*(?:\d{1,3}(?: \d{3})+|\d+)[.,]\d{2})\s*$/.exec(l);if(q){pf=toN(q[1]);break}}}
    if(!isNaN(pf)){out.profit=pf}
    const cm=g("(?:commission|comm\\.?)\\s*[:=]?\\s*([-−–]?\\s*"+NUM+")"),sw=g("swap\\s*[:=]?\\s*([-−–]?\\s*"+NUM+")");
    if(!isNaN(cm)&&Math.abs(cm)>0)out.fees=Math.abs(cm);
    // dates
    const ds=[...t.matchAll(/(\d{4})[.\-/](\d{2})[.\-/](\d{2})(?:[ T]+(\d{2}):(\d{2}))?/g)];
    if(ds.length){const f=x=>({d:x[1]+"-"+x[2]+"-"+x[3],h:x[4]?x[4]+":"+x[5]:""});const a=f(ds[0]),b=ds[1]?f(ds[1]):null;
      out.date=(b||a).d;if(a.h)out.tin=a.h;if(b&&b.h)out.tout=b.h}
    // valeur du point
    const dir=out.side==="long"?1:-1;
    if(out.profit!=null&&out.entry!=null&&out.exit!=null&&out.exit!==out.entry&&out.qty>0){
      let k=out.profit/(out.qty*(out.exit-out.entry)*dir);
      if(k>0&&isFinite(k)){const std=[100000,10000,1000,100,10,1];for(const s of std){if(Math.abs(k/s-1)<0.03){k=s;break}}out.mult=+k.toFixed(4);notes.push("Valeur du point déduite du profit lu ("+out.mult+").")}}
    if(out.mult==null){out.mult=/^XAU|^GOLD/.test(out.sym)?100:/^[A-Z]{6}$/.test(out.sym)?100000:1;notes.push("Valeur du point estimée ("+out.mult+") : vérifiez-la.")}
    return{out,notes}}
  window.captureParse=parse;
  // ---------- prétraitement image ----------
  async function prep(file){
    const bmp=await createImageBitmap(file),sc=Math.min(2.2,Math.max(1,1800/bmp.width)),w=Math.round(bmp.width*sc),h=Math.round(bmp.height*sc);
    const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(bmp,0,0,w,h);
    const d=x.getImageData(0,0,w,h),p=d.data;let sum=0;
    for(let i=0;i<p.length;i+=4)sum+=.299*p[i]+.587*p[i+1]+.114*p[i+2];
    const inv=sum/(p.length/4)<128;
    for(let i=0;i<p.length;i+=4){let l;if(inv){l=255-Math.min(255,Math.max(p[i],p[i+1],p[i+2])*1.35)}else{l=Math.min(p[i],p[i+1],p[i+2]);l=Math.max(0,Math.min(255,(l-30)*1.25))}p[i]=p[i+1]=p[i+2]=l}
    x.putImageData(d,0,0);return new Promise(r=>c.toBlob(r,"image/png"))}
  let worker=null;
  function loadScript(){return new Promise((ok,ko)=>{if(window.Tesseract)return ok();const s=document.createElement("script");s.src="ocr/tesseract.min.js";s.onload=ok;s.onerror=()=>ko(new Error("Module de lecture introuvable (dossier ocr/ manquant sur le site)."));document.head.appendChild(s)})}
  async function getWorker(say){
    if(worker)return worker;await loadScript();
    worker=await Tesseract.createWorker("eng",1,{workerPath:"ocr/worker.min.js",corePath:"ocr/",langPath:"ocr/",workerBlobURL:false,gzip:true,
      logger:m=>{if(m.status==="recognizing text")say("Lecture de la capture… "+Math.round(m.progress*100)+" %");else if(/load|init/i.test(m.status))say("Préparation du lecteur (une seule fois)…")}});
    return worker}
  // ---------- interface ----------
  const set=(id,v)=>{const e=$(id);if(!e||v==null||v===""||(typeof v==="number"&&isNaN(v)))return;e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}))};
  async function run(file){
    const st=$("capst"),box=$("capres");const say=t=>{st.textContent=t};box.hidden=true;
    if(!file||!/^image\//.test(file.type)){say("Choisissez une image (capture d'écran).");return}
    try{
      say("Préparation de l'image…");const img=await prep(file);const w=await getWorker(say);say("Lecture de la capture…");
      const r=await w.recognize(img);const txt=r.data.text||"";
      const {out,notes}=parse(txt);
      const keys=["sym","side","qty","entry","exit","stop","tp1","mult","fees","date","tin","tout"];
      const found=keys.filter(k=>out[k]!=null);
      if(!out.sym){say("Je n'ai pas réussi à lire la position. Essayez une capture plus nette et plus grande (onglet Trade ou Historique de MT5).")}
      else{
        for(const k of keys)set(k,out[k]);
        if(!out.date)set("date",new Date().toLocaleDateString("sv-SE"));
        say("✅ Formulaire pré-rempli : "+out.sym+" · "+(out.side==="long"?"achat":"vente")+" · "+out.qty+" lot(s)"+(out.entry!=null?" · "+out.entry+(out.exit!=null?" → "+out.exit:""):"")+(out.profit!=null?" · profit lu : "+out.profit:"")+". Vérifiez chaque champ avant d'enregistrer.");
        if(out.entry==null)notes.push("Prix d'entrée non lu : à saisir.");
      }
      box.hidden=false;$("capnotes").textContent=notes.join(" ");$("captxt").textContent=txt.trim()||"(aucun texte lu)";
    }catch(e){say("Lecture impossible : "+(e&&e.message||e))}
  }
  function mount(){
    const f=$("form");if(!f||$("capbox"))return;
    const d=document.createElement("div");d.id="capbox";d.className="wide";
    d.innerHTML='<div class="caphd"><b>📷 Agent capture</b><span class="note">Ajoutez une capture d\'écran de la position MT5 : le formulaire se remplit tout seul. La lecture se fait sur votre appareil, l\'image n\'est envoyée nulle part.</span></div>'
      +'<div class="capbt"><label class="capfile">Choisir une capture<input id="capfile" type="file" accept="image/*"></label><span class="note">ou collez-la (Ctrl+V)</span></div>'
      +'<p id="capst" class="note" role="status"></p><div id="capres" hidden><p id="capnotes" class="note"></p><details><summary>Texte lu dans l\'image</summary><pre id="captxt"></pre></details></div>';
    f.insertBefore(d,f.firstChild);
    $("capfile").onchange=e=>{const fl=e.target.files[0];e.target.value="";run(fl)};
  }
  document.addEventListener("paste",e=>{const dlg=$("entrybox");if(!dlg||!dlg.open)return;const it=[...(e.clipboardData&&e.clipboardData.items||[])].find(i=>/^image\//.test(i.type));if(it){e.preventDefault();run(it.getAsFile())}});
  window.captureRun=run;
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();
})();
