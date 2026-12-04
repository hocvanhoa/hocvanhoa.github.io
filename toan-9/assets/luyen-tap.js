'use strict';
(()=>{
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
 const KEY='hocvanhoa.toan9.hk1.2026.v2';
 const fmt=n=>Number(n).toLocaleString('vi-VN',{maximumFractionDigits:2});
 let state={banks:{},done:{},mixed:{}}, persist=true;
 try{const x=JSON.parse(localStorage.getItem(KEY)||'null');if(x&&typeof x==='object')state={banks:x.banks||{},done:x.done||{},mixed:x.mixed||{}};}catch(_){persist=false;}
 function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(_){persist=false;}return persist;}
 function note(el,text){if(el){el.textContent=text;el.hidden=false;}}
 function refresh(){
   const cards=$$('[data-bank-card]');
   cards.forEach(el=>{const id=el.dataset.bankCard,r=state.banks[id],done=Object.keys(state.done).filter(k=>k.startsWith(id+'-')&&state.done[k]).length;el.textContent=`Luyện mới: ${r?`${r.best}/10 đúng`:'chưa nộp'} · ${done}/4 TL mới đã đối chiếu`;});
   const overall=$('[data-bank-overall]');if(overall){const total=cards.reduce((sum,el)=>sum+Math.min(10,Math.max(0,Number(state.banks[el.dataset.bankCard]?.best)||0)),0);const done=cards.reduce((sum,el)=>sum+Object.keys(state.done).filter(k=>k.startsWith(el.dataset.bankCard+'-')&&state.done[k]).length,0);overall.textContent=`${total}/80 câu TN mới đúng (điểm tốt nhất) · ${done}/32 bài TL mới đã đối chiếu`;}
   $$('[data-mixed-card]').forEach(el=>{const r=state.mixed[el.dataset.mixedCard];el.textContent=r?`Điểm gần nhất: ${fmt(r.total)}/10`:'Chưa lưu kết quả';});
   const journal=$('[data-bank-journal]');if(journal){journal.replaceChildren();const list=cards.flatMap(el=>(state.banks[el.dataset.bankCard]?.wrong||[]).map(w=>({id:el.dataset.bankCard,tag:w.tag})));if(!list.length)journal.textContent='Chưa có lỗi từ lượt luyện mở rộng gần nhất.';else{const ul=document.createElement('ul');list.forEach(w=>{const li=document.createElement('li'),a=document.createElement('a');a.href=`chuyen-de/${w.id}.html#luyen-trac-nghiem`;a.textContent=w.tag;li.append(a);ul.append(li);});journal.append(ul);}}
   if(!persist)$$('[data-storage]').forEach(el=>el.textContent='Trình duyệt chặn bộ nhớ cục bộ. Tiến độ chỉ lưu trong phiên hiện tại.');
 }
 $$('[data-written-done]').forEach(el=>{el.checked=!!state.done[el.dataset.writtenDone];el.addEventListener('change',()=>{state.done[el.dataset.writtenDone]=el.checked;save();refresh();});});
 $$('[data-bank]').forEach(form=>{
  const id=form.dataset.bank, mode=form.dataset.mode, questions=$$('[data-new-q]',form), submit=$('[data-bank-submit]',form),reset=$('[data-bank-reset]',form), result=$('[data-bank-result]',form),progress=$('[data-bank-progress]',form);
  let attempt=null;
  const root=form.closest('[data-mixed]');
  function setProgress(){const r=state.banks[id];progress.textContent=mode==='mixed'?'Làm đủ các câu trước khi nộp':r?`Tốt nhất ${r.best}/${questions.length} · ${r.attempts} lượt nộp`:'Chưa nộp bài';}
  setProgress();
  function evaluate(answers){let score=0;const wrong=[];
    questions.forEach((q,i)=>{const selected=answers[i],correct=Number(q.dataset.answer),ok=selected===correct;if(ok)score++;else wrong.push({topic:q.dataset.topic,tag:q.dataset.tag});$$('.option',q).forEach((label,j)=>{label.classList.toggle('correct',j===correct);label.classList.toggle('incorrect',j===selected&&!ok);const inp=$('input',label);inp.checked=j===selected;inp.disabled=true;});const f=$('[data-new-feedback]',q);f.hidden=false;f.classList.toggle('correct',ok);f.classList.toggle('incorrect',!ok);$('[data-verdict]',f).textContent=ok?'Chính xác':'Chưa đúng · '+q.dataset.tag;$$('[data-choice-note]',f).forEach(p=>{p.hidden=Number(p.dataset.choiceNote)!==selected;});});
    return {score,wrong,answers};
  }
  function show(r){attempt=r;submit.disabled=true;reset.hidden=false;note(result,`Kết quả ${r.score}/${questions.length} đúng.`+(mode==='mixed'?` Điểm TN ${fmt(r.score*.25)}/3.`:'')+(r.wrong.length?' Xem giải thích ở từng câu và luyện lại kiến thức còn yếu.':' Bạn đã làm đúng tất cả các câu.'));if(root)root.dispatchEvent(new CustomEvent('mixed:mcq',{detail:r}));}
  form.addEventListener('submit',e=>{e.preventDefault();if(submit.disabled)return;const answers=questions.map(q=>{const a=$('input:checked',q);return a?Number(a.value):null;});const bad=answers.indexOf(null);if(bad>=0){note(result,`Bạn chưa chọn câu ${bad+1}. Hãy làm đủ các câu trước khi nộp.`);$('input',questions[bad]).focus();return;}
   const r=evaluate(answers);if(mode==='practice'){const old=state.banks[id]||{};state.banks[id]={best:Math.max(Number(old.best)||0,r.score),attempts:(Number(old.attempts)||0)+1,wrong:r.wrong};save();setProgress();refresh();}show(r);result.focus();
  });
  reset.addEventListener('click',()=>{attempt=null;form.reset();questions.forEach(q=>{$$('.option',q).forEach(l=>{l.classList.remove('correct','incorrect');$('input',l).disabled=false;});const f=$('[data-new-feedback]',q);f.hidden=true;f.classList.remove('correct','incorrect');$$('[data-choice-note]',f).forEach(p=>p.hidden=true);$$('details',q).forEach(d=>d.open=false);});result.hidden=true;submit.disabled=false;reset.hidden=true;if(root)root.dispatchEvent(new CustomEvent('mixed:mcq',{detail:null}));$('input',questions[0]).focus();});
  // A completed mixed exam is restored using the actual saved answers, not an inferred score.
  if(root){root.restoreMcq=answers=>{if(Array.isArray(answers)&&answers.length===questions.length&&answers.every(x=>Number.isInteger(x)&&x>=0&&x<4))show(evaluate(answers));};}
 });
 $$('[data-mixed]').forEach(root=>{
  const id=root.dataset.mixed, selects=$$('[data-mixed-score]',root), mcq=$('[data-mixed-mcq]',root),tl=$('[data-mixed-tl]',root),total=$('[data-mixed-total]',root),count=$('[data-mixed-count]',root),message=$('[data-mixed-message]',root),review=$('[data-mixed-review]',root);
  let r=null;
  function calc(){const values=selects.map(el=>el.value===''?null:Number(el.value));return{values,sum:values.reduce((a,b)=>a+(b||0),0),n:values.filter(v=>v!==null).length};}
  function update(){const v=calc();mcq.textContent=r?`${fmt(r.score*.25)}/3`:'Chưa nộp';tl.textContent=`${fmt(v.sum)}/7`;total.textContent=r&&v.n===selects.length?`${fmt(r.score*.25+v.sum)}/10`:'—/10';count.textContent=`Đã tự chấm ${v.n}/${selects.length} bài. Chỉ cộng tổng khi nộp TN và tự chấm đủ TL.`;review.replaceChildren();if(r&&r.wrong.length){const p=document.createElement('p');p.textContent='Chuyên đề cần ôn lại từ phần trắc nghiệm:';const ul=document.createElement('ul');r.wrong.forEach(w=>{const li=document.createElement('li'),a=document.createElement('a');a.href=`../chuyen-de/${w.topic}.html#loi-sai`;a.textContent=w.tag;li.append(a);ul.append(li);});review.append(p,ul);}}
  root.addEventListener('mixed:mcq',e=>{r=e.detail;message.textContent='';update();});selects.forEach(el=>el.addEventListener('change',()=>{message.textContent='';update();}));
  const saved=state.mixed[id];if(saved?.tl?.length===selects.length){selects.forEach((el,i)=>{el.value=String(saved.tl[i]);});root.restoreMcq?.(saved.answers);}update();
  $('[data-mixed-save]',root).addEventListener('click',()=>{const v=calc();if(!r||v.n!==selects.length){message.textContent='Hãy nộp trắc nghiệm và tự chấm đủ 7 bài trước khi lưu.';return;}state.mixed[id]={answers:r.answers,tl:v.values,total:r.score*.25+v.sum};message.textContent=save()?'Đã lưu kết quả trên trình duyệt.':'Trình duyệt chặn lưu dữ liệu.';refresh();});
 });
 refresh();
 // MathJax typesets all source formulas on page load, including hidden feedback/solutions.
})();
