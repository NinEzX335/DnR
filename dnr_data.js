/* ===== DnR ชีทข้อมูลเกม =====
   เพิ่ม/แก้รายการในนี้ได้เลย ไม่ต้องแตะโค้ดเกม (วางไฟล์นี้ไว้โฟลเดอร์เดียวกับ dnr_prototype.html)
   - STATUS    สถานะบัฟ/ดีบัฟ  (AI เลือกใช้ในความสามารถผู้เล่นได้จากรายการนี้อัตโนมัติ)
   - DRAWBACKS ชนิดข้อเสียของสกิล f(dp) = ผลลัพธ์ตามค่าข้อเสีย (AI เลือกชนิดให้เข้ากับคำบรรยาย)
   - MOVES     ท่าของศัตรู   - BIO เส้นทาง/พื้นที่   - NODES แผนที่แต่ละบท   - EVENTS เหตุการณ์สุ่มระหว่างทาง
   ฟิลด์ของ STATUS: n ชื่อ, k buff|debuff, dur จำนวนเทิร์น, cost แต้มงบพลังที่กิน,
     dot ดาเมจ/เทิร์น, regen ฟื้นHP/เทิร์น, dmgDealt ดาเมจที่ทำ(+/-), dmgTaken ดาเมจที่รับ(+/-), hitMod ทอยโจมตี(+/-), skip ข้ามตา */
window.DNR_DATA={
TUNE:{potHeal:6,potSta:4,potCost:8,restCost:5,fleeDC:12,hitDC:8,staAtk:2,staAbl:3,guardSta:2,eHit:5,eventP:.45,
  multiHit:n=>1+Math.floor((n-1)/2), // ศัตรูโจมตีกี่ครั้งต่อท่า ตามจำนวนผู้เล่น
  boss:{hp:30,hpPer:14,atk:5,mv:['atk','heavy','rend','burn','curse','rage','guard']}},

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
 stun:{n:'มึนงง',min:5,fb:'weak',f:dp=>({self:{stun:1}})}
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
 forest:{n:'ป่า',hint:'ศัตรูเบา รางวัลน้อย เจอยาบ้าง',hp:.9,ab:0,g:[4,9],pot:.35,mv:['atk','heavy','bite','guard']},
 cave:{n:'ถ้ำ',hint:'ศัตรูอึด รางวัลดี',hp:1.2,ab:0,g:[10,16],pot:.2,mv:['atk','heavy','curse','guard']},
 mine:{n:'เหมือง',hint:'มีแร่และทอง ศัตรูธรรมดา',hp:1,ab:0,g:[12,20],pot:.1,mv:['atk','heavy','rage','guard']},
 swamp:{n:'หนองน้ำ',hint:'ศัตรูอึด เจอยามาก',hp:1.15,ab:0,g:[6,12],pot:.5,mv:['atk','bite','curse','guard']},
 ruins:{n:'ซากปรักหัก',hint:'ศัตรูตีแรง ได้ทองดี',hp:1,ab:1,g:[10,16],pot:.3,mv:['atk','rend','burn','curse']}
},

/* allow = การกระทำที่โหวตได้ในบทนั้น (ที่เหลือจะถูกล็อก) routes = เส้นทางที่เลือกได้ boss = ห้องบอส */
NODES:[
 {t:'road',routes:['forest','cave','mine'],allow:['walk','look','item','talk']},
 {t:'road',routes:['cave','swamp','ruins'],allow:['walk','look','item','talk']},
 {t:'village'},
 {t:'road',routes:['mine','ruins','swamp'],allow:['walk','look','item','talk']},
 {t:'road',routes:['forest','cave','ruins'],allow:['walk','look','item','talk']},
 {t:'village'},
 {t:'road',boss:true,allow:['walk','look','item']}
],

/* opts: label, check{stat,dc} (ไม่มี=สำเร็จเสมอ), need{gold}, ok/fail = ผลลัพธ์ {gold,pots,hp,sta,st:{สถานะ:เทิร์น}} ของทั้งปาร์ตี้, okTxt/failTxt ข้อความ
   ตัวเลือกแรก (index 0) ต้องไม่มี need */
