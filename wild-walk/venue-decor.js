// Illustrative displays. Categories follow zoo.sandiegozoo.org/dining and /shopping.
// Keep the front of every counter at the collision line, 1.15 m from the back.
function venueDecor(g,name,shop,w,d,windowService=false){
 if(name==='Albert’s Restaurant')return venueDiningRoom(g,w,d)
 const front=1.15-d,back=-d-(windowService?.92:0),span=w-.32
 const ink='#292429',oak='#874c31',maple='#e0ab6a',cream='#fff3cc'
 const [accent,caption]={
   'Zootique':['#803e51','Gifts   •   Hats   •   Jewelry'],
   'Kids Store':['#167b85','Toys   •   Books   •   Hats'],
   'Panda Shop':['#387347','Panda gifts'],
   'Sydney’s Shoppe':['#216769','Koala gifts'],
   'Ituri Forest Outpost':['#9e4933','African-themed gifts'],
   'Jungle Snacks':['#54296f','Popcorn   •   Chips   •   Ice cream'],
   'Sandwich Company':['#93452e','Sandwiches   •   Soups   •   Salads'],
   'Lagoon Terrace':['#176f76','Pizza   •   Hot dogs   •   Wraps'],
   'Sydney’s Grill':['#8a3828','Barbecue   •   Chicken   •   Salads'],
   'Safari Kitchen':['#855029','Burgers   •   Chicken   •   Tots'],
   'Hua Mei Café':['#903332','Orange chicken   •   Wraps   •   Salads'],
   'Sabertooth Mexican Grill':['#ad492a','Tacos   •   Burritos   •   Nachos'],
   'Treetops Bistro':['#345c38','Sandwiches   •   Salads   •   Soups'],
   'Treetops Canteen':['#296258','Snacks   •   Sweets   •   Drinks'],
   'The Bridge':['#415b72','Pretzels   •   Popcorn   •   Drinks'],
   'Tundra Treats':['#246185','Popcorn   •   Pretzels   •   Drinks'],
   'Rocks Box':['#8c482c','Hot dogs   •   Nachos   •   Drinks']
 }[name]||['#28534c',shop?'Souvenirs':'San Diego Zoo']
 const board=Math.min(3.1,w-.78)
 Q(g,accent,0,1.5,back+.1,span,2.95,.12)
 const sandwich=name==='Sandwich Company'
 if(sandwich){
   const boards=[['Signature Sandwiches','Turkey  •  Grilled cheese'],['Lighter Fare','Cobb salad  •  Tuna salad'],['Kid’s Meal','Turkey sandwich  •  Mac & cheese']]
   for(const [i,[heading,items]] of boards.entries()){
     const u=(i-1)*2.19
     Q(g,ink,u,2.1,back+.17,2.16,1.12,.06)
     placard(g,u,2.1,back+.206,2.08,1.04,'#11284d',[
       [heading,.31,.183,'#fff39a'],[items,.65,.128,'#edfaff']])
     B(g,'#fffde1',u,3.01,back+.82,.13,.05,.13,rod)
   }
 }else{
 Q(g,maple,0,2.1,back+.17,board+.1,.94,.06)
 placard(g,0,2.1,back+.206,board,.84,'#1a3231',[
   [name,.33,.38,cream,'bold italic'],[caption,.77,.18,'#ffda92']])
 }
 Q(g,oak,0,.5,front-.37,span,.98,.62)
 Q(g,accent,0,.52,front-.05,span-.09,.76,.04)
 Q(g,maple,0,.995,front-.35,span+.05,.09,.7)
 const panels=Math.ceil(span/.86)
 for(let i=0;i<=panels;i++)Q(g,oak,(i/panels-.5)*(span-.1),.52,front-.027,.056,.81,.035)

 // Two spun shades flank the board. All furnishings except the lettering
 // use the same baked vertex colours and geometry as the outdoor stalls.
 if(!windowService)for(const s of [-1,1]){
   const x=s*Math.min(2.1,w*.34),z=front+.24
   L(g,ink,[x,3.05,z],[x,2.71,z],.015)
   B(g,maple,x,2.61,z,.24,.26,.24,cone)
   B(g,'#fff2a1',x,2.48,z,.15,.055,.15)
 }
 const till=span*.31
 Q(g,ink,till,1.07,front-.34,.33,.06,.25)
 Q(g,ink,till,1.19,front-.34,.085,.21,.08)
 Q(g,ink,till,1.31,front-.31,.37,.24,.06).rotation.x=-.17
 Q(g,'#81b7b1',till,1.31,front-.275,.31,.18,.02).rotation.x=-.17

 const apparel=w>=7.8&&(name==='Zootique'||name==='Sydney’s Shoppe')
 const colors=['#87b157','#e4a139','#66b5b2','#b64b37',cream]
 // Broad rooms have space on either side of the sign for matching hutches.
 if(!sandwich&&w>=5.9)for(const s of [-1,1]){
   if(apparel&&s===-1)continue
   const x=s*(w/4+.76),width=(w-board)/2-.5
   Q(g,oak,x,1.91,back+.21,width,1.49,.16)
   Q(g,ink,x,1.91,back+.29,width-.1,1.39,.04)
   for(let i=0;i<3;i++){
     const y=1.25+i*.45
     Q(g,maple,x,y,back+.38,width,.048,.28)
     for(let j=-1;j<=1;j++){
       const u=x+j*width*.29,color=colors[i+j+1]
       if(shop){
         Q(g,color,u,y+.08,back+.41,width*.25,.11,.2)
         Q(g,colors[3-j-i],u,y+.19,back+.41,width*.24,.11,.2)
       }else{
         B(g,color,u,y+.15,back+.41,.089,.25,.089,rod)
         B(g,cream,u,y+.26,back+.41,.093,.04,.093,rod)
       }
     }
   }
 }
 if(shop){
   // Shallow side shelves with folded goods, books and wide-brimmed hats.
   // Keep the touch targets in the same local frame as these baked displays.
   const hats=g.userData.sunHats=[],length=-front-.42
   for(const s of [-1,1]){
     const x=s*(w/2-.21),z=front/2
     for(const h of [.68,1.18,1.68])Q(g,oak,x,h,z,.28,.05,length)
     for(let j=-1;j<=1;j++){
       const u=z+j*length/3
       for(let k=0;k<3;k++){
         Q(g,colors[k+1+j],x,.745+k*.08,u,.23,.08,.31)
         const h=.23+.05*k
         Q(g,colors[3-k+j],x,1.205+h/2,u+.08*(k-1),.19,h,.075)
       }
       hats.push({x,z:u,band:accent})
       B(g,maple,x,1.72,u,.14,.03,.18,rod)
       B(g,'#ecd39c',x,1.79,u,.107,.13,.12,rod)
       B(g,accent,x,1.75,u,.11,.042,.123,rod)
     }
   }
   // Display the tees and canvas tote visible through the Zootique door.
   if(apparel){
     const rail=group(g,-w/4-.76,0,back+.75)
     L(rail,ink,[-1.04,2.05,0],[1.04,2.05,0],.018)
     for(const s of [-1,1]){
       L(rail,ink,[s*1.01,1.04,0],[s*1.01,2.05,0],.018)
       venueShirt(rail,s*.62,1.64,0,s===1?'#54b0b0':'#de8299')
     }
     for(const s of [-1,1])L(rail,maple,[0,2.06,0],[s*.125,1.8,0],.018)
     Q(rail,'#e2c698',0,1.63,0,.36,.38,.11)
     for(const s of [-1,1])B(rail,accent,s*.036,1.63,.06,.04,.081,.01).rotation.z=-s*.54
   }
   // Jewellery busts, glazed pots or a pair of animal souvenirs.
   const koala=name.startsWith('Sydney'),fur=koala?'#b3ada4':cream
   for(const x of [-.54,-.09]){
     const z=front-.31
     if(name==='Zootique'){
       B(g,ink,x,1.065,z,.14,.05,.096,rod)
       B(g,ink,x,1.23,z,.146,.181,.074)
       B(g,ink,x,1.378,z,.071,.11,.06,rod)
       for(const s of [-1,1])L(g,maple,[x+s*.076,1.374,z+.038],[x,1.19,z+.085],.008)
       B(g,x<-.3?'#4dcbb6':'#e8b23a',x,1.18,z+.088,.031,.043,.012)
       continue
     }
     if(name==='Ituri Forest Outpost'){
       const clay=x<-.3?accent:maple
       B(g,clay,x,1.18,z,.14,.16,.14)
       B(g,cream,x,1.18,z,.141,.034,.141,rod)
       B(g,clay,x,1.33,z,.064,.12,.064,rod)
       B(g,ink,x,1.383,z,.078,.031,.078,rod)
       continue
     }
     B(g,fur,x,1.18,z,.18,.15,.145)
     for(const s of [-1,1]){
       B(g,koala?fur:ink,x+s*.137,1.29,z,koala?.095:.069)
       B(g,ink,x+s*.068,1.19,z+.126,koala?.016:.039,koala?.016:.051,.021)
       if(!koala)B(g,cream,x+s*.065,1.204,z+.145,.009)
     }
     B(g,ink,x,1.153,z+.14,.033,koala?.056:.02,.025)
   }
 }else{
   // Service trays, plus a row of chilled bottles below the board.
   Q(g,oak,0,1.2,back+.28,board,.06,.26)
   for(let i=-4;i<=4;i++){
     const x=i*board/10
     B(g,colors[Math.abs(i)],x,1.34,back+.3,.061,.22,.061,rod)
     B(g,cream,x,1.34,back+.3,.063,.082,.063,rod)
     B(g,ink,x,1.48,back+.3,.035,.06,.035,rod)
   }
   const z=front-.32
   Q(g,ink,-.35,1.059,z,1.04,.038,.5)
   if(name==='Lagoon Terrace'){
     B(g,maple,-.35,1.105,z,.229,.05,.229,rod)
     B(g,'#ffdd77',-.35,1.132,z,.208,.022,.208,rod)
     for(let j=0;j<6;j++)B(g,'#b53724',-.35+.13*C(j*tau/6),1.15,z+.13*S(j*tau/6),.044,.016,.044,rod)
   }else for(const x of [-.67,-.35,-.03]){
     if(/Sandwich|Kitchen|Sydney|Treetops Bistro/.test(name)){
       B(g,maple,x,1.112,z,.125,.04,.103)
       B(g,'#803d23',x,1.16,z,.127,.036,.11)
       B(g,'#82a244',x,1.192,z,.139,.022,.116)
       B(g,'#e79f47',x,1.231,z,.127,.059,.105)
     }else{
       B(g,accent,x,1.177,z,.075,.198,.075,rod)
       B(g,cream,x,1.28,z,.082,.018,.082,rod)
       L(g,'#ec7743',[x,1.28,z],[x+.032,1.39,z],.009)
     }
   }
   if(windowService)return
   // Painted wall panels with a stylised branch on either side of the aisle.
   for(const s of [-1,1]){
     const panel=group(g,s*(w/2-.08),1.55,front/2,-s*pi/2)
     Q(panel,maple,0,0,0,1.07,1.45,.03)
     Q(panel,accent,0,0,.019,.99,1.37,.015)
     L(panel,cream,[0,-.57,.04],[0,.41,.04],.013)
     for(let i=0;i<6;i++){
       const sign=i%2?1:-1
       B(panel,i<3?'#b5cd7b':'#f2dc8d',sign*.154,-.28+i*.14,.048,.204,.073,.019).rotation.z=sign*.62
     }
   }
 }
}

