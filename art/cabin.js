/* Interior — enamel, anodised metal, cloth seats, ceiling lights and rubber. */
seed=13371
const cab=new Layer(640,360,ink),ld=new Layer(88,286,ink),rd=new Layer(88,286,ink),strap=new Layer(22,46),cat=new Layer(66,39),signs=[]
let iron=pal('171324 513751 a77369 f4b688 ffd79a aa6859 533147 231931'), shade=pal('0f0d1f 181326 292038 483049 2d2036'),seat=pal('101125 262345 564673 755087 4c3e69 44325a 292445 1b1a36')
function strip(q,x,y,colors,length,horiz=false){colors.forEach((c,i)=>q.r(x+(horiz?0:i),y+(horiz?i:0),horiz?length:1,horiz?1:length,c))}
function stud(q,x,y){q.e(x,y,1,1,ink);q.r(x,y,1,2,0x856173);q.p(x,y-1,0xf0bc8d)}
function pole(q,x,y,h){strip(q,x,y,iron,h);q.r(x+3,y+12,2,h-12,0xffecb5,.25)
 for(let u of [y+7,y+h-12]){q.rr(x-1,u,10,6,1,0x20172b);strip(q,x-1,u+1,iron,3);q.r(x-1,u+1,10,1,0xc09078);q.p(x+5,u+2,cream)}}
