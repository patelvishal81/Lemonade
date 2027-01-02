/* Game Street.
   Games everyone sees come from games.json. Games a visitor adds stay in their own browser (IndexedDB)
   until the owner of the repository publishes them. */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const colour=c=>/^#[0-9a-f]{6}$/i.test(c)?c:"#3d6fd6";
const webLink=u=>{try{const x=new URL(u);return /^https?:$/.test(x.protocol)?x.href:""}catch{return ""}};
const slug=s=>s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,40)||"game";
let config={title:"Game Street",games:[]},mine=[],problem="",openId=null,frame=null,save=null;

/* ---------- storage on this device ---------- */
let dbp;
function db(){return dbp||(dbp=new Promise((ok,no)=>{const r=indexedDB.open("game-street",1);
  r.onupgradeneeded=()=>{r.result.createObjectStore("games",{keyPath:"id"});r.result.createObjectStore("saves")};
  r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}))}
async function store(name,mode,fn){const d=await db();return new Promise((ok,no)=>{const t=d.transaction(name,mode),r=fn(t.objectStore(name));
  t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})}

/* ---------- the street ---------- */
const all=()=>config.games.concat(mine);
const isLink=g=>!!g.url;
function shop(g,i){
  const local=mine.includes(g),href=isLink(g)?webLink(g.url):"#play-"+g.id;
  return `<li style="--c:${colour(g.color)}"><a class="shop" href="${esc(href)}"${isLink(g)?' target="_blank" rel="noopener noreferrer"':""}>
    <span class="roof r${i%3}"></span><span class="front"><span class="name">${esc(g.name)}</span><span class="awning"></span>
    <span class="window">${g.art?`<img src="${esc(g.art)}" alt="">`:`<i>${esc(g.emoji||"🎲")}</i>`}</span>
    <span class="under">${esc(g.blurb)}${g.players?`<small>${esc(g.players)}</small>`:""}${isLink(g)?"<small>Opens in a new tab</small>":""}</span></span></a>
    ${local?`<div class="mine"><button data-send="${esc(g.id)}">Share</button><button data-remove="${esc(g.id)}">Remove</button></div>`:""}</li>`}
function draw(){
  $("title").textContent=config.title;
  $("street").innerHTML=(problem?`<li class="oops">${esc(problem)}</li>`:"")+all().map(shop).join("")+
    `<li class="lot"><button class="shop" id="addbtn"><span class="front"><span class="plus" aria-hidden="true">+</span><span class="name">Add a game</span><span>This lot is free. Put your next game here.</span></span></button></li>`}

/* ---------- playing ---------- */
/* A game file added by a visitor runs sandboxed, cut off from the rest of the site. Browsers give such a page
   no localStorage, so this stands in for it and passes the game's saves out to be kept. */
function withSaves(html,data){
  const json=JSON.stringify(data||{}).replace(/</g,"\\u003c");
  const shim=`<script>(function(){var d=new Map(Object.entries(${json}));function out(){parent.postMessage({gameStreetSave:Object.fromEntries(d)},"*")}
var s={getItem:function(k){k=String(k);return d.has(k)?d.get(k):null},setItem:function(k,v){d.set(String(k),String(v));out()},removeItem:function(k){d.delete(String(k));out()},clear:function(){d.clear();out()},key:function(i){return Array.from(d.keys())[i]||null},get length(){return d.size}};
Object.defineProperty(window,"localStorage",{value:s});var t=new Map();
Object.defineProperty(window,"sessionStorage",{value:{getItem:function(k){return t.has(String(k))?t.get(String(k)):null},setItem:function(k,v){t.set(String(k),String(v))},removeItem:function(k){t.delete(String(k))},clear:function(){t.clear()},key:function(i){return Array.from(t.keys())[i]||null},get length(){return t.size}}})})()<\/script>`;
  const m=/^\s*<!doctype[^>]*>/i.exec(html);
  return m?m[0]+shim+html.slice(m[0].length):shim+html}
addEventListener("message",e=>{if(save&&frame&&e.source===frame.contentWindow&&e.data&&e.data.gameStreetSave){const id=save,d=e.data.gameStreetSave;store("saves","readwrite",s=>s.put(d,id)).catch(()=>{})}});

