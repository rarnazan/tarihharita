// ─────────────────────────────────────────────────────────────────────────────
// KIYAFET SETLERİ · Cast presets
// Four paper puppets (0 = seated ruler, 1 and 2 = table guests, 3 = foreground).
// To dress them for another topic, change CAST_ID or open the page with ?cast=<id>.
// Every costume is a small spec: coat · cloth · hat · facial hair.
// The people are fictional personifications, never portraits of real individuals.
// ─────────────────────────────────────────────────────────────────────────────
const SPEC={
  // Osmanlı sarayı
  padisah:  {coat:"kaftan", cloth:"#efe3c8", under:"#a32140", fur:"#e8dcc4", hat:"turban", hatColor:"#a32140", beard:"#ece6da"},
  vezir:    {coat:"kaftan", cloth:"#7a2a3c", under:"#efe3c8", fur:"#cdbfa3", hat:"kavuk",  hatColor:"#8a2b3d", beard:"#6b5a4a"},
  yeniceri: {coat:"uniform",cloth:"#27427a", trim:"#e6b15b", hat:"borek",  stache:"#2b211c"},
  // 19. yüzyıl · Tanzimat
  sultanFes:{coat:"uniform",cloth:"#2b2f4a", trim:"#e6b15b", hat:"fes",    stache:"#2b211c", beard:"#2b211c"},
  pasaFes:  {coat:"frock",  cloth:"#2e2a33", hat:"fes",      stache:"#4b3a30"},
  // Cumhuriyet dönemi (genel, portre değil)
  millici:  {coat:"uniform",cloth:"#56573f", trim:"#cbb877", hat:"kalpak", hatColor:"#56573f", stache:"#3a2d25"},
  subay:    {coat:"uniform",cloth:"#3b4a3a", trim:"#e6b15b", hat:"subay",  stache:"#3a2d25"},
  devletAdami:{coat:"frock",cloth:"#2a2a35", hat:"sapka",    stache:"#3a2d25"},
  // Yabancı güçler
  avusturya:{coat:"lace",   cloth:"#2a2733", hat:"plume",    wig:"#6a4a38", stache:"#5a3d2d", goatee:true},
  rus:      {coat:"frog",   cloth:"#316251", fur:"#9b8672",  hat:"kalpak", hatColor:"#316251", beard:"#8a5a3a"},
  itilaf:   {coat:"frock",  cloth:"#27395b", hat:"silindir", stache:"#3b2a24", monocle:true}
};
const CASTS={
  osmanli:    [SPEC.padisah, SPEC.avusturya, SPEC.rus, SPEC.itilaf],
  tanzimat:   [SPEC.sultanFes, SPEC.avusturya, SPEC.rus, SPEC.itilaf],
  cumhuriyet: [SPEC.millici, SPEC.pasaFes, SPEC.subay, SPEC.devletAdami]
};
const CAST_ID=new URLSearchParams(location.search).get("cast")||"osmanli";
const CAST=CASTS[CAST_ID]||CASTS.osmanli;