function rim(q,x,y,w,h,d){
 for(let [k,c] of [[7,0x332138],[6,0x966052],[5,0x653d46],[4,0xc47c5b],[3,0x312034],[2,0x191325],[1,0x100e1e],[0,0x12101e]])q.rr(x-k,y-k,w+k*2,h+k*2,d+k,c)
 q.r(x+d,y-6,w-d*2,1,0x432439);q.r(x+d,y+h+4,w-d*2,1,0xf1aa76)
 q.hole(x,y,w,h,d)
}
function door(q,m){
 let x=m?0:2
 q.grad(x,0,86,284,pal('372239 795060 8f5d60 86545c 734754 563349 41263d 251933'),3,.025)
 q.r(x+2,0,82,283,0xf9b476,.09)
 q.r(m?0:85,0,3,285,ink);q.r(m?3:84,0,1,285,0xd58467);q.r(m?4:83,0,1,284,0x472335)
 q.r(x+1,202,84,13,0x9d423e);q.r(x+1,202,84,1,0xf69758);q.r(x+1,213,84,1,0xf59663)
 for(let i=0;i<4;i++){let j=(m?7:79)+(m?1:-1)*i*5;q.poly([j,205,j+3,205,j,211,j-3,211],0xffc276,.8)}
 q.rr(9,222,70,48,4,0x754054);q.rr(9,221,70,48,4,0x24152a);q.rr(10,222,68,46,3,0x43243c)
 q.grad(12,224,64,42,pal('542e45 42243d 341d37'),2,.028)
 for(let u of [7,80])for(let y of [9,218,275])stud(q,u,y)
 q.r(30,11,30,3,0x27172d);q.r(31,12,28,1,0xffce80)
 q.r(x+2,194,82,1,0xe8986d,.6)
 rim(q,11,25,66,161,6)
}
door(ld,0);door(rd,1);ld.save('left');rd.save('right')
const q=cab
q.grad(0,0,640,333,pal('25182c 794450 a45f53 75405a 865460 523450 302039 211832'),2,.04)
q.grad(0,0,640,42,pal('130f20 1c162b 291c33 45273b 71424b'),2,.018)
strip(q,0,0,shade,640,true)
for(let i=0;i<640;i+=55){q.r(i,3,1,33,ink,.5);q.r(i+1,3,1,33,0x925064,.3)}
for(let x of [27,326,481]){
 let w=x===481?118:99
 q.rr(x-3,27,w+6,12,3,0x151123);q.r(x-2,27,w+4,1,0xb1695b);q.r(x+2,30,w-4,6,0xc8755a);q.r(x+3,31,w-6,4,0xffd28b);q.r(x+4,32,w-8,2,0xfff5c4)
 q.glow(x+w/2,34,w,29,0xff792f,.68);q.glow(x+w/2,35,w*.79,9,0xffd578,.75)
 for(let j=0;j<3;j++)q.r(x+3,31+j,w-6,1,0xfff5c0,.74)
}
strip(q,0,39,pal('1b1425 35243b 7a4854 ffbe79 f09366 703c49 311d31 1c1528'),640,true)
for(let x of [15,95,202,342,433,451,539,626])stud(q,x,43)
for(let y=48;y<250;y+=39){q.r(0,y,640,1,0x35263f,.6);q.r(0,y+1,640,1,0xeb9371,.4)}
for(let u of [0,420,625]){q.r(u,47,3,265,0x24172b);q.r(u+3,47,1,265,0xfda271);q.r(u+4,47,1,265,0xbc725f)}
q.glow(219,49,225,252,0xf7986b,.55)
rim(q,28,58,384,171,12)
for(let x of [24,416])for(let y of [56,135,233])stud(q,x,y)
q.rr(423,86,24,57,2,0x311d2b);q.rr(424,87,22,55,2,0xefa979)
q.rr(426,89,18,51,2,0x572633);q.r(427,90,16,6,0xe15f4e);q.e(435,105,7,7,ink);q.e(435,105,5,5,0xa4263a);q.e(435,104,4,4,0xff5846);q.r(433,101,4,1,0xffbd8a)
for(let j=0;j<7;j++)q.r(429,118+2*j,I(8,13),1,0xf5c98f)
q.r(0,238,429,4,0x28162e);q.r(0,238,429,1,0xffbc88)
q.grad(0,321,640,39,pal('29182c 151224 110d1c'),2,.04)
for(let i=-500;i<700;i+=64){q.l(320+i,325,320+i*1.34,360,0x0b0b1b);q.l(321+i,325,321+i*1.34,360,0x412642)}
q.glow(539,326,142,37,0xd67a54,.28)
q.rr(444,40,190,292,7,ink);q.r(445,49,1,272,0xd9855a);q.r(632,49,1,275,0xa4544b)
q.hole(451,46,176,281,3)
strip(q,450,324,pal('140e21 392035 934f4b f2a96b 694149 352036 8c4b4a 29172a 170f23'),178,true)
for(let x=454;x<625;x+=5)q.r(x,326,2,3,0x442433,.83)
strip(q,456,46,pal('100f1f 4c3645 804753 563048 27162c'),166,true)
for(let i=0;i<8;i++){q.r(469+i*19,47,18,2,0x9e635e);q.rr(477+i*19,45,5,5,2,0x24152a);q.rr(478+i*19,46,3,3,1,0xf4a965)}
// Upholstery, double-piped edges and woven moquette.
q.rr(-21,242,449,79,8,ink)
q.r(0,321,423,9,0x101128);q.r(0,324,422,2,0x422438)
q.grad(0,331,420,16,pal('22152a 141125 0d0d1c'))
for(let x of [17,194,365]){q.r(x,328,12,20,0x0a0a1a);q.r(x+2,328,1,20,0x543247)}
for(let i=0;i<6;i++){
 let x=i*71-4
 q.rr(x,243,70,50,7,0x19132f)
 q.rr(x+1,244,68,47,6,0x956683);q.rr(x+2,245,66,45,5,0x4c365e)
 q.grad(x+4,246,62,44,pal('79547a 594271 473567 362955 271e40'),2,.06)
 q.r(x+6,244,58,1,0xf39582,.75);q.r(x+5,246,59,1,0xee8a87,.46)
 for(let j=0;j<6;j++){let a=x+6+j*11;q.r(a+1,249,1,38,0x241d42,.5);q.r(a+2,250,1,35,0xac7391,.25)}
 for(let y=249;y<285;y+=5)for(let u=x+5;u<x+65;u+=7){
 let c=pick([0xee9c94,0x73639d,0x151436]);q.r(u+(y%2)*2,y,2,1,c,.3);q.r(u+1+(y%2)*2,y+1,2,1,c,.36)}
 q.rr(x,290,70,29,5,0x21172e)
 q.rr(x+1,291,68,26,4,0x593658)
 q.grad(x+2,292,66,24,pal('362250 75537a 86557a 50315a 271d3d 311e3b'),2,.045)
 q.r(x+4,302,64,1,0xe78b82,.55);q.r(x+6,314,58,1,0xbd7581,.3)
}
for(let x of [3,417]){
 q.rr(x-7,254,20,64,5,0x110f20);q.rr(x-5,255,16,59,4,0x694859);q.rr(x-4,256,13,57,3,0x2b1f36)
 q.rr(x-9,291,23,10,4,0x130f24);q.rr(x-8,292,22,7,3,0x985359);q.r(x-6,293,17,2,0xf4a079);pole(q,x,35,262)
}
pole(q,637,35,302)
for(let x of [0,429,630]){q.r(x,40,3,5,ink);q.r(x+2,40,1,5,0xee996d)}
const slit=new Layer(14,14)
for(let x=0;x<6;x++)slit.r(2+x*2,2,1,9,ink)
q.tile(slit,426,154)
q.rr(427,177,14,22,1,0x2d1b31);q.rr(428,178,12,20,1,0xcba473);q.rr(429,179,10,18,1,0x972f42);q.r(433,182,2,8,cream);q.r(433,192,2,2,cream)
q.save('cabin')
// Ceiling suspension hand grips are independent sprites.
for(let j of [0,1]){
 let c=j?0xe69068:ink
 strap.r(8+j,1,6-2*j,25,c);strap.rr(5+j,0+j,12-2*j,8-2*j,2,c)
 for(let k=-1;k<=1;k++)for(let b=-1;b<=1;b++){
  if(j&&b!==0)continue
  strap.l(10+k,23+b,2+k,38+b,c);strap.l(11+k,23+b,19+k,38+b,c);strap.r(3+k,39+b,16,1,c)
 }
}
strap.r(9,8,2,16,0x815058);strap.r(7,1,8,2,0xffc988);strap.r(4,38,14,1,0xffd194);strap.r(6,40,10,1,ink);stud(strap,11,5);stud(strap,11,20);strap.save('strap')
for(let i=0;i<8;i++){
 let board=new Layer(150,30)
 board.rr(0,0,150,30,5,0x100f1c);board.rr(1,1,148,28,4,0xaa6b56);board.rr(1,2,148,26,3,0x5f3742);board.rr(3,3,144,24,2,0x241420);board.rr(5,4,140,21,1,0x170f1b)
 board.rr(9,7,23,15,3,0xff9b4e);board.write('M1',20,11,0x2c1420,1,true)
 for(let x=37;x<143;x+=2)for(let y=7;y<=22;y+=2)board.p(x,y,0x5c2925,.6)
 board.glow(88,14,70,18,0xe75815,.18)
 board.write(names[i],90,11,0xffb365,1,true);board.r(5,26,140,1,0x925043)
 board.save('led'+i);signs.push(board)
}
// A curled up ginger tabby. Draw the silhouette, tips and socks on the pixel grid.
const ginger=0xe0793e,honey=0xffb05e,light=0xffdda0,brown=0x8d3932
cat.e(32,34,30,4,0x100f24,.79)
cat.e(39,23,23,14,ink);cat.e(39,22,22,13,0x963e33);cat.e(40,21,21,11,ginger);cat.e(39,18,20,8,honey)
cat.e(41,17,18,6,0xffbe62);cat.e(43,16,15,5,honey)
for(let i=0;i<4;i++){
 let x=30+i*7,h=i===2?9:6,t=i===3?12:10;cat.poly([x,t,x+4,t,x+5,t+h,x+2,t+h-2],0xb75132);cat.l(x+1,t,x+3,t+3,0xd86831)}
