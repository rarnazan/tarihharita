import re, sys
B = "/tmp/claude-0/s/426797081811/scratchpad/build/"
src = open("/home/user/osmanli/index.html.orig").read()
rd = lambda n: open(B + n).read()

def cut(s, a, b, new, keep_end=True):
    i = s.index(a)
    j = s.index(b, i)
    assert s.count(a) == 1, a
    return s[:i] + new + s[j:]

def rep(s, a, b, n=1):
    assert s.count(a) == n, (a, s.count(a))
    return s.replace(a, b)

s = src
s = rep(s, '<html lang="en">', '<html lang="tr">')
s = rep(s, "<title>Poland • Three Partitions and a Return</title>", "<title>Osmanlı • Çöküşten Cumhuriyet’e</title>")

# chapters + captions
s = cut(s, "const chapters = [", "const events = [", '''const chapters = [
  {start:0, end:4.5, title:"Osmanlı"},
  {start:4.5, end:9.5, title:"Karlofça Antlaşması", year:1699},
  {start:9.5, end:14, title:"Berlin Kongresi", year:1878},
  {start:14, end:19.2, title:"Mondros Ateşkesi", year:1918},
  {start:19.2, end:24, title:"Cumhuriyet", year:1923}
];
const captions = [
  ["Üç kıtaya yayılan Osmanlı’ya", "rakip güçler göz dikiyor."],
  ["Karlofça’da Macaristan", "Avusturya’ya geçer."],
  ["Balkanlar bağımsızlaşır,", "Kuzey Afrika elden gider."],
  ["Savaştan sonra topraklar", "işgal ve paylaşım planına girer."],
  ["Kurtuluş Savaşı’nın ardından", "Türkiye Cumhuriyeti kurulur."]
].map((lines,i)=>({
  start:chapters[i].start, end:i===0?3.7:chapters[i].end, text:lines.join(" "), lines
}));
''')
s = rep(s, 'id:"nation-animated-chronicle"', 'id:"osmanli-cumhuriyet"')

# cast
s = cut(s, "// Four paper puppets share a head pivot.", "// Paths run clockwise", rd("cast.js"))

# geometry
s = cut(s, "// Paths run clockwise", "// Interpolate along arc length",
        "const join=(...arcs)=>arcs.flatMap((a,i)=>i?a.slice(1):a);\nconst rev=a=>a.slice().reverse();\n" + rd("geo.js") + rd("geom_tail.js") + "const poland=turk;\n")

# sheet()
s = rep(s, "for(const cut of [divide,cutR2,cutA1,cutP2,fork,north,cutR1])", "for(const cut of [cutH,cutB,cutL,cutE,cutBr,cutTr])")
s = rep(s, "const [cx,cy]=project(958,351);", "const [cx,cy]=project(...COMPASS);")
s = rep(s, "const [wx,wy]=project(310,410);", "const [wx,wy]=project(...IST);")
s = rep(s, "const pen=project(544,401);\n  at(...pen,.86,()=>crown(),-.12);", "const pen=project(...ANAT);\n  at(...pen,.86,()=>emblem(.8),-.12);")

# palace wall emblem
i = s.index("    at(0,P?503:368,1.08,()=>{\n      crown();")
endm = "      oval(-11,37,4,4,ink);\n    });"
j = s.index(endm, i) + len(endm)
s = s[:i] + "    at(0,P?503:368,1.9,()=>emblem(1));" + s[j:]

# court
s = rep(s, '"#eef1ef"', 'CAST[0].cloth')
s = rep(s, '"#27395b",P?419:549', 'CAST[1].cloth,P?419:549')
s = rep(s, '"#316251",P?667:1182', 'CAST[2].cloth,P?667:1182')
s = rep(s, 'words("Poland",', 'words("Osmanlı",')

# gains arrows
s = cut(s, "const gains=[", "function advanceMarks", '''const gains=[
  [283,40,300,110],[300,100,346,190],[34,340,110,395],[528,630,552,530],
  [920,500,860,420],[540,350,690,310]
];
''')

# terrain + flag/castle/world
s = cut(s, "// Loosely engraved landscape.", "function flag(t,w,h){", rd("terrain.js"))
s = cut(s, "function flag(t,w,h){", "function caption(i,y){", rd("scenes.js"))

# chapter speaker per chapter
s = rep(s, "const kind=[0,0,1,3][index];", "const kind=[0,1,2,3][index];")

# finale
s = cut(s, "// Warsaw at daybreak.", "function roofs(", rd("finale.js"))
s = cut(s, "function tower(t){", "function finale(t,W,H,P){", rd("tower.js"))
s = rep(s, "const w=P?506:638,h=P?307:353;", "const w=P?506:638,h=w/1.5;")
s = rep(s, 'words("1918",', 'words("1923",')
s = rep(s, 'words("Poland returns",', 'words("Cumhuriyet",')

open("/home/user/osmanli/index.html", "w").write(s)
print("ok", len(s))
