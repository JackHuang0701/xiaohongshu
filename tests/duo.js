'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const context={};
for(const file of ['decks','duo'])vm.runInNewContext(fs.readFileSync(__dirname+'/../game/'+file+'.js','utf8'),context);
const {Duo,Decks}=context;
assert.equal(new Set(Decks.duoTask).size,24);
const winners=[0,0];
for(let seed=1000;seed<=9999;seed++){
  const code=Duo.roomCode(seed);
  assert.ok(Duo.validCode(code));
  const a=Duo.room(code,0,Decks), b=Duo.room(code,1,Decks);
  assert.equal(a.first,b.first);
  assert.deepEqual(a.rolls,b.rolls);
  assert.deepEqual(a.questions,b.questions);
  assert.deepEqual(a.missions,b.missions);
  assert.equal(new Set(a.questions).size,5);
  assert.equal(new Set(a.missions).size,3);
  const pos=[0,0];
  let quizzes=0,tasks=0;
  for(const [turn,n] of a.rolls.entries()){
    assert.ok(Number.isInteger(n)&&n>=1&&n<=6);
    const p=(turn+a.first)%2;
    pos[p]+=n;
    if(Duo.cells[pos[p]]==='boost')pos[p]+=2;
    if(pos[p]>=24){assert.equal(turn,a.rolls.length-1);quizzes++;winners[p]++;}
    if(Duo.cells[pos[p]]==='quiz')quizzes++;
    if(Duo.cells[pos[p]]==='task')tasks++;
  }
  assert.equal(quizzes,5);assert.equal(tasks,3);
}
assert.equal(winners[0]+winners[1],9000);
console.log('9,000 room codes passed. Wins by seat:',winners);
for(const seed of [1000,1234,5002,9999]){
  const code=Duo.roomCode(seed);
  const seen=new Set();
  for(let seat=0;seat<=1;seat++){
    for(let n=0;n<8192;n++){
      const answers=[11,9,7,5,3].map(k=>(n>>k)&3),tasks=[2,1,0].map(k=>Boolean((n>>k)&1));
      const ticket=Duo.encode(code,seat,answers,tasks);
      assert.ok(!seen.has(ticket));seen.add(ticket);
      assert.ok(/^[1-9][0-9]{4}$/.test(ticket));
      assert.equal(Duo.decode(code,1-seat,ticket),null);
      assert.equal(Duo.decode(code,seat,code),null);
      const actual=Duo.decode(code,seat,ticket);
      assert.deepEqual([...actual.answers],answers);assert.deepEqual([...actual.tasks],tasks);
      if(n%109===0){
        for(let i=0;i<5;i++)for(let d=0;d<10;d++){
          if(String(d)===ticket[i])continue;
          const wrong=ticket.slice(0,i)+d+ticket.slice(i+1);
          assert.equal(Duo.decode(code,seat,wrong),null);
        }
      }
    }
  }
}
const mixed={answers:[0,1,2,3,1],tasks:[true,false,true]};
const other={answers:[0,1,1,1,3],tasks:[true,true,false]};
assert.deepEqual({...Duo.compare(mixed,other)},{same:2,total:3,tasks:1});
assert.deepEqual(Duo.compare(other,mixed),Duo.compare(mixed,other));
assert.equal(Duo.compare(mixed,{answers:[3,3,3,3,3],tasks:[]}).total,0);
console.log('All score combinations, seat checks, sampled typing errors and skip logic passed.');
