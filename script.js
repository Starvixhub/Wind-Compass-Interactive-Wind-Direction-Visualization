(() => {
  "use strict";
  const directions = ["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];
  const data = {
    year:   [6.6,6.0,7.9,10.4,5.5,3.8,7.9,4.1,3.8,6.6,8.8,2.5,8.2,5.5,7.4,4.9],
    winter: [21.1,14.4,7.8,3.3,2.2,0,0,1.1,2.2,0,1.1,2.2,15.6,8.9,13.3,6.7],
    spring: [2.2,5.4,9.8,22.8,6.5,5.4,8.7,5.4,2.2,5.4,8.7,3.3,4.3,3.3,4.3,2.2],
    summer: [0,0,2.2,4.3,7.6,5.4,22.8,8.7,8.7,17.4,18.5,1.1,0,1.1,1.1,1.1],
    autumn: [3.3,4.4,12.1,11.0,5.5,4.4,0,1.1,2.2,3.3,6.6,3.3,13.2,8.8,11.0,9.9]
  };
  const periods = [
    {id:"year",name:"Year",days:365,color:"#3986ff"},
    {id:"winter",name:"Winter",days:90,color:"#64caff"},
    {id:"spring",name:"Spring",days:92,color:"#45d6a0"},
    {id:"summer",name:"Summer",days:92,color:"#ffc13d"},
    {id:"autumn",name:"Autumn",days:91,color:"#ff8155"}
  ];
  const colors = ["#39b9ff","#28c8df","#2cd6bc","#54d6a0","#82dc8b","#b4df62","#ffcf4c","#ffad43","#ff8b4f","#ff716d","#f56577","#e87c9a","#ff8259","#b9d8f4","#4bbcff","#2f95f1"];
  const svg = document.getElementById("rose");
  const tooltip = document.getElementById("tooltip");
  const wrap = document.querySelector(".chart-panel");
  let active = "year";
  const NS = "http://www.w3.org/2000/svg";
  function el(tag,attrs={},parent=svg,text=""){const n=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));if(text)n.textContent=text;parent.appendChild(n);return n}
  function polar(r,deg){const a=(deg-90)*Math.PI/180;return [300+r*Math.cos(a),300+r*Math.sin(a)]}
  function arcPath(r,a0,a1){const p1=polar(r,a0),p2=polar(r,a1);return `M ${p1[0]} ${p1[1]} A ${r} ${r} 0 ${a1-a0>180?1:0} 1 ${p2[0]} ${p2[1]}`}
  function renderRose(){
    svg.replaceChildren();
    const defs=el("defs");
    const grad=el("linearGradient",{id:"barGlow",x1:"0",y1:"0",x2:"1",y2:"1"},defs);
    el("stop",{offset:"0%","stop-color":"#ffffff","stop-opacity":".24"},grad);
    el("stop",{offset:"100%","stop-color":"#ffffff","stop-opacity":"0"},grad);
    [75,125,175,225].forEach((r,i)=>el("circle",{cx:300,cy:300,r,class:i===3?"ring":"ring dash"},svg));
    [0,22.5,45,67.5,90,112.5,135,157.5,180,202.5,225,247.5,270,292.5,315,337.5].forEach((deg,i)=>{
      const p=polar(225,deg);el("line",{x1:300,y1:300,x2:p[0],y2:p[1],class:"grid"},svg);
      const label=polar(252,deg);el("text",{x:label[0],y:label[1]+4,"text-anchor":"middle"},svg,directions[i]);
    });
    [6,12,18,24].forEach(v=>{const y=300-v/24*225;el("text",{x:300,y:y-5,"text-anchor":"middle",fill:"#9bb8dc","font-size":"12"},svg,`${v}%`)});
    const vals=data[active],max=24;
    vals.forEach((v,i)=>{
      const angle=i*22.5,rad=angle*Math.PI/180;
      const r1=40,r2=40+(v/max)*185,half=7.2;
      const p1=polar(r1,angle),p2=polar(r2,angle),p3=polar(r2,angle+half),p4=polar(r1,angle+half);
      const path=`M${p1[0]},${p1[1]} L${p2[0]},${p2[1]} A${r2},${r2} 0 0 1 ${p3[0]},${p3[1]} L${p4[0]},${p4[1]} A${r1},${r1} 0 0 0 ${p1[0]},${p1[1]} Z`;
      const g=el("g",{},svg);
      el("path",{d:path,fill:colors[i],class:"bar",opacity:v===0?".25":".97","data-index":i},g);
      el("path",{d:path,fill:"url(#barGlow)","pointer-events":"none"},g);
      g.addEventListener("pointermove",e=>showTooltip(e,directions[i],v));
      g.addEventListener("pointerleave",()=>tooltip.style.display="none");
      g.addEventListener("focus",()=>{});
      g.setAttribute("tabindex","0");g.setAttribute("role","img");g.setAttribute("aria-label",`${directions[i]}: ${v.toFixed(1)} percent`);
      g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();tooltip.innerHTML=`<strong>${directions[i]}</strong><br>${v.toFixed(1)}% of days`;tooltip.style.display="block";tooltip.style.left="50%";tooltip.style.top="45%"}})
    });
    el("circle",{cx:300,cy:300,r:40,class:"center-disc"},svg);
    el("circle",{cx:300,cy:300,r:29,class:"center-inner"},svg);
    el("path",{d:"M300 278 L310 307 L300 301 L290 310 Z",class:"center-arrow"},svg);
    document.getElementById("chart-caption").textContent=`${periods.find(p=>p.id===active).name} distribution · Percent of days`;
  }
  function showTooltip(e,direction,value){
    const rect=wrap.getBoundingClientRect();tooltip.innerHTML=`<strong>${direction}</strong><br>${value.toFixed(1)}% of days`;
    tooltip.style.display="block";tooltip.style.left=Math.min(Math.max(e.clientX-rect.left+12,8),rect.width-130)+"px";tooltip.style.top=Math.min(Math.max(e.clientY-rect.top-35,8),rect.height-65)+"px";
  }
  function renderCards(){
    const host=document.getElementById("season-cards");host.replaceChildren();
    periods.forEach(p=>{
      const vals=data[p.id];let max=Math.max(...vals),idx=vals.indexOf(max);
      const card=document.createElement("div");card.className="season-card"+(p.id===active?" active":"");
      card.innerHTML=`<div class="season-head"><span class="dot" style="background:${p.color};color:${p.color}"></span>${p.name}</div><div class="stat-labels"><span>Most frequent</span><span>Days</span></div><div class="stat-values"><span>${directions[idx]} · ${max.toFixed(1)}%</span><span>${p.days}</span></div>`;
      host.appendChild(card);
    });
  }
  function setPeriod(id){
    if(!data[id])return;active=id;
    document.querySelectorAll(".period").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.period===id)));
    document.getElementById("total-days").textContent=periods.find(p=>p.id===id).days;
    document.getElementById("days-desc").textContent=`In ${periods.find(p=>p.id===id).name.toLowerCase()} 2025.`;
    renderRose();renderCards();tooltip.style.display="none";
  }
  document.querySelectorAll(".period").forEach(b=>b.addEventListener("click",()=>setPeriod(b.dataset.period)));
  renderRose();renderCards();
})();
