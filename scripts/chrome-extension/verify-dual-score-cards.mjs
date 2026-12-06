import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const js = readFileSync('public/chrome-extension/popup.js','utf8');
const html = readFileSync('public/chrome-extension/popup.html','utf8');
const start = js.indexOf('  const renderWebsiteAnalysis =');
const end = js.indexOf('\n  };',start);
assert(start>=0 && end>start);
class Element {
  constructor(tag){this.tagName=tag;this.children=[];this.style={};this.dataset={};this.className='';this.textContent='';}
  append(...children){this.children.push(...children);}
  replaceChildren(...children){this.children=children;}
  setAttribute(){}
  addEventListener(){}
}
const resultText=new Element('div');
const report={overall:{aiProbability:11,humanProbability:86,mixedProbability:3,verdictLabel:'Likely Human',verdict:'likely-human',confidence:90,riskLevel:'Low'},explanation:{simple:'Example',factors:[]},sentences:[],warnings:[],paragraphs:[],highlights:[],modelFamilies:[],limitations:[]};
const strict={ai:73,human:27,risk:'High',recommendations:['Example']};
const context={document:{createElement:tag=>new Element(tag)},resultText};
vm.runInNewContext(js.slice(start,end+5)+'\nrenderWebsiteAnalysis('+JSON.stringify({balanced:report,strict})+');',context);
const grid=resultText.children[0].children[0];
assert.equal(grid.className,'dual-mode-grid');
assert.equal(grid.children.length,2);
assert(grid.children[0].className.includes('mode-card-balanced'));
assert(grid.children[1].className.includes('mode-card-strict'));
const flatten=el=>[el.textContent,...el.children.flatMap(flatten)].join(' ');
assert(flatten(grid.children[0]).includes('11%'));
assert(flatten(grid.children[0]).includes('86%'));
assert(flatten(grid.children[0]).includes('3%'));
assert(flatten(grid.children[1]).includes('73%'));
assert(flatten(grid.children[1]).includes('27%'));
assert(flatten(grid.children[1]).includes('High Risk'));
assert(!flatten(grid.children[1]).includes('Mixed'));
assert.match(html,/\.dual-mode-grid\s*\{[^}]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
assert(!/\.detection-details\s*\{[^}]*max-height/.test(html));
assert.equal(JSON.parse(readFileSync('public/chrome-extension/manifest.json','utf8')).version,'1.0.17');
console.log('Dual-score card layout and independent score rendering passed.');