cat.e(44,26,12,8,0xb85532);cat.e(45,25,11,7,ginger);cat.e(46,24,9,6,honey)
cat.rr(16,28,26,8,4,ink);cat.rr(17,29,24,6,3,0xe89d68);cat.rr(18,29,22,4,2,light)
cat.e(21,24,15,10,ink);cat.e(21,23,14,10,ginger)
for(let j of [-1,1]){
 let x=21+j*12;cat.poly([x-j*8,15,x+j,6,x+j*2,23],ink);cat.poly([x-j*8,16,x,8,x+j,22],honey);cat.poly([x-j*5,16,x,11,x,19],0xb04d46)
}
cat.e(21,21,13,8,honey);cat.e(21,26,12,6,0xffcf89);cat.e(21,28,9,4,light)
for(let i=0;i<3;i++)cat.poly([15+4*i,14,18+4*i,14,17+4*i,18+(i%2)*2],brown)
for(let x of [12,24]){cat.r(x,24,6,1,ink);cat.p(x,23,ink);cat.p(x+5,23,ink);cat.r(x-1,26,3,1,0xe98663)}
cat.r(20,26,3,1,0x874037);cat.p(21,27,brown);cat.r(19,28,2,1,brown);cat.r(22,28,2,1,brown)
cat.r(4,26,6,1,light);cat.r(32,26,6,1,light);cat.rr(6,30,11,6,3,ink);cat.rr(7,30,9,5,2,light)
cat.rr(31,28,30,9,4,ink);cat.rr(32,28,28,8,4,0xa34532);cat.rr(32,28,27,6,3,honey);cat.rr(32,28,10,6,3,light)
for(let j=0;j<3;j++)cat.r(42+j*6,29,3,5,0xbc552e)
cat.save('cat')