async function route(){
  const h=location.hash;
  if(h.startsWith("#add-")){history.replaceState(null,"",location.pathname);receive(h.slice(5))}
  const id=h.startsWith("#play-")?h.slice(6):null;
  if(id===openId)return;
  openId=id;save=null;frame=null;$("stage").replaceChildren();
  $("play").hidden=!id;$("home").hidden=!!id;
  const g=id&&all().find(x=>x.id===id);
  document.title=g?g.name+" | "+config.title:config.title;
  if(!id)return;
  $("playname").textContent=g?g.name:"";
  if(!g||isLink(g)){$("stage").innerHTML=`<p class="oops">${g?`This game lives on another site. <a href="${esc(webLink(g.url))}" target="_blank" rel="noopener noreferrer">Open ${esc(g.name)}</a>`:"This game isn't on the street. It may have been removed, or added on another device only."}</p>`;return}
  const f=document.createElement("iframe");f.title=g.name;f.allow="fullscreen; autoplay";
  if(g.html!==undefined){
    const data=await store("saves","readonly",s=>s.get(g.key)).catch(()=>null);
    if(openId!==id)return;
    f.setAttribute("sandbox","allow-scripts allow-forms allow-modals allow-pointer-lock allow-popups");f.srcdoc=withSaves(g.html,data);save=g.key}
  else f.src=g.play;
  frame=f;$("stage").append(f);f.onload=()=>f.focus()}

/* ---------- adding ---------- */
function freeId(name){const b=slug(name);let id=b,n=2;while(all().some(g=>g.id===id))id=b+"-"+n++;return id}
async function keep(g){await store("games","readwrite",s=>s.put(g));g.key=g.id;mine.push(g);draw()}
function kind(){const link=$("addform").kind.value==="link";$("linkrow").hidden=!link;$("filerow").hidden=link}
$("addform").addEventListener("change",e=>{if(e.target.name==="kind")kind();
  if(e.target.id==="gfile"&&e.target.files[0]&&!$("gname").value)e.target.files[0].text().then(t=>{
    const title=new DOMParser().parseFromString(t,"text/html").title.trim();
    if(!$("gname").value)$("gname").value=(title||$("gfile").files[0].name.replace(/\.html?$/i,"")).slice(0,40)})});
$("addform").addEventListener("submit",async e=>{
  e.preventDefault();const err=m=>{$("adderr").textContent=m};err("");
  const name=$("gname").value.trim(),g={id:freeId(name),name,blurb:$("gblurb").value.trim(),emoji:$("gemoji").value.trim()||"🎲",color:$("gcolor").value};
  if(!name)return err("Give the game a name.");
  if(e.target.kind.value==="link"){g.url=webLink($("glink").value.trim());if(!g.url)return err("Paste a full link that starts with https://")}
  else{const f=$("gfile").files[0];if(!f)return err("Choose the game's .html file.");
    g.html=await f.text();if(!/<[a-z!]/i.test(g.html))return err("That file isn't a web page. Choose a file that ends in .html.")}
  try{await keep(g)}catch{return err("This browser couldn't save the game. Private windows often block saving, so try a normal one.")}
  $("add").close();e.target.reset();kind();toast(name+" is on your street")});

/* ---------- sharing ---------- */
let tt;function toast(m){$("toast").textContent=m;clearTimeout(tt);tt=setTimeout(()=>$("toast").textContent="",3200)}
const home=()=>location.origin+location.pathname;
async function copy(t,msg){try{await navigator.clipboard.writeText(t);toast(msg);return true}catch{return false}}
async function send(title,url){
  if(navigator.share)try{await navigator.share({title,url});return}catch(e){if(e.name==="AbortError")return}
  if(!await copy(url,"Link copied"))sheet(`<h2 id="infoh">Copy this link</h2><input readonly value="${esc(url)}"><div class="acts"><button class="sign" data-close>Done</button></div>`)}
const pack=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const unpack=s=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0))));
function sheet(html){$("infobody").innerHTML=html;if(!$("info").open)$("info").showModal()}
function receive(code){
  let g;try{const d=unpack(code);g={name:String(d.n||"").trim().slice(0,40),blurb:String(d.b||"").slice(0,90),emoji:String(d.e||"🎲").slice(0,8),color:colour(d.c),url:webLink(d.u)}}catch{}
  if(!g||!g.name||!g.url)return sheet('<h2 id="infoh">This link is broken</h2><p>Ask for the link again. Part of it may be missing.</p><div class="acts"><button class="sign" data-close>OK</button></div>');
  if(all().some(x=>x.url===g.url))return toast(g.name+" is already on your street");
  sheet(`<h2 id="infoh">Add ${esc(g.name)}?</h2><p>Someone shared this game with you. It opens on <b>${esc(new URL(g.url).host)}</b>, so add it only if you trust that site.</p><div class="acts"><button class="plain" data-close>No thanks</button><button class="sign" id="accept">Add game</button></div>`);
  $("accept").onclick=async()=>{g.id=freeId(g.name);try{await keep(g);$("info").close();toast(g.name+" is on your street")}catch{toast("This browser couldn't save the game")}}}

