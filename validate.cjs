"use strict";
const fs=require("fs"),path=require("path"),vm=require("vm"),assert=require("assert");
const data=JSON.parse(fs.readFileSync(path.join(__dirname,"story.json"),"utf8"));
const context=vm.createContext({window:{},localStorage:{setItem(){},getItem(){return null;}}});
for(const file of ["navigation.js","state.js","storage.js"])
  vm.runInContext(fs.readFileSync(path.join(__dirname,"scripts",file),"utf8"),context);
const VN=context.window.VisualNovel;
const seen=new Set(),queue=[data.start],images=new Set();
let edges=0,choices=0;
for(const [id,scene] of Object.entries(data.scenes)) {
  assert(scene.width>0 && scene.height>0,id+" ukuran");
  for(const l of scene.layers) {
    assert([l.x,l.y,l.w,l.h,...l.m].every(Number.isFinite),id+" geometri");
    if(l.image){assert(fs.existsSync(path.join(__dirname,l.image)),id+" "+l.image);images.add(l.image);}
  }
  for(const h of scene.hotspots) for(const a of h.actions)
    if(["NAVIGATE","OVERLAY"].includes(a.kind))assert(data.scenes[a.target],id+" -> "+a.target);
}
while(queue.length) {
  const id=queue.shift();
  if(seen.has(id))continue;
  seen.add(id);
  const scene=data.scenes[id],controls=VN.controls(scene);
  assert(scene.mode!=="reference",id+" referensi terjangkau");
  let actions=[];
  if(["linear","interaction"].includes(scene.mode)){
    const h=VN.continuation(scene);assert(h,id+" kelanjutan");actions=h.actions;
  } else if(scene.mode==="choice") {
    assert.equal(controls.length,scene.choiceIds.length,id+" pilihan");
    choices+=controls.length;
    actions=controls.flatMap(h=>h.actions);
    actions.push(...scene.hotspots.filter(h=>h.event==="DRAG").flatMap(h=>h.actions));
  } else if(scene.mode==="lobby")actions=controls.flatMap(h=>h.actions);
  else if(scene.mode==="overlay")continue;
  else assert(["ending","unlinked"].includes(scene.mode),id+" mode");
  for(const a of actions) if(["NAVIGATE","OVERLAY"].includes(a.kind)) {
    edges++;queue.push(a.target);
  }
}
const expected=Object.values(data.scenes).filter(s=>s.mode!=="reference").length;
assert.equal(seen.size,expected,"Frame terjangkau");
assert(seen.has("98:269"),"BAD ENDING tidak terjangkau");
assert.equal(data.scenes["98:269"].mode,"ending","BAD ENDING bukan scene ending");
const speaker=/^(MILA|RAFLY|NENENG|PUTRI|IBU)$/i;
for(const [id,scene] of Object.entries(data.scenes)) for(const layer of scene.layers) {
  if(layer.type==="TEXT" && speaker.test((layer.text||"").trim()) && layer.color==="rgba(255,255,255,1.0000)") {
    assert.equal(layer.font,"Pixelify Sans",id+" nama karakter font");
    assert.equal(layer.fontSize,32,id+" nama karakter ukuran");
    assert.equal(layer.style,"Regular",id+" nama karakter weight");
    assert.equal(layer.lineHeight,32,id+" nama karakter line-height");
  }
}
assert(data.scenes["65:449"].layers.some(l=>l.image==="assets/Karakter/Mila/Mila-berpikir.png"),"Karakter Mila frame 65:449 hilang");
assert(data.scenes["65:449"].hotspots.some(h=>h.actions.some(a=>a.kind==="NAVIGATE"&&a.target==="65:455")),"Navigasi frame 65:449 hilang");
const rainLayers=Object.values(data.scenes).flatMap(s=>s.layers).filter(l=>l.image==="assets/figma/925bd92c32ad57384c50db6a022fa2d22470a730.jpg");
assert(rainLayers.length>0 && rainLayers.every(l=>l.blendMode==="screen"),"Layer hujan harus screen blend di atas background");
const state=new VN.GameState(data);
assert(state.enter("65:455"));const save=state.snapshot();
assert(state.enter("80:2"));assert(state.restore(save));assert.equal(state.current,"65:455");
assert(state.restore({version:1,current:"98:269",history:["98:269"]}));
assert(!state.restore({version:1,current:"65:455",history:[]}));
state.reset();assert.equal(state.current,data.start);assert.equal(state.auto,false);
console.log(JSON.stringify({reachableFrames:seen.size,referenceFrames:Object.keys(data.scenes).length-seen.size,choiceButtons:choices,edges,uniqueImages:images.size,state:"passed"},null,2));
