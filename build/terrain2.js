// ─────────────────────────────────────────────────────────────────────────────
// TARİHSEL HARİTA KATMANLARI · data-driven historical map
// Borders come from real historical basemaps, the coast from Natural Earth.
// Rebuild with:  node build/build-maps.mjs <dataDir> maps.js
// ─────────────────────────────────────────────────────────────────────────────
const KEYCOL={habsburg:"#ecae49",rusya:"#398572",polonya:"#d8d2c0",venedik:"#2f8ea3",balkan:"#8a63b0",
  ingiliz:"#36567B",fransa:"#5d8fc4",italya:"#8aa03c",arap:"#b9814a",iran:"#c9ad7a",other:"#a39a85",turk:"#ce2d49"};
const decode=flat=>flat.map(r=>{const a=[];for(let i=0;i<r.length;i+=2)a.push([r[i]/10,r[i+1]/10]);return a});
const toPath=rings=>{const p=new Path2D();for(const r of rings){r.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath()}return p};
const layer=flat=>{const rings=decode(flat);return {rings,path:toPath(rings)}};
const M={
  land:layer(MAPS.land),start:layer(MAPS.start),
  steps:MAPS.steps.map(s=>({
    id:s.id,before:layer(s.before),after:layer(s.after),
    neigh:s.neigh.map(n=>({...n,...layer(n.rings)})),
    pieces:s.pieces.map(p=>({...p,...layer(p.rings)}))
  }))
};
// When every transfer of a step runs: [start second, stagger, duration].
const STEP_TIME=[[5.03,0,1.5],[10.0,.15,1.1],[11.95,.13,1.0],[14.45,.2,1.2],[16.9,0,1.5]];
const stepEnd=i=>{const [a,b,c]=STEP_TIME[i];return a+b*Math.max(0,M.steps[i].pieces.length-1)+c};
const pieceK=(t,i,j)=>{const [a,b,c]=STEP_TIME[i];return ease(t,a+b*j,a+b*j+c)};
const stepOf=t=>{let k=0;STEP_TIME.forEach(([a],i)=>{if(t>=a-.05)k=i});return k};

function inRings(rings,x,y){
  let c=false;
  for(const r of rings)for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [xi,yi]=r[i],[xj,yj]=r[j];
    if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c;
  }
  return c;
}
function ridge(points,seed,gap=26,out){
  for(let i=1;i<points.length;i++){
    const [ax,ay]=points[i-1],[bx,by]=points[i];
    const n=Math.max(1,Math.round(Math.hypot(bx-ax,by-ay)/gap));
    for(let k=0;k<=n;k++){
      const u=k/n;out.push([lerp(ax,bx,u)+(seed()-.5)*14,lerp(ay,by,u)+(seed()-.5)*14,.58+seed()*.46]);
    }
  }
}
// Relief, dunes and trees are placed once; the frame only replays them.
const relief={mountains:[],dunes:[],trees:[]};
{
  const seed=createRng(67);
  for(const r of [rangeCarp,rangeDin,rangeBal,rangePindus,rangePontic,rangeTaurus,rangeLeb,rangeZagros,rangeHejaz])ridge(r,seed,26,relief.mountains);
  for(const [poly,n] of [[desL,170],[desA,130]]){
    const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);
    const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    for(let i=0;i<n;i++){
      const x=x0+seed()*(x1-x0),y=y0+seed()*(y1-y0);
      if(inRings([poly],x,y)&&inRings(M.land.rings,x,y))relief.dunes.push([x,y,.7+seed()*.5]);
    }
  }
  for(let i=0;i<70;i++){
    const x=seed()*900,y=seed()*330;
    if(inRings(M.land.rings,x,y))relief.trees.push([x,y,.6+seed()*.37,seed()*10]);
  }
}
const mountain=()=>{
  path("M-24 13L-51 22L16 18L29 13Z","#42192b4b",null);
  path("M-30 17L-6-18L1-14L8-25L31 17L5 12L-7 16Z","#bc834d","#623d35",1.7);
  path("M8-25L5-3L-8 15L-30 17L-6-18L1-14Z","#60302d88",null);
  path("M8-25L20-4L10-9L4-2L-4-9L-15-5L-6-18L1-14Z",ivory,null);
  path("M6 9L10 2L13 7",null,"#ffd784",2);
};
const tree=()=>{
  oval(-5,4,12,2.6,"#341f313d");
  path("M-8 2L-3-7H-6L0-19L6-7H3L8 2ZM0 3V6","#22413875","#2c222544",1.4);
  path("M0-18L6-7H3L8 2H0Z","#fcda7a44",null);
};

