/* ===== DnR ชีทข้อมูลเกม =====
   เพิ่ม/แก้รายการในนี้ได้เลย ไม่ต้องแตะโค้ดเกม (วางไฟล์นี้ไว้โฟลเดอร์เดียวกับ index.html)
   - STATUS    สถานะบัฟ/ดีบัฟ  (AI เลือกใช้ในความสามารถผู้เล่นได้จากรายการนี้อัตโนมัติ)
   - DRAWBACKS ชนิดข้อเสียของสกิล f(dp) = ผลลัพธ์ตามค่าข้อเสีย (AI เลือกชนิดให้เข้ากับคำบรรยาย)
   - SEEDS     สุ่มแรงบันดาลใจธีมและปมเรื่อง  - EQUIP อุปกรณ์ (ร้านค้า/ของเริ่มต้น)
   - CLASSES   คลาสพื้นฐานทั้งหมด (สุ่ม TUNE.classPick คลาสต่อรอบ · bonus โบนัสติดตัวคลาส · grow สเตตัสที่เพิ่มอัตโนมัติทุกเลเวลอัพ)
   - RACES     เผ่าทั้งหมด (ฟิกเหมือนกันทุกตา)
   - MOVES     ท่าของศัตรู   - BIO เส้นทาง/พื้นที่   - NODES แผนที่แต่ละบท   - EVENTS เหตุการณ์สุ่มระหว่างทาง
   ฟิลด์ของ STATUS: n ชื่อ, k buff|debuff, dur จำนวนเทิร์น, cost แต้มงบพลังที่กิน,
     dot ดาเมจ/เทิร์น, regen ฟื้นHP/เทิร์น, dmgDealt ดาเมจที่ทำ(+/-), dmgTaken ดาเมจที่รับ(+/-), hitMod ทอยโจมตี(+/-), skip ข้ามตา */
