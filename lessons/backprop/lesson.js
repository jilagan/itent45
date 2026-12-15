/* Lesson backprop. Widget code for the markup in lesson.html. */
/* ================= BACKPROP ================= */
const BPsig=z=>1/(1+Math.exp(-z));
const BPX=[1.0,0.5], BPT=1.0;
const BPW1=[[0.4,-0.3],[0.2,0.6]], BPB1=[0.1,-0.1];
const BPW2=[0.7,-0.5], BPB2=0.2;
const bpH=[0,1].map(i=>BPsig(BPX[0]*BPW1[i][0]+BPX[1]*BPW1[i][1]+BPB1[i]));
const bpO=BPsig(bpH[0]*BPW2[0]+bpH[1]*BPW2[1]+BPB2);
const bpLoss=0.5*(bpO-BPT)**2;
const bpDo=(bpO-BPT)*bpO*(1-bpO);
const bpDh=[0,1].map(i=>bpDo*BPW2[i]*bpH[i]*(1-bpH[i]));
const BPSTEP=[
 {dir:"f", lb:"Forward", txt:`h1 = ${bpH[0].toFixed(3)},  h2 = ${bpH[1].toFixed(3)}`,
  note:`The inputs go in. Each hidden unit adds up its weighted inputs and converts the total to a number between 0 and 1.`},
 {dir:"f", lb:"Forward", txt:`out = ${bpO.toFixed(3)}`,
  note:`The output unit does the same to the two hidden values. The result is the network's prediction.`},
 {dir:"f", lb:"Compare", txt:`target ${BPT}, out ${bpO.toFixed(3)}, loss ${bpLoss.toFixed(4)}`,
  note:`This one number says how wrong the whole network is. Everything after this works backward from it.`},
 {dir:"b", lb:"Error", txt:`at the output: ${bpDo.toFixed(4)}`,
  note:`This is how much the loss would change if the output moved. Every other slope is built from this one.`},
 {dir:"b", lb:"Slopes", txt:`out&larr;h1: ${bpDo.toFixed(4)} &times; ${bpH[0].toFixed(3)} = ${(bpDo*bpH[0]).toFixed(4)}   &nbsp; out&larr;h2: ${(bpDo*bpH[1]).toFixed(4)}`,
  note:`A weight's slope is the error at its destination multiplied by the value the weight carried. Both are already on screen, so this takes two multiplications.`},
 {dir:"b", lb:"Pass back", txt:`to h1: ${bpDh[0].toFixed(4)}   &nbsp; to h2: ${bpDh[1].toFixed(4)}`,
  note:`Each hidden unit receives a share of the error, sized by the weight that connects it forward. The share for h2 has the opposite sign because its weight is negative.`},
 {dir:"b", lb:"Slopes", txt:`h1&larr;x1: ${(bpDh[0]*BPX[0]).toFixed(4)} &nbsp; h1&larr;x2: ${(bpDh[0]*BPX[1]).toFixed(4)} &nbsp; h2&larr;x1: ${(bpDh[1]*BPX[0]).toFixed(4)} &nbsp; h2&larr;x2: ${(bpDh[1]*BPX[1]).toFixed(4)}`,
  note:`The same rule applies one layer further back. Every weight now has a slope.`},
 {dir:"u", lb:"Update", txt:`every weight moves against its own slope`,
  note:`Each weight takes a small step against its own slope. Then the process repeats with the next example.`}
];
let bpAt=0;
/* The diagram is built once. Each step changes colours in place (CSS fades them) and sends
   a dot along every edge that the step uses: rightward in blue going forward, leftward in orange going back. */
