/* Lesson onboarding. Widget code for the markup in lesson.html.
   Model: each sign-up step has a teaching figure d, the share of people still in the flow who leave at that step.
   Motivation m scales every loss: a step keeps (1 - d) ^ m of the people who reach it, so finishing = exp(-m * E),
   where E is the sum of -ln(1 - d) over the steps (the "effort" of the flow). m = 1 gives the figures as cited.
   Fogg's action line is where half finish: m * E = ln 2. */

const OB_SRC={
  reddit:{t:"Google Identity, Reddit case study",u:"https://developers.google.com/identity/sign-in/case-studies/reddit"},
  hick:{t:"Laws of UX, Hick's law (Hick and Hyman, 1952)",u:"https://lawsofux.com/hicks-law/"},
  baymard:{t:"Baymard Institute, reasons for checkout abandonment",u:"https://baymard.com/blog/cart-abandonment-rate"},
  nist:{t:"NIST SP 800-63B, password guidance",u:"https://pages.nist.gov/800-63-4/sp800-63b/passwords"},
  fido:{t:"FIDO Alliance, Online Authentication Barometer 2024",u:"https://fidoalliance.org/wp-content/uploads/2024/10/Barometer-Report-2024-Oct-29.pdf"},
  obar:{t:"Obar and Oeldorf-Hirsch, The biggest lie on the internet",u:"https://papers.ssrn.com/abstract=2757465"},
  captcha:{t:"Bursztein and others (2010), How good are humans at solving CAPTCHAs?",u:"https://web.stanford.edu/~jurafsky/burszstein_2010_captcha.pdf"},
  optin:{t:"GetResponse, single and double opt-in compared",u:"https://www.getresponse.com/blog/single-opt-in-vs-double-opt-in"},
  reese:{t:"Reese and others (2019), A usability study of five two-factor methods",u:"https://www.usenix.org/conference/soups2019/presentation/reese"},
  cxl:{t:"CXL, Should you really reduce form fields?",u:"https://cxl.com/blog/reduce-form-fields/"},
  signicat:{t:"Signicat, The Battle to Onboard 2022",u:"https://www.signicat.com/the-battle-to-onboard-2022/abandonment-to-financial-service-onboarding-over-the-years"},
  nngtour:{t:"Nielsen Norman Group, Mobile-app onboarding (2020)",u:"https://www.nngroup.com/articles/mobile-app-onboarding/"},
  airship:{t:"Airship, push notification benchmarks 2026",u:"https://www.airship.com/mobile-app-push-notification-benchmarks-for-2026/"},
  delayed:{t:"Baymard Institute, delayed account creation",u:"https://baymard.com/blog/delayed-account-creation"},
  login:{t:"Nielsen Norman Group, login walls",u:"https://www.nngroup.com/articles/login-walls/"},
  webotp:{t:"Chrome for Developers, WebOTP API",u:"https://developer.chrome.com/docs/identity/web-apis/web-otp"}
};

