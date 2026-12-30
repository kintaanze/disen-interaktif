"use strict";
(async () => {
  const frame=document.getElementById("game"), result=document.getElementById("result");
  const preview=new URLSearchParams(location.search).get("scene");
  if(preview) {
    document.body.replaceChildren(frame);
    Object.assign(document.body.style,{margin:"0",overflow:"hidden"});
    Object.assign(frame.style,{width:"100vw",height:"100vh",border:"0",display:"block"});
    if(new URLSearchParams(location.search).has("mobile")) {
      Object.assign(document.body.style,{background:"#211823",display:"grid",placeItems:"center"});
      Object.assign(frame.style,{width:"min(390px, 100vw)",height:"min(844px, 100vh)"});
    }
    const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
    for(let i=0;i<200 && !frame.contentDocument?.querySelector("[data-scene-id]");i++)await sleep(50);
    const doc=frame.contentDocument, storage=frame.contentWindow.localStorage;
    const slot="disen-interaktif-final-save-v1", previous=storage.getItem(slot);
    try {
      storage.setItem(slot,JSON.stringify({version:1,current:preview,history:[preview]}));
      doc.getElementById("load").click();
    } finally {
      if(previous===null)storage.removeItem(slot);else storage.setItem(slot,previous);
    }
    return;
  }
  const report={};
  const check=(ok,label)=>{if(!ok)throw Error(label);};
  const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const localized=(lang,id,en)=>lang==="en"?en:id;
  try {
    const data=await (await fetch("../story.json")).json();
    for(let i=0;i<200 && !frame.contentDocument?.querySelector("[data-scene-id]");i++) await sleep(50);
    const win=frame.contentWindow, doc=frame.contentDocument;
    const id=()=>doc.getElementById("canvas").dataset.sceneId;
    const click=id=>doc.getElementById(id).click();
    const buttons=()=>Array.from(doc.querySelectorAll("#hotspots button"));
    const hit=b=>{
      const r=b.getBoundingClientRect();
      return doc.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===b;
    };
    check(id()===data.start,"Lobby gagal dimuat");
    if(doc.documentElement.lang==="en"){click("language");Array.from(doc.querySelectorAll("#overlayArt button")).find(b=>b.getAttribute("aria-label")==="Bahasa Indonesia").click();}
    // Use reduced motion during graph traversal.
    const media=win.matchMedia.bind(win);
    win.matchMedia=q=>q.includes("prefers-reduced-motion")?{matches:true}:media(q);
    const errors=[];
    win.addEventListener("error",e=>errors.push(e.message || "Resource error"),true);
    win.addEventListener("unhandledrejection",e=>errors.push(String(e.reason)));
    const slot="disen-interaktif-final-save-v1";
    const previous=win.localStorage.getItem(slot);
    const visited=new Set(), transitions=[];
    function visit(sceneId) {
      win.scrollTo(0,0);
      check(id()===sceneId,"Scene berbeda: "+sceneId+" / "+id());
      if(visited.has(sceneId))return;
      visited.add(sceneId);
      const scene=data.scenes[sceneId];
      const rendered=new Map(Array.from(doc.querySelectorAll("#art .layer"),el=>[el.dataset.layerId,el]));
      for(const layer of scene.layers) {
        if(layer.hidden)continue;
        const el=rendered.get(layer.id);
        check(el,"Layer tidak dirender "+sceneId+" / "+layer.id);
        if(layer.text && !layer.paths?.length)
          check(el.querySelector("span")?.textContent===(doc.documentElement.lang==="en"?(layer.en??layer.text):layer.text),"Teks berubah "+sceneId+" / "+layer.id);
        if(layer.text && layer.font==="Pixelify Sans" && layer.text.trim()!=="SURAT PEMBERITAHUAN" &&
           ["linear","interaction","ending","unlinked"].includes(scene.mode))
          check(getComputedStyle(el).fontFamily.includes("Pixelify Sans"),"Font dialog tidak konsisten "+sceneId+" / "+layer.id);
        if(layer.type==="TEXT" && /^(MILA|RAFLY|NENENG|PUTRI|IBU)$/i.test(layer.text.trim()) &&
           layer.color==="rgba(255,255,255,1.0000)" && ["linear","interaction","ending","unlinked"].includes(scene.mode)) {
          const css=getComputedStyle(el);
          check(css.fontFamily.includes("Pixelify Sans") && css.fontSize==="32px" && css.fontWeight==="400" && css.lineHeight==="32px",
            "Font nama karakter tidak konsisten "+sceneId+" / "+layer.id+" ("+[css.fontFamily,css.fontSize,css.fontWeight,css.lineHeight].join(", ")+")");
        }
        if(layer.blendMode)
          check(el.querySelector(".image-fill")?.style.mixBlendMode===layer.blendMode,"Blend layer salah "+sceneId+" / "+layer.id);
        if(layer.paths?.length)
          check(el.querySelectorAll("svg path").length===layer.paths.length,"Vektor hilang "+sceneId+" / "+layer.id);
      }
      if(scene.mode==="ending"){
        const restart=buttons().find(b=>b.getAttribute("aria-label")===localized(doc.documentElement.lang,"Mulai ulang","Restart"));
        check(restart,"Restart ending tidak tersedia "+sceneId);
        restart.click();check(id()===data.start,"Restart ending gagal "+sceneId);return;
      }
      if(scene.mode==="unlinked")return;
      if(["linear","interaction"].includes(scene.mode)) {
        const h=scene.hotspots.find(h=>h.event==="ON_CLICK" && h.actions.some(a=>a.kind==="NAVIGATE"));
        check(h && buttons().length===1,"Kelanjutan tidak tersedia "+sceneId);
        check(hit(buttons()[0]),"Area klik tidak terjangkau "+sceneId);
        const surface=buttons()[0], r=surface.getBoundingClientRect();
        for(const [x,y] of [[0.1,0.1],[0.9,0.1],[0.5,0.8],[0.1,0.9]]) {
          const px=r.left+r.width*x, py=r.top+r.height*y;
          if(px>=0 && py>=0 && px<win.innerWidth && py<win.innerHeight)
            check(doc.elementFromPoint(px,py)===surface,"Area permainan tertutup "+sceneId);
        }
        buttons()[0].click();transitions.push([sceneId,id()]);
        check(id()===h.actions[0].target,"Tujuan linear salah "+sceneId);
        visit(id());return;
      }
      if(scene.mode==="lobby") {
        const b=buttons().find(b=>b.getAttribute("aria-label")===(doc.documentElement.lang==="en"?"Start game":"Mulai"));
        check(b,"Start tidak tersedia");b.click();visit(id());return;
      }
      if(scene.mode==="choice") {
        check(buttons().length===scene.choiceIds.length,"Jumlah pilihan salah "+sceneId);
        click("save");
        const checkpoint=win.localStorage.getItem(slot);
        for(const choiceId of scene.choiceIds) {
          const h=scene.hotspots.find(h=>h.id===choiceId && h.event==="ON_CLICK");
          const b=buttons().find(b=>b.getAttribute("aria-label")===(doc.documentElement.lang==="en"?h.enLabel:h.label));
          check(b,"Pilihan tidak tersedia "+choiceId);
          check(hit(b),"Area pilihan tertutup "+choiceId);
          b.click();transitions.push([sceneId,id()]);
          check(id()===h.actions[0].target,"Tujuan pilihan salah "+choiceId);
          visit(id());
          win.localStorage.setItem(slot,checkpoint);click("load");
          check(id()===sceneId,"Load checkpoint gagal "+sceneId);
          if(sceneId==="134:581" && choiceId===scene.choiceIds[0]) {
            const drag=scene.hotspots.find(h=>h.id===choiceId && h.event==="DRAG");
            const d=buttons().find(b=>b.getAttribute("aria-label")===(doc.documentElement.lang==="en"?h.enLabel:h.label));
            d.dispatchEvent(new win.PointerEvent("pointerdown",{clientX:10,clientY:10}));
            d.dispatchEvent(new win.PointerEvent("pointerup",{clientX:80,clientY:10}));
            check(id()===drag.actions[0].target,"Tujuan drag salah");
            transitions.push([sceneId,id()]);visit(id());
            win.localStorage.setItem(slot,checkpoint);click("load");
          }
        }
      }
    }
    try {
      visit(data.start);
      const expected=Object.values(data.scenes).filter(s=>!["reference","overlay"].includes(s.mode)).length;
      check(visited.size===expected,"Cakupan scene "+visited.size+" / "+expected);
      report.scenes=visited.size;
      click("restart");click("language");
      const choose=label=>Array.from(doc.querySelectorAll("#overlayArt button")).find(b=>b.getAttribute("aria-label")===label);
      check(choose("Bahasa Inggris"),"Pilihan bahasa tidak tersedia");
      choose("Bahasa Inggris").click();
      check(doc.documentElement.lang==="en","Bahasa Inggris gagal");
      visited.clear();visit(data.start);
      check(visited.size===expected,"Cakupan bahasa Inggris");
      report.englishScenes=visited.size;report.transitions=transitions.length;
      click("restart");buttons().find(b=>b.getAttribute("aria-label")==="Start game").click();
      const before=id();click("save");click("language");choose("Bahasa Indonesia").click();
      check(id()===before && doc.documentElement.lang==="id","Peralihan mengubah progres");
      check(win.localStorage.getItem("disen-interaktif-language")==="id","Preferensi tidak tersimpan");
      click("load");check(id()===before && doc.documentElement.lang==="id","Load lintas bahasa gagal");
      click("restart");
      click("restart");check(id()===data.start,"Restart gagal");
      buttons().find(b=>b.getAttribute("aria-label")==="Cara Bermain").click();
      check(!doc.getElementById("overlay").hidden,"Petunjuk gagal dibuka");click("closeOverlay");
      buttons().find(b=>b.getAttribute("aria-label")==="Mulai").click();
      const first=id();click("save");buttons()[0].click();
      check(id()!==first,"Klik lanjut gagal");click("load");check(id()===first,"Load gagal");
      click("history");check(doc.getElementById("log").open,"History gagal");
      click("closeLog");click("auto");
      for(let i=0;i<160 && id()===first;i++)await sleep(100);
      check(id()!==first,"Auto tidak melanjutkan");click("auto");click("restart");
      frame.width="390";frame.height="844";await sleep(250);
      check(win.matchMedia("(max-width:700px)").matches,"Media query mobile gagal");
      check(win.getComputedStyle(doc.getElementById("reader")).display!=="none","Pembaca mobile tersembunyi");
      buttons().find(b=>b.getAttribute("aria-label")==="Mulai").click();
      const mobileFirst=id();doc.getElementById("reader").click();
      check(id()!==mobileFirst,"Klik pembaca mobile gagal");
      report.controls="AUTO, HISTORY, SAVE, LOAD, RESTART, petunjuk lulus";
      click("restart");visited.clear();visit(data.start);
      check(visited.size===expected,"Cakupan mobile Indonesia");
      click("restart");click("language");choose("Bahasa Inggris").click();
      visited.clear();visit(data.start);check(visited.size===expected,"Cakupan mobile Inggris");
      click("restart");frame.width="1366";frame.height="768";await sleep(250);
      visited.clear();visit(data.start);check(visited.size===expected,"Cakupan laptop Inggris");
      click("restart");click("language");choose("Bahasa Indonesia").click();
      visited.clear();visit(data.start);check(visited.size===expected,"Cakupan laptop Indonesia");
      report.mobile="390 × 844, kedua bahasa lulus";
      report.laptop="1366 × 768, kedua bahasa lulus";
      report.desktop="1200 × 800, kedua bahasa lulus";
      const images=[...new Set(Object.values(data.scenes).filter(s=>s.mode!=="reference").flatMap(s=>s.layers.map(l=>l.image).filter(Boolean)))];
      let cursor=0;
      await Promise.all(Array.from({length:12},async()=>{
        while(cursor<images.length) {
          const path=images[cursor++], img=new Image();
          img.src="../"+encodeURI(path).replace(/#/g,"%23");
          try{await img.decode();}catch{throw Error("Gambar gagal: "+path);}
        }
      }));
      report.images=images.length;
      await doc.fonts.ready;
      check(doc.fonts.check('28px "Pixelify Sans"',"Mila"),"Font dialog Pixelify Sans gagal dimuat");
      check(errors.length===0,"Kesalahan browser: "+errors.join("; "));
      report.javascriptErrors=errors.length;
    } finally {
      if(previous===null)win.localStorage.removeItem(slot);else win.localStorage.setItem(slot,previous);
    }
    result.textContent="LULUS\n"+JSON.stringify(report,null,2);
    result.dataset.status="passed";
  } catch(error) {
    result.textContent="GAGAL: "+error.stack;result.dataset.status="failed";
  }
})();
