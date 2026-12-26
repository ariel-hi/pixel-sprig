// SPDX-License-Identifier: 0BSD
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {editor} from './src/pixel-layout.mjs';
import {stamps,palettes,divider,arcadeCode} from './src/pixel-divider.mjs';

const read=file=>readFileSync(new URL(file,import.meta.url),'utf8').replaceAll('\r\n','\n');
const save=(file,s)=>writeFileSync(new URL(file,import.meta.url),s);
const script=['pixel-divider','pixel-editor'].map(file=>read('src/'+file+'.mjs').replace(/^import .*;\n/gm,'').replace(/^export /gm,'')).join('\n');
const html=`<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pixel Sprig · Offline divider maker</title>
<style>
:root {--ink:#27133f;--green:#6231c9;--violet:#6d35df;--bg:#f2ebff;--coral:#ff987f;--lime:#d9ff65;--muted:#655676;--pink:#ffd4e9;--control:#9381aa;--display:ui-rounded,'Trebuchet MS',system-ui,sans-serif}
*{box-sizing:border-box}
[hidden]{display:none!important}
body{font:16px/1.5 system-ui,sans-serif;color:var(--ink);background:var(--bg);margin:0;padding:clamp(12px,3vw,38px)}
.eyebrow{font-weight:bold;text-transform:uppercase;color:var(--green);font-size:.83rem;letter-spacing:.12em}
footer{max-width:1000px;margin:32px auto 0}
a{color:var(--green)}
#offline-copy{min-height:1.6em;font-weight:600}
${read('src/pixels.css')}
</style></head>
<body><main>${editor()}</main>
<footer>
<p id="offline-copy" role="status"></p>
<p>This offline edition keeps the drawing in memory. Save your SVG or PNG before reloading. Use the artwork freely.</p>
<p>Pixel Sprig by Ariel from CopySprig · <a href="https://copysprig.com/pixel-divider/">CopySprig editor and guide</a></p>
</footer>
<script>
'use strict';
${script}
mount(async (text,button,current=()=>true)=>{
  const arcade=button.id==='px-arcade-copy';
  const status=document.getElementById('offline-copy');
  try {
    await navigator.clipboard.writeText(text);
    if(!current())return;
    status.textContent=arcade?'Arcade code copied. Paste it into a new JavaScript project.':'Markdown copied. Put the SVG beside your README.';
  } catch {
    if(!current())return;
    if(arcade)document.getElementById('px-source').open=true;
    const range=document.createRange();
    range.selectNodeContents(document.getElementById(arcade?'px-program':'px-markdown'));
    const selection=window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent=arcade?'The program is selected. Use the copy command on your device.':'Select the Markdown line and use the copy command on your device.';
  }
  status.scrollIntoView({block:'nearest'});
});
</script></body></html>\n`;
save('pixel-sprig.html',html);
save('docs/editor.html',html
  .replace('<title>', '<meta name="robots" content="noindex"><title>')
  .replace('Pixel Sprig by Ariel', '<a href="https://ariel-hi.github.io/pixel-sprig/editor.html" download="pixel-sprig.html">Save the offline editor</a> · Pixel Sprig by Ariel'));
save('pixel-divider.svg',divider(stamps.Sprout));
save('heart.svg',divider(stamps.Heart,'Sea',false));
mkdirSync(new URL('lines/',import.meta.url),{recursive:true});
for(const name of ['Sprout','Heart','Cat'])for(const ink of Object.keys(palettes))for(const repeat of [false,true]){
  const slug=(name+'-'+ink+(repeat?'-three':'-one')).toLowerCase();
  save('lines/'+slug+'.svg',divider(stamps[name],ink,repeat));
}
const png=file=>'data:image/png;base64,'+readFileSync(new URL(file,import.meta.url)).toString('base64');
save('docs/index.html',read('src/three-lives.html').replace('heart-stamp.png',png('heart-stamp.png')).replace('heart-divider.png',png('heart-divider.png')));
const sample=arcadeCode(stamps.Sprout,'Iris');
save('main.ts',sample+'\n');
save('garden.md',[
  '# Stamp Garden',
  '',
  'I’m Ariel from CopySprig. I made a 7 × 7 sprout into a brush. Move with the arrows, press A, then move away to see where you planted it. B clears the garden.',
  '',
  'Can you draw a ring of six sprouts? For a second challenge, change the shape in the first seven rows and try it again.',
  '',
  '```typescript',
  sample,
  '```',
  ''
].join('\n'));
