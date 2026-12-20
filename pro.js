/* Barre d'onglets mobile (style application) */
(function(){
  "use strict";
  const I={home:'<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',book:'<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11"/>',plus:'<path d="M12 5v14M5 12h14"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',more:'<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>'};
  const tabs=[["#accueil","Accueil","home"],["#journal","Journal","book"],["new","Trade","plus"],["#graphiques","Stats","chart"],["menu","Plus","more"]];
  const bar=document.createElement("nav");bar.id="tabbar";bar.setAttribute("aria-label","Navigation principale");
  for(const [k,l,i] of tabs){const b=document.createElement("button");b.type="button";b.dataset.k=k;if(k==="new")b.className="fab";
    b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+I[i]+'</svg>'+(k==="new"?"":"<span>"+l+"</span>");b.setAttribute("aria-label",l);
    b.onclick=()=>{if(k==="new"){const t=document.getElementById("topnew")||document.getElementById("sidenew");t&&t.click()}else if(k==="menu"){const m=document.getElementById("menubtn");m&&m.click()}else{location.hash=k}};bar.appendChild(b)}
  document.body.appendChild(bar);
  const sync=()=>{const h=location.hash||"#accueil";bar.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.k===h||(b.dataset.k==="menu"&&!tabs.some(t=>t[0]===h))))};
  addEventListener("hashchange",sync);sync();
})();