/* The flow, in the order the screens appear. d is the teaching figure (share of people still there who leave). */
const OB_STEPS=[
  {k:"sso",base:true,n:"Continue with Google",d:.03,tag:"Starting point",
   why:"One tap on an account the user already has asks for almost no effort. Google reports that Reddit's new sign-ups rose 50 to 60% after it added this button. A few people do not want to link the account, so 3 in 100 leave.",src:["reddit"]},
  {k:"choices",n:"Show six sign-in buttons",d:.04,tag:"Hick's law",
   why:"Each extra button is one more option to read and compare before acting. Hick's law says decision time grows with the number of choices. Some people pause to decide, then put the phone down.",src:["hick"]},
  {k:"password",n:"Make a password with rules",d:.15,tag:"Mental effort (Fogg)",
   why:"18% of US shoppers have left a checkout because the site wanted them to create an account. Rules on symbols and capitals add effort, and NIST now says such rules significantly increase user frustration. The cost returns at every login: in a 10,000-person survey, 42% had abandoned a purchase in the past month over a forgotten password.",src:["baymard","nist","fido"]},
  {k:"terms",n:"Tick a box to accept the terms",d:.02,tag:"One tap",
   why:"In one experiment, 74% skipped the privacy policy, and people spent 51 seconds on terms that needed 15 to 17 minutes to read. The box is one tap, so it costs few people. It also shows that the consent is rarely informed.",src:["obar"]},
  {k:"captcha",n:"Solve a picture puzzle (CAPTCHA)",d:.08,tag:"Time and effort (Fogg)",
   why:"Image puzzles took people about 10 seconds, and three people agreed on the answer only 71% of the time, so many correct-looking answers fail and a new puzzle appears. About half gave up on the audio version.",src:["captcha"]},
  {k:"email",n:"Confirm your email from your inbox",d:.15,tag:"Leaves the app",
   why:"The person must leave the app, find the email, check spam and tap a link. Newsletter forms that asked people to confirm by email signed up 0.33% of visitors, against 1.28% for forms that did not. A diner who wants a table is more motivated than a newsletter reader, so the figure here is lower.",src:["optin"]},
  {k:"sms",n:"Type a code sent by SMS",d:.08,tag:"Time (Fogg)",
   why:"In a two-week study, an SMS code took a median of 16.6 seconds per login, and 35% of participants said their second factor was not at hand when they needed it. Codes that arrive late or never arrive add to the loss.",src:["reese"]},
  {k:"profile",n:"Fill in six profile fields",d:.12,tag:"Cognitive load",
   why:"Baymard puts an ideal checkout at 7 to 8 form fields. Birthday, address, gender and 'how did you hear about us' come on top of those and give the user nothing yet. Length is not the whole story: in one test, removing three fields lowered sign-ups by 14%, and clearer labels raised them by 19%.",src:["baymard","cxl"]},
  {k:"id",n:"Upload an ID and a selfie",d:.30,tag:"Effort and trust",
   why:"In Signicat's 2022 survey, 68% of European consumers had abandoned a financial application during onboarding, up from 40% in 2016. The top reasons were the time it took and the amount of personal information asked. In a restaurant app the request also looks out of place, which hurts trust.",src:["signicat"]},
  {k:"tour",n:"Swipe through a five-screen tour",d:.05,tag:"Interaction cost",
   why:"Nielsen Norman Group found that deck-of-cards tutorials did not improve task performance. The tour delays the first booking and is soon forgotten, so it costs a few people and gives little back.",src:["nngtour"]},
  {k:"notif",n:"Allow notifications right away",d:.03,tag:"Asked too early",
   why:"About half of people refuse the notification prompt: the median opt-in is 48.85% on iOS and 53.3% on Android. Asked before the app has given anything, the prompt also makes a few people leave.",src:["airship"]}
];

const OB_MOT=[
  {n:"Just looking around the app",m:1.4},
  {n:"Curious about the new restaurant",m:1},
  {n:"Saw the menu and a ₱100 first-booking discount",m:.7},
  {n:"Booking a birthday dinner for tonight",m:.45}
];

/* Strict flow for step 4 and the lighter version of each step. */
const OB_STRICT=["password","terms","captcha","email","sms","profile","tour","notif"];
const OB_FIX={
  password:{n:"Sign in with a passkey or Google",d:.03,
    why:"A passkey or Google sign-in removes the rules and the memory load. In the two-factor study, a hardware security key, the same technology as a passkey, was the fastest method at a median of 9.1 seconds.",src:["reese","nist"]},
  captcha:{n:"Check for bots in the background",d:.01,
    why:"A background check watches how the page is used and shows a puzzle only when something looks wrong. Most people never see one, so the 10-second puzzle cost disappears for them.",src:["captcha"]},
  email:{n:"Book first, confirm the email later",d:.05,
    why:"Baymard found that offering account creation after the order performed better than asking at the start. Nielsen Norman Group calls this reciprocity: give value first, then ask.",src:["delayed","login"]},
  sms:{n:"Fill in the SMS code automatically",d:.04,
    why:"Phones can read the code from the incoming message and offer it above the keyboard, so the user taps once and never switches apps. The check stays the same.",src:["webotp"]},
  profile:{n:"Ask for a birthday when the birthday treat is claimed",d:.02,
    why:"Each field is asked at the moment it gives the user something. The restaurant still gets the data, from the people who want the benefit.",src:["delayed"]},
  tour:{n:"Show a tip the first time a feature is used",d:.01,
    why:"Nielsen Norman Group recommends skipping onboarding tutorials when possible and helping in context instead.",src:["nngtour"]},
  notif:{n:"Ask for notifications after the booking is confirmed",d:.01,
    why:"Airship advises timing the prompt to a high-intent moment. Right after booking, a reminder about the table is something the user wants.",src:["airship"]}
};

