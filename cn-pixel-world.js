/* 360 × 128 的横向像素布景。画面以一个不可变的生活截面为输入。 */
(function(G){
  const W=360,H=128,ink='#433c49',wood='#865744',oak='#b87952',cream='#fff0c9',red='#cf5241',teal='#397672',gold='#efb452',shade='#301d383a';
  const colors={ivory:'#f5ebd6',blue:'#5484ae',red:'#c64939',green:'#41867a',black:'#44465a',silver:'#a4b3bc'};
  const mod=(n,m)=>(n%m+m)%m;
  const pick=(seed,i,n)=>mod(Math.floor(Math.sin(seed%39407+i*37.13)*32621),n);
  function climate(f,m){
    const north=/黑龙江|吉林|辽宁|新疆|内蒙古|北京|河北|甘肃|青海|西藏|宁夏|陕西|山西|天津|山东/.test(f.region);
    const tropical=/海南|广东|广西|台湾|香港|澳门/.test(f.region);
    const winter=m<3||m===12,fall=m>=9&&m<12;
    const wet=pick(f.seed,f.year*13+m,10)<(north?2:3);
    return {north,winter,fall,tropical,snow:winter&&north&&wet,rain:wet&&!(winter&&north),river:/江|浙|福建|安徽|湖南|广东|广西|四川|上海/.test(f.region)};
  }
  const games=['搭积木','踢皮球','飞纸飞机','抽陀螺','看小人书'];
  const play=(f,t)=>f.age>=2&&f.age<6?games[mod(Math.floor(t/4.5)+f.seed+f.age,games.length)]:'';
  function paint(canvas,f,mode,t=0,m=6,tag='',phase=1){
    if(!canvas||!f)return;
    if(canvas.width!==W)canvas.width=W;if(canvas.height!==H)canvas.height=H;
    const g=canvas.getContext('2d');if(!g)return;
    g.imageSmoothingEnabled=false;
    const {north,winter,fall,tropical,snow,rain,river}=climate(f,m);
    const village=f.place==='village',town=f.place==='town',old=f.year<1995,early=f.year<1980;
    const night=tag==='loss'||(!tag&&mod(m+f.age,5)===0),sunset=!night&&mod(m+f.age,3)===0;
    const light=night?'#ffe1a0':cream;
    const rnd=(i,n)=>pick(f.seed,i,n),sin=Math.sin;
    const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);};
    function line(x,y,u,v,c,width=1){
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
      for(let j=0;j<=n;j++)r(x+(u-x)*j/n,y+(v-y)*j/n,width,width,c);
    }
    function oval(x,y,w,h,c){
      for(let i=-h;i<=h;i++){const a=Math.round(w*Math.sqrt(1-i*i/(h*h)));r(x-a,y+i,2*a+1,1,c);}
    }
    function text(s,x,y,c,size=10){g.fillStyle=c;g.font='bold '+size+'px sans-serif';g.textAlign='center';g.fillText(s,x,y);}
    function panel(x,y,w,h,c,edge=ink){r(x,y,w,h,edge);r(x+1,y+1,w-2,h-2,c);}
    function clip(x,y,w,h,fn){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();fn();g.restore();}
    function sky(){
      const a=night?['#242944','#44486b','#917284']:rain||snow?['#78909e','#abc0c4','#dddccf']:sunset?['#858bb8','#f3a586','#ffdf9e']:['#6ab3d0','#a6d6df','#fbe7b8'];
      const gradient=g.createLinearGradient(0,0,0,80);a.forEach((c,i)=>gradient.addColorStop(i/2,c));g.fillStyle=gradient;g.fillRect(0,0,W,H);
      if(night)for(let i=0;i<40;i++)r(rnd(i,360),rnd(i+80,52),1,1,'#fff4d4');
      if(!rain&&!snow){oval(272,24,14,14,'#ffd68b4d');oval(272,24,10,10,night?'#fcf4d3':'#fff3b6');}
      for(let i=0;i<6;i++){
        const x=mod(i*77+t*(1+i%3),463)-65,y=rnd(i+45,27)+10;
        for(let j=0;j<6;j++)r(x+j*7,y-rnd(i*6+j,7),12,5,night?'#9993af24':'#fff8db66');
        r(x-5,y+3,60,2,'#fff6d85a');
      }
      for(let j=0;j<2;j++)for(let i=0;i<W;i+=2){
        const h=Math.round((village?18:10)*(1+.55*sin(i/24+j)+.29*sin(i/11)+.17*sin(i/5.1+j)))+rnd(i,3);
        r(i,79-h+j*11,2,h+11,night?['#47516a','#35445c'][j]:['#93acaf','#698f8a'][j]);
      }
      if(!village||f.year>=2000)for(let i=0;i<26;i++){
        const x=i*15,w=11+rnd(i,12),h=6+rnd(i+743,village?12:town||old?24:56);
        r(x,83-h,w,h,night?'#35405a':sunset?'#948599':'#809fae');
        r(x,83-h,4,h,'#fff8d838');r(x+2,81-h,7,2,'#677e90');
        for(let y=87-h;y<80;y+=6)for(let k=6;k<w-2;k+=5)r(x+k,y,3,3,night&&rnd(y+k+i,3)?gold:'#c0d1d3aa');
      }
    }
    function tree(x,y,h){
      const c=snow?['#627c77','#93aaa0','#edf2ed']:fall&&!tropical?['#994f35','#c37b32','#eda845']:winter&&!tropical?['#52695f','#738865','#9caa78']:['#32675e','#548453','#94ad55'];
      r(x-2,y-h,5,h,'#604644');r(x-1,y-h,1,h,oak);
      line(x,y-13,x+11,y-h+1,wood,2);line(x,y-18,x-10,y-h+7,wood,2);
      for(let j=0;j<3;j++)for(let i=0;i<22;i++){
        const a=x+rnd(x+i,27)-13+(j===2?-2:0),b=y-h-5+rnd(i+x*2,17)-j*4;
        r(a,b,5+rnd(i,7),4+rnd(i+23,5),c[j]);
      }
      for(let i=0;i<18;i++)r(x+rnd(i+x,35)-15,y-h-10+rnd(i,19),3,2,i%3?c[1]:c[0]);
    }
    function weather(){
      if(night)r(0,0,W,H,'#28255040');else if(sunset)r(0,0,W,H,'#ff914520');
      if(rain||snow)for(let i=0;i<(snow?70:110);i++){
        const x=mod(rnd(i+19,W)-t*(snow?4:35)+sin(i+t)*2,W),y=mod(rnd(i,H)+t*(snow?10+i%11:143),H);
        if(snow)r(x,y,2,2,'#fffefaaf');else line(x,y,x-1,y+5,'#b4e0fa93');
      }
      else if(fall)for(let i=0;i<8;i++)r(mod(i*51+9*t,W),mod(i*19+t*11,122),3,1,gold);
    }
    function windowPane(x,y,w,h,curtain){
      r(x-3,y-3,w+6,3,wood);r(x-2,y+h,w+5,3,oak);
      for(const u of [x-2,x+Math.floor(w/2),x+w])r(u,y,2,h,wood);
      r(x,y+9,w,2,wood);r(x+4,y+1,2,h-1,'#fff7d43d');
      if(curtain)for(let i=0;i<2;i++){
        const xx=x-4+i*(w-4);
        r(xx,y-3,9,h+4,curtain);r(xx+2,y-3,2,h+3,'#ffffff40');r(xx+6,y-3,1,h+4,shade);r(xx-1,y+h,10,2,cream);
      }
    }
    function wheels(x,y,w,bike){
      for(const u of [x,x+w]){
        oval(u,y,5,5,ink);oval(u,y,4,4,bike?'#afada0':'#2e2f3a');oval(u,y,2,2,'#cfccbc');
        line(u,y,u+Math.cos(t*11)*3,y+sin(t*11)*3,bike?wood:ink);
      }
    }
    function vehicle(x,y,id,paint,driver=false,park=false){
      const c=colors[paint]||colors.ivory,bike=id==='bike'||id==='moto';
      const big=id==='family',lux=id==='import',w=big?61:lux?60:id==='used'?46:51;
      oval(x+(bike?13:w/2),y,bike?17:w/2+1,2,shade);
      if(bike){
        wheels(x+4,y-5,20,true);
        line(x+4,y-5,x+11,y-13,c,2);line(x+8,y-13,x+14,y-5,c,2);line(x+14,y-5,x+21,y-13,ink,2);line(x+21,y-15,x+24,y-5,ink,2);
        r(x+6,y-15,8,2,ink);r(x+19,y-16,5,2,ink);r(x+9,y-11,12,id==='moto'?6:2,c);
        if(driver){r(x+10,y-23,6,9,teal);r(x+9,y-29,7,6,'#ffcd9f');r(x+9,y-30,7,3,ink);line(x+14,y-21,x+20,y-16,ink,2);line(x+12,y-14,x+14,y-8+sin(t*9)*2,ink,2);}
        return;
      }
      const h=big?26:lux?20:23;
      for(let i=0;i<10;i++){
        const a=big?3:13-i,b=w-17+i;
        r(x+a,y-h+i,b-a,1,c);
        if(i>=2)r(x+a+3,y-h+i,b-a-5,1,night?'#3b4258':'#517087');
      }
      r(x+w/2-2,y-h+2,2,10,ink);
      if(driver){r(x+w-21,y-h+4,5,6,'#f0ba8d');r(x+w-21,y-h+3,5,2,ink);}
      if(rain&&!park)line(x+w-10,y-h+10,x+w-15+sin(t*7)*4,y-h+5,ink);
      r(x,y-h+10,w,h-14,c);r(x+1,y-h+10,w-2,2,'#ffffff78');r(x,y-6,w,3,ink);
      for(let i=0;i<2;i++)r(x+12+i*15,y-h+14,4,1,ink);
      r(x,y-12,4,4,red);r(x+w-6,y-11,6,3,light);r(x+w/2,y-7,6,3,id==='ev'?'#62cb80':'#5289c0');
      if(night&&!park)for(let j=0;j<24;j++)r(x+w+j,y-12-j/6,1,4+Math.floor(j/3),'#fff6ac40');
      wheels(x+10,y-5,w-20,false);
    }
    function person(x,y,p,pose='',i=0,scale=mode==='street'?1:2){
      const [age,sex,,role]=p,me=role==='me',work=mode==='work',dress=tag==='wedding'&&(me||role==='mate');
      const top=dress?(sex==='F'?red:'#813547'):tag==='loss'?'#585560':me&&!work&&age>=18?(sex==='F'?'#b84f43':'#366578'):!me?['#517786','#c56c45','#8b6b9c','#60925b'][i%4]:null;
      const who={age,sex,alive:true,job:me&&work&&f.job?{title:f.job}:null,edu:{stage:me?f.stage:age<6?'baby':age<12?'elem':age<18?'hs':'work'},stats:{happy:tag==='loss'?5:f.happy,health:f.health,know:f.know||0},retired:me&&f.retired,
        outfit:top?{top,bot:ink,skirt:dress&&sex==='F'}:null};
      const {rows,R}=G.CN_PIXEL.pixelChar(who,true),px=G.CN_PIXEL.PX;
      const walk=pose==='walk',step=Math.sin(7*t+i),bob=walk?Math.round(Math.abs(step)*2):Math.round(Math.max(0,sin(t*2+i)));
      oval(x,y,scale*5,2,shade);
      rows.forEach((row,j)=>row.forEach((v,k)=>{
        if(!v)return;
        const dx=walk&&age>1&&j>=R-3?Math.round(step*2)*(k<7?-1:1):0;
        const c=v==='G'?px.g:v==='G2'?'#e0b896':v==='Y'?'#f6e3a8':px[v]||v;
        r(x+(k-7)*scale+dx,y+(j-R)*scale-bob,scale,scale,c);
      }));
      if(pose==='read'||pose==='pay'){panel(x-7,y-16-bob,14,8,pose==='pay'?red:cream,wood);r(x,y-15-bob,1,7,oak);r(x-8,y-12-bob,3,4,px.s);r(x+5,y-12-bob,3,4,px.s);}
      if(pose==='bag'){panel(x+6,y-11,10,11,teal);r(x+8,y-13,6,2,ink);}
      if(pose==='run'){line(x-7,y-16,x-10,y-18+step*4,px.s,3);line(x+6,y-16,x+10,y-18-step*4,px.s,3);}
      if(pose==='umbrella'){r(x+7,y-R*scale-5,1,R*scale-4,ink);for(let j=0;j<8;j++)r(x-5-j*2,y-R*scale-9+j,10+j*4,1,red);}
      if(work&&age>=18&&pose!=='pay'){
        const task=G.CN_PIXEL.jobSetting(f.job);
        if(task==='kitchen'||task==='shop'||f.shop){r(x-6,y-19,12,9,cream);r(x-1,y-21,2,10,wood);}
        if(!me&&!task&&!f.shop&&f.year>=1995){r(x,y-21,2,7,cream);r(x,y-20,2,4,i%3?red:teal);}
      }
      if(me&&work&&/工地|工程施工|电工|建筑|维修|设备/.test(f.job))r(x-8,y-R*2-1,16,4,gold);
      if(me&&f.health<40)for(let j=0;j<2;j++)r(x+8+j*3,y-R*scale+4+mod(t*7,6),2,3,'#91d6ed');
    }
    const me=[f.age,f.sex,'','me'];
    function pot(x,y,n=1){
      r(x-4,y-6,9,6,red);r(x-5,y-7,11,2,oak);r(x-3,y-4,2,3,'#eda16a');
      for(let i=0;i<4;i++){
        const a=x+(i-2)*4,b=y-11-n*2-rnd(x+i,6);
        line(x,y-8,a,b,teal);r(a-2,b,5,4,i%2?'#74984a':'#45795b');if(n>1)r(a,b-2,3,3,i%2?red:gold);
      }
    }
    function box(x,y,w=18){panel(x,y-14,w,14,'#c4925b',wood);r(x+w/2-2,y-13,4,12,'#ead39e');r(x+2,y-10,4,2,wood);}
    function lamp(x,h){
      r(x,8,1,h,ink);r(x-4,h+6,9,4,teal);r(x-8,h+10,17,3,teal);r(x-6,h+13,13,2,light);
      if(night)for(let i=0;i<74;i++)r(x-6-i*.44,h+15+i,12+Math.floor(i*.88),1,'#fff1a333');
    }
    function books(x,y,count){
      for(let i=0;i<count;i++){const h=6+rnd(i+x,5);r(x+i*4,y-h,3,h,[red,teal,gold,'#f6dbaa'][i%4]);r(x+i*4,y-h+2,3,1,cream);}
    }
    function building(x,y,w,h,i){
      const tile=old||village||town;
      const wall=[ '#d9b88e','#e6d5ae','#c59173','#adb7ad'][rnd(i,4)];
      r(x,y,w,h,wall);r(x,y,5,h,shade);r(x,y,w,5,shade);r(x,y+h-4,w,4,wood);
      if(tile){
        for(let j=0;j<9;j++)r(x+5-j,y-10+j,w-10+j*2,2,snow?'#e4eeed':j%3?'#554d54':'#756266');
        r(x-5,y,w+10,2,ink);r(x+8,y-14,5,8,wood);
      }else{r(x-2,y-2,w+4,3,ink);r(x+7,y-5,24,3,wood);}
      for(let j=6;j<w-11;j+=17){
        panel(x+j,y+9,12,15,night&&j%3?gold:'#51717c',wood);
        r(x+j+5,y+10,2,13,wall);r(x+j,y+14,12,1,wall);r(x+j-2,y+24,16,2,wood);
      }
      if(village){
        panel(x+11,y+h-26,18,26,wood);r(x+20,y+h-25,1,24,ink);r(x+9,y+h-27,2,24,red);r(x+29,y+h-27,2,24,red);
        for(let j=36;j<w-7;j+=6)r(x+j,y+h-7,4,4,gold);
      }else{
        const signs=early?['供销社','粮店','邮局','新华书店','理发店']:old?['照相馆','小卖部','录像厅','面馆','修表']:f.year<2010?['音像店','报刊亭','网吧','面馆','手机城']:['面包房','便利店','奶茶店','小面馆','洗衣店'];
        const sign=f.shop&&i===2?f.shop:signs[mod(i,5)];
        panel(x+5,y+h-31,w-10,30,'#425562',wood);
        for(let j=8;j<w-16;j+=16){r(x+j,y+h-26,12,20,night?'#ffc479':'#829e9d');r(x+j,y+h-17,12,1,cream);}
        const c=[teal,red,'#755168','#3f6377'][i%4];
        panel(x+2,y+h-42,w-4,14,c);text(sign,x+w/2,y+h-31,cream);
        for(let j=4;j<w-6;j+=6)r(x+j,y+h-28,6,4,j%4?cream:c);
      }
    }
    function period(){
      if(tag==='cinema'){
        street();
        r(0,0,W,H,'#1322457a');
        r(126,28,3,66,wood);r(234,28,3,66,wood);panel(119,25,124,57,'#e7dec9');
        clip(122,27,118,52,()=>{
          r(122,65,118,16,'#777073');
          for(let j=0;j<4;j++){const x=mod(70*j-25*t,255)+90; r(x,53,25,14,'#a59881');r(x+2,50,19,4,'#635859');}
          for(let i=0;i<2;i++){const x=161+i*30+sin(t*4+i)*7;r(x,45,6,8,ink);r(x-2,55,10,11,ink);line(x,64,x+sin(t*7)*4,70,ink,2);}
        });
        for(let i=0;i<10;i++){const x=50+i*28;r(x-7,94+i%2*9,14,16,i%2?teal:wood);oval(x,91+i%2*9,6,6,ink);}
        person(64,114,me);
        return;
      }
      if(tag==='ice'){
        street();panel(153,79,52,24,cream);r(149,74,61,6,teal);text('冰 棍',179,96,red,12);wheels(161,107,35,true);return;
      }
      home();r(95,108,144,12,wood);r(95,107,144,3,oak);
      if(tag==='tube'){
        panel(125,65,47,42,ink,wood);panel(129,70,32,31,'#ccd1c7');r(135+sin(t*3)*4,77,14,20,'#636570');r(164,74,5,5,cream);
        for(let i=0;i<10;i++)r(130,71+i*3,30,1,'#38394742');
      }else if(tag==='ledger'){
        panel(113,94,45,13,cream,wood);for(let i=0;i<4;i++)r(118,96+i*3,32,1,wood);
        panel(180,93,39,15,wood);for(let i=0;i<7;i++)r(183+i*5,96+rnd(i,4),3,6,gold);
      }else{
        panel(114,84,42,23,wood);r(118,87,31,4,cream);
        for(let i=0;i<7;i++)r(118+i*3,94,1,9,ink);
        if(tag==='tape')wheels(125,104,20,true);else line(149,84,158,63,ink);
        for(let i=0;i<2;i++)r(112-i*5,92+sin(t*4)*4,2,6,gold);
      }
    }
    function trip(){
      sky();
      if(f.trip==='drive'||f.trip==='abroad'){
        const fly=f.trip==='abroad';
        for(let i=0;i<W;i++){
          const x=i+t*9;
          const h=Math.round(58+sin(x/39)*12+sin(x/13)*5);
          r(i,h,1,101-h,'#669088');
          const near=Math.round(77+sin((i+t*23)/27)*8);
          r(i,near,1,101-near,'#447569');
        }
        r(0,92,W,36,fly?'#747980':'#72727b');
        for(let i=0;i<11;i++)r(mod(i*36-t*85,396)-19,121,19,2,cream);
        if(!fly){
          for(let j=0;j<7;j++)tree(mod(66*j-t*39,462)-40,94,34+rnd(j,23));
          for(let j=0;j<14;j++)r(mod(28*j-t*70,392)-6,91,4,10,wood);
          r(0,90,W,3,'#d5d2bc');
          vehicle(141+sin(t*1.4)*12,116,f.car||'compact',f.paint,true);
          weather();return;
        }
        for(let i=0;i<5;i++){
          const x=mod(94*i-t*44,470)-85;
          panel(x,71,80,26,'#aaa9a3');for(let j=0;j<6;j++)r(x+5+12*j,76,8,10,night?gold:teal);
          if(i===2){r(x+41,47,10,24,cream);panel(x+33,39,26,11,teal);r(x+43,32,2,7,ink);r(x+43,30,2,2,red);}
        }
        const u=mod(t,5)/5,x=-79+u*454,y=98-Math.round(80*u*u);
        oval(x+35,105,37,2,shade);
        for(let i=0;i<16;i++)r(x+3+i*.35,y-24+i,6+i*.45,1,teal);
        for(let i=0;i<12;i++)r(x+Math.abs(i-6),y-12+i,78-Math.abs(i-6)*2,1,cream);
        r(x+5,y-4,67,2,teal);r(x+65,y-10,7,3,ink);
        for(let i=0;i<10;i++)r(x+17+i*4,y-9,2,3,ink);
        for(let i=0;i<13;i++)r(x+35-i*1.2,y-5+i,16-i*.7,1,'#afbfc7');
        r(x+38,y+2,12,6,teal);
        if(u<.42)for(const dx of [16,63]){r(x+dx,y,2,5,ink);oval(x+dx,y+6,3,3,ink);}
        return;
      }
      r(0,65,W,39,night?'#426883':'#539fa5');r(0,98,W,30,'#e8c383');
      for(let i=0;i<80;i++)r(mod(i*117+t*11,W),67+rnd(i+44,31),3+rnd(i,12),1,'#defffda1');
      for(let j=0;j<W;j+=3)r(j,95+Math.round(sin(t+j/31)*2),3,3,cream);
      const boat=mod(190+t*7,410)-28;
      r(boat,73,31,3,wood);r(boat+4,76,23,2,wood);r(boat+13,50,1,23,ink);
      for(let i=0;i<17;i++)r(boat+14,52+i,i+1,1,cream);
      for(let j=0;j<2;j++){const x=62+j*233; r(x,66,2,41,wood);
        for(let k=0;k<12;k++)r(x-9-k*2,59+k,18+k*4,1,j?teal:red);r(x-25,71,50,2,cream);}
      person(180,111,me,'walk');
      f.people.forEach((p,i)=>person(151-i*23+Math.floor(i/3)*120,109+i%3*6,p,'walk',i));
    }
    function street(){
      sky();
      if(river&&(village||town)){r(0,72,W,17,'#629698');for(let i=0;i<38;i++)r(mod(rnd(i,360)+t*6,W),72+rnd(i,17),7,1,'#bfdbbc');}
      for(let i=0;i<6;i++){
        if(village&&i===2||river&&i===3||town&&i===2&&!f.shop)continue;
        const h=village?37+rnd(i,11):old||town?52+rnd(i,14):71+rnd(i,9);
        building(i*72-26,90-h,69,h,i);
      }
      if(f.future==='rail'||tag==='train'){
        r(0,69,W,5,ink);for(let i=0;i<6;i++)r(24+i*67,74,6,16,'#a69d8d');
        for(let i=0;i<6;i++){
          const x=mod(t*58+82*i,492)-90;
          panel(x,49,81,20,old?'#456651':'#d9e6df');r(x+1,63,79,3,old?gold:teal);
          for(let j=0;j<6;j++)r(x+6+j*12,53,9,7,night?gold:'#486175');
        }
      }
      if(f.future==='plan'){
        r(194,7,3,79,gold);r(166,8,87,3,gold);r(230,11,1,16,ink);
        r(227,27,7,4,ink);line(173,7,195,1,wood);line(245,7,195,1,wood);
      }
      if(f.future==='hub'){
        panel(116,45,84,45,'#c2c9bd');panel(133,47,53,14,teal);text('集散市场',160,58,cream);
        r(132,62,55,28,ink);for(let i=0;i<4;i++)box(119+i*20,90);
      }
      if(f.future==='park'||f.future==='mill'){
        for(let i=0;i<3;i++){const x=180+i*13;r(x,10+i*4,7,42,'#856961');r(x,13+i*4,7,3,cream);}
      }
      if(village||town||old){
        for(let i=0;i<3;i++){const x=i*166+19;r(x,10,3,82,wood);r(x-6,14,15,2,ink);}
        for(let x=0;x<W;x++)r(x,13+Math.abs(sin((x-19)*Math.PI/166))*11,1,1,ink);
      }
      r(0,89,W,17,snow?'#e2e7eb':village?'#beaa7b':'#b2a69a');
      for(let i=0;i<W;i+=18){r(i,91,1,11,shade);r(i,98,18,1,shade);}
      r(0,104,W,24,village?'#ad916b':rain?'#536574':'#716e75');r(0,103,W,2,ink);
      for(let i=0;i<12;i++)r(i*34,118,17,2,village?'#bfa783':'#dfceb0');
      for(let i=0;i<4;i++)tree([9,village?106:79,258,352][i],94,39+rnd(i+109,22));

      if(!village){
        r(305,37,2,60,ink);r(294,36,13,2,ink);r(291,38,9,3,light);
        if(night)for(let i=0;i<60;i++)r(292-i*.3,41+i,7+Math.floor(i*.6),1,'#ffe9a337');
      }
      if(rain)for(let i=0;i<45;i++)r(rnd(i,360),105+rnd(i+43,22),3+rnd(i+88,14),1,'#bbd5df99');
      const driving=mod(t,9),drive=f.car&&!tag&&driving>4;
      const parked=245;
      const x=tag==='car'?178:tag==='love'?153:tag==='train'?183:f.car?141+Math.min(1,driving/4)*116:mod(t*12,225)+109;
      if(!drive){
        if(f.age<=1&&f.people[0])person(x-6,104,f.people[0]);
        person(x,104-(f.age<=1&&f.people.length?12:0),me,tag==='train'||tag==='out'?'bag':rain?'umbrella':tag==='car'?'':'walk');
        if(tag==='love')person(x+28,104,[Math.max(15,f.age),f.mateSex],'',1);
        else if(!tag)f.people.slice(f.age<=1?1:0,4).forEach((p,i)=>person(x-24*(i+1),103,p,'walk',i));
      }
      if(f.year>=1980||!village)vehicle(mod(t*(old?26:49)+f.seed,460)-72,114,old||village?'bike':f.year>=2017?'ev':'used',old?'black':'silver',true);
      if(f.car){
        const cx=drive?mod(parked+72+(driving-4)*92,460)-72:tag==='car'?204+Math.max(0,1-phase*3)*120:parked;
        vehicle(cx,123,f.car,f.paint,drive,!drive);
        if(tag==='car'){r(186,87,8,2,gold);r(192,86,3,5,gold);}
      }
      weather();
    }
    function bed(x,y,w,baby=false){
      r(x,y-20,5,22,wood);r(x+w-4,y-13,4,15,wood);r(x,y-5,w,4,wood);
      r(x+3,y-12,w-7,7,cream);r(x+5,y-15,13,4,light);
      r(x+18,y-14,w-21,10,baby?'#e8aa68':'#679d97');r(x+20,y-14,2,10,cream);
      if(baby)for(let j=0;j<w;j+=6)r(x+j,y-19,2,16,oak);
    }
    function desk(x,y,w,pc=false){
      r(x,y-15,w,3,wood);r(x+2,y-12,3,12,wood);r(x+w-5,y-12,3,12,wood);
      r(x+3,y-11,w-7,3,oak);
      if(pc&&f.year>1993){panel(x+5,y-31,20,13,night?'#85c4d6':'#597887');r(x+13,y-18,4,3,ink);r(x+8,y-29,11,1,cream);r(x+8,y-26,7,1,cream);}
      else books(x+3,y-15,4);
      r(x+w-8,y-26,2,11,ink);r(x+w-12,y-26,7,5,teal);
    }
    function floor(){
      r(0,87,W,41,oak);
      for(let j=0;j<8;j++)for(let i=-1;i<9;i++){
        const x=i*45+(j%2)*22,y=87+j*6;
        r(x,y,44,5,['#dfac74','#d6a06d','#d49b66','#e0ad78'][rnd(j+i*5,4)]);
        r(x+4,y+1,12,1,'#fff1c132');
      }
      r(0,87,W,5,shade);r(0,0,W,8,wood);r(0,8,W,3,shade);r(0,124,W,4,wood);
    }
    function kitchen(){
      for(let i=0;i<4;i++){
        const x=7+i*17;
        panel(x,65,18,22,teal,ink);r(x+3,69,7,1,cream);
        panel(x,22,18,19,oak,wood);r(x+13,32,2,4,gold);
      }
      r(6,64,71,3,cream);
      r(11,58,17,6,ink);r(12,55,15,3,'#b1c4c0');r(17,53,4,2,ink);
      for(let j=0;j<3;j++)r(14+j*5+sin(t*3+j)*2,49-mod(t*7+j*5,12),2,6,'#fff8e3bf');
      r(46,63,21,2,ink);r(55,53,2,10,ink);r(51,52,6,2,ink);
      if(f.year>=1996&&(!f.since||f.year>f.since+1||f.decor)||f.appliance){
        panel(78,35,22,53,f.appliance?'#bacbd1':'#f3e3c8',wood);r(79,50,20,2,wood);r(81,54,2,9,oak);
        r(90,40,5,6,red);r(85,44,4,3,teal);r(80,36,2,13,'#ffffff8a');
      }else{r(80,56,16,31,wood);books(81,56,3);}
    }
    function toys(game,x){
      const u=mod(t,4.5)/4.5;
      if(game==='搭积木'){
        for(let i=0;i<6;i++){
          const a=Math.max(0,Math.min(1,u*7-i));
          const dx=[0,8,16,4,12,8][i],dy=i===5?16:i>=3?8:0;
          panel(x+14+dx*a+(1-a)*(12+i*9),113-a*dy-sin(a*Math.PI)*18,8,8,[red,teal,gold,cream,teal,red][i],wood);
        }
      }else if(game==='踢皮球'){
        const a=mod(u*2,1),bx=x+12+Math.sin(Math.PI*a)*100,by=112-Math.abs(sin(a*3*Math.PI))*26;
        oval(bx,119,7,2,shade);oval(bx,by,7,7,ink);oval(bx,by,6,6,red);
        line(bx-5,by+sin(t*10)*4,bx+5,by-sin(t*10)*4,cream,2);
      }else if(game==='飞纸飞机'){
        const a=Math.min(1,u*1.25),bx=x+9+a*135,by=99-54*sin(Math.PI*a)+a*17;
        for(let i=0;i<18;i++)r(bx+i,by-4+i*.25,1,Math.ceil((18-i)/2),cream);
        line(bx+2,by+2,bx+18,by,teal);line(bx+2,by+2,bx+4,by+6,teal);
        oval(bx+6,119,9,1,shade);
      }else if(game==='抽陀螺'){
        const bx=x+40+sin(9*t)*14,by=116+sin(t*8)*3;
        oval(bx,by+2,8,2,shade);
        for(let i=0;i<9;i++)r(bx-7+i*.7,by-9+i,Math.max(1,14-i*1.5),1,i%3===0?gold:red);
        oval(bx,by-10,7,2,wood);r(bx-1,by-14,3,4,gold);
        if(mod(t,1)<.18)line(x+6,99,bx-7,by-8,ink);
      }
    }
    function refinish(w,stone){
      // 深色木地板或整块浅石材，沿墙洗灯，换掉原来的木梁。
      r(0,87,w,41,stone?'#a39e95':'#865442');
      const span=stone?43:31;
      for(let j=0;j<6;j++)for(let i=-1;i<13;i++){
        const x=i*span+(stone?0:j%2*16),y=87+j*8;
        r(x,y,span-1,7,(stone?['#ebe2cd','#f3ebdc','#e4dbce']:['#b37652','#ac6547','#c68760'])[rnd(i+j*13,3)]);
        r(x+6,y+1,span-13,1,'#ffefce5a');
      }
      r(0,0,w,10,ink);r(0,7,w,3,light);r(0,10,w,3,'#f4bf746e');
      for(let x=19;x<w;x+=36){r(x,4,9,2,gold);r(x+1,6,7,2,cream);}
      r(0,124,w,4,ink);
    }
    function sittingRoom(fabric){
      panel(97,96,137,23,f.decor?'#326466':'#814440',wood);
      panel(101,99,129,17,f.decor?'#457b77':'#a95c51','#efd5a3');
      for(let i=0;i<3;i++){
        const x=113+i*31;
        panel(x,65,32,25,fabric,ink);r(x+2,67,27,2,'#ffffff54');r(x+1,81,30,6,'#0000001f');
      }
      panel(108,76,10,15,fabric);panel(202,76,11,15,fabric);
      for(const x of [121,181]){r(x,71,14,10,cream);r(x+4,73,6,6,gold);}
      panel(170,95,41,9,'#eed4ae');r(174,104,3,5,ink);r(204,104,3,5,ink);
      r(184,93,11,4,wood);r(185,91,4,3,red);r(190,91,4,3,gold);
    }
    function suite(villa){
      const end=villa?267:360,stone=f.decor,trim=stone?'#35444d':'#7f513f';
      r(0,0,end,90,stone?'#e9d9be':'#bf9273');
      const left=villa?85:18,right=villa?256:342;
      clip(left,12,right-left,72,()=>{
        sky();
        for(let i=0;i<21;i++){
          const x=left+i*17,y=33+rnd(i*11,35);
          r(x,y,16,90,night?'#343853':sunset?'#ae7780':'#7896a8');
          for(let j=0;j<7;j++)for(let k=0;k<3;k++)if(rnd(i*92+j*3+k,3))r(x+2+k*5,y+4+j*6,2,3,night?gold:'#cfdfdb');
        }
        weather();
      });
      for(let x=left;x<right;x+=42){r(x,12,3,74,trim);r(x+5,13,2,69,'#ffffff60');}
      r(left,55,right-left,2,trim);r(left,82,right-left,4,trim);
      for(const x of [left-5,right-6]){
        r(x,12,12,74,stone?teal:'#853f4b');r(x+2,12,3,72,'#ffffff4f');r(x-1,50,14,3,gold);
      }
      clip(0,0,end,H,()=>refinish(end,stone));
      if(villa){
        // 复式挑空，楼梯通向二楼廊桥。
        r(0,13,76,75,trim);r(0,14,50,14,cream);r(0,25,50,4,ink);
        for(let i=0;i<10;i++){
          const x=3+i*8,y=29+i*6;
          r(x,y,10,62-i*6,stone?'#d6bc95':oak);r(x-1,y,12,3,ink);r(x+3,y-16,2,16,cream);
        }
        line(4,12,85,73,gold,3);pot(37,100,3);
        r(267,78,93,50,'#6c944e');r(267,66,93,3,wood);
        for(let i=0;i<12;i++)r(268+8*i,63,4,18,oak);
        for(let j=0;j<25;j++){const x=271+rnd(j,87),y=75+rnd(3*j,16);oval(x,y,5,4,'#4f7946');r(x,y-2,3,3,j%2?red:gold);}
        if(f.car){
          panel(269,93,91,35,'#90897f','#d2c6aa');
          for(let i=0;i<4;i++)r(271,98+i*8,89,1,'#aba699');
          for(const x of [274,290]){r(x,88,3,24,ink);panel(x-2,81,7,10,light);}
        }else{
          panel(272,93,88,31,'#61b3be',cream);
          for(let i=0;i<15;i++)r(274+mod(i*27+t*6,76),95+rnd(i,25),7,1,'#cbf4eb');
        }
      }else{
        panel(261,66,73,26,trim);panel(264,68,67,19,'#2e6474',cream);
        for(let i=0;i<5;i++){const x=272+i*12+sin(t+i)*6,y=74+i%3*4;r(x,y,6,3,gold);r(x-2,y-1,2,5,red);}
        pot(246,99,4);
      }
      const center=villa?163:176;
      for(let j=-3;j<=3;j++){
        const x=center+j*9,y=31-Math.abs(j)*4;
        r(x,9,1,y-8,trim);oval(x,y,4,4,light);r(x-2,y-4,5,2,gold);
      }
      sittingRoom(stone?'#315c62':'#bc8053');
      if(stone){
        panel(villa?210:36,46,44,24,'#283543',ink);
        r(villa?212:38,48,40,2,'#7a909d');
        r(villa?209:35,72,46,12,trim);pot(villa?232:77,108,3);
      }
    }
    function home(){
      const dorm=f.kind==='dorm',tight=['frugal','shared'].includes(f.kind),yard=village&&['family','rent','owned'].includes(f.kind)||f.size==='villa'||f.size==='yard';
      const lived=f.year-(f.since??(f.year-8)),bare=f.since!=null&&lived<1&&!f.decor;
      const modern=f.decor||f.size==='villa'||f.size==='flat',child=f.people.find(p=>p[3]==='kid');
      sky();if(yard){tree(324,94,57);r(292,78,68,46,snow?'#e4ecef':'#869956');}
      const w=yard?298:360;
      const wall=f.decor?'#e2ecdf':f.size==='family'?'#c8d8d1':modern?'#e9d7b7':dorm?'#d7dfc9':old?'#d8b387':'#edd5ac';
      r(0,8,w,79,wall);r(0,58,w,29,modern?'#91b0a4':dorm?'#89a99b':'#c59973');r(0,56,w,2,wood);
      for(let j=1;j<w;j+=10)r(j,11,1,44,'#fff5dd44');
      const windows=dorm?[[124,104]]:tight?[[40,64],[191,67]]:yard?[[127,67],[241,34]]:[[126,65],[254,75]];
      for(const [x,b] of windows){
        clip(x,22,b,47,()=>{sky();if(village||f.area==='old')tree(x+b-12,81,30);weather();});
        windowPane(x,22,b,46,dorm||bare||lived<2&&!modern?null:modern?teal:'#bf6449');
      }
      clip(0,0,w,H,floor);
      if(f.decor&&!['flat','villa'].includes(f.size))clip(0,0,w,H,()=>refinish(w,false));
      if(dorm){
        for(let i=0;i<2;i++){const x=i?257:11;bed(x,52,77);bed(x,91,77);r(x,24,3,68,ink);r(x+74,31,3,62,ink);
          for(let j=0;j<6;j++)r(x+63,52+j*7,12,2,ink);r(x+62,48,2,44,ink);
          box(x+6,116,22);desk(x+85*(i?-1:1),102,44,true);}
        r(95,21,160,1,ink);for(let j=0;j<3;j++){r(111+j*19,22,13,13,[teal,cream,red][j]);r(108+j*19,23,19,4,[teal,cream,red][j]);}
        lamp(176,14);
      }else if(f.size==='flat'||f.size==='villa'){
        suite(f.size==='villa');
        if(bare||tag==='move'){box(88,113,20);box(75,100,17);}
      }else{
        if(!tight&&early&&!modern){
          r(8,62,89,25,'#94604b');r(6,62,94,3,'#605059');r(18,70,28,17,ink);
          for(let j=0;j<6;j++)r(21+j*4,76+rnd(j,6)+sin(j+t*6),4,5,j%2?gold:red);
          panel(13,50,39,12,'#635256');r(11,50,43,2,ink);r(27,47,8,3,ink);
          r(68,24,3,38,wood);r(56,40,30,3,wood);r(56,24,30,3,wood);
          for(let k=0;k<3;k++){r(57+k*10,34,8,6,cream);r(58+k*10,36,6,1,teal);}
          r(13,24,35,2,wood);for(let i=0;i<5;i++)r(15+i*6,27,3,9+i%2*4,red);
        }else if(!tight)kitchen();else {bed(13,90,89);desk(103,95,53,true);r(172,8,4,91,wood);box(24,107);}
        if(!tight){
          r(104,9,4,85,wood);r(231,9,4,85,wood);
          lamp(49,13);
          if(!bare){
            const sofa=modern?teal:old?wood:'#a45d45';
            r(128,65,64,24,sofa);r(124,73,72,17,sofa);r(131,77,58,4,'#ffffff43');r(126,89,67,3,wood);
            r(136,70,10,8,gold);r(174,70,10,8,cream);
            panel(115,97,104,20,modern?'#628e87':'#b56c52',wood);panel(121,100,92,14,modern?'#61948b':'#bd795d','#eec794');
            for(let j=0;j<8;j++)r(129+j*11,106,4,3,'#f9d493');
          }
          if(f.year>=1985&&!bare){r(198,76,30,13,wood);panel(199,57,27,19,'#383944');r(202,60,20,12,'#6697a4');r(205+sin(t*3)*3,65,7,7,cream);r(203,70,17,1,gold);}
          else {desk(197,89,30);if(early)panel(200,59,19,13,wood);}
          if(f.married){panel(201,24,21,19,red,wood);for(let i=0;i<2;i++){r(204+i*8,30,6,6,'#ffd0a0');r(204+i*8,29,6,2,ink);r(203+i*8,36,8,5,i?cream:ink);}}
        }
        lamp(162,12);
        if(!yard){r(335,12,3,85,wood);for(let j=0;j<4;j++)r(340+6*j,71,2,20,ink);r(338,70,22,2,ink);pot(348,93,2);}
        if(!bare&&f.size!=='family'){bed(tight?245:244,90,yard?47:76,child&&child[0]<5);
          if(child&&child[0]>=5||f.kids.length&&!child||tight||modern)desk(yard?245:287,112,40,f.year>=2005&&(!child||child[0]>=12));}
        if(bare||tag==='move'){box(132,95,26);box(154,104,19);box(136,81);box(277,95,21);}
        if(!tight&&!bare){desk(14,111,52);pot(70,106);}
        if(f.stool){r(108,103,13,4,red);r(109,107,2,7,wood);r(118,107,2,7,wood);}
        if(f.keys&&f.kind==='owned'){r(112,36,9,2,wood);r(115,38,2,7,gold);r(115,44,4,2,gold);}
        if(f.decor&&!tight){
          sittingRoom('#335d63');
          panel(7,58,85,32,'#335d63',ink);r(6,57,87,4,cream);
          for(let x=10;x<90;x+=20){panel(x,63,19,24,'#4d7775');r(x+7,66,6,2,gold);}
          pot(21,57,2);r(62,52,20,5,ink);
        }
        if(f.size==='family'){
          panel(236,12,97,75,f.decor?'#436769':'#845942',wood);
          for(let j=0;j<4;j++){
            books(242,29+j*14,8);books(302,29+j*14,6);
            r(239,29+j*14,91,2,oak);
          }
          panel(274,21,26,31,cream,ink);oval(286,33,7,7,red);r(280,44,15,2,wood);
          desk(250,100,55,f.year>=2000);pot(318,95,2);
          if(bare)box(272,106,23);
        }
        if(f.area==='old'){r(85,13,13,6,wood);r(86,14,11,4,cream);r(96,13,1,13,ink);}
        if(f.retired||modern){pot(222,104,3);pot(237,115,2);pot(117,90,2);}
        if(yard){r(296,0,3,96,wood);r(299,65,61,3,wood);for(let i=0;i<9;i++)r(300+i*7,61,4,23,oak);pot(330,98,2);}
      }
      if(night)r(0,0,W,H,'#3f254834');
      const list=f.people.slice();
      if(f.visit&&tag==='visit')list.push([f.guestAge||f.age,f.guestSex||'F',f.visit,'friend']);
      const pos=[145,202,79,251,33,114,275,61,214,92,18,305];
      const x=tag==='wedding'?163:tag==='move'?119+phase*53:tag==='retire'?184:dorm?164:171+Math.round(9*sin(t*.8));
      list.forEach((p,i)=>{
        if(p[0]<2)return;
        const xx=tag==='wedding'&&p[3]==='mate'?194:pos[i]+Math.round(5*sin(i+t));
        person(xx,98+(i%3)*9,p,p[3]==='kid'&&p[0]>=6?'read':'',i);
      });
      const game=tag?'':play(f,t);
      const exercise=!game&&/锻炼|健康|运动/.test(f.focus)&&f.age>4;
      const reading=f.age>=6&&f.age<=22||/读书|学习/.test(f.focus);
      const parent=f.age<=1?list.findIndex(q=>q[3]==='parent'):-1;
      const held=parent>=0?pos[parent]+Math.round(5*sin(parent+t))+6:x;
      person(held,parent>=0?95+(parent%3)*9:113,me,game==='看小人书'?'read':game==='踢皮球'||game==='飞纸飞机'?'run':exercise?'run':tag==='move'?'walk':!game&&!tag&&reading?'read':'');
      if(tag==='move')box(x-9,106);
      if(tag==='retire'){r(190,97,9,7,teal);line(199,99,207,96,teal,2);for(let i=0;i<3;i++)r(208+i*3,98+mod(i*4+t*12,9),1,2,'#83cae7');}
      if(tag==='wedding'){panel(195,17,33,31,red);text('囍',211,40,cream,22);}
      if(game)toys(game,x);
      list.filter(p=>p[0]<2).forEach((p,i)=>person(x+7+i*15,104,p));
      if(tag==='depart'){
        const u=254+Math.min(1,phase*1.4)*122;
        if(f.departing)person(u,111,f.departing,'walk',2);
        box(u+10,113);r(244,93,15,2,wood);
      }

      if(yard&&f.car)vehicle(298,120,f.car,f.paint,false,true);
      if(tag==='loss'){r(0,0,W,H,'#2f284851');panel(103,74,19,24,'#d6cdbc');r(108,80,9,9,'#767277');r(106,89,13,6,'#67606b');r(124,93,3,9,cream);r(125,90+sin(t*6),2,4,gold);}
    }
    function work(){
      const set=f.shop?'shop':G.CN_PIXEL.jobSetting(f.job),study=!f.job&&!f.shop&&G.CNBook.student(f.stage);
      if(!f.shop&&/护士|医生|医师|药师|护理/.test(f.job)){
        sky();r(0,0,W,87,'#bedbd5');floor();windowPane(152,19,51,45,null);
        for(const x of [12,238]){panel(x,14,103,71,cream,teal);for(let j=0;j<4;j++){books(x+5,29+j*16,22);r(x+1,29+j*16,100,2,teal);}}
        r(128,22,8,23,red);r(120,30,24,8,red);
        person(178,108,me);r(169,86,16,13,'#f6f9f4');r(176,86,2,13,teal);
        person(128,109,[67,'F'],'bag',2);desk(192,109,49,true);return;
      }
      if(set==='farm'||set==='truck'){
        street();if(set==='farm')for(let i=0;i<46;i++){const x=i*8;r(x,111,2,15,teal);line(x,111,x+4,106,gold,3);}
        else {r(199,65,69,44,cream);vehicle(237,118,'family','blue',true);}
        return;
      }
      sky();r(0,6,W,82,'#c6c3aa');
      for(let i=0;i<3;i++){const x=i*121+15;clip(x,17,91,46,()=>{sky();weather();});windowPane(x,17,91,46,null);}
      floor();lamp(68,10);lamp(280,10);
      if(study||/教师|老师|教员/.test(f.job)){
        panel(102,15,153,53,'#2d6257',wood);text(study?f.school||'开学了':'课堂练习',178,40,cream,11);
        r(125,48,45,1,cream);r(125,53,26,1,cream);r(215,64,12,2,cream);
        for(let i=0;i<6;i++){if(i!==3)person(32+i*57,97,[study?f.age:12,i%2?'F':'M'],'read',i);desk(9+i*57,110,43);}
      }else if(set==='shop'||set==='kitchen'){
        for(const x of [14,244]){panel(x,26,99,61,oak);for(let i=0;i<3;i++){books(x+3,44+i*17,23);r(x,44+i*17,99,2,wood);}}
        panel(121,16,117,25,red);text(f.shop||'今日营业',180,33,cream,13);
        if(set==='kitchen')kitchen();else {desk(265,109,51,true);person(89,108,[34,'F'],'bag',1);}
      }else if(set==='factory'){
        for(const x of [12,225]){panel(x,37,118,55,teal);panel(x+5,43,60,31,ink);r(x+70,45,15,8,gold);for(let i=0;i<4;i++)r(x+70+i*9,62,5,5,i%2?red:cream);}
        for(let j=0;j<10;j++)box(mod(j*39+t*18,W),106);
      }else{
        r(95,12,171,5,wood);r(99,17,162,3,shade);
        panel(119,23,22,27,cream,wood);r(120,24,20,6,red);text(String(f.year),130,41,ink,8);
        panel(218,25,24,23,cream,wood);r(230,28,1,8,ink);r(230,36,7,1,ink);
        for(const x of [22,94,225,289]){person(x+20,96,[34,x%3?'M':'F'],'',x);desk(x,105,54,true);}
        pot(12,110);pot(344,112,2);
        panel(145,94,65,8,wood);r(147,102,4,17,wood);r(203,102,4,17,wood);
        books(147,94,3);r(191,87,7,7,cream);r(197,89,3,4,wood);
      }
      person(177,110,me,['work','raise'].includes(tag)?'pay':study?'read':'');
      if(set==='shop'||set==='kitchen'){panel(106,94,143,24,oak,wood);r(105,93,145,3,cream);pot(233,93);}
    }
    if(f.kind==='inside'||f.kind==='away'){
      sky();r(0,78,W,50,'#878086');person(180,105,me);if(f.kind==='inside')for(let i=0;i<14;i++)r(i*29,0,3,128,ink);
    }else if(['cinema','tube','radio','tape','ledger','ice'].includes(tag))period();else if(tag==='trip')trip();else if(mode==='home')home();else if(mode==='work')work();else street();
    if(tag==='wedding'||tag==='open')for(let i=0;i<58;i++)r(mod(i*57+sin(i+t)*6,W),mod(i*37+t*22,H),3,2,i%2?red:gold);
    if(tag==='love'||tag==='baby'){const x=170,y=59+sin(t*3)*3;r(x-5,y,4,4,red);r(x+1,y,4,4,red);for(let j=0;j<5;j++)r(x-5+j,y+3+j,10-j*2,1,red);}
    if(tag&&phase<.12)r(0,0,W,H,'rgba(255,245,209,'+(.56-phase*4)+')');
  }
  G.CNWorldArt={paint,climate,colors,play};
})(typeof window==='undefined'?globalThis:window);
