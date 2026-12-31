/* Original flight illustrations. All coordinates are logical design units. */
var Art = (function () {
  'use strict';
  var c;
  var ink='#593934', cream='#fffdf3', red='#ff5e68', blue='#538bec';
  var tau=2*Math.PI;
  function paper(node,w,h,scale){
    node.width=Math.round(w*scale);node.height=Math.round(h*scale);
    c=node.getContext('2d');
    c.scale(node.width/w,node.height/h);c.lineJoin='round';c.lineCap='round';
  }
  function local(x,y,k,a,fn){
    c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);fn();c.restore();
  }
  function paint(p,f,s,t){
    if(f){ c.fillStyle=f;c.fill(p); }
    if(s){ c.strokeStyle=s;c.lineWidth=t||3;c.stroke(p); }
  }
  function path(d,f,s,t){paint(new Path2D(d),f,s,t);}
  function oval(x,y,rx,ry,f,s,t){
    var p=new Path2D();p.ellipse(x,y,rx,ry,0,0,tau);paint(p,f,s,t);
  }
  function box(x,y,w,h,r,f,s,t){
    var p=new Path2D();p.moveTo(x+r,y);
    p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);
    p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath();paint(p,f,s,t);return p;
  }
  function grad(y,h,a,b){
    var g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g;
  }
  function words(txt,x,y,size,col,weight,outline,thick){
    c.textAlign='center';c.textBaseline='middle';
    c.font=(weight||'bold')+' '+size+'px "PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
    if(outline){c.strokeStyle=outline;c.lineWidth=thick;c.strokeText(txt,x,y);}
    if(col){c.fillStyle=col;c.fillText(txt,x,y);}
  }
  function twinkle(x,y,k,fill){
    local(x,y,k,0,function(){
      path('M0 -17 Q1 -2 13 0 Q1 1 0 17 Q-2 2 -13 0 Q-1 -2 0 -17Z',fill||'#fff29c',cream,2);
    });
  }
  function heart(x,y,k,a){
    local(x,y,k,a||0,function(){
      path('M0 -13 C12 -36 40 -17 23 5 Q15 16 0 24 Q-15 16 -23 5 C-40 -17 -12 -36 0 -13Z','#fb5168','#a13d50',3.6);
      path('M-21 -6 Q-20 -15 -13 -14',null,'#ffb6bb',5);
    });
  }
  function star(x,y,k,a){
    local(x,y,k,a||0,function(){
      path('M-5 -23 Q0 -34 6 -22 L11 -12 L23 -10 Q34 -9 25 1 L17 9 L19 20 Q20 31 10 26 L0 20 L-11 26 Q-21 30 -19 18 L-17 8 L-25 0 Q-33 -10 -21 -11 L-11 -12Z','#ffcc3d','#ab6022',3.7);
      path('M-18 -4 L-7 -6 L-2 -15',null,'#fff6b1',4);
    });
  }
  function fast(x,y,k){
    local(x,y,k,0,function(){
      [-12,10].forEach(function(dx){
        local(dx,0,1,0,function(){
          path('M-11 -18 Q-11 -25 -5 -21 L13 -4 Q17 0 13 4 L-5 21 Q-11 25 -11 18 L-11 10 L-3 0 L-11 -10Z','#24b998','#11695f',3.5);
        });
      });
    });
  }
  function cloud(x,y,k,co){
    local(x,y,k,0,function(){
      path('M-74 13 C-89 12 -83 -9 -61 -9 Q-56 -35 -30 -28 C-21 -65 35 -61 42 -21 Q65 -27 70 -7 C96 -10 97 14 81 14Z',co||'#fffefa');
    });
  }
  function face(who,x,y,k,a,pilot){
    local(x,y,k,a,function(){
      var fur=who?'#f6b767':'#fffdf8',ring=who?'#a05634':'#ff9a93';
      if(who){
        [-35,35].forEach(function(n){oval(n,-29,19,19,fur,ink,4); oval(n,-29,10,10,ring);});
      }else{
        path('M-33 -24 C-63 -82 -23 -100 -11 -40 L-6 -23 M5 -30 C5 -101 46 -90 32 -26',fur,ink,4);
        local(-26,-52,1,-0.31,function(){oval(0,0,5,16,'#ffb2b1');});
        local(21,-52,1,0.18,function(){oval(0,0,5,16,'#ffb2b1');});
      }
      path('M-48 8 C-49 -21 -35 -39 0 -39 C34 -39 49 -20 48 8 C53 48 -54 49 -48 8Z',fur,ink,4);
      if(who)oval(0,13,17,13,'#ffe5b4');
      [-1,1].forEach(function(n){
        oval(n*29,14,9,5.7,who?'#f58561':'#ff9da8');
        oval(n*19,3,4.5,6,ink);oval(n*19-1,1,1.4,1.5,'white');
      });
      if(who){oval(0,9,5.5,3.6,ink);path('M0 10 V15 M-6 14 Q-3 19 0 15 Q4 19 7 14',null,ink,2.7);}
      else {path('M-5 10 Q-1 13 5 10 Q5 20 0 20 Q-5 20 -5 10Z','#ff8188',ink,2.5);}
      if(who && pilot){
        path('M-44 -15 Q-1 -40 44 -15',null,ink,11);
        [-17,17].forEach(function(n){
          oval(n,-27,16,13,'#ffcf68',ink,3.3);oval(n,-27,11.7,9,'#6ccada',ink,2.7);
          path('M'+(n-6)+' -27 l6 -5',null,cream,3.6);
        });
      }
      if(!who) {
        local(-34,-29,0.88,-0.36,function(){
          path('M0 0 Q-23 -23 -17 6 Q-15 15 0 4 Q19 16 18 3 Q18 -20 0 0Z',red,ink,3.2);
          oval(0,2,5,5,'#ff7c80',ink,2.7);
        });
      }
    });
  }
  function plane(x,y,k,angle){
    local(x,y,k,angle,function(){
      // scarf trailing behind the cockpit
      path('M-51 -35 C-102 -20 -115 -67 -164 -41 L-148 -35 L-159 -20 C-114 -44 -101 1 -43 -15Z','#ff6465',ink,4);
      path('M-87 -23 L-81 -36 M-103 -30 L-97 -42',null,'#fff0c9',5);
      path('M-106 -6 L-127 -64 Q-135 -78 -162 -68 Q-169 -65 -161 -47 L-147 4Z','#fa514a',ink,5);
      path('M-154 -52 L-131 -56',null,cream,7);
      path('M-121 -3 Q-102 -23 81 -24 Q122 -23 129 13 L34 54Z','#9e4641',ink,5);
      face(0,-52,-53,1.05,-0.08,true);face(1,41,-62,1.1,0.05,true);
      path('M82 -18 Q92 -72 110 -62 Q135 -52 131 -8Z','#acf3ff',ink,4);
      path('M108 -53 Q118 -48 120 -38',null,'white',5);
      // wheels
      path('M36 53 L46 89 M79 42 L49 89',null,ink,8);
      oval(48,89,19,18,'#435778',ink,5);oval(48,89,8,8,cream,ink,3);
      oval(-94,37,10,10,'#435778',ink,4);
      // painted hull and wing
      path('M-158 -5 Q-162 -21 -130 -19 Q-19 -8 81 -23 Q114 -28 137 -9 L137 37 Q111 80 19 68 C-40 62 -68 37 -128 17 Q-157 7 -158 -5Z',grad(-18,90,'#ff8964','#f2464e'),ink,5);
      path('M-132 0 Q-9 28 117 -6 L115 17 Q-21 46 -132 0Z','#ffdb6b');
      path('M-144 -9 L-104 -5 M75 -12 L96 -14',null,'#ffdac7',5);
      path('M-136 -2 L-181 11 Q-202 20 -175 26 L-104 16 Q-78 11 -108 1Z','#ffbf48',ink,4);
      path('M-12 29 Q-36 30 -101 81 Q-123 100 -75 98 L19 75 Q48 67 56 45 Q59 27 -12 29Z','#ffb437',ink,5);
      path('M-99 87 Q-48 46 -9 40 L33 41',null,'#ffe999',7);
      path('M-64 62 L-37 86 M-49 53 L-22 82',null,'#fff7d6',7);
      // nose and propeller
      path('M101 -25 Q132 -24 145 -12 Q151 20 139 45 L106 57 Q119 6 101 -25Z','#ffcd51',ink,4);
      path('M137 -9 Q169 -8 165 20 Q161 37 138 39 Q144 15 137 -9Z',cream,ink,4);
      local(162,14,1,0.24,function(){
        oval(0,-31,9,38,'#b8e1e8',ink,4);oval(0,33,9,39,'#b8e1e8',ink,4);
        oval(0,0,13,14,'#ff7264',ink,4);
      });
      path('M175 -49 Q196 -27 193 -6 M145 77 Q168 62 173 46',null,'#fff',5);
      [-75,-30,16,64].forEach(function(n){oval(n,-16-Math.max(n,0)*0.085,10,7,n>0?'#f6b767':cream,ink,3.4);});
      heart(77,23,0.64,0);
    });
  }
  function scene(){
    c.fillStyle=grad(103,493,'#65cffb','#dff9ff');c.fillRect(100,100,500,500);
    // distant arch, sky and vapour trails
    ['#ff8e91','#ffcf75','#fff69d','#85ebca'].forEach(function(f,i){
      c.beginPath();c.arc(148,330,154-i*14,Math.PI,2*tau);c.strokeStyle=f;c.lineWidth=14;c.stroke();
    });
    cloud(176,261,1.2);cloud(544,223,1.05);cloud(537,365,1.38,'#dfffff');
    cloud(130,423,1.28);cloud(218,450,1.32);cloud(392,487,1.7);cloud(555,421,1.38);
    c.fillStyle=cream;c.fillRect(100,492,500,110);
    c.save();c.setLineDash([6,12]);path('M70 368 Q225 405 193 336 C168 295 102 386 302 409',null,cream,5);c.restore();
    // rolling island below the clouds
    path('M96 473 Q172 410 306 502 Q385 542 510 447 Q575 411 615 445 L615 613 L96 613Z','#82dec2','#53b697',3);
    path('M86 538 Q169 456 334 519 Q526 467 619 487 L619 618 L86 618Z','#c0ec90','#82c783',4);
    path('M86 582 Q265 494 394 543 Q539 464 614 541 L614 616 L87 616Z','#a2df7f');
    [ [151,484,1],[185,500,0.7],[535,480,1.1],[501,485,0.6],[560,494,0.64] ].forEach(function(p){
      local(p[0],p[1],p[2],0,function(){
        path('M0 4 V-22',null,'#766846',5);oval(0,-33,13,23,'#56c093','#34846d',3);
        oval(-3,-43,3,5,'#b0eb99');
      });
    });
    [[204,535],[460,538],[152,516],[515,512],[493,554],[187,551],[300,552]].forEach(function(p){
      for(var i=0;i<5;i++)oval(p[0]+Math.sin(i*tau/5)*6,p[1]+Math.cos(i*tau/5)*6,4.1,4.1,cream);
      oval(p[0],p[1],3.8,3.8,'#ffb340');
    });
    heart(378,175,0.96,0.22);heart(430,148,0.46,0.4);
    twinkle(216,196,1.25);twinkle(472,222,1.15);twinkle(521,154,0.76);twinkle(228,408,0.9);
    plane(349,331,1.03,-0.12);
  }
  function flag(x,y,k){
    local(x,y,k,-0.12,function(){
      path('M-17 24 V-23',null,ink,5);
      path('M-15 -21 Q-3 -25 7 -19 Q15 -15 25 -19 L25 6 Q14 10 7 6 Q-4 0 -15 4Z',cream,ink,3);
      path('M-15 -21 L-1 -22 V-9 L-15 -8Z M-1 -9 L12 -5 L12 8 L-1 3Z M12 -17 L25 -19 V-6 L12 -5Z',ink);
    });
  }
  function position(i) {
    var n=i%24;
    return [62+96*(n<6?0:n<12?n-6:n<18?6:24-n),62+96*(n<6?6-n:n<12?0:n<18?n-12:6)];
  }
  function tile(node,types){
    paper(node,700,710,1.42);
    box(4,11,692,694,47,'#60afc0','#325470',6);
    box(4,4,692,692,47,'#fffbee','#325470',6);
    box(9,9,682,682,42,'#fceac9');
    c.save();c.clip(box(110,110,480,480,22,'#9be5f8'));scene();c.restore();
    box(110,110,480,480,22,null,'#498099',4);
    var paintbox={
      start:['#fff8ec','#e6b874','#955840'],quiz:['#ffb8c8','#f37e94','#b34860'],
      task:['#ffe392','#ffb638','#ac6624'],boost:['#a3f2d7','#5ed4b2','#267e77'],
      step:['#fffef9','#c5e4ef','#577491']
    };
    types.forEach(function(type,i){
      var pt=position(i),col=paintbox[type];
      local(pt[0],pt[1],1,0,function(){
        box(-45,-43,90,89,18,col[1],col[2],4);
        box(-45,-45,90,83,18,col[0],col[2],4);
        path('M-36 -25 Q-36 -37 -22 -37 L19 -37',null,'rgba(255,255,255,.72)',4.5);
        if(type==='start')flag(0,-4,1.2);
        if(type==='quiz')heart(0,-3,1.06,-0.11);
        if(type==='task')star(0,-4,1,-0.15);
        if(type==='boost')fast(0,-4,1.08);
        if(type==='step'){
          local(0,-4,1,Math.floor(i/6)*Math.PI/2,function(){
            path('M0 18 L0 -18 M-17 -1 L0 -18 L17 -1',null,'#79a8c4',11);
          });
        }
      });
    });
  }
  function token(node,who){
    paper(node,100,100,1.8);
    local(50,52,1,0,function(){
      var d='M-8 -16 Q0 -58 27 -38 Q41 -28 23 -4 L29 22 L20 30 L2 15 L-14 28 L-11 35 L-18 40 L-39 21 L-34 14 L-25 16 L-19 4 L-40 -11 L-34 -21Z';
      path(d,null,'#fff',12);
      path(d,who?blue:red,ink,4);
      path('M-23 14 L-8 -14 M5 13 L23 -4',null,ink,3);
      oval(12,-22,10,10,'#d9ffff',ink,3);
      path('M-6 -2 L2 -10',null,'#fff',5);
      path('M17 16 L24 10 M-26 -17 L-21 -10',null,cream,4);
    });
  }
  function die(node,n){
    paper(node,100,100,1.6);
    local(50,49,0.94,-0.19,function(){
      box(-42,-40,84,86,18,'#ffd3bd',ink,5);
      box(-42,-46,84,81,18,cream,ink,5);
      var points=[[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]][n-1];
      points.forEach(function(i){oval((i%3-1)*22,(Math.floor(i/3)-1)*21-5,n===1?12:7,n===1?12:7,n===1||i===4?red:ink);});
    });
  }
  function logo(x,y,k){
    local(x,y,k,0,function(){
      [-1,1].forEach(function(s){
        c.save(); c.scale(s,1);
        path('M-171 -9 Q-204 -42 -244 -39 Q-247 -18 -225 -10 Q-234 7 -211 12 Q-215 29 -170 26Z',cream,ink,5);
        path('M-223 -10 L-202 -6 M-211 12 L-193 12',null,'#e8c8a6',4);
        c.restore();
      });
      var txt='心动飞行棋';
      [[10,ink,18],[2,ink,17],[2,cream,13],[1,'#ab363d',3],[0,null,0]].forEach(function(t){
        for(var i=0;i<5;i++){
          local((i-2)*73,Math.abs(i-2)*6+t[0]-4,1,(i-2)*0.08,function(){
            var fill=i<2?'#fb5067':'#f58b25';
            words(txt[i],0,0,72,t[1]?null:fill,'900',t[1]||fill,t[2]||3.6);
          });
        }
      });
      twinkle(-203,-53,0.83,'#ffcf38');twinkle(215,27,0.74,'#ffcf38');
    });
  }
  function icon(node,id){
    paper(node,100,100,1.6);
    if(id==='quiz')heart(50,50,1.55,-0.1);
    if(id==='boost')fast(50,50,1.54);
    if(id==='task')star(50,50,1.5,-0.1);
    if(id==='flag')flag(46,53,1.65);
    if(id==='bunny'||id==='bear'){
      var bear=id==='bear';face(bear,50,bear?54:66,bear?0.88:0.79,bear?0.08:-0.09,bear);
    }
    if(id==='restart'){
      path('M25 36 A31 31 0 1 1 21 62 M25 15 L23 38 L46 37',null,ink,10);
    }
    if(id==='help'){
      path('M29 34 C27 4 79 5 71 36 C68 48 49 46 49 60',null,ink,11);oval(49,80,6.8,6.8,ink);
    }
  }
  function title(node){paper(node,512,144,1.6);logo(256,69,1);}
  function sky(node){
    paper(node,480,920,1.75);
    cloud(24,132,1.18);cloud(476,89,0.92);cloud(452,275,1.1,'#e9fbff');
    cloud(15,362,1.2,'#ebfdff');cloud(-32,726,1.65);cloud(488,688,1.35);
    cloud(265,891,2.4);cloud(40,882,2.4);cloud(460,849,2.1);
    c.fillStyle='#fffefa';c.fillRect(0,883,480,37);
    path('M0 838 Q72 861 154 920 H0Z M480 821 Q374 844 320 920 H480Z','#aaeacc');
    path('M0 860 Q118 860 214 920 H0Z M480 872 Q406 871 364 920 H480Z','#c6ef9a');
    c.save();c.setLineDash([5,9]);path('M-6 52 Q74 12 115 64 M349 41 Q464 81 487 -30 M-7 807 Q74 831 48 785 Q19 751 25 805 Q38 853 152 854 M418 798 Q481 801 486 731',null,'#fff',3);c.restore();
    [[60,200],[383,130],[445,42],[39,681],[64,764],[420,740],[388,870],[93,74],[434,493],[102,862]].forEach(function(p){twinkle(p[0],p[1],0.7,'#ffd951');});
    heart(40,857,0.45,-0.35);heart(430,819,0.46,0.4);
  }
  function poster(node,r){
    paper(node,540,720,2);
    c.fillStyle=grad(0,720,'#7cd5ff','#dffcff');c.fillRect(0,0,540,720);
    cloud(510,105,1);cloud(28,144,1.05);cloud(462,254,1.5);cloud(95,244,1.3);cloud(300,213,1.65);
    logo(270,51,0.64);
    box(32,209,476,479,32,'#70b4c7',ink,3.5);
    box(32,202,476,478,32,'#fffbed',ink,3.5);
    plane(269,190,0.72,-0.1);
    heart(101,141,0.85,-0.32);heart(393,114,0.5,0.1);twinkle(459,162,1.15);star(69,229,0.6,0.2);
    words('双 人 飞 行 成 绩 单',270,302,21,'#85563b');
    words(r.title,270,365,47,'#f65365','900','#f65365',1.6);
    words(r.line,270,418,19,ink);
    c.save();c.setLineDash([5,7]);path('M64 454H476 M64 558H476',null,'#e0c5a6',2);c.restore();
    [r.rate,r.same+'/'+r.total,r.turns+' 次'].forEach(function(v,i){
      words(v,124+i*146,490,30,ink);
      words(['默契指数','同选 / 作答','掷骰次数'][i],124+i*146,530,16,'#826255','500');
    });
    face(0,91,603,0.48,-0.09,false);face(1,449,600,0.5,0.09,true);
    words(r.win+' 率先抵达  ·  完成 '+r.tasks+' 个任务',270,601,18,ink);
    words(r.date+'   /   双人航班  0520',270,648,17,'#936a51','500');
  }
  return {tile:tile,position:position,token:token,die:die,icon:icon,sky:sky,title:title,poster:poster};
}());