function entry(g){const e={id:g.key,name:g.name,blurb:g.blurb,emoji:g.emoji,color:g.color};if(isLink(g))e.url=g.url;else e.play="games/"+g.key+".html";return e}
function shareGame(g){
  const gh="https://github.com/"+config.repo,file=g.key+".html",steps=[];
  if(!isLink(g))steps.push(`Save the game file as <b>${esc(file)}</b>, then upload it on GitHub.<div class="acts"><button class="plain" id="dl">Save file</button><a class="sign" href="${esc(gh)}/upload/main/games" target="_blank" rel="noopener">Upload</a></div>`);
  steps.push(`Copy the new games list. Open the list on GitHub, replace everything in it with what you copied, and press Commit changes.<div class="acts"><button class="plain" id="cp">Copy list</button><a class="sign" href="${esc(gh)}/edit/main/games.json" target="_blank" rel="noopener">Open list</a></div>`);
  sheet(`<h2 id="infoh">Share ${esc(g.name)}</h2>${isLink(g)?'<p>Send a link that adds this game to a friend\'s street.</p><div class="acts"><button class="sign" id="sendone">Send link</button></div>':"<p>This game is only on this device. Put it on the street for everyone, then share the street.</p>"}
  <p><b>Put it on the street for everyone</b><br>Only the owner of this site can do this.</p><ol>${steps.map(s=>"<li>"+s+"</li>").join("")}</ol><p>It shows up for everyone in a minute or two. Then remove the copy on this device.</p><div class="acts"><button class="plain" data-close>Close</button></div><textarea id="listtext" readonly hidden rows="8"></textarea>`);
  if($("sendone"))$("sendone").onclick=()=>send(g.name,home()+"#add-"+pack({n:g.name,b:g.blurb,e:g.emoji,c:g.color,u:g.url}));
  if($("dl"))$("dl").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([g.html],{type:"text/html"}));a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
  $("cp").onclick=async()=>{let c;try{c=await fetchConfig()}catch{return toast("Couldn't load the current list. Check your connection.")}
    const t=JSON.stringify({...c,games:c.games.filter(x=>x.id!==g.key).concat(entry(g))},null,2)+"\n";
    if(!await copy(t,"List copied")){$("listtext").hidden=false;$("listtext").value=t;$("listtext").select()}}}

document.addEventListener("click",async e=>{
  const t=e.target.closest("button");if(!t)return;
  if("close" in t.dataset)t.closest("dialog").close();
  else if(t.id==="addbtn"){$("adderr").textContent="";$("add").showModal()}
  else if(t.id==="share")send(config.title,home());
  else if(t.dataset.send)shareGame(mine.find(g=>g.id===t.dataset.send));
  else if(t.dataset.remove){const g=mine.find(x=>x.id===t.dataset.remove);
    sheet(`<h2 id="infoh">Remove ${esc(g.name)}?</h2><p>The game and its saved progress will be deleted from this device.</p><div class="acts"><button class="plain" data-close>Keep it</button><button class="sign" id="yes">Remove</button></div>`);
    $("yes").onclick=async()=>{try{await store("games","readwrite",s=>s.delete(g.key));await store("saves","readwrite",s=>s.delete(g.key)).catch(()=>{});mine=mine.filter(x=>x!==g);draw();toast(g.name+" removed")}catch{toast("Couldn't remove the game")}$("info").close()}}});

/* ---------- start ---------- */
async function fetchConfig(){const r=await fetch("games.json",{cache:"no-cache"});if(!r.ok)throw Error(r.status);const c=await r.json();if(!Array.isArray(c.games))throw Error("no games list");return c}
(async()=>{
  try{const c=await fetchConfig();config={...config,...c,games:c.games.filter(g=>g&&g.id&&g.name&&(g.play||webLink(g.url)))}}
  catch{problem="The games list didn't load. Check your connection and reload. If you just edited games.json, look for a missing comma or quote."}
  try{mine=await store("games","readonly",s=>s.getAll());
    /* a game published since under the same id must not hide this device's copy */
    mine.forEach(g=>{g.key=g.id;if(config.games.some(x=>x.id===g.id))g.id+="-mine"})}catch{mine=[]}
  draw();addEventListener("hashchange",route);route()})();
})();
