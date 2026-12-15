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
  {k:"sso",base:true,n:"Continue with Google",d:.03,
   why:"One tap with an account the person already has. Google reports that Reddit's new sign-ups rose by 50 to 60% after it added this button. Some people do not want to link their Google account.",src:["reddit"]},
  {k:"choices",n:"Six sign-in buttons",d:.04,
   why:"Each button is one more option to read before choosing. By Hick's law, more choices mean a longer decision, and some people stop there.",src:["hick"]},
  {k:"password",n:"Password with rules",d:.15,
   why:"In Baymard's survey, 18% of US shoppers had left a checkout because the site asked them to make an account. NIST's password guidance says rules on length and symbols frustrate users. In a FIDO Alliance survey, 42% had given up a purchase in the past month because they forgot a password.",src:["baymard","nist","fido"]},
  {k:"terms",n:"Accept the terms",d:.02,
   why:"In one experiment, 74% skipped the privacy policy. People spent 51 seconds on terms that take 15 to 17 minutes to read. Ticking the box takes one tap, so few people leave here.",src:["obar"]},
  {k:"captcha",n:"Picture puzzle (CAPTCHA)",d:.08,
   why:"Image puzzles took about 10 seconds to solve. Three people gave the same answer only 71% of the time, so people often fail and get a new puzzle. About half gave up on the audio version.",src:["captcha"]},
  {k:"email",n:"Confirm your email",d:.15,
   why:"The person leaves the app, finds the email, sometimes in spam, and taps the link. Newsletter forms with an email confirmation signed up 0.33% of visitors. Forms without one signed up 1.28%. A diner who wants a table cares more than a newsletter reader, so this simulator uses a smaller loss.",src:["optin"]},
  {k:"sms",n:"Code sent by SMS",d:.08,
   why:"In a two-week study, entering an SMS code took a median of 16.6 seconds. 35% of participants said their phone or code was not at hand when they needed it.",src:["reese"]},
  {k:"profile",n:"Six profile fields",d:.12,
   why:"Baymard's testing puts a good checkout at 7 to 8 form fields. Birthday, address, gender and how you heard about the restaurant are extra fields that give the user nothing yet. Wording matters too: in one test, clearer labels raised sign-ups by 19%.",src:["baymard","cxl"]},
  {k:"id",n:"ID and selfie upload",d:.30,
   why:"In Signicat's 2022 survey, 68% of European consumers had abandoned a bank or finance application during onboarding. The main reasons were the time it took and the personal information it asked for.",src:["signicat"]},
  {k:"tour",n:"Five-screen tour",d:.05,
   why:"Nielsen Norman Group found that swipe-through tutorials did not help people do their tasks. The tour also delays the booking.",src:["nngtour"]},
  {k:"notif",n:"Allow notifications",d:.03,
   why:"About half of people say no to notifications. The median opt-in rate is 48.85% on iOS and 53.3% on Android. A few people leave when asked this early.",src:["airship"]}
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
  password:{n:"Passkey or Google sign-in",d:.03,
    why:"No password to make or remember. In the two-factor study, a security key, which works like a passkey, was the fastest method at 9.1 seconds.",src:["reese","nist"]},
  captcha:{n:"Bot check in the background",d:.01,
    why:"The check runs while the person uses the page. A puzzle appears only when something looks wrong.",src:["captcha"]},
  email:{n:"Confirm the email after booking",d:.05,
    why:"Baymard found that asking for an account after the order worked better than asking at the start. People have already got what they came for.",src:["delayed","login"]},
  sms:{n:"SMS code filled in automatically",d:.04,
    why:"The phone reads the code from the text message and offers it above the keyboard. The person taps once.",src:["webotp"]},
  profile:{n:"Ask for the birthday at the birthday treat",d:.02,
    why:"Each field is asked when the person gets something for it.",src:["delayed"]},
  tour:{n:"A tip the first time a feature is used",d:.01,
    why:"Nielsen Norman Group recommends skipping tutorials where possible and giving help at the point of use.",src:["nngtour"]},
  notif:{n:"Ask for notifications after booking",d:.01,
    why:"Airship advises asking when the person has a reason to say yes. A reminder about the table is useful right after booking.",src:["airship"]}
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

