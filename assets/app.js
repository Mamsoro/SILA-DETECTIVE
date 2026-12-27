
const $=s=>document.querySelector(s), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key='sila-detective-v1';let storageOK=true;
let state={name:'Pengunjung',done:{},feedback:[]};
try{let saved=JSON.parse(localStorage.getItem(key)||'null');if(saved&&saved.done&&Array.isArray(saved.feedback))state=saved;}catch(e){storageOK=false;}
function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch(e){storageOK=false;alert('Penyimpanan browser tidak tersedia. Progres hanya berlaku selama halaman terbuka.');}}
const nav=[['home','⌂','Dashboard'],['cases','⌕','Investigasi Kasus'],['learn','▤','Pusat Edukasi'],['quiz','✓','Quiz Challenge'],['game','◇','Mini Games'],['leaderboard','♜','Leaderboard Lokal'],['awards','★','Achievement'],['feedback','✉','Feedback Lokal']];
const {lessons,cases,quiz}=DATA;
let result=null, quizResult=null, gameResult=null;
const xp=()=>Object.values(state.done).reduce((a,b)=>a+(b.xp||0),0);
const solved=()=>cases.filter((_,i)=>state.done['case'+i]).length;
function award(id,score,points){let old=state.done[id];if(!old)state.done[id]={score,xp:points};else if(score>old.score)state.done[id]={score,xp:points};save();}
const link=(p,t,primary=false)=>`<a class="btn ${primary?'btn-gold':'btn-outline'}" href="#${p}">${t} →</a>`;
const heading=(k,t,d)=>`<div class="page-head"><div class="eyebrow">${k}</div><h1>${t}</h1><p>${d}</p></div>`;
const cards=(items)=>`<div class="cards-grid">${items.map(([c,i])=>`<article class="case-card"><div class="case-art art-${i}"><span class="case-number">CASE 00${i+1}</span><span class="case-glyph">${['✦','⚖','♧','◈','✺'][i]}</span></div><div class="case-body"><span class="eyebrow">${state.done['case'+i]?'✓ Selesai':'Berkas investigasi'}</span><h3>${esc(c[0])}</h3><p>${esc(c[1])}</p>${link('case/'+i,'Buka kasus')}</div></article>`).join('')}</div>`;
const stats=()=>`<div class="stats"><div><small>Kasus selesai</small><strong>${solved()}/5</strong></div><div><small>Total XP</small><strong>${xp()}</strong></div><div><small>Level detektif</small><strong>${Math.floor(xp()/100)+1}</strong></div></div>`;
function profile(){ $('#agentName').textContent=state.name;$('#agentXP').textContent=`Level ${Math.floor(xp()/100)+1} · ${xp()} XP`;$('#xpbar').style.width=xp()%100+'%';}
function render(){
 let [p,id]=location.hash.slice(1).split('/');p=p||'home';if(!nav.some(n=>n[0]===p)&&p!=='case')p='home';
 $('#nav').innerHTML=nav.map(([k,ic,t])=>`<a href="#${k}" class="${p===k||p==='case'&&k==='cases'?'active':''}"><span class="nav-icon">${ic}</span>${t}</a>`).join('');
 $('#crumb').textContent='Workspace / '+(p==='case'?'Detail kasus':nav.find(n=>n[0]===p)[2]);profile();
 $('#sidebar').classList.remove('open');$('#menu').setAttribute('aria-expanded','false');
 let h='';
 if(p==='home')h=`<section class="hero"><div class="hero-copy"><div class="eyebrow">DIGITAL INVESTIGATION BUREAU</div><h1>SILA <span>DETECTIVE</span></h1><p>Ungkap kasus, temukan nilai Pancasila, dan jadilah detektif kebangsaan.</p>${link('cases','Mulai investigasi',true)}</div><div class="hero-art"><div class="file-art"><small>CONFIDENTIAL</small><strong>CASE FILE</strong><span>▧ ▧ ▧</span><hr><hr><hr></div><div class="lens">⌕</div></div></section>${stats()}<div class="section"><h2>Investigasi pilihan</h2>${link('cases','Semua kasus')}</div>${cards(cases.slice(0,3).map((c,i)=>[c,i]))}<div class="section"><h2>Jelajahi pembelajaran</h2></div><div class="two"><article class="panel"><h3>Kenali Lima Sila</h3><p>Pelajari makna dan contoh penerapan Pancasila.</p>${link('learn','Buka materi')}</article><article class="panel"><h3>Uji Pengetahuan</h3><p>Jawab kuis dan kumpulkan pengalaman.</p>${link('quiz','Mulai kuis')}</article></div>`;
 if(p==='cases')h=heading('Case archive','Investigasi Kasus','Pilih berkas kasus dan selesaikan penyelidikan.')+cards(cases.map((c,i)=>[c,i]));
 if(p==='case'){
 let i=Number(id),c=Number.isInteger(i)&&id!==undefined?cases[i]:null;
 if(!c)h=heading('Case archive','Kasus tidak ditemukan','Kembali ke daftar kasus.')+link('cases','Daftar kasus');
 else{h=heading('Case 00'+(i+1),esc(c[0]),'Berkas investigasi nilai Pancasila')+`<div class="panel"><span class="tag">Laporan kasus</span><p class="file-note">${esc(c[1])}</p><h3>Petunjuk</h3><p>${esc(c[2])}</p>${result&&result.i===i?`<div class="notice">${result.ok?'Investigasi berhasil!':'Belum tepat, coba lagi.'} ${esc(c[5])}</div>`:''}<form id="caseForm"><h3>Pilih solusi yang paling tepat</h3>${c[3].map((o,j)=>`<label class="option"><input type="radio" name="answer" value="${j}" required>${esc(o)}</label>`).join('')}<button class="btn btn-gold">Kirim jawaban</button></form><p>${link('cases','Kembali ke kasus')}</p></div>`;
 $('#content').innerHTML=h;$('#caseForm').onsubmit=e=>{e.preventDefault();let a=Number(new FormData(e.target).get('answer'));result={i,ok:a===c[4]};if(result.ok)award('case'+i,1,50);render();};return;}
 }
 if(p==='learn')h=heading('Learning center','Pusat Edukasi','Pelajari simbol, makna, dan penerapan setiap sila.')+`<div class="two">${lessons.map((l,i)=>`<article class="panel"><span class="eyebrow">Sila ${i+1} · ${esc(l[0])}</span><h3>${esc(l[1])}</h3><p>${esc(l[2])}</p></article>`).join('')}</div>`;
 if(p==='quiz'){
 h=heading('Quiz challenge','Kuis Pancasila','Jawab semua pertanyaan untuk melihat hasil dan pembahasan.');
 if(quizResult)h+=`<div class="panel"><h2>Hasil: ${quizResult.score} / ${quiz.length}</h2>${quiz.map((q,i)=>`<p><b>Soal ${i+1}: ${quizResult.answers[i]===q[2]?'Benar':'Salah'}</b><br>${esc(q[3])}</p>`).join('')}<button id="retry" class="btn btn-gold">Ulangi kuis</button></div>`;
 else h+=`<form id="quizForm" class="panel">${quiz.map((q,i)=>`<fieldset><legend>${i+1}. ${esc(q[0])}</legend>${q[1].map((o,j)=>`<label class="option"><input type="radio" name="q${i}" value="${j}" required>${esc(o)}</label>`).join('')}</fieldset>`).join('')}<button class="btn btn-gold">Lihat hasil</button></form>`;
 }
 if(p==='game')h=heading('Mini games','Match the Sila','Cocokkan simbol dengan nomor sila yang benar.')+`<form id="gameForm" class="panel narrow">${lessons.map((l,i)=>`<label class="match"><b>${esc(l[0])}</b><select name="m${i}" required><option value="">Pilih sila</option>${lessons.map((_,j)=>`<option value="${j+1}">Sila ${j+1}</option>`).join('')}</select></label>`).join('')}${gameResult?`<div class="notice">${gameResult}</div>`:''}<button class="btn btn-gold">Periksa jawaban</button></form>`;
 if(p==='awards'){let a=[['Detektif Pemula','Selesaikan satu kasus',solved()>=1],['Master Investigasi','Selesaikan lima kasus',solved()===5],['Quiz Explorer','Selesaikan kuis',!!state.done.quiz],['Symbol Expert','Selesaikan mini game',!!state.done.game],['Pancasila Champion','Selesaikan semua aktivitas',solved()===5&&!!state.done.quiz&&!!state.done.game]];h=heading('Agent profile','Achievement','Penghargaan dari aktivitas investigasi.')+`<div class="cards-grid">${a.map(([t,d,ok])=>`<article class="panel award ${ok?'':'locked'}"><div class="medal">★</div><h3>${t}</h3><p>${d}</p><span class="tag">${ok?'Terbuka':'Terkunci'}</span></article>`).join('')}</div>`;}
 if(p==='leaderboard')h=heading('Ranking','Leaderboard Lokal','Hanya profil di browser ini, bukan peringkat antar pengguna.')+`<div class="panel"><table><thead><tr><th>Rank</th><th>Detektif</th><th>XP</th></tr></thead><tbody><tr><td>1</td><td>${esc(state.name)}</td><td>${xp()}</td></tr></tbody></table></div>`;
 if(p==='feedback')h=heading('User feedback','Kritik & Saran','Masukan disimpan di browser ini saja, tidak dikirim ke server.')+`<form id="feedbackForm" class="panel narrow"><label>Rating<select name="rating" required><option value="">Pilih rating</option>${[1,2,3,4,5].map(i=>`<option>${i}</option>`).join('')}</select></label><label>Masukan<textarea name="message" required minlength="3" maxlength="2000" rows="5"></textarea></label><button class="btn btn-gold">Simpan feedback lokal</button></form><div class="panel"><h3>Masukan tersimpan</h3>${state.feedback.map(f=>`<p>${esc(f.rating)}/5 · ${esc(f.message)}</p>`).join('')||'Belum ada masukan.'}</div>`;
 $('#content').innerHTML=h;
 if($('#retry'))$('#retry').onclick=()=>{quizResult=null;render();};
 if($('#quizForm'))$('#quizForm').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target),a=quiz.map((_,i)=>Number(f.get('q'+i))),score=quiz.filter((q,i)=>a[i]===q[2]).length;quizResult={score,answers:a};award('quiz',score,score*10);render();};
 if($('#gameForm'))$('#gameForm').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target),ok=lessons.every((_,i)=>Number(f.get('m'+i))===i+1);if(ok)award('game',1,30);gameResult=ok?'Semua simbol benar!':'Belum semua tepat. Coba lagi.';render();};
 if($('#feedbackForm'))$('#feedbackForm').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target);state.feedback.push({rating:f.get('rating'),message:f.get('message')});save();render();};
}
$('#profile').onclick=()=>{let name=prompt('Nama profil lokal:',state.name);if(name&&name.trim()){state.name=name.trim().slice(0,100);save();render();}};
$('#menu').onclick=()=>{let open=$('#sidebar').classList.toggle('open');$('#menu').setAttribute('aria-expanded',String(open));};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('#sidebar').classList.remove('open');$('#menu').setAttribute('aria-expanded','false');}});
window.addEventListener('hashchange',()=>{result=null;render();window.scrollTo(0,0);});render();
