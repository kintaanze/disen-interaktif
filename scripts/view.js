"use strict";
(() => {
const VN=window.VisualNovel;
let vectorPaths={},language="id";
function setLanguage(value){language=value==="en"?"en":"id";}
function textFor(n){return language==="en"?(n.en??n.text):n.text;}
function setVectorPaths(paths){vectorPaths=paths || {};}
function clipPath(el,path){
  if(path)el.style.clipPath='path("'+path+'")';
}
function renderPaths(el,n){
  const ns="http://www.w3.org/2000/svg";
  const svg=document.createElementNS(ns,"svg");
  svg.setAttribute("viewBox","0 0 "+n.w+" "+n.h);
  svg.setAttribute("preserveAspectRatio","none");
  svg.setAttribute("aria-hidden","true");
  svg.style.cssText="display:block;width:100%;height:100%;overflow:visible";
  for(const item of n.paths){
    const d=vectorPaths[item.blob];if(!d)continue;
    const path=document.createElementNS(ns,"path");
    path.setAttribute("d",d);
    path.setAttribute("fill",item.fill);
    path.setAttribute("fill-rule",item.rule || "nonzero");
    svg.append(path);
  }
  el.style.overflow="visible";el.append(svg);
}
function place(el, n) {
  Object.assign(el.style, {
    left:n.x+"px", top:n.y+"px", width:n.w+"px", height:n.h+"px",
    transform:"matrix("+n.m.join(",")+",0,0)"
  });
}
function renderLayers(container, scene) {
  container.replaceChildren();
  for (const raw of scene.layers) {
    const n=language==="en"&&raw.enLayout?{...raw,...raw.enLayout}:raw;
    if(n.hidden)continue;
    const el = document.createElement("div");
    el.className = "layer";
    el.dataset.layerId = n.id;
    place(el,n);
    el.style.opacity = n.opacity;
    if(n.blur) el.style.filter = "blur("+n.blur+"px)";
    if(n.brightness)el.style.filter="brightness("+n.brightness+")";
    if (n.radius) el.style.borderRadius = n.radius+"px";
    else if (n.type === "ELLIPSE") el.style.borderRadius = "50%";
    if(n.maskClips?.length)clipPath(el,n.maskClips[0]);
    if(n.paths?.length) {
      renderPaths(el,n);
    } else if (n.text) {
      el.classList.add("text");
      const span = document.createElement("span");
      span.textContent = textFor(n);
      if(["MILA","RAFLI","NENENG","PUTRI"].includes(n.text)){
        span.style.whiteSpace="pre";
        span.style.overflowWrap="normal";
        span.style.flexShrink="0";
      }
      el.append(span);
      el.style.fontFamily = '"' + n.font + '", sans-serif';
      el.style.fontSize = n.fontSize+"px";
      el.style.fontWeight = /bold/i.test(n.style) ? "700" : /medium|semibold/i.test(n.style) ? "600" : "400";
      el.style.fontStyle = /italic/i.test(n.style) ? "italic" : "normal";
      el.style.color = n.color || "#000";
      el.style.textAlign = ({LEFT:"left",RIGHT:"right",CENTER:"center",JUSTIFIED:"justify"})[n.align] || "left";
      el.style.justifyContent = ({CENTER:"center",BOTTOM:"flex-end"})[n.valign] || "flex-start";
      el.style.lineHeight = n.lineHeight ? n.lineHeight+"px" : "normal";
    } else if (n.image) {
      const surface=document.createElement("div");
      surface.className="image-fill";
      if(n.shapeClip)clipPath(surface,n.shapeClip);
      el.append(surface);
      surface.style.backgroundImage = 'url("' + encodeURI(n.image).replace(/#/g,"%23") + '")';
      if(n.blendMode)surface.style.mixBlendMode=n.blendMode;
      const t=n.crop || {}, a=t.m00 ?? 1, d=t.m11 ?? 1;
      if(a>0 && d>0 && Math.abs(t.m01||0)<0.001 && Math.abs(t.m10||0)<0.001) {
        surface.style.backgroundSize=(100/a)+"% "+(100/d)+"%";
        const x=Math.abs(1-a)<0.0001?50:100*(t.m02||0)/(1-a);
        const y=Math.abs(1-d)<0.0001?50:100*(t.m12||0)/(1-d);
        surface.style.backgroundPosition=x+"% "+y+"%";
      }

    } else if (n.color) {
      el.style.backgroundColor = n.color;
    }
    container.append(el);
  }
}

function describe(scene) {
  return scene.layers.filter(n=>n.text&&!n.hidden).sort((a,b)=>a.y-b.y || a.x-b.x).map(textFor);
}
function makeButton(label,cls,action) {
  const b=document.createElement("button");
  b.type="button";b.className=cls;b.setAttribute("aria-label",label);
  b.addEventListener("click",e=>{e.stopPropagation();action();});
  return b;
}
function sourceButton(h,action) {
  const b=makeButton((language==="en"?(h.enLabel||h.label):h.label) || "Buka","hotspot",action);
  place(b,h);
  if(h.event==="DRAG") b.classList.add("draggable");
  return b;
}
function render(scene,id,callbacks) {
  const art=document.getElementById("art"), host=document.getElementById("hotspots");
  const canvas=document.getElementById("canvas");
  if(canvas.dataset.sceneId && canvas.dataset.sceneId!==id && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const old=art.cloneNode(true);
    old.removeAttribute("id");old.setAttribute("aria-hidden","true");old.classList.add("transition-art");canvas.append(old);
    old.animate([{opacity:1},{opacity:0}],{duration:300,easing:"ease-out"}).finished.then(()=>old.remove(),()=>old.remove());
  }
  canvas.dataset.sceneId=id;
  canvas.setAttribute("aria-label","Visual novel, scene "+id);
  renderLayers(art,scene);host.replaceChildren();
  const controls=VN.controls(scene);
  if(scene.mode==="linear") {
    host.append(makeButton(language==="en"?"Continue dialogue":"Lanjutkan dialog","advance-surface",()=>callbacks.advance()));
  } else {
    for(const h of controls) {
      const b=sourceButton(h,()=>callbacks.activate(h));
      const drag=scene.hotspots.find(x=>x.id===h.id && x.event==="DRAG");
      if(drag) {
        b.classList.add("draggable");
        let origin=null,handled=false;
        b.addEventListener("pointerdown",e=>{
          origin=[e.clientX,e.clientY];handled=false;
          if(e.isTrusted && b.setPointerCapture)b.setPointerCapture(e.pointerId);
        });
        b.addEventListener("pointerup",e=>{
          if(origin && Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>24) {
            handled=true;callbacks.activate(drag);
          }
          origin=null;
        });
        b.addEventListener("pointercancel",()=>{origin=null;handled=false;});
        b.addEventListener("click",e=>{if(handled){e.stopImmediatePropagation();handled=false;}},true);
      }
      host.append(b);
    }
  }
  renderReader(scene,controls,callbacks);
}
function renderReader(scene,controls,callbacks) {
  const box=document.getElementById("reader");
  box.replaceChildren();box.onclick=null;
  const labels=new Set(controls.map(h=>language==="en"?h.enLabel:h.label));
  for(const t of describe(scene)) {
    if(labels.has(t))continue;
    const p=document.createElement("p");p.textContent=t;box.append(p);
  }
  if(scene.mode==="linear") {
    box.classList.add("reader-advance");
    box.onclick=()=>callbacks.advance();
  } else {
    box.classList.remove("reader-advance");
    for(const h of scene.mode==="interaction"?[]:controls) {
      const b=document.createElement("button");b.type="button";b.textContent=(language==="en"?h.enLabel:h.label) || "Buka";
      b.onclick=e=>{e.stopPropagation();callbacks.activate(h);};box.append(b);
    }
  }
}
function overlay(scene) {
  const box=document.getElementById("overlayArt");
  Object.assign(box.style,{width:scene.width+"px",height:scene.height+"px"});
  renderLayers(box,scene);document.getElementById("overlay").hidden=false;
}
function resize() {
  document.getElementById("canvas").style.transform="scale("+document.getElementById("viewport").clientWidth/1672+")";
}
function languageOverlay(selector,choose){
  const box=document.getElementById("overlayArt");
  Object.assign(box.style,{width:selector.width+"px",height:selector.height+"px"});
  renderLayers(box,selector);
  for(const option of selector.options){
    const b=sourceButton({...option,m:[1,0,0,1]},()=>choose(option.lang));
    box.append(b);
  }
  document.getElementById("overlay").hidden=false;
}
VN.view={render,describe,overlay,languageOverlay,resize,setVectorPaths,setLanguage};
})();
