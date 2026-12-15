/* Lesson loop. Widget code for the markup in lesson.html. */
/* ================= 06 THE LOOP ================= */
const STEPS=[
 ["th","Thought","Some students are enlisted twice. I should look at the code that handles enlistment."],
 ["ac","Action","Open the file views.py"],
 ["ob","Observation","The file opens. The enlist function is 38 lines long."],
 ["th","Thought","It calls save() without checking for an existing row."],
 ["ac","Action","Edit views.py: look for an existing row before saving"],
 ["ob","Observation","The edit is applied to 1 file."],
 ["th","Thought","I should confirm the tests still pass."],
 ["ac","Action","Run the tests"],
 ["ob","Observation","The double-enlistment test failed: 2 rows, expected 1."],
 ["th","Thought","The check runs, but two requests can still pass it at the same time."],
 ["ac","Action","Edit views.py: add a rule that blocks duplicate rows"],
 ["ob","Observation","The edit is applied."],
 ["th","Thought","Re-run."],
 ["ac","Action","Run the tests"],
 ["ob","Observation","All 14 tests passed."],
 ["th","Thought","Done. I will also tidy the imports while I am here."],
 ["ac","Action","Edit views.py: reorder the imports"],
 ["ob","Observation","The edit is applied to 1 file."]
];
let lpAt=0;
function lpRender(){
  // the trace is built once; each step only changes classes, so new lines slide in and old ones fade
  const box=$("#lpTrace");
  if(box.children.length!==STEPS.length)
    box.innerHTML=STEPS.map(s=>`<div class="tr ${s[0]}"><span class="lb">${s[1]}</span><span>${s[2].replace(/</g,"&lt;")}</span></div>`).join("");
  STEPS.forEach((s,i)=>{
    const el=box.children[i], on=i<lpAt, was=el.classList.contains("on");
    el.classList.toggle("on",on);
    el.classList.toggle("lost", on && lpAt>12 && i<Math.max(0,(lpAt-12)));
    if(on && !was && !REDUCED) el.animate([{transform:"translateY(-6px)",opacity:0},{transform:"none",opacity:1}],{duration:260,easing:"ease-out"});
  });
  const lost=Math.max(0,lpAt-12);
  const set=(id,v,hot)=>{const g=$(id);g.querySelector(".gv").firstChild.nodeValue=v;g.classList.toggle("hot",!!hot)};
  set("#lpIter", Math.ceil(lpAt/3)+" of 6");
  set("#lpCtx", (2+lpAt*1.4).toFixed(1)+"k", lpAt>12);
  set("#lpCost", "₱"+(lpAt*0.9+Math.pow(lpAt,1.6)*0.11).toFixed(2), lpAt>12);
  const v=$("#lpVerdict");
  if(lpAt===0){ v.className="verdict";
    v.innerHTML=`<b>Six rounds, eighteen lines</b>Each round is a Thought, an Action and an Observation. Observation lines are the only ones that do not come from the model.`; return; }
  if(lpAt<9){ v.className="verdict";
    v.innerHTML=`<b>Round ${Math.ceil(lpAt/3)} of 6</b>So far each Action follows from the Thought before it.`; return; }
  if(lpAt===9){ v.className="verdict ok";
    v.innerHTML=`<b>The test failed, and the agent found out</b>The failing test came from the test runner and contradicted the model's own conclusion. With tools, the model can be wrong <b class="i">and find out</b>.`; return; }
  if(lpAt<16){ v.className="verdict warn";
    v.innerHTML=`<b>The agent corrected itself and the tests pass</b>This looks like success. Keep stepping.`; return; }
  v.className="verdict bad";
  v.innerHTML=`<b>Nobody asked it to reorder the imports</b>The task was finished at step 15, yet the agent kept going and changed a file that was already correct. The grayed lines have left what the model can still see, <b class="i">including your first instruction</b>.`;
}
$("#lpStep").onclick=()=>{ if(lpAt<STEPS.length){lpAt++;lpRender();} };
const lpRun=Clock.every($("#lpTrace"), REDUCED?1:520, ()=>{ if(lpAt<STEPS.length){lpAt++;lpRender();} else lpRun.stop(); });
$("#lpPlay").onclick=()=>{ lpRun.stop(); lpAt=0; lpRender(); lpRun.start(); };
$("#lpReset").onclick=()=>{lpRun.stop();lpAt=0;lpRender()};
lpRender();
