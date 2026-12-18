// Istanbul at daybreak. Three planes of rooftops, an animated Turkish flag and
// the Galata Tower replace the survey lines.
function skyline(W,y,u){
  const seed=createRng(174);
  const haze=gradient(0,-312,0,0,"#87516a","#c7745b","#ffc275");
  let last=-190;
  for(let x=-64-u*16;x<W+90;x+=36+seed()*58){
    const h=48+seed()*109, style=seed();
    at(x,y,1,()=>{
      box(0,-h,93,h+88,haze);
      path(`M-5 -${h}L29 -${h+41}H68L98 -${h}Z`,haze,null);
      if(style<.4||x-last<187)return;
      last=x;
      at(40,-h,.61+style*.36,()=>{
        if(style>.8){
          // a lone minaret
          path("M-7 0V-150H7V0Z",haze,null);
          path("M-14-120H14V-110H-14Z",haze,null);
          path("M-10-150L0-205L10-150Z",haze,null);
        }else{
          // domed mosque with two minarets
          path("M-46 0V-52Q-46-130 0-132Q46-130 46-52V0Z",haze,null);
          path("M-60 0V-120H-50V0ZM50 0V-120H60V0Z",haze,null);
          path("M-64-120L-55-170L-46-120ZM46-120L55-170L64-120Z",haze,null);
          oval(0,-142,5,5,haze);
          path("M-78 0Q-78-50-46-50V0ZM78 0Q78-50 46-50V0Z",haze,null);
        }
        for(const i of [-11,0,11])box(i-2,-40,4,15,"#ffd599");
      });
    });
  }
}
