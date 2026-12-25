{
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)],app=$('#app');
const KEY='nibble-v1';let P={b:{},m:{},q:{},c:{},all:false,last:0};
try{P=Object.assign(P,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch{}prog()};
const got=i=>{const c=CH[i];return{b:(P.b[i]||[]).length,m:c.labs.filter(l=>P.m[l]).length,q:Object.keys(P.q[i]||{}).length}};
const full=i=>{const g=got(i),c=CH[i];return g.b>=c.bites.length&&g.m>=c.labs.length&&g.q>=3};
const prog=()=>{$('#prog').textContent=CH.filter((_,i)=>full(i)).length+' of 12 done'};
const status=i=>{const g=got(i),c=CH[i];return full(i)?'Delivered':g.b+g.m+g.q?`${g.b}/${c.bites.length} ideas, ${g.m}/${c.labs.length} labs, ${g.q}/3 quiz`:''};

// the route map: three streets, one stop per chapter
const XY=[[95,95],[270,95],[445,95],[620,95],[690,250],[560,250],[430,250],[300,250],[170,250],[110,405],[330,405],[550,405]];
const house=(x,y,w,h,c)=>`<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" fill="${c}"/><rect x="${w*.68}" width="${w*.32}" height="${h}" fill="#2b0f2e" opacity=".22"/><path d="M-5 0H${w+5}L${w-6} -16H6Z" fill="#2b0f2e"/><rect x="9" y="13" width="13" height="15" fill="#ffe9a8"/><rect x="${w*.68-20}" y="13" width="13" height="15" fill="#ffe9a8"/><rect x="${w*.34-7}" y="${h-22}" width="15" height="22" fill="#2b0f2e"/></g>`;
const map=()=>{const at=XY[Math.min(11,Math.max(0,CH.findIndex((_,i)=>!full(i))))]||XY[11];
 return `<svg viewBox="0 0 780 490" role="img" aria-label="Delivery route with 12 stops in three streets: one machine, many machines, many systems"><rect width="780" height="490" rx="24" fill="#ff8fb4"/><path d="M0 360Q200 300 420 350T780 330V466Q780 490 756 490H24Q0 490 0 466Z" fill="#ff76a3"/>
 <path d="M30 95H640Q745 95 745 172T640 250H140Q35 250 35 328T140 405H700" fill="none" stroke="#2b0f2e" stroke-width="42" stroke-linecap="round"/><path d="M30 95H640Q745 95 745 172T640 250H140Q35 250 35 328T140 405H700" fill="none" stroke="#ffe6ef" stroke-width="3" stroke-dasharray="14 14"/>
 ${house(150,17,62,54,'#fff')}${house(330,24,74,47,'#e8432a')}${house(510,14,58,57,'#fff')}${house(210,166,70,58,'#e8432a')}${house(345,172,58,52,'#fff')}${house(480,160,76,64,'#fff')}${house(190,322,82,57,'#fff')}${house(405,330,66,49,'#e8432a')}${house(612,312,84,67,'#fff')}
 <g fill="#2b0f2e"><text x="24" y="150">One machine</text><text x="284" y="302">Many machines</text><text x="24" y="463">Many systems</text></g>
 ${XY.map(([x,y],i)=>`<a href="#ch${i+1}" aria-label="Chapter ${i+1}"><circle cx="${x}" cy="${y}" r="24" fill="${full(i)?'#e8432a':'#fff'}" stroke="#2b0f2e" stroke-width="4"/><text x="${x}" y="${y+6}" text-anchor="middle" fill="${full(i)?'#fff':'#2b0f2e'}">${i+1}</text></a>`).join('')}
 <g transform="translate(${at[0]-8} ${at[1]-66})" pointer-events="none"><rect x="-26" y="-4" width="27" height="25" rx="3" fill="#e8432a"/><path d="M-26 5H1" stroke="#fff" stroke-width="3"/><path d="M-22 26H20L30 6" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 20L12 -4L24 6" fill="none" stroke="#2b0f2e" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="13" cy="-15" r="10" fill="#fff" stroke="#2b0f2e" stroke-width="3"/><g fill="#2b0f2e"><circle cx="-15" cy="32" r="9"/><circle cx="28" cy="32" r="9"/></g><g fill="#fff"><circle cx="-15" cy="32" r="3"/><circle cx="28" cy="32" r="3"/></g></g></svg>`};

const home=()=>{const n=Math.min(11,Math.max(0,P.last)),started=Object.keys(P.b).length;
 app.innerHTML=`<section class="band pink"><div class="hero"><div><h1>Learn data systems by keeping a food app alive</h1><p>You are the engineer at a small food app. It grows, and things break: 12 stops, each with one problem. Read one small idea at a time, play with a simulation, answer three questions.</p><a class="cta" href="#ch${n+1}">${started?'Continue at stop '+(n+1):'Start at stop 1'}</a><p>You can stop after any single idea. Your place is saved in this browser.</p></div>${map()}</div></section>
 <section class="band">${PARTS.map((p,k)=>`<h2 class="part">${p}</h2><ul class="stops">${CH.map((c,i)=>c.part===k?`<li><a href="#ch${i+1}"><i>${i+1}</i><span><b>${c.t}</b><small>${c.topic}</small><small class="st">${status(i)}</small></span></a></li>`:'').join('')}</ul>`).join('')}</section>
 <section class="band softb"><h2 style="margin-bottom:14px"><label for="find">Look up an idea</label></h2><input class="find" id="find" type="search" placeholder="Try quorum, index, clock…" autocomplete="off"><div class="res" id="res" aria-live="polite"></div></section>`;
 $('#find').oninput=e=>{const q=e.target.value.trim().toLowerCase();const r=q.length<2?[]:CH.flatMap((c,i)=>c.bites.map((b,j)=>[i,j,b])).filter(x=>x[2].slice(0,3).join(' ').replace(/<[^>]+>/g,'').toLowerCase().includes(q)).slice(0,8);$('#res').innerHTML=r.map(([i,j,b])=>`<a href="#ch${i+1}-${j+1}"><b>${b[0]}</b><br>${b[1]}</a>`).join('')||(q.length>1?'<p>Nothing found. Try a shorter word.</p>':'')}};

const mount=(el,id)=>{const L=LABS[id],s=structuredClone(L.s);
 el.innerHTML=`<h3>${L.title}</h3><p class="goal"></p><div class="ctl">${L.ctl}</div><div class="out" aria-live="polite"></div>`;
 const draw=()=>{const f=document.activeElement?.dataset?.id;$('.out',el).innerHTML=L.out(s);L.after?.(s);if(f)$(`[data-id="${f}"]`,el)?.focus();
  $$('[data-k]',el).forEach(b=>b.setAttribute('aria-pressed',String(s[b.dataset.k])===b.dataset.v));
  $$('[data-r]',el).forEach(r=>{if(r.id==='r-w'||r.id==='r-r')r.max=s.n;r.value=s[r.dataset.r];$(`[data-show="${r.dataset.r}"]`,el).textContent=s[r.dataset.r]});
  if(L.win(s)&&!P.m[id]){P.m[id]=1;save();el.classList.add('pop')}
  const g=$('.goal',el),d=P.m[id];g.className='goal'+(d?' done':'');const h=`<b>${d?'Mission complete.':'Mission:'}</b> ${d?L.lesson:L.goal}`;if(g.innerHTML!==h)g.innerHTML=h};
 el.onclick=e=>{const b=e.target.closest('[data-k],[data-a]');if(!b)return;const d=b.dataset;if(d.k){s[d.k]=isNaN(d.v)?d.v:+d.v;if(L.reset?.includes(d.k))L.resetIdx(s)}else L.act[d.a](s);draw()};
 el.oninput=e=>{const r=e.target.dataset.r;if(r){s[r]=+e.target.value;draw()}};draw()};

let ci=0,bi=0;
const bite=(c,b)=>`<article class="bite"><div><h3>${b[0]}</h3><p class="gist">${b[1]}</p><p>${b[2]}</p><p class="pg">Go deeper: book pages ${b[4]}</p></div><div>${b[3]}</div></article>`;
const bites=()=>{const c=CH[ci],n=c.bites.length,seen=new Set(P.b[ci]||[]);if(P.all)c.bites.forEach((_,j)=>seen.add(j));else seen.add(bi);P.b[ci]=[...seen];P.last=ci;save();
 $('#bites').className=P.all?'':'solo';
 $('#bites').innerHTML=P.all?c.bites.map(b=>bite(c,b)).join(''):`<div class="bar">${c.bites.map((b,j)=>`<button type="button" data-j="${j}" class="${seen.has(j)?'rd':''}" aria-label="Idea ${j+1}: ${b[0]}" ${j===bi?'aria-current="true"':''}></button>`).join('')}</div>${bite(c,c.bites[bi])}<div class="move"><button type="button" class="go soft" data-j="${bi-1}" ${bi?'':'disabled'}>Back</button><button type="button" class="go" data-j="${bi+1}">${bi<n-1?'Next idea':'Go play'}</button><span>${bi+1} of ${n}</span><span class="kbd">Arrow keys work too</span></div>`;
 $('#mode').textContent=P.all?'One idea at a time':'Show all ideas'};
const to=id=>document.getElementById(id).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
const step=j=>{if(j<0)return;if(j>=CH[ci].bites.length)return to('play');bi=j;bites()};
const quiz=()=>{const a=P.q[ci]||{};$('#quiz').innerHTML=CH[ci].quiz.map(([q,o,r,w],i)=>`<div class="q"><h3>${q}</h3>${o.map((t,j)=>`<button type="button" data-q="${i}" data-o="${j}" ${i in a?'disabled':''} class="${i in a?(j===r?'yes':j===a[i]?'no':''):''}">${t}</button>`).join('')}${i in a?`<p><b>${a[i]===r?'Right.':'Not quite.'}</b> ${w}</p>`:''}</div>`).join('')+(Object.keys(a).length?'<p style="margin-top:20px"><button type="button" class="go soft" data-again>Try the quiz again</button></p>':'')};
const chapter=(i,j)=>{ci=i;bi=j||0;const c=CH[i];
 app.innerHTML=`<section class="band pink chead"><p class="sub">Stop ${i+1} of 12: ${c.topic}</p><h1>${c.t}</h1><p>${c.story}</p><div class="jump"><button type="button" data-to="ideas">Ideas</button><button type="button" data-to="play">Play</button><button type="button" data-to="check">Quiz</button><button type="button" data-to="say">Interview</button></div></section>
 <section class="band" id="ideas"><div class="top"><h2>The ideas</h2><button type="button" class="go soft" id="mode"></button></div><div id="bites"></div></section>
 <section class="band pink" id="play"><h2>Play with it</h2>${c.labs.map(l=>`<div class="lab" data-lab="${l}"></div>`).join('')}</section>
 <section class="band softb" id="check"><h2>Three quick questions</h2><div id="quiz"></div></section>
 <section class="band" id="say"><h2 style="margin-bottom:16px">Say it in an interview</h2><div class="asks" data-asks="${i}"></div></section>
 <section class="band"><div class="move">${i?`<a class="go soft" href="#ch${i}">Previous stop</a>`:''}<a class="go" href="${i<11?'#ch'+(i+2):'#cards'}">${i<11?'Next stop: '+CH[i+1].t:'Practise with flashcards'}</a></div></section>`;
 bites();quiz();drawAsks();$$('[data-lab]').forEach(e=>mount(e,e.dataset.lab))};

let deck=[],open=false;
const cards=(n='all')=>{const d=CH.flatMap((c,i)=>c.bites.map((b,j)=>({id:i+'-'+j,i,b})));const pool=d.filter(x=>(n==='all'||x.i===+n)&&!P.c[x.id]);deck=pool.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);open=false;
 app.innerHTML=`<section class="band pink"><h1>Flashcards</h1><p style="margin:12px 0">Say the idea in your own words first. Then flip.</p><label for="pick">Stop: </label><select id="pick" class="find" style="max-width:380px"><option value="all">All stops</option>${CH.map((c,i)=>`<option value="${i}" ${String(i)===String(n)?'selected':''}>${i+1}. ${c.topic}</option>`).join('')}</select><div id="deck"></div></section>`;
 $('#pick').onchange=e=>cards(e.target.value);deal()};
