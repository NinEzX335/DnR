/* ===== DnR ชีทข้อมูลเกม =====
   เพิ่ม/แก้รายการในนี้ได้เลย ไม่ต้องแตะโค้ดเกม (วางไฟล์นี้ไว้โฟลเดอร์เดียวกับ dnr_prototype.html)
   - STATUS    สถานะบัฟ/ดีบัฟ  (AI เลือกใช้ในความสามารถผู้เล่นได้จากรายการนี้อัตโนมัติ)
   - DRAWBACKS ชนิดข้อเสียของสกิล f(dp) = ผลลัพธ์ตามค่าข้อเสีย (AI เลือกชนิดให้เข้ากับคำบรรยาย)
   - SEEDS สุ่มแรงบันดาลใจธีม  - EQUIP อุปกรณ์ (ร้านค้า/ของเริ่มต้น)  - CLASSES/RACES ทักษะและของเริ่มต้นของคลาส/เผ่า
   - MOVES     ท่าของศัตรู   - BIO เส้นทาง/พื้นที่   - NODES แผนที่แต่ละบท   - EVENTS เหตุการณ์สุ่มระหว่างทาง
   ฟิลด์ของ STATUS: n ชื่อ, k buff|debuff, dur จำนวนเทิร์น, cost แต้มงบพลังที่กิน,
     dot ดาเมจ/เทิร์น, regen ฟื้นHP/เทิร์น, dmgDealt ดาเมจที่ทำ(+/-), dmgTaken ดาเมจที่รับ(+/-), hitMod ทอยโจมตี(+/-), skip ข้ามตา */
