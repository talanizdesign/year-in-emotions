// The ten emotion seeds, drawn only in Awa colours (src/theme/colors.ts).
// Each entry: head drawing centred on (0,0), and `neck` = where the stem meets it.
const A={
  p100:'#EDF5FF',p300:'#B2D4FF',p500:'#65A0FE',p700:'#4073CC',p900:'#1F4080',
  s100:'#FFF1E8',s300:'#FFE4D6',s500:'#FF9E7D',s700:'#E57E73',s900:'#AD5047',
  t100:'#EDF5ED',t300:'#C7D9C7',t500:'#72B172',t700:'#5B7D60',t900:'#335438',
  n50:'#FAF7F5',n100:'#F2EDE8',n300:'#D6CFC7',n700:'#615952',white:'#FFFFFF'
};
const INK=A.p900,W=A.white;
const happyEyes=(dx,y,c=INK)=>`<path d="M${-dx-16} ${y} q16 -22 32 0 M${dx-16} ${y} q16 -22 32 0" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`;
const SEEDS={
  Confidence:{neck:78,svg:`<rect x="-78" y="-78" width="156" height="156" rx="42" fill="${A.p900}"/>
    <g class="shades"><rect x="-62" y="-33" width="58" height="38" rx="12" fill="${A.p300}"/><rect x="6" y="-33" width="58" height="38" rx="12" fill="${A.p300}"/><path d="M-4 -21 h10" stroke="${A.p300}" stroke-width="6"/></g>
    <path d="M-32 39 q32 14 64 -6" fill="none" stroke="${W}" stroke-width="9" stroke-linecap="round"/>`},
  Inspiration:{neck:106,svg:`<g class="rays" stroke="${A.s700}" stroke-width="8" stroke-linecap="round"><path d="M0 -108 v-26"/><path d="M-66 -82 l-18 -18"/><path d="M66 -82 l18 -18"/><path d="M-92 -20 h-24"/><path d="M92 -20 h24"/></g>
    <circle r="84" fill="${A.s500}"/><rect x="-28" y="72" width="56" height="34" rx="8" fill="${INK}"/><path d="M-24 86 h48" stroke="${A.s300}" stroke-width="4"/>
    <circle cx="-30" cy="-10" r="15" fill="${INK}"/><circle cx="30" cy="-10" r="15" fill="${INK}"/><circle cx="-25" cy="-16" r="5" fill="${W}"/><circle cx="35" cy="-16" r="5" fill="${W}"/>
    <ellipse cx="0" cy="38" rx="13" ry="16" fill="${INK}"/>`},
  Amusement:{neck:84,svg:`<g transform="rotate(-14)"><path d="M0 -88 C65 -92 96 -42 90 6 C84 62 44 88 -2 84 C-52 80 -86 44 -82 -2 C-78 -52 -50 -84 0 -88Z" fill="${A.s300}"/>
    <path d="M-50 -20 l22 12 l-22 12 M50 -20 l-22 12 l22 12" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-44 22 Q0 82 44 22 Z" fill="${INK}"/><path d="M-16 52 q16 14 32 0 q-16 -10 -32 0" fill="${A.s500}"/></g>
    <text x="68" y="-96" font-family="B" font-weight="700" font-size="34" fill="${INK}" transform="rotate(12 68 -96)">ha!</text>`},
  Relief:{neck:84,svg:`<circle r="84" fill="${A.p500}"/>
    <path d="M-48 -10 q17 15 34 0 M12 -10 q17 15 34 0" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="6" cy="40" rx="12" ry="10" fill="${INK}"/>
    <g class="blow"><g stroke="${A.p500}" stroke-width="3" stroke-linecap="round"><path d="M86 30 l-10 -16 M86 30 l14 -10 M86 30 l-1 -19"/><path d="M116 -14 l-8 -14 M116 -14 l12 -8 M116 -14 l0 -16"/><path d="M136 -52 l-6 -11 M136 -52 l10 -6"/></g>
    <circle cx="86" cy="32" r="12" fill="${A.p500}"/><circle cx="116" cy="-12" r="10" fill="${A.p500}"/><circle cx="136" cy="-50" r="7" fill="${A.p500}"/></g>`},
  Vitality:{neck:96,spring:true,svg:`<g stroke="${INK}" stroke-width="7" stroke-linecap="round"><path d="M-114 -20 h28 M-120 20 h40 M86 -20 h28 M80 20 h40"/></g>
    <polygon points="${(()=>{let p=[];for(let i=0;i<16;i++){const r=i%2?82:108,a=Math.PI*i/8-Math.PI/2;p.push((r*Math.cos(a)).toFixed(1)+','+(r*Math.sin(a)).toFixed(1))}return p.join(' ')})()}" fill="${A.t500}"/>
    <path d="M-46 -42 q12 -12 28 -6 M18 -48 q16 -6 28 6" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="-28" cy="-10" r="14" fill="${INK}"/><circle cx="28" cy="-10" r="14" fill="${INK}"/>
    <path d="M-42 26 Q0 78 42 26 Z" fill="${INK}"/>`},
  Hope:{neck:90,svg:`<path class="twinkle" d="M77 -131 l9 22 l22 9 l-22 9 l-9 22 l-9 -22 l-22 -9 l22 -9z" fill="${A.s500}"/><circle cx="113" cy="-43" r="5" fill="${A.s500}"/><circle cx="41" cy="-141" r="4" fill="${A.s500}"/>
    <g transform="rotate(14)"><ellipse rx="70" ry="94" fill="${A.p300}"/>
    <circle cx="-23" cy="-33" r="14" fill="${W}"/><circle cx="25" cy="-33" r="14" fill="${W}"/><circle cx="-19" cy="-41" r="8" fill="${INK}"/><circle cx="29" cy="-41" r="8" fill="${INK}"/>
    <path d="M-19 25 q20 14 40 0" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/></g>`},
  Empathy:{neck:93,svg:`<path d="M90 245 Q92 160 74 95" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M0 93 C-70 45 -96 -5 -80 -47 C-64 -87 -16 -89 0 -55 C16 -89 64 -87 80 -47 C96 -5 70 45 0 93Z" fill="${A.p700}"/>
    <path d="M-50 -27 q14 -12 28 0 M22 -27 q14 -12 28 0" fill="none" stroke="${W}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="-52" cy="7" r="12" fill="${A.p300}"/><circle cx="52" cy="7" r="12" fill="${A.p300}"/>
    <path d="M-20 21 q20 14 40 0" fill="none" stroke="${W}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="86" cy="71" r="30" fill="${A.s300}"/><circle cx="76" cy="65" r="5" fill="${INK}"/><circle cx="94" cy="65" r="5" fill="${INK}"/><path d="M76 81 q10 8 20 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`},
  Joy:{neck:82,svg:`<path d="M10 160 q44 -8 66 -54" stroke="${A.t500}" stroke-width="11" fill="none" stroke-linecap="round"/>
    <path d="M54 104 l40 -2 l-18 74z" fill="${A.s700}"/><path d="M60 116 l28 0 M64 132 l20 0" stroke="${A.s900}" stroke-width="3"/>
    <circle cx="74" cy="86" r="28" fill="${A.p300}"/><circle cx="92" cy="68" r="12" fill="${A.t300}"/><circle cx="62" cy="74" r="7" fill="${W}" opacity=".7"/>
    <circle r="82" fill="${A.s500}"/>${happyEyes(30,-10)}<path d="M-42 20 Q0 76 42 20 Z" fill="${INK}"/>`},
  Pride:{neck:82,hill:true,svg:`<path d="M0 -78 V-144" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path class="flag" d="M2 -142 h52 l-14 16 l14 16 h-52z" fill="${A.s500}"/>
    <circle r="82" fill="${A.t700}"/>
    <circle cx="-26" cy="-26" r="11" fill="${W}"/><circle cx="26" cy="-26" r="11" fill="${W}"/>
    <path d="M-32 16 q32 26 64 0" fill="none" stroke="${W}" stroke-width="9" stroke-linecap="round"/>`},
  Relaxation:{neck:55,svg:`<path d="M-110 35 Q0 115 112 21 Q0 81 -110 35Z" fill="${A.t500}"/>
    <g transform="rotate(-12)"><ellipse rx="100" ry="58" fill="${A.t300}"/>
    <path d="M-54 -5 q18 10 36 0 M16 -5 q18 10 36 0" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
    <path d="M-18 23 q18 10 36 0" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/></g>
    <g fill="${A.p300}"><circle cx="82" cy="-105" r="10"/><circle cx="106" cy="-131" r="7"/><circle cx="122" cy="-153" r="5"/></g>`},
};