const OB={on:new Set(["sso"]), mi:1, fix:new Set()};
const obM=()=>OB_MOT[OB.mi].m;
const obKeep=(d,m)=>Math.pow(1-d,m);
const obSrc=ks=>ks.map(k=>`<a href="${OB_SRC[k].u}" target="_blank" rel="noopener">${OB_SRC[k].t}</a>`).join("; ");
const obFlow=()=>OB_STEPS.filter(s=>OB.on.has(s.k));
function obRun(steps,m){   // people (of 100) before and after each step
  let p=100; return steps.map(s=>{ const before=p; p*=obKeep(s.d,m); return {s,before,after:p}; });
}
const obFinish=(steps,m)=>steps.reduce((p,s)=>p*obKeep(s.d,m),100);
const obEffort=steps=>steps.reduce((e,s)=>e-Math.log(1-s.d),0);

/* ---------- the face: built once, then the mouth, brows and tint change ---------- */
function obFaceBuild(svg){
  const NS="http://www.w3.org/2000/svg", mk=(t,a)=>{ const e=document.createElementNS(NS,t); for(const k in a) e.setAttribute(k,a[k]); svg.appendChild(e); return e; };
  svg.innerHTML="";
  const f={};
  f.head=mk("circle",{cx:60,cy:60,r:52,class:"ob-head"});
  f.tint=mk("circle",{cx:60,cy:60,r:52,class:"ob-tint"});
  f.el=mk("circle",{cx:42,cy:50,r:5,class:"ob-eye"});
  f.er=mk("circle",{cx:78,cy:50,r:5,class:"ob-eye"});
  f.bl=mk("line",{x1:32,y1:36,x2:50,y2:36,class:"ob-brow"});
  f.br=mk("line",{x1:70,y1:36,x2:88,y2:36,class:"ob-brow"});
  f.mouth=mk("path",{d:"",class:"ob-mouth"});
  f.tear=mk("path",{d:"M84 60 q-5 9 0 12 q5 -3 0 -12z",class:"ob-tear"});
  return f;
}
function obFaceSet(f,p){   // p = people of 100 who finish
  const s=Math.max(-1,Math.min(1,(p-55)/40));          // +1 big smile, -1 deep frown
  const y=84-6*Math.max(0,-s), c=y+20*s;
  f.mouth.setAttribute("d",`M38 ${y.toFixed(1)} Q60 ${c.toFixed(1)} 82 ${y.toFixed(1)}`);
  const t=Math.max(0,-s)*8;                               // brows tilt down toward the nose
  f.bl.setAttribute("y1",(36-t*.3).toFixed(1)); f.bl.setAttribute("y2",(36+t).toFixed(1));
  f.br.setAttribute("y1",(36+t).toFixed(1)); f.br.setAttribute("y2",(36-t*.3).toFixed(1));
  f.tint.style.opacity=(Math.max(0,-s)*.35).toFixed(2);
  f.tear.style.opacity=p<30?"1":"0";
}

