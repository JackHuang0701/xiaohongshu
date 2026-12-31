(function () {
  'use strict';
  var $=function(id){return document.getElementById(id);};
  var names=['桃桃兔','奶糖熊'], faces=['bunny','bear'];
  var cells=Duo.cells;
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
    dialog.onkeydown=null;clear(dialog);dialog.className=cls||'';over.hidden=false;
    $('game').setAttribute('aria-hidden','true');
    $('lobby').querySelectorAll('button').forEach(function(b){b.tabIndex=-1;});
    [roll,$('help'),$('restart')].forEach(function(b){b.tabIndex=-1;});
    if(art)Art.icon(add(dialog,'canvas','badge'),art);
    add(dialog,'h2','',title).id='dialogTitle';
    dialog.scrollTop=0;over.scrollTop=0;dialog.focus();
  }
  function close(){
    over.hidden=true;dialog.onkeydown=null;clear(dialog);
    var burst=over.querySelector('.burst');if(burst)burst.remove();
    [roll,$('help'),$('restart')].forEach(function(b){b.tabIndex=0;});
    $('game').removeAttribute('aria-hidden');
    $('lobby').querySelectorAll('button').forEach(function(b){b.tabIndex=0;});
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
    roll.classList.remove('other');
    if(pair)pairedDraw();
  }
  function start(first){
    $('lobby').hidden=true;$('log').hidden=false;roll.hidden=false;
    $('game').classList.remove('home');
    $('restart').setAttribute('aria-label','退出或重新开局');
    s={pos:[0,0],first:first,player:first,turns:0,tasks:0,same:0,total:0,quiz:[],task:[],finished:false};
    close();lock(false);draw();Art.die($('die'),5);$('toast').hidden=true;
    $('viewport').scrollTop=0;
  }
  function restart(){
    if(!$('lobby').hidden){how();return;}
    if(pair){leave(close);return;}
    show('重新开局？','restart');
    note('这一局的进度和答题记录会清空。');
    btn('重新开局',function(){start(0);},'primary','confirm');
    btn('返回首页',lobby,'sub','home');btn('继续这一局',close,'sub','cancel');
  }
  function rules(){
    if(!$('lobby').hidden){how();return;}
    show('飞行指南',null,'guide');
    note((pair?pairHelp():'两人共用一部手机。')+names[s.first]+'先飞，轮流掷骰，从左下角顺时针飞一圈。先到或越过第 24 格就赢。','intro');
    [['quiz','默契问答','分别作答，选到一样记一次默契。跳过不计分。'],
     ['task','甜蜜任务','两人都完成记一次，也可以跳过。'],
     ['boost','顺风加速','再飞 2 格，落地后触发新格子的事件。'],
     ['flag','终点成绩单','抵达后有一道收官题。默契指数按同选题数占作答题数的比例计算。']].forEach(function(row){
        var line=add(dialog,'div','rule');Art.icon(add(line,'canvas'),row[0]);
        var text=add(line,'div');add(text,'b','',row[1]);add(text,'p','',row[2]);
     });
    btn('知道了',close,'primary','gotIt');
  }
  function advance(){
    if(s.finished){report();return;}
    close();s.player=1-s.player;lock(false);draw();
  }
  function ask(final){
    if(pair){duoQuiz(final);return;}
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
    if(pair){duoTask();return;}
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
  async function play(automatic){
    if((roll.disabled && automatic!==true) || !over.hidden || s.finished)return;
    lock(true);s.turns++;
    var n=pair?pair.rolls[s.turns-1]:Math.floor(Math.random()*6)+1,die=$('die');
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
    if(!pair)$('record').textContent='默契 '+s.same+'/'+s.total+' 题';
    var data=summary();
    if(pair)data.date='双机默契挑战';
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
    if(pair)btn('对答案',recap,'sub','review',bottom);
    btn(pair?'返回首页':'再来一局',pair?lobby:function(){start(1-s.player);},'sub','again',bottom);
    if(!pair)btn('返回首页',lobby,'sub','home',bottom);
  }
  var pair=null;
  function lobby(){
    pair=null;start(0);
    $('game').classList.add('home');
    roll.hidden=true;$('log').hidden=true;$('lobby').hidden=false;
    $('log').classList.remove('connected');
    $('who').textContent='两部手机 · 一起飞';
    document.querySelectorAll('.player').forEach(function(el){
      el.classList.remove('active','mine');
    });
  }
  function markSeat(){
    $('log').classList.add('connected');
    document.querySelectorAll('.player').forEach(function(el,i){
      el.classList.toggle('mine',pair.me===i);
    });
    var other=s.player!==pair.me;
    roll.classList.toggle('other',other);
    $('round').textContent='局号 '+pair.code;
    $('record').textContent='答题 '+pair.answers.length+'/5';
    $('missions').textContent='任务 '+pair.tasks.length+'/3';
    return other;
  }
  function leave(back){
    show('退出双人局？','restart');
    note('退出后，本机的进度和答案会清空。','hint');
    btn('退出并返回首页',lobby,'primary','confirm');
    btn('继续这一局',back,'sub','cancel');
  }
  function steps(lines){
    lines.forEach(function(line,i){
      var el=add(dialog,'div','guide-step');add(el,'b','',String(i+1));add(el,'span','',line);
    });
  }
  function keypad(length,onSubmit){
    var digits='',entry=add(dialog,'div','entry');
    entry.setAttribute('aria-live','polite');
    var error=note('','error');error.setAttribute('role','status');
    var pad=add(dialog,'div','pad');
    function paint(){
      clear(entry);
      for(var j=0;j<length;j++)add(entry,'span',j===digits.length?'cursor':'',digits.charAt(j));
      $('check').disabled=digits.length!==length;
    }
    function key(d){
      if(digits.length<length){digits+=d;error.textContent='';paint();}
    }
    function remove(){digits=digits.slice(0,-1);error.textContent='';paint();}
    function submit(){
      if(digits.length===length){
        $('check').disabled=true;
        onSubmit(digits,function(fail){
          if(!dialog.contains(entry))return;
          digits='';error.textContent=fail;paint();
        });
      }
    }
    for(var i=1;i<=9;i++)btn(String(i),key.bind(null,String(i)),'num','key'+i,pad);
    btn('退格',remove,'aux','erase',pad);
    btn('0',key.bind(null,'0'),'num','key0',pad);
    btn('确定',submit,'ok','check',pad);
    paint();
    dialog.onkeydown=function(e){
      if(!dialog.contains(entry))return;
      if(/^[0-9]$/.test(e.key))key(e.key);
      else if(e.key==='Backspace')remove();
      else if(e.key==='Enter' && e.target===dialog)submit();
      else return;
      e.preventDefault();
    };
  }
  function how(){
    show('两部手机怎么玩？',null,'guide');
    steps(['一人创建双人局，另一人在自己的手机上输入 5 位开局码。','轮到你就掷骰，搭档的回合会自动演示。各自答 5 道题、做 3 个任务，途中不用对码。','到终点后，互相告诉对方自己的 5 位结算码。输入一次就能对答案、看成绩。']);
    note('两端离线运行，进度可以不同。请保持页面打开。','small');
    btn('知道了',close,'primary','gotIt');
  }
  function pairHelp(){
    return '我是'+names[pair.me]+'，局号 '+pair.code+'。搭档回合按本机路线自动演示，终点再交换结算码。';
  }
  function host(){
    seats(Duo.roomCode(1000+Math.floor(Math.random()*9000)),0);
  }
  function join(){
    show('输入开局码');
    note('填入桃桃兔手机上的 5 位数字','small');
    keypad(5,function(code,fail){
      if(!Duo.validCode(code)){fail('开局码有误，请核对 5 位数字');return;}
      seats(code,1);
    });
    btn('返回',close,'sub','cancel');
  }
  function seats(code,me){
    var plan=Duo.room(code,me,Decks);
    show('我是'+names[me],faces[me],color(me));
    note(me?'确认两边开局码一致':'把开局码告诉奶糖熊','small');
    note(code,'deckCode').id='code';
    if(!me)note('请搭档在另一部手机点「输入开局码」。','small');
    note(names[plan.first]+'先飞，搭档回合自动演示。各自答 5 道题、做 3 个任务，终点只交换一次结算码。','instructions');
    note('离线双机 · 不会实时读取对方操作','small');
    btn('准备好了',function(){pair=plan;start(pair.first);},'primary','ready');
    btn('返回',me?join:close,'sub','cancel');
  }
  function pairedDraw(){
    var other=markSeat();
    $('who').textContent=other?names[s.player]+'的回合':'轮到我啦';
    $('rollText').textContent=other?'自动演示':'掷骰子';
    roll.setAttribute('aria-label',other?'本机自动演示搭档回合':'掷骰子');
    if(other){
      // No message is sent. The other player's roll is replayed locally.
      lock(true);
      var currentGame=s;
      setTimeout(function(){
        if(currentGame===s && !s.finished && over.hidden)play(true);
      },reduced?50:900);
    }
  }
  function duoQuiz(final){
    var count=pair.answers.length;
    show(final?'终点默契题':'默契问答','quiz',color(pair.me));
    note(names[pair.me]+' · 第 '+(count+1)+' / 5 题','tag');
    var item=pair.questions[count];
    note(item[0],'question');
    function record(value){
      pair.answers.push(value);
      if(final){
        $('record').textContent='答题 5/5';
        $('round').textContent='本局结束';
        $('rollText').textContent='已抵达';
        settle();
      }else advance();
    }
    item.slice(1).forEach(function(opt,i){
      var b=btn(opt,function(){record(i);},'choice','opt'+i);
      b.setAttribute('data-letter','ABC'[i]);
    });
    note(final?'选完就能拿到你的结算码':'答案留在本机，到终点一起揭晓','small');
    btn('跳过此题',function(){record(3);},'sub','skip');
  }
  function duoTask(){
    show('甜蜜任务','task','mission');
    note('第 '+(pair.tasks.length+1)+' / 3 个任务','tag');
    note(pair.missions[pair.tasks.length],'question');
    note('先自己完成，终点再聊。双方完成才计分。','small');
    btn('我完成了',function(){pair.tasks.push(true);advance();},'primary','done');
    btn('跳过任务',function(){pair.tasks.push(false);advance();},'sub','skip');
  }
  function settle(){
    var me=pair.me,partner=1-me;
    var ticket=Duo.encode(pair.code,me,pair.answers,pair.tasks);
    pair.ticket=ticket;
    show('抵达终点，一起对答案',null,'settle');
    note('局号 '+pair.code+' · '+names[s.player]+'先抵达','small');
    var panel=add(dialog,'div','deckCode');
    add(panel,'small','','我的结算码 · 只告诉'+names[partner]);
    add(panel,'span','',ticket).id='ticket';
    note('请输入'+names[partner]+'的 5 位结算码','inputHint');
    keypad(5,function(number,fail){
      if(number===ticket){fail('这是你自己的码，请输入搭档的码');return;}
      if(number===pair.code){fail('这是开局码，请输入搭档的结算码');return;}
      var peer=Duo.decode(pair.code,partner,number);
      if(!peer){fail('结算码有误，请核对局号和数字');return;}
      pair.peer=peer;
      var result=Duo.compare(pair,peer);
      s.same=result.same;s.tasks=result.tasks;s.total=result.total;
      recap();celebrate();
    });
    note('结算码包含选择记录，请勿公开。','small');
    if(pair.peer)btn('返回对答案',recap,'sub','back');
    btn('退出本局',function(){leave(settle);},'sub','quit');
  }
  function recap(){
    show('我们的默契清单',null,'recap');
    var both=pair.me?[pair.peer,pair]:[pair,pair.peer];
    var summaryBox=add(dialog,'div','totalLine');
    add(summaryBox,'b','',s.total?'默契 '+Math.round(s.same/s.total*100)+'%':'未作答');
    add(summaryBox,'span','','同选 '+s.same+'/'+s.total+' 题 · 任务 '+s.tasks+'/3');
    note('我的结算码 '+pair.ticket,'ownTicket');
    var tabs=add(dialog,'div','tabs');
    var detail=add(dialog,'div','detail');
    function reveal(i){
      clear(detail);
      for(var j=0;j<tabs.children.length;j++)tabs.children[j].setAttribute('aria-pressed',String(i===j));
      if(i===5){
        pair.missions.forEach(function(task,k){
          var ok=both[0].tasks[k] && both[1].tasks[k];
          var item=add(detail,'div','taskLine');
          add(item,'b',ok?'yes':'no',ok?'完成':'跳过');
          add(item,'span','',task);
        });
        return;
      }
      var answers=[both[0].answers[i],both[1].answers[i]],skip=answers.indexOf(3)>=0;
      var item=pair.questions[i];
      add(detail,'p','prompt',item[0]);
      if(skip){
        add(detail,'p','skipText','有一方跳过，此题不计分，双方选择均隐藏。');
        return;
      }
      answers.forEach(function(a,p){
        var row=add(detail,'div','answer '+color(p));
        Art.icon(add(row,'canvas'),faces[p]);
        add(row,'b','',names[p]);add(row,'span','',item[1+a]);
      });
      add(detail,'p',answers[0]===answers[1]?'yes':'no',answers[0]===answers[1]?'心有灵犀！':'这次选得不一样');
    }
    pair.questions.forEach(function(item,i){
      var b=btn(String(i+1),function(){reveal(i);},'tab','tab'+i,tabs);
      b.setAttribute('aria-label','查看第 '+(i+1)+' 题');
    });
    btn('任务',function(){reveal(5);},'tab','tab5',tabs);
    reveal(0);
    btn('查看成绩单',report,'primary','next');
    btn('重新输入搭档的码',settle,'sub','correct');
  }
  function init(){
    fit();device();
    Art.sky($('sky'));Art.title($('title'));Art.tile($('board'),cells);
    Art.token($('plane0').firstChild,0);Art.token($('plane1').firstChild,1);
    var icons=document.querySelectorAll('[data-art]');
    for(var i=0;i<icons.length;i++)Art.icon(icons[i],icons[i].getAttribute('data-art'));
    if(!window.Decks || !Decks.quiz.length || !Decks.task.length)throw new Error('empty deck');
    roll.addEventListener('click',function(){play(false);});
    $('create').addEventListener('click',host);
    $('join').addEventListener('click',join);
    $('how').addEventListener('click',how);
    $('local').addEventListener('click',function(){pair=null;start(0);});
    $('help').addEventListener('click',rules);
    $('restart').addEventListener('click',restart);
    window.addEventListener('resize',function(){
      fit();clearTimeout(resizeTimer);resizeTimer=setTimeout(device,180);
    });
    document.addEventListener('visibilitychange',function(){if(!document.hidden)device();});
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape' && ($('gotIt')||$('cancel')))($('gotIt')||$('cancel')).click();
    });
    $('game').hidden=false;$('boot').hidden=true;lobby();
  }
  try{init();}catch(e){
    $('game').hidden=true;$('boot').hidden=false;$('loading').textContent='棋盘没有加载完成，请重试。';
  }
}());
