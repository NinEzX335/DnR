/* ===== DnR ชีทข้อมูลเกม =====
   เพิ่ม/แก้รายการในนี้ได้เลย ไม่ต้องแตะโค้ดเกม (วางไฟล์นี้ไว้โฟลเดอร์เดียวกับ index.html)
   - TUNE      ค่าสมดุลเกม, เวลา, แคมป์, สเกลความยากตามจำนวนผู้เล่น
   - STATUS    สถานะบัฟ/ดีบัฟ  (AI เลือกใช้ในความสามารถผู้เล่นได้จากรายการนี้อัตโนมัติ)
   - DRAWBACKS ชนิดข้อเสียของสกิล f(dp) = ผลลัพธ์ตามค่าข้อเสีย
   - MOVES     ท่าและสกิลของศัตรู (skill:1 = สกิลที่ต้องเคยโดนหรือมี INT ถึงจึงเห็นเจตนา)
   - BIO       พื้นที่ + ความสามารถติดตัว (trait) ของมอนในพื้นที่นั้น
   - NODES     แผนที่แต่ละบท (เริ่มจากหมู่บ้านเสมอ, dist = ระยะทางที่ต้องเดินทาง)
   - EVENTS    เหตุการณ์สุ่มระหว่างทาง  - NPCS ตัวละคร NPC สำหรับระบบพิมพ์โต้ตอบ (โหมดออฟไลน์/ต้นแบบ)
   - CLASSES   คลาสพื้นฐาน 10 คลาส (สุ่ม 7 ต่อรอบ · bonus โบนัสติดตัว · grow สเตตัสเติบโตทุกเลเวล)
   - RACES     เผ่าคงที่ 6 เผ่า (เหมือนกันทุกตา) */
window.DNR_DATA={
TUNE:{potHeal:6,potSta:4,potCost:8,restCost:5,campCost:12,fleeDC:12,hitDC:8,staAtk:2,staAbl:3,guardSta:2,chargeSta:5,eHit:6,
  classPick:7, intSense:16, // INT สูงสุดในปาร์ตี้ที่ทำให้มองออกว่ามอนกำลังจะใช้สกิล (แม้ยังไม่เคยโดน)
  travelMin:45, exploreMin:30, nightStart:18, nightEnd:6, // 18:00-05:59 = เย็น/กลางคืน ตั้งแคมป์ได้
  nightHp:1.15, nightAtk:1.2, nightEnc:.2, nightDc:2, campAmbush:.45, guardDrop:.15,
  multiHit:n=>n<=2?1:n<=4?2:3, // จำนวนครั้งที่ศัตรูโจมตีต่อท่า ลดหย่อนตามจำนวนผู้เล่น
  partyHp:n=>[0,.62,.92,1.22,1.52,1.82][n]||1, // ตัวคูณ HP มอนตามจำนวนผู้เล่น (ท้าทายแต่ลดหย่อนเมื่อเล่นน้อยคน)
  partyAtk:n=>[0,.78,.92,1.0,1.08,1.15][n]||1, // ตัวคูณพลังโจมตีมอนตามจำนวนผู้เล่น
  maxLv:99, maxSkills:5, bookDrop:.14, expNeed:lv=>Math.round(15+lv*lv*2+lv*8), evDcStep:1.4, farmMax:3, scUnit:.012,
  /* มอนโตตาม "เรท" ของด่าน (1-70 ในเกมเต็ม บอสใหญ่สุด 70 = ด่าน 3-8) ต้นแบบนี้ใช้เรท 1-8 */
  MON:{hp:r=>14+r*6.5,atk:r=>3+r*.85,exp:r=>12+r*9,gold:r=>1+(r-1)*.3,bossHp:1.65,bossAtk:1.2},
  boss:{dodge:7,edt:'phys',res:{phys:10,magic:10},
    trait:{id:'boss_aura',n:'อำนาจผู้ครองดินแดน',desc:'เริ่มต่อสู้พร้อมโล่ 6 และมีสกิลกวาดล้างทั้งปาร์ตี้',startBlock:6},
    mv:['atk','heavy','rend','burn','curse','rage','sweep','drain','guard']}},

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
 coin:{n:'ทอยหัวก้อย',cond:1,val:5,f:()=>({coin:1})},
 dice:{n:'ทอยเต๋า d20',cond:1,val:4,f:()=>({dc:12})}
},