const furTrim=(c,y=76)=>{
  path(`M-62 ${y}Q0 ${y+58} 62 ${y}L74 ${y+18}Q0 ${y+96} -74 ${y+18}Z`,c,ink,4);
  for(let i=-5;i<=5;i++)path(`M${i*12} ${y+18+Math.abs(i)*2}l${i*1.4} 14`,null,"#00000030",2);
};
function costume(kind,spec){
  const noble=kind===3, cloth=spec.cloth, trim=spec.trim||gold;
  // Keep the foreground coat continuous all the way past the portrait crop.
  const hem=noble?420:253, halfWidth=noble?157:141;
  path(`M-141 253Q-131 108-82 85L-45 69H45L82 85Q131 108 141 253L${halfWidth} ${hem}H-${halfWidth}Z`,
    gradient(-122,207,107,128,"#281829",cloth,cloth),ink,6);
  path(`M-141 253Q-128 110-80 87L-46 70Q-86 127-67 253V${hem}H-${halfWidth}ZM87 253Q108 186 82 97Q125 129 141 253L${halfWidth} ${hem}H87Z`,"#29142655",null);
  const sleeves=(fn)=>{for(const side of [-1,1]) at(0,0,1,fn,0,side)};
  switch(spec.coat){
    case "kaftan":{
      path("M-53 72L0 177L53 72Z",spec.under,ink,4);
      for(let i=0;i<6;i++)path(`M-30 ${106+i*17}Q0 ${116+i*17} 30 ${106+i*17}`,null,gold,4);
      for(let i=0;i<5;i++)oval(0,114+i*17,3.6,3.6,gold,ink,1.5);
      furTrim(spec.fur);
      sleeves(()=>{
        path("M-120 150Q-100 112-70 96",null,gold,7);
        path("M-132 190Q-110 140-84 120",null,trim,4);
      });
      jewel(0,132,13,wine);
      break;}
    case "uniform":{
      path("M-48 70Q0 98 48 70L44 108Q0 132 -44 108Z",gradient(0,70,0,120,cloth,"#00000055"),trim,4);
      for(let i=0;i<4;i++)oval(0,138+i*26,6,6,trim,ink,2);
      sleeves(()=>{
        path("M-116 96L-70 80L-60 102L-104 122Z",trim,ink,3);
        for(let i=0;i<6;i++)path(`M${-112+i*8} ${103-i*3}l-5 18`,null,"#fff3c4",3);
        path("M-132 214Q-124 168-100 140",null,trim,5);
      });
      at(-56,162,.8,()=>{path("M0-28L8-9L28-10L12 4L18 24L0 13L-18 24L-12 4L-28-10L-8-9Z",ivory,trim,3);jewel(0,0,8)});
      break;}
    case "frock":{
      path("M-47 72L0 150L47 72Z",ivory,ink,4);
      path("M-47 72L-24 56L-6 88L-24 96ZM47 72L24 56L6 88L24 96Z","#ffffff",ink,3);
      path("M-17 100L0 94L17 100L17 116L0 110L-17 116Z","#181420",ink,3);
      oval(0,105,5,5,"#181420",ink,2);
      sleeves(()=>{
        path("M-43 75L-78 92L-64 112L-82 132L-12 214L0 152Z","#00000040",ink,3);
        path("M-43 75L-70 96L-48 108L-64 122L0 181Z",cloth,ink,3);
        path("M-64 122L0 181",null,"#ffffff55",3);
        for(let i=0;i<3;i++)oval(-18,160+i*24,5,5,gold,ink,2);
      });
      path("M-72 130Q-66 150-64 164",null,"#c33c4f",5);
      jewel(-62,170,10,"#c33c4f");
      break;}
    case "lace":{
      path("M-47 70L-30 104L-40 124L-22 134L-24 164L0 182L24 164L22 134L40 124L30 104L47 70Q0 96-47 70Z",ivory,ink,4);
      for(let i=0;i<5;i++)path(`M${-20+i*10} 110q-3 16 0 26`,null,"#c6b49b",2.4);
      sleeves(()=>{
        path("M-43 75L-72 98L-46 107L-63 122L0 181Z",cloth,ink,3);
        path("M-43 75L-60 92M-63 122L-20 160",null,trim,4);
        for(let i=0;i<4;i++)oval(-26,170+i*20,5,5,gold,ink,2);
      });
      path("M-68 78Q0 196 68 78",null,gold,5);
      for(let i=-4;i<=4;i++)oval(i*13,98+Math.abs(i)*0+ (i*i)*3.2+40-(16-i*i)*.2,4,4,gold,ink,1.5);
      jewel(0,186,13,wine);
      break;}
    case "frog":{
      furTrim(spec.fur,70);
      for(let i=0;i<5;i++){
        const y=118+i*24, w=44+(i%2)*6;
        path(`M${-w} ${y}H${w}`,null,gold,7);
        oval(-w,y,5,5,gold,ink,2);oval(w,y,5,5,gold,ink,2);
        path(`M${-w-4} ${y-8}q-8 8 0 16M${w+4} ${y-8}q8 8 0 16`,null,"#fff3c4",2);
      }
      sleeves(()=>{
        path("M-132 214Q-124 168-100 140",null,gold,6);
        path("M-112 122Q-94 100-70 96",null,gold,5);
      });
      break;}
    default:
      path("M-53 72L0 177L53 72Z",ivory,ink,4);
  }
}

