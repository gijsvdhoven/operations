// Eigen iconenset: elk icoon is één SVG-pad op een raster van 24×24.
// Hetzelfde pad wordt gebruikt in de DOM (inline SVG) en op de canvas (Path2D),
// zodat knoppen en speelveld dezelfde beeldtaal hebben.
// Stijl: lijnen van 1,8 px, ronde uiteinden; 'fill' tekent het icoon gevuld.

export const ICONS={
 knife:{d:'M19.6 3.4L9 14L11.9 16.9L20.6 7.4C21.5 6.4 21.1 4.4 19.6 3.4Z M7.2 13.4L12.6 18.8 M9.2 16.8L4.2 21.8'},
 pistol:{d:'M3 8H18.5V11H11L10 13.2H8.2L7 18H4L5.4 11H3Z M18.5 8.4H22V10.6H18.5 M10 13.2C10 14.8 8.4 14.8 8.4 13.2'},
 rifle:{d:'M5 12a7 7 0 1 0 14 0a7 7 0 1 0-14 0 M12 2V7 M12 17V22 M2 12H7 M17 12H22 M12 11.6V12.4'},
 stone:{d:'M4.5 15.5L6.8 9.2L12 6L17.4 7.8L20 13.2L17 18.4L9.6 19.2Z M8.8 11.2L12.2 9.4 M14.6 15.6L16.8 13'},
 bomb:{d:'M3.5 14.5a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0-13 0Z M12.4 8.4L14.8 10.8L16.6 9L14.2 6.6Z M15.4 7.8C16.2 5.6 18.4 4.6 20.2 5.6 M21 2.4V3.6 M22.6 4.6H21.4',fill:true},
 cut:{d:'M4 20L10.6 13.4 M20 20L13.4 13.4 M10.6 13.4L14.6 5L13 3.4 M13.4 13.4L9.4 5L11 3.4 M11 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0'},
 drag:{d:'M8 13V6.2a1.5 1.5 0 0 1 3 0V11 M11 10V4.6a1.5 1.5 0 0 1 3 0V11 M14 10.6V6.2a1.5 1.5 0 0 1 3 0V13.4C17 17.4 14.6 20.4 11 20.4C8.6 20.4 7 19 5.6 17L3.6 13.6a1.5 1.5 0 0 1 2.6-1.6L8 13.8'},
 drop:{d:'M12 4V15 M7.5 10.5L12 15L16.5 10.5 M5 19.5H19'},
 crouch:{d:'M6 5L12 10L18 5 M6 11L12 16L18 11 M5 20H19'},
 stand:{d:'M6 19L12 14L18 19 M6 13L12 8L18 13 M5 4H19'},
 stop:{d:'M8.5 3H15.5L21 8.5V15.5L15.5 21H8.5L3 15.5V8.5Z M8 12H16'},
 eye:{d:'M2 12C5 6.5 19 6.5 22 12C19 17.5 5 17.5 2 12Z M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0'},
 sound:{d:'M4 9H8L13 5V19L8 15H4Z M16.5 9C18 10.5 18 13.5 16.5 15 M19 6.5C22 9.5 22 14.5 19 17.5'},
 mute:{d:'M4 9H8L13 5V19L8 15H4Z M16.5 9.5L21 14 M21 9.5L16.5 14'},
 pause:{d:'M8 5V19 M16 5V19'},
 play:{d:'M7 4.5L19 12L7 19.5Z'},
 help:{d:'M9 9a3 3 0 1 1 4.5 2.6C12.5 12.2 12 12.8 12 14 M12 17.6V18'},
 close:{d:'M6 6L18 18 M18 6L6 18'},
 radio:{d:'M5 9H19V20H5Z M8 9L16 4 M8 13H12 M8 16H12 M14.5 14.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0'},
 lamp:{d:'M8 12a4 4 0 1 1 6.4 3.2V17H9.6V15.2A4 4 0 0 1 8 12Z M10 20H14 M12 3V5 M4.9 5.9L6.3 7.3 M19.1 5.9L17.7 7.3 M3 12H4.6 M19.4 12H21'},
 bush:{d:'M5 19C5 10 11 5 20 4C19 13 14 19 5 19Z M5 19L13 11'},
 dead:{d:'M12 3V21 M7 8H17'},
 heart:{d:'M12 20C5 15 3 11.5 3 8.5C3 6 5 4 7.5 4C9.5 4 11 5.2 12 6.8C13 5.2 14.5 4 16.5 4C19 4 21 6 21 8.5C21 11.5 19 15 12 20Z',fill:true},
 heartEmpty:{d:'M12 20C5 15 3 11.5 3 8.5C3 6 5 4 7.5 4C9.5 4 11 5.2 12 6.8C13 5.2 14.5 4 16.5 4C19 4 21 6 21 8.5C21 11.5 19 15 12 20Z'},
 boat:{d:'M2.5 13H21.5C21 16.5 18.5 19 15 19H9C5.5 19 3 16.5 2.5 13Z M7 13V10.5H11V13 M16 10V13'},
 docs:{d:'M6 3H14L18 7V21H6Z M14 3V7H18 M9 11H15 M9 14.5H15 M9 18H13'},
 check:{d:'M4.5 12.5L9.5 17.5L19.5 6.5'},
 flare:{d:'M12 21V12 M12 12C10 10 10 7 12 4C14 7 14 10 12 12Z M7 15.5L5 17 M17 15.5L19 17 M8.5 19H15.5'},
 mast:{d:'M12 3V21 M8 21L12 9L16 21 M9.5 16H14.5 M7 6.5C9.5 4.5 14.5 4.5 17 6.5 M5 4C9 1 15 1 19 4'},
 target:{d:'M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0 M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0'},
};

// Inline SVG voor knoppen en teksten. Kleur volgt de tekstkleur (currentColor).
export function svg(name,cls=''){
 const ic=ICONS[name];if(!ic)return'';
 return `<svg class="ico${ic.fill?' fill':''}${cls?' '+cls:''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ic.d}"/></svg>`;
}

// Vul elementen met data-i="naam" met het bijbehorende icoon.
export function hydrateIcons(root=document){
 for(const el of root.querySelectorAll('[data-i]'))el.innerHTML=svg(el.dataset.i);
}

// Teken een icoon op de canvas, met donkere rand voor leesbaarheid op het terrein.
const P2D={};
export function drawIcon(g,name,x,y,size,color,outline='rgba(0,0,0,.85)'){
 const ic=ICONS[name];if(!ic)return;
 const p=P2D[name]||(P2D[name]=new Path2D(ic.d));
 g.save();g.translate(x-size/2,y-size/2);g.scale(size/24,size/24);
 g.lineCap='round';g.lineJoin='round';
 g.strokeStyle=outline;g.lineWidth=5.5;g.stroke(p);
 if(ic.fill){g.fillStyle=color;g.fill(p);}
 g.strokeStyle=color;g.lineWidth=2.2;g.stroke(p);
 g.restore();
}