/* dt ชนิดดาเมจของท่า, skill:1 = สกิลพิเศษของมอน (ต้องเคยโดนหรือ INT >= TUNE.intSense จึงอ่านเจตนาออก)
   aoe:1 = โจมตีทั้งปาร์ตี้, drain:0.5 = ดูดเลือดฟื้น HP ตนเอง */
MOVES:{
 atk:{lab:'โจมตี',w:38},
 heavy:{lab:'โจมตีหนัก',w:18,add:3,skill:1},
 guard:{lab:'ตั้งป้องกัน',w:12,block:5},
 bite:{lab:'กัดพิษ',w:22,skill:1,st:{poison:3}},
 rend:{lab:'ฉีกกระชาก',w:20,add:1,skill:1,st:{vulnerable:2}},
 burn:{lab:'พ่นไฟ',w:20,add:2,dt:'magic',skill:1,st:{burn:2}},
 curse:{lab:'สาปให้อ่อนแรง',w:18,nodmg:1,skill:1,st:{weak:3}},
 rage:{lab:'คำรามฮึกเหิม',w:15,nodmg:1,skill:1,self:{strong:3}},
 sweep:{lab:'กวาดล้าง',w:16,add:1,aoe:1,skill:1},
 drain:{lab:'ดูดพลังชีวิต',w:16,dt:'magic',drain:.5,skill:1},
 shock:{lab:'คลื่นกระแทก',w:14,add:1,dt:'magic',skill:1,st:{stun:1}}
},

/* trait = ความสามารถติดตัวของมอนในพื้นที่นั้น */
BIO:{
 forest:{dodge:6,edt:'phys',res:{phys:0,magic:10},n:'ป่า',hint:'ศัตรูคล่องตัว มีพิษ รางวัลปานกลาง',hp:.95,ab:0,g:[6,11],pot:.35,
  trait:{id:'shadow_hide',n:'พรางตัวในเงาไม้',desc:'หลบหลีกเก่ง และมักเปิดฉากด้วยพิษ'},mv:['atk','heavy','bite','guard']},
 cave:{dodge:8,edt:'phys',res:{phys:10,magic:0},n:'ถ้ำ',hint:'ศัตรูอึด มีคลื่นกระแทก รางวัลดี',hp:1.15,ab:0,g:[10,16],pot:.2,
  trait:{id:'echo_call',n:'คลื่นเสียงสะท้อน',desc:'มีโอกาสใช้คลื่นกระแทกทำให้มึนงง',startBlock:2},mv:['atk','heavy','curse','shock','guard']},
 mine:{dodge:0,edt:'phys',res:{phys:30,magic:-10},n:'เหมือง',hint:'ศัตรูเกราะหนา ต้านกายภาพ มีแร่และทองมาก',hp:1.05,ab:0,g:[13,21],pot:.15,
  trait:{id:'stone_shell',n:'เกราะศิลา',desc:'เริ่มต่อสู้พร้อมโล่ 4 และต้านกายภาพ 30%',startBlock:4},mv:['atk','heavy','rage','sweep','guard']},
 swamp:{dodge:0,edt:'phys',res:{phys:0,magic:0},n:'หนองน้ำ',hint:'ศัตรูอึด โต้กลับเป็นพิษ เจอยามาก',hp:1.15,ab:0,g:[7,13],pot:.5,
  trait:{id:'toxic_skin',n:'ผิวอาบพิษ',desc:'เมื่อโดนโจมตีกายภาพ มีโอกาส 25% ทำให้ผู้โจมตีติดพิษ',thornsPoison:.25},mv:['atk','bite','curse','drain','guard']},
 ruins:{dodge:7,edt:'magic',res:{phys:30,magic:-20},n:'ซากปรักหัก',hint:'ศัตรูใช้เวทย์แรงและดูดพลัง ได้ทองดี',hp:1.05,ab:1,g:[12,18],pot:.3,
  trait:{id:'cursed_ward',n:'อาคมต้องสาป',desc:'โจมตีเป็นเวทย์ และเริ่มต่อสู้พร้อมโล่ 3',startBlock:3},mv:['atk','rend','burn','drain','curse']}
},

