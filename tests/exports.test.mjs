// SPDX-License-Identifier: 0BSD
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {crc32,inflateSync} from 'node:zlib';
import {divider,gameAssets,stamps} from '../src/pixel-divider.mjs';

const read=name=>readFileSync(new URL('../'+name,import.meta.url));
const text=name=>read(name).toString().replaceAll('\r\n','\n');
const source=text('src/pixel-divider.mjs');
const bundled=source.replace(/^export /gm,'');
function checkCalls(code){
  assert.ok(code.includes('gameAssets(rows,ink,repeat.checked,Number(scale.value),'));
  assert.ok(code.includes('divider(rows,ink,repeat.checked)'));
}

test('the standalone editor and its Pages copy embed the export module',()=>{
  for(const file of ['pixel-sprig.html','docs/editor.html']){
    const html=text(file);
    assert.ok(html.includes(bundled),file);
    checkCalls(html);
  }
});

// Only for the two bundled RGBA fixtures. Both use the Up
// filter on every row. Reject changes to those assumptions before decoding.
function fixture(name,width,height){
  const png=read('heart-'+name+'.png');
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16),width);
  assert.equal(png.readUInt32BE(20),height);
  assert.deepEqual([...png.subarray(24,29)],[8,6,0,0,0]);
  const chunks=[];
  for(let i=8;i<png.length;){
    const end=i+8+png.readUInt32BE(i);
    const kind=png.subarray(i+4,i+8).toString();
    assert.equal(crc32(png.subarray(i+4,end)),png.readUInt32BE(end));
    if(kind==='IDAT')chunks.push(png.subarray(i+8,end));
    i=end+4;
  }
  assert.equal(png.subarray(-8,-4).toString(),'IEND');
  const stride=width*4;
  const data=inflateSync(Buffer.concat(chunks),{maxOutputLength:height*(stride+1)});
  assert.equal(data.length,height*(stride+1));
  const rgba=Buffer.alloc(stride*height);
  for(let y=0;y<height;y++){
    const i=y*(stride+1);
    assert.equal(data[i],2);
    for(let j=0;j<stride;j++){
      rgba[y*stride+j]=data[i+1+j]+(y?rgba[(y-1)*stride+j]:0);
    }
  }
  return rgba;
}

test('a repeated Iris heart matches the saved SVG and every 4x PNG pixel',()=>{
  const frames=[];
  function canvas(){
    return {
      getContext(mode){
        assert.equal(mode,'2d');
        const {width,height}=this;
        const rgba=Buffer.alloc(width*height*4);
        frames.push({width,height,rgba});
        return {fillRect(x,y,w,h){
          const color=Buffer.from(this.fillStyle.slice(1)+'ff','hex');
          assert.equal(color.length,4);
          for(let row=y;row<y+h;row++)
            rgba.fill(color,(row*width+x)*4,(row*width+x+w)*4);
        }};
      },
      toDataURL(type){
        assert.equal(type,'image/png');
        return 'data:image/png;base64,AA=='; // Test pixels before compression.
      }
    };
  }
  assert.equal(divider(stamps.Heart,'Iris',true),text('lines/heart-iris-three.svg'));
  gameAssets(stamps.Heart,'Iris',true,4,canvas);
  assert.equal(frames.length,2);
  for(const [frame,name,width,height] of [[frames[0],'divider',564,44],[frames[1],'stamp',28,28]]){
    assert.equal(frame.width,width);
    assert.equal(frame.height,height);
    assert.ok(frame.rgba.equals(fixture(name,width,height)),name+' RGBA pixels differ');
  }
});

// Opt in to four public GETs. Compare text only. Never run fetched JavaScript.
if(process.argv.includes('--live'))test('the production editor imports the same export module',async()=>{
  async function get(path){
    const res=await fetch('https://copysprig.com'+path,{redirect:'error',signal:AbortSignal.timeout(15000)});
    assert.equal(res.status,200,path);
    return (await res.text()).replaceAll('\r\n','\n');
  }
  const page=await get('/pixel-divider/');
  const entry=page.match(/src="(\/assets\/pixel-page\.mjs\?v=[a-f0-9]+)"/);
  assert.ok(entry,'Find the production script');
  const main=await get(entry[1]);
  const editor=main.match(/from '\.\/(pixel-editor\.mjs\?v=[a-f0-9]+)'/);
  assert.ok(editor,'Find the production editor');
  const ui=await get('/assets/'+editor[1]);
  checkCalls(ui);
  const asset=ui.match(/from '\.\/(pixel-divider\.mjs\?v=[a-f0-9]+)'/);
  assert.ok(asset,'Find the production export module');
  assert.ok(await get('/assets/'+asset[1])===source,'Live export module differs from this checkout');
});
