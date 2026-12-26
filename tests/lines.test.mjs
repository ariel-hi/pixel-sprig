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

test('each gallery preview links the same stamp, palette and repeat count in the editor and on GitHub',()=>{
  const dir=new URL('../lines/',import.meta.url);
  const page=readFileSync(new URL('README.md',dir),'utf8');
  const parts=page.split(/^### /m).slice(1);
  assert.equal(parts.length,24);
  const files=new Set();
  for(const section of parts){
    const file=section.match(/!\[\]\(\.\/([a-z-]+)\.svg\)/)[1];
    assert.ok(section.includes('https://copysprig.com/pixel-divider/#line='+file+')'));
    assert.ok(section.includes('![](https://raw.githubusercontent.com/ariel-hi/pixel-sprig/f1ac3d362dde3672925d543687afa277958cd9a8/lines/'+file+'.svg)'));
    files.add(file+'.svg');
  }
  assert.deepEqual([...files].sort(),readdirSync(dir).filter(f=>f.endsWith('.svg')).sort());
});

test('both robot links match the sample SVG and differ at just one square',()=>{
  const readme=readFileSync(new URL('../README.md',import.meta.url),'utf8');
  const links=[...readme.matchAll(/#stamp=citrus-three-([0-9a-f]{14})/g)];
  const rows=links.map(m=>m[1].match(/../g).map(pair=>parseInt(pair,16)));
  assert.equal(rows.length,3);
  assert.deepEqual(rows[0],rows[1]);
  const svg=readFileSync(new URL('../three-robots.svg',import.meta.url),'utf8').replaceAll('\r\n','\n');
  assert.equal(svg,divider(rows[0],'Citrus',true));
  const answer=rows[0].slice();
  assert.equal(answer[3]&16,16);
  answer[3]^=16;
  assert.deepEqual(rows[2],answer);
});