// The service faces on the shaded courts have different roof lines
// and signs. See the visitor photographs in docs/zoo/path-courts.md.
function venueCourtFront(g,i,span,top,gap,offset=0){
 if(i===43){
   // The right half of the Rocks Box frontage is a silver roll-down
   // shutter. Its left edge stops against the open service window.
   const end=span/2-offset,w=end-gap-.27,u=(end+gap)/2
   Q(g,'#a9abad',u,1.79,.078,w,1.61,.082)
   if(!cpu)for(let k=0;k<16;k++)Q(g,'#747372',u,1.06+k*.098,.129,w,.012,.018)
   Q(g,'#d5d5cd',u,2.16,.145,w*.82,.49,.042)
   placard(g,u,2.16,.172,w*.78,.44,'#c4c8c3',[['ROCKS BOX',.5,.69,'#31434d']])
   Q(g,'#773627',-offset,2.74,.139,span-.08,.18,.29)
   Q(g,'#8d4234',-offset,top-.16,.085,span+.08,.32,.23)
   Q(g,'#999fa1',0,.81,.114,2*gap+.2,.36,.16)
   return
 }
 const green='#306e56',red='#bc3823',cream='#fff1ca'
 Q(g,green,0,(top+4.14)/2,.068,span,top-4.14,.17)
 Q(g,'#cc775d',0,3.81,.76,span-.5,.146,1.99).rotation.x=.41
 Q(g,red,0,3,.99,span-.62,.78,.2)
 Q(g,'#854331',0,4.84,.186,4.3,.86,.136)
 placard(g,0,4.84,.261,4.13,.74,cream,[['HUA MEI CAFÉ',.5,.64,'#7e2821','bold italic']])
 for(const x of [-gap,gap])Q(g,green,x,1.76,.162,.172,1.66,.269)
 if(!cpu){
   for(let j=0;j<8;j++)Q(g,'#21513e',0,4.31+j*.26,.161,span,.022,.01)
   for(let j=0;j<4;j++)Q(g,'#a62d23',0,2.69+j*.191,1.096,span-.62,.016,.01)
 }
}
// Storefront colours, roof treatments and displays reference the photos
// at zoo.sandiegozoo.org/shopping. Keep all trim clear of the door opening.
function venueShopFront(g,name,w){
 const dark='#352c2e',ivory='#fff2cb'
 if(name==='Kids Store'){
   const pink='#e03a96',aqua='#5bd3cc'
   Q(g,aqua,0,2.95,.32,w,.82,.04)
   Q(g,pink,0,2.95,.35,1.83,.82,.04)
   placard(g,0,2.95,.378,1.77,.81,pink,[
     ['San Diego Zoo',.16,.19,ivory],['KIDS',.46,.4,'white'],['STORE',.81,.29,'#ffe04b']])
   for(const s of [-1,1]){
     const x=s*1.56,monkey=s<0
     Q(g,ivory,s*1.21,1.27,.19,.15,2.54,.05)
     B(g,monkey?dark:'#e95b36',x,2.95,.374,.44,.44,.04)
     for(const side of [-1,1]){
       B(g,'#f6b25c',x+side*.137,3.03,.419,.145,.137,.025)
       B(g,dark,x+side*.137,3.03,.444,.03,.03,.015)
       if(monkey)B(g,'#d5988a',x+side*.43,2.91,.37,.068,.116,.022)
     }
     B(g,monkey?'#f6b25c':ivory,x,2.855,.43,.216,.151,.026)
     B(g,dark,x,2.915,.457,.058,.031,.012)
   }
 }else if(name==='Panda Shop'){
   Q(g,dark,0,2.95,.319,w+.1,.73,.038)
   placard(g,0,2.95,.348,w-.015,.62,ivory,[['PANDA  SHOP',.54,.63,'#962622']])
   for(const s of [-1,1]){
     Q(g,dark,s*1.22,1.31,.178,.16,2.62,.069)
     // Corrugated silver wings flanking the covered shop entrance.
     Q(g,'#b4bdbf',s*4.37,1.45,.094,5.28,3.12,.115)
     Q(g,dark,s*4.37,3.02,.2,5.38,.127,.46)
     Q(g,dark,s*1.77,1.75,.24,.16,3.6,.17)
     if(!cpu)for(let j=0;j<35;j++)Q(g,'#788285',s*(1.91+j*.145),1.5,.158,.032,2.93,.03)
     L(g,dark,[0,3.86,.88],[s*1.89,3.39,.88],.054)
     Q(g,'#83837e',s*.94,3.625,.48,1.96,.084,.8).rotation.z=-s*.245
     for(const z of [-.39,-1.93]){
       const x=s*.88
       L(g,dark,[x,3.05,z],[x,2.86,z],.012)
       B(g,'#c2281e',x,2.735,z,.148,.147,.148)
       B(g,'#f1af44',x,2.59,z,.058,.038,.058,rod)
       L(g,'#cd4129',[x,2.58,z],[x,2.501,z],.012)
     }
   }
 }else if(name==='Ituri Forest Outpost'){
   Q(g,'#9d7951',0,3.65,.31,w+.44,.22,1.22).rotation.x=.37
   for(let i=0;i<50;i++){
     const x=(i/49-.5)*(w+.39)
     Q(g,['#a47a4a','#806242','#bc935b'][i%3],x,3.63+.022*S(i*5),.41,.105,.21,1.18+.07*C(i)).rotation.x=.37
   }
   for(const s of [-1,1]){
     Q(g,dark,s*1.426,1.27,.121,.48,2.53,.086)
     for(let i=0;i<18;i++)Q(g,'#63442e',s*1.426,.092+i*.136,.17,.446,.062,.027)
   }
 }else if(name==='Sydney’s Shoppe'){
   for(const s of [-1,1]){
     Q(g,'#11665e',s*1.227,1.33,.204,.18,2.66,.064)
     Q(g,'#b84c32',s*1.27,2.78,.17,.28,.29,.11)
   }
   Q(g,'#12665e',0,2.55,.21,2.58,.157,.093)
 }
}
function venueShirt(g,x,y,z,color){
 Q(g,color,x,y,z,.386,.54,.061)
 for(const s of [-1,1])Q(g,color,x+s*.233,y+.136,z,.145,.22,.06).rotation.z=s*.5
 B(g,'#473932',x,y+.239,z+.031,.076,.038,.013)
 L(g,'#39322d',[x,y+.27,z],[x,y+.41,z],.012)
}