/* แผนที่ 8 จุด: เริ่มจากหมู่บ้านเสมอ (1-1) -> เดินทางที่มีระยะทาง dist -> หมู่บ้าน -> บอส */
NODES:[
 {t:'village',shop:1,start:true},
 {t:'road',rate:1,dist:3,routes:['forest','cave','mine']},
 {t:'road',rate:2,dist:3,routes:['cave','swamp','ruins']},
 {t:'village',shop:1},
 {t:'road',rate:4,dist:4,routes:['mine','ruins','swamp']},
 {t:'road',rate:5,dist:4,routes:['forest','cave','ruins']},
 {t:'village',shop:2},
 {t:'road',rate:8,dist:2,boss:true}
],

EVENTS:[
 {title:'หีบเก่าข้างทาง',text:'หีบไม้ผุครึ่งหนึ่งโผล่พ้นพงหญ้า ดูเหมือนยังไม่เคยมีใครเปิด',opts:[
  {label:'งัดหีบ',check:{stat:'DEX',dc:19},ok:{gold:12},okTxt:'ล็อกเปิดออกเบา ๆ ข้างในมีเหรียญทอง',fail:{hp:-3},failTxt:'กับดักเข็มพิษดีดใส่มือทุกคน'},
  {label:'เดินผ่านไป',ok:{},okTxt:'ปาร์ตี้ไม่ยุ่งกับของแปลกปลอม'}]},
 {title:'สระน้ำใส',text:'น้ำในสระใสผิดปกติ แสงสะท้อนวิบวับ',opts:[
  {label:'ดื่มน้ำ',check:{stat:'WIS',dc:18},ok:{hp:4,sta:3},okTxt:'น้ำเย็นชื่นใจ ร่างกายสดชื่นขึ้น',fail:{st:{poison:3}},failTxt:'น้ำมีพิษอ่อน ๆ ทุกคนรู้สึกคลื่นไส้'},
  {label:'แค่เติมน้ำใส่ถุง',ok:{sta:2},okTxt:'พักหายใจเล็กน้อย'}]},
 {title:'พายุฝนกระหน่ำ',text:'ฟ้าครึ้มและฝนเทลงมาทันที ทางเดินกลายเป็นโคลน',opts:[
  {label:'หาที่หลบ',check:{stat:'DEX',dc:18},ok:{},okTxt:'ใต้โขดหินแห้งพอดี รอฝนซาได้สบาย',fail:{sta:-3,st:{slow:3}},failTxt:'หาที่หลบไม่ทัน เปียกและเหนื่อย ขาหนักอึ้ง'},
  {label:'ฝ่าฝนไปเลย',ok:{sta:-2},okTxt:'ฝ่าไปได้แต่หมดแรงไปบ้าง'}]},
 {title:'แท่นบูชาโบราณ',text:'แท่นหินปกคลุมด้วยมอส มีรอยสลักเรืองแสงจาง ๆ',opts:[
  {label:'อธิษฐาน',check:{stat:'INT',dc:21},ok:{st:{strong:4,regen:4}},okTxt:'พลังอุ่น ๆ ไหลเวียนทั่วร่าง',fail:{st:{weak:3}},failTxt:'รอยสลักดูดพลังไปชั่วขณะ'},
  {label:'ไม่แตะต้อง',ok:{},okTxt:'ปาร์ตี้เดินเลี่ยงไป'}]}
],

