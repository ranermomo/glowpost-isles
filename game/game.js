/* SPDX-License-Identifier: MIT — Play, paired marks, keyboard navigation, hints and journey state. */
'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const storageKey='glowpost-isles-v1';
  const fresh=level=>({found:[],left:level.time,elapsed:0,misses:0,hints:3,complete:false,stars:0});
  let records=Levels.map(fresh),current=0,relaxed=false,paused=false,magnifying=false;
  let cursor={x:300,y:250,visible:false},hinted=null,hintUntil=0,missed=null,missUntil=0,newest=null,newUntil=0;
  let lastTick=performance.now(),savedAt=0;
  const dialog=$('dialog');
  try {
    const saved=JSON.parse(localStorage.getItem(storageKey));
    if(saved&&saved.version===1&&Array.isArray(saved.records)&&saved.records.length===3) {
      records=saved.records.map((record,i)=>({
        found:[...new Set(Array.isArray(record.found)?record.found.filter(n=>Number.isInteger(n)&&n>=0&&n<Levels[i].differences.length):[])],
        left:Number.isFinite(record.left)?Math.max(0,Math.min(record.left,Levels[i].time)):Levels[i].time,
        elapsed:Number.isFinite(record.elapsed)?Math.max(0,record.elapsed):0,
        misses:Number.isInteger(record.misses)?Math.max(0,record.misses):0,
        hints:Number.isInteger(record.hints)?Math.max(0,Math.min(3,record.hints)):3,
        complete:false,stars:Number.isInteger(record.stars)?Math.max(0,Math.min(3,record.stars)):0,
      }));
      records.forEach((record,i)=>record.complete=record.found.length===Levels[i].differences.length);
      current=Number.isInteger(saved.current)&&saved.current>=0&&saved.current<3?saved.current:0;
      relaxed=saved.relaxed===true;
    }
  } catch { /* file:// browsers may disable storage; the whole game still works. */ }
  const level=()=>Levels[current],record=()=>records[current];
  const time=seconds=>`${String(Math.floor(Math.max(0,seconds)/60)).padStart(2,'0')}:${String(Math.floor(Math.max(0,seconds)%60)).padStart(2,'0')}`;
  function save(){try{localStorage.setItem(storageKey,JSON.stringify({version:1,records,current,relaxed}));}catch{}}
  function message(text,success=false){$('message').textContent=text;$('message').classList.toggle('success',success);}
  function announce(text){$('announcement').textContent=text;}

  function drawScene() {
    const differences=new Set(level().differences.map(d=>d.id));
    $('art-a').innerHTML=Scenes.render(current,new Set(),'a');
    $('art-b').innerHTML=Scenes.render(current,differences,'b');
    $('lens-a').innerHTML=$('art-a').innerHTML;$('lens-b').innerHTML=$('art-b').innerHTML;
    $('scene-title').textContent=level().name;$('scene-cn').textContent=level().cn;
    $('chapter-number').textContent=`CHAPTER ${level().number} / 03`;$('difficulty').textContent=level().difficulty;
    $('total').textContent=level().differences.length;$('caption-a').textContent=level().tag;
    document.querySelectorAll('.figure-number').forEach(el=>el.textContent=level().number);
    document.querySelectorAll('.island-tab').forEach((el,i)=>{el.classList.toggle('active',i===current);el.classList.toggle('completed',records[i].complete);if(i===current)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');});
    updateStatus();drawMarks();
  }
  function updateStatus() {
    const state=record(),total=level().differences.length;
    $('remaining').textContent=String(total-state.found.length).padStart(2,'0');
    $('found-count').textContent=`${state.found.length} / ${total}`;
    $('find-dots').innerHTML=Array.from({length:total},(_,i)=>`<span class="find-dot${i<state.found.length?' found':''}" aria-label="${i<state.found.length?'已找到':'待寻找'} ${i+1}">${i<state.found.length?'✦':'·'}</span>`).join('');
    $('hint-count').textContent=state.hints;$('hint').disabled=state.hints===0||state.complete||paused;
    $('mode').textContent=relaxed?'切换暮色挑战 ↗':'切换悠游模式 ↗';
    $('timer-label').textContent=relaxed?'悠游 · 无时间限制':'暮色倒计时';
    $('timer').textContent=time(relaxed?state.elapsed:Math.ceil(state.left));
    document.querySelector('.time-block').classList.toggle('urgent',!relaxed&&state.left<=30&&!state.complete);
    $('pause').textContent=paused?'▷':'Ⅱ';$('pause').setAttribute('aria-label',paused?'继续游戏':'暂停游戏');
  }
  function drawMarks() {
    let svg='';const now=performance.now();
    record().found.forEach((index,n)=>{
      const difference=level().differences[index],radius=Math.max(19,Math.min(difference.r+2,34));
      svg+=`<g class="${newest===index&&now<newUntil?'new-marker':''}"><circle class="found-ring-shadow" cx="${difference.x}" cy="${difference.y}" r="${radius}"/><circle class="found-ring" cx="${difference.x}" cy="${difference.y}" r="${radius}"/><circle class="marker-badge" cx="${difference.x+radius*.78}" cy="${difference.y-radius*.78}" r="9"/><text class="marker-number" x="${difference.x+radius*.78}" y="${difference.y-radius*.78+.4}">${n+1}</text></g>`;
    });
    if(hinted!==null&&now<hintUntil){const d=level().differences[hinted];svg+=`<circle class="hint-zone" cx="${Math.max(65,Math.min(535,d.x+20))}" cy="${Math.max(65,Math.min(435,d.y-10))}" r="58"/>`;}
    if(missed&&now<missUntil)svg+=`<path class="miss" d="M${missed.x-6} ${missed.y-6}l12 12m0-12l-12 12"/>`;
    if(cursor.visible&&!paused&&!record().complete){const {x,y}=cursor;svg+=`<g class="cursor-line"><circle cx="${x}" cy="${y}" r="12"/><path d="M${x-20} ${y}h10m20 0h10M${x} ${y-20}v10m0 20v10"/></g>`;}
    $('marks-a').innerHTML=svg;$('marks-b').innerHTML=svg;
    updateLens();
  }
  function updateLens() {
    const x=Math.max(0,Math.min(500,cursor.x-50)),y=Math.max(0,Math.min(416.667,cursor.y-41.667));
    for(const panel of ['a','b']) {
      const lens=$(`lens-${panel}`);
      lens.classList.toggle('visible',magnifying&&!paused&&!record().complete);
      lens.classList.toggle('top',cursor.y>250);lens.classList.toggle('left',cursor.x>300);
      lens.firstElementChild?.setAttribute('viewBox',`${x} ${y} 100 83.333`);
    }
  }
  function toggleMagnifier() {
    magnifying=!magnifying;$('magnify').setAttribute('aria-pressed',String(magnifying));
    $('magnify').setAttribute('aria-label',magnifying?'关闭双图放大镜':'开启双图放大镜');
    updateLens();message(magnifying?'双图放大镜已开启。移动鼠标或方向键，两边会同步放大同一处。':'收起放大镜。继续看看整个小世界。');
  }
  function travel(index) {
    if(index===current)return;
    current=index;hinted=null;missed=null;newest=null;cursor.visible=false;paused=false;
    document.body.classList.remove('paused');lastTick=performance.now();drawScene();
    message(record().complete?'这座岛屿的微光已经收齐。可以重访，也可以前往另一座岛。':level().story);
    Sound.play('travel');save();
    if(!relaxed&&record().left<=0&&!record().complete)timeout();
  }
  function find(x,y) {
    if(paused||dialog.open||record().complete)return;
    if(!relaxed&&record().left<=0){timeout();return;}
    const all=level().differences.map((d,i)=>({d,i,distance:Math.hypot(x-d.x,y-d.y)})).filter(v=>v.distance<=v.d.r+3).sort((a,b)=>a.distance/a.d.r-b.distance/b.d.r);
    if(all.length) {
      const hit=all[0];
      if(record().found.includes(hit.i)){message('这一处已经收集啦。再看看别的角落。');return;}
      record().found.push(hit.i);newest=hit.i;newUntil=performance.now()+700;
      if(hinted===hit.i){hinted=null;hintUntil=0;}
      Sound.play('find',record().found.length-1);drawMarks();updateStatus();
      const left=level().differences.length-record().found.length;
      message(`✦ 找到了：${hit.d.name}。${left?`还有 ${left} 处微光，等你发现。`:'这一座小岛，已被你点亮。'}`,true);
      announce(`找到${hit.d.name}，剩余${left}处。`);
      if(!left) {
        const state=record();state.complete=true;state.stars=Math.max(1,3-(state.hints<3?1:0)-(state.misses>3?1:0));
        cursor.visible=false;save();updateStatus();
        setTimeout(()=>{if(record()===state&&state.complete&&!dialog.open)showCompletion();},850);
      }
      save();
    } else {
      record().misses++;if(!relaxed)record().left=Math.max(0,record().left-8);
      missed={x,y};missUntil=performance.now()+700;drawMarks();Sound.play('miss');
      message(relaxed?'这里的两幅画一样。再看一眼，微光就在细节里。':'这里没有不同。暮色快了 8 秒，放慢一点观察。');
      updateStatus();save();if(!relaxed&&record().left<=0)timeout();
    }
  }
  function hint() {
    if(paused||dialog.open||record().complete||record().hints<=0)return;
    if(performance.now()<hintUntil&&hinted!==null){message('光正在照亮一个区域。仔细看看光圈里的两幅画。');return;}
    hinted=level().differences.findIndex((_,i)=>!record().found.includes(i));
    if(hinted<0)return;
    hintUntil=performance.now()+7000;record().hints--;Sound.play('hint');drawMarks();updateStatus();save();
    message('借你一束微光：观察光圈里的细节。提示会在 7 秒后淡去。',true);announce('提示已照亮两幅画中相同的区域，持续七秒。');
  }
  function pause() {
    if(record().complete||dialog.open)return;
    paused=!paused;document.body.classList.toggle('paused',paused);lastTick=performance.now();updateStatus();
    message(paused?'世界替你停一会儿。按 P 或继续按钮回来。':'欢迎回来。微光还在原来的地方。');
  }
  function restart() {
    const activeStage=document.activeElement;
    records[current]=fresh(level());hinted=null;newest=null;missed=null;paused=false;cursor.visible=false;
    document.body.classList.remove('paused');closeDialog();drawScene();lastTick=performance.now();save();message('一封新的来信。重新发现这座岛屿的全部不同。');
    if(activeStage?.classList.contains('stage'))activeStage.focus();
  }
  function setMode() {
    relaxed=!relaxed;
    if(!relaxed&&record().left<=0)record().left=level().time;
    lastTick=performance.now();updateStatus();save();message(relaxed?'悠游模式：时间只作纪念，不再倒计时。慢慢看。':'暮色挑战：倒计时已开启。误点会扣除 8 秒。');
  }
  function openDialog(content) {
    $('dialog-body').innerHTML=content;dialog.showModal();lastTick=performance.now();
    const autofocus=dialog.querySelector('[data-primary]');if(autofocus)autofocus.focus();
  }
  function closeDialog(){if(dialog.open)dialog.close();lastTick=performance.now();}
  function showCompletion() {
    const all=records.every(state=>state.complete),state=record(),accuracy=Math.round(state.found.length/(state.found.length+state.misses)*100);
    Sound.play('complete');
    openDialog(`<div class="dialog-kicker">${all?'THE ARCHIPELAGO IS ALIGHT':'A POSTCARD, COMPLETED'}</div><div class="dialog-emblem">${all?'✉':'✦'}</div><h2 id="dialog-title">${all?'Every little light.':'An island, illuminated.'}</h2><p>${all?'24 处微光，三封来信。谢谢你，为小小的世界停留。':`${level().cn}的 ${level().differences.length} 处不同，已经全部找到。<br>${level().story}`}</p><div class="completion-stars" aria-label="${state.stars}星">${'✦'.repeat(state.stars)}${'✧'.repeat(3-state.stars)}</div><div class="result-metrics"><div>观察用时<strong>${time(state.elapsed)}</strong></div><div>准确率<strong>${accuracy}%</strong></div><div>剩余提示<strong>${state.hints}</strong></div></div><button class="primary" data-primary id="next-island">${all?'重游这片群岛':'寄往下一座岛 →'}</button><button class="secondary" id="keep-looking">留在这里欣赏画面</button>`);
    $('next-island').onclick=()=>{closeDialog();if(all){records=Levels.map(fresh);current=0;drawScene();save();message('再次启程。愿你每次都发现新的美好。');}else{const next=records.findIndex((state,i)=>i>current&&!state.complete);travel(next>=0?next:records.findIndex(state=>!state.complete));}};
    $('keep-looking').onclick=closeDialog;
  }
  function timeout() {
    if(dialog.open||relaxed||record().complete)return;
    record().left=0;updateStatus();save();
    openDialog('<div class="dialog-kicker">THE EVENING CAN WAIT</div><div class="dialog-emblem">☾</div><h2 id="dialog-title">A little more time?</h2><p>暮色到了，但故事还没结束。<br>保留已经找到的微光，在悠游模式里继续。</p><button class="primary" data-primary id="continue-free">继续悠游 · 保留进度</button><button class="secondary" id="retry-time">重新挑战这一关</button>');
    $('continue-free').onclick=()=>{relaxed=true;closeDialog();updateStatus();save();message('时间停在这里。慢慢寻找剩下的微光。');};$('retry-time').onclick=restart;
  }
  function showHelp() {
    if(dialog.open)return;
    openDialog('<div class="dialog-kicker">A SMALL GUIDE TO LOOKING CLOSER</div><h2 id="dialog-title">Follow the little lights.</h2><p>左右是几乎一样的世界。点击任意一幅图中的不同，<br>两边都会留下带编号的微光标记。</p><div class="help-grid"><strong>鼠标</strong><span>点击不同之处；已标记的差异不再扣分。</span><strong>键盘</strong><span><kbd>Tab</kbd> 聚焦画面，方向键 / WASD 移动<br><kbd>Shift</kbd> + 方向键精调，<kbd>Enter</kbd> / 空格标记</span><strong>小小的帮助</strong><span><kbd>Z</kbd> 同步放大镜 · <kbd>H</kbd> 提示区域 · 每关 3 次<br><kbd>P</kbd> 暂停 · <kbd>M</kbd> 原创音效 · <kbd>R</kbd> 重玩</span><strong>三座岛屿</strong><span><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> 自由切换，分别保存进度。</span><strong>两种步调</strong><span>暮色挑战中误点扣 8 秒。悠游模式没有时限。<br>本地自动保存，无需网络。音效默认关闭。</span></div><button class="primary" data-primary id="close-help">出发，找不同</button>');
    $('close-help').onclick=closeDialog;
  }
  function toggleSound() {
    const enabled=Sound.toggle();$('sound').setAttribute('aria-pressed',String(enabled));$('sound').setAttribute('aria-label',enabled?'关闭音效':'开启音效');
    $('sound').innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z${enabled?'M15 8q5 4 0 8M18 5q8 7 0 14':'M16 9l5 6m0-6l-5 6'}"/></svg>`;
  }
  for(const stage of [$('stage-a'),$('stage-b')]) {
    stage.addEventListener('mousemove',event=>{
      if(!magnifying||paused)return;const box=stage.getBoundingClientRect();
      cursor.x=(event.clientX-box.left)*600/box.width;cursor.y=(event.clientY-box.top)*500/box.height;
      cursor.visible=true;drawMarks();
    });
    stage.addEventListener('click',event=>{
      const box=stage.getBoundingClientRect();cursor.visible=false;
      find((event.clientX-box.left)*600/box.width,(event.clientY-box.top)*500/box.height);
    });
    stage.addEventListener('focus',()=>{cursor.visible=true;drawMarks();});
    stage.addEventListener('blur',()=>{cursor.visible=false;drawMarks();});
    stage.addEventListener('keydown',event=>{
      if(dialog.open)return;
      const moves={ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0],ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1]},delta=moves[event.key];
      if(delta){event.preventDefault();if(paused)return;const step=event.shiftKey?5:20;cursor.x=Math.max(9,Math.min(591,cursor.x+delta[0]*step));cursor.y=Math.max(9,Math.min(491,cursor.y+delta[1]*step));cursor.visible=true;drawMarks();}
      if(event.key==='Enter'||event.key===' '){event.preventDefault();find(cursor.x,cursor.y);}
    });
  }
  $('hint').onclick=hint;$('pause').onclick=pause;$('restart').onclick=restart;$('mode').onclick=setMode;$('help').onclick=showHelp;$('sound').onclick=toggleSound;
  $('magnify').onclick=toggleMagnifier;
  $('brand').onclick=event=>{event.preventDefault();showHelp();};
  document.querySelectorAll('[data-level]').forEach(button=>button.onclick=()=>travel(Number(button.dataset.level)));
  document.addEventListener('keydown',event=>{
    if(dialog.open||event.ctrlKey||event.metaKey||event.altKey)return;
    const key=event.key.toLowerCase();
    if(key==='h'){event.preventDefault();hint();}if(key==='p'){event.preventDefault();pause();}if(key==='r'){event.preventDefault();restart();}if(key==='m'){event.preventDefault();toggleSound();}if(key==='?'||key==='f1'){event.preventDefault();showHelp();}
    if(key==='z'){event.preventDefault();toggleMagnifier();}
    if(['1','2','3'].includes(key)){event.preventDefault();travel(Number(key)-1);}
  });
  dialog.addEventListener('close',()=>{lastTick=performance.now();});
  dialog.addEventListener('cancel',event=>{if(!relaxed&&record().left<=0&&!record().complete){event.preventDefault();return;}lastTick=performance.now();});
  document.addEventListener('visibilitychange',()=>{lastTick=performance.now();save();});
  window.addEventListener('pagehide',save);
  setInterval(()=>{
    const now=performance.now(),delta=(now-lastTick)/1000;lastTick=now;
    if(!paused&&!dialog.open&&!document.hidden&&!record().complete) {
      record().elapsed+=delta;if(!relaxed)record().left=Math.max(0,record().left-delta);
      $('timer').textContent=time(relaxed?record().elapsed:Math.ceil(record().left));
      document.querySelector('.time-block').classList.toggle('urgent',!relaxed&&record().left<=30);
      if(!relaxed&&record().left<=0)timeout();
      if(now-savedAt>3000){save();savedAt=now;}
    }
    if((hinted!==null&&now>=hintUntil)||(missed&&now>=missUntil)||(newest!==null&&now>=newUntil)) {
      if(now>=hintUntil)hinted=null;if(now>=missUntil)missed=null;if(now>=newUntil)newest=null;drawMarks();
    }
  },200);
  drawScene();
  if(record().found.length)message(`欢迎回来。${level().cn}的 ${record().found.length} 处微光仍在。`);
  if(!relaxed&&record().left<=0&&!record().complete)timeout();
})();
