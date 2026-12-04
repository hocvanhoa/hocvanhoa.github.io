
(() => {
'use strict';
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
const prefix='hocvanhoa.toan11.v1.';
const chapters={'luong-giac':7,'day-so-cap-so':7,'gioi-han':8,'quan-he-song-song':8,'thong-ke':6};
let memory={}; // Graceful fallback when localStorage is blocked.
function get(key,fallback=null){try{const v=localStorage.getItem(prefix+key);return v===null?(memory[key]??fallback):JSON.parse(v);}catch{return memory[key]??fallback;}}
function set(key,value){memory[key]=value;try{localStorage.setItem(prefix+key,JSON.stringify(value));}catch{}}
function clear(){memory={};try{for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(k?.startsWith(prefix))localStorage.removeItem(k);}}catch{}}
function updateProgress(){
 for(const [key,total] of Object.entries(chapters)){
  const count=Array.from({length:total},(_,i)=>get(`lesson.${key}-${i+1}`,false)).filter(Boolean).length;
  const value=Math.round(count/total*100);
  $$(`[data-progress="${key}"]`).forEach(el=>{el.setAttribute('aria-valuenow',value);$('.progress-fill',el).style.width=value+'%';});
  $$(`[data-progress-label="${key}"]`).forEach(el=>el.textContent=`Đã học ${count}/${total} bài · ${value}%`);
 }
 $$('[data-best]').forEach(el=>{const key=el.dataset.best,score=get(`best.${key}`);el.textContent=score===null?'Chưa kiểm tra':`Điểm trắc nghiệm tốt nhất: ${score.correct}/${score.total} (${Math.round(score.correct/score.total*100)}%)`;});
 $$('[data-exams-completed]').forEach(el=>{const count=Array.from({length:10},(_,i)=>get(`best.de-${i+1}`)).filter(Boolean).length;el.textContent=`${count}/10 đề đã chấm trắc nghiệm`;});
}
$$('[data-lesson]').forEach(box=>{box.checked=!!get('lesson.'+box.dataset.lesson,false);box.addEventListener('change',()=>{set('lesson.'+box.dataset.lesson,box.checked);updateProgress();});});
$('[data-clear-progress]')?.addEventListener('click',()=>{if(confirm('Xóa toàn bộ tiến độ Toán 11 trên thiết bị này?')){clear();$$('[data-lesson]').forEach(box=>box.checked=false);updateProgress();}});
$$('[data-print]').forEach(b=>b.addEventListener('click',()=>window.print()));
const gradeScores={};
function updateExam(key){
 const box=$(`[data-exam-total="${key}"]`); if(!box)return;
 const output=$('[data-total-output]',box),raw=gradeScores[key];
 if(raw==null){output.textContent='Chưa chấm trắc nghiệm.';return;}
 const points=$$(`[data-self-score="${key}"]`).map(el=>Math.max(0,Math.min(1,Number(el.value)||0))).reduce((a,b)=>a+b,0);
 output.textContent=`Trắc nghiệm: ${raw.toFixed(2)} / 5 · Tự luận (tự chấm): ${points.toFixed(2)} / 5 · Tổng: ${(raw+points).toFixed(2)} / 10`;
}
$$('[data-quiz]').forEach(quiz=>{
 const key=quiz.dataset.quiz,questions=$$('[data-answer]',quiz),result=$('[data-result]',quiz),report=$('[data-topic-report]',quiz);
 function hideReport(){if(report){report.hidden=true;report.replaceChildren();}}
 function hideFeedback(q){$$('.opt',q).forEach(l=>l.classList.remove('correct','wrong'));const f=$('.feedback',q);f.hidden=true;f.classList.remove('good','bad');}
 function reset(){questions.forEach(q=>{hideFeedback(q);$$('input',q).forEach(el=>el.checked=false);});result.hidden=true;hideReport();delete gradeScores[key];updateExam(key);}
 questions.forEach(q=>$$('input',q).forEach(el=>el.addEventListener('change',()=>{questions.forEach(hideFeedback);result.hidden=true;hideReport();delete gradeScores[key];updateExam(key);})));
 $('[data-reset-quiz]',quiz)?.addEventListener('click',reset);
 $('[data-grade]',quiz)?.addEventListener('click',()=>{
  let correct=0,blank=0;
  questions.forEach(q=>{
   hideFeedback(q);
   const answer=Number(q.dataset.answer),selected=$('input:checked',q),value=selected?Number(selected.value):-1;
   if(value===answer)correct++;if(value===-1)blank++;
   const options=$$('.opt',q);options[answer].classList.add('correct');if(value!==-1&&value!==answer)options[value].classList.add('wrong');
   const feedback=$('.feedback',q);feedback.hidden=false;feedback.classList.add(value===answer?'good':'bad');
   $('.feedback-status',feedback).textContent=(value===answer?'Chính xác.':value===-1?'Chưa trả lời.':'Chưa đúng.')+' Đáp án: '+'ABCD'[answer]+'.';
  });
  const total=questions.length,percent=Math.round(correct/total*100);
  const advice=percent>=75?'Đạt mốc 75%. Hãy làm lại các câu sai và luyện tự luận.':'Chưa đạt mốc 75%. Quay lại lý thuyết của những câu sai rồi làm lại.';
  result.hidden=false;result.textContent=`Kết quả: ${correct}/${total} (${percent}%) · Bỏ trống: ${blank}. ${advice}`;
  const old=get(`best.${key}`);if(!old||correct/total>old.correct/old.total)set(`best.${key}`,{correct,total});
  if(quiz.dataset.exam==='1'){gradeScores[key]=correct*0.5;updateExam(key);}
  if(report){
   report.replaceChildren();
   const topics={};for(const q of questions){const topic=$('.tag',q)?.textContent.trim()||'Khác',item=topics[topic]??={correct:0,total:0};item.total++;if(Number($('input:checked',q)?.value)===Number(q.dataset.answer))item.correct++;}
   const heading=document.createElement('h3');heading.textContent='Kết quả theo chương';report.append(heading);
   const links={'Lượng giác':'luong-giac.html','Dãy số':'day-so-cap-so.html','Giới hạn':'gioi-han.html','Hình học':'quan-he-song-song.html','Thống kê':'thong-ke.html'};
   const rows=document.createElement('div');rows.className='topic-report-rows';
   for(const [topic,item] of Object.entries(topics)){const row=document.createElement('div');row.className='topic-report-row';const name=document.createElement('span');name.textContent=`${topic}: ${item.correct}/${item.total}`;row.append(name);if(item.correct<item.total&&links[topic]){const a=document.createElement('a');a.href=links[topic];a.textContent='Ôn lại';row.append(a);}else{const ok=document.createElement('span');ok.textContent='Đúng hết';row.append(ok);}rows.append(row);}report.append(rows);report.hidden=false;
  }

  updateProgress();
 });
});
$$('[data-self-score]').forEach(el=>{
 el.addEventListener('input',()=>updateExam(el.dataset.selfScore));
 el.addEventListener('change',()=>{el.value=String(Math.min(1,Math.max(0,Number(el.value)||0)));updateExam(el.dataset.selfScore);});
});
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');}
const search=$('[data-formula-search]');
if(search){const groups=$$('[data-formula-group]'),rows=groups.flatMap(g=>$$('.formula-row',g).map(r=>({r,text:norm($('h2',g).textContent+' '+r.textContent)})));search.addEventListener('input',()=>{let n=0;const k=norm(search.value.trim());rows.forEach(({r,text})=>{r.hidden=!!k&&!text.includes(k);if(!r.hidden)n++;});groups.forEach(g=>g.hidden=$$('.formula-row',g).every(r=>r.hidden));$('[data-search-result]').textContent=`${n} công thức phù hợp.`;});}
$$('[data-timer]').forEach(box=>{
 let remain=3600,deadline=0,interval=null;
 const display=$('[data-time]',box);
 function render(){display.textContent=`${String(Math.floor(remain/60)).padStart(2,'0')}:${String(remain%60).padStart(2,'0')}`;}
 function stop(){if(interval!==null)clearInterval(interval);interval=null;}
 function tick(){remain=Math.max(0,Math.ceil((deadline-Date.now())/1000));render();if(!remain){stop();display.textContent='00:00 – Hết giờ';}}
 $('[data-timer-start]',box).addEventListener('click',()=>{if(interval!==null||remain<=0)return;deadline=Date.now()+remain*1000;interval=setInterval(tick,250);tick();});
 $('[data-timer-pause]',box).addEventListener('click',()=>{if(interval!==null)tick();stop();});
 $('[data-timer-reset]',box).addEventListener('click',()=>{stop();remain=3600;render();});
});
const svgNS='http://www.w3.org/2000/svg';
function svgEl(tag,attrs,text){const el=document.createElementNS(svgNS,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));if(text!==undefined)el.textContent=text;return el;}
function put(el,attrs){Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));}
const fmt=n=>Math.abs(n)<1e-10?'0':Number(n.toFixed(3)).toLocaleString('vi-VN',{maximumFractionDigits:3});
$$('[data-viz]').forEach(v=>{
 const out=$('[data-output]',v),kind=v.dataset.viz;
 if(kind==='trig'){
  const input=$('[data-angle]',v);const update=()=>{const angle=Number(input.value),rad=angle*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad),x=180+96*c,y=130-96*s;put($('[data-ray]',v),{x2:x,y2:y});put($('[data-point]',v),{cx:x,cy:y});put($('[data-cos]',v),{x2:x});put($('[data-sin]',v),{x1:x,x2:x,y2:y});out.textContent=`${angle}° · ${fmt(rad)} rad · cos = ${fmt(c)} · sin = ${fmt(s)}`;};input.addEventListener('input',update);update();
 }
 if(kind==='seq'){
  const input=$('[data-count]',v),g=$('[data-plot]',v);const update=()=>{const n=Number(input.value),max=2**n;g.replaceChildren();const base=194,top=23;g.append(svgEl('path',{d:'M35 20V194H338',stroke:'#8296b3',fill:'none'}));g.append(svgEl('text',{x:3,y:28},String(max)));g.append(svgEl('text',{x:18,y:198},'0'));for(let i=1;i<=n;i++){const x=47+(i-1)*278/(n-1),a=2*i,b=2**i,yA=base-(base-top)*a/max,yB=base-(base-top)*b/max;g.append(svgEl('line',{x1:x,y1:base,x2:x,y2:top,stroke:'#e1e8f4'}));g.append(svgEl('circle',{cx:x-3,cy:yA,r:4.5,fill:'#1e63d0'}));g.append(svgEl('circle',{cx:x+3,cy:yB,r:4.5,fill:'#c56331'}));g.append(svgEl('text',{x:x-3,y:213},i));}out.textContent=`n = ${n} · CSC: uₙ = ${2*n} · CSN: uₙ = ${2**n}`;};input.addEventListener('input',update);update();
 }
 if(kind==='limit'){
  const input=$('[data-x]',v);const update=()=>{const x=Number(input.value),cx=55+x*63.75,cy=175-x*35,dot=$('[data-dot]',v);put($('[data-guide]',v),{x1:cx,x2:cx,y2:cy});put(dot,{cx,cy,visibility:Math.abs(x-2)<1e-8?'hidden':'visible'});out.textContent=Math.abs(x-2)<1e-8?'x = 2 · f(2) không xác định; giới hạn là 4.':`x = ${fmt(x)} · f(x) = ${fmt(x+2)} · |f(x) − 4| = ${fmt(Math.abs(x-2))}`;};input.addEventListener('input',update);update();
 }
 if(kind==='geo'){
  const input=$('[data-t]',v);const update=()=>{const t=Number(input.value),S=[175,25],pts=[[45,220],[315,220],[230,160]].map(([x,y])=>[S[0]+t*(x-S[0]),S[1]+t*(y-S[1])]);put($('[data-section]',v),{points:pts.map(a=>a.join(',')).join(' ')});['m','n','p'].forEach((id,i)=>put($(`[data-${id}]`,v),{x:pts[i][0]+(i===0?-14:8),y:pts[i][1]-6}));out.textContent=`t = ${fmt(t)} · Chu vi MNP / chu vi ABC = ${fmt(t)} · Diện tích MNP / diện tích ABC = ${fmt(t*t)}`;};input.addEventListener('input',update);update();
 }
 if(kind==='stats'){
  const inputs=$$('[data-freq]',v),g=$('[data-plot]',v);const read=el=>Math.max(0,Math.min(50,Math.round(Number(el.value)||0)));
  const update=()=>{const fs=inputs.map(read),N=fs.reduce((a,b)=>a+b,0),max=Math.max(1,...fs);g.replaceChildren();g.append(svgEl('path',{d:'M34 20V194H337',stroke:'#8296b3',fill:'none'}));fs.forEach((f,i)=>{const h=160*f/max,x=40+i*94;g.append(svgEl('rect',{x,y:194-h,width:94,height:h,fill:'#699df0',stroke:'#fff'}));g.append(svgEl('text',{x:x+40,y:Math.max(18,188-h)},f));g.append(svgEl('text',{x:x+18,y:214},`[${i*10};${(i+1)*10})`));});if(!N){out.textContent='N = 0 · Không có mẫu; chưa xác định được các số đặc trưng.';return;}const mean=fs.reduce((a,f,i)=>a+f*(i*10+5),0)/N;const q=p=>{let C=0;for(let i=0;i<fs.length;i++){if(fs[i]>0&&C+fs[i]>=N*p)return i*10+(N*p-C)/fs[i]*10;C+=fs[i];}return 30;};out.textContent=`N = ${N} · Trung bình = ${fmt(mean)} · Q₁ = ${fmt(q(.25))} · Q₂ = ${fmt(q(.5))} · Q₃ = ${fmt(q(.75))}`;};inputs.forEach(el=>{el.addEventListener('input',update);el.addEventListener('change',()=>{el.value=read(el);update();});});update();
 }
});
updateProgress();
})();
