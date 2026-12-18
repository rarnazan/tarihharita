const outline=join(AB,NWo,NEo,Wcoast,Bosp,BlackN,EastN,EastS,EgS,LibS,Ion);
const habsburg="#ecae49",rusya="#398572",balkan="#8a63b0",fransa="#5d8fc4",ingiliz="#36567B",turk="#ce2d49";
// Every parcel is [start, colour, outer arc, inner arc]. Neighbouring parcels reuse the
// same drawn edges, so no gap or overlap opens between two transfers.
const parcels=[
  [5.03,habsburg,NWo,cutH],                                                   // 1699 Macaristan
  [10.07,balkan,join(Ion,AB,cutH,NEo,Wcoast),cutB],                           // Balkanlar
  [10.65,fransa,LibS,cutL],                                                   // Tunus + Libya
  [11.25,ingiliz,EgS,cutE],                                                   // Mısır
  [14.52,ingiliz,join(EastS,cutEhead),cutBr],                                 // Irak, Filistin, Hicaz
  [15.02,fransa,join(cutBr,cutEtail,cutLtail,cutBhead),cutTr]                 // Suriye + Kilikya
];
