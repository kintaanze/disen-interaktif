"use strict";
(() => {
const VN=window.VisualNovel;
class GameState {
  constructor(story){this.story=story;this.reset();}
  reset(){this.current=this.story.start;this.history=[];this.auto=false;}
  get scene(){return this.story.scenes[this.current];}
  enter(id) {
    if(!VN.validScene(this.story,id)) return false;
    if(id===this.story.start){this.reset();return true;}
    this.current=id;this.history.push(id);return true;
  }
  snapshot(){return {version:1,current:this.current,history:this.history.slice()};}
  restore(data){
    if(!data || data.version!==1 || !VN.validScene(this.story,data.current) ||
       !Array.isArray(data.history) || !data.history.every(id=>VN.validScene(this.story,id))) return false;
    if(data.current!==this.story.start && data.history.at(-1)!==data.current) return false;
    this.current=data.current;this.history=data.history.slice();this.auto=false;return true;
  }
}
VN.GameState=GameState;
})();
