/* lib/flight.js: moves a marker (the request or response icon) along a curved path inside a
   diagram, leaving a short trail that fades. Used by the three-tiers and payments lessons.

     Flight.move(box, ball, x, y, {back})   fly ball to (x, y), in box coordinates
     Flight.jump(ball, x, y)                 place ball with no animation

   box is the diagram, positioned relative. ball is absolutely positioned inside it.
   Outbound hops arc upward, return hops arc downward, so the two directions read apart.
   When the two points share an x (the stacked phone layout) the path bows sideways.
   With reduced motion the ball jumps and no trail is drawn. Styles: .flight-svg in shared/lessons.css. */
window.Flight=(()=>{
  const NS="http://www.w3.org/2000/svg", MS=560;
  function overlay(box){
    let svg=box.querySelector(":scope > .flight-svg");
    if(!svg){ svg=document.createElementNS(NS,"svg"); svg.setAttribute("class","flight-svg"); svg.setAttribute("aria-hidden","true"); box.appendChild(svg); }
    return svg;
  }
  const at=(x,y)=>`translate(${x}px,${y}px) translate(-50%,-50%)`;
  function jump(ball,x,y){
    ball.classList.add("flying");
    ball.style.left="0px"; ball.style.top="0px"; ball.style.transform=at(x,y); ball.__p={x,y};
  }
  function move(box,ball,x,y,o={}){
    const p=ball.__p;
    if(!p || REDUCED || !ball.animate || (Math.abs(p.x-x)<1 && Math.abs(p.y-y)<1)){ jump(ball,x,y); return; }
    if(ball.__anim) ball.__anim.cancel();
    const dx=x-p.x, dy=y-p.y, d=Math.hypot(dx,dy);
    const bend=Math.min(46, d*.28);
    let cx=(p.x+x)/2, cy=(p.y+y)/2;
    if(Math.abs(dx)<6) cx+= o.back ? bend : -bend;        // vertical hop: bow sideways
    else cy+= o.back ? bend : -bend;                     // horizontal hop: arc up out, down back
    const svg=overlay(box), path=document.createElementNS(NS,"path");
    path.setAttribute("d",`M${p.x},${p.y} Q${cx},${cy} ${x},${y}`);
    if(o.back) path.setAttribute("class","res");
    svg.appendChild(path);
    const len=path.getTotalLength(), N=24, frames=[];
    for(let i=0;i<=N;i++){ const q=path.getPointAtLength(len*i/N); frames.push({transform:at(q.x,q.y)}); }
    ball.style.transform=at(x,y); ball.__p={x,y};
    ball.__anim=ball.animate(frames,{duration:MS,easing:"cubic-bezier(.45,0,.25,1)"});
    path.style.strokeDasharray=len;
    path.animate([{strokeDashoffset:len,opacity:.55},{strokeDashoffset:0,opacity:.55,offset:.6},{strokeDashoffset:0,opacity:0}],
                 {duration:MS*2.2,easing:"ease-out",fill:"forwards"}).onfinish=()=>path.remove();
  }
  return {move,jump};
})();
