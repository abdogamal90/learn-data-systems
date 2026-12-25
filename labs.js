// Each lab: title, tip, state, ctl(html controls), out(state)->html, act{}, win(state)->bool, goal, lesson
const seg=(k,label,opts)=>`<fieldset><legend>${label}</legend>${opts.map(([v,t])=>`<button type="button" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</fieldset>`;
const rng=(k,label,min,max)=>`<label class="rng"><span>${label}: <b data-show="${k}"></b></span><input type="range" id="r-${k}" data-r="${k}" min="${min}" max="${max}"></label>`;
const btn=(a,t,c='')=>`<button type="button" class="go ${c}" data-a="${a}">${t}</button>`;
const say=(t,c='')=>`<p class="say ${c}">${t}</p>`;
const node=(name,val,c='',a='')=>`<${a?`button type="button" data-a="${a}" data-id="${a}"`:'div'} class="node ${c}"><b>${name}</b><span>${val}</span></${a?'button':'div'}>`;
const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,0x5bd1e995);return (h^h>>>15)>>>0};
const hbars=(vals,names,max)=>`<div class="bars big">${vals.map((v,i)=>`<div><span>${names[i]}</span><i class="${v===Math.max(...vals)&&v>max*.4?'hot':''}" style="width:${v/max*100}%"></i><em>${v}</em></div>`).join('')}</div>`;

// step-by-step story with two actors
const lanes=(steps,n,who)=>`<ol class="lanes">${steps.map(([w,t],i)=>`<li class="w${w} ${i<n?'on':''} ${i===n-1?'now':''}"><b>${who[w]}</b><span>${i<n?t:'…'}</span></li>`).join('')}</ol>`;

const ISO={
 lost:{who:['Till A','Till B'],start:'Stock: 3 pizzas. Two tills each sell one. Correct result: 1.',
  steps:l=>[[0,'reads stock: 3'],[1,'reads stock: 3'],[0,'writes 3 − 1 = 2, commits'],[1,l==='rc'?'writes 3 − 1 = 2, commits':'tries to write: the database says “this changed”, aborts'],...(l==='rc'?[]:[[1,'retries: reads 2, writes 1']])],
  end:l=>l==='rc'?['Stock says 2. One sale vanished.',0]:['Stock says 1. Correct. (Some databases, such as MySQL, don’t detect this at snapshot level, so check yours.)',1]},
 skew:{who:['Report','Transfer'],start:'Mona has 50 in wallet A and 50 in wallet B. Total: 100.',
  steps:l=>[[0,'reads wallet A: 50'],[1,'moves 20 from A to B, commits'],[0,l==='rc'?'reads wallet B: 70':'reads wallet B from its photo: 50'],[0,l==='rc'?'total = 120':'total = 100']],
  end:l=>l==='rc'?['The report invented 20 out of thin air.',0]:['The report used one moment in time. Correct.',1]},
 write:{who:['Promo A','Promo B'],start:'Promo budget: 100. Already spent: 60. Rule: never go over.',
  steps:l=>[[0,'adds up spending: 60. Room for 30!'],[1,'adds up spending: 60. Room for 30!'],[0,'inserts a new promo of 30, commits'],[1,l==='ser'?'tries to commit: what it read is out of date, aborts':'inserts a new promo of 30, commits']],
  end:l=>l==='ser'?['Spent: 90. The rule survived.',1]:['Spent: 120. Both checks passed, and the rule still broke.',0]}
};
const FENCE=f=>[[0,'gets the lock, token 7'],[0,'freezes (long pause)'],[1,'lock expired, so B gets it, token 8'],[1,'writes the menu, token 8: accepted'],[0,'wakes up, still thinks that it has the lock'],[0,f?'writes with token 7: refused, 8 was already seen':'writes the menu: accepted']];
const TWOPC=c=>c?[[0,'“Orders DB, Payments DB: ready?”'],[1,'both say yes, and lock their rows'],[0,'crashes before giving the verdict'],[1,'can’t commit, can’t abort. Rows stay locked'],[0,'restarts, reads its own log, sends the verdict'],[1,'commit or abort as told, release the locks']]:[[0,'“Orders DB, Payments DB: ready?”'],[1,'both say yes, and lock their rows'],[0,'writes “commit” in its log'],[0,'“Commit!”'],[1,'both commit, release the locks']];

const EV=[1,2,3,4,5].flatMap(m=>[0,1,2,3].map(()=>({e:m,p:m===2||m===3?4:m})));
const DISH=['pizza','soup','sushi'],MAPS=[['pizza','soup','pizza'],['sushi','pizza','soup'],['soup','sushi','pizza']];
const chip=(d,x='')=>`<span class="chip c${DISH.indexOf(d)}">${d}${x}</span>`;
const orderKeys=viral=>Array.from({length:120},(_,i)=>viral&&i%10<7?'viral':'r'+(i%12));

const LABS={
tail:{title:'The unlucky 1%',goal:'Keep slow calls at 1%, and still make more than half of all pages slow.',
 lesson:'One page often calls many services, and it waits for the slowest. So rare slowness becomes common slowness.',
 s:{n:1,p:1},ctl:rng('n','Services called per page',1,100)+seg('p','Calls that are slow',[[1,'1%'],[5,'5%']]),
 out:s=>{const q=1-(1-s.p/100)**s.n,k=Math.round(q*100);return `<div class="dots" role="img" aria-label="${k} of 100 pages are slow">${Array.from({length:100},(_,i)=>`<i class="${(i*37)%100<k?'hot':''}"></i>`).join('')}</div>`+say(`<b>${(q*100).toFixed(1)}%</b> of pages are slow. Each dot is one customer.`)},
 win:s=>s.p===1&&1-.99**s.n>.5},

models:{title:'Same data, three shapes',goal:'Find a model that touches just one record for “load” and for “rename”, then a short path for “friends”.',
 lesson:'No model wins everything. Look at the question you ask most.',
 s:{m:'table',o:'load',seen:{}},ctl:seg('m','Model',[['table','Tables'],['doc','Documents'],['graph','Graph']])+seg('o','Job',[['load','Load order #81'],['ren','Rename restaurant'],['fr','What did Mona’s friends order?']]),
 out:s=>{const k=s.m+s.o,hit={tableload:['orders #81','items','restaurants'],tableren:['restaurants'],tablefr:['friends','orders #81','orders #82','items'],docload:['order #81'],docren:['order #81','order #82','order #83'],docfr:['user Mona','order #81','order #82'],graphload:['#81','Koshary Corner','Falafel'],graphren:['Koshary Corner'],graphfr:['Mona','Omar','#81','Falafel']}[k];
  const all={table:['friends','orders #81','orders #82','items','restaurants'],doc:['user Mona','order #81','order #82','order #83'],graph:['Mona','Omar','#81','Koshary Corner','Falafel']}[s.m];
  const msg={tableload:'Join three tables. Fine, but there’s some work.',tableren:'One row. The name lives in one place.',tablefr:'Several joins. “Friends of friends of friends” gets ugly quickly.',docload:'One document, everything inside. Lovely.',docren:'The name was copied into each order. Miss one and your data disagrees with itself.',docfr:'Several trips, and your own code does the joining.',graphload:'Follow the links from the order.',graphren:'One node.',graphfr:'Just keep walking along the links. More hops, same query style.'}[k];
  return `<div class="nodes ${s.m==='graph'?'chain':''}">${all.map(a=>node(a,hit.includes(a)?'touched':'—',hit.includes(a)?'hit':'')).join('')}</div>`+say(`<b>${hit.length} touched.</b> ${msg}`)},
 after:s=>{s.seen[s.m+s.o]=1},win:s=>s.seen.docload&&(s.seen.tableren||s.seen.graphren)&&s.seen.graphfr},

lsm:{title:'Build an LSM-tree by hand',goal:'Fill three files on disk, then merge them into one.',
 lesson:'Writes never touch old files. Merging keeps only the newest value for each key, so reads check fewer places.',
 s:{mem:{},seg:[],n:0,look:null,best:0,done:0},ctl:btn('write','Write a price')+btn('merge','Merge files')+btn('find','Look up “soup”'),
 act:{write(s){const D=['soup','pizza','cake','tea','sushi','bread','salad'];s.n++;s.mem[D[(s.n*3)%7]]=5+(s.n*7)%20;s.look=null;if(Object.keys(s.mem).length===4){s.seg.unshift(s.mem);s.mem={}}s.best=Math.max(s.best,s.seg.length)},
  merge(s){if(s.seg.length<2)return;if(s.seg.length>=3)s.done=1;s.seg=[Object.assign({},...[...s.seg].reverse())];s.look=null},
  find(s){const p=[s.mem,...s.seg];const i=p.findIndex(x=>'soup'in x);s.look={i,n:i<0?p.length:i+1,v:i<0?null:p[i].soup}}},
 out:s=>{const box=(o,t,i)=>`<div class="sst ${s.look&&i<s.look.n?(i===s.look.i?'hit':'seen'):''}"><b>${t}</b>${Object.keys(o).sort().map(k=>`<span>${k} <em>${o[k]}</em></span>`).join('')||'<span>empty</span>'}</div>`;
  return `<div class="ssts">${box(s.mem,'Memory',0)}${s.seg.map((x,i)=>box(x,i?'Older file':'Newest file',i+1)).join('')}</div>`+say(s.look?(s.look.i<0?`Not found after checking all ${s.look.n} places. A Bloom filter would have saved most of that.`:`Found soup = ${s.look.v} after checking <b>${s.look.n}</b> place${s.look.n>1?'s':''}.`):`${s.n} writes so far. When memory holds 4 keys, it becomes a sorted file.`)},
 win:s=>s.done},

cols:{title:'Rows or columns?',goal:'Answer both questions while reading as few cells as possible each time.',
 lesson:'Apps fetch whole rows. Reports read a few columns. That is why the two often live in different databases.',
 s:{l:'row',q:'avg',seen:{}},ctl:seg('l','Stored by',[['row','Row'],['col','Column']])+seg('q','Question',[['avg','Average price'],['one','Show order 83']]),
 out:s=>{const R=[[81,'pizza','Cairo',9],[82,'soup','Giza',5],[83,'sushi','Cairo',14],[84,'cake','Luxor',4],[85,'tea','Giza',2]];const need=(r,c)=>s.q==='avg'?c===3:r===2;const read=(r,c)=>s.l==='row'?(s.q==='avg'||r===2):(s.q==='one'||c===3);let n=0;
  const t=R.map((x,r)=>`<tr>${x.map((v,c)=>{if(read(r,c))n++;return `<td class="${need(r,c)?'hit':read(r,c)?'seen':''}">${v}</td>`}).join('')}</tr>`).join('');
  return `<table class="cells"><tr><th>id</th><th>dish</th><th>city</th><th>price</th></tr>${t}</table>`+say(`Read about <b>${n} cells</b>, needed ${s.q==='avg'?5:4}. Now imagine 100 columns and a billion rows.${s.l==='col'&&s.q==='one'?' One row means visiting every column file.':''}`)},
 after:s=>{s.seen[s.l+s.q]=1},win:s=>s.seen.colavg&&s.seen.rowone},

evolve:{title:'Deploy day',goal:'Find two changes that are safe in both directions.',
 lesson:'New fields: optional. Field numbers: never reuse. Then old and new servers can live together.',
 s:{c:'req',d:'no',seen:{}},ctl:seg('c','Your change',[['opt','Add optional tip'],['req','Add required tip'],['ren','Rename dish to item'],['reuse','Reuse number 2 for tip']])+seg('d','Who talks',[['no','New writes, old reads'],['on','Old writes, new reads']]),
 out:s=>{const nw={opt:'1:pizza 2:9 3:2',req:'1:pizza 2:9 3:2',ren:'1:pizza 2:9',reuse:'1:pizza 2:2'}[s.c],od='1:pizza 2:9';
  const r={optno:[1,'Number 3 is unknown, so old code skips it.'],opton:[1,'No tip in the data, so new code uses the default.'],reqno:[1,'Number 3 is unknown, skipped.'],reqon:[0,'Tip is required but missing. Every old message is refused.'],renno:[1,'Only the number is sent, so names don’t matter.'],renon:[1,'Same number, same meaning.'],reuseno:[0,'Old code thinks that the tip is the price. Pizza for 2!'],reuseon:[0,'New code thinks that the price is the tip. A tip of 9!']}[s.c+s.d];
  return F(s.d==='no'?'New server':'Old server',s.d==='no'?nw:od,s.d==='no'?'Old server':'New server')+say((r[0]?'<b>Works.</b> ':'<b>Breaks.</b> ')+r[1],r[0]?'ok':'bad')},
 after:s=>{s.seen[s.c+s.d]=1},win:s=>['no','on'].every(d=>s.seen['opt'+d]&&s.seen['ren'+d])},

replica:{title:'Kill the leader',goal:'Lose a confirmed order. Then switch to “wait for one” and show that it can’t happen.',
 lesson:'Async is a bet that the leader won’t die in the next second. Usually you win.',
 s:{mode:'async',v:[0,0,0],lead:0,lost:null,read:null,a:0,b:0},ctl:seg('mode','Copying',[['async','Don’t wait'],['semi','Wait for one']])+btn('write','Place an order')+btn('sync','Followers catch up')+btn('kill','Crash the leader','bad'),
 act:{write(s){s.v[s.lead]++;s.lost=s.read=null;if(s.mode==='semi')s.v[(s.lead+1)%3]=s.v[s.lead]},sync(s){s.v=s.v.map(()=>s.v[s.lead]);s.lost=s.read=null},
  kill(s){const old=s.v[s.lead];if(!old)return;let b=(s.lead+1)%3,c=(s.lead+2)%3;const n=s.v[b]>=s.v[c]?b:c;s.lost=old-s.v[n];if(s.lost)s.a=1;else if(s.mode==='semi'&&s.v.some(x=>x<old))s.b=1;s.lead=n;s.v=s.v.map(x=>Math.min(x,s.v[n]));s.read=null},
  r0(s){s.read=0},r1(s){s.read=1},r2(s){s.read=2}},
 out:s=>`<div class="nodes">${s.v.map((x,i)=>node(i===s.lead?'Leader':'Follower',x+' orders',(i===s.lead?'lead ':'')+(x<s.v[s.lead]?'seen':''),'r'+i)).join('')}</div>`+say(s.lost!==null?(s.lost?`<b>${s.lost} confirmed order${s.lost>1?'s':''} gone.</b> The new leader never heard of ${s.lost>1?'them':'it'}.`:'New leader, nothing lost.'):s.read!==null?(s.v[s.read]<s.v[s.lead]?`You see ${s.v[s.read]} orders. That’s old data: ${s.v[s.lead]-s.v[s.read]} behind.`:`You see ${s.v[s.read]} orders. Up to date.`):'Place a few orders. Tap a machine to read from it.',s.lost?'bad':''),
 win:s=>s.a&&s.b},

quorum:{title:'Tune the quorum',goal:'With 5 copies, always overlap, and keep both reads and writes alive with 2 dead machines.',
 lesson:'w + r > n makes the groups share a machine. Raising one lets you lower the other.',
 s:{n:3,w:1,r:1},ctl:seg('n','Copies (n)',[[3,'3'],[5,'5']])+rng('w','Writes wait for (w)',1,5)+rng('r','Reads ask (r)',1,5),
 out:s=>{s.w=Math.min(s.w,s.n);s.r=Math.min(s.r,s.n);const o=s.w+s.r-s.n;return `<div class="nodes">${Array.from({length:s.n},(_,i)=>{const w=i<s.w,r=i>=s.n-s.r;return node('Copy '+(i+1),w&&r?'write + read':w?'write':r?'read':'—',w&&r?'hit':w?'lead':r?'seen':'')}).join('')}</div>`+say((o>0?`<b>Overlap: ${o}.</b> Even in the worst case, a read meets the newest write.`:'<b>No overlap.</b> In this worst case, the read misses the new value.')+` Writes survive ${s.n-s.w} dead, reads survive ${s.n-s.r} dead.`,o>0?'ok':'bad')},
 win:s=>s.n===5&&s.w===3&&s.r===3},

hot:{title:'Put out the hot spot',goal:'Turn the viral restaurant on, and keep the busiest machine at 50 orders or fewer.',
 lesson:'Even load always costs something. Usually it’s the ease of reading related things together.',
 s:{k:'time',v:'off'},ctl:seg('k','Slice by',[['time','Order time'],['rest','Hash of restaurant'],['id','Hash of order ID'],['salt','Restaurant + random digit']])+seg('v','One restaurant goes viral',[['off','No'],['on','Yes']]),
 out:s=>{const c=LABS.hot.count(s);const m={time:'All of today’s orders go to today’s slice. But “orders from 6 to 7 pm” is one quick read.',rest:'One restaurant lives on one machine, so its order list is easy to read. Until it goes viral.',id:'Nicely spread. But “all orders for one restaurant” must ask every machine.',salt:'The viral key is now ten smaller keys. Reads must collect all ten.'}[s.k];return hbars(c,['Machine 1','Machine 2','Machine 3','Machine 4'],120)+say(m)},
 count:s=>{const c=[0,0,0,0];orderKeys(s.v==='on').forEach((r,i)=>{c[s.k==='time'?3:hash(s.k==='rest'?r:s.k==='id'?'order'+i:r+'-'+Math.floor(i*7/10)%10)%4]++});return c},
 win:s=>s.v==='on'&&Math.max(...LABS.hot.count(s))<=50},

rebal:{title:'Add a fifth machine',goal:'Add the machine with both methods, and compare.',
 lesson:'Moving data costs network and disk while customers are waiting. Move as little as you can.',
 s:{m:'mod',add:0,seen:{}},ctl:seg('m','Method',[['mod','hash mod N'],['fix','20 fixed slices']])+btn('tog','Add / remove machine 5'),
 act:{tog(s){s.add=1-s.add}},
 out:s=>{let mv=0;const cells=Array.from({length:100},(_,k)=>{const a=k%4,b=s.m==='mod'?k%5:(k%20<4?4:k%4),x=s.add&&a!==b;if(x)mv++;return `<i class="${x?'hot':''}">${(s.add?b:a)+1}</i>`}).join('');return `<div class="dots num" role="img" aria-label="${mv} of 100 keys moved">${cells}</div>`+say(s.add?`<b>${mv} of 100 keys had to move.</b> Highlighted keys changed machine.`:'100 keys on 4 machines. The number is the machine.')},
 after:s=>{if(s.add)s.seen[s.m]=1},win:s=>s.seen.mod&&s.seen.fix},

iso:{title:'Race condition replay',goal:'Find the bug that survives snapshot isolation. Play it to the end.',
 lesson:'Weak levels are quick but leave some bugs to you. Know which ones your default lets through.',
 s:{b:'lost',l:'rc',i:0},ctl:seg('b','Story',[['lost','Lost update'],['skew','Read skew'],['write','Write skew']])+seg('l','Isolation level',[['rc','Read committed'],['snap','Snapshot'],['ser','Serializable']])+btn('next','Next step')+btn('reset','Restart','soft'),
 reset:['b','l'],act:{next(s){s.i=Math.min(s.i+1,ISO[s.b].steps(s.l).length)},reset(s){s.i=0}},
 out:s=>{const x=ISO[s.b],st=x.steps(s.l),e=x.end(s.l);return say(x.start)+lanes(st,s.i,x.who)+(s.i>=st.length?say(e[0],e[1]?'ok':'bad'):'')},
 win:s=>s.b==='write'&&s.l==='snap'&&s.i>=ISO.write.steps('snap').length},

silence:{title:'The sound of silence',goal:'Send the payment, guess, then reveal what happened. See all four cases.',
 lesson:'A timeout is not a “no”. It is an “I don’t know”.',
 s:{i:-1,open:0,seen:{}},ctl:btn('send','Send payment')+btn('show','Reveal','soft'),
 act:{send(s){s.i=(s.i+1)%4;s.open=0},show(s){if(s.i>=0){s.open=1;s.seen[s.i]=1}}},
 out:s=>{const w=[['The request got lost.','Not charged',0,0],['The server crashed before it did the work.','Not charged',1,0],['The server is just slow. It will charge soon.','Will be charged',1,0],['The work was done, but the reply got lost.','Charged!',1,1]][s.i];if(!w)return say('Press “Send payment”.');
  return `<div class="nodes chain">${node('You','timeout','lead')}${node('Request',s.open?(w[2]?'arrived':'lost'):'?',s.open&&!w[2]?'dead':'')}${node('Payment server',s.open?w[1]:'?',s.open&&s.i===1?'dead':'')}${node('Reply',s.open?(w[3]?'lost':'never sent yet'):'?',s.open&&w[3]?'dead':'')}</div>`+say(s.open?`<b>${w[0]}</b> Would a blind retry have been safe?${s.i>1?' No: it could charge twice.':' This time, yes.'}`:'Your screen says <b>“Request timed out”</b>. Was the customer charged?')},
 win:s=>[0,1,2,3].every(i=>s.seen[i])},

fence:{title:'The sleepy lock holder',goal:'Watch the menu get corrupted. Then turn on tokens and watch it survive.',
 lesson:'The storage does the check, because the sleeping process can’t know that it’s late.',
 s:{f:'off',i:0,seen:{}},ctl:seg('f','Fencing tokens',[['off','Off'],['on','On']])+btn('next','Next step')+btn('reset','Restart','soft'),reset:['f'],
 act:{next(s){s.i=Math.min(s.i+1,6);if(s.i===6)s.seen[s.f]=1},reset(s){s.i=0}},
 out:s=>lanes(FENCE(s.f==='on'),s.i,['Worker A','Worker B'])+(s.i===6?say(s.f==='on'?'B’s menu is safe.':'A overwrote B’s menu with old data.',s.f==='on'?'ok':'bad'):''),
 win:s=>s.seen.on&&s.seen.off},

vote:{title:'Majority rules',goal:'Commit a value with exactly 2 machines dead. Then kill one more and see what happens.',
 lesson:'It stops on purpose. Stopping is better than two halves deciding different things.',
 s:{up:[1,1,1,1,1],lead:0,term:1,log:0,msg:'',a:0,b:0},ctl:btn('prop','Propose “soup is sold out”')+btn('elect','Hold an election','soft'),
 act:{...Object.fromEntries([0,1,2,3,4].map(i=>['t'+i,s=>{s.up[i]=1-s.up[i];s.msg='';if(!s.up[s.lead])s.lead=-1}])),
  elect(s){const n=s.up.reduce((a,b)=>a+b);if(n<3){s.msg=['Only '+n+' alive. No majority, no leader.','bad'];if(n===2)s.b=s.a;return}s.lead=s.up.findIndex(x=>x);s.term++;s.msg=['Machine '+(s.lead+1)+' leads term '+s.term+', with a majority behind it.','ok']},
  prop(s){const n=s.up.reduce((a,b)=>a+b);if(n<3){s.msg=['<b>Refused.</b> '+n+' of 5 can’t decide.','bad'];if(n===2&&s.a)s.b=1;return}if(s.lead<0){s.msg=['No leader. Hold an election first.','bad'];return}s.log++;s.msg=['<b>Committed</b> with '+n+' of 5 votes. Decisions so far: '+s.log+'.','ok'];if(n===3)s.a=1}},
 out:s=>`<div class="nodes">${s.up.map((u,i)=>node('Machine '+(i+1),!u?'dead':i===s.lead?'leader, term '+s.term:'alive',!u?'dead':i===s.lead?'lead':'','t'+i)).join('')}</div>`+(s.msg?say(...s.msg):say('Tap a machine to kill or revive it.')),
 win:s=>s.a&&s.b},

twopc:{title:'Two-phase commit, frozen',goal:'Play it once normally, and once with a crash.',
 lesson:'After voting yes, nobody may decide alone. That promise is what makes it safe, and what makes it get stuck.',
 s:{c:'no',i:0,seen:{}},ctl:seg('c','Coordinator crashes',[['no','No'],['yes','Yes']])+btn('next','Next step')+btn('reset','Restart','soft'),reset:['c'],
 act:{next(s){const n=TWOPC(s.c==='yes').length;s.i=Math.min(s.i+1,n);if(s.i===n)s.seen[s.c]=1},reset(s){s.i=0}},
 out:s=>{const st=TWOPC(s.c==='yes');return lanes(st,s.i,['Coordinator','Databases'])+(s.i===st.length?say(s.c==='yes'?'It ended well, but everything waited for one machine to come back.':'Both databases agree.',s.c==='yes'?'bad':'ok'):'')},
 win:s=>s.seen.no&&s.seen.yes},

mr:{title:'Count dishes with MapReduce',goal:'Crash worker 2 during the map step, and still get the right totals.',
 lesson:'The input never changed, so the framework simply repeats the lost task. Your code didn’t need to know.',
 s:{i:0,crash:0,w:0},ctl:btn('next','Next step')+btn('crash','Crash worker 2','bad')+btn('reset','Restart','soft'),
 act:{next(s){if(s.crash===1){s.crash=2;return}s.i=Math.min(s.i+1,3);if(s.i===3&&s.crash===2)s.w=1},crash(s){if(s.i===1&&!s.crash)s.crash=1},reset(s){s.i=0;s.crash=0}},
 out:s=>{const box=(t,h,c='')=>`<div class="sst ${c}"><b>${t}</b><div class="chips">${h}</div></div>`;const t=['Input: three files of orders.','Map: each worker turns an order into (dish, 1). You can crash worker 2 now.','Shuffle: equal dishes travel to the same place.','Reduce: add them up. Done.'][s.i];
  const body=s.i<2?MAPS.map((m,j)=>s.crash===1&&j===1?box('Worker 2','crashed','dead'):box(s.i?'Worker '+(j+1):'File '+(j+1),m.map(d=>chip(d,s.i?', 1':'')).join(''))).join(''):DISH.map(d=>{const n=MAPS.flat().filter(x=>x===d).length;return box('Reducer: '+d,s.i===2?chip(d,', 1').repeat(n):chip(d,' = '+n))}).join('');
  return `<div class="ssts">${body}</div>`+say(s.crash===1?'<b>Worker 2 died.</b> Press Next: another worker reads the same file again.':t,s.crash===1?'bad':'')},
 win:s=>s.w},

log:{title:'Two readers, one log',goal:'Get Analytics to the end, rewind it, and replay to the end. Kitchen must not move.',
 lesson:'A reader is just a bookmark. Moving yours never disturbs anyone else.',
 s:{log:['soup','cake','tea'],k:1,a:0,rw:0,kk:1,done:0},ctl:btn('add','New order')+btn('ra','Analytics reads next')+btn('rk','Kitchen reads next')+btn('rew','Rewind Analytics','soft'),
 act:{add(s){if(s.log.length<10)s.log.push(['pizza','soup','sushi','cake'][s.log.length%4])},ra(s){s.a=Math.min(s.a+1,s.log.length);if(s.rw&&s.a===s.log.length&&s.k===s.kk)s.done=1},rk(s){s.k=Math.min(s.k+1,s.log.length)},rew(s){if(s.a===s.log.length){s.rw=1;s.kk=s.k}s.a=0}},
 out:s=>`<div class="logrow">${[...s.log,'next'].map((x,i)=>`<div class="${i===s.log.length?'end':''}"><small>${i}</small><b>${x}</b><span>${s.k===i?'<u>Kitchen</u>':''}${s.a===i?'<u class="an">Analytics</u>':''}</span></div>`).join('')}</div>`+say(`Kitchen is ${s.log.length-s.k} behind, Analytics is ${s.log.length-s.a} behind. Nothing is ever removed by reading.${s.log.length===10?' (Demo log is full.)':''}`),
 win:s=>s.done},

window:{title:'The fake spike',goal:'Look at the same orders both ways.',
 lesson:'Use the time inside the event. Your processor’s clock only tells you about your processor.',
 s:{t:'p',seen:{}},ctl:seg('t','Group by',[['p','When we processed it'],['e','When it happened']]),
 out:s=>hbars([1,2,3,4,5].map(m=>EV.filter(x=>x[s.t]===m).length),['18:01','18:02','18:03','18:04','18:05'],14)+say(s.t==='p'?'The processor was restarting at 18:02 and 18:03. It looks like orders stopped, and then tripled.':'Really, there were a steady 4 orders each minute.'),
 after:s=>{s.seen[s.t]=1},win:s=>s.seen.p&&s.seen.e},

derive:{title:'Break it, rebuild it',goal:'Take a few orders, destroy the search index, then rebuild it from the log.',
 lesson:'If it’s derived, losing it is a boring afternoon and not a disaster.',
 s:{log:[],s:[],r:0,d:0,brk:0},ctl:btn('add','Take an order')+btn('brk','Destroy search index','bad')+btn('fix','Rebuild from log'),
 act:{add(s){if(s.log.length<8){const d=DISH[s.log.length*2%3];s.log.push(d);if(!s.brk)s.s.push(d)}},brk(s){if(s.log.length){s.s=[];s.brk=1}},fix(s){if(s.brk){s.s=[...s.log];s.brk=0;s.d=1}}},
 out:s=>{const c=a=>DISH.map(d=>[d,a.filter(x=>x===d).length]).filter(x=>x[1]).map(x=>chip(x[0],' × '+x[1])).join('')||'empty';return `<div class="sst wide hit"><b>Order log (the truth)</b><div class="chips">${s.log.map(x=>chip(x)).join('')||'empty'}</div></div><div class="ssts"><div class="sst ${s.brk?'dead':''}"><b>Search index</b><div class="chips">${s.brk?'destroyed':c(s.s)}</div></div><div class="sst"><b>Daily report</b><div class="chips">${c(s.log)}</div></div></div>`+say(s.brk?'Search is down. Reports and new orders carry on as usual.':s.d?'Search is back, with every order in it.':'Each order goes in the log first. The views follow.',s.brk?'bad':'')},
 win:s=>s.d},

idem:{title:'Tap, tap, tap',goal:'Switch on request IDs, tap Pay at least 3 times, and charge only once.',
 lesson:'The app makes the ID once per purchase, not once per tap. The database refuses repeats.',
 s:{id:'off',t:0,c:0},ctl:seg('id','Request ID',[['off','Off'],['on','On']])+btn('pay','Pay 12')+btn('reset','New purchase','soft'),reset:['id'],
 act:{pay(s){if(s.t<6){s.t++;if(s.id==='off'||s.t===1)s.c++}},reset(s){s.t=s.c=0}},
 out:s=>`<ol class="lanes">${Array.from({length:s.t},(_,i)=>`<li class="w${i%2} on"><b>Tap ${i+1}</b><span>${s.id==='on'?'id 7f3 → '+(i?'already seen, skipped':'new, charged 12'):'charged 12'}, reply lost</span></li>`).join('')}</ol>`+say(s.t?`Charged in total: <b>${s.c*12}</b>.`:'The wifi is bad. You never see a reply, so you keep tapping.',s.t?(s.c>1?'bad':'ok'):''),
 win:s=>s.id==='on'&&s.t>=3&&s.c===1}
};
Object.values(LABS).forEach(l=>{if(l.reset)l.resetIdx=(s)=>{'i'in s?s.i=0:(s.t=s.c=0)}});