// A full-service dining room, with light timber, woven chair backs and
// ceiling fans as seen at opentable.com/alberts-restaurant-san-diego-zoo.
function venueDiningRoom(g,w,d){
 const wood='#aa7043',cream='#fff5db',frame='#503c2e',z=.628-d
 Q(g,'#386052',0,1.52,-d+.1,w-.14,2.99,.058)
 for(const s of [-1,0,1]){
   const x=s*w*.317
   Q(g,'#57765a',x,1.89,-d+.145,w*.29,1.95,.045)
   for(let j=-2;j<=2;j++){
     const u=x+j*w*.05
     B(g,j%2?'#36583c':'#91a562',u,1.93+.19*C(j*4),-d+.171,.221,.78,.023).rotation.z=.53*S(j*2)
   }
   for(const u of [-1,0,1])Q(g,cream,x+u*w*.145,1.89,-d+.211,.066,1.99,.07)
   for(const y of [.93,2.56,2.85])Q(g,cream,x,y,-d+.219,w*.295,.059,.071)
   Q(g,frame,x,.375,z,.12,.75,.12)
   Q(g,'#d59e62',x,.756,z,1.12,.076,.85)
   for(const side of [-1,1]){
     const u=x+side*.75
     Q(g,wood,u,.46,z,.42,.08,.46)
     for(const k of [-1,1])Q(g,frame,u,.228,z+k*.184,.38,.456,.042)
     Q(g,frame,u+side*.198,.749,z,.048,.59,.48)
     for(let i=0;i<6;i++)Q(g,'#c69c67',u+side*.2,.55+i*.085,z,.068,.055,.44)
     B(g,cream,x+side*.33,.808,z,.147,.027,.147,rod)
     B(g,'#d4e4d6',x+side*.31,.89,z+.244,.044,.19,.044,rod)
   }
   Q(g,cream,x,2.988,-d/2,.105,.124,d)
 }
 for(const side of [-1,1]){
   const x=side*w*.163
   L(g,frame,[x,3.045,-d/2],[x,2.714,-d/2],.037)
   B(g,frame,x,2.71,-d/2,.134,.088,.134,rod)
   for(let i=0;i<4;i++)Q(g,wood,x+.49*S(i*pi/2),2.707,-d/2+.49*C(i*pi/2),.172,.032,.809).rotation.y=i*pi/2
   B(g,'#ffe2a5',x,2.63,-d/2,.105,.074,.105)
 }
}
