// Run with node --test rep.test.js
const {test} = require("node:test");
const assert = require("node:assert/strict");
const Rep = require("./rep.js");

const cards = [
  ["Welche Größen bestimmen das Drehmoment?", "Kraft und senkrechter Hebelarm."],
  ["Wie berechnet man die Dichte?", "Masse geteilt durch Volumen."],
  ["Wie berechnet man die Normalspannung?", "Normalkraft geteilt durch Querschnittsfläche."],
  ["Was bleibt nach plastischer Verformung?", "Nach Entlastung bleibt eine Dehnung zurück."],
].map(([frage,kern],id)=>({id,frage,kern,fach:"Mechanik"}));

test("Unseen cards come first across restarts, including after skipping", () => {
  const deck=Array.from({length:29},(_,id)=>({id,fach:id%2?"CAD":"PIM"}));
  const history={};
  let t=1;
  for(let round=0; round<3; round++){
    const ids=Rep.pick(deck,history,12,["CAD"]);
    assert.equal(new Set(ids).size,12);
    for(const id of ids){
      if(t<=29)assert.equal(history[id],undefined);
      history[id]={seen:t++};
    }
  }
  assert.equal(Object.keys(history).length,29);
  assert.deepEqual(Rep.pick([],{},12),[]);
  assert.equal(Rep.pick(cards,{0:{seen:10},1:{seen:5},2:{seen:12},3:{seen:8}},12)[0],1);
});

test("Same-age candidates include today's subject and recent mistakes",()=>{
  const deck=[...cards,{id:5,fach:"GTE"},{id:6,letzte:"falsch"}];
  assert.deepEqual(new Set(Rep.pick(deck,{},2,["GTE"])),new Set([5,6]));
});

test("Format rotation, distinct options and scoring with real German terms",()=>{
  const formats=[], bank=Rep.index(cards);
  for(let i=0;i<24;i++){
    const c=cards[i%4], q=Rep.makeQuiz(c,bank,formats);
    assert.notEqual(q.type,formats.at(-1));
    formats.push(q.type);
    if(q.type==="kurz")continue;
    assert.equal(new Set(q.options).size,q.options.length);
    assert.ok(q.keys.every(key=>c.kern.includes(key)&&!q.gap.includes(key)));
    assert.ok(q.correct.every(key=>q.options.includes(key)));
    assert.equal(Rep.grade(q,q.correct),"richtig");
    const wrong=q.options.filter(w=>!q.correct.includes(w));
    assert.equal(Rep.grade(q,wrong.slice(0,q.correct.length)),"falsch");
    if(q.type==="mehrfach")assert.equal(Rep.grade(q,[q.correct[0],wrong[0]]),"teilweise");
    if(q.type==="wahr")assert.equal(q.correct[0]==="Richtig",q.keys[0]===q.suggested);
  }
  for(const type of Rep.types)assert.equal(formats.filter(x=>x===type).length,6);
});

test("Fallback for formulas, missing answers and decks without alternatives",()=>{
  for(const kern of ["F = m · a", undefined, "Masse", "123", "$T = 300 K$"]){
    const c={frage:"Gesucht?",kern};
    assert.equal(Rep.makeQuiz(c,Rep.index([c]),["kurz"]).type,"kurz");
  }
  assert.equal(Rep.plain(["[[Mechanik|Kraft]]","**Masse**"]),"Kraft\nMasse");
});

test("Only patch matching questions; never overwrite progress or stale cards",()=>{
  const deck={A:{id:"A",frage:"Alt?",kern:["Kraft","Weg"],box:4,faellig:"2030-01-01"}};
  const item={cardId:"A",vorher:"Alt?",kern:["Kraft","Weg"],frage:"Neu?",box:1};
  const first=Rep.mergeEdits(deck,[],[item,{...item,cardId:"B"},null]);
  assert.equal(first.changed,1);
  assert.deepEqual(Rep.revise(deck.A,first.edits),{...deck.A,frage:"Neu?"});
  assert.equal(deck.A.frage,"Alt?");
  const stale={...deck.A,kern:"Anderer Inhalt"};
  assert.equal(Rep.revise(stale,first.edits),stale);
  assert.equal(Rep.mergeEdits(deck,first.edits,[item]).changed,0);
  const next=Rep.mergeEdits(deck,first.edits,[{...item,vorher:"Neu?",frage:"Noch kürzer?"}]);
  assert.equal(Rep.revise(deck.A,next.edits).frage,"Noch kürzer?");
});

test("Kernfragen: erste Option richtig, Sync behält sie nur bei gleichem Antwortkern",()=>{
  const quiz={frage:"?",optionen:["Ja","Nein","Nie"],warum:"Darum."};
  for(let i=0;i<20;i++){const q=Rep.kernQuiz({quiz});assert.equal(Rep.grade(q,["Ja"]),"richtig");assert.equal(Rep.grade(q,["Nein"]),"falsch");}
  assert.equal(Rep.kernQuiz({quiz:{optionen:["Ja"]}}),null);
  assert.equal(Rep.kernQuiz({}),null);
  const neu={A:{id:"A",kern:"x"},B:{id:"B",kern:"neu"},C:{id:"C",kern:"z"}};
  Rep.keepQuiz(neu,{A:{kern:"x",quiz},B:{kern:"alt",quiz}});
  assert.equal(neu.A.quiz,quiz);assert.equal(neu.B.quiz,undefined);assert.equal(neu.C.quiz,undefined);
});

test("Prüfungsfokus: halbe Runde, keine Dopplung, füllt auf",()=>{
  const deck=Array.from({length:30},(_,id)=>({id,fach:id<10?"GTE":"PIM"})),f=c=>c.fach==="GTE";
  const ids=Rep.pickFocus(deck,{},8,["PIM"],f);
  assert.equal(new Set(ids).size,8);assert.equal(ids.filter(i=>i<10).length,4);
  assert.equal(new Set(Rep.pickFocus(deck.slice(0,9),{},8,[],f)).size,8);
  assert.equal(new Set(Rep.pickFocus(deck.slice(8),{},8,[],f)).size,8);
  assert.equal(Rep.pickFocus([],{},8,[],f).length,0);
});