/* ---------- step 2: the simulator ---------- */
const obFace=obFaceBuild($("#obFace"));
const obDots=$("#obDots");
obDots.innerHTML=Array.from({length:100},()=>"<i></i>").join("");
const obDotEls=[...obDots.children];

$("#obPick").innerHTML=OB_STEPS.filter(s=>!s.base).map(s=>
  `<button class="wchip" data-k="${s.k}" aria-pressed="false">${s.n}</button>`).join("");
$("#obRows").innerHTML=OB_STEPS.map(s=>`
  <li class="wrow ob-row" data-k="${s.k}"${s.base?"":" hidden"}>
    <details${s.base?" open":""}>
      <summary><span class="ob-rn">${s.n}</span><span class="ob-lost"></span></summary>
      <div class="ob-bar"><i></i></div>
      <p class="ob-why">${s.why}</p>
      <p class="ob-meta"><span class="ob-tag">${s.tag}</span> Teaching figure: ${Math.round(s.d*100)} of every 100 people still in the flow leave here. Source: ${obSrc(s.src)}.</p>
    </details>
  </li>`).join("");

let obShown=97, obTarget=97;
const obTween=Clock.loop($("#obSim"),dt=>{
  const k=1-Math.exp(-dt*6);
  obShown+= (obTarget-obShown)*k;
  if(Math.abs(obTarget-obShown)<.05){ obShown=obTarget; obTween.stop(); }
  obPaintSim();
});
function obPaintSim(){
  const n=Math.round(obShown);
  $("#obN").textContent=n;
  obFaceSet(obFace,obShown);
  obDotEls.forEach((d,i)=>d.classList.toggle("gone",i>=n));
}
function obMood(p){
  return p>=85?"Happy: almost everyone gets to the reservation screen."
    :p>=65?"Still fine, though some people drift away."
    :p>=45?"Annoyed: close to half give up."
    :p>=30?"Frustrated: most of the people who tapped Join are gone."
    :"Gone: only a few people ever book a table.";
}
function obRenderSim(){
  const m=obM(), run=obRun(obFlow(),m), fin=run.length?run[run.length-1].after:100;
  run.forEach(r=>{
    const li=$(`#obRows li[data-k="${r.s.k}"]`);
    const lost=r.before-r.after;
    li.querySelector(".ob-lost").textContent=`−${lost<.95?lost.toFixed(1):Math.round(lost)} of ${Math.round(r.before)}`;
    li.querySelector(".ob-bar i").style.width=r.after.toFixed(1)+"%";
  });
  $$("#obRows li").forEach(li=>{ li.hidden=!OB.on.has(li.dataset.k); });
  $$("#obPick .wchip").forEach(b=>b.setAttribute("aria-pressed",OB.on.has(b.dataset.k)));
  $("#obMood").textContent=`${obMood(fin)} Motivation: ${OB_MOT[OB.mi].n.toLowerCase()}.`;
  obTarget=fin;
  if(REDUCED){ obShown=fin; obPaintSim(); } else obTween.start();
}
$("#obPick").addEventListener("click",e=>{
  const b=e.target.closest(".wchip"); if(!b) return;
  const k=b.dataset.k;
  if(OB.on.has(k)) OB.on.delete(k);
  else{
    OB.on.add(k);
    $$("#obRows details").forEach(d=>{ d.open=d.closest("li").dataset.k===k; });
  }
  obRenderAll();
});
$("#obAll").onclick=()=>{ OB_STEPS.forEach(s=>OB.on.add(s.k)); obRenderAll(); };
$("#obReset").onclick=()=>{ OB.on=new Set(["sso"]); $$("#obRows details").forEach(d=>{ d.open=d.closest("li").dataset.k==="sso"; }); obRenderAll(); };

