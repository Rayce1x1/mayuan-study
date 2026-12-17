'use strict'
const $=id=>document.getElementById(id),root=$('root'),pop=$('pop')
const paths={
 book:'M12 6Q7 2 2 4V20Q7 18 12 21Q17 18 22 20V4Q17 2 12 6V21',
 error:'M5 3H19Q21 3 21 5V21H5Q3 21 3 19V5Q3 3 5 3M3 17H21M9 7L15 13M9 13L15 7',
 star:'M12 2L15 8.5L22 9.5L17 14.5L18.2 22L12 18.5L5.8 22L7 14.5L2 9.5L9 8.5Z',
 user:'M16 7A4 4 0 1 1 8 7A4 4 0 1 1 16 7M4 21C4 12 20 12 20 21',
 share:'M15 5a3 3 0 1 0 6 0a3 3 0 1 0-6 0M15 19a3 3 0 1 0 6 0a3 3 0 1 0-6 0M3 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0M9 11L15 7M9 13L15 17',
 right:'M9 5L16 12L9 19',back:'M15 5L8 12L15 19',arrow:'M3 12H21M14 5L21 12L14 19',
 list:'M4 3H20V21H4ZM8 8H9M13 8H16M8 12H9M13 12H16M8 16H9M13 16H16',
 rand:'M3 6H6C11 6 13 18 18 18H22M18 14L22 18L18 22M3 18H6Q8 18 10 15M14 9Q16 6 18 6H22M18 2L22 6L18 10',
 hat:'M1 9L12 3L23 9L12 15ZM5 12V17Q12 23 19 17V12M22 10V17',
 exam:'M8 5H4V22H20V5H16M8 2H16V7H8ZM8 14L11 17L16 11',
 target:'M20 10A8.5 8.5 0 1 1 14 4M16 12A4 4 0 1 1 12 8M12 12L21 3M17 7V3L20 1V4H23L21 7Z',
 card:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
 check:'M4 12L10 18L21 6',close:'M6 6L18 18M18 6L6 18',clock:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M12 7V12L15 14'
}
const icon=(n,fill=false)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+paths[n]+'"/></svg>'
const btn=(text,click,cl='',extra='')=>`<button class="${cl}" onclick="${click}" ${extra}>${text}</button>`
const logo='<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="12" fill="#2168ec"/><path fill="#fff" d="M6 10Q14 9 19 13V32Q13 28 6 29ZM21 13Q27 9 34 10V29Q26 28 21 32Z"/><path stroke="#2168ec" stroke-width="2.3" fill="none" d="M23 20L26 23L32 15"/></svg>'
const titles=['马克思主义导论','世界的物质性及发展规律','实践与认识及其发展规律','人类社会及其发展规律','资本主义的本质及规律','资本主义的发展及其趋势','社会主义的发展及其规律','共产主义崇高理想及其最终实现']
const chapter=c=>c?'第'+'〇一二三四五六七'[c]+'章':'导论',types=['单选','多选','判断'],ids=Object.keys(bank),orig=ids.filter(i=>i[0]!='V'),variant=ids.filter(i=>i[0]=='V')
const key='mayuan.v1',fresh=()=>({version:1,bankVersion:'2026.1',tab:0,view:'home',auto:true,shuffle:false,fav:{},log:{},sessions:{},slot:'p',scores:[]})
let d=fresh(),timer,tMsg,failed=false,historyFilter=0
const session=()=>d.sessions[d.slot],has=(obj,i)=>Object.hasOwn(obj,i)
function toast(s){$('toast').textContent=s;clearTimeout(tMsg);tMsg=setTimeout(()=>$('toast').textContent='',3000)}
function save(){if(failed)return;try{localStorage.setItem(key,JSON.stringify(d))}catch{failed=true;toast('保存失败，请到“我的”导出备份')}}
function cancelNext(){clearTimeout(timer)}
document.addEventListener('visibilitychange',cancelNext)
window.addEventListener('pagehide',cancelNext)
function modal(title,body){cancelNext();pop.innerHTML='<div class="row"><h3>'+title+'</h3>'+btn(icon('close'),'pop.close()','','aria-label="关闭"')+'</div>'+body;if(!pop.open)pop.showModal()}
function home(tab=0){d.tab=tab;d.view='home';render()}
function resume(slot){d.slot=slot;d.view=session().finished?'summary':'quiz';render()}
const pct=(x,n)=>n?Math.round(100*x/n)+'%':'—'
const count=pool=>pool.filter(i=>d.log[i]?.n).length
const track=p=>'<div class="track"><div style="width:'+p+'"></div></div>'
function header(){return '<header><div class="wrap row">'+btn(logo+'马原刷题','home()','logo')+'<nav>'+['练习','错题','收藏','我的'].map((n,j)=>btn(icon(['book','error','star','user'][j])+n,'home('+j+')',d.tab==j?'on':'')).join('')+'</nav>'+btn(icon('share')+'分享','share()','outline')+'</div></header>'}
async function share(){let url=location.origin+location.pathname;try{await navigator.clipboard.writeText(url);toast('已复制网站入口，访问权限不变')}catch{prompt('复制网站入口',url)}}
const pending=()=>ids.filter(i=>d.log[i]?.review&&d.log[i].streak<2).sort((a,b)=>d.log[b].wrong-d.log[a].wrong||d.log[b].time-d.log[a].time)
function dashboard(){
 const done=count(orig),p=d.sessions.p,v=count(variant),pc=pct(done,orig.length),w=pending().length
 const tiles=[
 ['list','专项练习','按题型筛选','filterBox()','#246bf1','#e9f1ff'],
 ['rand','随机练习','打乱题目顺序',"start('p',mix(orig),'随机练习')",'#009d8d','#e0f8f3'],
 ['hat','老师重点','变式题 · '+v+' / '+variant.length,"filterBox(true)",'#8050dd','#f1ebff'],
 ['exam','模拟考试','90 题 · 100 分','examBox()','#eb8816','#fff2de'],
 ['book','背题模式','直接看解析','filterBox(false,-1,true)','#128dc5','#e3f5ff'],
 ['target','薄弱强化',w?'待复习 '+w+' 题':'智能推荐错题','weak()','#ed5860','#ffebee']]
 return `<section class="hero"><div><b>学习进度</b><div class="row metric"><span><strong>${done}</strong> &nbsp;/&nbsp; ${orig.length} 题</span><span class="blue">${pc}</span></div>${track(pc)}${btn((p&&!p.finished?'继续练习 · '+chapter(bank[p.pool[p.at]].c)+' · 第 '+(p.at+1)+' 题':'开始顺序练习')+icon('arrow'),p&&!p.finished?"resume('p')":"start('p',orig,'顺序练习')",'primary')}</div></section>
 ${d.sessions.e&&!d.sessions.e.finished?btn('继续模拟考试 · 已答 '+Object.keys(d.sessions.e.answers).length+' / 90 题'+icon('right'),"resume('e')",'outline wide'):''}
 <h2>练习模式</h2><div class="grid">${tiles.map(([ic,n,sub,act,col,bg])=>btn(`<span class="ico" style="--cl:${col};--bg:${bg}">${icon(ic)}</span><span>${n}<small>${sub}</small></span>${icon('right')}`,act,'tile')).join('')}</div>
 <div class="row"><h2>章节练习</h2>${btn('全部章节 '+icon('right'),'filterBox()','sub flex')}</div><div class="chap">${titles.map((n,j)=>{let a=orig.filter(i=>bank[i].c==j);return btn('<span class="num">0'+j+'</span><span><b>'+n+'</b><small>'+chapter(j)+'　'+count(a)+' / '+a.length+' 题</small></span>'+icon('right'),'filterBox(false,'+j+')','flex')}).join('')}</div>
 <p class="muted">原题与重点变式分别统计 · 题库供复习参考</p>${downloads()}${p?btn('重新选择顺序练习',"start('p',orig,'顺序练习')",'outline'):''}`
}
let filterState
function filterBox(v=false,c=-1,read=false){
 filterState={v,read,slot:read?'r':v?'v':'p'}
 let r=d.sessions[filterState.slot]
 modal(read?'背题模式':v?'老师重点 · 变式练习':'专项练习',
 (v?'<p class="muted">依据课堂重点及提纲编写，非原题。已做 '+count(variant)+' / '+variant.length+' 题</p>':'')+
 (r&&!r.finished?btn('继续'+r.name+' · '+(r.at+1)+'/'+r.pool.length,`resume('${filterState.slot}')`,'outline wide'):'')+
 '<select id="ch" aria-label="章节" onchange="filterList()"><option value="-1">全部章节</option>'+titles.map((n,j)=>`<option value="${j}" ${c==j?'selected':''}>${chapter(j)} · ${n}</option>`).join('')+'</select><select aria-label="题型" id="ty" onchange="filterList()"><option value="-1">全部题型</option>'+types.map((n,j)=>`<option value="${j}">${n}题</option>`).join('')+'</select><label><input id="un" type="checkbox" onchange="filterList()"> 只看未做题</label><label><input id="rnd" type="checkbox"> 随机顺序</label>'+btn('','goFiltered()','primary wide','id="go"'))
 filterList()
}
function filterList(){let a=(filterState.v?variant:orig).filter(i=>($('ch').value<0||bank[i].c==$('ch').value)&&($('ty').value<0||bank[i].t==$('ty').value)&&(!$('un').checked||!d.log[i]?.n));$('go').disabled=!a.length;$('go').textContent='开始'+(filterState.read?'背题':'练习')+' · '+a.length+' 题';return a}
function goFiltered(){let f=filterState,a=filterList();start(f.slot,$('rnd').checked?mix(a):a,f.read?'背题':f.v?'重点变式':'专项练习')}
function mix(a){a=a.slice();for(let j=a.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a}
function weakSummary(){
 const pool=pending(),tags=[...new Set(pool.map(i=>bank[i].k))]
 return '<h3>薄弱知识点</h3>'+(tags.length?tags.slice(0,5).map(k=>'<p class="row">'+k+'<span class="muted">'+pool.filter(i=>bank[i].k==k).length+' 题待复习</span></p>').join('')+btn('开始强化 · 最多 10 题','weak()','primary wide'):'<p class="muted">'+(count(ids)?'暂无待复习题目':'练习后生成薄弱点')+'</p>')
}
function weak(){let a=pending();if(!a.length)return toast(count(ids)?'暂无待强化的错题':'练习后生成薄弱点')
 const tags=new Set(a.map(i=>bank[i].k))
 start('w',a.concat(mix(ids.filter(i=>!d.log[i]&&tags.has(bank[i].k)))).slice(0,10),'薄弱强化')}
const slots=['p','r','v','w','e']
function start(slot,pool,name,limit=0){
 if(!pool.length)return toast('没有符合条件的题目')
 const prev=d.sessions[slot]
 if(prev&&!prev.finished&&slot=='e')return resume('e')
 if(prev&&!prev.finished&&slot!='e'&&!confirm('将替换该模式未完成的轮次，已提交的学习记录保留。开始新一轮？'))return
 let order={}
 for(const i of pool){let q=bank[i],a=Object.keys(q.o)
 order[i]=(d.shuffle&&q.t!=2&&!/以上|上述|下列各项均|[ABCD]项|前[两三]项|前者|后者|①/.test(Object.values(q.o).join(''))?mix(a):a).join('')}
 d.sessions[slot]={name,pool,order,at:0,answers:{},draft:{},flags:{},start:Date.now(),limit,finished:false}
 resume(slot)
}
function examBox(){
 let r=d.sessions.e
 modal('全真模拟考试',(r?btn(r.finished?'查看上次成绩':'继续上次考试',"resume('e')",'outline wide'):'')+`<p>90 题 · 100 分</p><p>单选 60 × 1 分<br>多选 10 × 2 分（少选、错选不得分）<br>判断 20 × 1 分（A 正确，B 错误）</p><small>覆盖导论及七章。单选和判断分值为模拟假设，章节比例与考试时长未确认。</small><label><input id="include" type="checkbox"> 混入重点变式</label><label>倒计时分钟数（留空正计时）<input type="number" min="1" max="600" id="limit" inputmode="numeric" placeholder="正计时"></label>`+btn('开始模拟考试','newExam()','primary wide',r&&!r.finished?'disabled':''))
}
function newExam(){
 if(!$('limit').reportValidity())return
 let list=$('include').checked?ids:orig,pool=[]
 for(let [t,n] of [60,10,20].entries()){
 let a=mix(list.filter(i=>bank[i].t==t))
 if(a.length<n)return alert(types[t]+'缺少 '+(n-a.length)+' 道')
 let core=t?[]:titles.map((_,j)=>a.find(i=>bank[i].c==j))
 if(core.includes(undefined))return alert('部分章节缺少单选题')
 pool.push(...mix([...core,...a.filter(i=>!core.includes(i)).slice(0,n-core.length)]))
 }
 start('e',pool,'模拟考试',Number($('limit').value)*60000)
}
function record(i,a){
 let z=d.log[i]??={n:0,wrong:0,first:a==bank[i].a,review:false,streak:0}
 z.n++;z.last=a;z.time=Date.now()
 if(a!=bank[i].a){z.wrong++;z.review=true;z.streak=0;z.miss=a}
 else if(z.review)z.streak=Math.min(2,z.streak+1)
}
const correct=(r,i)=>r.answers[i]==bank[i].a
const diff=(a,b)=>[...a].filter(x=>!b.includes(x)).join('')
const letters=(r,i,a)=>[...r.order[i]].map((k,j)=>a.includes(k)?'ABCDE'[j]:'').join('')
function choose(k){
 let r=session(),i=r.pool[r.at],q=bank[i],exam=d.slot=='e'
 if(exam&&r.limit&&!r.finished&&Date.now()-r.start>=r.limit)return finish(true)
 if(r.finished||d.slot=='r'||!exam&&r.answers[i])return
 let a=r.draft[i]||''
 if(q.t==1&&k){
 a=a.includes(k)?a.replace(k,''):[...a,k].sort().join('')
 r.draft[i]=a
 if(!exam)return render(false)
 }else if(k)a=k
 if(!a){if(exam){delete r.answers[i];render(false)}return}
 r.answers[i]=a
 if(!exam)record(i,a)
 render(false)
 if(!exam&&a!=q.a&&document.querySelector('.result').getBoundingClientRect().bottom>innerHeight-90)document.querySelector('.result').scrollIntoView({block:'center'})
 if(!exam&&a==q.a&&d.auto&&!document.hidden)timer=setTimeout(()=>jump(r.at+1),650)
}
function guess(){let r=session(),i=r.pool[r.at],z=d.log[i];z.review=true;z.streak=0;r.flags[i]=true;render(false);toast('已加入待复习')}
function toggleMark(){
 let r=session(),i=r.pool[r.at],f=d.slot=='e'&&!r.finished?r.flags:d.fav
 if(f[i])delete f[i];else f[i]=true
 render(false)
}
function jump(at){
 let r=session();if(at>=r.pool.length)return finish()
 r.at=Math.max(0,at);render()
}
function cards(){
 let r=session(),exam=d.slot=='e'&&!r.finished
 return '<div class="row"><b>答题卡</b><span class="muted">'+Object.keys(r.answers).length+' / '+r.pool.length+'</span></div><div class="cardgrid">'+r.pool.map((i,j)=>btn(j+1,'jump('+j+')',(r.at==j?'here ':'')+((exam?r.flags:d.fav)[i]?'mark ':'')+(r.answers[i]?exam?'done':correct(r,i)?'good':'bad':''))).join('')+'</div><small>'+(exam?'蓝色已答 · 灰色未答 · ★ 标记':'绿色正确 · 红色错误 · 灰色未答 · ★ 收藏')+'</small>'
}
function showCard(){modal('本轮进度',cards());pop.querySelector('.here')?.scrollIntoView({block:'center'})}
const clock=ms=>[Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,0)).join(':')
function tick(){
 let r=d.sessions.e;if(!r||r.finished)return
 let elapsed=Date.now()-r.start
 if(r.limit&&elapsed>=r.limit){finish(true);return}
 if($('time'))$('time').textContent=clock(r.limit?r.limit-elapsed:elapsed)
}
setInterval(tick,500)
function source(i){let q=bank[i];return i[0]=='V'?(q.status=='提纲补充'?'提纲补充 · 原创变式，非原题':'依据课堂重点编写，非原题'):q.src.map(x=>x[0]+' 库 · '+chapter(+x[1])+' · '+types[+x[2]]+'第 '+x.split('-')[1]+' 题').join(' / ')}
function explain(r,i){
 let q=bank[i],a=r.answers[i]||'',read=d.slot=='r',ok=correct(r,i),L=x=>letters(r,i,x),guessable=ok&&!r.finished
 return (read?'':`<div class="result ${ok?'good':'bad'}"><b>${icon(ok?'check':'close')} ${ok?'回答正确':a?'回答错误':'未作答'}</b>　<span>我的选择 ${L(a)||'—'}</span>　<span>正确答案 ${L(q.a)}</span>
 ${q.t==1&&!ok&&a?'<br>'+[diff(a,q.a)&&'错选 '+L(diff(a,q.a)),diff(q.a,a)&&'漏选 '+L(diff(q.a,a))].filter(Boolean).join(' · '):''}</div>`)+
 `<div class="explain" onclick="cancelNext()"><div class="row"><b>辅助解析 · ${q.k}</b>${guessable?btn(r.flags[i]?'已待复习':'蒙对了','guess()','blue',r.flags[i]?'disabled':''):''}</div>
 <p>正确答案 <b class="blue">${L(q.a)}</b>　${q.h}</p>${q.t==1?[...r.order[i]].map((k,j)=>'<p><b class="'+(q.a.includes(k)?'blue':'red')+'">'+'ABCDE'[j]+' '+(q.a.includes(k)?'✓':'×')+'</b>　'+q.why[k]+'</p>').join(''):''}<p class="tip"><b>易混点</b>　${q.tip}</p><small>${source(i)}</small></div>`
}
let hiddenAnswer=false
function quiz(){
 let r=session(),i=r.pool[r.at],q=bank[i],exam=d.slot=='e'&&!r.finished,read=d.slot=='r',a=r.answers[i],reveal=!exam&&(read?!hiddenAnswer:r.finished||!!a),sel=a||r.draft[i]||'',last=r.at==r.pool.length-1,marked=(exam?r.flags:d.fav)[i]
 return `<header class="quizTop"><div class="wrap row">${btn(icon('back')+chapter(q.c),'home(d.tab)','flex')}<b>${r.at+1} <span class="muted">/ ${r.pool.length}</span></b>${exam?'<b id="time" class="blue"></b>':''}${btn(icon('card')+'答题卡','showCard()','outline flex')}</div>${track(pct(r.at+1,r.pool.length))}</header>
 <main class="layout"><section class="panel quiz">
 <div class="question"><span class="badge">${types[q.t]}题</span>${q.s}</div>
 ${[...r.order[i]].map((k,j)=>{
 let state=reveal?q.a.includes(k)?'good':sel.includes(k)?'bad':'':sel.includes(k)?'pick':''
 return btn('<b>'+'ABCDE'[j]+'</b><span>'+q.o[k]+'</span>'+(state?icon(state=='bad'?'close':'check'):''),`choose('${k}')`,'option '+state+(reveal?' locked':''),'aria-pressed="'+sel.includes(k)+'"')
 }).join('')}
 ${exam?'<div class="row"><small>模拟考试 · '+(r.limit?'倒':'正')+'计时</small>'+btn('提前交卷','finish()','blue')+'</div>':read?btn(hiddenAnswer?'显示答案':'遮住答案','hiddenAnswer=!hiddenAnswer;render(false)','outline'):!r.finished?'<div class="row"><small>'+(i[0]=='V'?'原创变式 · 非原题':r.name)+'</small><label class="muted"><input type="checkbox" '+(d.auto?'checked':'')+' onchange="cancelNext();d.auto=this.checked;save()"> 答对自动下一题</label></div>':''}
 ${reveal?explain(r,i):''}
 ${!exam&&!read&&a&&!r.finished&&correct(r,i)?btn('停留看解析','cancelNext();toast(\'已暂停本次跳转\')','sub'):''}
 </section><aside>${cards()}</aside></main>
 <div class="bottom"><div>${btn('上一题','jump(session().at-1)','outline',!r.at?'disabled':'')}${btn(icon('star',marked)+(exam?'标记':marked?'已收藏':'收藏'),'toggleMark()','flex '+(marked?'blue':''))}
 ${!exam&&!read&&!r.finished&&q.t==1&&!a?btn('确认答案','choose()','primary',!sel?'disabled':''):''}
 ${btn(last?exam?'交卷':r.finished?'成绩':'结束':!exam&&!read&&q.t==1&&!a&&!r.finished?'跳过':'下一题','jump(session().at+1)',!exam&&!read&&q.t==1&&!a&&!r.finished?'blue':'primary')}</div></div>`
}
function finish(timed=false,confirmed=false){
 cancelNext()
 let slot=timed?'e':d.slot,r=d.sessions[slot],exam=slot=='e'
 if(!r.finished){
 let left=r.pool.length-Object.keys(r.answers).length
 if(!timed&&!confirmed&&slot!='r'&&(exam||left))return modal(exam?'确认交卷？':'结束练习？','还有 '+left+' 题未作答。'+(exam?'未答题计 0 分。':'')+btn(exam?'确认交卷':'结束本轮','finish(false,true)','primary wide')+btn('继续答题','pop.close()','outline wide'))
 r.finished=true;r.elapsed=timed?r.limit:Date.now()-r.start
 if(exam){
 for(let i of r.pool)if(r.answers[i])record(i,r.answers[i])
 d.scores.unshift({at:Date.now(),score:points(r,r.pool),elapsed:r.elapsed})
 }
 }
 if(timed&&!(d.slot=='e'&&d.view=='quiz')){if(d.view=='home'&&!pop.open)render(false);else save();toast('倒计时结束，试卷已提交');return}
 d.view='summary';render()
}
const points=(r,a)=>a.reduce((v,i)=>v+(correct(r,i)?bank[i].t==1?2:1:0),0)
function stats(arr){return '<div class="stats">'+arr.map(([n,t])=>'<div><b>'+n+'</b><small>'+t+'</small></div>').join('')+'</div>'}
function reviewAt(j){session().at=j;d.view='quiz';render()}
function summary(){
 let r=session(),exam=d.slot=='e',a=r.pool,miss=a.filter(i=>!r.answers[i]),bad=a.filter(i=>r.answers[i]&&!correct(r,i)),loss=[...bad,...miss]
 if(d.slot=='r')return '<div class="panel"><h2>本轮背题结束</h2>背题不计入成绩。'+btn('返回练习','home()','primary wide')+'</div>'
 function breakdown(title,group,prop){return '<div class="panel"><h3>'+title+'</h3>'+group.map((n,j)=>{let sub=a.filter(i=>bank[i][prop]==j),num=sub.filter(i=>correct(r,i)).length,total=sub.length*(prop=='t'&&j==1?2:1)+(prop=='c'?sub.filter(i=>bank[i].t==1).length:0)
 return sub.length?'<p class="row"><span>'+n+'</span><span>'+num+'/'+sub.length+' · '+pct(num,sub.length)+(exam?' · '+(prop=='c'?'失 '+(total-points(r,sub)):points(r,sub)+' / '+total)+' 分':'')+'</span></p>':''}).join('')+'</div>'}
 return '<section class="panel"><h3>'+r.name+' · 本轮总结</h3>'+stats([[exam?points(r,a)+' 分':pct(a.length-loss.length,a.length),exam?'满分 100':'本轮正确率'],[bad.length+' / '+miss.length,'答错 / 未答'],[clock(r.elapsed),'耗时']])+'<div class="actions">'+btn('返回首页','home()','outline')+btn('逐题复盘','reviewAt(0)','outline')+(loss.length?btn('重练失分题',`start('w',session().pool.filter(i=>!correct(session(),i)),'失分重练')`,'primary'):'')+'</div></section>'+breakdown('题型表现',types,'t')+breakdown('章节正确率',titles.map((_,j)=>chapter(j)),'c')+'<section class="panel"><h3>失分分析</h3>'+ (loss.map(i=>{let q=bank[i],ans=r.answers[i],why=!ans?'未作答':q.t!=1?'错选':[diff(ans,q.a)&&'错选',diff(q.a,ans)&&'漏选'].filter(Boolean).join('、');return btn('第 '+(a.indexOf(i)+1)+' 题 · '+why+' · '+q.k+'<small>'+q.s+'</small>','reviewAt('+a.indexOf(i)+')','line')}).join('')||'全部正确')+'</section>'
}
function collection(){
 let fav=d.tab==2,arr=fav?Object.keys(d.fav):historyFilter?ids.filter(i=>d.log[i]?.review&&(historyFilter==2?d.log[i].streak==2:d.log[i].wrong)):pending()
 window.currentList=arr
 return '<div class="panel"><h2>'+(fav?'我的收藏':'智能错题本')+' · '+arr.length+'</h2>'+(fav?'':'<div class="actions">'+['待复习','历史错题','已掌握'].map((n,j)=>btn(n,'historyFilter='+j+';render()',j==historyFilter?'primary':'outline')).join('')+'</div><p class="muted">不同轮次连续答对两次后移入已掌握。再答错会回到待复习。</p>')+
 (arr.length?btn('开始练习',`start('w',currentList,'${fav?'收藏练习':'错题练习'}')`,'primary wide')+arr.map(i=>{let q=bank[i],z=d.log[i];return btn('<small>'+chapter(q.c)+' · '+q.k+' · '+types[q.t]+'</small>'+q.s+(fav?'':'<small>错 '+z.wrong+' 次 · 连对 '+z.streak+'/2 · 最近选择 '+[...z.last].map(k=>q.o[k]).join('、')+' · '+new Date(z.time).toLocaleString()+'</small>'),`start('w',['${i}'],'单题复习')`,'line')+(fav?btn('取消收藏',`delete d.fav['${i}'];render(false)`,'sub'):'')}).join(''):'<div class="empty">'+(fav?'点击题目下方的星标即可收藏':'暂无记录，练习后生成薄弱点')+'</div>')+'</div>'
}
function downloads(){return '<section class="panel"><h3>离线复习</h3><p class="actions"><a href="./mayuan.pdf" class="outline">打开手机 PDF</a><a href="./offline.zip" download class="outline">下载电脑离线版</a></p><small>iPhone 在 Safari 打开 PDF 后，点分享，选择“存储到文件”。电脑解压后用浏览器打开 mayuan.html。文件不含个人进度。</small></section>'}
function profile(){
 let all=Object.values(d.log),n=all.reduce((s,x)=>s+x.n,0),w=all.reduce((s,x)=>s+x.wrong,0),first=all.filter(x=>x.first).length
 return '<div class="panel"><h3>学习数据</h3>'+stats([[count(orig)+'/'+orig.length,'原题已做'],[count(variant)+'/'+variant.length,'变式已做'],[n,'累计答题']])+stats([[pct(first,all.length),'首次正确 '+first+'/'+all.length],[pct(n-w,n),'累计正确 '+(n-w)+'/'+n],[pending().length,'待复习']])+titles.map((_,j)=>{let a=ids.filter(i=>bank[i].c==j&&d.log[i]),k=a.filter(i=>d.log[i].first).length;return '<p class="row">'+chapter(j)+'<span class="muted">首次正确 '+k+' / '+a.length+'　'+pct(k,a.length)+'</span></p>'}).join('')+'</div><div class="panel">'+weakSummary()+'</div><div class="panel"><h3>练习设置</h3><p><label><input type="checkbox" '+(d.auto?'checked':'')+' onchange="d.auto=this.checked;save()"> 答对自动下一题</label></p><label><input type="checkbox" '+(d.shuffle?'checked':'')+' onchange="d.shuffle=this.checked;save()"> 新一轮打乱选项（判断和顺序引用题除外）</label><h2>本机进度</h2>进度保存在当前浏览器，换设备或清理缓存前请导出。共用浏览器也会共用记录。<p class="actions">'+btn('导出 JSON','backup()','outline')+btn('导入 JSON',"$('file').click()",'outline')+btn('清除进度','clearBox()','red')+'</p><input hidden id="file" type="file" accept=".json" onchange="readBackup(this.files[0]);this.value=\'\'"></div>'+downloads()+'<div class="panel"><h3>各模式最近一轮</h3>'+Object.entries(d.sessions).map(([k,r])=>btn(r.name+' · '+(r.finished?'本轮总结':'继续第 '+(r.at+1)+' 题'),`resume('${k}')`,'line')).join('')+'<h2>模考历史</h2>'+ (d.scores.map(x=>'<p>'+new Date(x.at).toLocaleString()+'　'+x.score+' 分 · '+clock(x.elapsed)+'</p>').join('')||'还没有交卷记录')+'</div>'
}
function backup(){let url=URL.createObjectURL(new Blob([JSON.stringify({...d,exportedAt:new Date().toISOString()})],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='马原进度-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function clearBox(){modal('清除所有本机记录？','包含练习、错题、收藏和考试。'+btn('先导出备份','backup()','outline wide')+btn('清除进度','if(confirm(\'清除后无法撤销，确定吗？\')){d=fresh();render()}','red wide'))}
function validate(x){
 const check=v=>{if(!v)throw Error('数据结构不合法')},num=n=>Number.isSafeInteger(n)&&n>=0,obj=o=>o&&Object.getPrototypeOf(o)===Object.prototype,known=i=>typeof i=='string'&&has(bank,i),bool=v=>typeof v=='boolean'
 check(obj(x)&&x.version===1&&typeof x.bankVersion=='string'&&bool(x.auto)&&bool(x.shuffle)&&[0,1,2,3].includes(x.tab)&&slots.includes(x.slot)&&['home','quiz','summary'].includes(x.view)&&obj(x.sessions)&&obj(x.fav)&&obj(x.log)&&Array.isArray(x.scores))
 let missing=new Set()
 function map(o,fn){check(obj(o));for(let [i,v] of Object.entries(o)){if(!known(i)){missing.add(i);continue}check(fn(i,v))}}
 const selection=(i,v)=>typeof v=='string'&&[...v].every(k=>has(bank[i].o,k))&&[...new Set(v)].sort().join('')==v&&(bank[i].t==1||v.length<=1)
 map(x.fav,(i,v)=>v===true)
 map(x.log,(i,z)=>obj(z)&&num(z.n)&&z.n>0&&num(z.wrong)&&z.wrong<=z.n&&bool(z.first)&&bool(z.review)&&[0,1,2].includes(z.streak)&&num(z.time)&&z.last&&selection(i,z.last)&&(!z.wrong||selection(i,z.miss)))
 for(let z of x.scores)check(obj(z)&&num(z.at)&&num(z.elapsed)&&num(z.score)&&z.score<=100)
 for(let [k,r] of Object.entries(x.sessions)){
 check(slots.includes(k)&&obj(r)&&Array.isArray(r.pool)&&r.pool.length&&new Set(r.pool).size==r.pool.length&&num(r.at)&&r.at<r.pool.length&&num(r.start)&&num(r.limit)&&bool(r.finished)&&(!r.finished||num(r.elapsed))&&typeof r.name=='string'&&/^[\u4e00-\u9fff]{2,10}$/.test(r.name))
 map(r.order,(i,v)=>r.pool.includes(i)&&typeof v=='string'&&[...v].sort().join('')==Object.keys(bank[i].o).join(''))
 for(let i of r.pool)if(!known(i))missing.add(i);else check(has(r.order,i))
 map(r.answers,(i,v)=>r.pool.includes(i)&&v&&selection(i,v))
 map(r.draft,(i,v)=>r.pool.includes(i)&&bank[i].t==1&&selection(i,v))
 map(r.flags,(i,v)=>r.pool.includes(i)&&v===true)
 if(k=='e'&&!missing.size)check(r.pool.length==90&&r.pool.every((i,j)=>bank[i].t==(j<60?0:j<70?1:2))&&new Set(r.pool.map(i=>bank[i].c)).size==8)
 }
 if(!missing.size)for(let [slot,r] of Object.entries(x.sessions)){
  if(slot=='r')check(!Object.keys(r.answers).length)
  if(slot!='e'||r.finished)for(let i of Object.keys(r.answers))check(has(x.log,i))
  if(slot=='v')check(r.pool.every(i=>i[0]=='V'))
  if(slot=='p')check(r.pool.every(i=>i[0]!='V'))
 }
 if(x.view!='home')check(x.sessions[x.slot]&&(x.view!='summary'||x.sessions[x.slot].finished))
 return missing.size
}
let incoming
async function readBackup(file){
 if(!file)return
 try{let x=JSON.parse(await file.text()),missing=validate(x),keys=Object.keys(x.log),conflict=keys.filter(i=>d.log[i]&&JSON.stringify(x.log[i])!=JSON.stringify(d.log[i])).length
 incoming=x
 modal('导入预览',`答题记录 ${keys.length} 题，冲突 ${conflict} 题，无法匹配 ${missing} 项。<p>${missing?'存在未知题号，请使用匹配版本。':'确认后将覆盖当前全部进度，不叠加次数。'}</p>`+btn('先备份当前进度','backup()','outline wide')+(missing?'':btn('确认覆盖','d=incoming;render();toast(\'导入成功\')','primary wide')))}
 catch{modal('无法导入','备份文件损坏或版本不兼容，当前进度未改变。')}
}
function render(reset=true){
 cancelNext();pop.close();if(reset)hiddenAnswer=false
 document.body.className=d.view=='quiz'?'study':''
 root.innerHTML=(failed?'<div class="bad">本机存储不可用，离开前请导出进度。</div>':'')+(d.view=='quiz'?quiz():header()+'<main>'+(d.view=='summary'?summary():d.tab==0?dashboard():d.tab==3?profile():collection())+'</main>')
 if(reset)window.scrollTo(0,0)
 if(d.view=='quiz'){let grid=document.querySelector('aside .cardgrid'),cur=grid.querySelector('.here');grid.scrollTop=cur.offsetTop-grid.offsetTop-grid.clientHeight/2}
 save()
}
try{let x=JSON.parse(localStorage.getItem(key));if(x){if(validate(x))throw Error();d=x}}catch{failed=true}
render();tick()