/* ---------- the face: built once, then the mouth and brows change ---------- */
function obFaceBuild(svg){
  const NS="http://www.w3.org/2000/svg", mk=(t,a)=>{ const e=document.createElementNS(NS,t); for(const k in a) e.setAttribute(k,a[k]); svg.appendChild(e); return e; };
  svg.innerHTML="";
  const f={};
  f.head=mk("circle",{cx:60,cy:60,r:52,class:"ob-head"});
  mk("circle",{cx:42,cy:50,r:5,class:"ob-eye"});
  mk("circle",{cx:78,cy:50,r:5,class:"ob-eye"});
  f.bl=mk("line",{x1:32,y1:36,x2:50,y2:36,class:"ob-brow"});
  f.br=mk("line",{x1:70,y1:36,x2:88,y2:36,class:"ob-brow"});
  f.mouth=mk("path",{d:"",class:"ob-mouth"});
  return f;
}
function obFaceSet(f,p){   // p = people of 100 who finish
  const s=Math.max(-1,Math.min(1,(p-55)/40));          // +1 smile, -1 frown
  const y=84-6*Math.max(0,-s), c=y+20*s;
  f.mouth.setAttribute("d",`M38 ${y.toFixed(1)} Q60 ${c.toFixed(1)} 82 ${y.toFixed(1)}`);
  const t=Math.max(0,-s)*8;
  f.bl.setAttribute("y1",(36-t*.3).toFixed(1)); f.bl.setAttribute("y2",(36+t).toFixed(1));
  f.br.setAttribute("y1",(36+t).toFixed(1)); f.br.setAttribute("y2",(36-t*.3).toFixed(1));
  f.head.classList.toggle("low",p<45);
}

/* ---------- step 2: the simulator ---------- */
const obFace=obFaceBuild($("#obFace"));
$("#obPick").innerHTML=OB_STEPS.filter(s=>!s.base).map(s=>
  `<button class="wchip" data-k="${s.k}" aria-pressed="false">${s.n}</button>`).join("");
$("#obRows").innerHTML=OB_STEPS.map(s=>`
  <li class="wrow ob-row" data-k="${s.k}"${s.base?"":" hidden"}>
    <details>
      <summary><span class="ob-rn">${s.n}</span><span class="ob-lost"></span></summary>
      <p class="ob-why">${s.why}</p>
      <p class="ob-meta">Loses ${Math.round(s.d*100)}% of the people still in the flow. Source: ${obSrc(s.src)}.</p>
    </details>
  </li>`).join("");

let obShown=97, obTarget=97;
const obTween=Clock.loop($("#obSim"),dt=>{
  obShown+=(obTarget-obShown)*(1-Math.exp(-dt*6));
  if(Math.abs(obTarget-obShown)<.05){ obShown=obTarget; obTween.stop(); }
  obPaintSim();
});
function obPaintSim(){ $("#obN").textContent=Math.round(obShown); obFaceSet(obFace,obShown); }
function obRenderSim(){
  const run=obRun(obFlow(),obM()), fin=run.length?run[run.length-1].after:100;
  run.forEach(r=>{
    const lost=r.before-r.after;
    $(`#obRows li[data-k="${r.s.k}"] .ob-lost`).textContent=`−${lost<.95?lost.toFixed(1):Math.round(lost)}`;
  });
  $$("#obRows li").forEach(li=>{ li.hidden=!OB.on.has(li.dataset.k); });
  $$("#obPick .wchip").forEach(b=>b.setAttribute("aria-pressed",OB.on.has(b.dataset.k)));
  obTarget=fin;
  if(REDUCED){ obShown=fin; obPaintSim(); } else obTween.start();
}
$("#obPick").addEventListener("click",e=>{
  const b=e.target.closest(".wchip"); if(!b) return;
  const k=b.dataset.k;
  if(OB.on.has(k)) OB.on.delete(k);
  else{ OB.on.add(k); $$("#obRows details").forEach(d=>{ d.open=d.closest("li").dataset.k===k; }); }
  obRenderAll();
});
$("#obAll").onclick=()=>{ OB_STEPS.forEach(s=>OB.on.add(s.k)); obRenderAll(); };
$("#obReset").onclick=()=>{ OB.on=new Set(["sso"]); $$("#obRows details").forEach(d=>{ d.open=false; }); obRenderAll(); };

