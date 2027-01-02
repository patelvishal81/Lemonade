"use strict";
var MQ=(function(){
function shuffle(a,r){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function pay(k,n){var p=Math.min(k.coins,n);k.coins-=p;return p}
function E(t,x){var o={t:t};for(var p in x)o[p]=x[p];return o}
var CARDS={shield:{n:"Shield",d:"Ignore a bad envelope this round"},peek:{n:"Peek",d:"See what's coming before you choose"},bonus:{n:"Bonus",d:"Take 6 coins now"}};
var PATHS=[[5,7,10,15,21,9,4],[5,8,12,20,11,6,4],[5,7,9,12,16,22,8]];

var LEVELS=[
{name:"Enough Island",idea:"Wealth you can't see, and knowing when you have enough",
 story:"Shiny stalls everywhere. Coins you don't spend are wealth nobody can see. First, draw your Enough line: how many coins would be enough for you?",
 rounds:6,start:20,pocket:function(){return 10},
 setup:{q:"My Enough line",opts:[["40","40 coins"],["50","50 coins"],["60","60 coins"]]},
 deck:function(r){return shuffle([E("A sunny, quiet day"),E("You find 3 coins in the sand",{add:3}),E("Snack stall! Pay 3 coins",{cost:3}),E("A friend shows off a huge new watch"),E("You find 3 coins in a shell",{add:3}),E("Boat ticket: pay 3 coins",{cost:3})],r)},
 choices:function(c,k){var o=[["save","Save","Keep your coins"],["love","Buy something you love","8 coins",k.coins<8],["shiny","Buy the shiny thing","8 coins, looks impressive",k.coins<8]];
   if(k.hit)o.push(["spin","One more spin!","50%: +half your coins. 50%: lose half"]);return o},
 act:function(c,k,ch,env,r){if(ch==="love"){k.coins-=8;k.love++;return "You bought something you really love."}
   if(ch==="shiny"){k.coins-=8;k.shiny++;return "Very shiny. 8 coins gone."}
   if(ch==="spin"){k.spun=true;var h=Math.floor(k.coins/2);if(r()<.5){k.coins+=h;return "The spin won "+h+" coins."}k.coins-=h;return "The spin lost "+h+" coins."}
   return "You saved."},
 after:function(c,k){if(k.coins>=+k.setup&&!k.hit){k.hit=true;return "You reached your Enough line!"}return ""},
 score:function(c,k){return {wealth:k.coins,stars:[[k.hit?2:0,"Reached your Enough line"],[k.hit&&!k.spun?2:0,"Had enough and didn't gamble it"],[k.love?1:0,"Spent on something you love"],[k.shiny?0:1,"No show-off shopping"]]}},
 badge:["Enough Keeper",function(c,k){return k.hit&&!k.spun}],
 banker:"Don't praise the richest pile. Ask: who can tell how much the other one saved just by looking?",
 quiz:[["Your neighbour has a very expensive car. What do you know for sure?",["They spent a lot on a car","They are very rich","They save a lot"],0],
  ["What is wealth?",["Money you haven't spent","Things that look expensive","Whatever you earned today"],0],
  ["Why decide what is 'enough'?",["So you don't risk what you need for what you don't","So you never buy anything again","So you can beat everyone"],0]]},

{name:"Lucky Harbor",idea:"Luck and risk, and savings buy freedom",
 story:"Calm boats bring a sure catch. Brave boats might bring a huge one, or cost you. From round 3 you can spend savings on a Free Day.",
 rounds:6,start:10,pocket:function(){return 5},
 deck:function(r){return shuffle([E("Flat water, nothing happens"),E("Your net tears! Repair costs 8",{repair:8}),E("A lucky extra fish: +6",{add:6}),E("Gulls sing all morning"),E("The engine coughs! Repair costs 8",{repair:8}),E("Harbor festival, nothing to pay")],r)},
 choices:function(c,k){return [["calm","Calm boat","Sure +3"],["brave","Brave boat","Luck spin: +12 or -6"],["free","Free Day","15 coins, a day that's all yours",c.round<2||k.coins<15||k.free]]},
 act:function(c,k,ch,env,r){if(ch==="brave"){if(r()<.5){k.coins+=12;return "Lucky wind: +12."}var p=pay(k,6);return "Unlucky wave: -"+p+"."}
   if(ch==="free"){k.coins-=15;k.free=true;return "You bought a whole free day."}k.coins+=3;return "Calm catch: +3."},
 score:function(c,k){return {wealth:k.coins,stars:[[Math.min(2,k.ready),"Savings paid for a repair"],[k.free?2:0,"Used savings to buy free time"],[k.coins>=20?1:0,"Kept 20 or more"]]}},
 badge:["Ready Sailor",function(c,k){return k.ready>0}],
 banker:"After a lucky or unlucky spin, ask: did you do something well, or did the wind just blow that way?",
 quiz:[["A brave boat won 12 coins. Why?",["Partly luck: the same choice could have lost","Because the captain is a genius","Because brave boats always win"],0],
  ["What is the best thing savings can buy?",["Choice over your own time","The loudest toy","A guarantee of good luck"],0],
  ["Someone lost money on a risky try. What is fair to say?",["They may have chosen well and been unlucky","They must be silly","It was definitely their fault"],0]]},

{name:"Growth Garden",idea:"Time and compounding, and a few big winners",
 story:"Your garden starts with 10 coins and grows by a quarter every round (whole coins). Pocket money lands in your purse. At the very end, one of five seed kinds turns out to be a giant.",
 rounds:8,start:0,pocket:function(){return 3},
 setup:{q:"My seeds",opts:[["mix","A bit of all five"],["0","Only tulips"],["1","Only daisies"],["2","Only roses"],["3","Only poppies"],["4","Only lilies"]]},
 deck:function(r){return shuffle([E("Gentle rain: garden +2",{rain:2}),E("Slugs! Garden -2",{slug:2}),E("Butterflies visit"),E("Gentle rain: garden +2",{rain:2}),E("A quiet week"),E("Slugs! Garden -2",{slug:2}),E("A robin sings"),E("Fog rolls in and out")],r)},
 choices:function(c,k){return [["water","Plant my purse","Purse goes into the garden",k.coins<1],["wait","Just wait","Leave everything growing"],["pick","Pick half for a treat","Half the garden leaves for good"]]},
 act:function(c,k,ch){if(ch==="water"){var n=k.coins;k.garden+=n;k.coins=0;return "Planted "+n+"."}if(ch==="pick"){var h=Math.floor(k.garden/2);k.garden-=h;k.picked=true;return "You picked "+h+" for a treat."}return "You waited."},
 after:function(c,k){var b=k.garden;k.garden=Math.round(k.garden*1.25);var s="Garden grew "+b+" → "+k.garden+".";
   if(c.round===2&&k.garden>=20&&!k.c20){k.c20=true;s+=" Checkpoint 20 reached!"}
   if(c.round===7&&k.garden>=60&&!k.c60){k.c60=true;s+=" Checkpoint 60 reached!"}return s},
 score:function(c,k){var win=c.giant,names=["tulips","daisies","roses","poppies","lilies"],bonus=k.setup==="mix"?30:(+k.setup===win?60:0);
   return {wealth:k.garden+k.coins+bonus,note:"The giant was "+names[win]+": +"+bonus+" coins.",stars:[[k.c20?1:0,"Garden at 20 by round 3"],[k.c60?1:0,"Garden at 60 by round 8"],[k.picked?0:2,"Never dug anything up"],[k.setup==="mix"?1:0,"Spread your seeds"]]}},
 badge:["Patient Gardener",function(c,k){return !k.picked}],
 banker:"Cover the last two rounds with your hand: how much of the growth happened right at the end?",
 quiz:[["When does a garden that keeps growing add the most coins?",["In the later rounds","In the first round","Every round adds the same"],0],
  ["Why plant many kinds of seed?",["A few big winners can make up for many ordinary ones","Then every seed becomes a giant","So slugs never come"],0],
  ["What helps compounding the most?",["Leaving it alone for a long time","Digging it up often to check","Switching seeds every day"],0]]},

{name:"Storm Season",idea:"Room for error and staying in the game",
 story:"Every round costs 5 coins of bills, and from round 2 you get 5 pocket money. Three of the seven envelopes hide a storm. Nobody knows which.",
 rounds:7,start:40,pocket:function(r){return r>0?5:0},
 deck:function(r){return shuffle([E("Sunshine!"),E("STORM!",{storm:1}),E("Sunshine!"),E("STORM!",{storm:1}),E("Sunshine!"),E("STORM!",{storm:1}),E("Sunshine!")],r)},
 choices:function(c,k){return [["home","Stay in harbor","Risk nothing"],["trip","Short trip","Sun +8, storm -10",k.coins<10],["big","Grand voyage","Sun +half your coins, storm lose most",k.coins<1]]},
 act:function(c,k,ch,env){var storm=env.storm&&!k.shield,s="Safe in harbor.";
   if(ch==="trip"){if(storm){pay(k,10);s="The storm cost your trip 10."}else{k.coins+=8;s="Good trip: +8."}}
   if(ch==="big"){k.big=true;if(storm){var l=Math.round(k.coins*.8);k.coins-=l;s="The voyage lost "+l+"."}else{var g=Math.round(k.coins*.5);k.coins+=g;s="The voyage won "+g+"."}}
   pay(k,5);if(env.storm&&k.coins>=15){k.weathered++}
   if(k.coins<=0){k.wrecked=true;k.coins=5;s+=" Shipwrecked! A rescue boat gives you 5."}return s+" Bills: 5."},
 score:function(c,k){return {wealth:k.coins,stars:[[Math.min(3,k.weathered),"Still had 15+ after a storm"],[k.wrecked?0:1,"Never shipwrecked"],[k.big?0:1,"Never bet everything"]]}},
 badge:["Storm Survivor",function(c,k){return !k.wrecked}],
 banker:"A coin cushion feels boring on sunny days. Ask what it was for when the storm came.",
 quiz:[["What is 'room for error'?",["Keeping spare money in case things go wrong","Making lots of mistakes on purpose","Always knowing when storms come"],0],
  ["Why is staying in the game so important?",["If you lose everything you can't gain later","The game ends faster","It makes storms stop"],0],
  ["Three sunny days in a row. What now?",["A storm can still come, so keep a cushion","Storms are gone for good","Bet everything, you're on a streak"],0]]},

{name:"Hype Market",idea:"Greed, fear and playing your own game",
 story:"Everyone is talking about Rocket Gems. Write your own plan first: at what price will you sell? Coins left in your purse earn 2 each quiet round.",
 rounds:7,start:30,pocket:function(){return 0},
 setup:{q:"My plan: sell at",opts:[["10","10 or more"],["15","15 or more"],["20","20 or more"]]},
 deck:function(){return [E("\"Gems are fun!\" says one kid"),E("\"My cousin bought ten!\""),E("The whole school is talking"),E("\"You're missing out!\""),E("\"They can ONLY go up!\""),E("Some people look worried"),E("\"Sell! Sell! Sell!\"")]},
 price:function(c){return PATHS[c.path][c.round]},
 choices:function(c,k){var p=PATHS[c.path][c.round];return [["buy","Buy gems","Spend up to half your purse",Math.floor(k.coins/2)<p],["sell","Sell all gems","You have "+k.gems,k.gems<1],["wait","Wait","+2 coins if you hold no gems"]]},
 act:function(c,k,ch){var p=PATHS[c.path][c.round];
   if(ch==="buy"){var n=Math.floor(Math.floor(k.coins/2)/p);k.coins-=n*p;k.gems+=n;if(p>=10)k.chased=true;return "Bought "+n+" at "+p+"."}
   if(ch==="sell"){var m=k.gems*p;if(p>=+k.setup)k.onplan=true;k.coins+=m;k.gems=0;return "Sold for "+m+" coins."}
   if(!k.gems){k.coins+=2;return "Quiet round: +2."}return "Holding "+k.gems+" gems."},
 score:function(c,k){var last=PATHS[c.path][6],w=k.coins+k.gems*last;return {wealth:w,note:k.gems?"Unsold gems are worth "+last+" each.":"",stars:[[k.onplan?2:0,"Sold by your own plan"],[k.chased?0:1,"Didn't chase a high price"],[w>=30?1:0,"Kept your starting coins"]]}},
 badge:["Cool Head",function(c,k){return !!k.onplan}],
 banker:"Ask: what did you feel when the price jumped? What did the crowd want you to do, and what did your plan say?",
 quiz:[["Everyone is buying and the price is jumping. What helps most?",["Checking your own plan","Buying as fast as you can","Copying the loudest person"],0],
  ["What does fear often make people do?",["Sell in a rush without thinking","Make calm plans","Predict prices exactly"],0],
  ["Why can two people make different good choices?",["They have different goals and time","One of them must be wrong","Prices are different for each"],0]]},

{name:"Island Year",idea:"All five ideas together, plus the Golden Chest",
 story:"One whole island year. Storms, bills, shiny things and a garden. Use everything you learned. Win 60 team stars in the whole quest to open the Golden Chest.",
 rounds:8,start:20,pocket:function(){return 6},
 deck:function(r){return shuffle([E("Sunshine!"),E("Sunshine!"),E("Sunshine!"),E("STORM!",{storm:1}),E("STORM!",{storm:1}),E("Surprise bill: 8",{repair:8}),E("Surprise bill: 8",{repair:8}),E("\"Gold rush!\" It's all noise",{storm:1})],r)},
 choices:function(c,k){return [["save","Save","Keep your coins"],["plant","Plant 10","Grows a quarter each round",k.coins<10],["venture","Venture 10","Sun +10, storm -10",k.coins<10],["treat","A treat you love","6 coins",k.coins<6]]},
 act:function(c,k,ch,env){if(ch==="plant"){k.coins-=10;k.garden+=10;return "Planted 10."}
   if(ch==="venture"){k.ventures++;if(env.storm&&!k.shield){k.coins-=10;return "Venture lost 10."}k.coins+=10;return "Venture won 10."}
   if(ch==="treat"){k.coins-=6;k.love++;return "Enjoy your treat."}return "You saved."},
 after:function(c,k){if(!k.garden)return "";k.garden=Math.round(k.garden*1.25);return "Garden: "+k.garden+"."},
 score:function(c,k){return {wealth:k.coins+k.garden,stars:[[Math.min(2,k.ready),"Ready for surprise bills"],[k.garden>=40?1:0,"Let a garden grow to 40"],[k.love?1:0,"Enjoyed something you love"],[k.coins>=20?1:0,"Ended with 20+ saved"],[k.ventures<=1?1:0,"1 venture at most"]]}},
 badge:["Island Sage",function(c,k,t){return t>=4}],
 banker:"Ask each player which of the five ideas they used, and which one was hardest to stick to.",
 quiz:[["Which is hardest to see?",["Money someone saved","A new bike","A big house"],0],
  ["What protects you from surprises?",["A cushion of savings","Spending it first","Hoping"],0],
  ["What is money best for?",["Giving you choices","Showing off","Winning every argument"],0]]}
];

function newGame(names){return {v:1,names:names,stars:[0,0],qp:[0,0],cards:[[],[]],badges:[[],[]],done:{},cur:null}}
function startLevel(S,i,r){var L=LEVELS[i],c={i:i,round:-1,phase:"setup",deck:L.deck(r),path:Math.floor(r()*PATHS.length),giant:Math.floor(r()*5),k:[0,1].map(function(){return {coins:L.start,garden:i===2?10:0,gems:0,love:0,shiny:0,ready:0,weathered:0,ventures:0,setup:null,pick:null,log:""}})};
 S.cur=c;if(!L.setup)nextRound(S);return c}
function nextRound(S){var c=S.cur,L=LEVELS[c.i];c.round++;if(c.round>=L.rounds){c.phase="quiz";c.quiz={q:[0,0],right:[0,0],order:[0,1].map(function(p){return L.quiz.map(function(q,n){return (n+c.path+c.giant+p)%3})}),picked:[null,null]};return}
 c.phase="choose";c.k.forEach(function(k){k.coins+=L.pocket(c.round);k.pick=null;k.log="";k.shield=false;k.peek=false})}
function useCard(S,p,id){var c=S.cur,k=c.k[p],h=S.cards[p],n=h.indexOf(id);if(n<0||c.phase!=="choose")return false;
 if(id==="shield"){if(k.shield||c.i===4)return false;k.shield=true}
 if(id==="peek"){if(k.peek)return false;k.peek=true}
 if(id==="bonus")k.coins+=6;h.splice(n,1);return true}
function open(S,r){var c=S.cur,L=LEVELS[c.i],env=c.deck[c.round%c.deck.length];
 c.k.forEach(function(k){var out=[L.act(c,k,k.pick,env,r)];
  if(env.add){k.coins+=env.add}
  if(env.rain)k.garden+=env.rain;
  if(env.slug&&!k.shield)k.garden=Math.max(0,k.garden-env.slug);
  if(env.cost&&!k.shield)pay(k,env.cost);
  if(env.repair){if(k.shield)out.push("Shield blocked the cost.");else if(k.coins>=env.repair){k.coins-=env.repair;k.ready++;out.push("Your savings covered it!")}else{pay(k,env.repair);out.push("Not enough saved for all of it.")}}
  if(L.after)out.push(L.after(c,k));k.log=out.filter(Boolean).join(" ")});
 c.phase="reveal"}
function answer(S,p,opt){var c=S.cur,z=c.quiz;if(c.phase!=="quiz"||z.q[p]>=3||z.picked[p]!==null)return;z.picked[p]=opt;if(opt===LEVELS[c.i].quiz[z.q[p]][2])z.right[p]++}
function advance(S,p){var z=S.cur.quiz;if(z.picked[p]===null)return;z.picked[p]=null;z.q[p]++;if(z.q[0]>=3&&z.q[1]>=3)finish(S)}
function finish(S){var c=S.cur,L=LEVELS[c.i];
 var res=c.k.map(function(k,p){var s=L.score(c,k),t=s.stars.reduce(function(a,x){return a+x[0]},0);return {wealth:s.wealth,note:s.note||"",lines:s.stars,choice:t,quiz:c.quiz.right[p],stars:t+c.quiz.right[p]}});
 res.forEach(function(x,p){var o=res[1-p];x.rank=x.wealth>o.wealth?3:x.wealth<o.wealth?1:2;x.qp=x.stars+x.rank;x.badge=L.badge[1](c,c.k[p],x.choice)?L.badge[0]:""});
 var win=res[0].qp===res[1].qp?-1:(res[0].qp>res[1].qp?0:1);
 var old=S.done[c.i];
 res.forEach(function(x,p){if(old){S.stars[p]-=old.res[p].stars;S.qp[p]-=old.res[p].qp}S.stars[p]+=x.stars;S.qp[p]+=x.qp;if(x.badge&&S.badges[p].indexOf(x.badge)<0)S.badges[p].push(x.badge)});
 S.done[c.i]={res:res,win:win};c.phase="result";c.picks=old?[0,0]:(win<0?[1,1]:(win===0?[1,2]:[2,1]))}
function takeCard(S,p,id){var c=S.cur;if(c.phase!=="result"||c.picks[p]<1)return;c.picks[p]--;S.cards[p].push(id)}
return {LEVELS:LEVELS,CARDS:CARDS,PATHS:PATHS,newGame:newGame,startLevel:startLevel,nextRound:nextRound,useCard:useCard,open:open,answer:answer,advance:advance,takeCard:takeCard}})();
if(typeof module!=="undefined")module.exports=MQ;
