/* Small, deterministic offline game plan and end-of-game score exchange. */
var Duo = (function () {
  'use strict';
  var cells=['start','step','quiz','task','boost','quiz','step','task','quiz','step','boost','quiz',
             'step','task','quiz','boost','task','quiz','step','task','quiz','step','boost','quiz'];

  function randomFor(code,stream){
    var x=(Number(code)*7919+stream*65537)%2147483647;
    return function(){x=x*48271%2147483647;return x/2147483647;};
  }
  function pick(code,items,n,stream){
    var rand=randomFor(code,stream),deck=items.slice();
    for(var i=deck.length-1;i>0;i--){
      var j=Math.floor(rand()*(i+1)),tmp=deck[i];deck[i]=deck[j];deck[j]=tmp;
    }
    return deck.slice(0,n);
  }
  // Sample complete routes, preserving the tile effects and 24-step finish.
  // Four heart landings plus the final question, and exactly three stars.
  function plan(code){
    var rand=randomFor(code,11);
    for(var attempt=0;attempt<1024;attempt++){
      var rolls=[],pos=[0,0],q=0,t=0;
      for(var turn=0;turn<16;turn++){
        var p=turn%2,n=1+Math.floor(rand()*6);
        rolls.push(n);
        pos[p]+=n;
        if(cells[pos[p]]==='boost')pos[p]+=2;
        if(pos[p]>=24){
          if(q===4 && t===3 && rolls.length>=10)return rolls;
          break;
        }
        if(cells[pos[p]]==='quiz')q++;
        if(cells[pos[p]]==='task')t++;
        if(q>4 || t>3)break;
      }
    }
    throw new Error('No route for this board');
  }
  function room(code,me,decks){
    return {code:code,me:me,first:randomFor(code,23)()<0.5?0:1,rolls:plan(code),questions:pick(code,decks.quiz,5,17),
      missions:pick(code,decks.duoTask,3,19),answers:[],tasks:[]};
  }
  function digit(four){
    var value=0;
    for(var i=0;i<4;i++)value+=Number(four[i])*(i%2===0?3:1);
    return value%10;
  }
  function roomCode(n){return String(n)+digit(String(n));}
  function validCode(code){return /^[1-9][0-9]{4}$/.test(code) && code[4]===String(digit(code));}

  // Four choices including skip, and three yes/no answers. 4^5 * 2^3 = 8192.
  // The last digit detects typos and distinguishes the two seats from the room code.
  function check(body,code,seat){
    return (digit(body)+1+(Math.floor(Number(code)/10)%4)+5*seat)%10;
  }
  function offset(code){return Math.floor(Number(code)/10)*37%9000;}
  function encode(code,seat,answers,tasks){
    if(answers.length!==5 || tasks.length!==3)throw new Error('Incomplete results');
    var value=0;
    answers.forEach(function(a){value=value*4+a;});
    tasks.forEach(function(done){value=value*2+(done?1:0);});
    var body=String(1000+((value+offset(code))%9000));
    return body+check(body,code,seat);
  }
  function decode(code,seat,ticket){
    if(!/^[1-9][0-9]{4}$/.test(ticket))return null;
    var body=ticket.slice(0,4);
    if(check(body,code,seat)!==Number(ticket[4]))return null;
    var value=(Number(body)-1000+9000-offset(code))%9000;
    if(value>=8192)return null;
    var tasks=[],answers=[];
    for(var i=0;i<3;i++){tasks.unshift(Boolean(value%2));value=Math.floor(value/2);}
    for(var j=0;j<5;j++){answers.unshift(value%4);value=Math.floor(value/4);}
    return {answers:answers,tasks:tasks};
  }
  function compare(a,b){
    var same=0,total=0,tasks=0;
    a.answers.forEach(function(v,i){
      if(v===3 || b.answers[i]===3)return;
      total++;if(v===b.answers[i])same++;
    });
    a.tasks.forEach(function(v,i){if(v && b.tasks[i])tasks++;});
    return {same:same,total:total,tasks:tasks};
  }
  return {cells:cells,roomCode:roomCode,validCode:validCode,room:room,encode:encode,decode:decode,compare:compare};
}());