/* NPC ที่เจอระหว่างเดินทาง (คุยแบบพิมพ์โต้ตอบอิสระ) */
NPCS:[
 {name:'พ่อค้าพเนจร',role:'พ่อค้าลากเกวียน',greet:'เฮ้ นักเดินทาง! ค่ำนี้ทางข้างหน้าไม่ค่อยปลอดภัยนัก มีอะไรอยากถามหรือแลกเปลี่ยนไหม?'},
 {name:'พรานเฒ่า',role:'นักล่าเจ้าถิ่น',greet:'ชู่ว... เบาเสียงหน่อย แถวนี้มีรอยเท้ามอนสเตอร์เพิ่งผ่านไป พวกเจ้ากำลังจะไปไหนกัน?'},
 {name:'นักบวชหลงทาง',role:'ผู้แสวงบุญ',greet:'ขออภัยด้วย ข้าทำแผนที่หล่นหายไปตั้งแต่บ่าย พวกท่านพอจะคุยด้วยสักครู่ได้ไหม?'},
 {name:'โจรกลับใจ',role:'ชายสวมฮู้ดริมทาง',greet:'อย่าเพิ่งชักอาวุธ ข้าไม่ได้มาปล้น... แต่อยู่ที่ว่าพวกเจ้าจะพูดกับข้ายังไงน่ะนะ'}
],

SEEDS:{
 place:['เมืองใต้ทะเลทราย','ป่าไผ่หมอก','เกาะลอยฟ้า','เหมืองร้างกลางภูเขาไฟ','ตลาดมืดเมืองท่า','ทุ่งน้ำแข็งขั้วโลก','อารามบนหน้าผา','ป่าชายเลนยามค่ำ','ปราสาทจมน้ำ','สุสานในหุบเขาแดง','เมืองกลไกไอน้ำ','ทุ่งดอกไม้เวทมนตร์'],
 tone:['ลึกลับ','ตลกร้าย','เศร้าโศก','ผจญภัยสนุกสนาน','สยองขวัญเบา ๆ','มหากาพย์'],
 twist:['ผู้ครองดินแดนเป็นเด็กหลงทาง','ทุกคนในหมู่บ้านลืมชื่อตัวเอง','พระจันทร์หายไป','เสียงกลองดังจากใต้ดิน','ฤดูกาลกลับด้าน','ทุกคนคือสายลับ'],
 hook:['กิลด์นักผจญภัยติดประกาศว่าจ้างด่วน','กองคาราวานเสบียงหายสาบสูญกลางทาง','ผู้อาวุโสหมู่บ้านส่งจดหมายขอความช่วยเหลือ','ปาร์ตี้ติดค้างอยู่ในดินแดนเพราะเส้นทางถูกปิดตาย','คำสาปประหลาดเริ่มลามเข้าใกล้เมืองชายแดน','ของสำคัญประจำเมืองถูกขโมยไปเมื่อคืนก่อน']
},

SLOTS:[['weapon','อาวุธ'],['head','หมวก'],['body','ชุด/เกราะ/ผ้าคลุม'],['legs','กางเกง'],['feet','รองเท้า'],['acc1','ประดับ 1'],['acc2','ประดับ 2']],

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

RACES:{
 human:{name:'มนุษย์',desc:'ปรับตัวเก่ง สมดุลและอึดในการเดินทางไกล',bonus:{sta:2},ab:{name:'สู้ไม่ถอย',desc:'รวบรวมกำลังใจ ฟื้น HP',type:'heal',power:3,sc:{CON:.02},fx:{cd:2}}},
 dwarf:{name:'คนแคระ',desc:'ร่างกายแข็งแกร่ง ทนทานต่อการโจมตี',bonus:{hp:3,def:1},ab:{name:'ยืนหยัด',desc:'ตั้งหลักมั่น ได้โล่',type:'shield',power:4,sc:{CON:.03},fx:{cd:1}}},
 elf:{name:'เอลฟ์',desc:'ว่องไว ปราดเปรียว และแม่นยำ',bonus:{sta:1,DEX:1},ab:{name:'ก้าวพริ้ว',desc:'ก้าวเบา ๆ จนจดจ่อและได้โล่เล็กน้อย',type:'shield',power:2,sc:{DEX:.02},st:'focus',fx:{cd:1}}},
 gnome:{name:'โนม',desc:'ฉลาดหลักแหลม ถนัดเวทมนตร์และช่างสังเกต',bonus:{INT:1,WIS:1,mdef:1},ab:{name:'ตาเห็นจุดอ่อน',desc:'จับจุดอ่อนศัตรูให้เปราะบาง',type:'damage',dt:'magic',power:2,sc:{INT:.03},st:'vulnerable',fx:{cd:1}}},
 beastkin:{name:'เผ่าครึ่งสัตว์',desc:'พละกำลังสูงและมีสัญชาตญาณนักล่า',bonus:{hp:2,STR:1},ab:{name:'คำรามป่า',desc:'คำรามจนศัตรูอ่อนแรง',type:'damage',dt:'phys',power:4,sc:{STR:.03},st:'weak',fx:{cd:1}}},
 halfling:{name:'ฮาล์ฟลิง',desc:'ตัวเล็ก คล่องตัว และโชคดีเป็นพิเศษ',bonus:{DEX:1,CHA:1},ab:{name:'ไหวตัวทัน',desc:'หลบจังหวะฉับไว ได้โล่และจดจ่อ',type:'shield',power:2,sc:{CHA:.02,DEX:.02},st:'focus',fx:{cd:1}}}
},

