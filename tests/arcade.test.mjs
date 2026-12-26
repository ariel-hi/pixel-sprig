// SPDX-License-Identifier: 0BSD
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {stamps,arcadeCode} from '../src/pixel-divider.mjs';
import {editor} from '../src/pixel-layout.mjs';

test('Arcade exports one correctly oriented transparent 7 by 7 stamp in each palette',()=>{
  for(const [ink,index] of Object.entries({Iris:'a',Sea:'6',Citrus:'4',Slate:'b'})){
    for(let i=0;i<49;i++){
      const rows=stamps.Blank.slice();
      rows[Math.floor(i/7)]|=64>>(i%7);
      const program=arcadeCode(rows,ink);
      const lines=program.match(/img`\n([^\x60]+)\n`/)[1].split('\n');
      assert.deepEqual(lines.map(line=>line.split(' ').length),Array(7).fill(7));
      assert.equal(lines.join('').replaceAll(' ',''),'.'.repeat(i)+index+'.'.repeat(48-i));
      assert.ok(program.includes('replace('+parseInt(index,16)+', 1)'));
      assert.doesNotMatch(program,/http|document|window|fetch|location|storage|eval|<|>/i);
    }
  }
});

test('a player can walk, leave the original ink behind and clear the page',()=>{
  for(const key of ['Iris','Sea','Slate','Citrus']){
    const calls=[],events={},ink={clone:()=>({replace:(from,to)=>calls.push(['ink',from,to])})};
    const paper={drawTransparentImage:(i,x,y)=>calls.push(['stamp',i===ink,x,y]),fill:n=>calls.push(['clear',n])};
    const player={left:22,top:18,setStayInScreen:v=>calls.push(['bound',v])};
    const btn=name=>({onEvent:(ev,cb)=>{assert.equal(ev,'pressed');events[name]=cb;}});
    runInNewContext(arcadeCode(stamps.Sprout,key),{
      img:()=>ink,image:{create:(x,y)=>{assert.deepEqual([x,y],[160,120]);return paper;}},
      scene:{setBackgroundImage:p=>assert.equal(p,paper)},SpriteKind:{Player:1},
      sprites:{create:()=>player},ControllerButtonEvent:{Pressed:'pressed'},
      controller:{moveSprite:(p,x,y)=>calls.push(['move',p===player,x,y]),A:btn('A'),B:btn('B')}
    });
    events.A();player.left=48;events.A();events.B();
    assert.deepEqual(calls.slice(1),[['move',true,60,60],['bound',true],['stamp',true,22,18],['stamp',true,48,18],['clear',0]]);
  }
});

test('blank and invalid stamps cannot become code and no input is sent to the editor',()=>{
  assert.equal(arcadeCode(stamps.Blank,'Sea'),'');
  for(const bad of [null,'red','__proto__','constructor','1;alert(1)'])assert.throws(()=>arcadeCode(stamps.Heart,bad));
  for(const bad of [[1],Array(7),Array(7).fill(128),Array(7).fill('99')])assert.throws(()=>arcadeCode(bad,'Sea'));
  const html=editor();
  assert.match(html,/Copy Arcade code/);
  assert.match(html,/id="px-arcade"/);
  assert.ok(html.includes('href="https://arcade.makecode.com/"'));
  assert.doesNotMatch(html,/<iframe|<form|<script|makecode\.com\/(?:\?|#)/);
});

test('the hosted Arcade starter is the exact output of the default offline brush',async()=>{
  const {readFile}=await import('node:fs/promises');
  const read=file=>readFile(new URL('../'+file,import.meta.url),'utf8').then(s=>s.replaceAll('\r\n','\n'));
  const project=JSON.parse(await read('pxt.json'));
  assert.deepEqual(project.dependencies,{device:'*'});
  assert.deepEqual(project.files,['main.ts','garden.md']);
  const sample=arcadeCode(stamps.Sprout,'Iris');
  assert.equal((await read('main.ts')).trim(),sample);
  assert.equal((await read('garden.md')).split('```typescript\n')[1].split('\n```')[0],sample);
  assert.doesNotMatch(await read('garden.md'),/\u2014|https?:/);
});
