// 绘本风插画与图标，全部为内联 SVG，不依赖外部图片。
const INK = '#5A3B26';

function kid(x, y, s, o = {}) {
  const { shirt = '#FF9A3D', hair = '#5A3B26', bun = false, skin = '#FFE0C2' } = o;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-17 -32Q-32 -26 -31 -12M17 -32Q32 -26 31 -12" stroke="${skin}" stroke-width="9" stroke-linecap="round" fill="none"/>
    <path d="M-21 0Q-25 -44 0 -46Q25 -44 21 0Z" fill="${shirt}"/>
    ${bun ? `<circle cx="-22" cy="-90" r="10" fill="${hair}"/><circle cx="22" cy="-90" r="10" fill="${hair}"/>` : ''}
    <circle cy="-66" r="26" fill="${skin}"/>
    <path d="M-27 -64Q-29 -96 0 -96Q29 -96 27 -64Q16 -82 -4 -80Q-19 -78 -27 -64Z" fill="${hair}"/>
    <circle cx="-9" cy="-62" r="2.8" fill="${INK}"/><circle cx="9" cy="-62" r="2.8" fill="${INK}"/>
    <circle cx="-16" cy="-54" r="4.5" fill="#F58A6B" opacity=".5"/><circle cx="16" cy="-54" r="4.5" fill="#F58A6B" opacity=".5"/>
    <path d="M-6 -54Q0 -47 6 -54" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  </g>`;
}

const GIRL = { shirt: '#FF9A3D', bun: true };
const BOY = { shirt: '#7DB8CC', hair: '#7A4E2D' };
const PAL = { shirt: '#8CBF7A', hair: '#3F2A1D' };

function sun(x, y, r) {
  const rays = Array.from({ length: 12 }, (_, i) =>
    `<rect x="-3.5" y="${-r - 17}" width="7" height="11" rx="3.5" fill="#FFB52E" transform="rotate(${i * 30})"/>`).join('');
  return `<g transform="translate(${x} ${y})"><g class="sun-rays">${rays}</g><circle r="${r}" fill="#FFC23C"/>
    <circle cx="${-r * .32}" cy="-2" r="2.6" fill="${INK}"/><circle cx="${r * .32}" cy="-2" r="2.6" fill="${INK}"/>
    <path d="M-6 6Q0 13 6 6" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="${-r * .55}" cy="6" r="3.6" fill="#F58A6B" opacity=".6"/><circle cx="${r * .55}" cy="6" r="3.6" fill="#F58A6B" opacity=".6"/></g>`;
}
const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#FFFDF6"><circle r="14"/><circle cx="18" cy="-8" r="18"/><circle cx="38" r="14"/><rect x="-6" y="-2" width="50" height="16" rx="8"/></g>`;
const tree = (x, y, s, c = '#8CBF7A') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="-36" width="10" height="36" rx="5" fill="#A8744A"/><circle cy="-58" r="28" fill="${c}"/><circle cx="-18" cy="-44" r="18" fill="${c}"/><circle cx="18" cy="-44" r="18" fill="${c}"/></g>`;
const flower = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M0 0V-14" stroke="#6FA35E" stroke-width="3" stroke-linecap="round"/><circle cx="-5" cy="-16" r="5" fill="${c}"/><circle cx="5" cy="-16" r="5" fill="${c}"/><circle cy="-22" r="5" fill="${c}"/><circle cy="-17" r="4" fill="#FFF3CF"/></g>`;
const outdoors = (sky = '#FFEFC2', hill = '#BFDc9F') => `<rect width="320" height="240" fill="${sky}"/><path d="M0 168Q80 128 170 160T320 150V240H0Z" fill="${hill}"/><path d="M0 196Q120 170 320 200V240H0Z" fill="#A6CF8C"/>`;
const indoors = (wall = '#FFEBC0', floor = '#F6CF94') => `<rect width="320" height="240" fill="${wall}"/><rect y="178" width="320" height="62" fill="${floor}"/>
  <rect x="24" y="26" width="76" height="66" rx="14" fill="#CFE8EE" stroke="#FFFDF6" stroke-width="7"/><path d="M62 26V92M24 59H100" stroke="#FFFDF6" stroke-width="5"/>`;

const SCENES = {
  paint: () => `${indoors()}<path d="M196 214L224 92L252 214" stroke="#A8744A" stroke-width="8" fill="none" stroke-linecap="round"/>
    <rect x="172" y="78" width="104" height="88" rx="10" fill="#FFFDF6"/><circle cx="204" cy="108" r="13" fill="#FFC23C"/><path d="M182 154Q206 124 226 146T266 140V156H182Z" fill="#8CBF7A"/>
    ${kid(118, 220, 1.15, GIRL)}<path d="M154 204L172 178" stroke="#F58A6B" stroke-width="6" stroke-linecap="round"/>`,
  slide: () => `${outdoors()}${sun(54, 50, 22)}${tree(292, 178, .9)}<path d="M120 94H162V212H150V108H132V212H120Z" fill="#F58A6B"/><path d="M160 96Q196 104 216 160T272 208" stroke="#FFC23C" stroke-width="20" fill="none" stroke-linecap="round"/>
    ${kid(141, 98, .72, BOY)}${kid(66, 222, .85, GIRL)}`,
  garden: () => `${outdoors('#E4F2EC')}${cloud(210, 46, .9)}<ellipse cx="206" cy="212" rx="92" ry="17" fill="#A8744A"/>
    ${[142, 174, 206, 238, 270].map((x, i) => i % 2 ? flower(x, 210, '#F58A6B') : `<path d="M${x} 210V190M${x} 196Q${x - 14} 192 ${x - 13} 180Q${x} 182 ${x} 196Q${x + 2} 182 ${x + 14} 180Q${x + 13} 193 ${x} 196" stroke="#6FA35E" stroke-width="3" fill="#8CBF7A"/>`).join('')}
    ${kid(76, 222, 1.1, PAL)}<g transform="translate(112 192)"><rect width="26" height="22" rx="6" fill="#7DB8CC"/><path d="M26 10L42 0" stroke="#7DB8CC" stroke-width="6" stroke-linecap="round"/></g>`,
  blocks: () => `${indoors('#E8F1E4')}<rect x="172" y="164" width="44" height="44" rx="8" fill="#FFC23C"/><rect x="220" y="164" width="44" height="44" rx="8" fill="#7DB8CC"/><rect x="196" y="118" width="44" height="44" rx="8" fill="#F58A6B"/><path d="M194 116L218 78L242 116Z" fill="#8CBF7A" stroke="#8CBF7A" stroke-width="6" stroke-linejoin="round"/>
    ${kid(110, 222, 1.1, BOY)}`,
  reading: () => `${indoors('#FCE3CB', '#EFC08C')}<ellipse cx="164" cy="216" rx="126" ry="18" fill="#FFF3CF"/>${kid(116, 218, 1.05, GIRL)}${kid(208, 218, 1.05, PAL)}
    <path d="M122 186Q144 176 162 188Q180 176 202 186V214Q180 204 162 216Q144 204 122 214Z" fill="#FFFDF6" stroke="#F58A6B" stroke-width="4" stroke-linejoin="round"/><path d="M162 188V214" stroke="#F58A6B" stroke-width="3"/>`,
  lunch: () => `${indoors()}${kid(162, 206, 1.2, BOY)}<rect x="30" y="184" width="260" height="56" rx="20" fill="#E9A65C"/><path d="M118 178H206Q202 210 162 210T118 178Z" fill="#FFFDF6"/><path d="M124 178Q132 160 148 168Q160 154 174 166Q194 160 200 178Z" fill="#FFC23C"/><circle cx="150" cy="172" r="5" fill="#8CBF7A"/><circle cx="174" cy="173" r="5" fill="#F58A6B"/>
    <circle cx="252" cy="184" r="16" fill="#F58A6B"/><path d="M252 168Q254 158 262 158" stroke="#6FA35E" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="60" y="160" width="28" height="38" rx="8" fill="#FFFDF6"/>`,
  music: () => `${indoors('#FDE4D3', '#F3C795')}${kid(104, 220, 1.1, PAL)}<rect x="170" y="150" width="88" height="60" rx="12" fill="#F58A6B"/><ellipse cx="214" cy="150" rx="44" ry="13" fill="#FFFDF6"/><path d="M174 172L194 200L214 172L234 200L254 172" stroke="#FFC23C" stroke-width="5" fill="none" stroke-linejoin="round"/>
    <g fill="${INK}" stroke="${INK}" stroke-width="4"><circle cx="184" cy="100" r="6"/><path d="M190 100V68" /><circle cx="236" cy="80" r="6"/><path d="M242 80V50"/></g>`,
  leaf: () => `${outdoors('#FFE9C7', '#F2D08A')}${tree(66, 200, 1.25, '#F0A04B')}${tree(274, 186, .9, '#F5BE4E')}${kid(172, 224, 1.1, GIRL)}
    ${[[120, 70], [146, 116], [226, 92], [244, 150], [108, 150]].map(([x, y], i) => `<path transform="translate(${x} ${y}) rotate(${i * 50})" d="M0 -9Q11 0 0 11Q-11 0 0 -9Z" fill="${i % 2 ? '#F58A6B' : '#E9932F'}"/>`).join('')}`,
  night: () => `<rect width="320" height="240" fill="#5D6A94"/><path d="M250 34A28 28 0 1 0 276 78A34 34 0 0 1 250 34Z" fill="#FFE08A"/>
    ${[[40, 40], [92, 74], [150, 36], [190, 84], [296, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#FFF3CF"/>`).join('')}
    <rect x="42" y="150" width="236" height="90" rx="26" fill="#A8744A"/><rect x="62" y="128" width="88" height="50" rx="22" fill="#FFFDF6"/>${kid(106, 206, .95, BOY)}<path d="M46 184Q160 158 274 184V240H46Z" fill="#FFC23C"/>`,
};

function scene(kind, cls = '') {
  return `<svg class="scene ${cls}" viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${SCENES[kind]()}</svg>`;
}

function avatar(look, size = 44) {
  const map = {
    girl: [GIRL, '#FFE3A3'], boy: [BOY, '#D5EBF1'],
    mom: [{ shirt: '#F58A6B', hair: '#6B4226' }, '#FCDCCB'], dad: [{ shirt: '#6FA35E', hair: '#33231A' }, '#DDECD2'],
    elder: [{ shirt: '#B79AD0', hair: '#C9C2BA' }, '#EDE3F5'],
  };
  const [o, bg] = map[look];
  return `<svg class="avatar" style="width:${size}px;height:${size}px;background:${bg}" viewBox="-38 -106 76 76" aria-hidden="true">${kid(0, 0, 1, o)}</svg>`;
}

const HERO = `<svg class="hero-art" viewBox="0 0 390 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <rect width="390" height="300" fill="#FFE39A"/><circle cx="318" cy="128" r="92" fill="#FFEDBD"/><circle cx="318" cy="128" r="62" fill="#FFF3CF"/>
  ${sun(318, 128, 29)}${cloud(196, 130, .7)}${cloud(24, 176, .55)}
  <path d="M0 226Q90 176 200 214T390 196V300H0Z" fill="#CFE0A2"/>
  ${tree(34, 246, .78)}${tree(366, 232, .72, '#A6CF8C')}
  <g transform="translate(196 166)"><rect y="22" width="96" height="64" rx="8" fill="#FFFAEE"/><path d="M-9 26L48 -14L105 26Z" fill="#F58A6B" stroke="#F58A6B" stroke-width="8" stroke-linejoin="round"/><circle cx="48" cy="12" r="8" fill="#FFF3CF"/>
    <path d="M36 86V60Q36 48 48 48T60 60V86Z" fill="#E9932F"/><rect x="10" y="42" width="17" height="17" rx="5" fill="#A9D5E2"/><rect x="69" y="42" width="17" height="17" rx="5" fill="#A9D5E2"/></g>
  <path d="M0 256Q130 226 390 254V300H0Z" fill="#AFD18C"/>
  ${kid(98, 268, .66, GIRL)}${kid(146, 272, .6, BOY)}${flower(182, 268, '#F58A6B')}${flower(322, 268, '#FFFDF6')}${flower(56, 272, '#FFC23C')}
