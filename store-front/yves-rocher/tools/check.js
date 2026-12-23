// Self-check for the flow runner and the rule-based reader. Run from yves-rocher/: node tools/check.js
const vm=require('vm'),fs=require('fs'),assert=require('assert');
const D=__dirname+'/..';const g={};vm.createContext(g);g.window=g;
for(const f of ['data/feed.js','data/flows.js','assets/js/flow.js'])vm.runInContext(fs.readFileSync(D+'/'+f,'utf8'),g);
const F=g.Flow;
assert.deepStrictEqual(JSON.parse(JSON.stringify(F.parse("brand:[`hydra water`,`pure algue`] && name: != `makyaj temizleme micellar sütü`"))),[{field:'brand',neg:false,values:['hydra water','pure algue']},{field:'name',neg:true,values:['makyaj temizleme micellar sütü']}]);
assert.deepStrictEqual(JSON.parse(JSON.stringify(F.parse('ana_nota:         `çiçeksi `'))),[{field:'ana_nota',neg:false,values:['çiçeksi']}]);
assert.strictEqual(F.parse('title:[Solaire]')[0].field,'name');
assert.strictEqual(F.parse("name:!:[`Ton Eşitleyici`]")[0].neg,true);
const R=g.FLOWS.find(f=>f.title==='cilt_bakim_rutini');
const moist=g.FEED.filter(p=>/Nemlendirici G(ü|e)/.test(p.google_product_category||''));
assert.strictEqual(moist.length,14);
// Path: kuru cilt, Kuruluk & Nemsizlik, 18-24 -> only R03/R01 creams, never Anti-Age Global.
const ans={};const pick=(t)=>{const q=F.next(R,ans);const a=q.answers.find(a=>a.title.includes(t));assert(a,q.title+' / '+t);ans[q.id]=a.id;return q;};
pick('Kuru ve gergin');pick('Kuruluk');let q=pick('Temizlik sonrası');q=pick('18-24');
const got=F.products(moist,R,ans).map(p=>p.brand);
console.log('dry 18-24:',got);assert(got.length&&got.every(b=>!/ANTI-AGE/.test(b)));
// Same with 45+ and aging concern -> Anti-Age Global allowed.
const a2={};const p2=t=>{const q=F.next(R,a2);a2[q.id]=q.answers.find(a=>a.title.includes(t)).id;};
p2('Normal');p2('Yaşlanma');p2('İnce çizgi');p2('45+');
console.log('aging 45+:',F.products(moist,R,a2).map(p=>p.brand+' '+p.primary_routine_code));
// reverse condition: Q261395 shows unless 1237863 picked.
const q5=R.questions.find(q=>q.id===261395);console.log(q5.if,q5.not,F.shows(q5,new Set()),F.shows(q5,new Set([1237863])));
console.log('ok');
{ const h={};vm.createContext(h);h.window=h;
for(const f of ['data/feed.js','data/flows.js','data/campaigns.js','assets/js/flow.js','assets/js/catalog.js','assets/js/brain.js'])vm.runInContext(fs.readFileSync(D+'/'+f,'utf8'),h);
const B=h.Brain,C=h.CATALOG;
const r=t=>JSON.parse(JSON.stringify(B.read(t)));
console.log(r('Nemlendirici arıyorum'));
assert.strictEqual(r('Nemlendirici arıyorum').intent,'moist'); assert.deepStrictEqual(r('Nemlendirici arıyorum').slots,{});
console.log(r('20 yaşındayım, kırışıklık karşıtı krem arıyorum'));
console.log(r('Çiçeksi kokuları sevmiyorum, kendime parfüm'));
console.log(r('Anneme hediye parfüm, çiçeksi sever, odunsu olmasın'));
console.log(r('Bana özel kampanya var mı?').intent, r('Doğum günü kampanyam var mı').intent, r('Şu an hangi kampanyalar var?').intent, r('el kremi').intent, r('kırmızı ruj').intent);
console.log(r('Yağlı his bırakmayan hafif bir krem, cildim karma'));
const pr=(x)=>x.list.map(i=>i.p.brand+' '+i.p.id+' ['+i.why.join('; ')+']');
let m=B.moist({skin:'kuru',concern:'yas',age:20},'kırışıklık karşıtı krem');console.log('20/kuru/yas',pr(m),m.out.map(o=>o.p.brand+': '+o.reason),m.notes);
assert(m.list.every(i=>!/ANTI-AGE|RICHE/.test(i.p.brand)));
m=B.moist({skin:'kuru',concern:'yas',age:50},'');console.log('50',pr(m));
m=B.moist({skin:'hassas',concern:'nem',age:30},'');console.log('hassas',pr(m),m.out.map(o=>o.p.brand+': '+o.reason));
m=B.moist({skin:'karma'},'yağlı his bırakmayan hafif bir krem');console.log('karma free',pr(m).slice(0,3));
console.log('gate',B.ageGate(20),B.ageGate(30),B.ageGate(40),B.ageGate(50));
console.log(B.moistGap({}).q.title,"|",B.moistGap({skin:"kuru",concern:"nem"}).q.title,"|",B.moistGap({skin:"hassas",concern:"nem",detail:1}).q.title,"|",B.moistGap({},new Set(["skin"])).q.title);
let pf=B.perfume({gender:'kadin'},{like:[],dislike:['ciceksi']});console.log('perf',pr(pf).slice(0,4),pf.out.map(o=>o.p.name.slice(0,30)+': '+o.reason));
assert(pf.list.every(i=>!/çiçek/i.test(i.p.ana_nota+i.p.koku_detay)));
console.log(B.factFromAnswer('Cildini gün içinde en çok nasıl hissediyorsun?','Kuru ve gergin'),B.factFromAnswer('Son olarak, yaş aralığını bizimle paylaşır mısın?','25 - 34'),B.factFromAnswer('Cilt bakımına yönelik endişen?','Kuruluk, nemsizlik'));
// "serum" reaches the serum shelf (not the moisturisers), with the same rules; hair serums and serum foundation stay keyword searches.
assert.strictEqual(r('Cildim için serum arıyorum').kind,'serum'); assert.strictEqual(r('kuru cildim için nemlendirici').slots.skin,'kuru'); assert.strictEqual(r('yağlı cildim için serum').slots.skin,'yagli'); assert.strictEqual(r('saç serumu').intent,'keyword'); assert.strictEqual(r('serum fondöten').intent,'keyword');
m=B.moist({skin:'yagli',concern:'yag'},'','serum');console.log('serum yağlı',pr(m));assert(m.list.length&&m.list.every(i=>C.isSerum(i.p)));
m=B.moist({skin:'kuru',concern:'yas',age:20},'','serum');assert(m.list.every(i=>!B.ageGate(20).includes(i.p.primary_routine_code)));
const fq=g.FLOWS.find(f=>f.id===B.RUTIN).questions.find(q=>q.id===261385);console.log(B.matchAnswer(fq,'genelde kuru ve gergin hissediyorum').title);
console.log('ok');
}
// Prompt suggestions follow the search log: the most searched need comes first, and a need searched more often moves up.
{ const k={};vm.createContext(k);k.window=k;vm.runInContext(fs.readFileSync(D+'/assets/js/memory.js','utf8'),k);const M=k.Memory;M.init();
  const before=M.popular(6);console.log('popular',before);assert.strictEqual(before.length,6);assert(/nemlendirici/i.test(before[0]));
  for(let i=0;i<9;i++)M.log({q:'anneme çiçeksi parfüm',mode:'ai',intent:'perfume',n:3});
  assert.strictEqual(M.popular(1)[0],'Anneme çiçeksi parfüm'); }
// Every field a live flow filters on must survive the build, or that answer silently matches nothing.
{ const have=new Set();g.FEED.forEach(p=>Object.keys(p).forEach(k=>have.add(k)));
  const miss=new Set();g.FLOWS.forEach(fl=>fl.questions.forEach(q=>q.answers.forEach(a=>a.filter&&F.parse(a.filter).forEach(c=>have.has(c.field)||miss.add(c.field)))));
  assert.deepStrictEqual([...miss],[],'filter fields missing from data/feed.js: '+[...miss]); console.log('filter fields ok'); }