const deal=()=>{const x=deck[0],k=Object.keys(P.c).length;$('#deck').innerHTML=x?`<button type="button" class="fc" data-c="flip"><h2>${x.b[0]}</h2><span>${open?`<b class="gist">${x.b[1]}</b>`:'Tap to flip'}</span></button><div class="move">${open?'<button type="button" class="go" data-c="ok">I knew it</button><button type="button" class="go soft" data-c="no">Show me again</button>':''}<a href="#ch${x.id.split('-').map(v=>+v+1).join('-')}">Read this idea</a><span>${deck.length} left, ${k} known</span></div>`:`<div class="fc"><h2>Nothing left here</h2><span>You knew every card in this pile.</span></div><button type="button" class="go" data-c="re">Bring all cards back</button>`};

// interview practice
const iv=()=>P.iv??={};let di=0,ds=0;
const asks=i=>ASK[i].map(([q,pts,trap],k)=>{const id=i+'-'+k,o=openAsk.has(id),v=iv()[id];return `<div class="ask"><h3>${q}</h3>${o?`<ul>${pts.map(x=>`<li>${x}</li>`).join('')}</ul><p><b>Trap:</b> ${trap}</p><div class="move"><button type="button" class="go" data-rate="1" data-ask="${id}">I covered most of it</button><button type="button" class="go soft" data-rate="0" data-ask="${id}">Needs practice</button></div>`:`<div class="move"><button type="button" class="go" data-ask="${id}">Check my answer</button><span>${v===1?'Covered':v===0?'Needs practice':'Answer out loud first, about a minute'}</span></div>`}</div>`}).join('');
const openAsk=new Set();
const drawAsks=()=>$$('[data-asks]').forEach(e=>e.innerHTML=asks(+e.dataset.asks));
const drill=()=>{const d=DRILLS[di];$('#drill').innerHTML=`<div class="jump">${DRILLS.map((x,i)=>`<button type="button" data-drill="${i}" aria-pressed="${i===di}">${x.t}</button>`).join('')}</div><div class="lab"><h3>${d.t}</h3><p class="gist">${d.brief}</p><ol class="steps">${d.steps.map(([n,q,a],i)=>i>ds?'':`<li><b>${n}: ${q}</b>${i<ds?`<p>${a}</p>`:`<p><button type="button" class="go" data-more>Show one good answer</button></p>`}</li>`).join('')}</ol>${ds>=d.steps.length?`<div class="goal"><b>Follow-ups to try alone:</b> ${d.more.join(' ')}</div><p>Review: ${d.stops.map(n=>`<a href="#ch${n}">stop ${n}, ${CH[n-1].topic.toLowerCase()}</a>`).join('; ')}</p>`:''}</div>`};
const interview=()=>{app.innerHTML=`<section class="band pink chead"><h1>Interview practice</h1><p>Knowing an idea and explaining it are two skills. Answer out loud first, then compare. Sample answers are one good route, not the only one.</p></section>
 <section class="band softb"><h2 style="margin-bottom:16px">Design drills</h2><div id="drill"></div></section>
 <section class="band pink"><h2>Quick numbers</h2><div class="lab" data-lab="calc"></div></section>
 <section class="band"><h2>Explain it out loud</h2><p style="margin-top:8px">Two questions per stop.</p>${CH.map((c,i)=>`<h2 class="part">${i+1}. ${c.topic}</h2><div class="asks" data-asks="${i}"></div>`).join('')}</section>`;
 drill();drawAsks();mount($('[data-lab]'),'calc')};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.ask){if(d.rate!==undefined){iv()[d.ask]=+d.rate;openAsk.delete(d.ask);save()}else openAsk.add(d.ask);drawAsks();$(`[data-ask="${d.ask}"]`)?.focus({preventScroll:true})}
 else if(d.drill!==undefined){di=+d.drill;ds=0;drill();$(`[data-drill="${di}"]`).focus({preventScroll:true})}
 else if('more'in d){ds++;drill();$('[data-more]')?.focus({preventScroll:true})}});

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.j!==undefined){step(+d.j);$('.move .go:last-of-type')?.focus({preventScroll:true})}
 else if(d.to)to(d.to);
 else if(b.id==='mode'){P.all=!P.all;bites()}
 else if(d.q!==undefined){(P.q[ci]??={})[d.q]=+d.o;save();quiz()}
 else if('again'in d){P.q[ci]={};save();quiz()}
 else if(d.c){if(d.c==='flip')open=!open;else{open=false;if(d.c==='ok'){P.c[deck.shift().id]=1;save()}else if(d.c==='no')deck.push(deck.shift());else{P.c={};save();return cards($('#pick').value)}}deal();$('.fc')?.focus?.({preventScroll:true})}
 else if(b.id==='wipe'){if(b.dataset.sure){P={b:{},m:{},q:{},c:{},all:P.all,last:0};save();b.textContent='Reset my progress';delete b.dataset.sure;location.hash==='#home'||!location.hash?route():location.hash='#home'}else{b.dataset.sure=1;b.textContent='Tap again to erase everything'}}});
document.addEventListener('keydown',e=>{if(!$('#bites')||P.all||/INPUT|SELECT/.test(e.target.tagName)||e.target.closest?.('.lab')||e.metaKey||e.ctrlKey||e.altKey)return;if(e.key==='ArrowRight'&&bi<CH[ci].bites.length-1)step(bi+1);if(e.key==='ArrowLeft')step(bi-1)});
const route=()=>{const h=location.hash.slice(1),m=h.match(/^ch(\d+)(?:-(\d+))?$/);
 if(m&&CH[m[1]-1]){const i=m[1]-1,j=m[2]?Math.min(CH[i].bites.length,Math.max(1,+m[2]))-1:0;if(m[2]&&P.all)P.all=false;chapter(i,j)}else if(h==='cards')cards();else if(h==='interview')interview();else home();
 $$('nav a').forEach(a=>a.getAttribute('href')===(h==='cards'||h==='interview'?'#'+h:m?'':'#home')?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 scrollTo(0,0);if(m&&m[2])$('#ideas').scrollIntoView();prog()};
addEventListener('hashchange',()=>{route();app.focus({preventScroll:true})});route();
}
