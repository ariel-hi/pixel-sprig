// SPDX-License-Identifier: 0BSD
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {divider,stamps,palettes,markdown,gameAssets} from '../src/pixel-divider.mjs';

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

test('PNG layers have the exact colors and pixel bounds of both SVG paths at each scale',()=>{
  for(const rows of [...Object.values(stamps),Array(7).fill(127),[85,42,85,42,85,42,85]]){
    for(const color of Object.keys(palettes))for(const repeat of [true,false])for(const scale of [1,2,4,8]){
      const calls=[];
      function canvas(){
        const rects=[];
        const context={fillRect(...r){rects.push([this.fillStyle,...r]);}};
        return {getContext(type){assert.equal(type,'2d');return context;},toDataURL(mime){
          assert.equal(mime,'image/png');
          calls.push([this.width,this.height,rects]);
          return 'data:image/png;base64,AA==';
        }};
      }
      const result=gameAssets(rows,color,repeat,scale,canvas);
      const expected=[];
      const svg=divider(rows,color,repeat);
      for(const [,ink,path] of svg.matchAll(/fill="(#[a-f0-9]+)" d="([^"]+)"/g)){
        for(const [,x,y,w,h] of path.matchAll(/M(\d+) (\d+)h(\d+)v(\d+)/g))expected.push([ink,x*scale,y*scale,w*scale,h*scale]);
      }
      assert.deepEqual(calls[0],[scale*141,scale*11,expected]);
      assert.equal(result.line.size,141*scale+' × '+11*scale);
      if(!rows.some(Boolean)){
        assert.equal(result.stamp,null);
        assert.equal(calls.length,1);
        continue;
      }
      const [width,height,rects]=calls[1];
      assert.deepEqual([width,height],[scale*7,scale*7]);
      const decoded=Array(7).fill(0);
      for(const [ink,x,y,w,h] of rects){
        assert.equal(ink,palettes[color][0]);
        assert.equal(h,scale);
        assert.ok(x>=0&&x+w<=width&&y>=0&&y+h<=height&&x%scale===0&&y%scale===0&&w%scale===0);
        for(let i=x;i<x+w;i+=scale)decoded[y/scale]|=64>>(i/scale);
      }
      assert.deepEqual(decoded,rows);
    }
  }
});
test('unavailable PNG support leaves SVG available and invalid scale never allocates a canvas',()=>{
  const render=(scale=1,make)=>gameAssets(stamps.Heart,'Sea',false,scale,make);
  for(const s of [-1,0,3,16,1.5,'4',NaN])assert.throws(()=>render(s,()=>assert.fail()),RangeError);
  const denied=()=>({getContext:()=>({fillRect(){}}),toDataURL:()=> 'data:,'});
  assert.throws(()=>render(4,denied),/PNG export unavailable/);
  assert.throws(()=>render(4,()=>({getContext:()=>null})));
  assert.match(divider(stamps.Heart,'Sea',false),/^<svg/);
});

test('the portable life counter embeds the published PNGs and has no remote scripts',async()=>{
  const {readFile}=await import('node:fs/promises');
  const page=await readFile(new URL('../docs/index.html',import.meta.url),'utf8');
  const urls=[...page.matchAll(/data:image\/png;base64,([^']+)/g)];
  assert.equal(urls.length,2);
  for (const [i,name] of ['stamp','divider'].entries()) {
    const original=await readFile(new URL('../heart-'+name+'.png',import.meta.url));
    assert.deepEqual(Buffer.from(urls[i][1],'base64'),original);
  }
  assert.doesNotMatch(page,/<script [^>]*src=|fetch\(|XMLHttpRequest|sendBeacon|localStorage|\u2014/);
  assert.match(page,/download="three-lives.html" href="index.html"/);
});

test('the hosted editor contains the complete offline tool and no external dependencies', async()=>{
  const {readFile}=await import('node:fs/promises');
  const get=file=>readFile(new URL('../'+file,import.meta.url),'utf8');
  const live=await get('docs/editor.html');
  const offline=await get('pixel-sprig.html');
  assert.equal(live.replace('<meta name="robots" content="noindex">','').replace('<a href="https://ariel-hi.github.io/pixel-sprig/editor.html" download="pixel-sprig.html">Save the offline editor</a> · ',''),offline);
  assert.match(live,/download="pixel-sprig.html"/);
  assert.match(live,/name="robots" content="noindex"/);
  assert.doesNotMatch(live,/<link\b|\ssrc=|@import\b|\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|\bimport\s*\(/i);
  assert.ok((await get('README.md')).includes('https://ariel-hi.github.io/pixel-sprig/editor.html'));
});
