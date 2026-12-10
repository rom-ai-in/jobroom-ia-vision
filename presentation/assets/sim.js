/* Simulateur financier – remplace le classeur Excel. Moteur : engine.js (port de finance/calc.py) */
(function(){var UI=window.JRUI,D=UI.D,M0=D.scoring,M=JSON.parse(JSON.stringify(M0)),SC=(M.parameters.SCEN_ACTIF.value||2)-1,TAB="syn",R=null,raf=0;
var GR=[["core",["TAUX_H","H_EPT","REAL_CAP","REAL_FIN","TAUX_ACT","UPLIFT","TAUX_H_EMP","VALO_EMP","PART_BUDGET"]],["mult",["MULT_ADOPT","MULT_MIN","MULT_JOURS","MULT_INDUS","MULT_COUT","MULT_INF"]],["ref",["PAIEMENTS","JOURS_IJ","CHF_JOUR","ENVELOPPE","FRAIS_AC"]],["ctrl",["SCEN_ACTIF","MODE_CTRL"]]];
function S(k){return UI.S(k)}function nf(n,d){return UI.nf(n,d)}function esc(s){return UI.esc(s)}function m(n){return nf(n/1e6,1)}
function el(id){return document.getElementById(id)}
function pb(v){return v==null?S("sim.never"):nf(v,1)+" "+S("sim.years")}
function pct(v){return v==null?"–":nf(v*100,0)+" %"}
function st(s){s=String(s||"").toLowerCase();return s.indexOf("sourc")===0?S("sim.st.sourced"):s.indexOf("dériv")===0?S("sim.st.der"):s.indexOf("choix")===0?S("sim.st.choice"):S("sim.st.hyp")}
function isPct(p){return p.unit==="%"}
function shell(){var root=el("sim");
 root.innerHTML='<div class="seg txt" id="scT">'+[0,1,2].map(function(i){return'<button data-s="'+i+'">'+S(["sim.low","sim.mid","sim.high"][i])+'</button>'}).join("")+'</div>'+
 '<div class="kfig" id="kf"></div><p class="kline" id="kl"></p><p class="kline">'+S("sim.how")+'</p>'+
 '<div class="acts"><button class="linkbtn" id="bCsv">'+S("sim.csv")+'</button><button class="linkbtn" id="bPr">'+S("sim.print")+'</button><button class="linkbtn" id="bRs">'+S("sim.reset")+'</button></div>'+
 '<nav class="ttabs" id="tt" role="tablist">'+["syn","scen","hyp","uc","cost","sens","proc"].map(function(t){return'<button role="tab" data-t="'+t+'">'+S("sim.tab."+t)+'</button>'}).join("")+'</nav>'+
 ["syn","scen","hyp","uc","cost","sens","proc"].map(function(t){return'<section class="tp" id="tp_'+t+'" data-t="'+t+'"><h2 class="ponly">'+S("sim.tab."+t)+'</h2><div id="tb_'+t+'"></div></section>'}).join("");
 el("scT").onclick=function(e){var b=e.target.closest("button");if(!b)return;SC=+b.dataset.s;M.parameters.SCEN_ACTIF.value=SC+1;draw()};
 el("tt").onclick=function(e){var b=e.target.closest("button");if(!b)return;TAB=b.dataset.t;tabs()};
 el("bPr").onclick=function(){window.print()};el("bCsv").onclick=csv;
 el("bRs").onclick=function(){M=JSON.parse(JSON.stringify(M0));SC=(M.parameters.SCEN_ACTIF.value||2)-1;draw(true)};
 root.addEventListener("input",function(e){var i=e.target;if(!i.dataset)return;var v=parseFloat(String(i.value).replace(/'/g,"").replace(",","."));if(isNaN(v))return;
  if(i.dataset.p){var p=M.parameters[i.dataset.p];p.value=isPct(p)?v/100:v;if(i.dataset.p==="SCEN_ACTIF")SC=Math.max(0,Math.min(2,Math.round(v)-1))}
  else if(i.dataset.c){var path=i.dataset.c.split("."),o=M.costs;for(var j=0;j<path.length-1;j++)o=o[path[j]];o[path[path.length-1]]=i.dataset.pc?v/100:v}
  else if(i.dataset.r!=null){M.ramp_profile.values[+i.dataset.r]=v/100}
  cancelAnimationFrame(raf);raf=requestAnimationFrame(function(){draw(false)})});
 root.addEventListener("click",function(e){var b=e.target.closest("[data-reset]");if(!b)return;var k=b.dataset.reset;M.parameters[k].value=M0.parameters[k].value;draw(true)})}
function tabs(){document.querySelectorAll("#tt button").forEach(function(b){var on=b.dataset.t===TAB;b.classList.toggle("on",on);b.setAttribute("aria-selected",on)});document.querySelectorAll(".tp").forEach(function(p){p.classList.toggle("on",p.dataset.t===TAB)})}
function draw(full){R=JR.compute(M);var t=R.scen[SC];
 document.querySelectorAll("#scT button").forEach(function(b){b.classList.toggle("on",+b.dataset.s===SC)});
 el("kf").innerHTML=[[m(t.ss),S("sim.mio")+" CHF",S("sim.k.ss")],[nf(t.fte,0),"",S("sim.k.fte")],[m(t.npv),S("sim.mio")+" CHF",S("sim.k.npv")],[pb(t.payback),"",S("sim.k.pb")]].map(function(x,i){return'<div><div class="v'+(i===2&&t.npv<0?" neg":"")+(i===0?" r":"")+'">'+x[0]+(x[1]?' <small>'+x[1]+'</small>':"")+'</div><div class="l">'+x[2]+'</div></div>'}).join("");
 el("kl").textContent=S("sim.k.cost5")+" CHF "+m(t.cost5)+" "+S("sim.mio")+" · "+S("sim.k.roi")+" "+pct(t.roi)+" · "+S("sim.k.bcr")+" "+(t.bcr==null?"–":nf(t.bcr,2));
 syn();scen();ucT();sens();proc();if(full!==false||!el("tb_hyp").innerHTML){hyp();cost()}else{hypMarks()}tabs()}
function tbl(head,rows,cls){return'<div class="tw"><table class="t '+(cls||"")+'"><thead><tr>'+head.map(function(h,i){return'<th'+(i?' class="n"':'')+'>'+h+'</th>'}).join("")+'</tr></thead><tbody>'+rows.map(function(r){return'<tr'+(r.cls?' class="'+r.cls+'"':'')+'>'+r.map(function(c,i){return'<td'+(i?' class="n"':'')+'>'+c+'</td>'}).join("")+'</tr>'}).join("")+'</tbody></table></div>'}
function syn(){var t=R.scen[1],g=R.groups,lo=R.scen[0],hi=R.scen[2];
 var p='<p class="body">'+esc(S("sim.syn.1").replace("{fte}",nf(t.fte,0)).replace("{ss}",m(t.ss)))+'</p><p class="body">'+esc(S("sim.syn.2").replace("{npv}",m(t.npv)).replace("{cost}",m(t.cost5)).replace("{pb}",pb(t.payback)))+'</p><p class="body">'+esc(S("sim.syn.3").replace("{lo}",m(lo.npv)).replace("{hi}",m(hi.npv)))+'</p>';
 var rows=[["sim.k.capn","cap_net"],["sim.k.fin","fin"],["sim.k.ss","ss"],["sim.k.netss","net_ss"],["sim.k.budget","budget_ss"],["sim.k.onetime","onetime_all"],["sim.k.cost5","cost5"],["sim.k.npv","npv"]].map(function(r){var a=R.scen.map(function(s){return m(s[r[1]])});a.unshift(S(r[0]));if(r[1]==="npv")a.cls="tot";return a});
 rows.push([S("sim.k.fte")].concat(R.scen.map(function(s){return nf(s.fte,0)})),[S("sim.k.pb")].concat(R.scen.map(function(s){return pb(s.payback)})),[S("sim.k.env")].concat(R.scen.map(function(s){return pct(s.share_envelope)})));
 var gr=Object.keys(g).map(function(k){return[esc(k),m(g[k].ss[0]),m(g[k].ss[1]),m(g[k].ss[2]),nf(g[k].fte[1],0)]});
 el("tb_syn").innerHTML='<h3>'+S("sim.syn.t")+'</h3>'+p+tbl(["CHF "+S("sim.mio"),S("sim.low"),S("sim.mid"),S("sim.high")],rows)+'<h3>'+S("sim.syn.g")+'</h3>'+tbl([S("sim.grp"),S("sim.low"),S("sim.mid"),S("sim.high"),S("sim.c.fte")+" ("+S("sim.mid").toLowerCase()+")"],gr)}
function scen(){var t=R.scen[SC],Y=[1,2,3,4,5];
 var rows=[[S("sim.ben")].concat(t.ben.map(m)),[S("sim.costs")].concat(t.cost.map(m)),[S("sim.cf")].concat(t.cf.map(m)),[S("sim.cum")].concat(t.cum.map(m))];rows[3].cls="tot";
 var mx=Math.max.apply(null,t.ben.concat(t.cost).map(Math.abs).concat(t.cum.map(Math.abs)))||1,W=600,H=220,pad=30,bw=(W-pad*2)/5,z=H/2,sc=(H/2-16)/mx,s='<svg viewBox="0 0 '+W+' '+H+'" class="chart" role="img">';
 s+='<line x1="'+pad+'" x2="'+(W-pad)+'" y1="'+z+'" y2="'+z+'" stroke="#bbb"/>';
 Y.forEach(function(y,i){var x=pad+i*bw+bw*.18,w=bw*.3;s+='<rect x="'+x+'" y="'+(z-t.ben[i]*sc)+'" width="'+w+'" height="'+(t.ben[i]*sc)+'" fill="#4f5964"/><rect x="'+(x+w+2)+'" y="'+z+'" width="'+w+'" height="'+(t.cost[i]*sc)+'" fill="#c9ced3"/><text x="'+(pad+i*bw+bw/2)+'" y="'+(H-2)+'" text-anchor="middle" font-size="12" fill="#666">'+S("sim.y")+' '+y+'</text>'});
 s+='<polyline fill="none" stroke="#DC0018" stroke-width="2" points="'+t.cum.map(function(c,i){return(pad+i*bw+bw/2)+","+(z-c*sc)}).join(" ")+'"/>'+t.cum.map(function(c,i){return'<circle cx="'+(pad+i*bw+bw/2)+'" cy="'+(z-c*sc)+'" r="3" fill="#DC0018"/>'}).join("")+'</svg>';
 var leg='<p class="legend"><i style="background:#4f5964"></i>'+S("sim.ben")+' <i style="background:#c9ced3"></i>'+S("sim.costs")+' <i style="background:#DC0018;height:2px"></i>'+S("sim.cum")+'</p>';
 var cmp=[["sim.k.ss","ss",m],["sim.k.cost5","cost5",m],["sim.k.npv","npv",m],["sim.k.pb","payback",pb],["sim.k.roi","roi",pct],["sim.k.bcr","bcr",function(v){return v==null?"–":nf(v,2)}],["sim.k.fte","fte",function(v){return nf(v,0)}]].map(function(r){return[S(r[0])].concat(R.scen.map(function(s){return r[2](s[r[1]])}))});
 el("tb_scen").innerHTML=tbl(["",S("sim.low"),S("sim.mid"),S("sim.high")],cmp)+'<h3>'+S("sim.cfT")+' '+S(["sim.low","sim.mid","sim.high"][SC]).toLowerCase()+' (CHF '+S("sim.mio")+')</h3>'+s+leg+tbl([S("sim.y")].concat(Y.map(String)),rows)}
function hyp(){var P=M.parameters,h="";
 GR.forEach(function(g,gi){h+='<details class="grp"'+(gi===0?" open":"")+'><summary>'+S("sim.p.group."+g[0])+'</summary>'+g[1].map(function(k){var p=P[k];if(!p)return"";var der=typeof p.value==="string",v=der?R.params[k]:p.value;
  var inp=der?'<output>'+nf(v,2)+'</output>':'<input inputmode="decimal" type="number" step="any" data-p="'+k+'" value="'+(isPct(p)?+(v*100).toFixed(4):v)+'">';
  return'<div class="prow" data-k="'+k+'"><div class="pl">'+esc(p.label)+'<small>'+st(p.status)+(p.source?" · "+esc(p.source):"")+(p.comment?" · "+esc(p.comment):"")+'</small></div><div class="pv">'+inp+'<span class="u">'+esc(isPct(p)?"%":p.unit)+'</span><button class="linkbtn rs" data-reset="'+k+'" hidden>'+S("sim.resetOne")+'</button></div></div>'}).join("")+'</details>'});
 h+='<details class="grp"><summary>'+S("sim.ramp")+'</summary><div class="ramp">'+M.ramp_profile.values.map(function(v,i){return'<label>'+S("sim.y")+' '+(i+1)+'<input type="number" step="5" data-r="'+i+'" value="'+Math.round(v*100)+'"><span class="u">%</span></label>'}).join("")+'</div><p class="src">'+esc(st(M.ramp_profile.status))+' · '+esc(M.ramp_profile.note||"")+'</p></details>';
 el("tb_hyp").innerHTML=h;hypMarks()}
function hypMarks(){document.querySelectorAll("#tb_hyp .prow").forEach(function(r){var k=r.dataset.k,mod=M.parameters[k].value!==M0.parameters[k].value;r.classList.toggle("mod",mod);var b=r.querySelector(".rs");if(b)b.hidden=!mod;var o=r.querySelector("output");if(o)o.textContent=nf(R.params[k],2)})}
function cost(){var C=M.costs,lv=[1,2,3].map(function(i){return S("sim.cost.l"+i)});
 function row(lbl,path,arr,pc){return'<tr><td>'+lbl+'</td>'+arr.map(function(v,i){return'<td class="n"><input type="number" step="any" data-c="'+path+'.'+i+'"'+(pc?' data-pc="1"':'')+' value="'+(pc?+(v*100).toFixed(2):v)+'"></td>'}).join("")+'</tr>'}
 var r="";["1","2","3"].forEach(function(t){r+=row(S("sim.cost.tier")+" "+t+" (CHF)","tier_build."+t,C.tier_build[t])});
 r+=row(S("sim.cost.change")+" (%)","change_pct",C.change_pct,1)+row(S("sim.cost.run")+" (%)","run_pct",C.run_pct,1)+row(S("sim.cost.inf"),"inference_chf_per_tx",C.inference_chf_per_tx);
 Object.keys(C.risk_addon).forEach(function(k){r+=row(S("sim.cost.risk")+" "+esc(k)+" (CHF)","risk_addon."+k,C.risk_addon[k])});
 r+=row(S("sim.cost.plat")+" (CHF)","platform_onetime",C.platform_onetime)+row(S("sim.cost.gov")+" (CHF)","governance_annual",C.governance_annual);
 el("tb_cost").innerHTML='<p class="body">'+S("sim.cost.note")+'</p><div class="tw"><table class="t inp"><thead><tr><th>'+S("sim.cost.lvl")+'</th>'+lv.map(function(l){return'<th class="n">'+l+'</th>'}).join("")+'</tr></thead><tbody>'+r+'</tbody></table></div><p class="src">'+esc(st(C.status))+'</p><div id="costY"></div>';costY()}
function costY(){var t=R.scen[SC];var e=el("costY");if(!e)return;e.innerHTML='<h3>'+S("sim.costs")+' · '+S(["sim.low","sim.mid","sim.high"][SC])+' (CHF '+S("sim.mio")+')</h3>'+tbl([S("sim.y"),"1","2","3","4","5"],[[S("sim.cost.plat")+" + "+S("sim.cost.gov")].concat(t.prog.map(m)),[S("sim.c.id")].concat(t.cost_uc.map(m)),[S("sim.costs")].concat(t.cost.map(m))])}
function ucT(){var nm={};UI.ucs().forEach(function(x){nm[x.id]=x.name});
 var rows=M.use_cases.map(function(u){var r=R.rows[u.id+"|"+SC];return['<a href="cas-usage.html#'+u.id+'">'+u.id+'</a> '+esc(nm[u.id]||u.name),esc(S("m."+u.method)),nf(u.volume,0),pct(r.A),nf(r.X,1)+" "+esc(u.x_unit||""),m(r.ss),nf(r.fte,1),r.tier,m(r.onetime),m(r.run),m(r.inf),m(r.npv)]});
 var t=R.scen[SC],tot=[S("sim.syn.t"),"","","","",m(t.ss),nf(t.fte,0),"",m(t.onetime),m(t.run),m(t.inf),""];tot.cls="tot";rows.push(tot);
 el("tb_uc").innerHTML=tbl([S("sim.c.id"),S("sim.c.method"),S("sim.c.vol"),S("sim.c.adopt"),S("sim.c.x"),S("sim.c.ss")+" (mio)",S("sim.c.fte"),S("sim.c.tier"),S("sim.c.one")+" (mio)",S("sim.c.run")+" (mio)",S("sim.c.inf")+" (mio)",S("sim.c.npv")+" (mio)"],rows,"wide");costY()}
function sens(){var T=R.tornado,base=R.scen[1].npv,lo=Math.min.apply(null,T.map(function(t){return Math.min(t.npv_low,t.npv_high)}).concat(base)),hi=Math.max.apply(null,T.map(function(t){return Math.max(t.npv_low,t.npv_high)}).concat(base));
 var W=600,lw=170,rh=30,H=T.length*rh+30,sx=function(v){return lw+(v-lo)/(hi-lo||1)*(W-lw-20)},s='<svg viewBox="0 0 '+W+' '+H+'" class="chart" role="img">';
 T.forEach(function(t,i){var y=10+i*rh,a=sx(Math.min(t.npv_low,t.npv_high)),b=sx(Math.max(t.npv_low,t.npv_high));
  s+='<text x="'+(lw-8)+'" y="'+(y+15)+'" text-anchor="end" font-size="12" fill="#333">'+esc(S("tk."+t.key))+'</text><rect x="'+a+'" y="'+(y+4)+'" width="'+Math.max(1,b-a)+'" height="16" fill="#9aa1a8"/>'});
 s+='<line x1="'+sx(base)+'" x2="'+sx(base)+'" y1="4" y2="'+(H-20)+'" stroke="#DC0018" stroke-width="2"/><text x="'+sx(base)+'" y="'+(H-4)+'" text-anchor="middle" font-size="12" fill="#DC0018">'+m(base)+'</text></svg>';
 var P=M.parameters,rows=T.map(function(t){return[esc(S("tk."+t.key))+' <small>'+esc((P[t.key]||{}).label||"")+'</small>',nf(t.low,2)+" – "+nf(t.high,2),m(t.npv_low),m(t.npv_high),m(t.swing)]});
 el("tb_sens").innerHTML='<p class="body">'+S("sim.sens.l")+' '+S("sim.sens.base")+' : CHF '+m(base)+' '+S("sim.mio")+'.</p>'+s+tbl(["","↔",S("sim.t.lo"),S("sim.t.hi"),S("sim.t.d")],rows)}
function proc(){var pr={};UI.procs().forEach(function(p){pr[p.id]=p.name});var A=Object.keys(R.procs).map(function(k){return{id:k,v:R.procs[k],f:R.proc_fte[k]||0}}).filter(function(a){return a.v[1]>0}).sort(function(a,b){return b.v[1]-a.v[1]}),mx=A.length?A[0].v[1]:1;
 el("tb_proc").innerHTML='<p class="body">'+S("sim.proc.l")+'</p>'+tbl([S("sim.proc.p"),S("sim.low"),S("sim.mid"),S("sim.high"),S("sim.c.fte")],A.map(function(a){return['<a href="processus.html#'+a.id+'">'+a.id+'</a> '+esc(pr[a.id]||"")+'<span class="bar"><i style="width:'+(a.v[1]/mx*100).toFixed(1)+'%"></i></span>',m(a.v[0]),m(a.v[1]),m(a.v[2]),nf(a.f,1)]}))}
function csv(){var L=[],q=function(v){v=v==null?"":String(v);return/[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
 L.push(["Section","Clé","Libellé","Bas","Moyen","Haut","Unité","Statut","Source"]);
 Object.keys(M.parameters).forEach(function(k){var p=M.parameters[k];L.push(["Hypothèse",k,p.label,"",R.params[k],"",p.unit,p.status,p.source])});
 M.ramp_profile.values.forEach(function(v,i){L.push(["Montée en charge","Y"+(i+1),"",'',v,"","%",M.ramp_profile.status,""])});
 [["ss","Gain annuel en régime"],["cap_net","Capacité nette"],["fin","Effets financiers"],["fte","EPT nets"],["onetime_all","Coûts uniques"],["cost5","Coûts 5 ans"],["npv","VAN 5 ans"],["payback","Délai de récupération (ans)"],["roi","ROI 5 ans"],["bcr","Bénéfices/coûts"]].forEach(function(r){L.push(["Résultat",r[0],r[1]].concat(R.scen.map(function(s){return s[r[0]]==null?"":+s[r[0]].toFixed(4)})).concat(["CHF/EPT/an","",""]))});
 M.use_cases.forEach(function(u){L.push(["Cas",u.id,u.name].concat([0,1,2].map(function(s){return+R.rows[u.id+"|"+s].ss.toFixed(0)})).concat(["CHF/an","",""]))});
 var b=new Blob(["\ufeff"+L.map(function(r){return r.map(q).join(";")}).join("\n")],{type:"text/csv;charset=utf-8"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="modele_financier_jobroom_ia.csv";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)}
UI.hooks.push(function(){shell();draw(true)});
window.SIM={R:function(){return R},M:function(){return M}};
})();
