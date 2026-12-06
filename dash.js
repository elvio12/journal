/* Tableau de bord : indicateurs regroupés (résultat net + actions rapides, gains/pertes, réussite/profit factor/R:R) */
(function(){
  const D={plus:"M12 5v14M5 12h14",book:"M6 3h9l3 3v15H6zM9 11h6M9 15h6",cal:"M8 7V3m8 4V3M3 11h18M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",chart:"M4 20V10M10 20V4M16 20v-8M22 20H2"};
  const qa=(label,d,fn)=>{const b=el("button",null,"qa");b.type="button";b.append(ICON(d),el("span",label));b.onclick=fn;return b};
  const sub=(label,value,cls,note,extra)=>{const d=el("div",null,"sub");d.append(el("span",label),el("b",value,cls));if(extra)d.append(extra);if(note)d.append(el("small",note));return d};
  window.drawKpis=function(s){
    const main=el("div",null,"box main"),pct=cfg.capital>0&&!demo&&s.n?" · "+(s.sum>0?"+":"")+dec(s.sum/cfg.capital*100)+" % du capital":"";
    main.append(el("span","Résultat net","lbl"),el("b",signed(s.sum),"big "+tone(s.sum)),el("small",`Sur ${s.n} position(s) clôturée(s)${pct}`));
    const qs=el("div",null,"qas");
    qs.append(qa("Trade",D.plus,()=>($("sidenew")||$("topnew")).click()),qa("Journal",D.book,()=>goPage("journal")),qa("Calendrier",D.cal,()=>goPage("calendrier")),qa("Statistiques",D.chart,()=>goPage("graphiques")));
    main.append(qs);
    const g1=el("div",null,"box grp two");
    g1.append(sub("Gains",signed(s.win),"up",`${s.nw} trade(s) gagnant(s)`),sub("Pertes",s.loss?signed(-s.loss):money(0),s.loss?"down":"",`${s.nl} trade(s) perdant(s)`));
    const bar=el("div",null,"bar"),fill=el("i",null,s.rate!=null&&s.rate<50?"low":"");fill.style.width=(s.rate||0)+"%";bar.append(fill);
    const zero=s.n-s.nw-s.nl,g2=el("div",null,"box grp three");
    g2.append(sub("Taux de réussite",s.rate==null?"—":dec(s.rate,1)+" %","",`${s.nw}G / ${s.nl}P`+(zero?` / ${zero} à zéro`:""),bar),
      sub("Profit factor",s.pf==null?"—":dec(s.pf),"","Gains ÷ pertes"),
      sub("R:R moyen réalisé",s.rw==null?"—":"1 : "+dec(s.rw),"",s.rw==null?"Aucun gagnant avec stop":"Espérance "+(s.exp>0?"positive":s.exp<0?"négative":"nulle")));
    const st=el("div",null,"stack");st.append(g1,g2);
    $("kpis").replaceChildren(main,st);
    document.querySelectorAll("#seg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===$("fper").value));
  };
  try{render()}catch{}
})();
