function tower(t){
  // Galata Tower: a stone drum, an open gallery and a cone with a lantern.
  path("M-96 513V-60H96V513",gradient(-96,0,60,0,"#efc593","#c98a62","#a35f48"),ink,6);
  box(54,-58,38,570,"#803545");
  box(-95,-58,9,570,"#ffcb6d");
  for(const y of [40,150,270,390]){
    box(-96,y,192,12,"#7a3a4a66");
    for(let i=0;i<5;i++)box(-70+i*35,y+34,8,26,"#4a1f33");
  }
  path("M-122-60H122L108-30H-108Z","#a7653f",ink,5);
  path("M-112-60V-34M-84-60V-34M-56-60V-34M-28-60V-34M0-60V-34M28-60V-34M56-60V-34M84-60V-34M112-60V-34",null,"#5a2a2c",3);
  path("M-76-60V-160H76V-60Z",gradient(-76,0,76,0,"#e5b987","#bf7f58","#9a5a46"),ink,5);
  for(const x of [-44,0,44])path(`M${x-9} -78v-48q9-18 18 0v48Z`,"#4a1f33","#ffc886",3);
  path("M-96-160H96L84-146H-84Z","#a7653f",ink,4);
  path("M-84-146L0-318L84-146Z","#3f6f69",ink,5);
  path("M-84-146L0-318L-14-146Z","#6a9b89",null);
  path("M0-318V-350",null,gold,5);
  oval(0,-322,8,8,gold,ink,2);
  oval(0,-360,10,10,gold,ink,2);
  for(const x of [-65,0,65])for(const y of [211,368])at(x,y,1,()=>{
    path("M-14 0V-51Q0-81 14-51V0Z","#50283b","#ffc886",5);
    box(-1,-53,2,53,gold);
  });
}
