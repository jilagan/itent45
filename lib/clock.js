/* lib/clock.js: one animation clock for every moving widget on the page.
   Lessons that animate name "clock" in meta.json "needs" and use these in place of
   setInterval, setTimeout and their own requestAnimationFrame loops.

     const run = Clock.loop(el, (dt, t) => { ... })    calls fn every frame while running; dt in seconds
     const run = Clock.every(el, ms, () => { ... })     calls fn every ms of clock time while running
     run.start()  run.stop()  run.toggle()  run.running
     Clock.after(el, ms, fn)                            calls fn once, ms of clock time from now; returns {cancel()}
     Clock.rng(seed)                                    a seeded random generator, so every run looks the same

   el is the widget's element. The clock pauses a widget while el is off screen or the tab is
   hidden, so nothing runs in the background. Time is clock time, so a slow device runs the same
   simulation, only with fewer frames.

   For recording videos: Clock.manual(true) stops real time. Clock.advance(ms) then moves the
   clock forward in 1/60 s frames, so each take of a widget is identical. Clock.speed(x) scales time. */
window.Clock=(()=>{
  const runs=new Set(), timers=new Set();
  let now=0, last=-1, raf=0, manual=false, speed=1;
  const seen=new WeakMap();   // element -> on screen
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver(es=>{ es.forEach(e=>seen.set(e.target, e.isIntersecting)); wake(); }, {rootMargin:"80px"})
    : null;
  const watch=el=>{ if(el && io && !seen.has(el)){ seen.set(el,true); io.observe(el); } };
  const live=r=>r.running && !document.hidden && (!r.el || seen.get(r.el)!==false);

  function frame(dt){
    now+=dt*1000;
    for(const t of [...timers]) if(now>=t.at && (!t.el || seen.get(t.el)!==false)){ timers.delete(t); t.fn(); }
    for(const r of [...runs]){
      if(!live(r)) continue;
      if(r.ms){ r.acc+=dt*1000; let n=0; while(r.acc>=r.ms && r.running && n++<8){ r.acc-=r.ms; r.fn(); } if(n>=8) r.acc=0; }
      else r.fn(dt, now/1000);
    }
  }
  function tick(ts){
    raf=0;
    const dt = last<0 ? 0 : Math.min(.05, Math.max(0,(ts-last)/1000)); last=ts;
    if(!manual) frame(dt*speed);
    wake();
  }
  function wake(){
    if(raf || manual) return;
    const busy=[...runs].some(live) || [...timers].some(t=>!t.el || seen.get(t.el)!==false);
    if(busy) raf=requestAnimationFrame(tick); else last=-1;   // idle: the next frame starts from dt 0
  }
  document.addEventListener("visibilitychange", wake);

  function make(el, fn, ms){
    watch(el);
    const r={el, fn, ms, acc:0, running:false,
      start(){ if(r.running) return r; r.running=true; r.acc=0; runs.add(r); wake(); return r; },
      stop(){ r.running=false; runs.delete(r); return r; },
      toggle(){ return r.running ? r.stop() : r.start(); }};
    return r;
  }
  return {
    loop:(el,fn)=>make(el,fn,0),
    every:(el,ms,fn)=>make(el,fn,Math.max(1,ms)),
    after(el,ms,fn){ watch(el); const t={el, fn, at:now+ms}; timers.add(t); wake(); return {cancel(){ timers.delete(t); }}; },
    rng(seed){ let a=seed>>>0; return ()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; }; },
    manual(on){ manual=!!on; if(raf){ cancelAnimationFrame(raf); raf=0; } wake(); },
    advance(ms){ const f=1000/60; for(let k=0;k<ms;k+=f) frame(Math.min(f,ms-k)/1000); },
    speed(x){ speed=x; },
    get now(){ return now; }
  };
})();