const BPG={W:440,H:190, ix:[62,62], iy:[62,128], hx:[220,220], hy:[62,128], ox:372, oy:95, built:false, prev:0};
const bpNS="http://www.w3.org/2000/svg";
function bpBuild(){
  const {W,H,ix,iy,hx,hy,ox,oy}=BPG;
  let g=`<svg viewBox="0 0 ${W} ${H}" xmlns="${bpNS}">`;
  for(let i=0;i<2;i++) for(let j=0;j<2;j++) g+=`<line data-e="in" x1="${ix[j]+11}" y1="${iy[j]}" x2="${hx[i]-11}" y2="${hy[i]}"/>`;
  for(let i=0;i<2;i++) g+=`<line data-e="out" x1="${hx[i]+11}" y1="${hy[i]}" x2="${ox-11}" y2="${oy}"/>`;
  const node=(k,x,y,lb)=>`<circle data-n="${k}" cx="${x}" cy="${y}" r="19" fill="var(--panel2)"/>
    <text data-v="${k}" x="${x}" y="${y+4}" text-anchor="middle" font-size="13.5"></text>
    <text x="${x}" y="${y-26}" text-anchor="middle" font-size="13.5" fill="var(--faint)">${lb}</text>`;
  for(let j=0;j<2;j++) g+=node("x"+j,ix[j],iy[j],"x"+(j+1));
  for(let i=0;i<2;i++) g+=node("h"+i,hx[i],hy[i],"h"+(i+1));
  g+=node("o",ox,oy,"out");
  g+=`<text id="bpTarget" x="${ox}" y="${oy+40}" text-anchor="middle" font-size="13.5" fill="var(--warn)">target ${BPT}</text>`;
  g+=`<text id="bpDir" x="${(ix[0]+hx[0])/2}" y="16" text-anchor="middle" font-size="13.5"></text><g id="bpDots"></g></svg>`;
  $("#bpNet").innerHTML=g; BPG.built=true;
  $("#bpTrace").innerHTML=BPSTEP.map(st=>{
    const cls = st.dir==="b" ? "tr ac" : st.dir==="u" ? "tr th" : "tr ob";
    return `<div class="${cls}"><span class="lb">${st.lb}</span><span>${st.txt}</span></div>`;
  }).join("");
}
function bpDot(line,back){
  if(REDUCED) return;
  const x1=+line.getAttribute("x1"), y1=+line.getAttribute("y1"), x2=+line.getAttribute("x2"), y2=+line.getAttribute("y2");
  const c=document.createElementNS(bpNS,"circle");
  c.setAttribute("r","4.5"); c.setAttribute("fill",back?"var(--req)":"var(--res)");
  $("#bpDots").appendChild(c);
  const A=`translate(${back?x2:x1}px,${back?y2:y1}px)`, B=`translate(${back?x1:x2}px,${back?y1:y2}px)`;
  c.animate([{transform:A,opacity:0},{transform:A,opacity:1,offset:.1},{transform:B,opacity:1,offset:.9},{transform:B,opacity:0}],
            {duration:520,easing:"ease-in-out",fill:"forwards"}).onfinish=()=>c.remove();
}
function bpRender(){
  if(!BPG.built) bpBuild();
  const phase = bpAt===0?null : BPSTEP[Math.min(bpAt,BPSTEP.length)-1].dir;
  const svg=$("#bpNet svg"), ins=$$('[data-e="in"]',svg), outs=$$('[data-e="out"]',svg);
  const paint=(el,on,back)=>{ el.style.stroke=on?(back?"var(--req)":"var(--res)"):"var(--line2)";
                              el.style.strokeWidth=on?2.4:1; el.style.opacity=on?1:.45; };
  ins.forEach(e=>paint(e, bpAt>=1 && (phase!=="b"||bpAt>=7), phase==="b"&&bpAt>=7));
  outs.forEach(e=>paint(e, bpAt>=2, phase==="b"&&bpAt>=5&&bpAt<7));
  const node=(k,val,on,col)=>{ const c=$(`[data-n="${k}"]`,svg), t=$(`[data-v="${k}"]`,svg);
    c.style.stroke=on?col:"var(--line3)"; c.style.strokeWidth=on?2.2:1.4; t.style.fill=on?col:"var(--faint)"; t.textContent=val; };
  for(let j=0;j<2;j++) node("x"+j,BPX[j].toFixed(1),bpAt>=1,"var(--res)");
  for(let i=0;i<2;i++) node("h"+i,bpAt>=1?bpH[i].toFixed(2):"?",bpAt>=1,(phase==="b"&&bpAt>=6)?"var(--req)":"var(--res)");
  node("o",bpAt>=2?bpO.toFixed(2):"?",bpAt>=2,(phase==="b")?"var(--req)":"var(--res)");
  $("#bpTarget").style.opacity=bpAt>=3?1:0;
  const d=$("#bpDir"); d.style.fill=phase==="b"?"var(--req)":"var(--faint)";
  d.innerHTML=phase==="b"?"&larr; error passes back":"forward &rarr;";
  // dots for the step just taken: 1 forward into the hidden layer, 2 forward to the output,
  // 6 back along the output edges, 7 back along the input edges
  if(bpAt===BPG.prev+1){
    if(bpAt===1) ins.forEach(e=>bpDot(e,false));
    if(bpAt===2) outs.forEach(e=>bpDot(e,false));
    if(bpAt===6) outs.forEach(e=>bpDot(e,true));
    if(bpAt===7) ins.forEach(e=>bpDot(e,true));
  }
  BPG.prev=bpAt;
  $$("#bpTrace .tr").forEach((el,i)=>{
    const on=i<bpAt, was=el.classList.contains("on");
    el.classList.toggle("on",on);
    if(on && !was && !REDUCED) el.animate([{transform:"translateY(-6px)",opacity:0},{transform:"none",opacity:1}],{duration:260,easing:"ease-out"});
  });
  $("#bpNote").innerHTML = bpAt===0
    ? `A network with two inputs, two hidden units and one output. It has six weights, and biases are left out to keep the example small.`
    : BPSTEP[bpAt-1].note;

  const v=$("#bpVerdict");
  if(bpAt===0){ v.className="verdict";
    v.innerHTML=`<b>Six weights, and each one needs a slope</b>Two of them connect to the output directly and four do not. Step through and watch where their numbers come from.`; }
  else if(bpAt<4){ v.className="verdict";
    v.innerHTML=`<b>Still going forward</b>The network is making a prediction and finding out that it was wrong by ${Math.abs(bpO-BPT).toFixed(3)}.`; }
  else if(bpAt===4){ v.className="verdict warn";
    v.innerHTML=`<b>One slope, computed from the loss</b>This is the only number that comes straight from how wrong the answer was. Every other slope is built from it.`; }
  else if(bpAt<BPSTEP.length){ v.className="verdict";
    v.innerHTML=`<b>The error moving backward</b>Each number in the last line is the one above it multiplied by something already known. No part of the network is run again.`; }
  else { v.className="verdict ok";
    v.innerHTML=`<b>Six slopes, one pass, nothing computed twice</b>Every weight now has a slope that shows which way to move, including the four that do not connect to the output directly. That low cost makes training large networks possible.`; }
}
$("#bpStep").onclick=()=>{ if(bpAt<BPSTEP.length){bpAt++;bpRender();} };
const bpRun=Clock.every($("#bpNet"), REDUCED?1:620, ()=>{ if(bpAt<BPSTEP.length){bpAt++;bpRender();} else bpRun.stop(); });
$("#bpAll").onclick=()=>{ bpRun.stop(); bpAt=0; bpRender(); bpRun.start(); };
$("#bpReset").onclick=()=>{ bpRun.stop(); bpAt=0; bpRender(); };
bpRender();