// Arrows follow the real transfers: each starts on the recipient's side.
function advanceMarks(t){
  M.steps.forEach((step,i)=>{
    step.pieces.forEach((p,j)=>{
      if(p.area<1200||p.key==="other")return;
      const dt=t-(STEP_TIME[i][0]+STEP_TIME[i][1]*j);
      if(dt<.04||dt>1.55)return;
      const len=Math.min(150,Math.max(70,Math.sqrt(p.area)*.9));
      const x=p.cx-p.dx*len*.7,y=p.cy-p.dy*len*.7,X=p.cx+p.dx*len*.45,Y=p.cy+p.dy*len*.45;
      const L=Math.hypot(X-x,Y-y),k=ease(dt,.04,1.05),angle=Math.atan2(Y-y,X-x);
      opacity(ease(dt,.04,.3)*(1-ease(dt,1.1,1.55)),()=>{
        at(x,y,1,()=>{
          const end=lerp(32,L,k),tail=Math.max(0,end-111);
          const pa=new Path2D(`M${tail} -9Q${end-54} -15 ${end-33} -11L${end-36} -25L${end} 0L${end-36} 22L${end-32} 9Q${end-58} 6 ${tail} 10L${tail+9} 0Z`);
          g.save();g.translate(-2,5);paint(pa,"#23162f77","#23162f77",5);g.restore();
          paint(pa,ivory,ink,4);paint(pa,KEYCOL[p.key],ivory,3);
          path(`M${tail+15} -3L${end-21} -5`,null,"#fff6bf99",3);
        },angle);
      });
    });
  });
}
function sweep(p,k,paintFn){
  // Clip to the piece, then to the half-plane the bright edge has already crossed.
  g.save();
  g.clip(p.path,"evenodd");
  const s=lerp(p.smin-3,p.smax+3,k),R=2600,nx=-p.dy,ny=p.dx,bx=p.dx*s,by=p.dy*s;
  const hp=new Path2D();
  hp.moveTo(bx+nx*R,by+ny*R);hp.lineTo(bx-nx*R,by-ny*R);
  hp.lineTo(bx-nx*R-p.dx*R,by-ny*R-p.dy*R);hp.lineTo(bx+nx*R-p.dx*R,by+ny*R-p.dy*R);hp.closePath();
  g.save();g.clip(hp);paintFn();g.restore();
  if(k>0&&k<1){
    g.save();g.shadowColor="#ffcb75";g.shadowBlur=14;
    g.beginPath();g.moveTo(bx+nx*R,by+ny*R);g.lineTo(bx-nx*R,by-ny*R);
    g.strokeStyle="#fff6b0";g.lineWidth=6;g.stroke();g.restore();
  }
  g.restore();
}
function territories(t){
  const si=stepOf(t),step=M.steps[si];
  const base=t>=stepEnd(si)?step.after:step.before;
  const lift=1-ease(t,17.7,18.1);
  const shape=base.path;
  g.save();g.translate(-4,9);g.fillStyle="#38192494";g.fill(shape,"evenodd");g.restore();
  g.fillStyle=gradient(170,59,496,668,"#ed495c",turk,"#a1173e");g.fill(shape,"evenodd");
  g.save();g.clip(shape,"evenodd");
  g.strokeStyle="#6d133950";g.lineWidth=22;g.stroke(shape);
  g.strokeStyle="#ffd693aa";g.lineWidth=10;g.stroke(shape);
  g.restore();
  // Transfers of the running step.
  step.pieces.forEach((p,j)=>{
    const k=pieceK(t,si,j);
    if(k<=0)return;
    sweep(p,k,()=>{g.fillStyle=KEYCOL[p.key]||KEYCOL.other;g.fillRect(-300,-300,1700,1500)});
    if(k>=1){g.strokeStyle="#462331";g.lineWidth=2.2;g.stroke(p.path)}
  });
  g.strokeStyle="#392235";g.lineWidth=2.2+lift*1.8;g.stroke(shape);
  g.save();g.setLineDash([7,7]);g.strokeStyle="#ffdc9e";g.lineWidth=1.8;g.stroke(shape);g.restore();
  // The old frontier survives as a dashed survey line.
  if(si>0){g.save();g.setLineDash([9,6]);g.strokeStyle="#752e2fbe";g.lineWidth=2.4;g.stroke(M.start.path);g.restore()}
}
function terrain(t){
  const sea=gradient(0,-120,0,860,"#2b617f","#4e8ea1","#8cc8bb");
  box(-940,-850,2800,2500,sea);
  for(let j=-2;j<24;j++)for(let x=-120+((j%2)*39);x<1100;x+=78){
    const y=j*38,xx=x+5*sin(t+j);
    path(`M${xx} ${y}q10 8 20 0q10 8 20 0`,null,"#fff2ce40",2);
  }
  // Shallow-water glow, then the land itself.
  g.strokeStyle="#faf5c540";g.lineWidth=30;g.stroke(M.land.path);
  g.strokeStyle="#ffefbc8c";g.lineWidth=12;g.stroke(M.land.path);
  g.fillStyle=gradient(0,-120,0,860,"#e4cf9e","#f2ddb2","#d9b583");g.fill(M.land.path,"evenodd");
  // Neighbouring states, drawn cumulatively as each step begins.
  M.steps.forEach((step,i)=>{
    const a=i===0?1:ease(t,STEP_TIME[i][0]-.7,STEP_TIME[i][0]-.1);
    if(a<=0)return;
    opacity(a,()=>{
      for(const n of step.neigh){
        if(n.key==="other")continue;
        g.fillStyle=KEYCOL[n.key];g.fill(n.path,"evenodd");
        g.strokeStyle="#59393488";g.lineWidth=1.6;g.stroke(n.path);
      }
    });
  });
  territories(t);
  g.strokeStyle="#4a3a3a";g.lineWidth=1.8;g.stroke(M.land.path);
  box(-890,-580,2600,1940,gradient(-230,-115,1084,785,"#2318316b","#fff3bc1e","#21162d62"));
  for(const x of [-178,250,678,1106]){
    box(x-36,-600,72,1950,gradient(x-36,0,x+36,0,"#2b111b00","#210e1d11","#fff1bf00"));
    box(x,-600,2,1950,"#ffecba30");
  }
  for(const r of [nile,tigris,euphrates,danube]){
    polygon(r,null,"#43323f61",4.5,null,false);
    polygon(r,null,"#9bced8c2",2.1,null,false);
  }
  for(const [x,y,s] of relief.dunes)at(x,y,s,()=>path("M-14 0Q-6-7 0 0Q6 7 14 0",null,"#9a6a3a55",2.4));
  for(const [x,y,s] of relief.mountains)at(x,y,s,mountain);
  for(const [x,y,s,o] of relief.trees)for(let j=0;j<3;j++)at(x+j*12,y+o+j,s,tree);
  for(let x=-350;x<1480;x+=107)box(x,-660,1,1910,"#61363228");
  for(let y=-660;y<1350;y+=107)box(-820,y,2600,1,"#61363228");
  advanceMarks(t);
}