/* ---------- step 3: the Fogg chart ---------- */
const OBC={x0:44,x1:344,y0:18,y1:196,Emax:1.3,Mmax:2.5};
const obCx=E=>OBC.x0+(1-Math.sqrt(Math.min(E,OBC.Emax)/OBC.Emax))*(OBC.x1-OBC.x0);   // easy at the right
const obCy=M=>OBC.y1-Math.min(M,OBC.Mmax)/OBC.Mmax*(OBC.y1-OBC.y0);                  // M = 1/m
(function obChartBuild(){
  const pts=[];
  for(let i=0;i<=60;i++){ const E=OBC.Emax*i/60, M=E/Math.LN2; if(M>OBC.Mmax) break; pts.push([obCx(E),obCy(M)]); }
  const line=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join(" ");
  $("#obChart").innerHTML=`
    <line class="ob-ax" x1="${OBC.x0}" y1="${OBC.y1}" x2="${OBC.x1}" y2="${OBC.y1}"/>
    <line class="ob-ax" x1="${OBC.x0}" y1="${OBC.y0}" x2="${OBC.x0}" y2="${OBC.y1}"/>
    <path class="ob-line" d="${line}"/>
    <text class="ob-lbl" x="${(OBC.x0+OBC.x1)/2}" y="${OBC.y1+22}" text-anchor="middle">Ability (easier to the right)</text>
    <text class="ob-lbl" transform="translate(18 ${(OBC.y0+OBC.y1)/2}) rotate(-90)" text-anchor="middle">Motivation</text>
    <circle class="ob-dot" id="obDot" r="8" cx="${OBC.x1}" cy="${OBC.y1}"/>`;
})();
$("#obMot").innerHTML=OB_MOT.map((o,i)=>`<button class="wopt" data-i="${i}" aria-pressed="false"><span>${o.n}</span></button>`).join("");
$("#obMot").addEventListener("click",e=>{ const b=e.target.closest(".wopt"); if(!b) return; OB.mi=+b.dataset.i; obRenderAll(); });
const obDotAt={x:OBC.x1,y:OBC.y1}, obDotTo={x:OBC.x1,y:OBC.y1};
const obDotRun=Clock.loop($("#obChart"),dt=>{
  const k=REDUCED?1:1-Math.exp(-dt*7);
  obDotAt.x+=(obDotTo.x-obDotAt.x)*k; obDotAt.y+=(obDotTo.y-obDotAt.y)*k;
  if(Math.hypot(obDotTo.x-obDotAt.x,obDotTo.y-obDotAt.y)<.3){ obDotAt.x=obDotTo.x; obDotAt.y=obDotTo.y; obDotRun.stop(); }
  const d=$("#obDot"); d.setAttribute("cx",obDotAt.x.toFixed(1)); d.setAttribute("cy",obDotAt.y.toFixed(1));
});
function obRenderFogg(){
  const steps=obFlow(), m=obM(), fin=obFinish(steps,m), n=steps.length;
  $$("#obMot .wopt").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.i===OB.mi));
  obDotTo.x=obCx(obEffort(steps)); obDotTo.y=obCy(1/m); obDotRun.start();
  $("#obFv").textContent=`${n} step${n>1?"s":""} in the flow. ${Math.round(fin)} of 100 finish. `+
    (fin>=50?"The dot is above the line, where more than half finish.":"The dot is below the line, where fewer than half finish.");
}

/* ---------- step 4: strict flow and the lighter versions ---------- */
const obFaceA=obFaceBuild($("#obFaceA")), obFaceB=obFaceBuild($("#obFaceB"));
const obStrict=()=>OB_STRICT.map(k=>OB_STEPS.find(s=>s.k===k));
$("#obFixes").innerHTML=OB_STRICT.filter(k=>OB_FIX[k]).map(k=>{
  const s=OB_STEPS.find(x=>x.k===k);
  return `<button class="wopt ob-fx" data-k="${k}" aria-pressed="false"><span><span class="ob-old">${s.n}</span>${OB_FIX[k].n}</span><span class="ob-gain"></span></button>`;
}).join("");
let obB=0, obBto=0;
const obFixRun=Clock.loop($("#obFix"),dt=>{
  obB+=(obBto-obB)*(REDUCED?1:1-Math.exp(-dt*6));
  if(Math.abs(obBto-obB)<.05){ obB=obBto; obFixRun.stop(); }
  $("#obNB").textContent=`${Math.round(obB)} of 100`;
  obFaceSet(obFaceB,obB);
});
function obRenderFix(){
  const m=obM(), strict=obStrict();
  const red=strict.map(s=>OB.fix.has(s.k)?Object.assign({},s,{d:OB_FIX[s.k].d}):s);
  const a=obFinish(strict,m);
  $("#obNA").textContent=`${Math.round(a)} of 100`;
  obFaceSet(obFaceA,a);
  $$("#obFixes .ob-fx").forEach(btn=>{
    const k=btn.dataset.k, on=OB.fix.has(k), s=strict.find(x=>x.k===k);
    btn.setAttribute("aria-pressed",on);
    btn.querySelector(".ob-gain").textContent=on?`${Math.round(s.d*100)}% → ${Math.round(OB_FIX[k].d*100)}%`:"";
  });
  obBto=obFinish(red,m); obFixRun.start();
  if(!OB.fix.size) $("#obFixLine").textContent="";
}
$("#obFixes").addEventListener("click",e=>{
  const b=e.target.closest(".ob-fx"); if(!b) return;
  const k=b.dataset.k;
  if(OB.fix.has(k)){ OB.fix.delete(k); $("#obFixLine").textContent=""; }
  else{ OB.fix.add(k); $("#obFixLine").innerHTML=`${OB_FIX[k].why} Source: ${obSrc(OB_FIX[k].src)}.`; }
  obRenderFix();
});
$("#obFixAll").onclick=()=>{ OB_STRICT.forEach(k=>{ if(OB_FIX[k]) OB.fix.add(k); }); $("#obFixLine").textContent=""; obRenderFix(); };
$("#obFixReset").onclick=()=>{ OB.fix.clear(); obRenderFix(); };

function obRenderAll(){ obRenderSim(); obRenderFogg(); obRenderFix(); }
obRenderAll();
PAGE_HOOKS.show=()=>{ obRenderAll(); };
PAGE_HOOKS.redraw=()=>{};
