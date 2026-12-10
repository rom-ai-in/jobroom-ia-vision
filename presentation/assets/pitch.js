(function(){var UI=window.JRUI;UI.hooks.push(function(){var D=UI.D,S=UI.S,nf=UI.nf,R=JR.compute(D.scoring),t=R.scen[1];
 function m(n){return nf(n/1e6,1)}
 var k=[[m(t.ss),S("sim.mio")+" CHF / an",S("sim.k.ss")],[nf(t.fte,0),"",S("sim.k.fte")],[m(t.npv),S("sim.mio")+" CHF",S("sim.k.npv")],[nf(t.payback,1),S("sim.years"),S("sim.k.pb")]];
 document.getElementById("pFig").innerHTML=k.map(function(x,i){return'<div><div class="v'+(i===0?" r":"")+'">'+x[0]+(x[1]?' <small>'+x[1]+'</small>':"")+'</div><div class="l">'+x[2]+'</div></div>'}).join("");
 document.getElementById("pRange").textContent=S("p.range").replace("{lo}",m(R.scen[0].npv)).replace("{hi}",m(R.scen[2].npv));
 var nm={};UI.ucs().forEach(function(x){nm[x.id]=x.name});
 var top=R.scores.filter(function(r){return r.quadrant==="q_qw"}).sort(function(a,b){return a.rank-b.rank}).slice(0,5);
 document.getElementById("pTop").innerHTML=top.map(function(r){return'<li><a href="outils/cas-usage.html#'+r.id+'"><span class="id">'+r.id+'</span> '+UI.esc(nm[r.id]||r.name)+'</a><span class="g">CHF '+m(r.gain_mid)+' '+S("sim.mio")+'</span></li>'}).join("")})})();
