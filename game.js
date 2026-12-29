"use strict";
(() => {
const VN=window.VisualNovel;
const $=id=>document.getElementById(id);
let state=null,timer=null,overlayId=null;
function message(text){$("status").textContent=text;$("settingsStatus").textContent=text;}
function pause(){clearTimeout(timer);timer=null;}
function schedule(){
  pause();
  if(!state || !state.auto || overlayId || document.querySelector("dialog[open]") || !["linear","interaction"].includes(state.scene.mode)) return;
  const words=VN.view.describe(state.scene).join(" ").trim().split(/\s+/).length;
  timer=setTimeout(()=>advance(),Math.max(2600,Math.min(12000,words*260)));
}
function auto(value){
  if(!state)return;
  state.auto=value;
  $("auto").textContent=value?"AUTO ON":"AUTO OFF";
  $("auto").setAttribute("aria-pressed",String(value));
  $("settingsAuto").textContent=value?"AUTO ON":"AUTO OFF";
  $("settingsAuto").setAttribute("aria-pressed",String(value));
  schedule();
}
function render(){
  pause();overlayId=null;$("overlay").hidden=true;
  VN.view.render(state.scene,state.current,{advance,activate});
  $("tools").hidden=state.current===state.story.start;
  $("reader").hidden=false;
  message(state.scene.mode==="unlinked"?"Frame ini tidak memiliki koneksi lanjutan pada sumber. Gunakan RESTART.":"");
  schedule();
}
function enter(id){
  if(!state.enter(id)){message("Tujuan tidak tersedia.");return;}
  if(state.current===state.story.start)auto(false);
  render();
}
function advance(){
  if(!state || overlayId || document.querySelector("dialog[open]"))return;
  const h=VN.continuation(state.scene);
  if(h)activate(h);
}
function activate(h){
  if(!state || overlayId || document.querySelector("dialog[open]"))return;
  const a=h.actions[0];if(!a)return;
  if(a.kind==="SETTINGS"){$("settings").showModal();pause();return;}
  if(a.kind==="RESTART"){restart();return;}
  if(a.kind==="OVERLAY"){
    const scene=state.story.scenes[a.target];if(!scene)return;
    overlayId=a.target;pause();VN.view.overlay(scene);return;
  }
  if(a.kind==="NAVIGATE")enter(a.target);
}
function closeOverlay(){overlayId=null;$("overlay").hidden=true;schedule();}
function restart(){state.reset();auto(false);render();}
function save(){message(VN.storage.save(state.snapshot())?"Progres tersimpan di browser ini.":"Penyimpanan tidak tersedia.");}
function load(){
  if(!state.restore(VN.storage.load())){message("Simpanan tidak tersedia atau tidak valid.");return;}
  auto(false);render();message("Simpanan dimuat.");
}
function history(){
  pause();const box=$("logItems");box.replaceChildren();
  for(const id of state.history){
    const texts=VN.view.describe(state.story.scenes[id]);if(!texts.length)continue;
    const p=document.createElement("div");p.className="log-entry";p.textContent=texts.join("\n");box.append(p);
  }
  $("log").showModal();box.scrollTop=box.scrollHeight;
}
$("auto").onclick=()=>auto(!state.auto);
$("settingsAuto").onclick=()=>auto(!state.auto);
$("save").onclick=save;$("load").onclick=load;$("restart").onclick=restart;$("history").onclick=history;
$("closeLog").onclick=()=>$("log").close();
$("closeSettings").onclick=()=>$("settings").close();
$("closeOverlay").onclick=closeOverlay;
$("overlay").addEventListener("click",e=>{if(e.target===$("overlay"))closeOverlay();});
for(const id of ["log","settings"])$(id).addEventListener("close",schedule);
document.querySelectorAll("[data-command]").forEach(b=>b.onclick=()=>{
  $("settings").close();
  const commands={history,save,load,restart};commands[b.dataset.command]?.();
});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape" && overlayId){closeOverlay();return;}
  if(e.repeat || ![" ","Enter"].includes(e.key) || overlayId || document.querySelector("dialog[open]"))return;
  if(["BUTTON","INPUT","TEXTAREA"].includes(document.activeElement?.tagName))return;
  if(state?.scene.mode==="linear"){e.preventDefault();advance();}
});
new ResizeObserver(VN.view.resize).observe($("viewport"));
fetch("story.json").then(r=>{if(!r.ok)throw Error(r.status);return r.json();}).then(story=>{
  VN.view.setVectorPaths(story.vectorPaths);state=new VN.GameState(story);VN.view.resize();render();
}).catch(error=>{$("tools").hidden=false;message("Cerita gagal dimuat. Jalankan melalui server lokal.");console.error(error);});
})();