</svg>`;

const EMPTY_ART = `<svg viewBox="0 0 200 150" class="state-art" aria-hidden="true"><ellipse cx="100" cy="134" rx="78" ry="11" fill="#FFEBC0"/>${sun(150, 40, 18)}${kid(92, 134, .95, GIRL)}${flower(40, 134, '#F58A6B')}${flower(152, 134, '#FFC23C')}</svg>`;
const SAD_ART = `<svg viewBox="0 0 200 150" class="state-art" aria-hidden="true"><ellipse cx="100" cy="134" rx="78" ry="11" fill="#FFEBC0"/><g transform="translate(68 62) scale(1.5)"><g fill="#F3E3C4"><circle r="14"/><circle cx="20" cy="-8" r="19"/><circle cx="42" r="14"/><rect x="-6" y="-2" width="54" height="16" rx="8"/></g><circle cx="14" cy="-2" r="2" fill="${INK}"/><circle cx="28" cy="-2" r="2" fill="${INK}"/><path d="M17 7Q21 3 25 7" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/></g><path d="M76 98V108M100 102V114M124 98V108" stroke="#7DB8CC" stroke-width="5" stroke-linecap="round"/></svg>`;

const ICONS = {
  home: '<path d="M4 11L12 4L20 11V18Q20 20 18 20H6Q4 20 4 18Z"/><path d="M10 20V15H14V20"/>',
  book: '<path d="M12 7Q8 4 4 5.500V18Q8 17 12 19.500Q16 17 20 18V5.500Q16 4 12 7Z"/><path d="M12 7V19"/>',
  chat: '<path d="M5 5H19Q21 5 21 7V15Q21 17 19 17H12L7 20.500V17H5Q3 17 3 15V7Q3 5 5 5Z"/><path d="M8 11H8.010M12 11H12.010M16 11H16.010"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20Q5 14.500 12 14.500T19.500 20"/>',
  bell: '<path d="M6 16V11Q6 5.500 12 5.500T18 11V16L19.500 18H4.500Z"/><path d="M10 20.500H14M12 3.500V5"/>',
  back: '<path d="M15 5L8 12L15 19"/>', right: '<path d="M9 5L16 12L9 19"/>', down: '<path d="M6 9L12 15L18 9"/>',
  plus: '<path d="M12 5V19M5 12H19"/>', close: '<path d="M6 6L18 18M18 6L6 18"/>', check: '<path d="M5 12.500L10 17.500L19 7"/>',
  heart: '<path d="M12 20Q3.500 14 3.500 9Q3.500 5 7.500 5Q10.500 5 12 8Q13.500 5 16.500 5Q20.500 5 20.500 9Q20.500 14 12 20Z"/>',
  trash: '<path d="M5 7H19M9 7V4.500H15V7M7 7L8 20H16L17 7M10.500 11V16M13.500 11V16"/>',
  edit: '<path d="M5 19L6 15L16 5L19 8L9 18Z"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="3"/><path d="M8 11V8Q8 4 12 4T16 8V11"/>',
  play: '<path d="M8 5.500L18.500 12L8 18.500Z" fill="currentColor"/>', download: '<path d="M12 4V15M7 11L12 16L17 11M5 20H19"/>',
  camera: '<path d="M4 8H8L9.500 5.500H14.500L16 8H20V19H4Z"/><circle cx="12" cy="13" r="3.500"/>',
  video: '<rect x="3" y="6" width="12" height="12" rx="3"/><path d="M15 11L21 7.500V16.500L15 13"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.500V12L15 14"/>', refresh: '<path d="M19 12A7 7 0 1 1 16.500 6.600M17 3V7H13"/>',
  family: '<circle cx="8" cy="8" r="3"/><circle cx="16.500" cy="9.500" r="2.500"/><path d="M2.500 19Q3 13.500 8 13.500T13.500 19M14.500 14.500Q20.500 13.500 21.500 19"/>',
  shield: '<path d="M12 3.500L19 6V12Q19 17.500 12 20.500Q5 17.500 5 12V6Z"/><path d="M9 12L11.500 14.500L15.500 10"/>',
  doc: '<path d="M6 4H14L18 8V20H6Z"/><path d="M9.500 12H14.500M9.500 15.500H14.500"/>', info: '<circle cx="12" cy="12" r="8"/><path d="M12 11V16M12 8H12.010"/>',
  mega: '<path d="M4 10V14H7L16 19V5L7 10Z"/><path d="M19 10Q20.500 12 19 14M8 14L9.500 19"/>',
  bowl: '<path d="M4 12H20Q19 19 12 19T4 12Z"/><path d="M9 8Q8 6.500 9 5M13 8Q12 6.500 13 5"/>',
  flag: '<path d="M6 21V4M6 5Q10 3 13 5T19 5V13Q16 15 13 13T6 13"/>', image: '<rect x="4" y="5" width="16" height="14" rx="3"/><circle cx="9" cy="10" r="1.500"/><path d="M5 17L10 13L13 15.500L16 12.500L19.500 16"/>',
  star: '<path d="M12 4L14.400 9L20 9.700L15.900 13.500L17 19L12 16.300L7 19L8.100 13.500L4 9.700L9.600 9Z"/>',
  cap: '<path d="M3 10L12 5L21 10L12 15Z"/><path d="M7 12.500V17Q12 20 17 17V12.500"/><path d="M21 10V15.500"/>',
  clip: '<rect x="5" y="4" width="14" height="16" rx="3"/><path d="M9 4V2.500H15V4M9 10H15M9 14H13"/>',
  puzzle: '<path d="M5 7Q5 5 7 5H10Q10 3 12 3T14 5H17Q19 5 19 7V10Q21 10 21 12T19 14V17Q19 19 17 19H7Q5 19 5 17Z"/>',
  spark: '<path d="M12 3L14 9L20 11L14 13L12 19L10 13L4 11L10 9Z"/><path d="M18.500 4L19.200 6L21 6.700L19.200 7.400L18.500 9.400L17.800 7.400L16 6.700L17.800 6Z"/>',
  file: '<path d="M6 4H14L18 8V20H6Z"/><path d="M14 4V8H18"/>',
  ext: '<path d="M14 5H19V10M19 5L11 13"/><path d="M17 14V18Q17 19 16 19H6Q5 19 5 18V8Q5 7 6 7H10"/>',
};
const icon = (n, size = 22, fill = false) => `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;
