'use strict';
(() => {
  const KEY='hocvanhoa.toan9.hk1.2026.v1';
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
  const num=(n,d=0)=>n.toLocaleString('vi-VN',{minimumFractionDigits:d,maximumFractionDigits:d});
  let storeOK=true, data={topics:{},exams:{}};
  try{const raw=localStorage.getItem(KEY); if(raw){const p=JSON.parse(raw);if(p&&typeof p==='object')data={topics:p.topics||{},exams:p.exams||{}}}}catch(e){storeOK=false;}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(data));}catch(e){storeOK=false;showStorageNotice();}}
  function showStorageNotice(){if(!storeOK)$$('[data-storage]').forEach(e=>{e.textContent='Trình duyệt không cho lưu dữ liệu; tiến độ chỉ dùng trong phiên hiện tại.';});}
  function renderProgress(){
    const cards=$$('[data-topic-card]');
    cards.forEach(card=>{const rec=data.topics[card.dataset.topicCard]; const total=Number(card.dataset.total)||6;const best=Math.min(total,Math.max(0,Number(rec?.best)||0));const text=$('[data-best]',card); const fill=$('[data-fill]',card);if(text)text.textContent=rec?`Điểm tốt nhất: ${best}/${total}`:'Chưa luyện tập';if(fill)fill.style.width=100*best/total+'%';});
    const keys=Object.keys(data.topics); const attempted=keys.filter(k=>Number(data.topics[k]?.attempts)>0).length;const mastered=keys.filter(k=>Number(data.topics[k]?.best)===6).length;const totalBest=keys.reduce((s,k)=>s+Math.min(6,Math.max(0,Number(data.topics[k]?.best)||0)),0);
    if($('[data-overall]'))$('[data-overall]').textContent=`${mastered}/8 chuyên đề đạt 6/6`;
    if($('[data-overall-fill]'))$('[data-overall-fill]').style.width=100*mastered/8+'%';
    if($('[data-overall-note]'))$('[data-overall-note]').textContent=`Đã luyện ${attempted}/8 · Tổng điểm tốt nhất ${totalBest}/48 câu chẩn đoán`;
    const target=$('[data-revision]');if(target){target.replaceChildren();const missed=Object.entries(data.topics).flatMap(([id,r])=>(r.latestWrong||[]).map(tag=>({id,tag})));if(!missed.length){target.textContent=attempted?'Không có lỗi ở lượt nộp gần nhất của các chuyên đề đã làm.':'Làm bài chẩn đoán để tạo danh sách lỗi cần ôn.';}else{const ul=document.createElement('ul');missed.forEach(({id,tag})=>{const li=document.createElement('li');const a=document.createElement('a');const card=cards.find(c=>c.dataset.topicCard===id);a.href=card?$('a',card).href+'#loi-sai':'#';a.textContent=tag;li.append(a);ul.append(li);});target.append(ul);}}
    $$('[data-exam-best]').forEach(e=>{const rec=data.exams[e.dataset.examBest];e.textContent=rec?`Điểm tự chấm đã lưu: ${num(rec.total,2)}/10`:'Chưa tự chấm';});
    showStorageNotice();
  }
  $$('form[data-quiz]').forEach(form=>{
    const topic=form.dataset.quiz, questions=$$('[data-question]',form), result=$('[data-quiz-result]',form), submit=$('[data-submit]',form), reset=$('[data-reset]',form);
    function localProgress(){const r=data.topics[topic];const e=$('[data-topic-progress]');if(e)e.textContent=r?`Tốt nhất ${r.best}/${questions.length} · ${r.attempts} lượt nộp`:'Chưa nộp bài';}
    localProgress();
    form.addEventListener('submit',e=>{
      e.preventDefault();
      const incomplete=questions.find(q=>!$('input:checked',q));
      if(incomplete){result.hidden=false;result.className='notice';result.textContent='Hãy chọn đáp án cho tất cả các câu trước khi nộp.';$('input',incomplete).focus();return;}
      if(submit.disabled)return;
      let score=0;const wrong=[];
      questions.forEach(q=>{const ans=Number(q.dataset.answer), choice=Number($('input:checked',q).value), ok=ans===choice;if(ok)score++;else wrong.push(q.dataset.tag);$$('.option',q).forEach((label,i)=>{label.classList.toggle('correct',i===ans);label.classList.toggle('incorrect',i===choice&&!ok);$('input',label).disabled=true;});const f=$('.feedback',q);f.hidden=false;f.classList.add(ok?'correct':'incorrect');$('strong',f).textContent=ok?'Chính xác':'Chưa đúng · '+q.dataset.tag;});
      const old=data.topics[topic]||{};data.topics[topic]={best:Math.max(old.best||0,score),attempts:(old.attempts||0)+1,last:score,latestWrong:wrong};save();localProgress();renderProgress();submit.disabled=true;reset.hidden=false;result.hidden=false;result.className='notice quiz-summary';result.textContent=`Kết quả ${score}/${questions.length}. `+(wrong.length?`Cần ôn: ${wrong.join(' · ')}. Hãy xem giải thích từng câu rồi làm lại.`:'Bạn đã trả lời đúng toàn bộ câu chẩn đoán. Hãy tiếp tục bài tự luận.');result.focus();
    });
    reset.addEventListener('click',()=>{form.reset();questions.forEach(q=>{$$('.option',q).forEach(l=>{l.classList.remove('correct','incorrect');$('input',l).disabled=false;});const f=$('.feedback',q);f.hidden=true;f.classList.remove('correct','incorrect');});result.hidden=true;submit.disabled=false;reset.hidden=true;$('input',questions[0]).focus();});
  });
  const filter=$('[data-filter-topics]');if(filter){filter.addEventListener('input',()=>{const plain=s=>s.toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');const term=plain(filter.value.trim());let n=0;$$('[data-topic-card]').forEach(c=>{c.hidden=!plain(c.textContent).includes(term);if(!c.hidden)n++;});$('[data-topic-count]').textContent=`${n}/8 chuyên đề`;if($('[data-no-topics]'))$('[data-no-topics]').hidden=n!==0;});}
  $$('[data-print]').forEach(b=>b.addEventListener('click',()=>window.print()));
  $$('[data-exam]').forEach(root=>{
    const id=root.dataset.exam;const selects=$$('[data-score]',root), out=$('[data-exam-total]',root);const saved=data.exams[id];if(saved?.scores?.length===selects.length)selects.forEach((s,i)=>{s.value=String(saved.scores[i]);});
    function sum(){const vals=selects.map(s=>s.value===''?null:Number(s.value));const count=vals.filter(v=>v!==null).length;const total=vals.reduce((a,b)=>a+(b||0),0);out.textContent=`${num(total,2)}/10 · Đã tự chấm ${count}/10 ý`;return {vals,count,total};}
    selects.forEach(s=>s.addEventListener('change',sum));sum();$('[data-save-exam]',root).addEventListener('click',()=>{const r=sum(), msg=$('[data-exam-message]',root);if(r.count!==selects.length){msg.textContent='Hãy tự chấm đủ 10 ý (chọn 0 nếu không làm đúng) trước khi lưu.';return;}data.exams[id]={scores:r.vals,total:r.total};save();msg.textContent=storeOK?'Đã lưu điểm tự chấm trên trình duyệt.':'Không thể lưu điểm vì trình duyệt chặn bộ nhớ.';renderProgress();});
    $('[data-open-solutions]',root).addEventListener('click',()=>$$('details',root).forEach(d=>d.open=true));$('[data-close-solutions]',root).addEventListener('click',()=>$$('details',root).forEach(d=>d.open=false));
  });
  const sector=$('[data-sector]');if(sector){const R=$('[data-r]',sector), N=$('[data-n]',sector), path=$('[data-sector-path]',sector), arc=$('[data-arc-path]',sector);function update(){const r=Number(R.value),n=Number(N.value),t=n*Math.PI/180;const cx=160,cy=110,sr=77;const x=cx+sr*Math.sin(t),y=cy-sr*Math.cos(t);const a=`A${sr} ${sr} 0 ${n>180?1:0} 1 ${x} ${y}`;path.setAttribute('d',`M${cx} ${cy} L${cx} ${cy-sr} ${a} Z`);arc.setAttribute('d',`M${cx} ${cy-sr} ${a}`);$('[data-r-label]',sector).textContent=`${r} cm`;$('[data-n-label]',sector).textContent=`${n}°`;$('[data-sector-r]',sector).textContent=`R=${r}`;$('[data-sector-n]',sector).textContent=`${n}°`;$('[data-arc-out]',sector).textContent=num(n*Math.PI*r/180,2)+' cm';$('[data-area-out]',sector).textContent=num(n*Math.PI*r*r/360,2)+' cm²';$('[data-perim-out]',sector).textContent=num(n*Math.PI*r/180+2*r,2)+' cm';}R.addEventListener('input',update);N.addEventListener('input',update);update();}
  const trig=$('[data-trig]');if(trig){const A=$('[data-angle]',trig), B=$('[data-base]',trig), tri=$('[data-tri-path]',trig);function update(){const a=Number(A.value),b=Number(B.value),h=b*Math.tan(a*Math.PI/180);const s=Math.min(230/b,130/h),x=40+b*s,y=157-h*s;tri.setAttribute('d',`M40 157 L${x} 157 L${x} ${y} Z`);$('[data-right-angle]',trig).setAttribute('d',`M${x-10} 157 V147 H${x}`);$('[data-angle-label]',trig).textContent=`${a}°`;$('[data-base-label]',trig).textContent=`${b} m`;$('[data-height-out]',trig).textContent=num(h,2)+' m';$('[data-hyp-out]',trig).textContent=num(b/Math.cos(a*Math.PI/180),2)+' m';}A.addEventListener('input',update);B.addEventListener('input',update);update();}
  renderProgress();
})();
