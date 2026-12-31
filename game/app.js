(function () {
  'use strict';
  var $=function(id){return document.getElementById(id);};
  var names=['桃桃兔','奶糖熊'], faces=['bunny','bear'];
  var cells=['start','step','quiz','task','boost','quiz','step','task','quiz','step','boost','quiz',
             'step','task','quiz','boost','task','quiz','step','task','quiz','step','boost','quiz'];
  var s, bridge,version,winInfo,sharing=false,toastTimer,resizeTimer;
  var reduced=window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var roll=$('roll'),dialog=$('dialog'),over=$('overlay');
  function ready(id){return window.xhs && window.xhs.miniTool && typeof window.xhs.miniTool[id]==='function';}
  function readVersion(o){
    var v=o && o.miniToolEnv && o.miniToolEnv.buildVersion;
    return /^[1-9]\d{6,}$/.test(String(v)) && Number.isSafeInteger(Number(v))?Math.floor(Number(v)/1000):0;
  }
  function fit(){
    var root=document.documentElement,w=root.clientWidth,h=window.innerHeight;
    var rect=winInfo && winInfo.safeArea,bar=winInfo && winInfo.menuButtons;
    var styles=getComputedStyle(root);
    function edge(key){return parseFloat(styles.getPropertyValue('--safe-area-inset-'+key))||0;}
    var inset=$('insets');
    var top=Math.max(edge('top'),inset.offsetTop,rect?rect.top||0:0);
    var bottom=Math.max(edge('bottom'),inset.offsetHeight,rect?Math.max(0,(winInfo.windowHeight||h)-rect.bottom)||0:0);
    if(bar && ['back','me','share','capsule'].some(function(k){return bar[k] && bar[k].width>0 && bar[k].height>0;})){
      ['back','me','share','capsule'].forEach(function(key){
        if(bar[key] && bar[key].width>0 && bar[key].height>0)top=Math.max(top,bar[key].bottom);
      });
    }else if(window.xhs){top+=48;}
    top+=6;bottom+=8;
    var left=Math.max(edge('left'),inset.offsetLeft,rect?rect.left||0:0),right=Math.max(edge('right'),inset.offsetWidth,rect?Math.max(0,(winInfo.windowWidth||w)-rect.right)||0:0);
    var wide=w-left-right>=595 && w>h;
    var width=wide?Math.min((w-left-right)/1.95,Math.max(298,h-top-bottom),505):
        Math.min(w-left-right,Math.max(304,(h-top-bottom)/1.714),520);
    root.classList.toggle('wide',wide);
    width=Math.min(width,w);
    root.style.fontSize=width/100+'px';
    root.style.setProperty('--top',top+'px');
    root.style.setProperty('--bottom',bottom+'px');
    root.style.setProperty('--shift',((left-right)/2)+'px');
    root.style.setProperty('--vh',h+'px');
    $('game').style.height=Math.max(h,Math.ceil(width*(wide?1:1.704))+top+bottom)+'px';
  }
  async function device(){
    var x=window.xhs;
    bridge=x && x.miniTool;
    version=readVersion(x && x.launchOptions);
    if(!version && ready('getLaunchOptions')){
      try{version=readVersion(await bridge.getLaunchOptions());}catch(e){}
    }
    if(version>=9490 && ready('getWindowInfo')){
      try{winInfo=await bridge.getWindowInfo();}catch(e){winInfo=null;}
    }
    fit();
  }
  function shuffle(list){
    var a=list.slice();
    for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),save=a[i];a[i]=a[j];a[j]=save;}
    return a;
  }
  function sample(kind){
    if(!s[kind].length)s[kind]=shuffle(Decks[kind]);
    return s[kind].pop();
  }
  function color(i){return i?'azure':'pink';}
  function clear(el){while(el.lastChild)el.removeChild(el.lastChild);}
  function add(parent,tag,cls,text){
    var e=document.createElement(tag);if(cls)e.className=cls;
    if(text)e.textContent=text;parent.appendChild(e);return e;
  }
  function note(text,cls){return add(dialog,'p',cls||'hint',text);}
  function btn(text,fn,cls,id,parent){
    var el=add(parent||dialog,'button',cls||'primary',text);
    if(id)el.id=id;el.addEventListener('click',fn);return el;
  }
  function show(title,art,cls){
    over.classList.toggle('finished',cls==='report');
    clear(dialog);dialog.className=cls||'';over.hidden=false;
    $('game').setAttribute('aria-hidden','true');
    [roll,$('help'),$('restart')].forEach(function(b){b.tabIndex=-1;});
    if(art)Art.icon(add(dialog,'canvas','badge'),art);
    add(dialog,'h2','',title).id='dialogTitle';
    dialog.scrollTop=0;over.scrollTop=0;dialog.focus();
  }
  function close(){
    over.hidden=true;clear(dialog);
    var burst=over.querySelector('.burst');if(burst)burst.remove();
    [roll,$('help'),$('restart')].forEach(function(b){b.tabIndex=0;});
    $('game').removeAttribute('aria-hidden');
  }
  function toast(text){
    clearTimeout(toastTimer);$('toast').textContent=text;$('toast').hidden=false;
    toastTimer=setTimeout(function(){$('toast').hidden=true;},3100);
  }
  function lock(value){
    roll.disabled=value;$('help').disabled=value;$('restart').disabled=value;
  }
  function place(){
    var overlap=s.pos[0]%24===s.pos[1]%24;
    s.pos.forEach(function(p,i){
      var el=$('plane'+i),pt=Art.position(p);
      var shift=overlap?(i?1:-1):0;
      el.style.left=(pt[0]+shift*19)/7+'%';
      el.style.top=(pt[1]+shift*15-2)/7.1+'%';
      el.style.width=(overlap?'9.8':'13.7')+'%';
      el.style.zIndex=i===s.player?'3':'2';
      $('score'+i).textContent=p;
    });
  }
  function status(text){
    $('turn').className=color(s.player);
    $('who').textContent=text||'轮到'+names[s.player];
  }
  function draw(){
    place();status();
    for(var i=0;i<2;i++)document.querySelectorAll('.player')[i].classList.toggle('active',s.player===i);
    $('round').textContent='第 '+(Math.floor(s.turns/2)+1)+' 轮';
    $('record').textContent=s.total?'默契 '+s.same+'/'+s.total+' 题':'默契 0 次';
    $('missions').textContent='任务 '+s.tasks+' 个';
    $('rollText').textContent='掷骰子';
    roll.setAttribute('aria-label',names[s.player]+'掷骰子');
  }
  function start(first){
    s={pos:[0,0],first:first,player:first,turns:0,tasks:0,same:0,total:0,quiz:[],task:[],finished:false};
    close();lock(false);draw();Art.die($('die'),5);$('toast').hidden=true;
    $('viewport').scrollTop=0;
  }
  function restart(){
    show('重新开局？','restart');
    note('这一局的进度和答题记录会清空。');
    btn('重新开局',function(){start(0);},'primary','confirm');
    btn('继续这一局',close,'sub','cancel');
  }
  function rules(){
    show('飞行指南',null,'guide');
    note('两人共用一部手机。'+names[s.first]+'先飞，轮流掷骰，从左下角顺时针飞一圈。先到或越过第 24 格就赢。','intro');
    [['quiz','默契问答','分别作答，选到一样记一次默契。跳过不计分。'],
     ['task','甜蜜任务','两人一起完成，想跳过也可以。'],
     ['boost','顺风加速','再飞 2 格，落地后触发新格子的事件。'],
     ['flag','终点成绩单','抵达后有一道收官题。默契指数按同选题数占作答题数的比例计算。']].forEach(function(row){
        var line=add(dialog,'div','rule');Art.icon(add(line,'canvas'),row[0]);
        var text=add(line,'div');add(text,'b','',row[1]);add(text,'p','',row[2]);
     });
    btn('知道了',close,'primary','gotIt');
  }
  function advance(){
    if(s.finished){report();return;}
    close();s.player=1-s.player;draw();lock(false);
  }
  function ask(final){
    var item=sample('quiz'),first=s.player,second=1-first;
    function choose(player,done){
      show(final?'终点默契题':'默契问答','quiz',color(player));
      note(names[player]+' 来选 · 请另一位先转身','tag');
      note(item[0],'question');
      item.slice(1).forEach(function(opt,i){
        var b=btn(opt,function(){done(i);},'choice','opt'+i);
        b.setAttribute('data-letter','ABC'[i]);
      });
      btn('跳过此题',advance,'sub','skip');
    }
    choose(first,function(a){
      show('请把手机交给'+names[second],faces[second],color(second));
      note(names[first]+' 的答案已藏好。');
      btn('我来答题',function(){
        choose(second,function(b){
          var same=a===b;s.total++;if(same)s.same++;
          show(same?'心有灵犀！':'发现了小不同',same?'quiz':'task','reveal');
          if(same)celebrate();
          note(item[0],'question');
          [first,second].forEach(function(p,i){
            var r=add(dialog,'div','answer '+color(p));
            Art.icon(add(r,'canvas'),faces[p]);add(r,'b','',names[p]);add(r,'span','',item[1+(i?b:a)]);
          });
          note('本局已同选 '+s.same+' / '+s.total+' 题','hint');
          btn(final?'查看成绩单':'继续飞行',advance,'primary','next');
        });
      },'primary','pass');
    });
  }
  function task(){
    show('甜蜜任务','task','mission');note(names[s.player]+' 发起 · 一起完成','tag');
    note(sample('task'),'question');
    btn('完成啦',function(){s.tasks++;advance();},'primary','done');
    btn('跳过任务',advance,'sub','skip');
  }
  function celebrate(){
    if(reduced)return;
    var last=over.querySelector('.burst');if(last)last.remove();
    var colors=['#ff7885','#fbd853','#74e5c8','#ffba7d','#a6c9ff'];
    var layer=add(over,'div','burst');
    layer.setAttribute('aria-hidden','true');
    for(var i=0;i<25;i++){
      var strip=add(layer,'i');
      strip.style.left=((i*37)%100)+'%';
      strip.style.background=colors[i%5];
      strip.style.animationDelay=((i%7)*0.061)+'s';
      strip.style.animationDuration=(0.95+(i%4)*0.17)+'s';
    }
    setTimeout(function(){layer.remove();},2100);
  }
  function pause(ms){return new Promise(function(resolve){setTimeout(resolve,reduced?20:ms);});}
  async function move(n){
    var active=$('plane'+s.player);
    active.classList.add('moving');
    for(var t=0;t<n && s.pos[s.player]<24;t++){
      s.pos[s.player]++;place();await pause(183);
    }
    active.classList.remove('moving');
  }
  async function play(){
    if(roll.disabled || !over.hidden || s.finished)return;
    lock(true);s.turns++;
    var n=Math.floor(Math.random()*6)+1,die=$('die');
    die.classList.add('spin');$('rollText').textContent='起飞啦';
    for(var i=0;i<5;i++){Art.die(die,1+((n+i)%6));await pause(83);}
    Art.die(die,n);die.classList.remove('spin');
    status(names[s.player]+' 掷出 '+n+' 点');
    $('rollText').textContent='前进 '+n+' 格';await pause(210);
    await move(n);await pause(220);
    if(cells[s.pos[s.player]]==='boost'){
      status('顺风再飞 2 格');await pause(650);await move(2);await pause(240);
    }
    if(s.pos[s.player]===24){
      s.finished=true;status(names[s.player]+' 胜出！');await pause(500);ask(true);return;
    }
    var type=cells[s.pos[s.player]];
    if(type==='quiz')ask(false);
    else if(type==='task')task();
    else advance();
  }
  function summary(){
    var percent=s.total?Math.round(100*s.same/s.total):0;
    var motto=!s.total?['自在飞行家','今天的快乐，不需要打分。']:
      percent===100?['满分同频','每一道选择，都和你想到了一起。']:
      percent>=70?['心有灵犀','还没开口，你就猜到了我的小心思。']:
      percent>=40?['心动搭档','有相同的默契，也有新鲜的惊喜。']:
      ['互补拍档','两种不同的答案，双倍的约会灵感。'];
    var d=new Date();
    return {title:motto[0],line:motto[1],same:s.same,total:s.total,tasks:s.tasks,win:names[s.player],
            turns:s.turns,rate:s.total?percent+'%':'未作答',date:d.getFullYear()+'.'+('0'+(d.getMonth()+1)).slice(-2)+'.'+('0'+d.getDate()).slice(-2)};
  }
  function report(){
    $('record').textContent='默契 '+s.same+'/'+s.total+' 题';
    var data=summary();
    show('双人飞行成绩单',null,'report');
    var pic=add(dialog,'canvas','poster');
    pic.setAttribute('role','img');pic.setAttribute('aria-label',data.win+'获胜，默契指数'+data.rate+'，同选'+data.same+'题，共答'+data.total+'题');
    Art.poster(pic,data);celebrate();
    var group=add(dialog,'div','actions');
    var message=note('海报只展示成绩，不包含具体答案。','caption');
    message.setAttribute('role','status');
    var methods=['share','saveImageToPhotosAlbum','postNote'];
    async function send(type){
      if(sharing)return;
      var method=methods[type];
      if(!ready(method)||!bridge||(type===0&&version<9530)||(type===1&&version<9420)){
        message.textContent='当前环境不支持这项操作，可截图保存上方成绩单。';return;
      }
      sharing=true;
      var buttons=dialog.querySelectorAll('button');
      for(var i=0;i<buttons.length;i++)buttons[i].disabled=true;
      try{
        var png=pic.toDataURL('image/png');
        if(!png || png.indexOf('data:image/png;base64,')!==0)throw new Error('image unavailable');
        if(type===0)await bridge.share({type:'image',image_resource:png});
        if(type===1)await bridge.saveImageToPhotosAlbum({filePath:png});
        if(type===2)await bridge.postNote({title:'我们的心动飞行成绩单',mediaInfo:{image_resources:[{url:png}]}});
        if(type===1)toast('成绩单已保存到相册');
      }catch(err){
        var tip=type===1?'未能保存，请检查相册权限或截图保存。':type===2?'暂未打开笔记编辑器，可先保存图片。':'暂时无法分享，可先保存图片。';
        if(err && +err.errCode===15502)tip='请在小红书全屏打开后分享，或先保存图片。';
        if(err && +err.errCode===15503)tip='分享已达上限，可先保存图片。';
        message.textContent=tip;
      }finally{
        sharing=false;
        for(var j=0;j<buttons.length;j++)buttons[j].disabled=false;
      }
    }
    btn('分享成绩单',function(){send(0);},'primary','share',group);
    btn('保存图片',function(){send(1);},'secondary','save',group);
    var bottom=add(dialog,'div','actions low');
    if(ready('postNote'))btn('发笔记',function(){send(2);},'sub','publish',bottom);
    btn('再来一局',function(){start(1-s.player);},'sub','again',bottom);
  }
  function init(){
    fit();device();
    Art.sky($('sky'));Art.title($('title'));Art.tile($('board'),cells);
    Art.token($('plane0').firstChild,0);Art.token($('plane1').firstChild,1);
    var icons=document.querySelectorAll('[data-art]');
    for(var i=0;i<icons.length;i++)Art.icon(icons[i],icons[i].getAttribute('data-art'));
    if(!window.Decks || !Decks.quiz.length || !Decks.task.length)throw new Error('empty deck');
    roll.addEventListener('click',play);
    $('help').addEventListener('click',rules);
    $('restart').addEventListener('click',restart);
    window.addEventListener('resize',function(){
      fit();clearTimeout(resizeTimer);resizeTimer=setTimeout(device,180);
    });
    document.addEventListener('visibilitychange',function(){if(!document.hidden)device();});
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape' && ($('gotIt')||$('cancel')))close();
    });
    $('game').hidden=false;$('boot').hidden=true;start(0);
  }
  try{init();}catch(e){
    $('game').hidden=true;$('boot').hidden=false;$('loading').textContent='棋盘没有加载完成，请重试。';
  }
}());