PASSIVE:{base:2,
 keys:{hp:{n:'HP',c:.5,max:4},sta:{n:'สตามินา',c:.5,max:3},def:{n:'ป้องกันกายภาพ',c:1,max:2},mdef:{n:'ป้องกันเวทย์',c:1,max:2},atk:{n:'โจมตีธรรมดา',c:1,max:2},
  STR:{n:'STR',c:1,max:3},DEX:{n:'DEX',c:1,max:3},CON:{n:'CON',c:1,max:3},INT:{n:'INT',c:1,max:3},WIS:{n:'WIS',c:1,max:3},CHA:{n:'CHA',c:1,max:3}},
 fallback:[
  {name:'ใจเด็ดแต่ร่างกายบอบบาง',desc:'ความมุ่งมั่นสูงแต่ร่างกายไม่แข็งแรงนัก',pb:{WIS:2,hp:-2}},
  {name:'ชำนาญทางแต่ขี้เซา',desc:'เดินทางเก่งแต่ล้าง่าย',pb:{DEX:2,sta:-1}},
  {name:'ความทรงจำเลือนราง',desc:'ร่างกายจดจำได้ดีกว่าสมอง',pb:{STR:1,INT:-1}},
  {name:'ผู้รอดชีวิตจอมดื้อ',desc:'อึดทนผิดมนุษย์ แต่พูดไม่เข้าหู',pb:{hp:3,CHA:-1}}]},

RANDOM_INTRO:[
 'เติบโตมาในหมู่บ้านเล็ก ๆ ริมทาง ออกเดินทางเพราะอยากพิสูจน์ตัวเอง',
 'เคยเป็นลูกจ้างในกองคาราวานที่ถูกปล้น รอดมาได้เพียงลำพัง',
 'ได้รับจดหมายปริศนาให้ไปยังดินแดนแห่งนี้ โดยไม่รู้ว่าใครส่งมา',
 'หนีจากอดีตบางอย่างที่ไม่อยากพูดถึง และหวังจะเริ่มต้นใหม่'],

DER:{hpBase:4,hpPerLv:3,hpPerCon:.6,staBase:8,staPerCon:.2,staPerLv:.34,
 physBase:.25,pdef:.25,mdef:.25,defCap:60,
 crit:.5,critLuck:1,critCap:75,critDmg:150,critDmgDex:1,
 luck:.5,skill:.5,heal:1,res:1.2,resCap:60,disc:1,discCap:30,goldLuck:1},

STAT_HINT:{STR:'ดาเมจต้นกายภาพ +0.25/แต้ม · ป้องกันกายภาพ +0.25%/แต้ม',DEX:'คริเรท +0.5%/แต้ม · คริเดม +1%/แต้ม · ออกสกิลก่อน',CON:'HP +0.6/แต้ม · สตามินา +0.2/แต้ม',
 INT:'ดาเมจสกิลเวทย์ +0.5%/แต้ม · ป้องกันเวทย์ +0.25%/แต้ม',WIS:'ฟื้นฟู/โล่ +1%/แต้ม · ต้านสถานะ 1.2%/แต้ม',CHA:'ส่วนลดร้านค้า 1%/แต้ม · โชค +0.5/แต้ม (1 โชค = คริเรท +1%)'}
};