window.DNR_DATA={
TUNE:{potHeal:6,potSta:4,potCost:8,restCost:5,fleeDC:12,hitDC:8,staAtk:2,staAbl:3,guardSta:2,chargeSta:5,eHit:5,eventP:.45,
  classPick:7, // จำนวนคลาสพื้นฐานที่สุ่มให้เลือกต่อรอบ (จากรายการ CLASSES)
  multiHit:n=>1+Math.floor((n-1)/2), // ศัตรูโจมตีกี่ครั้งต่อท่า ตามจำนวนผู้เล่น
  maxLv:99, maxSkills:5, bookDrop:.12, expNeed:lv=>Math.round(15+lv*lv*2+lv*8), evDcStep:1.4, farmMax:3, scUnit:.012,
  /* มอนโตตาม "เรท" ของด่าน (1-70 ในเกมเต็ม บอสใหญ่สุด 70 = ด่าน 3-8) ไม่ผูกกับเลเวลผู้เล่น ต้นแบบนี้ใช้เรท 1-8 */
  MON:{hp:r=>8+r*4.5,atk:r=>2+Math.floor(r*.7),exp:r=>10+r*8,gold:r=>1+(r-1)*.25,hpPer:r=>2+r,bossHp:1.5,bossAtk:1.15},
  boss:{dodge:7,edt:'phys',res:{phys:10,magic:10},mv:['atk','heavy','rend','burn','curse','rage','guard']}},

STATUS:{
 poison:{n:'พิษ',k:'debuff',dot:2,dur:3,cost:2},
 burn:{n:'ไหม้',k:'debuff',dot:3,dur:2,cost:3},
 weak:{n:'อ่อนแรง',k:'debuff',dmgDealt:-2,dur:3,cost:2},
 vulnerable:{n:'เปราะบาง',k:'debuff',dmgTaken:2,dur:3,cost:2},
 slow:{n:'ช้าลง',k:'debuff',hitMod:-4,dur:3,cost:2},
 stun:{n:'มึนงง',k:'debuff',skip:1,dur:1,cost:4},
 strong:{n:'ฮึกเหิม',k:'buff',dmgDealt:2,dur:3,cost:2},
 regen:{n:'ฟื้นฟู',k:'buff',regen:2,dur:3,cost:2},
 focus:{n:'จดจ่อ',k:'buff',hitMod:4,dur:3,cost:1},
 fortify:{n:'แกร่ง',k:'buff',dmgTaken:-2,dur:3,cost:2}
},

DRAWBACKS:{
 hp:{n:'เลือดไหล',f:dp=>({hp:Math.ceil(dp/2)})},
 sta:{n:'อ่อนล้า',f:dp=>({sta:Math.ceil(dp/2)})},
 cd:{n:'ต้องพักฟื้น',f:dp=>({cd:1+Math.floor(dp/3)})},
 backfire:{n:'พลังตีกลับ',f:dp=>({fail:Math.min(.6,dp*.08)})},
 weak:{n:'หมดแรง',f:dp=>({self:{weak:1+Math.floor(dp/4)}})},
 vuln:{n:'เปราะบาง',f:dp=>({self:{vulnerable:1+Math.floor(dp/3)}})},
 stun:{n:'มึนงง',min:5,fb:'weak',f:dp=>({self:{stun:1}})},
 /* cond:1 = เงื่อนไขแทนการเสียทรัพยากร val = แต้มที่ชดเชยงบพลัง */
 coin:{n:'ทอยหัวก้อย',cond:1,val:5,f:()=>({coin:1})},
 dice:{n:'ทอยเต๋า d20',cond:1,val:4,f:()=>({dc:12})}
},

/* dt ชนิดดาเมจของท่า (ไม่ใส่ = ใช้ชนิดของมอนตัวนั้น)
   lab ชื่อท่า, w น้ำหนักสุ่ม, add ดาเมจเพิ่ม, block โล่, st สถานะที่ติดเป้าหมาย, self สถานะที่ติดตัวเอง, nodmg ไม่ทำดาเมจ */
MOVES:{
 atk:{lab:'โจมตี',w:50},
 heavy:{lab:'โจมตีหนัก',w:20,add:3},
 guard:{lab:'ตั้งป้องกัน',w:10,block:4},
 bite:{lab:'กัดพิษ',w:25,st:{poison:3}},
 rend:{lab:'ฉีกกระชาก',w:20,add:1,st:{vulnerable:2}},
 burn:{lab:'พ่นไฟ',w:20,add:1,dt:'magic',st:{burn:2}},
 curse:{lab:'สาปให้อ่อนแรง',w:20,nodmg:1,st:{weak:3}},
 rage:{lab:'คำรามฮึกเหิม',w:15,nodmg:1,self:{strong:3}}
},

/* edt ชนิดดาเมจที่มอนพื้นที่นี้ใช้ phys|magic, res ต้านดาเมจ % (ติดลบ = แพ้ทาง)
   hp ตัวคูณเลือดศัตรู, ab ค่าโจมตีเพิ่ม, g ช่วงทองรางวัล, pot โอกาสได้ยา, mv ท่าที่ศัตรูพื้นที่นี้ใช้ */
BIO:{
 forest:{dodge:6,edt:'phys',res:{phys:0,magic:10},n:'ป่า',hint:'ศัตรูเบา รางวัลน้อย เจอยาบ้าง',hp:.9,ab:0,g:[4,9],pot:.35,mv:['atk','heavy','bite','guard']},
 cave:{dodge:9,edt:'phys',res:{phys:10,magic:0},n:'ถ้ำ',hint:'ศัตรูอึด รางวัลดี',hp:1.2,ab:0,g:[10,16],pot:.2,mv:['atk','heavy','curse','guard']},
 mine:{dodge:0,edt:'phys',res:{phys:30,magic:-10},n:'เหมือง',hint:'มีแร่และทอง ศัตรูธรรมดา',hp:1,ab:0,g:[12,20],pot:.1,mv:['atk','heavy','rage','guard']},
 swamp:{dodge:0,edt:'phys',res:{phys:0,magic:0},n:'หนองน้ำ',hint:'ศัตรูอึด เจอยามาก',hp:1.15,ab:0,g:[6,12],pot:.5,mv:['atk','bite','curse','guard']},
 ruins:{dodge:7,edt:'magic',res:{phys:30,magic:-20},n:'ซากปรักหัก',hint:'ศัตรูตีแรง ได้ทองดี',hp:1,ab:1,g:[10,16],pot:.3,mv:['atk','rend','burn','curse']}
},

/* rate = เรทมอนของบทนั้น (เรท 70 = บอสใหญ่สุดในเกมเต็ม)
   allow = การกระทำที่โหวตได้ในบทนั้น (ที่เหลือจะถูกล็อก) routes = เส้นทางที่เลือกได้ boss = ห้องบอส */
NODES:[
 {t:'road',rate:1,routes:['forest','cave','mine'],allow:['walk','look','item','talk']},
 {t:'road',rate:2,routes:['cave','swamp','ruins'],allow:['walk','look','item','talk']},
 {t:'village',shop:1},
 {t:'road',rate:4,routes:['mine','ruins','swamp'],allow:['walk','look','item','talk']},
 {t:'road',rate:5,routes:['forest','cave','ruins'],allow:['walk','look','item','talk']},
 {t:'village',shop:2},
 {t:'road',rate:8,boss:true,allow:['walk','look','item']}
],

/* opts: label, check{stat,dc} (ผู้ลงมือใช้ค่าสเตตัสเต็ม+d20 ต้องถึง dc เช่น INT 15 เป้า 20 = ต้องทอย ≥5 ไม่มี=สำเร็จเสมอ), need{gold}, ok/fail = ผลลัพธ์ {gold,pots,hp,sta,st:{สถานะ:เทิร์น}} ของทั้งปาร์ตี้, okTxt/failTxt ข้อความ
   ตัวเลือกแรก (index 0) ต้องไม่มี need */
EVENTS:[
 {title:'หีบเก่าข้างทาง',text:'หีบไม้ผุครึ่งหนึ่งโผล่พ้นพงหญ้า ดูเหมือนยังไม่เคยมีใครเปิด',opts:[
  {label:'งัดหีบ',check:{stat:'DEX',dc:19},ok:{gold:12},okTxt:'ล็อกเปิดออกเบา ๆ ข้างในมีเหรียญทอง',fail:{hp:-3},failTxt:'กับดักเข็มพิษดีดใส่มือทุกคน'},
  {label:'เดินผ่านไป',ok:{},okTxt:'ปาร์ตี้ไม่ยุ่งกับของแปลกปลอม'}]},
 {title:'พ่อค้าเร่',text:'พ่อค้าแก่ลากเกวียนยาเก่า ๆ ยิ้มกว้างเรียกให้แวะ',opts:[
  {label:'เดินผ่านไป',ok:{},okTxt:'ปาร์ตี้โบกมือลา'},
  {label:'ซื้อยา 1 ขวด (8 ทอง)',need:{gold:8},ok:{gold:-8,pots:1},okTxt:'ได้ยามา 1 ขวด'}]},
 {title:'สระน้ำใส',text:'น้ำในสระใสผิดปกติ แสงสะท้อนวิบวับ',opts:[
  {label:'ดื่มน้ำ',check:{stat:'WIS',dc:18},ok:{hp:4,sta:3},okTxt:'น้ำเย็นชื่นใจ ร่างกายสดชื่นขึ้น',fail:{st:{poison:3}},failTxt:'น้ำมีพิษอ่อน ๆ ทุกคนรู้สึกคลื่นไส้'},
  {label:'แค่เติมน้ำใส่ถุง',ok:{sta:2},okTxt:'พักหายใจเล็กน้อย'}]},
 {title:'นักเดินทางบาดเจ็บ',text:'ชายคนหนึ่งนั่งพิงต้นไม้ ขาเปื้อนเลือด ร้องขอความช่วยเหลือ',opts:[
  {label:'เข้าช่วยเหลือ',check:{stat:'CHA',dc:18},ok:{gold:6,st:{focus:4}},okTxt:'เขาขอบคุณและมอบทองกับคำแนะนำให้ จิตใจแจ่มใส',fail:{sta:-2},failTxt:'ช่วยไม่ทันท่วงที ทุกคนเหนื่อยไปเปล่า ๆ'},
  {label:'เดินผ่านไป',ok:{},okTxt:'ปาร์ตี้เดินต่อโดยไม่หันกลับมอง'}]},
 {title:'พายุฝนกระหน่ำ',text:'ฟ้าครึ้มและฝนเทลงมาทันที ทางเดินกลายเป็นโคลน',opts:[
  {label:'หาที่หลบ',check:{stat:'DEX',dc:18},ok:{},okTxt:'ใต้โขดหินแห้งพอดี รอฝนซาได้สบาย',fail:{sta:-3,st:{slow:3}},failTxt:'หาที่หลบไม่ทัน เปียกและเหนื่อย ขาหนักอึ้ง'},
  {label:'ฝ่าฝนไปเลย',ok:{sta:-2},okTxt:'ฝ่าไปได้แต่หมดแรงไปบ้าง'}]},
 {title:'แท่นบูชาโบราณ',text:'แท่นหินปกคลุมด้วยมอส มีรอยสลักเรืองแสงจาง ๆ',opts:[
  {label:'อธิษฐาน',check:{stat:'INT',dc:21},ok:{st:{strong:4,regen:4}},okTxt:'พลังอุ่น ๆ ไหลเวียนทั่วร่าง',fail:{st:{weak:3}},failTxt:'รอยสลักดูดพลังไปชั่วขณะ'},
  {label:'ไม่แตะต้อง',ok:{},okTxt:'ปาร์ตี้เดินเลี่ยงไป'}]}
],

/* สุ่มแรงบันดาลใจให้ AI ทุกรอบ เพิ่มรายการได้เรื่อย ๆ */
SEEDS:{
 place:['เมืองใต้ทะเลทราย','ป่าไผ่หมอก','เกาะลอยฟ้า','เหมืองร้างกลางภูเขาไฟ','ตลาดมืดเมืองท่า','ทุ่งน้ำแข็งขั้วโลก','อารามบนหน้าผา','ป่าชายเลนยามค่ำ','ปราสาทจมน้ำ','สุสานในหุบเขาแดง','เมืองกลไกไอน้ำ','ทุ่งดอกไม้เวทมนตร์'],
 tone:['ลึกลับ','ตลกร้าย','เศร้าโศก','ผจญภัยสนุกสนาน','สยองขวัญเบา ๆ','มหากาพย์'],
 twist:['ผู้ครองดินแดนเป็นเด็กหลงทาง','ทุกคนในหมู่บ้านลืมชื่อตัวเอง','พระจันทร์หายไป','เสียงกลองดังจากใต้ดิน','ฤดูกาลกลับด้าน','ทุกคนคือสายลับ'],
 hook:['กิลด์นักผจญภัยติดประกาศว่าจ้างด่วน','กองคาราวานเสบียงหายสาบสูญกลางทาง','ผู้อาวุโสหมู่บ้านส่งจดหมายขอความช่วยเหลือ','ปาร์ตี้ติดค้างอยู่ในดินแดนเพราะเส้นทางถูกปิดตาย','คำสาปประหลาดเริ่มลามเข้าใกล้เมืองชายแดน','ของสำคัญประจำเมืองถูกขโมยไปเมื่อคืนก่อน']
},

/* ช่องอุปกรณ์ (acc = ประดับ ใส่ได้ 2 ช่อง) */
SLOTS:[['weapon','อาวุธ'],['head','หมวก'],['body','ชุด/เกราะ/ผ้าคลุม'],['legs','กางเกง'],['feet','รองเท้า'],['acc1','ประดับ 1'],['acc2','ประดับ 2']],

/* s ช่อง(weapon|head|body|legs|feet|acc) tier ระดับร้าน(0=ของเริ่มต้น ไม่ขาย) cost ราคา
   atk โจมตีธรรมดา+ dt ชนิดดาเมจอาวุธ phys|magic def ป้องกันกายภาพ mdef ป้องกันเวทย์ (ลดดาเมจคงที่ = ค่า/2) hp sta และค่าสถานะ STR DEX CON INT WIS CHA (+/-) */
EQUIP:{
 sword:{n:'ดาบสั้น',s:'weapon',tier:0,atk:1,dt:'phys'},
 spear:{n:'หอกฝึกหัด',s:'weapon',tier:0,atk:1,dt:'phys'},
 knuckles:{n:'สนับมือหนัง',s:'weapon',tier:0,atk:1,dt:'phys'},
 staff:{n:'ไม้เท้าเวท',s:'weapon',tier:0,atk:1,dt:'magic'},
 lute:{n:'พิณไม้',s:'weapon',tier:0,atk:1,dt:'magic'},
 bow:{n:'ธนูสั้น',s:'weapon',tier:0,atk:1,dt:'phys'},
 mace:{n:'กระบองศักดิ์สิทธิ์',s:'weapon',tier:0,atk:1,dt:'phys'},
 dagger:{n:'กริช',s:'weapon',tier:0,atk:1,dt:'phys'},
 leather:{n:'เกราะหนัง',s:'body',tier:0,def:1},
 robe:{n:'ผ้าคลุมเวท',s:'body',tier:0,sta:2,mdef:1},
 boots:{n:'รองเท้าเดินทาง',s:'feet',tier:0,sta:1},
 longsword:{n:'ดาบยาว',s:'weapon',tier:1,cost:30,atk:3,dt:'phys'},
 crystalstaff:{n:'ไม้เท้าผลึก',s:'weapon',tier:1,cost:30,atk:3,dt:'magic'},
 longbow:{n:'ธนูยาว',s:'weapon',tier:1,cost:30,atk:3,dt:'phys'},
 holymace:{n:'คทาแสง',s:'weapon',tier:1,cost:30,atk:3,dt:'phys'},
 warhammer:{n:'ค้อนศึก',s:'weapon',tier:2,cost:46,atk:5,dt:'phys'},
 rapier:{n:'เรเปียร์',s:'weapon',tier:2,cost:46,atk:5,dt:'phys'},
 arcstaff:{n:'ไม้เท้าอาคม',s:'weapon',tier:2,cost:46,atk:5,dt:'magic'},
 cap:{n:'หมวกหนัง',s:'head',tier:1,cost:12,def:1},
 hood:{n:'ฮู้ดนักเวท',s:'head',tier:1,cost:14,INT:1,sta:1,mdef:1},
 helm:{n:'หมวกเหล็ก',s:'head',tier:2,cost:26,def:2,hp:2},
 mail:{n:'เกราะโซ่',s:'body',tier:1,cost:32,def:3,hp:2},
 cloak:{n:'ผ้าคลุมเงา',s:'body',tier:1,cost:28,def:1,mdef:1,DEX:1},
 plate:{n:'เกราะแผ่น',s:'body',tier:2,cost:52,def:5,hp:3},
 trousers:{n:'กางเกงหนัง',s:'legs',tier:1,cost:12,def:1},
 greaves:{n:'เกราะขา',s:'legs',tier:2,cost:26,def:2,hp:2},
 swiftboots:{n:'รองเท้าว่องไว',s:'feet',tier:1,cost:22,DEX:1,sta:1},
 ironboots:{n:'รองเท้าเหล็ก',s:'feet',tier:2,cost:26,def:2},
 charm:{n:'เครื่องรางสุขภาพ',s:'acc',tier:1,cost:16,hp:3},
 ring:{n:'แหวนพลัง',s:'acc',tier:1,cost:20,STR:1},
 amulet:{n:'สร้อยปัญญา',s:'acc',tier:2,cost:30,INT:1,WIS:1,mdef:1},
 vigor:{n:'ตราแห่งความอึด',s:'acc',tier:2,cost:28,sta:2,hp:2},
 mystic:{n:'เสื้อคลุมมนตรา',s:'body',tier:2,cost:50,mdef:4,INT:1},
 wardring:{n:'แหวนต้านเวทย์',s:'acc',tier:1,cost:20,mdef:2},
 runeboots:{n:'รองเท้ารูน',s:'feet',tier:1,cost:22,mdef:1,sta:1}
},

/* คัมภีร์สอนสกิล (ซื้อที่ร้าน หรือมอนดรอป) เรียนแล้วคัมภีร์หายไป สกิลธรรมดามีได้สูงสุด TUNE.maxSkills ต่อคน
   ab: type damage|heal|shield, dt phys|magic, crit:1 = คริได้, power, sc ตัวคูณสเตตัส, st สถานะ, fx เงื่อนไข */
BOOKS:{
 bk_cleave:{n:'คัมภีร์ฟาดวงกว้าง',tier:1,cost:36,ab:{name:'ฟาดวงกว้าง',desc:'ฟาดอาวุธเป็นวงกว้าง แรงและมีโอกาสคริ',type:'damage',dt:'phys',power:6,sc:{STR:.03},crit:1,fx:{cd:1}}},
 bk_pierce:{n:'คัมภีร์ศรทะลวง',tier:1,cost:36,ab:{name:'ศรทะลวง',desc:'ยิงเข้าจุดสำคัญ',type:'damage',dt:'phys',power:6,sc:{DEX:.035},crit:1,fx:{cd:1}}},
 bk_venom:{n:'คัมภีร์พิษงู',tier:1,cost:30,ab:{name:'ใบมีดอาบพิษ',desc:'ฟันแล้วทำให้ศัตรูติดพิษ',type:'damage',dt:'phys',power:3,sc:{DEX:.02},st:'poison',fx:{cd:1}}},
 bk_frost:{n:'คัมภีร์ลมหนาว',tier:1,cost:34,ab:{name:'ลมหนาวเยือก',desc:'เวทเยือกแข็งทำให้ศัตรูช้าลง',type:'damage',dt:'magic',power:5,sc:{INT:.03},st:'slow',fx:{cd:1}}},
 bk_heal:{n:'คัมภีร์น้ำพุบำบัด',tier:1,cost:32,ab:{name:'น้ำพุบำบัด',desc:'ฟื้น HP ให้คนที่เจ็บที่สุด',type:'heal',power:5,sc:{WIS:.03},fx:{cd:1}}},
 bk_bolt:{n:'คัมภีร์สายฟ้า',tier:2,cost:52,ab:{name:'สายฟ้าฟาด',desc:'ฟ้าผ่าจนศัตรูมึนงง',type:'damage',dt:'magic',power:6,sc:{INT:.035},st:'stun',fx:{cd:2}}},
 bk_ward:{n:'คัมภีร์โล่แสง',tier:2,cost:48,ab:{name:'โล่แสง',desc:'โล่ศักดิ์สิทธิ์และเกราะแกร่ง',type:'shield',power:6,sc:{WIS:.03},st:'fortify',fx:{cd:2}}},
 bk_inferno:{n:'คัมภีร์เปลวเพลิงคลั่ง',tier:2,cost:56,ab:{name:'เปลวเพลิงคลั่ง',desc:'เปลวไฟรุนแรง แต่ต้องลุ้นหัวก้อย',type:'damage',dt:'magic',power:10,sc:{INT:.04},st:'burn',fx:{coin:1}}},
 bk_shadow:{n:'คัมภีร์ฟันเงา',tier:2,cost:54,ab:{name:'ฟันเงา',desc:'ฟันเร็วเหมือนเงา ต้องทอย d20 ให้ถึง 11',type:'damage',dt:'phys',power:9,sc:{STR:.02,DEX:.03},crit:1,fx:{dc:11}}}
},

/* คลาสพื้นฐานทั้งหมด (ฟิกไว้เป็นคลาสเริ่มต้นตามสาย ระบบจะสุ่ม TUNE.classPick คลาสต่อรอบ)
   bonus = โบนัสติดตัวประจำคลาส · grow = สเตตัสที่เพิ่มอัตโนมัติทุกครั้งที่เลเวลอัพ (แยกจากแต้มอิสระ sp)
   main = สเตตัสหลัก · icon = ไอคอน SVG (ใส่ img:'ลิงก์รูป' แทนได้) · gear = ของเริ่มต้น */
CLASSES:{
 fighter:{name:'นักสู้ฝึกหัด',desc:'สายประชิด เน้นพลังโจมตีกายภาพล้วน',main:'STR',
  bonus:{atk:1,STR:1},grow:{STR:2},
  icon:'<path d="M5 19L17 7M14 6l4 4M4 20l2-2"/>',gear:{weapon:'sword',body:'leather',feet:'boots'},
  ab:{name:'ฟาดสะท้านพื้น',desc:'ฟาดอาวุธใส่ศัตรูจนเปราะบาง',type:'damage',dt:'phys',power:5,sc:{STR:.03},st:'vulnerable',fx:{cd:1}}},
 guard:{name:'ทหารยาม',desc:'สายแนวหน้า เกราะหนา อึดทน และตั้งโล่เก่ง',main:'CON',
  bonus:{def:2,hp:2},grow:{CON:1,STR:1},
  icon:'<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',gear:{weapon:'spear',body:'leather',feet:'boots'},
  ab:{name:'ตั้งโล่รับมือ',desc:'ตั้งการ์ดแน่น ได้โล่และสถานะแกร่ง',type:'shield',power:5,sc:{CON:.03},st:'fortify',fx:{cd:1}}},
 brawler:{name:'นักมวยข้างถนน',desc:'สายหมัดมวย อึด สตามินาเยอะ และชกตัดกำลัง',main:'STR',
  bonus:{hp:2,sta:2},grow:{STR:1,CON:1},
  icon:'<path d="M6 12V8a2 2 0 0 1 4 0v2m0-2a2 2 0 0 1 4 0v2m0-1a2 2 0 0 1 4 0v5a6 6 0 0 1-12 0z"/>',gear:{weapon:'knuckles',body:'leather',feet:'boots'},
  ab:{name:'หมัดตัดกำลัง',desc:'ต่อยเข้าลำตัวจนศัตรูอ่อนแรง',type:'damage',dt:'phys',power:5,sc:{STR:.025,CON:.015},st:'weak',fx:{cd:1}}},
 archer:{name:'นักธนูฝึกหัด',desc:'สายระยะไกล ออกตัวไว ยิงแม่นและติดคริบ่อย',main:'DEX',
  bonus:{DEX:2},grow:{DEX:2},
  icon:'<path d="M7 4c7 3 7 13 0 16"/><path d="M7 4v16"/><path d="M7 12h13M17 9l3 3-3 3"/>',gear:{weapon:'bow',body:'leather',feet:'boots'},
  ab:{name:'ยิงเล็งขา',desc:'ยิงขาศัตรูให้เคลื่อนที่ช้าลง',type:'damage',dt:'phys',crit:1,power:5,sc:{DEX:.035},st:'slow',fx:{cd:1}}},
 thief:{name:'หัวขโมย',desc:'สายลอบโจมตี คล่องแคล่ว โชคดีและเน้นคริติคอล',main:'DEX',
  bonus:{DEX:1,CHA:1},grow:{DEX:1,CHA:1},
  icon:'<path d="M12 3l3 9-3 3-3-3z"/><path d="M12 15v6M9 17h6"/>',gear:{weapon:'dagger',body:'leather',feet:'boots'},
  ab:{name:'แทงจุดตาย',desc:'แทงแรงมาก แต่ต้องทอย d20 ให้ถึง 12',type:'damage',dt:'phys',crit:1,power:9,sc:{DEX:.025,STR:.01},fx:{dc:12}}},
 scout:{name:'คนนำทาง',desc:'สายสำรวจ ว่องไว ต้านสถานะดี และชี้จุดอ่อนเก่ง',main:'DEX',
  bonus:{DEX:1,WIS:1},grow:{DEX:1,WIS:1},
  icon:'<circle cx="12" cy="12" r="8"/><path d="M12 8l3 4-3 4-3-4z"/>',gear:{weapon:'bow',body:'leather',feet:'boots'},
  ab:{name:'ยิงเปิดจุดอ่อน',desc:'เล็งจุดเปราะบางให้เพื่อนตีแรงขึ้น',type:'damage',dt:'phys',crit:1,power:4,sc:{DEX:.025,WIS:.015},st:'vulnerable',fx:{cd:1}}},
 apprentice:{name:'ศิษย์เวท',desc:'สายเวทมนตร์ ร่ายคาถาธาตุแรงและต้านเวทย์สูง',main:'INT',
  bonus:{INT:2},grow:{INT:2},
  icon:'<path d="M12 3l2.2 6.3L21 12l-6.8 2.7L12 21l-2.2-6.3L3 12l6.8-2.7z"/>',gear:{weapon:'staff',body:'robe',feet:'boots'},
  ab:{name:'ลูกไฟ',desc:'ร่ายเวทไฟแรง แต่ต้องลุ้นว่าเวทจะติด',type:'damage',dt:'magic',power:8,sc:{INT:.04},st:'burn',fx:{coin:1}}},
 herbalist:{name:'คนปรุงยา',desc:'สายสมุนไพร ผสมพิษบั่นทอนศัตรูและประคองทีม',main:'INT',
  bonus:{INT:1,WIS:1},grow:{INT:1,WIS:1},
  icon:'<path d="M9 3h6M10 3v5l-5 9a2 2 0 0 0 1.7 3h10.6A2 2 0 0 0 19 17l-5-9V3"/>',gear:{weapon:'dagger',body:'robe',feet:'boots'},
  ab:{name:'ปาขวดพิษ',desc:'ขว้างยาพิษใส่ศัตรูให้เสียเลือดต่อเนื่อง',type:'damage',dt:'magic',power:4,sc:{INT:.025,WIS:.015},st:'poison',fx:{cd:1}}},
 acolyte:{name:'ผู้ช่วยนักบวช',desc:'สายฟื้นฟู ฮีลแรง ต้านสถานะและประคองปาร์ตี้',main:'WIS',
  bonus:{WIS:2,mdef:1},grow:{WIS:2},
  icon:'<path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z"/>',gear:{weapon:'mace',body:'robe',feet:'boots'},
  ab:{name:'แสงฟื้นฟู',desc:'ฟื้น HP ให้คนที่เจ็บที่สุดและติดสถานะฟื้นฟู',type:'heal',power:6,sc:{WIS:.03},st:'regen',fx:{cd:1}}},
 bard:{name:'นักดนตรีพเนจร',desc:'สายสนับสนุน โชคสูง ซื้อของถูก และปลุกใจเก่ง',main:'CHA',
  bonus:{CHA:2,sta:1},grow:{CHA:1,WIS:1},
  icon:'<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',gear:{weapon:'lute',body:'robe',feet:'boots'},
  ab:{name:'เพลงปลุกใจ',desc:'บรรเลงเพลงให้ได้โล่และติดสถานะฮึกเหิม',type:'shield',power:4,sc:{CHA:.025,WIS:.015},st:'strong',fx:{cd:1}}}
},

/* เผ่าทั้งหมด (ฟิกไว้เหมือนกันทุกตา ไม่สุ่มใหม่) bonus = โบนัสถาวร (hp sta def atk หรือค่าสถานะ) */
RACES:{
 human:{name:'มนุษย์',desc:'ปรับตัวเก่ง สมดุลและอึดในการเดินทางไกล',bonus:{sta:2},ab:{name:'สู้ไม่ถอย',desc:'รวบรวมกำลังใจ ฟื้น HP',type:'heal',power:3,sc:{CON:.02},fx:{cd:2}}},
 dwarf:{name:'คนแคระ',desc:'ร่างกายแข็งแกร่ง ทนทานต่อการโจมตี',bonus:{hp:3,def:1},ab:{name:'ยืนหยัด',desc:'ตั้งหลักมั่น ได้โล่',type:'shield',power:4,sc:{CON:.03},fx:{cd:1}}},
 elf:{name:'เอลฟ์',desc:'ว่องไว ปราดเปรียว และแม่นยำ',bonus:{sta:1,DEX:1},ab:{name:'ก้าวพริ้ว',desc:'ก้าวเบา ๆ จนจดจ่อและได้โล่เล็กน้อย',type:'shield',power:2,sc:{DEX:.02},st:'focus',fx:{cd:1}}},
 gnome:{name:'โนม',desc:'ฉลาดหลักแหลม ถนัดเวทมนตร์และช่างสังเกต',bonus:{INT:1,WIS:1,mdef:1},ab:{name:'ตาเห็นจุดอ่อน',desc:'จับจุดอ่อนศัตรูให้เปราะบาง',type:'damage',dt:'magic',power:2,sc:{INT:.03},st:'vulnerable',fx:{cd:1}}},
 beastkin:{name:'เผ่าครึ่งสัตว์',desc:'พละกำลังสูงและมีสัญชาตญาณนักล่า',bonus:{hp:2,STR:1},ab:{name:'คำรามป่า',desc:'คำรามจนศัตรูอ่อนแรง',type:'damage',dt:'phys',power:4,sc:{STR:.03},st:'weak',fx:{cd:1}}},
 halfling:{name:'ฮาล์ฟลิง',desc:'ตัวเล็ก คล่องตัว และโชคดีเป็นพิเศษ',bonus:{DEX:1,CHA:1},ab:{name:'ไหวตัวทัน',desc:'หลบจังหวะฉับไว ได้โล่และจดจ่อ',type:'shield',power:2,sc:{CHA:.02,DEX:.02},st:'focus',fx:{cd:1}}}
},

/* พาสซีฟที่ AI สร้างจากบทนำ: ข้อดีรวม (ถ่วงด้วย c) ต้องไม่เกิน base + ข้อเสียรวม max = ค่าสูงสุดต่อ key */
PASSIVE:{base:2,
 keys:{hp:{n:'HP',c:.5,max:4},sta:{n:'สตามินา',c:.5,max:3},def:{n:'ป้องกันกายภาพ',c:1,max:2},mdef:{n:'ป้องกันเวทย์',c:1,max:2},atk:{n:'โจมตีธรรมดา',c:1,max:2},
  STR:{n:'STR',c:1,max:3},DEX:{n:'DEX',c:1,max:3},CON:{n:'CON',c:1,max:3},INT:{n:'INT',c:1,max:3},WIS:{n:'WIS',c:1,max:3},CHA:{n:'CHA',c:1,max:3}},
 fallback:[
  {name:'ใจเด็ดแต่ร่างกายบอบบาง',desc:'ความมุ่งมั่นสูงแต่ร่างกายไม่แข็งแรงนัก',pb:{WIS:2,hp:-2}},
  {name:'ชำนาญทางแต่ขี้เซา',desc:'เดินทางเก่งแต่ล้าง่าย',pb:{DEX:2,sta:-1}},
  {name:'ความทรงจำเลือนราง',desc:'ร่างกายจดจำได้ดีกว่าสมอง',pb:{STR:1,INT:-1}},
  {name:'ผู้รอดชีวิตจอมดื้อ',desc:'อึดทนผิดมนุษย์ แต่พูดไม่เข้าหู',pb:{hp:3,CHA:-1}}]},

/* บทนำสุ่ม (ใช้ตอนผู้เล่นไม่เขียน และ AI ใช้ไม่ได้) */
RANDOM_INTRO:[
 'เติบโตมาในหมู่บ้านเล็ก ๆ ริมทาง ออกเดินทางเพราะอยากพิสูจน์ตัวเอง',
 'เคยเป็นลูกจ้างในกองคาราวานที่ถูกปล้น รอดมาได้เพียงลำพัง',
 'ได้รับจดหมายปริศนาให้ไปยังดินแดนแห่งนี้ โดยไม่รู้ว่าใครส่งมา',
 'หนีจากอดีตบางอย่างที่ไม่อยากพูดถึง และหวังจะเริ่มต้นใหม่'],

/* สูตรสเตตัสที่ได้จริงจากค่าหลัก (ค่าสเตตัสรวม = พื้นฐาน + แต้มที่อัพ + คลาส + เผ่า + พาสซีฟ + อุปกรณ์) */
DER:{hpBase:4,hpPerLv:3,hpPerCon:.6,staBase:8,staPerCon:.2,staPerLv:.34, // HP = base+เลเวล×perLv+CON×perCon  สตามินา = base+CON×perCon+เลเวล×perLv
 physBase:.25,                    // ดาเมจต้นกายภาพ (บวกคงที่ทุกอย่างที่เป็นกายภาพ) = STR × ค่านี้
 pdef:.25,mdef:.25,defCap:60,     // ป้องกันกายภาพ % = STR×ค่า / ป้องกันเวทย์ % = INT×ค่า
 crit:.5,critLuck:1,critCap:75,   // คริเรท(%) = DEX×0.5 + โชค×1 (DEX = 0 → คริเรท 0)
 critDmg:150,critDmgDex:1,        // คริเดม(%) = 150 + DEX×1
 luck:.5,                         // โชค = CHA × 0.5
 skill:.5,heal:1,                 // ดาเมจสกิลเวทย์ +% ต่อ INT / พลังฟื้นฟูและโล่ +% ต่อ WIS
 res:1.2,resCap:60,               // ต้านสถานะผิดปกติ % ต่อ WIS
 disc:1,discCap:30,goldLuck:1},   // ส่วนลดร้านค้า % ต่อ CHA (ใช้ค่าสูงสุดของปาร์ตี้) / ทองและโอกาสได้ยาเพิ่ม % ต่อ 1 โชค

STAT_HINT:{STR:'ดาเมจต้นกายภาพ +0.25/แต้ม · ป้องกันกายภาพ +0.25%/แต้ม',DEX:'คริเรท +0.5%/แต้ม · คริเดม +1%/แต้ม · ออกสกิลก่อน',CON:'HP +0.6/แต้ม · สตามินา +0.2/แต้ม',
 INT:'ดาเมจสกิลเวทย์ +0.5%/แต้ม · ป้องกันเวทย์ +0.25%/แต้ม',WIS:'ฟื้นฟู/โล่ +1%/แต้ม · ต้านสถานะ 1.2%/แต้ม',CHA:'ส่วนลดร้านค้า 1%/แต้ม · โชค +0.5/แต้ม (1 โชค = คริเรท +1%)'}
};