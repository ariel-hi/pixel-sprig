import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {divider,stamps,palettes} from '../src/pixel-divider.mjs';

test('all 24 public README images are unique static exports from the editor',()=>{
  const dir=new URL('../lines/',import.meta.url);
  const unique=new Set();
  const expected=[];
  for(const name of ['Sprout','Heart','Cat'])for(const ink of Object.keys(palettes))for(const repeat of [false,true]){
    const file=(name+'-'+ink+(repeat?'-three':'-one')).toLowerCase()+'.svg';
    expected.push(file);
    const svg=readFileSync(new URL(file,dir),'utf8').replaceAll('\r\n','\n');
    assert.equal(svg,divider(stamps[name],ink,repeat));
    assert.doesNotMatch(svg,/\b(?:script|image|href|style|animate|text|foreignObject|onload)\b/i);
    assert.equal(svg.split('<path ').length,3);
    unique.add(svg);
  }
  assert.equal(unique.size,24);
  assert.deepEqual(readdirSync(dir).filter(f=>f.endsWith('.svg')).sort(),expected.sort());
});
