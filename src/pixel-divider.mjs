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
export function divider(rows,ink='Iris',repeat=true){
  if(!Array.isArray(rows)||rows.length!==7||!Array.from(rows).every(r=>Number.isInteger(r)&&r>=0&&r<128)||
    typeof ink!=='string'||!Object.hasOwn(palettes,ink)||typeof repeat!=='boolean')throw new TypeError('Invalid pixel settings');
  const [main,accent]=palettes[ink];
  const pixels=[],details=[];
  const bar=(x,y,w=1,h=1)=>'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'z';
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
  return '<svg xmlns="http://www.w3.org/2000/svg" width="1128" height="88" viewBox="0 0 141 11" shape-rendering="crispEdges">\n'+
    '  <path fill="'+main+'" d="'+pixels.join('')+'"/>\n'+
    '  <path fill="'+accent+'" d="'+details.join('')+'"/>\n</svg>\n';
}