function wig(c){
  oval(-26,-20,99,105,c,ink,5);
  for(let i=0;i<6;i++){
    const cx=-91+Math.abs(i-2)*9, cy=61-i*28;
    oval(cx,cy,27,25,c,ink,3);
    at(cx,cy,1,()=>path("M-15 8C-23-14 12-19 12-2Q11 12 0 7Q-6 4-1-3",null,"#00000040",3));
  }
}
function headgear(spec,t){
  const hc=spec.hatColor;
  switch(spec.hat){
    case "turban":
      path("M-90-36Q-112-96-46-128Q8-148 66-122Q116-98 100-34Q6-64-90-36Z",gradient(-90,-140,96,-40,"#ffffff",ivory,"#d5c3a0"),ink,5);
      for(let i=0;i<3;i++)path(`M${-84+i*5} ${-50-i*21}Q6 ${-84-i*21} ${96-i*4} ${-54-i*21}`,null,"#b9a67c",4);
      path("M-88-44Q6-76 98-48L100-34Q6-64-90-36Z",hc||wine,ink,3);
      jewel(12,-58,16);
      at(18,-72,1,()=>plume(t),.32); at(22,-72,.8,()=>plume(t+1),.92);
      break;
    case "kavuk":
      path("M-66-40L-76-158Q8-176 84-156L76-40Q4-26-66-40Z",hc||"#8a2b3d",ink,5);
      path("M-76-158Q8-176 84-156Q8-140-76-158Z","#00000040",ink,3);
      path("M-82-62Q4-86 86-60Q98-46 78-38Q6-62-72-40Q-90-48-82-62Z",ivory,ink,4);
      path("M-76-78Q4-100 82-76",null,"#cdbb98",3);
      jewel(8,-56,11,wine);
      break;
    case "borek":
      path("M-70-40Q-84-120-26-150Q30-162 72-122L76-40Q4-24-70-40Z",gradient(-70,-150,76,-40,"#fffaf0",ivory,"#d8cbb0"),ink,5);
      path("M-70-56Q-136-60-134 34L-98 22Q-98-26-68-40Z",ivory,ink,4);
      path("M-70-52Q4-30 76-54",null,gold,6);
      path("M52-62L66-96L82-62Z",gold,ink,3);
      jewel(60,-56,10,"#2a7589");
      break;
    case "fes":
      path("M-70-44L-52-138H58L80-44Q4-24-70-44Z",gradient(-70,0,80,0,"#a81623","#e0323f","#a81623"),ink,5);
      path("M-52-138Q3-152 58-138Q3-124-52-138Z","#8a101c",ink,3);
      path("M4-141Q54-152 78-100L74-72",null,"#16101a",5);
      path("M70-76h10l-2 26h-6Z","#16101a",ink,2);
      break;
    case "kalpak":
      path("M-84-40L-80-150Q4-172 90-148L98-40Q4-22-84-40Z",gradient(-84,-150,98,-40,"#7b6552","#a28c76","#6d5846"),ink,5);
      for(let i=0;i<9;i++)path(`M${-70+i*17} ${-48-(i%3)*4}l${(i%2?4:-4)} -${34+(i%4)*12}`,null,"#00000030",3);
      path("M-80-150Q4-172 90-148Q4-130-80-150Z",hc||"#316251",ink,4);
      path("M-4-150L6-128",null,gold,3);
      jewel(-2,-62,10,wine);
      break;
    case "silindir":
      path("M-62-58L-56-180Q8-192 68-178L76-56Q4-40-62-58Z",gradient(-62,0,76,0,"#2a2530","#17141c","#0f0d14"),ink,5);
      path("M-60-84Q8-68 76-84L76-70Q8-54-60-70Z",wine,ink,3);
      path("M-104-44Q4-16 114-50L102-64Q4-38-94-60Z","#17141c",ink,4);
      path("M-48-170Q-46-110-44-78",null,"#ffffff30",5);
      break;
    case "plume":
      path("M-70-58Q-60-150 10-152Q82-148 86-56Z","#17141c",ink,5);
      path("M-138-48Q-60-100 0-106Q88-110 142-52Q70-8-8-30Q-86-22-138-48Z","#201b26",ink,5);
      path("M-60-70Q10-52 80-70",null,gold,5);
      jewel(14,-64,12,"#2a7589");
      at(22,-138,1.1,()=>plume(t),.55); at(30,-140,.9,()=>plume(t+1),1.1); at(14,-140,.8,()=>plume(t+2),.1);
      break;
    case "sapka":
      path("M-64-52Q-64-128 4-132Q62-132 74-56Q4-36-64-52Z","#6d6258",ink,5);
      path("M-52-124Q4-110 66-122",null,"#00000040",4);
      path("M-66-70Q4-48 76-72L74-58Q4-36-64-56Z","#1f1a1c",ink,3);
      path("M-112-46Q4-14 122-50Q104-72 4-62Q-96-74-112-46Z","#7d7266",ink,5);
      break;
    case "subay":
      path("M-96-40Q-92-104 0-120Q84-124 106-60L112-40Q4-14-96-40Z","#2b3b4a",ink,5);
      path("M-94-48Q4-22 108-52",null,gold,5);
      path("M62-48L138-36Q142-20 108-26L58-30Z","#1d1a1f",ink,4);
      jewel(36,-62,11,wine);
      break;
    default: break;
  }
}
function facialHair(spec,kind){
  if(spec.beard){
    path("M-62 30Q-86 120 18 124Q104 118 94 26Q64 76 20 70Q-30 74-62 30Z",spec.beard,ink,4);
    path("M-20 100Q20 112 62 96",null,"#00000030",3);
  }
  const m=spec.stache||spec.beard;
  if(m){
    at(33,37,kind===3?1:.82,()=>{
      path("M0-6Q-12-21-37 0Q-65 19-79-2Q-72 39-22 22L0 10Q41 39 62 11L70-10Q53 14 34-2Q11-21 0-6Z",m,ink,4);
      path("M-57 13Q-36 14-18 0M12 0Q38 18 54 10",null,"#ffffff40",3);
    });
  }else path("M22 39Q43 29 63 40",null,ink,4);
  if(spec.goatee)path("M20 70Q36 104 54 70Q38 78 20 70Z",spec.stache,ink,3);
  if(spec.monocle){
    oval(58,2,19,19,"#ffffff25","#d9b25a",3);
    path("M70 20Q86 60 74 92",null,"#d9b25a",2);
  }
}
function puppet(kind,x,y,s,t,look=1,tilt=0){
  const spec=CAST[kind], noble=kind===3, lady=kind===0;
  const phase=t*2.7+kind*3;
  const cue=[1.48,2.27,2.95,3.14][kind];
  const lean=ease(t,cue-.53,cue)-ease(t,cue+.1,cue+.72);
  const loss=ease(t,15.25,16.81);
  const flinch=noble ? ease(t,2.22,2.45)-ease(t,2.48,3.19)+loss : 0;
  at(x,y,s,()=>{
    costume(kind,spec);
    at(lean*9-flinch*8,2*sin(phase)+lean*7-flinch*6,1,()=>{
      if(spec.wig)wig(spec.wig);
      // The brim and the far cheek are two hard cel shadows. Keep a narrow
      // strip of light along the side facing the arched window.
      const face=new Path2D();face.ellipse(0,0,94,88,0,0,TAU);
      paint(face,gradient(-60,54,71,-38,"#e6ab9b","#ffead5","#fff9ee"),ink,6);
      g.save();g.clip(face);
      path("M-99-90H-19Q-61 50 63 63L17 99H-103Z",noble?"#42253886":"#792e4355",null);
      path("M-100-93H103V-26L30-18L-95 28Z","#40203661",null);
      path("M-95-22Q-96 47-34 81",null,"#ffda9a",10);
      g.restore();
      facialHair(spec,kind);
      headgear(spec,t);
      const blink=1-.96*Math.pow(Math.max(0,cos(2.85*t+kind*2+1.51)),110);
      const glance=3+5*sin(t*1.7+kind)+6*(ease(t,cue-.85,cue-.69)-ease(t,cue-.06,cue+.23));
      for(const [i,ex] of [8,60].entries()){
        const ey=4+lean*5+(i?1:0);
        oval(ex+glance,ey,8.2,(noble?12+4*flinch:13)*blink,"#120e17");
        if(blink>.6)oval(ex+glance+3,ey-6,2.4,2.8,"#fff");
        const angle=noble?.13-.6*flinch:lady?.26:.36+.1*lean;
        at(ex,ey-14-flinch*7+sin(phase)*2,1,()=>path("M-23-3L22-1L23 5L-14 2Z","#170f18",ink,2),
          (i?-1:1)*angle);
      }
    },tilt+.027*sin(phase)+lean*.1-flinch*.13);
  },0,look);
}

