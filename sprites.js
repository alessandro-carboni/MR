/* Each SVG unit is a single sprite pixel. Independent parts stay animated
   when a cat changes expression or moves around the game window. */
const ink = '#301e49';
const path = (d,fill) => '<path fill="'+fill+'" d="'+d+'"/>';
const box = (x,y,w,h,fill) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>';
const group = (name,parts) => '<g class="'+name+'">'+parts+'</g>';
const svg = (width,height,parts,style='') => '<svg class="'+style+'" focusable="false" aria-hidden="true" viewBox="0 0 '+width+' '+height+'" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">'+parts+'</svg>';

function cat(isWhite) {
  const fur = isWhite?'#fff9ee':'#594b79', light = isWhite?'#fff':'#796994',
    mid = isWhite?'#f6d2c3':'#45355f', dark = isWhite?'#dd9fa8':'#3b2a57',
    blush = isWhite?'#ff8b9b':'#ff829c', stripe = isWhite?'#f9d2bf':'#473462',
    shell = isWhite?'#ff80af':'#6dc7ff', shine = isWhite?'#ffd4df':'#ccf6ff',
    rim = isWhite?'#d7508d':'#5480d9', inner=isWhite?'#f79d99':'#e288a7';
  const tail=group('tail',
    path('M17 33H10V31H8V27H6V25H2V27H0V36H2V39H5V41H9V42H18Z',ink)+
    path('M17 35H9V33H6V28H5V27H2V35H4V38H7V39H11V40H17Z',mid)+
    path('M12 35H9V33H6V28H5V27H2V33H4V35H7V37H12Z',fur)+box(2,30,4,2,stripe)+box(6,35,3,3,stripe));
  const feet=
    path('M19 26H37V29H40V33H42V38H44V43H42V45H12V43H10V38H12V33H14V29H19Z',ink)+
    path('M16 31H39V35H40V39H42V42H40V43H14V42H12V39H14V35H16Z',mid)+
    box(18,33,19,10,fur)+box(23,39,10,4,light)+box(15,38,5,4,fur)+box(36,38,5,4,fur)+
    path('M15 43V40H17V42H20V43ZM37 43V40H39V42H41V43Z',dark);
  const band=path('M10 15V10H12V7H14V5H17V3H20V2H23V1H32V2H35V3H38V5H41V7H43V11H45V20H10Z',ink)+
    path('M12 15V11H14V8H16V6H19V5H22V4H34V5H37V6H40V9H41V12H43V17H12Z',rim)+
    path('M16 8V6H19V5H22V3H33V4H36V5H38V8Z',shell)+box(22,3,7,1,shine);
  const head=path('M13 18V13H14V6H15V4H19V5H21V7H24V6H33V7H35V5H37V4H41V6H42V14H43V17H45V25H43V28H41V30H37V32H19V30H15V28H13V26H11V18Z',ink)+
    path('M15 19V15H16V6H18V7H20V9H24V8H34V9H37V7H38V6H40V15H41V18H43V24H41V27H39V29H36V30H20V28H16V26H15Z',mid)+
    path('M17 20V14H18V7H19V9H23V10H26V8H33V9H37V8H38V7H40V15H41V18H43V24H41V26H39V27H36V28H23V27H19V25H17Z',fur)+
    path('M17 9H19V10H20V11H21V12H19V14H17ZM39 9H38V10H37V11H36V12H38V14H39Z',inner)+
    path('M23 10H26V9H32V10H29V11H24V12H21V11H23Z',light)+
    path('M26 10H28V14H26ZM30 10H32V13H30ZM19 15H22V16H19Z',stripe);
  const leftEar=
    path('M10 15H16V16H18V26H16V28H10V27H8V25H7V18H8V16H10Z',ink)+
    path('M10 17H15V18H16V25H15V26H10V25H9V19H10Z',rim)+
    box(10,17,4,8,shell)+box(9,19,2,4,shine)+box(11,17,3,1,shine)+box(14,19,1,5,ink);
  const rightEar=path('M42 15H45V17H47V24H46V26H43V27H42Z',ink)+box(43,17,2,7,rim)+box(43,18,2,4,shell);
  const eyeball=x=>path('M'+x+' 18h1v-1h3v1h1v4h-1v1h-3v-1h-1Z','#251534')+box(x+1,18,2,2,'#fff')+box(x+3,21,1,1,'#b895d0');
  const face=group('cheeks',box(19,23,5,2,blush)+box(37,23,5,2,blush)+box(20,23,2,1,'#ffd9cf')+box(38,23,2,1,'#ffd9cf'))+
    group('normal-eyes',eyeball(22)+eyeball(34))+
    group('happy-eyes',path('M22 22V19H23V18H26V19H27V22H25V20H24V22ZM34 22V19H35V18H38V19H39V22H37V20H36V22Z',ink))+
    group('mouth',path('M27 23H28V24H30V22H31V24H33V23H34V25H33V26H31V25H30V26H28V25H27Z','#2e183c')+box(29,22,3,1,'#2e183c'))+
    group('oops',box(29,23,3,3,'#211329')+box(30,25,1,1,blush))+
    group('joy',path('M28 23H33V26H32V27H29V26H28Z',ink)+box(29,25,3,1,'#ff778e'));
  const headphones=rightEar+leftEar+path('M12 27H14V29H20V28H24V31H14V30H12Z',ink)+box(21,29,2,1,shine);
  const pad=path('M20 31H37V32H39V34H40V41H39V42H35V41H34V39H23V41H22V42H18V41H17V34H18V32H20Z',ink)+
    path('M20 33H37V34H38V40H36V39H35V37H22V39H21V40H19V34H20Z','#695586')+
    box(21,33,15,1,'#978cb4')+box(25,34,7,3,'#49395e')+box(27,35,3,1,shine)+
    path('M22 34H23V35H24V36H23V37H22V36H21V35H22Z','#fff6f1')+
    group('key',box(34,34,2,2,'#ff769e')+box(32,36,2,2,'#85e8ff'));
  const paw=x=>path('M'+x+' 34h1v-1h4v1h1v4h-1v1h-4v-1h-1Z',ink)+box(x+1,34,4,4,mid)+box(x+1,34,3,3,fur)+box(x+2,34,2,1,light);
  const body=feet+group('head',band+head+face+headphones)+group('paws',pad+paw(14)+paw(37));
  return svg(48,47,tail+group('body',body),'kitty');
}