window.DNR_DATA={
TUNE:{potHeal:6,potSta:4,potCost:8,restCost:5,fleeDC:12,hitDC:8,staAtk:2,staAbl:3,guardSta:2,eHit:5,eventP:.45,
  multiHit:n=>1+Math.floor((n-1)/2), // ศัตรูโจมตีกี่ครั้งต่อท่า ตามจำนวนผู้เล่น
  boss:{dodge:7,hp:32,hpPer:14,atk:5,mv:['atk','heavy','rend','burn','curse','rage','guard']}},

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

/* lab ชื่อท่า, w น้ำหนักสุ่ม, add ดาเมจเพิ่ม, block โล่, st สถานะที่ติดเป้าหมาย, self สถานะที่ติดตัวเอง, nodmg ไม่ทำดาเมจ */
MOVES:{
 atk:{lab:'โจมตี',w:50},
 heavy:{lab:'โจมตีหนัก',w:20,add:3},
 guard:{lab:'ตั้งป้องกัน',w:10,block:4},
 bite:{lab:'กัดพิษ',w:25,st:{poison:3}},
 rend:{lab:'ฉีกกระชาก',w:20,add:1,st:{vulnerable:2}},
 burn:{lab:'พ่นไฟ',w:20,add:1,st:{burn:2}},
 curse:{lab:'สาปให้อ่อนแรง',w:20,nodmg:1,st:{weak:3}},
 rage:{lab:'คำรามฮึกเหิม',w:15,nodmg:1,self:{strong:3}}
},

/* hp ตัวคูณเลือดศัตรู, ab ค่าโจมตีเพิ่ม, g ช่วงทองรางวัล, pot โอกาสได้ยา, mv ท่าที่ศัตรูพื้นที่นี้ใช้ */
BIO:{
 forest:{dodge:6,n:'ป่า',hint:'ศัตรูเบา รางวัลน้อย เจอยาบ้าง',hp:.9,ab:0,g:[4,9],pot:.35,mv:['atk','heavy','bite','guard']},
 cave:{dodge:9,n:'ถ้ำ',hint:'ศัตรูอึด รางวัลดี',hp:1.2,ab:0,g:[10,16],pot:.2,mv:['atk','heavy','curse','guard']},
 mine:{dodge:0,n:'เหมือง',hint:'มีแร่และทอง ศัตรูธรรมดา',hp:1,ab:0,g:[12,20],pot:.1,mv:['atk','heavy','rage','guard']},
 swamp:{dodge:0,n:'หนองน้ำ',hint:'ศัตรูอึด เจอยามาก',hp:1.15,ab:0,g:[6,12],pot:.5,mv:['atk','bite','curse','guard']},
 ruins:{dodge:7,n:'ซากปรักหัก',hint:'ศัตรูตีแรง ได้ทองดี',hp:1,ab:1,g:[10,16],pot:.3,mv:['atk','rend','burn','curse']}
},

/* allow = การกระทำที่โหวตได้ในบทนั้น (ที่เหลือจะถูกล็อก) routes = เส้นทางที่เลือกได้ boss = ห้องบอส */
NODES:[
 {t:'road',routes:['forest','cave','mine'],allow:['walk','look','item','talk']},
 {t:'road',routes:['cave','swamp','ruins'],allow:['walk','look','item','talk']},
 {t:'village',shop:1},
 {t:'road',routes:['mine','ruins','swamp'],allow:['walk','look','item','talk']},
 {t:'road',routes:['forest','cave','ruins'],allow:['walk','look','item','talk']},
 {t:'village',shop:2},
 {t:'road',boss:true,allow:['walk','look','item']}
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
 twist:['ผู้ครองดินแดนเป็นเด็กหลงทาง','ทุกคนในหมู่บ้านลืมชื่อตัวเอง','พระจันทร์หายไป','เสียงกลองดังจากใต้ดิน','ฤดูกาลกลับด้าน','ทุกคนคือสายลับ']
},

/* ช่องอุปกรณ์ (acc = ประดับ ใส่ได้ 2 ช่อง) */
SLOTS:[['weapon','อาวุธ'],['head','หมวก'],['body','ชุด/เกราะ/ผ้าคลุม'],['legs','กางเกง'],['feet','รองเท้า'],['acc1','ประดับ 1'],['acc2','ประดับ 2']],

/* s ช่อง(weapon|head|body|legs|feet|acc) tier ระดับร้าน(0=ของเริ่มต้น ไม่ขาย) cost ราคา
   atk โจมตีธรรมดา+ by ค่าที่ใช้คิดดาเมจ def เกราะ(ลดดาเมจ=def/2) hp sta และค่าสถานะ STR DEX CON INT WIS CHA (+/-) */
EQUIP:{
 sword:{n:'ดาบสั้น',s:'weapon',tier:0,atk:1,by:'STR'},
 staff:{n:'ไม้เท้าเวท',s:'weapon',tier:0,atk:1,by:'INT'},
 bow:{n:'ธนูสั้น',s:'weapon',tier:0,atk:1,by:'DEX'},
 mace:{n:'กระบองศักดิ์สิทธิ์',s:'weapon',tier:0,atk:1,by:'WIS'},
 dagger:{n:'กริช',s:'weapon',tier:0,atk:1,by:'DEX'},
 leather:{n:'เกราะหนัง',s:'body',tier:0,def:1},
 robe:{n:'ผ้าคลุมเวท',s:'body',tier:0,sta:2},
 boots:{n:'รองเท้าเดินทาง',s:'feet',tier:0,sta:1},
 longsword:{n:'ดาบยาว',s:'weapon',tier:1,cost:30,atk:3,by:'STR'},
 crystalstaff:{n:'ไม้เท้าผลึก',s:'weapon',tier:1,cost:30,atk:3,by:'INT'},
 longbow:{n:'ธนูยาว',s:'weapon',tier:1,cost:30,atk:3,by:'DEX'},
 holymace:{n:'คทาแสง',s:'weapon',tier:1,cost:30,atk:3,by:'WIS'},
 warhammer:{n:'ค้อนศึก',s:'weapon',tier:2,cost:46,atk:5,by:'STR'},
 rapier:{n:'เรเปียร์',s:'weapon',tier:2,cost:46,atk:5,by:'DEX'},
 arcstaff:{n:'ไม้เท้าอาคม',s:'weapon',tier:2,cost:46,atk:5,by:'INT'},
 cap:{n:'หมวกหนัง',s:'head',tier:1,cost:12,def:1},
 hood:{n:'ฮู้ดนักเวท',s:'head',tier:1,cost:14,INT:1,sta:1},
 helm:{n:'หมวกเหล็ก',s:'head',tier:2,cost:26,def:2,hp:2},
 mail:{n:'เกราะโซ่',s:'body',tier:1,cost:32,def:3,hp:2},
 cloak:{n:'ผ้าคลุมเงา',s:'body',tier:1,cost:28,def:1,DEX:1},
 plate:{n:'เกราะแผ่น',s:'body',tier:2,cost:52,def:5,hp:3},
 trousers:{n:'กางเกงหนัง',s:'legs',tier:1,cost:12,def:1},
 greaves:{n:'เกราะขา',s:'legs',tier:2,cost:26,def:2,hp:2},
 swiftboots:{n:'รองเท้าว่องไว',s:'feet',tier:1,cost:22,DEX:1,sta:1},
 ironboots:{n:'รองเท้าเหล็ก',s:'feet',tier:2,cost:26,def:2},
 charm:{n:'เครื่องรางสุขภาพ',s:'acc',tier:1,cost:16,hp:3},
 ring:{n:'แหวนพลัง',s:'acc',tier:1,cost:20,STR:1},
 amulet:{n:'สร้อยปัญญา',s:'acc',tier:2,cost:30,INT:1,WIS:1},
 vigor:{n:'ตราแห่งความอึด',s:'acc',tier:2,cost:28,sta:2,hp:2}
},

/* ทักษะประจำคลาส (arch ที่ AI เลือกให้คลาสของธีมนั้น) gear = ของเริ่มต้น
   ab: type damage|heal|shield, power, st สถานะ, fx เงื่อนไข/ข้อเสีย {cd,sta,coin,dc,hp,...} */
CLASSES:{
 warrior:{gear:{weapon:'sword',body:'leather',feet:'boots'},ab:{name:'ฟาดสะท้านพื้น',desc:'ฟาดอาวุธใส่ศัตรูจนเปราะบาง',type:'damage',power:5,st:'vulnerable',fx:{cd:1}}},
 mage:{gear:{weapon:'staff',body:'robe',feet:'boots'},ab:{name:'ลูกไฟ',desc:'ร่ายเวทไฟแรง แต่ต้องลุ้นว่าเวทจะติด',type:'damage',power:8,st:'burn',fx:{coin:1}}},
 ranger:{gear:{weapon:'bow',body:'leather',feet:'boots'},ab:{name:'ยิงเล็งขา',desc:'ยิงขาศัตรูให้เคลื่อนที่ช้าลง',type:'damage',power:5,st:'slow',fx:{cd:1}}},
 healer:{gear:{weapon:'mace',body:'robe',feet:'boots'},ab:{name:'แสงฟื้นฟู',desc:'ฟื้น HP ให้คนที่เจ็บที่สุดและติดสถานะฟื้นฟู',type:'heal',power:6,st:'regen',fx:{cd:1}}},
 rogue:{gear:{weapon:'dagger',body:'leather',feet:'boots'},ab:{name:'แทงจุดตาย',desc:'แทงแรงมาก แต่ต้องทอย d20 ให้ถึง 12',type:'damage',power:9,fx:{dc:12}}}
},

/* ทักษะประจำเผ่า bonus = โบนัสถาวร (hp sta def atk หรือค่าสถานะ) */
RACES:{
 adaptable:{bonus:{sta:2},ab:{name:'สู้ไม่ถอย',desc:'รวบรวมกำลังใจ ฟื้น HP',type:'heal',power:3,fx:{cd:2}}},
 sturdy:{bonus:{hp:3,def:1},ab:{name:'ยืนหยัด',desc:'ตั้งหลักมั่น ได้โล่',type:'shield',power:4,fx:{cd:1}}},
 swift:{bonus:{sta:1,DEX:1},ab:{name:'ก้าวพริ้ว',desc:'ก้าวเบา ๆ จนจดจ่อและได้โล่เล็กน้อย',type:'shield',power:2,st:'focus',fx:{cd:1}}},
 keen:{bonus:{INT:1,WIS:1},ab:{name:'ตาเห็นจุดอ่อน',desc:'จับจุดอ่อนศัตรูให้เปราะบาง',type:'damage',power:2,st:'vulnerable',fx:{cd:1}}},
 beast:{bonus:{hp:2,STR:1},ab:{name:'คำรามป่า',desc:'คำรามจนศัตรูอ่อนแรง',type:'damage',power:4,st:'weak',fx:{cd:1}}}
},

/* พาสซีฟที่ AI สร้างจากบทนำ: ข้อดีรวม (ถ่วงด้วย c) ต้องไม่เกิน base + ข้อเสียรวม max = ค่าสูงสุดต่อ key */
PASSIVE:{base:2,
 keys:{hp:{n:'HP',c:.5,max:4},sta:{n:'สตามินา',c:.5,max:3},def:{n:'เกราะ',c:1,max:2},atk:{n:'โจมตีธรรมดา',c:1,max:2},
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
 'หนีจากอดีตบางอย่างที่ไม่อยากพูดถึง และหวังจะเริ่มต้นใหม่']
};
