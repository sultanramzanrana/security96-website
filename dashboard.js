
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(()=>{});
const KEY="security96-reports";
const CHECK_API="https://security96-check.sultanramzanrana.workers.dev/";
function load(){try{const v=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(v)?v:[]}catch{return[]}}
function save(v){try{localStorage.setItem(KEY,JSON.stringify(v.slice(0,50)))}catch{}}
function el(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e}
function render(){
 const reports=load();const box=document.getElementById("reports");if(!box)return;
 const sites=new Set(reports.map(r=>r.target).filter(Boolean));
 const high=reports.reduce((n,r)=>n+((r.counts&&r.counts.high)||0),0);
 const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=String(v)};
 set("stat-reports",reports.length);set("stat-sites",sites.size);set("stat-high",high);
 set("stat-last",reports[0]&&reports[0].checked_at?String(reports[0].checked_at).slice(0,10):"—");
 box.replaceChildren();
 if(!reports.length){
   const c=el("div",null,"card");c.append(el("h3","No reports yet"),el("p","Run a check on the home page. Your report will show here, saved on this device only."));
   const p=el("p");const a=el("a","Check my website","btn");a.href="./";p.append(a);c.append(p);box.append(c);return;
 }
 reports.forEach((r,i)=>{
   const c=el("div",null,"card report-card");
   c.append(el("h3",r.target||"Website"));
   const counts=r.counts||{};
   c.append(el("p","Report "+(r.report_id||"")+" · "+(r.checked_at||"")+" · High "+(counts.high??0)+" · Medium "+(counts.medium??0)+" · Low "+(counts.low??0)+" · Info "+(counts.info??0)));
   for(const f of (Array.isArray(r.findings)?r.findings:[])){
     const row=el("p");row.append(el("b","["+String(f.severity||"info").toUpperCase()+"] "+(f.title||"")),document.createElement("br"),el("small",f.fix||""));c.append(row);
   }
   const actions=el("p");
   const dl=el("button","Download report","btn");dl.type="button";
   dl.addEventListener("click",()=>download([r],"security96-report-"+(r.report_id||i)+".json"));
   const del=el("button","Delete","btn");del.type="button";
   del.addEventListener("click",()=>{const v=load();v.splice(i,1);save(v);render();});
   actions.append(dl,document.createTextNode(" "),del);c.append(actions);box.append(c);
 });
}
function download(data,name){
 const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
 const url=URL.createObjectURL(blob);const a=document.createElement("a");
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
const dlAll=document.getElementById("download-all");
if(dlAll)dlAll.addEventListener("click",()=>download(load(),"security96-my-reports.json"));
const clear=document.getElementById("clear-all");
if(clear)clear.addEventListener("click",()=>{save([]);render();});
async function service(){
 const s=document.getElementById("service-status"),d=document.getElementById("service-detail");
 if(!s)return;s.textContent="Checking";if(d)d.textContent="Checking the live service…";
 try{
   // A bad address is refused before any check runs; a clear refusal
   // proves the ownership service is answering.
   const res=await fetch(CHECK_API+"ownership-code",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({url:"not-a-url"})});
   const data=await res.json().catch(()=>({}));
   if(res.status===400){s.textContent="Live";if(d)d.textContent="Ownership code service is live and answering. Owners can make a code and run a check.";}
   else{s.textContent="Check";if(d)d.textContent="Service answered: "+(data.error||res.status);}
 }catch{s.textContent="Offline";if(d)d.textContent="Service could not be reached. Check the connection and try again.";}
}
const re=document.getElementById("recheck-service");
if(re)re.addEventListener("click",service);
render();service();
