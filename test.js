const assert=require('node:assert/strict'),E=require('./engine');
function setup(testing=false){let g=E.create('test','a');let a=E.player('A','a'),b=E.player('B','b');g.players.push(a,b);g.phase='play';g.step=1;g.turn=0;g.testing=testing;g.deck=[];return {g,a,b}}
function c(k,uid,at=[]){return {...E.cards[k],uid,at}}
function act(g,p,type,extra={}){E.action(g,p,{type,...extra})}
function custom(g,p,desc,effect){act(g,p,'testSave',{id:-1,name:'Test Frost',desc,effect,req:[],copies:1});let k=g.catalog.length-1;act(g,p,'testGive',{id:k});return k}
{
 let {g,a,b}=setup(true);custom(g,a,'Discard after use.','apply 3 Frostbite for 3 turns to target');let k=a.hand[0].uid;act(g,a,'play',{card:k,target:b.id});assert.equal(b.statuses.Frostbite.stacks,3);assert.equal(b.statuses.Frostbite.left,3);for(let i=1;i<=3;i++){act(g,a,'end');assert.equal(b.hp,15-i*3);if(i<3)assert.equal(b.statuses.Frostbite.left,3-i);act(g,b,'end')}assert.equal(b.statuses.Frostbite,undefined);console.log('3 Frostbite = 3 damage per turn for 3 turns.');
}
{
 let {g,a,b}=setup(true);custom(g,a,'Discard after use.','apply 2 Incendiary for 2 turns to target');act(g,a,'play',{card:a.hand[0].uid,target:b.id});act(g,a,'end');assert.equal(b.hp,11);assert.equal(b.statuses.Incendiary.stacks,2);act(g,b,'end');act(g,a,'end');assert.equal(b.hp,7);assert.equal(b.statuses.Incendiary,undefined);console.log('Two Incendiary stacks deal 4 per turn for two turns.');
}
{
 let {g,a,b}=setup();a.hand=[c(81,'axe')];act(g,a,'play',{card:'axe',target:b.id});assert.equal(b.hp,12);assert.equal(a.hand[0].uid,'axe');assert.equal(g.discard.length,0);assert.throws(()=>act(g,a,'play',{card:'axe',target:b.id}),/Normal play already used/);console.log('Reusable Diamond Axe retained; normal play limit enforced.');
}
{
 let {g,a,b}=setup();let eligible=E.eligible(b,{true:true,bypass:false,step:g.step});assert.equal(eligible.length,0);b.hand=[c(1,'ref'),c(14,'neg'),c(22,'ex'),c(56,'orb'),c(60,'sub'),c(41,'anti'),c(3,'cells')];assert.deepEqual(E.eligible(b,{true:true,bypass:false,step:g.step}).map(c=>+c.id),[1,14,22,56]);a.hand=[c(81,'attack'),c(59,'inferno')];b.hand=[c(60,'sub'),c(41,'anti')];act(g,a,'play',{card:'attack',target:b.id,mods:['inferno']});assert.equal(b.hp,12);assert.equal(g.pending,null);console.log('True damage whitelist verified.');
}
{
 let {g,a,b}=setup();a.hand=[c(57,'attack')];b.hand=[c(1,'reflect'),c(53,'enigma'),c(55,'beacon')];act(g,a,'play',{card:'attack',target:b.id});assert.equal(g.pending.player,b.id);assert.equal(E.view(g,a).pending,null);act(g,b,'react',{card:'reflect',mods:['enigma','beacon']});assert.equal(b.hp,15);assert.equal(a.dead,true);assert.equal(b.hand.length,2);console.log('Reusable modifiers + 6x reflection; private reaction verified.');
}
{
 let {g,a,b}=setup(true);let k=custom(g,a,'New effect. Discard after use.','deal 4 true damage to target');assert.equal(g.catalog[k].script[0].true,true);act(g,a,'testSave',{id:k,name:'Updated',desc:'Discard after use.',req:[],copies:1,effect:'deal 6 damage to target'});assert.equal(a.hand[0].name,'Updated');act(g,a,'play',{card:a.hand[0].uid,target:b.id});assert.equal(b.hp,9);act(g,a,'testDelete',{id:k});assert.equal(g.catalog[k],null);act(g,b,'testSave',{id:-1,name:'Guest card',desc:'Discard after use.',effect:'heal 2 self'});assert.equal(g.catalog.at(-1).name,'Guest card');assert.throws(()=>act(g,a,'testSave',{id:g.catalog.length-1,version:0,name:'Stale',effect:'heal 3 self'}),/Another player changed/);assert.throws(()=>act(g,a,'testSave',{id:-1,name:'Invalid',effect:'garbage'}),/Unrecognized/);assert.equal(E.cards.length,84);console.log('Testing create/edit/execute/delete, isolated catalog and permissions verified.');
}
{
 let {g,a,b}=setup();a.hand=[c(57,'attack'),c(1,'guard'),c(55,'mod'),c(9,'field')];act(g,a,'play',{card:'guard',target:a.id,mods:['mod']});assert.equal(a.def,0);assert.equal(g.acted,false);act(g,a,'play',{card:'attack',target:b.id});assert.equal(b.hp,12);assert.equal(g.acted,true);act(g,a,'play',{card:'field',target:b.id});assert.equal(b.fields[0].name,'HCl');console.log('Independent normal/defense/free field actions verified.');
}
{
 let {g,a,b}=setup();let d=E.player('C','c');g.players.push(d);a.hand=[c(31,'aoe')];b.hand=[c(41,'def1')];d.hand=[c(41,'def2')];act(g,a,'play',{card:'aoe',target:b.id});assert.deepEqual([a.hp,b.hp,d.hp],[15,15,15]);act(g,b,'react',{card:'def1'});assert.deepEqual([a.hp,b.hp,d.hp],[15,15,15]);act(g,d,'react');assert.deepEqual([a.hp,b.hp,d.hp],[12,14,13]);console.log('Simultaneous AoE verified.');
}
{
 let {g,a,b}=setup();a.hand=[c(6,'opl')];act(g,a,'play',{card:'opl',target:b.id});assert(g.vote);act(g,a,'opl',{value:'no'});assert.equal(E.view(g,b).vote.voted,false);act(g,b,'opl',{value:'yes'});assert.equal(b.hp,11);console.log('Private OPL voting verified.');
}
{
let {g,a,b}=setup();let att=E.attrs.Physical[0];a.hand=[c(81,'axe',[att]),c(81,'hidden',[E.attrs.Physical[1]])];act(g,a,'play',{card:'axe',target:b.id});let v=E.view(g,b);assert.equal(v.plays.at(-1).attributes[0].name,att.name);assert.equal(v.plays.at(-1).attributes[0].desc,att.desc);assert.equal(v.players[0].visible,undefined);assert(!JSON.stringify(v.plays).includes('hidden'));console.log('Played attributes public; unplayed hand remains private.');
}
{
let {g,a,b}=setup(true);act(g,b,'testSave',{id:-1,name:'Conditional Frost',kind:'normal',desc:'Discard after use.',effect:'if hp <= 15: apply 3 Frostbite for 3 turns to target; chance 100%: deal 2 damage to target; delay 2 in 2 turns to target'});act(g,a,'testGive',{id:g.catalog.length-1});act(g,a,'play',{card:a.hand[0].uid,target:b.id});assert.equal(b.hp,13);assert.equal(b.statuses.Frostbite.stacks,3);assert.equal(b.fields[0].amount,2);assert.throws(()=>act(setup().g,b,'testSave',{id:-1,effect:'heal 2 self'}),/Testing room only/);console.log('Guest editing, conditions, probability and delay verified.');
}
let completed=0;for(let i=0;i<200;i++){let g=E.create('test','');for(let j=0;j<4;j++)g.players.push(E.player('Bot '+j,'b'+j,true));E.start(g);for(let j=0;j<3000&&g.phase!=='over';j++){let p=g.vote?g.players.find(x=>g.vote.voters.includes(x.id)&&!g.vote.votes[x.id]):g.pending?g.players.find(x=>x.id===g.pending.player):E.cur(g);E.bot(g,p)}if(g.phase==='over')completed++;}console.log(`${completed}/200 simulated four-bot matches finished in 3000 actions.`);assert(completed>=195);
{
 let {g,a,b}=setup(true);let base=E.attrs.Physical.find(x=>x.name==='Lorentz Force');assert.equal(base.defaultEffect,'on attack: multiply damage 2');a.hand=[c(81,'axe',[base])];act(g,b,'testAttrSave',{id:base.id,version:0,name:base.name,desc:base.desc,copies:1,effect:'on attack: multiply damage 3'});assert.equal(E.view(g,a).attrCatalog.Physical.find(x=>x.id===base.id).effect,'on attack: multiply damage 3');act(g,a,'play',{card:'axe',target:b.id});assert.equal(b.hp,6);assert.equal(E.attrs.Physical.find(x=>x.id===base.id).script,undefined);assert.throws(()=>act(g,a,'testAttrSave',{id:base.id,version:0,name:base.name,effect:base.defaultEffect}),/Another player changed/);console.log('Guest attribute editing changes held copies, executes numeric effects without double application, and is room isolated.');
}
{
 let {g,a,b}=setup(true);act(g,b,'testAttrSave',{id:null,version:0,pile:'Chemical',name:'Mega Frost',desc:'Three frostbite.',copies:2,effect:'on hit: apply 3 Frostbite for 3 turns to target'});let att=g.attrCatalog.Chemical.at(-1);a.hand=[c(37,'vial',[E.attrs.Chemical[0],E.attrs.Chemical[0],E.attrs.Chemical[0]])];act(g,a,'testAttrGive',{id:att.id,card:'vial',index:0});act(g,a,'play',{card:'vial',target:b.id});assert.equal(b.statuses.Frostbite.stacks,3);assert.equal(b.statuses.Frostbite.left,3);act(g,b,'testAttrDelete',{id:att.id});assert(!g.attrCatalog.Chemical.some(x=>x.id===att.id));console.log('Custom attribute create/equip/hit/delete verified.');
}
{
 let {g,a,b}=setup(true);let orig=E.cards[81];a.hand=[c(81,'axe')];act(g,b,'testSave',{id:81,version:0,name:orig.name,desc:orig.desc,req:[],copies:2,effect:'deal 7 damage to target'});act(g,a,'play',{card:'axe',target:b.id});assert.equal(b.hp,8);console.log('Existing simple card command template can be edited and executed.');
}
{
 let {g,a,b}=setup(true);let orig=E.cards[53];a.hand=[c(81,'axe'),c(53,'resonator')];act(g,b,'testSave',{id:53,version:0,name:orig.name,desc:orig.desc,req:[],copies:1,effect:orig.defaultEffect.replace('set multiplier 3','set multiplier 4')});act(g,a,'play',{card:'axe',target:b.id,mods:['resonator']});assert.equal(b.hp,3);console.log('Built-in fusion parameter changes preserve native reaction behavior.');
}
{
 let {g,a,b}=setup(true);act(g,b,'testAttrSave',{id:null,pile:'Biological',name:'Super Heal',effect:'on heal: add healing 4',copies:1});a.hp=2;a.hand=[c(13,'stim',[g.attrCatalog.Biological.at(-1)])];act(g,a,'play',{card:'stim',target:a.id});assert.equal(a.hp,11);let {g:g2,a:a2,b:b2}=setup(true);act(g2,b2,'testAttrSave',{id:null,pile:'Math',name:'Dampener',effect:'on defense: reduce incoming 2',copies:1});a2.hand=[c(57,'knife')];b2.hand=[c(41,'guard',[g2.attrCatalog.Math.at(-1)])];act(g2,a2,'play',{card:'knife',target:b2.id});act(g2,b2,'react',{card:'guard'});assert.equal(b2.hp,15);console.log('Custom healing and defense triggers verified.');
}
{
 let {g,a,b}=setup(true);let d=E.player('C','c');g.players.push(d);
 act(g,b,'testSave',{id:-1,name:'Everyone Else',kind:'normal',desc:'Discard after use.',effect:'deal 3 damage to everyone except yourself'});let k=g.catalog.length-1;
 act(g,b,'testSave',{id:-1,name:'Amplifier',kind:'modifier',desc:'Discard after use.',effect:'multiply damage 2; require no attributes'});let m=g.catalog.length-1;
 act(g,a,'testGive',{id:k});act(g,a,'testGive',{id:m});let uid=a.hand[0].uid,mod=a.hand[1].uid;
 act(g,a,'play',{card:uid,target:b.id,mods:[mod]});assert.deepEqual([a.hp,b.hp,d.hp],[15,9,9]);assert(g.acted);assert.equal(a.hand.length,0);assert.equal(E.view(g,b).plays.at(-1).modifiers[0].name,'Amplifier');assert.equal(E.view(g,b).catalog.filter(c=>c.custom||c.editVersion).length,2);console.log('Custom modifier attached to an everyone-except-caster attack; shared edited catalog verified.');
}
{
 let {g,a,b}=setup(true);act(g,b,'testSave',{id:-1,name:'Healing attack',kind:'normal',desc:'Discard after use.',effect:'deal 2 damage to target; heal 2 self'});let k=g.catalog.length-1;act(g,b,'testSave',{id:-1,name:'Double damage only',kind:'modifier',desc:'Discard after use.',effect:'multiply damage 2'});let m=g.catalog.length-1;act(g,a,'testGive',{id:k});act(g,a,'testGive',{id:m});a.hp=8;act(g,a,'play',{card:a.hand[0].uid,target:b.id,mods:[a.hand[1].uid]});assert.equal(a.hp,10);assert.equal(b.hp,11);console.log('Damage-only modifier does not double scripted healing.');
}
{
 let {g,a,b}=setup(true);act(g,b,'testSave',{id:-1,name:'True modifier',kind:'modifier',desc:'Discard after use.',effect:'convert to true damage'});let m=g.catalog.length-1;a.hand=[c(81,'axe')];b.hand=[c(41,'shield')];act(g,a,'testGive',{id:m});act(g,a,'play',{card:'axe',target:b.id,mods:[a.hand[1].uid]});assert.equal(g.pending,null);assert.equal(b.hp,12);console.log('Custom true-damage modifier respects true damage whitelist.');
}
{
 let {g,a,b}=setup(true);act(g,a,'testSave',{id:-1,name:'Reusable test',desc:'Discard after use.',effect:'deal 3 damage to target',usePolicy:'keep'});let k=g.catalog.length-1;act(g,a,'testGive',{id:k});let held=a.hand[0].uid;act(g,a,'play',{card:held,target:b.id});assert.equal(a.hand[0].uid,held);assert.equal(g.discard.length,0);assert.equal(b.hp,12);act(g,b,'testAttrSave',{id:null,pile:'Chemical',name:'Rematch frost',desc:'Test',effect:'on hit: apply 1 Frostbite for 3 turns to target'});let at=g.attrCatalog.Chemical.at(-1);g.phase='over';g.winner='A';g.pending={dummy:true};g.vote={dummy:true};g.dir=-1;g.extra=3;g.match=1;g.rev=42;let oldId=a.id;E.returnLobby(g);assert.equal(g.phase,'lobby');assert.equal(g.code,'test');assert.equal(g.host,'a');assert.equal(a.id,oldId);assert.equal(a.hp,15);assert.equal(a.hand.length,0);assert.equal(b.hp,15);assert.equal(g.pending,null);assert.equal(g.vote,undefined);assert.equal(g.dir,1);assert.equal(g.winner,undefined);assert(g.rev>42);assert.equal(g.catalog[k].usePolicy,'keep');assert.equal(g.attrCatalog.Chemical.at(-1).id,at.id);E.start(g);assert.equal(g.match,2);assert.equal(g.phase,'draft');assert.equal(g.catalog[k].name,'Reusable test');console.log('Explicit Keep option, match reset, stable seats, edited card/attribute preservation verified.');
}
{
 let {g,a,b}=setup(true);act(g,a,'testSave',{id:81,name:'Disposable axe',desc:'Reusable.',req:[],effect:'deal 3 damage to target',usePolicy:'discard'});act(g,a,'testGive',{id:81});act(g,a,'play',{card:a.hand[0].uid,target:b.id});assert.equal(a.hand.length,0);assert.equal(g.discard.length,1);console.log('Explicit Discard option overrides reusable card text.');
}
{
 let {g,a,b}=setup();let owner=E.player('Jeremiah owner','owner');g.players.push(owner);a.bot=true;b.hp=1;b.revivedBy=owner.id;owner.hp=3;a.hand=[c(81,'axe')];E.bot(g,a);assert.equal(b.hp,0);assert.equal(b.dead,true);assert.equal(owner.dead,true);assert.equal(g.phase,'over');assert.equal(g.winner,a.name);console.log('Bot skips the immortal 1 HP target, kills its reviver and ends the match.');
}
{
 let {g,a,b}=setup();let owner=E.player('Owner','owner'), rival=E.player('Rival','rival');g.players.push(owner,rival);a.bot=true;a.revivedBy=owner.id;owner.hp=1;b.hp=1;b.revivedBy=owner.id;rival.hp=6;a.hand=[c(81,'axe')];E.bot(g,a);assert.equal(owner.hp,1);assert.equal(b.hp,1);assert.equal(rival.hp,3);console.log('Revived bot avoids both its reviver and other linked players.');
}
{
 let {g,a,b}=setup();let child=E.player('Child','child'),grandchild=E.player('Grandchild','grandchild');g.players.push(child,grandchild);child.revivedBy=b.id;grandchild.revivedBy=child.id;b.hp=3;a.hand=[c(81,'axe')];E.bot(g,a);assert(b.dead&&child.dead&&grandchild.dead);assert.equal(g.winner,a.name);console.log('Nested Jeremiah links end when the original reviver dies.');
}
{
 let {g,a,b}=setup();let owner=E.player('Owner','owner');g.players.push(owner);b.hp=1;b.revivedBy=owner.id;a.hand=[c(81,'axe')];act(g,a,'play',{card:'axe',target:b.id});assert.equal(b.hp,1);assert.equal(b.dead,false);assert.equal(owner.hp,15);console.log('Human targeting and Jeremiah immortality are unchanged.');
}
{
 let g=E.create('watch','host');g.testing=true;let host=E.player('Host','host'),guest=E.player('Guest','guest');g.players.push(host,guest);E.setRole(g,host,true);E.setRole(g,guest,true);assert.equal(g.players.length,0);assert.equal(g.spectators.length,2);assert.throws(()=>E.start(g),/opponent/);let bots=[E.player('Bot 1','b1',true),E.player('Bot 2','b2',true)];g.players.push(...bots);act(g,guest,'testSave',{id:-1,name:'Spectator card',desc:'Discard after use.',effect:'deal 2 damage to others'});act(g,host,'testAttrSave',{id:null,pile:'Chemical',name:'Spectator attribute',desc:'Frost',effect:'on hit: apply 1 Frostbite for 3 turns to target'});let ix=g.catalog.length-1,at=g.attrCatalog.Chemical.at(-1).id;E.start(g);assert.throws(()=>E.setRole(g,host,false),/lobby/);assert.throws(()=>act(g,host,'draw'),/Spectators/);assert.throws(()=>act(g,guest,'testGive',{id:ix}),/Spectators/);let state=E.view(g,host);assert(state.host&&state.spectating);assert.equal(state.players.length,2);assert.equal(state.spectators.length,2);assert(!state.me.draft);assert(!state.pending);assert(!state.players.some(p=>p.hand||p.draft||p.token));for(let i=0;i<3000&&g.phase!=='over';i++){let p=g.vote?g.players.find(x=>g.vote.voters.includes(x.id)&&!g.vote.votes[x.id]):g.pending?g.players.find(x=>x.id===g.pending.player):E.cur(g);assert(p.bot);E.bot(g,p)}assert.equal(g.phase,'over');assert(bots.some(b=>b.name===g.winner));E.returnLobby(g);assert.equal(g.spectators[0].token,'host');assert.equal(g.catalog[ix].name,'Spectator card');assert.equal(g.attrCatalog.Chemical.at(-1).id,at);assert(E.view(g,host).host);E.setRole(g,guest,false);assert(g.players.includes(guest));assert.equal(g.spectators.length,1);E.start(g);assert.equal(g.match,2);console.log('Spectating host and guest, bot-only match, private hands, catalog edits, rematch and role switching verified.');
}
