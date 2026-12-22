// SPDX-License-Identifier: 0BSD
import {stamps,palettes,markdown,divider} from './pixel-divider.mjs';

export function mount(copyLine){
  const get=id=>document.getElementById('px-'+id);
  const panel=get('editor'),grid=get('grid'),file=get('file'),repeat=get('repeat');
  const copy=get('copy'),undo=get('undo'),note=get('output');
  const previews=panel.querySelectorAll('.px-proof img');
  const history=[],cells=[];
  let rows=stamps.Sprout.slice(),objectUrl;
  const selectCell=(i,focus)=>{
    for(const cell of cells)cell.tabIndex=-1;
    cells[i].tabIndex=0;
    if(focus)cells[i].focus();
  };
  function paint(){
    const ink=panel.querySelector('input[name="px-ink"]:checked').value;
    grid.style.setProperty('--px-fill',palettes[ink][0]);
    cells.forEach((cell,i)=>cell.setAttribute('aria-pressed',String(Boolean(rows[Math.floor(i/7)]&(64>>(i%7))))));
    repeat.disabled=!rows.some(Boolean);
    undo.disabled=!history.length;
    const fileData=divider(rows,ink,repeat.checked);
    const blob=new Blob([fileData],{type:'image/svg+xml'});
    const previous=objectUrl;
    objectUrl=URL.createObjectURL(blob);
    for(const img of previews)img.src=objectUrl;
    file.href=objectUrl;
    if(previous)URL.revokeObjectURL(previous);
    const message=repeat.disabled?'Blank stamp. Draw a pixel to add it to the line.':'Transparent SVG · '+blob.size.toLocaleString('en-US')+' bytes';
    if(note.textContent!==message)note.textContent=message;
  }
  function change(next){
    if(next.every((v,i)=>v===rows[i]))return;
    history.push(rows);
    if(history.length>100)history.shift();
    rows=next;
    paint();
  }
  for(let y=0;y<7;y++){
    const row=document.createElement('div');
    row.setAttribute('role','row');
    for(let x=0;x<7;x++){
      const cell=document.createElement('div'),button=document.createElement('button');
      const i=7*y+x;
      cell.setAttribute('role','gridcell');
      button.type='button';
      button.tabIndex=i===0?0:-1;
      button.setAttribute('aria-label','Row '+(y+1)+', column '+(x+1));
      button.addEventListener('click',()=>{
        selectCell(i,false);
        const next=rows.slice();
        next[y]^=64>>x;
        change(next);
      });
      button.addEventListener('keydown',event=>{
        const moves={ArrowLeft:x?i-1:i,ArrowRight:x<6?i+1:i,ArrowUp:y?i-7:i,ArrowDown:y<6?i+7:i,Home:i-x,End:i-x+6};
        if(!Object.hasOwn(moves,event.key))return;
        event.preventDefault();
        selectCell(moves[event.key],true);
      });
      cells.push(button);
      cell.append(button);
      row.append(cell);
    }
    grid.append(row);
  }
  for(const button of panel.querySelectorAll('[data-px-stamp]')){
    button.addEventListener('click',()=>change(stamps[button.dataset.pxStamp].slice()));
  }
  undo.addEventListener('click',()=>{
    if(!history.length)return;
    rows=history.pop();
    paint();
    if(undo.disabled)cells.find(cell=>cell.tabIndex===0).focus({preventScroll:true});
  });
  panel.addEventListener('change',paint);
  copy.addEventListener('click',()=>copyLine(markdown,copy));
  window.addEventListener('pageshow',paint);
  paint();
  panel.hidden=false;
}
