"use strict";
(() => {
const VN=window.VisualNovel;
const slot="disen-interaktif-final-save-v1";
VN.storage={
  save(data){try{localStorage.setItem(slot,JSON.stringify(data));return true;}catch{return false;}},
  load(){try{return JSON.parse(localStorage.getItem(slot) || "null");}catch{return null;}}
};
})();
