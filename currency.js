/* Convertisseur de devises : proposé à chaque changement de devise du journal */
(function(){
  const sel=document.getElementById("cur");if(!sel)return;
  [["XOF","Franc CFA (XOF)"],["XAF","Franc CFA (XAF)"],["CAD","Dollar canadien"],["MAD","Dirham marocain"],["JPY","Yen"],["AUD","Dollar australien"],["NGN","Naira"],["GHS","Cedi"],["CNY","Yuan"],["AED","Dirham EAU"]].forEach(([c])=>{if(![...sel.options].some(o=>o.value===c||o.textContent===c)){const o=document.createElement("option");o.textContent=c;sel.append(o)}});
  let prev=sel.value;const base=sel.onchange;
  const r2=v=>Math.round(v*100)/100,r6=v=>Math.round(v*1e6)/1e6;
  const fmtN=(v,c)=>{try{return new Intl.NumberFormat("fr-FR",{style:"currency",currency:c}).format(v)}catch{return v+" "+c}};
  async function rate(from,to){
    const urls=[[`https://open.er-api.com/v6/latest/${from}`,j=>j.rates&&j.rates[to]],[`https://api.frankfurter.dev/v1/latest?base=${from}&symbols=${to}`,j=>j.rates&&j.rates[to]]];
    for(const [u,pick] of urls){try{const c=new AbortController(),t=setTimeout(()=>c.abort(),6000);const r=await fetch(u,{signal:c.signal});clearTimeout(t);if(!r.ok)continue;const v=pick(await r.json());if(v>0)return v}catch{}}
    return null;
  }
  function ui(from,to,r0){
    return new Promise(res=>{
      const ov=document.createElement("div");ov.style.cssText="position:fixed;inset:0;z-index:80;display:grid;place-items:center;padding:16px;background:#000a";
      const bx=document.createElement("div");bx.style.cssText="width:min(440px,100%);max-height:90vh;overflow:auto;border-radius:20px;border:1px solid var(--line);background:var(--card);color:var(--fg);padding:20px;box-shadow:0 30px 80px #000a";
      const cap=cfg.capital;
      bx.innerHTML=`<h3 style="margin:0 0 8px;font-size:20px;font-weight:700;color:var(--fg)">Convertir vos montants ?</h3><p style="margin:0 0 12px;color:var(--mut);font-size:14px;line-height:1.5">Vous passez de <b>${from}</b> à <b>${to}</b>. Convertir automatiquement le capital, les dépôts et retraits, les frais et la valeur du point de vos trades ?</p>
      <label style="display:block;font-size:13px;color:var(--mut);margin-bottom:4px">Taux : 1 ${from} = <span id="cvs"></span></label>
      <input id="cvr" inputmode="decimal" style="width:100%;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--fg);font:inherit" value="${r0?String(r0).replace(".",","):""}" placeholder="Saisir le taux">
      <p id="cvp" style="margin:10px 0;font-size:13px;color:var(--mut)"></p><p id="cvm" style="margin:0 0 10px;font-size:12px;color:var(--mut)">${r0?"Taux du marché récupéré automatiquement (indicatif). Vous pouvez le modifier.":"Taux indisponible (hors ligne ?). Saisissez-le manuellement."}</p>
      <div style="display:grid;gap:8px"><button type="button" id="cvok" class="primary">Convertir les montants</button><button type="button" id="cvkeep">Changer seulement l'affichage</button><button type="button" id="cvno">Annuler</button></div>`;
      ov.append(bx);document.body.append(ov);
      const inp=bx.querySelector("#cvr"),ok=bx.querySelector("#cvok"),pv=bx.querySelector("#cvp");
      const val=()=>{const v=parseFloat(String(inp.value).replace(/\s/g,"").replace(",","."));return v>0?v:null};
      const upd=()=>{const v=val();bx.querySelector("#cvs").textContent=v?fmtN(v,to):"—";ok.disabled=!v;pv.textContent=v&&cap!=null?`Capital : ${fmtN(cap,from)} → ${fmtN(r2(cap*v),to)}`:""};
      inp.oninput=upd;upd();
      const done=v=>{ov.remove();res(v)};
      ok.onclick=()=>done({convert:val()});bx.querySelector("#cvkeep").onclick=()=>done({keep:true});bx.querySelector("#cvno").onclick=()=>done(null);ov.onclick=e=>{if(e.target===ov)done(null)};
    });
  }
  async function convertAll(k){
    $("status").textContent="Conversion en cours…";let n=0;
    if(cfg.capital!=null){$("capital").value=String(r2(cfg.capital*k));await $("capital").onchange()}
    for(const t of [...trades]){const u={...t};let ch=false;if(typeof u.mult==="number"){u.mult=r6(u.mult*k);ch=true}if(typeof u.fees==="number"){u.fees=r2(u.fees*k);ch=true}if(ch){await put(u);n++}}
    const list=moves.map(m=>({...m,amount:r2(m.amount*k)}));
    if(typeof moveCol!=="undefined"&&moveCol){for(const m of list){const {id,...b}=m;await moveCol.doc(id).set(b)}}else if(list.length)persistMoves(list);
    try{localStorage.setItem("journal-devise-conv",JSON.stringify({k,at:new Date().toISOString()}))}catch{}
    render();$("status").textContent=`Montants convertis (${n} trade(s), capital, dépôts/retraits).`;
  }
  sel.onchange=async function(){
    const to=sel.value,from=prev;if(to===from)return;
    if(base)base.apply(this,arguments);
    if(demo||!ready){prev=to;return}
    const r0=await rate(from,to),ans=await ui(from,to,r0);
    if(!ans){sel.value=from;if(base)base.apply(this,arguments);return}
    prev=to;
    if(ans.convert)try{await convertAll(ans.convert)}catch(e){$("status").textContent="La conversion n'a pas abouti : certains montants peuvent ne pas avoir été convertis."}
  };
})();