const icons = {
  heart: svg(19,17,
    path('M2 2H4V0H8V1H9V2H10V1H11V0H15V2H17V4H19V9H17V11H15V13H13V15H11V17H8V15H6V13H4V11H2V9H0V4H2Z',ink)+
    path('M2 4H4V2H8V3H9V4H10V3H11V2H15V4H17V8H15V10H13V12H11V14H10V15H9V14H8V12H6V10H4V8H2Z','#db346f')+
    path('M2 4H4V2H8V3H9V4H10V3H11V2H15V4H16V7H14V9H12V11H10V12H8V11H6V9H4V8H2Z','#ff5584')+
    path('M4 4H5V3H7V5H5V7H3V5H4Z','#fff4ed')+box(12,3,2,1,'#ffb3cf'),'pixel-heart'),
  mail: svg(21,16,box(0,2,21,14,ink)+box(2,4,17,10,'#fff4cf')+
    path('M2 4H4V6H6V8H8V10H6V9H4V7H2ZM19 4H17V6H15V8H13V10H15V9H17V7H19Z',ink)+
    path('M2 13H4V11H6V10H8V12H6V14H2ZM19 13H17V11H15V10H13V12H15V14H19Z','#f3ac9d')+
    path('M7 6H10V7H11V6H14V10H13V11H12V12H9V11H8V10H7Z','#e94377')),
  stats: svg(17,16,box(0,7,5,9,ink)+box(6,3,5,13,ink)+box(12,0,5,16,ink)+box(1,8,3,7,'#8bcaff')+box(7,4,3,11,'#ff9bb4')+box(13,1,3,14,'#ffd57b')),
  lock: svg(14,16,path('M3 6V2H4V1H5V0H9V1H10V2H11V6H14V16H0V6ZM5 6H9V3H8V2H6V3H5Z',ink)+box(5,2,4,4,'#eaddff')+box(2,8,10,6,'#ffdc84')+box(6,9,2,4,ink)),
  close: svg(13,13,path('M0 0H3V2H5V4H8V2H10V0H13V3H11V5H9V8H11V10H13V13H10V11H8V9H5V11H3V13H0V10H2V8H4V5H2V3H0Z',ink)),
  star: svg(13,15,path('M6 0H7V4H9V6H12V7H13V8H10V9H8V12H7V15H6V12H5V9H3V8H0V7H1V6H4V4H6Z','currentColor')),
  ice: svg(16,23,path('M4 2H6V0H10V2H12V4H14V7H16V13H14V15H13V17H12V19H11V21H10V23H6V21H5V19H4V17H3V15H2V13H0V7H2V4H4Z',ink)+
    path('M4 12H12V15H11V17H10V19H9V21H7V19H6V17H5V15H4Z','#ffb54d')+box(6,14,2,2,'#d66e4a')+box(8,16,2,2,'#d66e4a')+
    path('M2 8H4V5H5V3H7V2H10V4H12V8H14V12H11V11H9V13H6V11H4V12H2Z','#ff7ba7')+box(2,8,12,2,'#ffd3cb')+box(5,5,3,2,'#fff7e6')+box(7,3,2,2,'#fff7e6')),
  pizza: svg(22,21,path('M2 0H9V1H13V2H16V4H18V6H20V8H22V12H20V13H18V14H16V15H14V16H12V17H10V18H8V19H6V20H4V21H1V17H0V2H2Z',ink)+
    path('M2 3H8V4H11V5H14V7H16V9H18V12H16V13H14V14H12V15H10V16H8V17H6V18H3V15H2Z','#ffda65')+
    path('M2 2H9V3H13V4H15V6H17V7H18V9H20V11H17V9H15V7H13V6H10V5H7V4H2Z','#e6814a')+box(5,8,4,4,'#ed4e54')+box(11,10,3,3,'#e94d55')+box(4,14,2,2,'#e94d55')),
  arrow:svg(13,13,path('M3 0H13V10H10V5H9V7H7V9H5V11H3V13H0V10H2V8H4V6H6V4H8V3H3Z','currentColor')),
  speaker:svg(21,18,path('M0 6H4V5H6V3H8V1H11V17H8V15H6V13H4V12H0Z',ink)+group('mute',path('M13 5H15V7H17V9H18V7H19V5H21V8H20V10H19V11H21V14H19V12H17V11H16V13H15V14H13V11H15V9H13Z',ink))+group('loud',path('M13 5H15V7H16V11H15V13H13V11H14V7H13ZM16 2H18V4H20V6H21V12H20V14H18V16H16V14H17V12H19V6H17V4H16Z',ink)))
};