/* ---------- step 3: the Fogg chart ---------- */
const OBC={x0:44,x1:344,y0:18,y1:196,Emax:1.3,Mmax:2.5};
const obCx=E=>OBC.x0+(1-Math.sqrt(Math.min(E,OBC.Emax)/OBC.Emax))*(OBC.x1-OBC.x0);   // easy at the right
const obCy=M=>OBC.y1-Math.min(M,OBC.Mmax)/OBC.Mmax*(OBC.y1-OBC.y0);                  // M = 1/m, higher is more motivated
(function obChartBuild(){
  const pts=[];
  for(let i=0;i<=60;i++){
    const E=OBC.Emax*i/60, M=E/Math.LN2;             // half finish where m * E = ln 2
    if(M<=OBC.Mmax) pts.push([obCx(E),obCy(M)]);
    else{ const Ec=OBC.Mmax*Math.LN2; pts.push([obCx(Ec),obCy(OBC.Mmax)]); break; }
  }
  const line=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join(" ");
  const last=pts[pts.length-1];
  const area=line+` L${last[0].toFixed(1)} ${OBC.y0} L${OBC.x1} ${OBC.y0} Z`;
  $("#obChart").innerHTML=`
    <path class="ob-above" d="${area}"/>
    <line class="ob-ax" x1="${OBC.x0}" y1="${OBC.y1}" x2="${OBC.x1}" y2="${OBC.y1}"/>
    <line class="ob-ax" x1="${OBC.x0}" y1="${OBC.y0}" x2="${OBC.x0}" y2="${OBC.y1}"/>
    <path class="ob-line" d="${line}"/>
    <text class="ob-lbl" x="${OBC.x1}" y="${OBC.y0+16}" text-anchor="end">Most people finish</text>
    <text class="ob-lbl" x="${OBC.x0+10}" y="${OBC.y1-10}">Most people leave</text>
    <text class="ob-lbl" x="${(OBC.x0+OBC.x1)/2}" y="${OBC.y1+20}" text-anchor="middle">Ability: hard on the left, easy on the right</text>
    <text class="ob-lbl" transform="translate(16 ${(OBC.y0+OBC.y1)/2}) rotate(-90)" text-anchor="middle">Motivation</text>
    <text class="ob-lbl ob-al" id="obAl" x="0" y="0">Action line</text>
    <circle class="ob-dot" id="obDot" r="8" cx="${OBC.x1}" cy="${OBC.y1}"/>`;
  const mid=pts[Math.floor(pts.length*.55)];
  const al=$("#obAl"); al.setAttribute("x",(mid[0]+8).toFixed(1)); al.setAttribute("y",(mid[1]-6).toFixed(1));
})();
$("#obMot").innerHTML=OB_MOT.map((o,i)=>`<button class="wopt" data-i="${i}" aria-pressed="false"><span>${o.n}</span></button>`).join("");
$("#obMot").addEventListener("click",e=>{
  const b=e.target.closest(".wopt"); if(!b) return;
  OB.mi=+b.dataset.i; obRenderAll();
});
const obDotAt={x:OBC.x1,y:OBC.y1}, obDotTo={x:OBC.x1,y:OBC.y1};
const obDotRun=Clock.loop($("#obChart"),dt=>{
  const k=1-Math.exp(-dt*7);
  obDotAt.x+=(obDotTo.x-obDotAt.x)*k; obDotAt.y+=(obDotTo.y-obDotAt.y)*k;
  if(Math.hypot(obDotTo.x-obDotAt.x,obDotTo.y-obDotAt.y)<.3){ obDotAt.x=obDotTo.x; obDotAt.y=obDotTo.y; obDotRun.stop(); }
  const d=$("#obDot"); d.setAttribute("cx",obDotAt.x.toFixed(1)); d.setAttribute("cy",obDotAt.y.toFixed(1));
});
function obRenderFogg(){
  const steps=obFlow(), m=obM(), E=obEffort(steps), fin=obFinish(steps,m);
  $$("#obMot .wopt").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.i===OB.mi));
  obDotTo.x=obCx(E); obDotTo.y=obCy(1/m);
  if(REDUCED){ obDotAt.x=obDotTo.x; obDotAt.y=obDotTo.y; obDotRun.start(); } else obDotRun.start();
  const n=steps.length, above=fin>=50, v=$("#obFv");
  v.className="verdict "+(above?"ok":"bad");
  v.innerHTML=`<b>${above?"Above the action line.":"Below the action line."}</b> With ${n} step${n>1?"s":""} in the flow, ${Math.round(fin)} of 100 finish. `+
    (above ? (n<6?"Add steps in step 2 to make the task harder and watch the dot move left.":"Motivation carries most people over this many steps. Try a lower reason.")
           : "Raise motivation, or remove steps in step 2, to move the dot above the line.");
}

