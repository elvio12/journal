/* Page « Mon compte » : profil, mot de passe, déconnexion, espace administrateur, suppression */
(function(){
  const $=i=>document.getElementById(i),box=$("cpbox");if(!box)return;
  const C=window.tfCloud,cfg=window.TRADEFLOW_SYNC||{},NAME="az-name",AV="az-avatar";
  const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch{}};
  let me=null,uidOf=()=>C&&C.session()?C.session().uid:null,emailOf=()=>C&&C.session()?C.session().email:null;
  const ERR={"42501":"Action réservée ou compte non membre du chat.","23505":"Ce pseudo est déjà pris.","23514":"Valeur refusée (pseudo de 2 à 30 caractères, photo trop lourde ?).","P0002":"Aucun compte avec cet e-mail : la personne doit d'abord créer son compte.","P0001":"Action refusée par le serveur.",reseau:"Pas de connexion Internet.",http:"Le serveur a refusé la demande.",PGRST202:"Le script SQL n°5 (compte) n'est pas encore installé dans Supabase."};
  const why=e=>ERR[e&&e.code]||("Échec ("+(e&&e.code||"?")+").");
  const rpc=(n,b)=>C.api("/rest/v1/rpc/"+n,{method:"POST",body:b||{}});
  const msg=(id,t,ok)=>{const m=$(id);m.textContent=t;m.dataset.ok=ok?"1":""};
  const display=()=>(me&&me.pseudo)||ls(NAME)||(emailOf()?emailOf().split("@")[0]:"Mon compte");
  const initials=n=>n.split(/\s+/).filter(Boolean).slice(0,2).map(w=>[...w][0]).join("").toUpperCase()||"?";
  function paintAvatar(el,n){const a=(me&&me.avatar)||ls(AV);el.textContent=a?"":initials(n);el.style.backgroundImage=a?`url("${a}")`:"";el.style.backgroundSize="cover";el.style.backgroundPosition="center"}
  function ago(ts){if(!ts)return"jamais vu";const s=Math.max(0,(Date.now()-new Date(ts))/1000);if(s<150)return"en ligne";const m=Math.round(s/60);if(m<60)return"vu il y a "+m+" min";const hh=Math.round(m/60);if(hh<24)return"vu il y a "+hh+" h";const d=new Date(ts),t=d.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"}),j=Math.floor(hh/24);return j===1?"vu hier à "+t:"vu le "+d.toLocaleDateString("fr-FR",{day:"numeric",month:"short"})+" à "+t}
  function presence(ts,self){const on=self||(ts&&Date.now()-new Date(ts)<150000);const e=h("span","cppres"+(on?" on":""));e.append(h("i"),document.createTextNode(on?"En ligne":ago(ts)));return e}
  async function loadMe(){me=null;if(!C||!uidOf())return;try{const r=await C.api("/rest/v1/tradeflow_members?select=user_id,pseudo,admin,avatar&user_id=eq."+uidOf());me=r.find(x=>x.user_id===uidOf())||null}catch{}}
  function sidebar(){const n=display();const u=$("auser"),i=$("ainitials");if(u&&!(typeof demo!=="undefined"&&demo))u.textContent=n;if(i&&!(typeof demo!=="undefined"&&demo))paintAvatar(i,n);const card=u&&u.closest("div");}
  /* ---- profil */
  function resize(file){return new Promise((ok,ko)=>{const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{URL.revokeObjectURL(u);const s=Math.min(img.width,img.height),c=document.createElement("canvas");c.width=c.height=128;c.getContext("2d").drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,128,128);let q=.85,d=c.toDataURL("image/jpeg",q);while(d.length>20000&&q>.3){q-=.1;d=c.toDataURL("image/jpeg",q)}d.length>24000?ko():ok(d)};img.onerror=()=>ko();img.src=u})}
  async function saveProfile(pseudo,avatar,clear){
    if(me&&C){await rpc("tradeflow_mon_profil",{p_pseudo:pseudo||null,p_avatar:avatar||null,p_clear:!!clear});await loadMe()}
    else if(pseudo)ls(NAME,pseudo.slice(0,30));
    if(avatar)ls(AV,avatar);if(clear)ls(AV,null);if(me&&avatar)ls(AV,null);
  }
  /* ---- rendu */
  function pw(){
    const url=String(cfg.url||"").replace(/\/+$/,""),key=cfg.key;
    $("cpwform").onsubmit=async e=>{e.preventDefault();const cur=$("cpcur").value,a=$("cpnew").value;
      if(!uidOf()){msg("cpwmsg","Connectez-vous d'abord.");return}
      if(a.length<10){msg("cpwmsg","Le nouveau mot de passe doit contenir au moins 10 caractères.");return}
      if(a!==$("cpnew2").value){msg("cpwmsg","Les deux saisies sont différentes.");return}
      try{const r=await fetch(url+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:key,"Content-Type":"application/json"},body:JSON.stringify({email:emailOf(),password:cur})});if(!r.ok){msg("cpwmsg","Mot de passe actuel incorrect.");return}
        await C.api("/auth/v1/user",{method:"PUT",body:{password:a}});$("cpwform").reset();msg("cpwmsg","Mot de passe modifié.",1)}catch(x){msg("cpwmsg","Le changement a échoué ("+(x.code||"?")+").")}};
  }
  async function admin(){
    const sec=$("cpadmin");sec.hidden=!(me&&me.admin);if(sec.hidden)return;
    try{const c=await rpc("tradeflow_admin_code_lire");$("cpcode").value=c||""}catch(e){msg("cpcmsg",why(e))}
    const list=$("cpmem");list.replaceChildren();
    try{const ms=await rpc("tradeflow_admin_membres");ms.forEach(m=>{const row=h("div","cprow");const who=h("div","cpwho");who.append(h("b","",m.pseudo),h("span","note",m.email+(m.admin?" · administrateur":"")));const pr=presence(m.last_seen,m.user_id===uidOf());who.append(pr);row.append(who);
      if(m.user_id!==uidOf()){const r=h("button","",m.admin?"Retirer admin":"Rendre admin");r.type="button";r.onclick=async()=>{try{await rpc("tradeflow_admin_role",{p_user:m.user_id,p_admin:!m.admin});admin()}catch(e){msg("cpamsg",why(e))}};
        const d=h("button","","Retirer");d.type="button";d.onclick=async()=>{if(!confirm("Retirer "+m.pseudo+" du chat ? Son compte et son journal ne sont pas supprimés."))return;try{await rpc("tradeflow_admin_retirer",{p_user:m.user_id});admin()}catch(e){msg("cpamsg",why(e))}};row.append(r,d)}
      list.append(row)});const on=ms.filter(m=>m.user_id===uidOf()||(m.last_seen&&Date.now()-new Date(m.last_seen)<150000)).length;list.prepend(h("p","note cpsum",on+" en ligne sur "+ms.length+" membre(s) · mise à jour automatique"))}catch(e){msg("cpamsg",why(e))}
  }
  async function wipeLocal(){try{localStorage.clear();sessionStorage.clear()}catch{}try{const dbs=indexedDB.databases?await indexedDB.databases():[];dbs.forEach(d=>d.name&&indexedDB.deleteDatabase(d.name))}catch{}try{const ks=await caches.keys();ks.forEach(k=>caches.delete(k))}catch{}}
  async function draw(){
    await loadMe();const n=display(),sess=C&&C.session();
    $("cpname").value=(me&&me.pseudo)||ls(NAME)||"";$("cpname").placeholder=emailOf()?emailOf().split("@")[0]:"Votre nom";
    paintAvatar($("cpav"),n);$("cptitle").textContent=n;
    $("cpmail").textContent=sess?sess.email:"Non connecté (journal local sur cet appareil)";
    $("cprole").textContent=sess?(me?(me.admin?"Membre du chat · administrateur":"Membre du chat"):"Compte de synchronisation (pas encore membre du chat)"):"";
    $("cpnamehint").textContent=me?"Ce pseudo est visible des autres membres du chat.":"Visible seulement sur cet appareil tant que vous n'êtes pas membre du chat.";
    $("cpout").hidden=!sess;$("cpwform").hidden=!sess;$("cpdel").hidden=!sess;
    sidebar();admin();
  }
  $("cpprof").onsubmit=async e=>{e.preventDefault();const v=$("cpname").value.trim();if(v.length<2){msg("cpmsg","Le pseudo doit contenir au moins 2 caractères.");return}
    try{await saveProfile(v);msg("cpmsg","Profil enregistré.",1);draw()}catch(x){msg("cpmsg",why(x))}};
  $("cpfile").onchange=async()=>{const f=$("cpfile").files[0];$("cpfile").value="";if(!f)return;
    try{const d=await resize(f);await saveProfile(null,d);msg("cpmsg","Photo enregistrée.",1);draw()}catch(x){msg("cpmsg",x&&x.code?why(x):"Image illisible ou trop lourde.")}};
  $("cpnoav").onclick=async()=>{try{await saveProfile(null,null,true);msg("cpmsg","Photo retirée.",1);draw()}catch(x){msg("cpmsg",why(x))}};
  $("cpout").onclick=()=>{const b=$("sout");if(b)b.click();setTimeout(draw,800)};
  $("cpcodebtn").onclick=async()=>{try{await rpc("tradeflow_admin_code_ecrire",{p_code:$("cpcode").value});msg("cpcmsg",$("cpcode").value.trim()?"Code d'invitation enregistré.":"Code supprimé : les inscriptions sont fermées.",1)}catch(e){msg("cpcmsg",why(e))}};
  $("cpgen").onclick=()=>{const a=new Uint8Array(12);crypto.getRandomValues(a);$("cpcode").value="AZ-"+[...a].map(x=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[x%32]).join("").replace(/(.{4})(?=.)/g,"$1-")};
  $("cpaddform").onsubmit=async e=>{e.preventDefault();try{await rpc("tradeflow_admin_ajouter",{p_email:$("cpaemail").value.trim(),p_pseudo:$("cpapseudo").value.trim(),p_admin:false});$("cpaddform").reset();msg("cpamsg","Membre ajouté.",1);admin()}catch(x){msg("cpamsg",why(x))}};
  $("cpdel").onsubmit=async e=>{e.preventDefault();
    if($("cpdelok").value.trim()!=="SUPPRIMER"){msg("cpdmsg","Tapez SUPPRIMER pour confirmer.");return}
    if(!confirm("Dernière confirmation : votre compte et toutes vos données synchronisées seront supprimés définitivement."))return;
    try{await rpc("tradeflow_supprimer_mon_compte");await wipeLocal();location.href=location.pathname}catch(x){msg("cpdmsg",x.code==="P0001"?"Vous êtes le dernier administrateur : nommez-en un autre avant de supprimer votre compte.":why(x))}};
  $("cpwipe").onclick=async()=>{const t=prompt("Efface le journal enregistré sur CET appareil (le compte et les données synchronisées ne sont pas touchés). Tapez EFFACER pour confirmer.");if(t!=="EFFACER")return;await wipeLocal();location.href=location.pathname};
  pw();
  const card=$("auser")&&$("auser").parentElement&&$("auser").closest("div[class]");
  const go=$("auser")&&$("auser").parentElement&&$("auser").parentElement.parentElement;
  if(go){go.style.cursor="pointer";go.title="Mon compte";go.onclick=()=>{location.hash="compte"}}
  const d0=window.drawAccount;if(typeof d0==="function")window.drawAccount=function(){const r=d0.apply(this,arguments);try{sidebar()}catch{}return r};
  let shown=false;const check=()=>{if(location.hash==="#compte"){if(!shown||true){shown=true;draw()}}else shown=false};
  // présence : un signal toutes les minutes tant que le site est ouvert et visible
  const ping=()=>{if(C&&uidOf()&&!document.hidden)C.api("/rest/v1/rpc/tradeflow_ping",{method:"POST",body:{}}).catch(()=>{})};
  ping();setInterval(ping,60000);document.addEventListener("visibilitychange",ping);addEventListener("focus",ping);
  setInterval(()=>{if(location.hash==="#compte"&&me&&me.admin&&!document.hidden&&!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest("#cpbox")&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)))admin()},30000);
  addEventListener("hashchange",check);if(C)C.on(()=>{ping();if(location.hash==="#compte")draw();else loadMe().then(sidebar)});check();if(C)loadMe().then(sidebar);
})();
