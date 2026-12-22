// SPDX-License-Identifier: 0BSD
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {divider,stamps,palettes,markdown} from '../src/pixel-divider.mjs';

test('each of the 49 squares maps to the requested pixel in all three stamps',()=>{
  for(let i=0;i<49;i++){
    const grid=stamps.Blank.slice();
    grid[Math.floor(i/7)]|=64>>(i%7);
    const once=divider(grid,'Sea',false);
    const thrice=divider(grid,'Sea',true);
    for(const cx of [22,70,118]){
      const pixel='M'+(cx-3+i%7)+' '+(2+Math.floor(i/7))+'h1v1h-1z';
      assert.equal(once.includes(pixel),cx===70);
      assert.ok(thrice.includes(pixel));
    }
  }
});
test('all exports are static, bounded, transparent and use only local geometry',()=>{
  assert.equal(markdown,'![](./pixel-divider.svg)');
  for(const rows of [...Object.values(stamps),Array(7).fill(127),[85,42,85,42,85,42,85]]){
    for(const [ink,colors] of Object.entries(palettes))for(const repeated of [true,false]){
      const svg=divider(rows,ink,repeated);
      assert.match(svg,/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="1128" height="88" viewBox="0 0 141 11" shape-rendering="crispEdges">\n(  <path fill="#[a-f0-9]{6}" d="[0-9 Mhvz-]+"\/>\n){2}<\/svg>\n$/);
      assert.ok(Buffer.byteLength(svg)<2600);
      for(const c of colors)assert.ok(svg.includes(c));
      const seen=new Set();
      for(const m of svg.matchAll(/M(\d+) (\d+)h(\d+)v(\d+)h-(\d+)z/g)){
        const [,x,y,w,h,back]=m.map(Number);
        assert.equal(w,back);
        assert.ok(w>0&&h>0&&x+w<=141&&y+h<=11);
        for(let a=x;a<x+w;a++)for(let b=y;b<y+h;b++){
          const key=a+','+b;
          assert.equal(seen.has(key),false,key);seen.add(key);
        }
      }
      assert.ok(seen.size>50);
    }
  }
  assert.equal(divider(stamps.Blank,'Sea',true),divider(stamps.Blank,'Sea',false));
});
test('no editable text or untrusted controls in exported image',()=>{
  for(const bad of [[],null,Array(7),Array(7).fill('12'),Array(7).fill(-1),Array(7).fill(128),Array(7).fill(2.2)])assert.throws(()=>divider(bad));
  for(const bad of ['__proto__','toString','" onload="','red',null])assert.throws(()=>divider(stamps.Cat,bad));
  assert.throws(()=>divider(stamps.Sprout,'Iris',1));
});
