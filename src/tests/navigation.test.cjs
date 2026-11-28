const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const source=html.match(/<script>\s*\/\/ Browser history[\s\S]*?<\/script>/)[0].replace(/^<script>|<\/script>$/g,'');
test('Back closes the gift, then returns to the previous tab; Forward restores it',()=>{
 let view='today', index=0;const entries=[null],listeners={};
 const history={state:null,replaceState(s){this.state=s;entries[index]=s},pushState(s){entries.splice(++index);entries[index]=s;this.state=s},back(){if(index){this.state=entries[--index];listeners.popstate({state:this.state})}}};
 const window={sw(v){view=v},addEventListener(n,fn){listeners[n]=fn}};
 const context={window,history,location:{pathname:'/schedule/',search:''},document:{querySelector(){return {id:'v-'+view}}},Map};
 vm.runInNewContext(source,context);
 window.sw('cal');window.sw('cal');assert.equal(index,1);
 const dialog={className:'anniversary-dialog',open:true,close(){this.open=false;window.ScheduleNavigation.closed(this)},showModal(){this.open=true}};
 window.ScheduleNavigation.opened(dialog);assert.equal(index,2);
 history.back();assert.equal(dialog.open,false);assert.equal(view,'cal');assert.equal(index,1);
 history.back();assert.equal(view,'today');assert.equal(index,0);
 listeners.popstate({state:entries[2]});assert.equal(view,'cal');assert.equal(dialog.open,true);
});
