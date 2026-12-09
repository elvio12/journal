/* Page « Marchés » : graphiques forex en direct (widgets TradingView intégrés) */
(function(){
  const box=document.getElementById("mkbox");if(!box)return;
  const SYM=[["EUR/USD","FX:EURUSD"],["GBP/USD","FX:GBPUSD"],["USD/JPY","FX:USDJPY"],["USD/CHF","FX:USDCHF"],["AUD/USD","FX:AUDUSD"],["USD/CAD","FX:USDCAD"],["EUR/GBP","FX:EURGBP"],["Or","OANDA:XAUUSD"],["Bitcoin","BITSTAMP:BTCUSD"],["Nasdaq","OANDA:NAS100USD"],["S&P 500","OANDA:SPX500USD"]];
  const TF=[["5 min","5"],["15 min","15"],["1 h","60"],["4 h","240"],["Jour","D"]];
  let sym=SYM[0][1],tf="60",view="chart",shown=false;
  const frame=document.getElementById("mkframe"),note=document.getElementById("mknote");
  const theme=()=>document.documentElement.dataset.theme==="light"?"light":"dark";
  const url=()=>{
    if(view==="chart")return"https://s.tradingview.com/widgetembed/?"+new URLSearchParams({symbol:sym,interval:tf,theme:theme(),style:"1",locale:"fr",timezone:"exchange",withdateranges:"1",hide_side_toolbar:"0",allow_symbol_change:"1",saveimage:"0",toolbarbg:theme()==="light"?"f1f3f6":"0b0e14"});
    const cfg={chart:0,cal:{colorTheme:theme(),isTransparent:true,width:"100%",height:"100%",locale:"fr",importanceFilter:"0,1",currencyFilter:"EUR,USD,GBP,JPY,CHF,AUD,CAD"},rates:{colorTheme:theme(),isTransparent:true,width:"100%",height:"100%",locale:"fr",currencies:["EUR","USD","JPY","GBP","CHF","AUD","CAD"]}}[view];
    return(view==="cal"?"https://s.tradingview.com/embed-widget/events/":"https://s.tradingview.com/embed-widget/forex-cross-rates/")+"?locale=fr#"+encodeURIComponent(JSON.stringify(cfg));
  };
  function load(){if(!navigator.onLine){note.textContent="Connexion Internet nécessaire pour afficher les marchés.";frame.removeAttribute("src");return}
    note.textContent="";frame.src=url()}
  function chips(id,list,get,set){const c=document.getElementById(id);c.replaceChildren();list.forEach(([l,v])=>{const b=document.createElement("button");b.type="button";b.textContent=l;b.setAttribute("aria-pressed",String(get()===v));b.onclick=()=>{set(v);chips(id,list,get,set);load()};c.append(b)})}
  function draw(){chips("mksym",SYM,()=>sym,v=>sym=v);chips("mktf",TF,()=>tf,v=>tf=v);
    document.querySelectorAll("#mkview button").forEach(b=>{b.setAttribute("aria-pressed",String(b.dataset.v===view));b.onclick=()=>{view=b.dataset.v;draw();load()}});
    document.getElementById("mkctl").hidden=view!=="chart"}
  const open=()=>{if(location.hash==="#marches"){if(!shown){shown=true;
      try{const t=[...(window.trades||[])].sort((a,b)=>String(b.date).localeCompare(String(a.date)))[0],s=String(t&&t.sym||"").replace(/[^A-Za-z]/g,"").toUpperCase();const hit=SYM.find(x=>x[1].endsWith(s));if(hit)sym=hit[1];else if(/^[A-Z]{6}$/.test(s))sym="FX:"+s}catch{}
      draw();load()}}else if(shown){/* libère le widget quand on quitte la page */frame.removeAttribute("src");shown=false}};
  addEventListener("hashchange",open);addEventListener("online",()=>{if(shown)load()});open();
})();
