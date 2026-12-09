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
 down:{d:'M6 9.5L12 15.5L18 9.5'},
 flare:{d:'M12 21V12 M12 12C10 10 10 7 12 4C14 7 14 10 12 12Z M7 15.5L5 17 M17 15.5L19 17 M8.5 19H15.5'},
 mast:{d:'M12 3V21 M8 21L12 9L16 21 M9.5 16H14.5 M7 6.5C9.5 4.5 14.5 4.5 17 6.5 M5 4C9 1 15 1 19 4'},
 target:{d:'M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0 M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0'},
 scope:{d:'M2.5 15.5a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M13.5 15.5a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M3.6 12.6L6 5H9.4L10.4 12 M20.4 12.6L18 5H14.6L13.6 12 M10.4 14H13.6'},
 bird:{d:'M2.5 13C6 13.4 8.4 11.6 9.6 8.6C10.8 5.8 14.2 5.2 16 7.2L21.5 6.6L17.4 9.8C17.4 14.6 13.6 17.6 9 17.6H5L8 15C5.8 15 3.8 14.4 2.5 13Z M14.6 8.4V8.6'},
 jam:{d:'M12 22V12 M9.4 22L12 12L14.6 22 M8.6 8.6a5 5 0 0 1 6.8 0 M5.6 5.6a9 9 0 0 1 12.8 0 M3.5 19.5L20.5 2.5'},
 order:{d:'M5 6H12V21H5Z M8.5 6V2 M7.5 10H9.5 M7.5 13.5H9.5 M15 13.5H21.5 M18.6 10.6L21.5 13.5L18.6 16.4'},
 bulbOff:{d:'M8 10.5a4 4 0 1 1 6.4 3.2V15.8H9.6V13.7A4 4 0 0 1 8 10.5Z M10 19.4H14 M3.5 3.5L20.5 20.5'},
 trap:{d:'M4.5 19V8.5 M19.5 19V8.5 M4.5 12.5C9.5 13.6 14.5 13.6 19.5 12.5 M2.5 19H6.5 M17.5 19H21.5 M11.4 13.4L12.6 15.4'},
 wrench:{d:'M15 3.2A5 5 0 0 0 10.3 10L3.6 16.7A1.9 1.9 0 0 0 6.3 19.4L13 12.7A5 5 0 0 0 19.8 8L16.9 10.9L13.9 10.1L13.1 7.1L16 4.2A5 5 0 0 0 15 3.2Z'},
 plane:{d:'M12 2.4C13 2.4 13.4 3.6 13.4 5V9.6L21.6 13.4V15.4L13.4 13.2V18L16 20V21.6L12 20.6L8 21.6V20L10.6 18V13.2L2.4 15.4V13.4L10.6 9.6V5C10.6 3.6 11 2.4 12 2.4Z',fill:true},
 train:{d:'M3 5H14V15H3Z M14 9H19L21 12V15H14 M2 15H22 M5 10H11 M4.5 18.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0 M10 18.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0 M16.5 18.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0'},
 cipher:{d:'M3 9H21V19H3Z M7 9V5.5H17V9 M6 12.2H7.4 M9.3 12.2H10.7 M12.6 12.2H14 M15.9 12.2H17.3 M7 15.6H17'},
 shelter:{d:'M2.5 18.5L12 5L21.5 18.5Z M12 5V18.5 M7.2 12L9.8 14 M14.2 14L16.8 12 M2 18.5H22'},
 ear:{d:'M7 9a5 5 0 1 1 10 0C17 12 14.6 13 14 15.4C13.4 18 12 20 9.6 20C8 20 7 19 7 17.6 M10 9.4a2 2 0 1 1 4 0C14 11 12 11.6 12 13'},
 run:{d:'M13.5 4.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0 M7 21L10.4 15.4L13.4 17.4V21 M10.4 15.4L12 9.6L15.6 12.4L19 11.6 M12 9.6L8.4 10.8L6.4 14'},
 dog:{d:'M5 14C5 11 7 10 10 10H15L17 7.6L19.6 7.8L21 10.4L19 11.4V15L17.6 19 M8 19L7.6 15 M12.6 19L13 15 M5 14L3 12'},
 star:{d:'M12 2.8L14.8 8.6L21.2 9.4L16.5 13.8L17.7 20.2L12 17.1L6.3 20.2L7.5 13.8L2.8 9.4L9.2 8.6Z',fill:true},
 uniform:{d:'M8 4L4 7L5.6 10.4L7.4 9.6V20H16.6V9.6L18.4 10.4L20 7L16 4C15 5.4 13.6 6 12 6C10.4 6 9 5.4 8 4Z M12 6V20 M9.4 12H10.8 M13.2 12H14.6'},
 truck:{d:'M2 6H14V16H2Z M14 9H18.6L21.6 12.6V16H14 M5.4 18.5a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0 M15.4 18.5a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0 M16 10.6H18.4L19.8 12.4H16Z'},
 engine:{d:'M4 9H8V7H14V9H17L19 11V13H21V9 M4 9V17H8L10 19H17V15H19V17H21 M2 11V15 M10 4H14 M12 4V7'},
 dive:{d:'M3.5 9.5C3.5 7.5 5 6.5 7 6.5H17C19 6.5 20.5 7.5 20.5 9.5C20.5 12 19 13 17 13H15L13.6 11.4H10.4L9 13H7C5 13 3.5 12 3.5 9.5Z M20.5 9V4 M3 17.5C5 16.5 7 18.5 9 17.5S13 16.5 15 17.5S19 18.5 21 17.5'},
 wave:{d:'M2 9C4.5 7.5 7 10.5 9.5 9S14.5 7.5 17 9S20.5 10.5 22 9.5 M2 14C4.5 12.5 7 15.5 9.5 14S14.5 12.5 17 14S20.5 15.5 22 14.5 M2 19C4.5 17.5 7 20.5 9.5 19S14.5 17.5 17 19S20.5 20.5 22 19.5'},
 drum:{d:'M6 4H18V20H6Z M6 8.5H18 M6 15.5H18 M12 10.5L10.6 13H13.4L12 15.6'},
 medkit:{d:'M4 7H20V19H4Z M9 7V4.5H15V7 M12 10V16 M9 13H15'},
 grenade:{d:'M8 11a5 5 0 1 0 8 0a5 5 0 1 0-8 0 M10 6.5H14V9H10Z M14 7.5L17.5 5.5 M17.5 5.5L19 7.5 M9 13H15 M9.5 16H14.5'},
 harpoon:{d:'M3 21L17 7 M17 7L13.5 7.2 M17 7L16.8 10.5 M17 7L21 3 M6 15.5L8.5 18'},
 talk:{d:'M4 5H20V15H10L6 19V15H4Z M8 9H16 M8 12H13'},
 inject:{d:'M4 20L8 16 M7 13L11 17 M9 15L17 7 M15 5L19 9 M17 3L21 7 M11 11L12.5 12.5 M13 9L14.5 10.5'},
 detonate:{d:'M5 10H19V20H5Z M12 10V5 M9 5H15 M8 14H11 M13 14H16 M12 17V18'},
 climb:{d:'M8 3V21 M16 3V21 M8 7H16 M8 11H16 M8 15H16 M8 19H16'},
 sleep:{d:'M5 7H11L5 13H11 M13 4H17L13 8H17 M15 13H19L15 17H19'},
 mg:{d:'M3 13H15 M15 11H21V15H15Z M7 13V18 M5 18H9 M11 13L13 18 M3 11V15'},
 key:{d:'M3 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M11 12H21 M18 12V15.5 M15 12V14.5'},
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