/* ---------- step 4: strict flow against the redesign ---------- */
const obFaceA=obFaceBuild($("#obFaceA")), obFaceB=obFaceBuild($("#obFaceB"));
const obStrict=()=>OB_STRICT.map(k=>OB_STEPS.find(s=>s.k===k));
$("#obFixes").innerHTML=OB_STRICT.filter(k=>OB_FIX[k]).map(k=>{
  const s=OB_STEPS.find(x=>x.k===k);
  return `<button class="wopt ob-fx" data-k="${k}" aria-pressed="false"><span><s>${s.n}</s> <b>${OB_FIX[k].n}</b></span><span class="ob-gain"></span></button>`;
}).join("");
let obB=0, obBto=0;
const obFixRun=Clock.loop($("#obFix"),dt=>{
  const k=1-Math.exp(-dt*6);
  obB+=(obBto-obB)*k;
  if(Math.abs(obBto-obB)<.05){ obB=obBto; obFixRun.stop(); }
  $("#obNB").textContent=`${Math.round(obB)} of 100 finish`;
  obFaceSet(obFaceB,obB);
});
function obRenderFix(){
  const m=obM(), strict=obStrict();
  const red=strict.map(s=>OB.fix.has(s.k)?Object.assign({},s,{d:OB_FIX[s.k].d}):s);
  const a=obFinish(strict,m), b=obFinish(red,m);
  $("#obNA").textContent=`${Math.round(a)} of 100 finish`;
  obFaceSet(obFaceA,a);
  $$("#obFixes .ob-fx").forEach(btn=>{
    const k=btn.dataset.k, on=OB.fix.has(k);
    btn.setAttribute("aria-pressed",on);
    const s=strict.find(x=>x.k===k);
    const gain=(obKeep(OB_FIX[k].d,m)-obKeep(s.d,m))*100;   // extra people kept per 100 reaching the step
    btn.querySelector(".ob-gain").textContent=on?`+${Math.round(gain)} per 100`:"";
  });
  obBto=b;
  if(REDUCED){ obB=b; } obFixRun.start();
  if(!OB.fix.size) $("#obFixLine").innerHTML=`Motivation set in step 3: ${OB_MOT[OB.mi].n.toLowerCase()}. Terms stay as they are: one tap, and the consent is required.`;
}
$("#obFixes").addEventListener("click",e=>{
  const b=e.target.closest(".ob-fx"); if(!b) return;
  const k=b.dataset.k;
  if(OB.fix.has(k)) OB.fix.delete(k); else OB.fix.add(k);
  if(OB.fix.has(k)) $("#obFixLine").innerHTML=`<b>${OB_FIX[k].n}.</b> ${OB_FIX[k].why} Source: ${obSrc(OB_FIX[k].src)}.`;
  obRenderFix();
});
$("#obFixAll").onclick=()=>{ OB_STRICT.forEach(k=>{ if(OB_FIX[k]) OB.fix.add(k); }); $("#obFixLine").innerHTML="Every step keeps its purpose: bots are still checked, the email and phone are still confirmed, and the restaurant still gets the birthday."; obRenderFix(); };
$("#obFixReset").onclick=()=>{ OB.fix.clear(); obRenderFix(); };

function obRenderAll(){ obRenderSim(); obRenderFogg(); obRenderFix(); }
obRenderAll();
PAGE_HOOKS.show=()=>{ obRenderAll(); };
PAGE_HOOKS.redraw=()=>{};
