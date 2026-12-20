/* Marchés : graphique agrandi / plein écran + « Mes analyses » (captures du graphique avec vos tracés, notes, synchronisées) */
(function(){
  "use strict";
  const box=document.getElementById("mkbox"),frame=document.getElementById("mkframe");if(!box||!frame)return;
  const $=id=>document.getElementById(id),PID="ana_",LS="journal-analyses";
  const E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  const st=E("style");st.textContent=`
#mkbox #mkframe{height:max(560px,calc(100vh - 250px));min-height:480px;border-radius:14px}
#mkbox.mkfull{position:fixed;inset:0;z-index:9000;margin:0;border-radius:0;overflow:auto;padding:10px 12px;background:var(--bg);display:flex;flex-direction:column;gap:6px}
#mkbox.mkfull>.row{padding-left:50px}#mkbox.mkfull #mkframe{flex:1;height:auto;min-height:60vh}#mkbox.mkfull .mknote2,#mkbox.mkfull #anabox,#mkbox.mkfull .mkdisc{display:none}
.mkbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}.mkbar button,.mkbar label.anabtn{padding:9px 14px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--fg);font-weight:600;cursor:pointer;font-size:14px;display:inline-flex;gap:6px;align-items:center}
.mkbar .primary,.mkbar label.anabtn.primary{background:var(--acc);color:var(--on,#fff);border-color:transparent}.mkbar input[type=file]{position:absolute;opacity:0;width:1px;height:1px}
#anabox h3{margin:18px 0 4px;font-size:20px}#anaform{display:grid;gap:8px;margin:8px 0;padding:12px;border:1px dashed color-mix(in srgb,var(--acc) 60%,var(--line));border-radius:14px;background:color-mix(in srgb,var(--acc) 8%,transparent)}
#anaform img{max-width:100%;max-height:340px;border-radius:10px;border:1px solid var(--line);justify-self:start}#anaform .r{display:flex;gap:8px;flex-wrap:wrap}
#anagrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px;margin-top:10px}
.anac{border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--card);cursor:pointer;display:flex;flex-direction:column;transition:transform .15s,box-shadow .15s}.anac:hover{transform:translateY(-3px);box-shadow:0 10px 26px rgba(0,0,0,.3)}
.anac img{width:100%;aspect-ratio:16/10;object-fit:cover;background:#000;display:block}.anac div{padding:10px 12px;display:grid;gap:3px}.anac b{font-size:14px}.anac span{font-size:12px;color:var(--mut)}.anac p{margin:2px 0 0;font-size:13px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#analb{position:fixed;inset:0;z-index:9500;background:rgba(0,0,0,.86);display:none;overflow:auto;padding:16px}#analb.on{display:block}
#analb .in{max-width:1100px;margin:0 auto;display:grid;gap:10px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px}#analb img{width:100%;border-radius:10px;background:#000}#analb textarea{min-height:90px}
`;document.head.appendChild(st);
  // ---- barre d'outils ----
  const bar=E("div","mkbar");
  const bBig=E("button","","⛶ Agrandir"),bFs=E("button","","⤢ Plein écran"),bCap=E("button","primary","📸 Capturer le graphique"),lab=E("label","anabtn","🖼 Importer / coller une image");
  [bBig,bFs,bCap].forEach(b=>b.type="button");const fi=E("input");fi.type="file";fi.accept="image/*";lab.appendChild(fi);
  bar.append(bBig,bFs,bCap,lab);frame.parentNode.insertBefore(bar,frame);
  const msg=E("p","note mknote2");msg.setAttribute("role","status");frame.parentNode.insertBefore(msg,frame);
  const toggleBig=on=>{const f=on??!box.classList.contains("mkfull");box.classList.toggle("mkfull",f);bBig.textContent=f?"✕ Réduire":"⛶ Agrandir";document.body.style.overflow=f?"hidden":""};
  bBig.onclick=()=>toggleBig();
  bFs.onclick=async()=>{try{toggleBig(true);if(box.requestFullscreen)await box.requestFullscreen()}catch{}};
  document.addEventListener("fullscreenchange",()=>{if(!document.fullscreenElement&&box.classList.contains("mkfull")&&bFs._fs){toggleBig(false)}bFs._fs=!!document.fullscreenElement});
  addEventListener("keydown",e=>{if(e.key==="Escape"&&box.classList.contains("mkfull")&&!document.fullscreenElement)toggleBig(false)});
  addEventListener("hashchange",()=>{if(location.hash!=="#marches")toggleBig(false)});
  // ---- images ----
  async function shrink(src){
    const bmp=await createImageBitmap(src),sc=Math.min(1,1280/bmp.width),c=document.createElement("canvas");c.width=Math.round(bmp.width*sc);c.height=Math.round(bmp.height*sc);
    c.getContext("2d").drawImage(bmp,0,0,c.width,c.height);let q=.78,u=c.toDataURL("image/jpeg",q);while(u.length>300000&&q>.4){q-=.08;u=c.toDataURL("image/jpeg",q)}return u}
  const ctx=()=>{const s=document.querySelector("#mksym [aria-pressed=true]"),t=document.querySelector("#mktf [aria-pressed=true]");return{sym:s?s.textContent:"",tf:t?t.textContent:""}};
  let pending=null;const form=E("div");form.id="anaform";form.hidden=true;
  const fImg=E("img"),fT=E("input"),fN=E("textarea"),fR=E("div","r"),fS=E("button","","Enregistrer l'analyse"),fC=E("button","","Annuler");fS.type=fC.type="button";fS.className="primary";fT.placeholder="Titre (ex. EUR/USD · 1 h : cassure de la zone)";fT.maxLength=120;fN.placeholder="Notes : scénario, niveaux, raisons…";fN.rows=3;fN.maxLength=2000;
  fR.append(fS,fC);form.append(fImg,fT,fN,fR);
  function openForm(img){const c=ctx();pending={img,sym:c.sym,tf:c.tf};fImg.src=img;fT.value=(c.sym?c.sym+" · "+c.tf+" · ":"")+new Date().toLocaleDateString("fr-FR");fN.value="";form.hidden=false;if(box.classList.contains("mkfull"))toggleBig(false);if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});form.scrollIntoView({behavior:"smooth",block:"center"})}
  fC.onclick=()=>{form.hidden=true;pending=null};
  async function ingest(src){try{msg.textContent="Préparation de l'image…";openForm(await shrink(src));msg.textContent=""}catch(e){msg.textContent="Image illisible."}}
  fi.onchange=e=>{const f=e.target.files[0];e.target.value="";if(f)ingest(f)};
  document.addEventListener("paste",e=>{if(location.hash!=="#marches")return;const it=[...(e.clipboardData&&e.clipboardData.items||[])].find(i=>/^image\//.test(i.type));if(it){e.preventDefault();ingest(it.getAsFile())}});
  bCap.onclick=async()=>{
    if(!navigator.mediaDevices||!navigator.mediaDevices.getDisplayMedia){msg.textContent="La capture directe n'est pas disponible sur cet appareil : prenez une capture d'écran puis utilisez « Importer / coller une image ».";return}
    let stream;try{stream=await navigator.mediaDevices.getDisplayMedia({video:{displaySurface:"browser"},preferCurrentTab:true,selfBrowserSurface:"include",audio:false})}catch{msg.textContent="Capture annulée. Choisissez « cet onglet » dans la fenêtre du navigateur, ou importez une capture d'écran.";return}
    try{const v=document.createElement("video");v.srcObject=stream;v.muted=true;await v.play();await new Promise(r=>setTimeout(r,350));
      const c=document.createElement("canvas");c.width=v.videoWidth;c.height=v.videoHeight;c.getContext("2d").drawImage(v,0,0);
      const same=Math.abs(v.videoWidth/v.videoHeight-innerWidth/innerHeight)<.06,r=frame.getBoundingClientRect();let out=c;
      if(same){const k=v.videoWidth/innerWidth,x=Math.max(0,r.left*k),y=Math.max(0,r.top*k),w=Math.min(v.videoWidth-x,r.width*k),h=Math.min(v.videoHeight-y,r.height*k);
        if(w>50&&h>50){out=document.createElement("canvas");out.width=w;out.height=h;out.getContext("2d").drawImage(c,x,y,w,h,0,0,w,h)}}
      const blob=await new Promise(res=>out.toBlob(res,"image/png"));await ingest(blob)}
    catch(e){msg.textContent="Capture impossible : importez une capture d'écran."}
    finally{stream.getTracks().forEach(t=>t.stop())}};
  // ---- stockage ----
  let list=[];const isDemo=()=>typeof demo!=="undefined"&&demo,cloud=()=>typeof moveCol!=="undefined"&&moveCol&&!isDemo();
  const loadLS=()=>{try{list=JSON.parse(localStorage.getItem(LS)||"[]")}catch{list=[]}},saveLS=()=>{if(isDemo())return true;try{localStorage.setItem(LS,JSON.stringify(list));return true}catch{return false}};
  const newId=()=>PID+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  async function put_(a){if(cloud()){const {id,...b}=a;await moveCol.doc(id).set(b)}else{list=[a,...list.filter(x=>x.id!==a.id)];if(!saveLS())throw new Error("quota");draw()}}
  async function del_(id){if(cloud())await moveCol.doc(id).delete();else{list=list.filter(x=>x.id!==id);saveLS();draw()}}
  fS.onclick=async()=>{if(!pending)return;fS.disabled=true;try{await put_({id:newId(),t:fT.value.trim()||"Analyse",note:fN.value.trim(),sym:pending.sym,tf:pending.tf,ts:Date.now(),img:pending.img});form.hidden=true;pending=null;msg.textContent="✅ Analyse enregistrée."}catch(e){msg.textContent="Enregistrement impossible (espace plein ?). Supprimez d'anciennes analyses."}fS.disabled=false};
  // ---- galerie ----
  const wrap=E("div");wrap.id="anabox";const h3=E("h3","","Mes analyses"),sub=E("p","note","Vos graphiques annotés avec vos tracés. Dessinez dans le graphique (barre d'outils à gauche), puis cliquez sur « Capturer le graphique » : l'image et vos notes sont conservées ici et synchronisées avec votre compte.");
  const grid=E("div");grid.id="anagrid";wrap.append(h3,sub,form,grid);
  const disc=box.querySelector("p.note:last-of-type");if(disc){disc.classList.add("mkdisc");box.insertBefore(wrap,disc)}else box.appendChild(wrap);
  const lb=E("div");lb.id="analb";document.body.appendChild(lb);
  function draw(){grid.replaceChildren();const arr=[...list].sort((a,b)=>(b.ts||0)-(a.ts||0));
    if(!arr.length){grid.appendChild(E("p","note","Aucune analyse enregistrée pour l'instant."));return}
    for(const a of arr){const c=E("div","anac"),im=E("img");im.src=a.img;im.alt=a.t;im.loading="lazy";const d=E("div");d.append(E("b","",a.t),E("span","",new Date(a.ts||0).toLocaleString("fr-FR",{dateStyle:"medium",timeStyle:"short"})));if(a.note)d.append(E("p","",a.note));c.append(im,d);c.onclick=()=>show(a);grid.appendChild(c)}}
  function show(a){lb.replaceChildren();const in_=E("div","in"),im=E("img"),t=E("input"),n=E("textarea"),r=E("div","r"),ok=E("button","primary","Enregistrer les modifications"),dl=E("a","","Télécharger l'image"),rm=E("button","","Supprimer"),cl=E("button","","Fermer");
    im.src=a.img;t.value=a.t;t.maxLength=120;n.value=a.note||"";n.maxLength=2000;[ok,rm,cl].forEach(b=>b.type="button");dl.href=a.img;dl.download=(a.t||"analyse").replace(/[^\w\- ]+/g,"").trim()+".jpg";dl.className="anabtn";dl.style.cssText="padding:9px 14px;border:1px solid var(--line);border-radius:999px;color:var(--fg);text-decoration:none;font-weight:600;font-size:14px";
    ok.onclick=async()=>{await put_({...a,t:t.value.trim()||"Analyse",note:n.value.trim()});lb.classList.remove("on")};
    rm.onclick=async()=>{if(confirm("Supprimer cette analyse ?")){await del_(a.id);lb.classList.remove("on")}};cl.onclick=()=>lb.classList.remove("on");
    r.className="r";r.append(ok,dl,rm,cl);in_.append(im,t,n,r);lb.appendChild(in_);lb.classList.add("on")}
  lb.onclick=e=>{if(e.target===lb)lb.classList.remove("on")};
  loadLS();draw();
  const hook=()=>{if(typeof moveCol!=="undefined"&&moveCol&&!hook.done&&!isDemo()){hook.done=true;moveCol.onSnapshot(s=>{list=s.docs.filter(d=>d.id.startsWith(PID)).map(d=>({...d.data(),id:d.id}));draw()},()=>{})}};
  hook();setInterval(hook,1500);
})();
