// Loosely engraved landscape. The colours of the surrounding powers continue
// across the former frontier, which survives as a dashed survey line.
function inPoly(poly,x,y){
  let c=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [xi,yi]=poly[i],[xj,yj]=poly[j];
    if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c;
  }
  return c;
}
const seas=[seaBlack,seaMarmara,seaMed,seaRed,seaGulf];
const onSea=(x,y)=>seas.some(s=>inPoly(s,x,y));
function drawSea(points,t,wave=true){
  const ys=points.map(p=>p[1]),xs=points.map(p=>p[0]);
  const y0=Math.min(...ys),y1=Math.max(...ys),x0=Math.min(...xs),x1=Math.max(...xs);
  const shape=polygon(points,gradient(0,y0,0,y1,"#255777","#518fa0","#95ccbd"),"#395667",4);
  g.save();g.clip(shape);
  paint(shape,null,"#faf5c530",38);paint(shape,null,"#ffefbc91",15);
  if(wave)for(let j=Math.floor(y0/38);j<y1/38;j++)for(let x=x0-20+((j%2)*39);x<x1;x+=78){
    const y=j*38,xx=x+5*sin(t+j);
    path(`M${xx} ${y}q10 8 20 0q10 8 20 0`,null,"#fff2ce66",2);
  }
  g.restore();
}
function ridge(points,seed,gap=26){
  for(let i=1;i<points.length;i++){
    const [ax,ay]=points[i-1],[bx,by]=points[i];
    const n=Math.max(1,Math.round(Math.hypot(bx-ax,by-ay)/gap));
    for(let k=0;k<=n;k++){
      const u=k/n,x=lerp(ax,bx,u)+(seed()-.5)*14,y=lerp(ay,by,u)+(seed()-.5)*14;
      at(x,y,.58+seed()*.46,()=>{
        path("M-24 13L-51 22L16 18L29 13Z","#42192b4b",null);
        path("M-30 17L-6-18L1-14L8-25L31 17L5 12L-7 16Z","#bc834d","#623d35",1.7);
        path("M8-25L5-3L-8 15L-30 17L-6-18L1-14Z","#60302d88",null);
        path("M8-25L20-4L10-9L4-2L-4-9L-15-5L-6-18L1-14Z",ivory,null);
        path("M6 9L10 2L13 7",null,"#ffd784",2);
      });
    }
  }
}
function terrain(t){
  box(-940,-850,2800,2500,gradient(0,-250,0,950,"#b49e78","#f4ddb3","#d4ab76"));
  const distant="#59393488";
  polygon(habs,habsburg,distant,3);
  polygon(rus,rusya,distant,4);
  polygon(fra,fransa,distant,3);
  polygon(bri,ingiliz,distant,3);
  // Broad washes link the surrounding powers to the land they take.
  territories(t);
  for(const s of [seaBlack,seaMed,seaRed,seaGulf])drawSea(s,t);
  drawSea(seaMarmara,t,false);
  box(-890,-580,2600,1940,gradient(-230,-115,1084,785,"#2318316b","#fff3bc1e","#21162d62"));
  // Alternating light and dark sides of a vertical fold in the paper.
  for(const x of [-178,250,678,1106]){
    box(x-36,-600,72,1950,gradient(x-36,0,x+36,0,"#2b111b00","#210e1d11","#fff1bf00"));
    box(x,-600,2,1950,"#ffecba30");
  }
  for(const r of [nile,tigris,euphrates,danube]){
    polygon(r,null,"#43323f61",4.5,null,false);
    polygon(r,null,"#9bced8c2",2.1,null,false);
  }
  const seed=createRng(67);
  for(const r of [rangeCarp,rangeDin,rangeBal,rangePindus,rangePontic,rangeTaurus,rangeLeb,rangeZagros,rangeHejaz])ridge(r,seed);
  // Dune strokes on the two great deserts.
  for(const [poly,n] of [[desL,150],[desA,120]]){
    const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);
    const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    for(let i=0;i<n;i++){
      const x=x0+seed()*(x1-x0),y=y0+seed()*(y1-y0);
      if(!inPoly(poly,x,y)||onSea(x,y))continue;
      at(x,y,.7+seed()*.5,()=>path("M-14 0Q-6-7 0 0Q6 7 14 0",null,"#9a6a3a55",2.4));
    }
  }
  // A few trees along the northern slopes.
  for(let i=0;i<60;i++){
    const x=seed()*900,y=seed()*330;
    if(onSea(x,y)||inPoly(rus,x,y)&&y<80)continue;
    for(let j=0;j<3;j++)at(x+j*12,y+seed()*10,.6+seed()*.37,()=>{
      oval(-5,4,12,2.6,"#341f313d");
      path("M-8 2L-3-7H-6L0-19L6-7H3L8 2ZM0 3V6","#22413875","#2c222544",1.4);
      path("M0-18L6-7H3L8 2H0Z","#fcda7a44",null);
    });
  }
  for(let x=-350;x<1480;x+=107)box(x,-660,1,1910,"#61363228");
  for(let y=-660;y<1350;y+=107)box(-820,y,2600,1,"#61363228");
  advanceMarks(t);
}
