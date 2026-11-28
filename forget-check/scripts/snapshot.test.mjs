import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
const html = readFileSync(process.env.FORGET_CHECK_HTML || resolve(import.meta.dirname, '../index.html'), 'utf8');
const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
const snapshotKey = 'forget-check:temporary:v1';
class Element {
  children = []; attributes = {}; hooks = {}; dataset = {}; style = {}; disabled = false;
  classList = {add(){}, remove(){}, toggle(){}};
  set innerHTML(_){ this.children = []; }
  append(...children){ this.children.push(...children); }
  setAttribute(k,v){ this.attributes[k] = v; }
  getAttribute(k){ return this.attributes[k]; }
  addEventListener(k,f){ this.hooks[k] = f; }
  click(){ if(!this.disabled) this.hooks.click?.(); }
}
function boot({locale='ja-JP',data=new Map()}={}) {
  const elements = new Map();
  const el = key => { if(!elements.has(key)) elements.set(key, new Element()); return elements.get(key); };
  const document = {querySelector:el, querySelectorAll:()=>[], createElement:()=>new Element(), createTreeWalker:()=>({nextNode:()=>false}), body:new Element(), documentElement:new Element()};
  if(html.includes('<body data-native-shell="capacitor">')) document.body.dataset.nativeShell = 'capacitor';
  const state = { fail:false };
  const localStorage = {getItem:k=>data.get(k) ?? null, setItem(k,v){ if(state.fail && k===snapshotKey) throw new Error('quota'); data.set(k,v); }};
  const context = vm.createContext({document,localStorage,navigator:{languages:[locale]},window:{setTimeout(){}} , NodeFilter:{SHOW_TEXT:4}});
  vm.runInContext(script, context);
  const select = i => el('#choice-list').children[i].click();
  const go = i => {el('#change-type').click(); select(i);};
  const check = i => el('#check-list').children[i].children[0].click();
  const click = id => el('#'+id).click();
  const out = id => el('#'+id).textContent;
  const tr = key => vm.runInContext('tr('+JSON.stringify(key)+')', context);
  return {el,select,go,check,click,out,tr,data,state};
}
for(const locale of ['ja-JP','en-US','zh-CN','ko-KR','es-ES']) {
  test(locale+' shows restore only for the just-cleared list, while preserving named cross-list restore',()=>{
    const a=boot({locale}); a.select(0); a.check(0); a.click('temporary-save');
    a.go(1); const bName=a.out('current-type-name'); a.check(1); a.click('reset-checks');
    assert.equal(a.out('save-note'),a.tr('cleared')); assert.equal(a.out('current-type-name'),bName);
    assert.equal(a.out('checked-count'),0); assert.equal(a.el('#temporary-restore').disabled,false);
    a.click('temporary-restore'); assert.equal(a.out('current-type-name'),a.tr('fishing')); assert.equal(a.out('checked-count'),1);
    a.click('reset-checks'); assert.equal(a.out('save-note'),a.tr('clearedRestorable'));
    a.click('temporary-restore'); assert.equal(a.out('checked-count'),1);
  });
}
test('failed overwrite reports failure, keeps the old snapshot, and it still restores after reload',()=>{
  const a=boot(); a.select(0); a.check(0); a.click('temporary-save');
  const saved=a.data.get(snapshotKey), status=a.out('temporary-status');
  a.go(1); a.check(1); a.state.fail=true; a.click('temporary-save');
  assert.equal(a.data.get(snapshotKey),saved);
  assert.equal(a.out('temporary-status'),status);
  assert.equal(a.out('save-note'),a.tr('saveFailed'));
  a.click('temporary-restore'); assert.equal(a.out('current-type-name'),a.tr('fishing'));
  assert.equal(a.out('checked-count'),1);
  const b=boot({data:a.data}); b.select(1); b.click('temporary-restore');
  assert.equal(b.out('current-type-name'),b.tr('fishing')); assert.equal(b.out('checked-count'),1);
});
test('failed first save does not enable restore',()=>{
  const a=boot(); a.select(0); a.check(0); a.state.fail=true; a.click('temporary-save');
  assert.equal(a.data.has(snapshotKey),false); assert.equal(a.el('#temporary-restore').disabled,true);
  assert.equal(a.out('save-note'),a.tr('saveFailed'));
  a.click('reset-checks'); assert.equal(a.out('save-note'),a.tr('cleared'));
});
test('deleting the saved list disables restore and does not promise recovery',()=>{
  const a=boot(); a.select(0); a.check(0); a.click('temporary-save'); a.click('templates-nav');
  a.el('#manager-list').children[0].children[2].click(); a.click('check-nav'); a.check(0); a.click('reset-checks');
  assert.equal(a.el('#temporary-restore').disabled,true); assert.equal(a.out('save-note'),a.tr('cleared'));
});
test('successful overwrite stores only the new list and replaces any error note',()=>{
  const a=boot(); a.select(0); a.check(0); a.click('temporary-save');
  a.go(1); a.check(1); a.state.fail=true; a.click('temporary-save'); a.state.fail=false; a.click('temporary-save');
  assert.notEqual(a.out('save-note'),a.tr('saveFailed'));
  assert.equal(JSON.parse(a.data.get(snapshotKey)).typeId,'outing');
  a.go(0); a.click('temporary-restore');
  assert.equal(a.out('current-type-name'),a.tr('outing')); assert.equal(a.out('checked-count'),1);
});
test('malformed stored snapshot does not promise recovery',()=>{
  const a=boot({data:new Map([[snapshotKey,JSON.stringify({typeId:'fishing',checkedIds:null})]])});
  a.select(0); a.check(0); a.click('reset-checks');
  assert.equal(a.el('#temporary-restore').disabled,true); assert.equal(a.out('save-note'),a.tr('cleared'));
});
