function crescentPts(R,r,d,n=26){
  // Outer circle R at origin, inner circle r at (d,0): crescent opening towards +x.
  const x0=(d*d+R*R-r*r)/(2*d), y0=Math.sqrt(R*R-x0*x0);
  const a=Math.atan2(y0,x0), b=Math.atan2(y0,x0-d), pts=[];
  for(let i=0;i<=n;i++){const u=-a-(TAU-2*a)*i/n; pts.push([R*cos(u),R*sin(u)])}
  for(let i=0;i<=n;i++){const u=b+(TAU-2*b)*i/n; pts.push([d+r*cos(u),r*sin(u)])}
  return pts;
}
function starPts(R,rot=-PI/2){
  return Array.from({length:10},(_,i)=>{const u=rot+i*PI/5,k=i%2?R*.4:R;return [k*cos(u),k*sin(u)]});
}
function flag(t,w,h){
  // One continuous sheet. The pole is pinned, the fly trails the two travelling
  // creases. Crescent and star ride the same cloth so they fold with it.
  const large=w>100, n=large?68:18;
  const cloth=(u,v)=>{
    const a=7.1*u-4.05*t,b=14*u-5.18*t+.28*v;
    const wave=(.22+.78*u)*(.108*sin(a)+.047*sin(b))-.046*u;
    return [w*u*(.979+.021*cos(a*.65)+.014*(v-.5)*sin(b)),
      h*(v+wave*Math.min(1,6*u)+.021*u*v*cos(a))];
  };
  const row=v=>Array.from({length:n+1},(_,i)=>cloth(i/n,v));
  const top=row(0),bottom=row(1);
  const outline=[...top,...rev(bottom)];
  polygon(outline,"#e30a17",null);
  // Unit: flag height = 1, width = 1.5.
  const map=(pts,cx,cy)=>pts.map(([x,y])=>cloth((cx+x)/1.5,.5+cy+y));
  polygon(map(crescentPts(.25,.2,.0625,large?26:10),.5,0),"#ffffff",null);
  polygon(map(starPts(.125),.78,0),"#ffffff",null);
  if(!large)return;
  const shade=g.createLinearGradient(0,0,w,0);
  for(let j=0;j<=52;j++){
    const u=j/52,a=7.1*u-4.05*t;
    const turn=.26*cos(a)+.089*cos(14*u-5.18*t)+.064;
    shade.addColorStop(u,turn>0?`rgba(51,11,41,${turn})`:`rgba(255,234,157,${-turn})`);
  }
  polygon(outline,shade,"#7215398f",2);
  polygon(top,null,"#ffefbb",4,null,false);
  polygon(row(.972),null,"#ffb18a64",2,null,false);
  for(const u of [.012,.029,.981]){
    polygon([cloth(u,0),cloth(u,1)],null,"#66293b54",1.8,null,false);
  }
  for(const v of [.052,.948])oval(...cloth(.019,v),6,6,gold,"#64332b",2);
}
function minaret(x,hgt,s=1){
  at(x,0,s,()=>{
    path(`M-6 0V${-hgt}H6V0Z`,gradient(-6,0,6,0,ivory,"#e8cfa6","#bf9877"),ink,2.5);
    path(`M-11 ${-hgt*.72}H11L9 ${-hgt*.72+7}H-9Z`,"#b98a62",ink,2);
    path(`M-9 ${-hgt}L0 ${-hgt-30}L9 ${-hgt}Z`,"#5d8791",ink,2.5);
    path(`M0 ${-hgt-30}V${-hgt-38}`,null,gold,2.5);
  });
}
function dome(x,y,r,c1="#7da0a7",c2="#4f7882"){
  path(`M${x-r} ${y}Q${x-r} ${y-r*1.15} ${x} ${y-r*1.2}Q${x+r} ${y-r*1.15} ${x+r} ${y}Z`,gradient(x-r,y-r,x+r,y,c1,c2),ink,2.5);
  path(`M${x} ${y-r*1.2}V${y-r*1.2-9}`,null,gold,2.5);
  oval(x,y-r*1.2-11,3,3,gold,ink,1);
}
function castle(t){
  // Istanbul: a mosque with a great dome, two half domes and four minarets.
  const fall=ease(t,15.52,16.78);
  oval(-9,4,76,14,"#2a122d73");
  path("M-56 2L-90-17L-58-29L40-6Z","#2a122d48",null);
  path("M-52 0V-32H52V0Z","#f3d6a0",ink,3);
  path("M-52 0V-32H-30V0Z","#00000022",null);
  dome(-38,-32,17,"#86a8ad","#557f89");dome(38,-32,17,"#86a8ad","#557f89");
  dome(0,-32,30);
  for(const [x,h,s] of [[-66,62,.9],[66,62,.9],[-80,48,.74],[80,48,.74]])minaret(x,h,s);
  for(const x of [-14,0,14])path(`M${x-3} -2V-12Q${x} -18 ${x+3} -12V-2Z`,"#432437",ink,1.5);
  path("M0-62V-126",null,ink,3);
  opacity(1-ease(t,16.44,16.76),()=>at(1,-125+37*fall,1,()=>flag(t,48,32)));
  jewel(0,0,8);
}
function emblem(s=1){
  // Crescent and star on a disc, a quiet gold sigil used where the atlas
  // needs a ruler's mark (table, palace wall).
  at(0,0,s,()=>{
    oval(0,0,62,62,gradient(-60,-60,60,60,"#fff4ae",gold,"#a66227"),ink,4);
    oval(0,0,52,52,wine,ink,3);
    polygon(crescentPts(34,28,10),ivory,ink,3);
    polygon(starPts(13).map(([x,y])=>[x+19,y]),ivory,ink,2.5);
  });
}
function world(t,P){
  // Look north-west to Hungary, drop to the Balkans, run south to Egypt, east to
  // Mesopotamia and then settle on Istanbul before the last cut.
  const hung=ease(t,4.52,5.82)-ease(t,5.82,8.8);
  const balk=ease(t,9.5,10.5)-ease(t,10.5,11.4);
  const egy=ease(t,11.2,12.2)-ease(t,12.6,13.9);
  const east=ease(t,14.2,15.1)-ease(t,15.1,16.0)+.6*ease(t,16.4,17.2)-.6*ease(t,17.9,18.6);
  const close=ease(t,14,16.5),city=ease(t,17.9,19.35);
  const s=1.03+.06*hung+.07*balk+.07*egy+.06*east+.03*close+(P?.59:.83)*city;
  const k=P?.32:1;
  const cx=(P?540:1130)+k*(70*hung+46*balk-8*egy-60*east)+s*(510-IST[0])*city;
  const cy=(P?854:410)+80*hung+62*balk-95*egy-30*east+s*(379-IST[1])*city+36*city;
  at(cx-510*s,cy-379*s,s,()=>{
    terrain(t);
    opacity(1-ease(t,16.06,16.61),()=>{
      compass(COMPASS[0],COMPASS[1],P?.67:.8);
      at(SHIP[0]+6*(t-5),SHIP[1]+4*sin(t*2),P?.87:.72,()=>{
        path("M-54 0Q-5 6 51-4L29 17H-31Z","#754336","#502e2e",3);
        path("M-5 1V-67M-41-48H-2",null,"#613731",4);
        path("M-9-55Q-39-52-40-7L-8-13ZM0-55L42-10L0-8Z",ivory,"#744337",2);
        path("M-4-67L-36-62L-5-56",wine,null);
        path("M-63 22Q-33 15-9 22T48 22",null,ivory,3);
      },.069*sin(t*2));
    });
    const L=(lon,lat)=>[Math.round((lon-8)*24),Math.round((52-lat)*20.5)];
    const labels=[
      ["Avusturya",...L(17.2,50.6),4.58,2],["Rusya",...L(41,47.2),4.58,0],
      ["Balkan devletleri",...L(25.2,43.6),10.4,1],["Fransa",...L(9.6,33.2),10.9,1],
      ["İtalya",...L(16.5,29.3),12.6,1],["İngiltere",...L(30.2,25.6),12.4,1]
    ];
    for(const [name,x,y,start,late] of labels){
      const fade=ease(t,start,start+.46)*(1-ease(t,late===2?10.9:late?16.1:16.37,late===2?11.3:late?16.5:16.73));
      const px=P?Math.min(510+(st.safe.right-10-cx)/s-80,Math.max(x,510+(st.safe.left+10-cx)/s+80)):x;
      opacity(fade,()=>words(name,px,y,P?40:name.length>12?36:43,P?240:260,"place",ivory,.13));
    }
    opacity(ease(t,14.7,15.1)*(1-ease(t,16.1,16.5)),()=>{
      const a=L(43.2,32.2),b=L(37.4,35.4);
      words("İngiltere",a[0],a[1],P?40:41,220,"place",ivory,.13);
      words("Fransa",b[0],b[1],P?40:41,220,"place",ivory,.13);
    });
    const loss=ease(t,15.12,16.74);
    const ring=ease(t,18.25,19.3);
    if(ring>0)opacity(1-ring,()=>oval(IST[0],IST[1],9+160*ring,9+160*ring,null,"#fff4c6",3));
    at(IST[0],IST[1],.74*(1-.14*loss),()=>castle(t));
    opacity(ease(t,4.54,4.77)*(1-ease(t,18.64,18.87)),()=>words("İstanbul",IST[0]-6,IST[1]+44,P?37:36,168,"city"));
    opacity(ease(t,4.55,4.94)*(1-ease(t,9.12,9.46)),()=>{
      at(ANAT[0]+12,ANAT[1]-70-18*ease(t,9.12,9.46),.9,()=>emblem(.7));
      words("Osmanlı",ANAT[0]+14,ANAT[1]+4,40,289,"place");
    });
    opacity(ease(t,18.0,18.4)*(1-ease(t,18.64,18.87)),()=>words("Anadolu",ANAT[0],ANAT[1],P?42:44,260,"place"));
  });
}
