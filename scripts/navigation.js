"use strict";
(() => {
const VN=window.VisualNovel=window.VisualNovel || {};
function controls(scene) {
  if(scene.mode==="choice") return scene.choiceIds.map(id=>scene.hotspots.find(h=>h.id===id && h.event==="ON_CLICK")).filter(Boolean);
  if(scene.mode==="lobby") {
    const list=scene.hotspots.filter(h=>h.event==="ON_CLICK");
    const gear=scene.layers.find(n=>n.id==="110:9");
    const restart=scene.layers.find(n=>n.id==="-1:8");
    if(gear) list.push({...gear,label:"Pilih Bahasa",enLabel:"Choose language",actions:[{kind:"LANGUAGE"}]});
    if(restart) list.push({...restart,x:185,y:658,w:353,h:169,label:restart.text,enLabel:restart.en || "Restart",actions:[{kind:"RESTART"}]});
    return list;
  }
  if(scene.mode==="interaction") {
    const h=scene.hotspots.find(h=>h.event==="ON_CLICK");
    return h?[{...h,label:"Lanjutkan dialog melalui karakter"}]:[];
  }
  if(scene.mode==="ending") {
    const h=scene.hotspots.find(h=>h.event==="ON_CLICK" && h.actions.some(a=>a.kind==="NAVIGATE"));
    if(!h)return [];
    const label=scene.layers.find(n=>n.text==="Restart");
    const button=label && scene.layers.find(n=>n.image==="assets/UI Asset/Button.png" &&
      label.x>=n.x && label.y>=n.y && label.x<n.x+n.w && label.y<n.y+n.h);
    return [{...h,...(button?{x:button.x,y:button.y,w:button.w,h:button.h,m:button.m}:{}),
      label:"Mulai ulang",enLabel:"Restart",actions:[{kind:"RESTART"}]}];
  }
  return [];
}
function continuation(scene) {
  if(!["linear","interaction"].includes(scene.mode)) return null;
  return scene.hotspots.find(h=>h.event==="ON_CLICK" && h.actions.some(a=>a.kind==="NAVIGATE")) || null;
}
function validScene(story,id) {
  return typeof id==="string" && !!story.scenes[id] && !["reference","overlay"].includes(story.scenes[id].mode);
}
VN.controls=controls;VN.continuation=continuation;VN.validScene=validScene;
})();
