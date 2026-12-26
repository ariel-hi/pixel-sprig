// SPDX-License-Identifier: 0BSD
// Seven rows, high bit at the left. Neither SVG markup nor colors come from user text.
export const stamps = {
  Sprout: [0b0000011,0b0000111,0b1100110,0b1111000,0b0111000,0b0001000,0b0011100],
  Heart:  [0b0110110,0b1111111,0b1111111,0b1111111,0b0111110,0b0011100,0b0001000],
  Cat:    [0b1000001,0b1100011,0b1111111,0b1011101,0b1111111,0b0110110,0b0000000],
  Blank:  [0,0,0,0,0,0,0]
};
export const palettes = {
  Iris: ['#8654ef','#ef657f'],
  Sea: ['#078d95','#5292ed'],
  Citrus: ['#e46037','#88a82b'],
  Slate: ['#748298','#97a5b9']
};
export const markdown='![](./pixel-divider.svg)';
function validate(rows,ink,repeat){
  if(!Array.isArray(rows)||rows.length!==7||!Array.from(rows).every(r=>Number.isInteger(r)&&r>=0&&r<128)||
    typeof ink!=='string'||!Object.hasOwn(palettes,ink)||typeof repeat!=='boolean')throw new TypeError('Invalid pixel settings');
}

// Default MakeCode Arcade palette slots, not the SVG's exact colors.
const arcadeSlots={Iris:10,Sea:6,Citrus:4,Slate:11};
export function arcadeCode(rows,ink){
  validate(rows,ink,false);
  if(!rows.some(Boolean))return '';
  const slot=arcadeSlots[ink];
  const pixels=rows.map(row=>Array.from({length:7},(_,i)=>row&(64>>i)?slot.toString(16):'.').join(' '));
  return [
    'let ink = img`',
    ...pixels,
    '`',
    'let paper = image.create(160, 120)',
    'scene.setBackgroundImage(paper)',
    'let guide = ink.clone()',
    'guide.replace('+slot+', 1)',
    'let brush = sprites.create(guide, SpriteKind.Player)',
    'controller.moveSprite(brush, 60, 60)',
    'brush.setStayInScreen(true)',
    'controller.A.onEvent(ControllerButtonEvent.Pressed, function () {',
    '    paper.drawTransparentImage(ink, brush.left, brush.top)',
    '})',
    'controller.B.onEvent(ControllerButtonEvent.Pressed, function () {',
    '    paper.fill(0)',
    '})'
  ].join('\n');
}

function geometry(rows,ink,repeat){
  validate(rows,ink,repeat);
  const [main,accent]=palettes[ink];
  const pixels=[],details=[];
  const bar=(x,y,w=1,h=1)=>[x,y,w,h];
  const centers=rows.some(Boolean)?repeat?[22,70,118]:[70]:[];
  for(const cx of centers) {
    for(let y=0;y<7;y++) {
      let x=0;
      while(x<7) {
        if(!(rows[y] & (64>>x))) {x++;continue;}
        const from=x++;
        while(x<7 && (rows[y]&(64>>x)))x++;
        pixels.push(bar(cx-3+from,2+y,x-from));
      }
    }
  }
  // Mirror a stepped line, with a diamond between each pair of stamps.
  for(const mirror of [false,true]){
    const draw=(layer,x,y,w=1,h=1)=>layer.push(bar(mirror?141-x-w:x,y,w,h));
    draw(details,0,5,2);draw(details,4,5);draw(pixels,7,5,8);
    if(centers.length===3){
      draw(details,16,4);draw(details,16,6);
      draw(details,28,4);draw(details,28,6);
    }else draw(pixels,15,5,15);
    draw(pixels,30,5,9);
    draw(details,41,5);draw(details,45,4,3,3);
    draw(details,46,3);draw(details,46,7);draw(details,44,5);draw(details,48,5);
    draw(details,51,5);draw(pixels,54,5,9);
    if(centers.length){draw(details,64,4);draw(details,64,6);}
  }
  if(!centers.length)pixels.push(bar(63,5,15));
  return {main,accent,pixels,details};
}

export function divider(rows,ink='Iris',repeat=true){
  const {main,accent,pixels,details}=geometry(rows,ink,repeat);
  const path=([x,y,w,h])=>'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'z';
  return '<svg xmlns="http://www.w3.org/2000/svg" width="1128" height="88" viewBox="0 0 141 11" shape-rendering="crispEdges">\n'+
    '  <path fill="'+main+'" d="'+pixels.map(path).join('')+'"/>\n'+
    '  <path fill="'+accent+'" d="'+details.map(path).join('')+'"/>\n</svg>\n';
}

// Draw integer rectangles on transparent canvases, including at native resolution.
export function gameAssets(rows,ink,repeat,scale,makeCanvas){
  if(![1,2,4,8].includes(scale))throw new RangeError('Invalid scale');
  const {main,accent,pixels,details}=geometry(rows,ink,repeat);
  function render(stamp){
    const canvas=makeCanvas();
    canvas.width=(stamp?7:141)*scale;
    canvas.height=(stamp?7:11)*scale;
    const ctx=canvas.getContext('2d');
    const draw=(x,y,w,h)=>ctx.fillRect(x*scale,y*scale,w*scale,h*scale);
    ctx.fillStyle=main;
    if(stamp){
      // Only the center stamp can intersect this box, even in repeat mode.
      for(const [x,y,w,h] of pixels)if(x>=67&&x<74)draw(x-67,y-2,w,h);
    }else{
      for(const rect of pixels)draw(...rect);
      ctx.fillStyle=accent;
      for(const rect of details)draw(...rect);
    }
    const url=canvas.toDataURL('image/png');
    if(!url.startsWith('data:image/png;base64,'))throw new Error('PNG export unavailable');
    return {url,size:canvas.width+' × '+canvas.height};
  }
  return {line:render(false),stamp:rows.some(Boolean)?render(true):null};
}
