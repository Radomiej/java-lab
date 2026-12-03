import {createGameInterop} from './gameInterop.js';
import {test,vi,expect} from 'vitest';
test('canvas handles right-click and Tab, then removes handlers on disposal',()=>{
 vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockImplementation(()=>new Proxy({}, {get:()=>()=>{}}));
 const canvas=document.createElement('canvas'),bridge=createGameInterop(canvas);
 try{for(const kind of ['contextmenu','keydown']){const e=kind==='keydown'?new KeyboardEvent(kind,{key:'Tab',cancelable:true}):new MouseEvent(kind,{cancelable:true});canvas.dispatchEvent(e);expect(e.defaultPrevented).toBe(true);}}finally{bridge.dispose();vi.restoreAllMocks();}
 const e=new MouseEvent('contextmenu',{cancelable:true});canvas.dispatchEvent(e);expect(e.defaultPrevented).toBe(false);
});