EVENTS:[
 {title:'หีบเก่าข้างทาง',text:'หีบไม้ผุครึ่งหนึ่งโผล่พ้นพงหญ้า ดูเหมือนยังไม่เคยมีใครเปิด',opts:[
  {label:'งัดหีบ',check:{stat:'DEX',dc:12},ok:{gold:12},okTxt:'ล็อกเปิดออกเบา ๆ ข้างในมีเหรียญทอง',fail:{hp:-3},failTxt:'กับดักเข็มพิษดีดใส่มือทุกคน'},
  {label:'เดินผ่านไป',ok:{},okTxt:'ปาร์ตี้ไม่ยุ่งกับของแปลกปลอม'}]},
 {title:'พ่อค้าเร่',text:'พ่อค้าแก่ลากเกวียนยาเก่า ๆ ยิ้มกว้างเรียกให้แวะ',opts:[
  {label:'เดินผ่านไป',ok:{},okTxt:'ปาร์ตี้โบกมือลา'},
  {label:'ซื้อยา 1 ขวด (8 ทอง)',need:{gold:8},ok:{gold:-8,pots:1},okTxt:'ได้ยามา 1 ขวด'}]},
 {title:'สระน้ำใส',text:'น้ำในสระใสผิดปกติ แสงสะท้อนวิบวับ',opts:[
  {label:'ดื่มน้ำ',check:{stat:'WIS',dc:11},ok:{hp:4,sta:3},okTxt:'น้ำเย็นชื่นใจ ร่างกายสดชื่นขึ้น',fail:{st:{poison:3}},failTxt:'น้ำมีพิษอ่อน ๆ ทุกคนรู้สึกคลื่นไส้'},
  {label:'แค่เติมน้ำใส่ถุง',ok:{sta:2},okTxt:'พักหายใจเล็กน้อย'}]},
 {title:'นักเดินทางบาดเจ็บ',text:'ชายคนหนึ่งนั่งพิงต้นไม้ ขาเปื้อนเลือด ร้องขอความช่วยเหลือ',opts:[
  {label:'เข้าช่วยเหลือ',check:{stat:'CHA',dc:11},ok:{gold:6,st:{focus:4}},okTxt:'เขาขอบคุณและมอบทองกับคำแนะนำให้ จิตใจแจ่มใส',fail:{sta:-2},failTxt:'ช่วยไม่ทันท่วงที ทุกคนเหนื่อยไปเปล่า ๆ'},
  {label:'เดินผ่านไป',ok:{},okTxt:'ปาร์ตี้เดินต่อโดยไม่หันกลับมอง'}]},
 {title:'พายุฝนกระหน่ำ',text:'ฟ้าครึ้มและฝนเทลงมาทันที ทางเดินกลายเป็นโคลน',opts:[
  {label:'หาที่หลบ',check:{stat:'DEX',dc:11},ok:{},okTxt:'ใต้โขดหินแห้งพอดี รอฝนซาได้สบาย',fail:{sta:-3,st:{slow:3}},failTxt:'หาที่หลบไม่ทัน เปียกและเหนื่อย ขาหนักอึ้ง'},
  {label:'ฝ่าฝนไปเลย',ok:{sta:-2},okTxt:'ฝ่าไปได้แต่หมดแรงไปบ้าง'}]},
 {title:'แท่นบูชาโบราณ',text:'แท่นหินปกคลุมด้วยมอส มีรอยสลักเรืองแสงจาง ๆ',opts:[
  {label:'อธิษฐาน',check:{stat:'INT',dc:13},ok:{st:{strong:4,regen:4}},okTxt:'พลังอุ่น ๆ ไหลเวียนทั่วร่าง',fail:{st:{weak:3}},failTxt:'รอยสลักดูดพลังไปชั่วขณะ'},
  {label:'ไม่แตะต้อง',ok:{},okTxt:'ปาร์ตี้เดินเลี่ยงไป'}]}
]
};
