/* ===== DnR ชีทข้อมูลเกม v8 (6 ธาตุ + Break + ปฏิกิริยาธาตุสไตล์ Genshin) =====
   - ELEM      6 ธาตุพื้นฐาน (ดิน น้ำ ลม ไฟ แสง มืด) พร้อมสีและไอคอน
   - REACTIONS ปฏิกิริยาธาตุเมื่อตีผสม 2 ธาตุบนเป้าหมายเดียว
   - BIO       เพิ่ม weak (จุดอ่อนธาตุของมอนในพื้นที่) และ tough (เกจเกราะ Toughness) */
window.DNR_DATA={
TUNE:{potHeal:7,potSta:5,potMp:10,potCost:8,restCost:5,campCost:12,churchRevive:20,reviveCost:45,fleeDC:12,hitDC:8,staAtk:1,staAbl:2,guardBlock:10,guardSta:2,chargeSta:5,chargeMp:5,nonMpRegen:2,eHit:6,
  classPick:7, intSense:16, weakSense:12,
  travelMin:45, exploreMin:30, nightStart:18, nightEnd:6,
  nightHp:1.15, nightAtk:1.2, nightDc:2, campAmbushDay:.20, campAmbushNight:.45, guardDrop:.15,
  multiHit:()=>1,
  partyHp:n=>[0,.52,1.20,1.88,2.84,3.86][n]||1,
  partyAtk:n=>[0,.73,1.02,1.19,1.40,1.59][n]||1,
  maxLv:99, maxSkills:5, maxRelics:3, bookDrop:.14, matDrop:.75, expNeed:lv=>Math.round(15+lv*lv*2+lv*8), evDcStep:1.3, farmMax:3, scUnit:.012,
  MON:{hp:r=>15+r*7.1,atk:r=>3.4+r*1.02,exp:r=>12+r*9,gold:r=>1+(r-1)*.3,bossHp:2.15,bossAtk:1.28,bossPartyHp:n=>[1,1,1,1.10,1.18,1.28][n]||1,bossPartyAtk:n=>[1,1,1,1.07,1.12,1.15][n]||1},
  boss:{dodge:8,spd:30,tough:10,weak:['light','fire'],edt:'phys',res:{phys:15,magic:15},
    trait:{id:'boss_aura',n:'อาณาเขตจักรพรรดิ',desc:'เริ่มต่อสู้พร้อมโล่ 8 และมีเมคานิกเฉพาะตัวสุดโหดประจำบอส',startBlock:8},
    mv:['atk','heavy','rend','burn','curse','rage','sweep','drain','guard']}},

/* เมคานิกเฉพาะตัวของบอส (6 รูปแบบไม่ซ้ำ — AI สามารถตั้งชื่อและปรับคำอธิบายให้เข้ากับบอสแต่ละรอบ) */
BOSS_MECHS:[
  {id:'phase_enrage',ic:'🔥',n:'ปลุกพลังเฟส 2',desc:'เมื่อ HP ต่ำกว่า 50% จะล้างดีบัฟทั้งหมด กางโล่ +12 และเพิ่ม ATK +30% / SPD +6 ตลอดการต่อสู้'},
  {id:'elem_shift',ic:'🌀',n:'เกราะสลับธาตุ',desc:'ทุก 2 เทิร์นจะสลับจุดอ่อนธาตุใหม่ 2 ธาตุ พร้อมลดดาเมจจากธาตุที่ไม่ใช่จุดอ่อน 35%'},
  {id:'charge_nuke',ic:'☄️',n:'ชาร์จมหาเวทล้างกระดาน',desc:'ทุก 3 เทิร์นจะประกาศชาร์จท่าไม้ตาย! หากไม่ทำ Break ให้ทันก่อนเทิร์นถัดไป จะยิงท่าหมู่สุดแรงใส่ทั้งปาร์ตี้'},
  {id:'summon_adds',ic:'👥',n:'อัญเชิญองครักษ์',desc:'เมื่อ HP ต่ำกว่า 75% หรือทุก 4 เทิร์น จะอัญเชิญลูกน้องลงสนาม และระหว่างที่มีลูกน้อง บอสจะรับดาเมจลดลง 35%'},
  {id:'curse_drain',ic:'🩸',n:'คำสาปสูบวิญญาณ',desc:'ทุกจบเทิร์น บอสจะดูดเลือด +4 HP ต่อทุกสถานะดีบัฟที่ติดอยู่บนตัวปาร์ตี้ และสุ่มสาปผู้เล่น 1 คน'},
  {id:'counter_stance',ic:'🪞',n:'ท่วงท่าสวนกลับ',desc:'ทุก 3 เทิร์นจะกางม่านสะท้อน 1 เทิร์น ใครโจมตีกายภาพใส่จะโดนสวนกลับทันที (ต้องใช้เวทย์ บัฟ หรือ Break แทน)'}
],

/* Boss UNIQUE Skill สำเร็จรูป (อย่างน้อย 6 รูปแบบที่ใช้ 11 กลไกอนิเมะ — AI สามารถแต่งชื่อ/ธีมให้เข้ากับบอสแต่ละตัว) */
BOSS_UNIQUE_SKILLS:[
  {id:'boss_domain',kind:'domain',ic:'🌐',name:'อาณาเขตจักรพรรดิเพลิงทมิฬ',desc:'กางอาณาเขตฝ่ายบอส 3 เทิร์น (เพิ่มดาเมจบอส +3, โจมตีแม่นยำแน่ชัด, เผาปาร์ตี้ทุกจบเทิร์น) พร้อมปลดปล่อยคลื่นธาตุใส่ทั้งปาร์ตี้',el:'fire',col:'#ff5a3c',cd:4,domain:{name:'อาณาเขตเพลิงทมิฬ',dur:3,el:'fire',sureHit:true,dmgBonus:3,dot:3,col:'#ff5a3c'}},
  {id:'boss_dispel_link',kind:'dispel_link',ic:'⛓️',name:'คลื่นลบล้างและโซ่ตรวนชะตา',desc:'ลบล้างโล่และบัฟทั้งหมดของปาร์ตี้ทันที พร้อมผนึกโซ่เชื่อมชะตา (ดาเมจชิ่ง 35%) และทำให้เปราะบาง 2 เทิร์น',el:'dark',col:'#b980ff',cd:4},
  {id:'boss_summon',kind:'summon',ic:'👻',name:'อัญเชิญร่างอวตารเงา',desc:'อัญเชิญร่างอวตารเงาลงสนาม 3 เทิร์น (ช่วยโจมตีซ้ำทุกจบเทิร์น) พร้อมกางโล่ปราการหนาให้บอส',el:'dark',col:'#9b7bff',cd:4,summon:{name:'ร่างอวตารเงา',dur:3,act:'atk',power:6,el:'dark'}},
  {id:'boss_guts',kind:'guts',ic:'🔥',name:'เจตจำนงอมตะ เฟส 2',desc:'ปลุกพลังกัดฟันกันตาย (รอดตาย HP 1 ครั้งแรกแล้วฟื้น HP 25% + คลั่งโจมตีแรงขึ้น + ทะลวงเกราะ) พร้อมฟาดฟันเป้าหมายทันที',el:'fire',col:'#ffaa33',cd:4},
  {id:'boss_counter_exec',kind:'counter_exec',ic:'⚔️',name:'ท่วงท่าสวนกลับและคมดาบประหาร',desc:'ตั้งท่าสวนกลับ 1 เทิร์น (ลดดาเมจ 40% และสวนกลับทันที) พร้อมปลดปล่อยท่าประหารใส่ผู้เล่นเลือดน้อยที่สุด (×1.7 ถ้า HP ≤ 35%)',el:'wind',col:'#ff7a59',cd:3},
  {id:'boss_abyss_domain',kind:'abyss_domain',ic:'🌑',name:'อาณาเขตสุญญากาศกลืนวิญญาณ',desc:'กางอาณาเขตความมืด 3 เทิร์น (ดูดพลังชีวิตทั้งปาร์ตี้ทุกจบเทิร์น) พร้อมสูบเลือดฟื้นฟูบอสและสาปให้อ่อนแรง',el:'dark',col:'#a66bff',cd:4,domain:{name:'อาณาเขตสุญญากาศ',dur:3,el:'dark',sureHit:true,dmgBonus:2,dot:3,col:'#a66bff'}},
  {id:'boss_chain_break',kind:'dispel_exec',ic:'⚡',name:'อัสนีทลายเกราะพิพากษา',desc:'ลบล้างโล่และบัฟของเป้าหมายหลักทั้งหมด แล้วฟาดสายฟ้าทะลวงเกราะใส่เป้าหมายที่ HP ต่ำ (×1.7 ถ้า HP ≤ 35%)',el:'light',col:'#ffd066',cd:3}
],

/* 6 ธาตุพื้นฐาน */
ELEM:{
 earth:{n:'ดิน',ic:'🪨',col:'#d4a359'},
 water:{n:'น้ำ',ic:'💧',col:'#4ec2ff'},
 wind:{n:'ลม',ic:'🍃',col:'#5ce6a0'},
 fire:{n:'ไฟ',ic:'🔥',col:'#ff6b4a'},
 light:{n:'แสง',ic:'✨',col:'#ffe066'},
 dark:{n:'มืด',ic:'🌑',col:'#b980ff'}
},

/* ปฏิกิริยาธาตุครบทั้ง 15 คู่ (คีย์เรียงตามตัวอักษร a+b · รองรับแสงและมืดครบทุกคู่) */
REACTIONS:{
 'fire+water':{n:'ระเหย!',col:'#ff9d66',mult:1.45,st:'slow',desc:'ดาเมจ ×1.45 และไอน้ำทำให้ช้าลง'},
 'fire+wind':{n:'โหมเพลิง!',col:'#ff7a45',aoeSplash:.6,st:'burn',desc:'ไฟลุกลามใส่ศัตรูทุกตัว + ติดไหม้'},
 'earth+fire':{n:'หลอมละลาย!',col:'#ffaa33',shred:1,st:'vulnerable',desc:'ทำลายโล่ทั้งหมด + ติดเปราะบาง'},
 'earth+water':{n:'โคลนดูด!',col:'#6ec4a8',tough:3,st:'slow',desc:'ลด Toughness เพิ่ม (-3) + ติดช้าลง'},
 'water+wind':{n:'พายุฝน!',col:'#66e0ff',aoeSplash:.45,st:'vulnerable',desc:'กระจายดาเมจ + เปราะบางทุกตัว'},
 'earth+wind':{n:'พายุทราย!',col:'#d9c878',bonus:5,st:'slow',desc:'โบนัสดาเมจ +5 + ลดความแม่นยำ'},
 'dark+light':{n:'สุริยุปราคา!',col:'#ffe699',shred:1,trueDmg:9,tough:3,desc:'เจาะเกราะทำลายโล่ทั้งหมด + ดาเมจจริง +9 และลด Toughness -3!'},
 'fire+light':{n:'แผดเผาศักดิ์สิทธิ์!',col:'#ffd666',mult:1.4,st:'burn',desc:'แสงแผดเผา ดาเมจ ×1.4 + ติดไหม้'},
 'light+water':{n:'ชำระล้าง!',col:'#99f0ff',bonus:5,shred:1,desc:'แสงชำระล้างทำลายโล่ทั้งหมด + โบนัสดาเมจ +5'},
 'light+wind':{n:'ลำแสงวายุ!',col:'#c9ff99',aoeSplash:.5,st:'vulnerable',desc:'กระจายคลื่นแสงใส่ศัตรูทุกตัว + ติดเปราะบาง'},
 'earth+light':{n:'ผลึกเจิดจรัส!',col:'#f5e28a',bonus:5,tough:3,desc:'ประกายผลึก โบนัสดาเมจ +5 และลด Toughness -3!'},
 'dark+fire':{n:'เพลิงทมิฬ!',col:'#ff66aa',mult:1.35,st:'burn',desc:'เปลวไฟต้องสาป ดาเมจ ×1.35 + ติดไหม้'},
 'dark+water':{n:'คำสาปกัดกร่อน!',col:'#9e7bff',shred:1,st:'vulnerable',desc:'กรดความมืดทำลายโล่ทั้งหมด + ติดเปราะบาง'},
 'dark+wind':{n:'พายุคำสาป!',col:'#c08aff',aoeSplash:.5,st:'weak',desc:'พายุมืดกระจายดาเมจทุกตัว + ติดอ่อนแรง'},
 'dark+earth':{n:'ศิลากัดกร่อน!',col:'#a889c9',trueDmg:6,st:'weak',desc:'ความมืดกัดกร่อน ดาเมจทะลุเกราะ +6 + ติดอ่อนแรง'}
},

/* ระบบสภาพอากาศ 6 แบบ (มีผลทั้งการเดินทางและการต่อสู้) */
WEATHER:{
 clear:{id:'clear',n:'ฟ้าโปร่ง',ic:'☀️',col:'#ffe08a',desc:'อากาศแจ่มใส ปกติ ไม่มีผลกระทบพิเศษ'},
 rain:{id:'rain',n:'ฝนตกหนัก',ic:'🌧️',col:'#5ec8ff',elMod:{water:1.2,fire:.85},autoAura:'water',autoAuraChance:.35,desc:'ธาตุน้ำแรง +20%, ธาตุไฟเบา -15%, มีโอกาสแปะออร่าน้ำอัตโนมัติบนศัตรูทุกต้นเทิร์น'},
 storm:{id:'storm',n:'พายุลมแรง',ic:'🌪️',col:'#6ee8b0',elMod:{wind:1.2},hitMod:-2,stormEvChance:.18,desc:'ธาตุลมแรง +20%, ความแม่นยำ -2, มีโอกาสเจอเหตุการณ์พายุระหว่างเดินทาง'},
 fog:{id:'fog',n:'หมอกทมิฬ',ic:'🌫️',col:'#c29eff',elMod:{dark:1.2},foeDodge:5,ambushBonus:.12,desc:'ธาตุมืดแรง +20%, ศัตรูหลบหลีก +5%, โอกาสซุ่มโจมตีเพิ่ม'},
 heat:{id:'heat',n:'คลื่นความร้อน',ic:'🔥',col:'#ff8a5c',elMod:{fire:1.2},travelSta:1,desc:'ธาตุไฟแรง +20%, เดินทางแต่ละก้าวเสีย ST เพิ่ม +1'},
 aurora:{id:'aurora',n:'แสงออโรร่า',ic:'🌌',col:'#ffe880',elMod:{light:1.2},mpRegen:1,desc:'ธาตุแสงแรง +20%, ผู้เล่นฟื้น MP +1 ทุกจบเทิร์น'}
},

/* รูปแบบมอนสเตอร์พิเศษ 6 Archetypes */
MOB_ARCHS:{
 healer_mob:{id:'healer_mob',ic:'💚',n:'สายซัพพอร์ต',desc:'ฮีลและกางโล่ให้เพื่อนร่วมทีมมอนทุกจบเทิร์น (ควรรีบจัดการก่อน!)'},
 siphon:{id:'siphon',ic:'🔮',n:'จอมดูดพลัง',desc:'โจมตีโดนแล้วดูด MP -2 และ ST -2 จากเป้าหมายทันที'},
 reflector:{id:'reflector',ic:'🪞',n:'ม่านสะท้อน',desc:'กางม่านสะท้อนดาเมจกายภาพหรือเวท 1 เทิร์น สะท้อนดาเมจกลับ 45% ใส่ผู้โจมตี'},
 bomber:{id:'bomber',ic:'💣',n:'ระเบิดพลีชีพ',desc:'เมื่อ HP ≤ 30% จะชาร์จเตรียมระเบิดใส่ทั้งปาร์ตี้เทิร์นถัดไป (ต้องรีบ Break หรือฆ่าให้ทัน!)'},
 summoner_mob:{id:'summoner_mob',ic:'👥',n:'จอมเรียกสมุน',desc:'หากปล่อยไว้นานจะเรียกลูกสมุนเลือดน้อยออกมาเสริมในสนาม'},
 elem_shield:{id:'elem_shield',ic:'🛡️',n:'เกราะธาตุพิเศษ',desc:'เริ่มศึกพร้อมเกราะธาตุ ลดดาเมจทั้งหมดลง 50% จนกว่าจะโดนตีจุดอ่อนธาตุหรือติดปฏิกิริยาธาตุ'}
},

/* พร / Relic ส่วนตัว (จำกัดใส่ได้สูงสุด TUNE.maxRelics = 3 ช่อง · ส่งผลเฉพาะตัวผู้ถือพรเท่านั้น) */
RELICS:{
 r_turn3crit:{n:'ตราแห่งจังหวะที่สาม',ic:'🎯',desc:'ทุกเทิร์นที่หาร 3 ลงตัว การโจมตีของผู้ถือพรจะคริติคอล 100% (เฉพาะตัว)'},
 r_priosta:{n:'ขนนกสายลม',ic:'🪶',desc:'เมื่อผู้ถือพรใช้ Priority Skill (รวมป้องกัน/ชาร์จ) ฟื้นสตามินาเพิ่ม +1 ST (เฉพาะตัว)'},
 r_startshield:{n:'ม่านปราการเริ่มต้น',ic:'🛡️',desc:'เริ่มการต่อสู้ ผู้ถือพรได้รับโล่ +4 ทันที (เฉพาะตัว)'},
 r_breakdmg:{n:'ค้อนทำลายเกราะ',ic:'🔨',desc:'เมื่อผู้ถือพรโจมตีศัตรูที่ติด BREAK ดาเมจแรงขึ้นเป็น +60% จาก +30% (เฉพาะตัว)'},
 r_reactamp:{n:'ผลึกสะท้อนธาตุ',ic:'💎',desc:'โบนัสดาเมจจากปฏิกิริยาธาตุที่ผู้ถือพรจุดชนวนแรงขึ้น +40% (เฉพาะตัว)'},
 r_dotamp:{n:'เขี้ยวพิษและเพลิง',ic:'☠️',desc:'ดาเมจต่อเนื่องจาก พิษ และ ไหม้ ที่ผู้ถือพรสร้างบนศัตรูแรงขึ้น 2 เท่า (เฉพาะตัว)'},
 r_lifesteal:{n:'แหวนดูดวิญญาณ',ic:'🩸',desc:'หลังชนะการต่อสู้ หากผู้ถือพรยังมีชีวิตอยู่ ฟื้น HP +4 และ ST +3 (เฉพาะตัว)'},
 r_goldrush:{n:'เหรียญนำโชค',ic:'🪙',desc:'หลังชนะการต่อสู้ ผู้ถือพรได้รับทองโบนัสส่วนตัวเพิ่ม +35% (เฉพาะตัว)'},
 r_spdboost:{n:'รองเท้าแห่งกาลเวลา',ic:'⚡',desc:'ผู้ถือพรได้รับ SPD +6 ในทุกการต่อสู้ (เฉพาะตัว)'},
 r_healaura:{n:'หยาดน้ำค้างแสงจันทร์',ic:'🌙',desc:'พลังฟื้นฟูและโล่จากสกิลของผู้ถือพรแรงขึ้น +25% (เฉพาะตัว)'},
 r_matfinder:{n:'ถุงนักเก็บเกี่ยว',ic:'🎒',desc:'หลังชนะการต่อสู้ ผู้ถือพรดรอปวัตถุดิบเข้าคลังตัวเอง 100% และได้เพิ่ม +1 ชิ้นเสมอ (เฉพาะตัว)'},
 r_toughbreak:{n:'คมดาบเจาะจุดอ่อน',ic:'⚔️',desc:'เมื่อผู้ถือพรโจมตีตรงจุดอ่อนธาตุ ลดเกจ Toughness เพิ่มขึ้น +1 (เฉพาะตัว)'}
},

STATUS:{
 poison:{n:'พิษ',k:'debuff',dot:2,dur:3,cost:2},
 burn:{n:'ไหม้',k:'debuff',dot:3,dur:2,cost:3},
 bleed:{n:'เลือดไหล',k:'debuff',dot:3,dur:3,cost:3},
 weak:{n:'อ่อนแรง',k:'debuff',dmgMult:-.25,dur:3,cost:2},
 vulnerable:{n:'เปราะบาง',k:'debuff',takenMult:.25,dur:3,cost:2},
 slow:{n:'ช้าลง',k:'debuff',hitMod:-4,spdMod:-6,dur:3,cost:2},
 stun:{n:'มึนงง',k:'debuff',skip:1,dur:1,cost:4},
 strong:{n:'ฮึกเหิม',k:'buff',dmgMult:.30,dur:4,cost:2},
 regen:{n:'ฟื้นฟู',k:'buff',regen:3,dur:4,cost:2},
 focus:{n:'จดจ่อ',k:'buff',hitMod:4,spdMod:6,dur:4,cost:1},
 fortify:{n:'แกร่ง',k:'buff',takenMult:-.28,dur:4,cost:2},
 confuse:{n:'สับสน',k:'debuff',confuse:1,dur:2,cost:3},
 seal:{n:'ผนึกสกิล',k:'debuff',seal:1,dur:2,cost:3},
 taunt:{n:'ยั่วยุ',k:'buff',taunt:1,dur:2,cost:2},
 luckUp:{n:'ดวงหนุน',k:'buff',diceMod:3,dur:3,cost:2},
 luckDown:{n:'อับโชค',k:'debuff',diceMod:-3,dur:2,cost:2},
 counter:{n:'ตั้งท่าสวน',k:'buff',counter:1,dur:1,cost:3},
 fua:{n:'พร้อมโจมตีเสริม',k:'buff',fua:1,dur:3,cost:3},
 redirect:{n:'รับดาเมจแทน',k:'buff',redirect:1,dur:3,cost:3},
 banger:{n:'ปาร์ตี้ระเบิดพลัง',k:'buff',dmgMult:.25,dur:2,cost:3},
 guts:{n:'กัดฟันกันตาย',k:'buff',guts:1,dur:3,cost:3},
 cover:{n:'พิทักษ์',k:'buff',cover:1,dur:1,cost:3},
 linked:{n:'เชื่อมชะตา',k:'debuff',linked:1,dur:2,cost:3}
},

/* ค่าบาลานซ์กลไก Combat Primitives สไตล์ Honkai: Star Rail (1.x–4.x) */
HSR_TUNE:{
 fuaMaxPerRound:2, fuaPow:[3,5], fuaAoePow:[2,4], fuaDur:[2,3], fuaScale:0.65,
 dotDetonate:[0.6,1.0],
 trueDmgRatio:[0.2,0.45],
 recordPct:[0.15,0.35], recordCapMult:1.1,
 redirectPct:[0.40,0.50], redirectMit:[0.08,0.14], redirectDur:[2,2], redirectMinHpPct:0.15,
 territoryDur:[2,3], territoryHeal:[2,3], territoryHealCap:2, territoryResDown:[15,25], territoryBuff:[2,3],
 sharedStackMax:[6,10], sharedStackBurstDur:2, sharedStackDmgBonus:0.25,
 memoHpRatio:{light:0.25,mid:0.32,ace:0.42,single:0.32}, memoTauntChance:0.35, memoDetonateHealPct:0.10
},

CONDITIONS:{
 dc:{n:'ทอยเต๋า d20 (1 ลูก)'},
 coin:{n:'ทอยเหรียญหลายฮิต (2–3 เหรียญ)'},
 hpBelow:{n:'เลือดต่ำกว่าเกณฑ์'},
 minTurn:{n:'ต้องรอถึงเทิร์นที่กำหนด'},
 needBuff:{n:'ต้องมีบัฟติดตัวอยู่'},
 needStacks:{n:'สะสมเกจปลดปล่อย'},
 usesPerBattle:{n:'จำกัดจำนวนครั้งต่อศึก'},
 cd:{n:'คูลดาวน์'}
},

SUMMON_TIERS:{
 light:{id:'light',ord:0,n:'ระดับเบา',ic:'🔹',col:'#7fd69a',mp:[3,5],hp:[0,0],cd:[1,2],dur:[2,3],pow:[3,5]},
 mid:{id:'mid',ord:1,n:'ระดับกลาง',ic:'🔸',col:'#ffd066',mp:[6,9],hp:[0,2],cd:[2,3],dur:[3,3],pow:[6,8]},
 ace:{id:'ace',ord:2,n:'ไม้ตาย (Ace)',ic:'👑',col:'#ff8a7a',mp:[10,14],hp:[0,5],cd:[4,5],dur:[3,4],pow:[9,12]}
},

/* คลังพรตามสถานการณ์ (Adaptive Blessing Pool · สไตล์พรแห่งโอด ลากูน่า) — ใช้คีย์เวิร์ดจริงของเอนจินทั้งหมด */
ADAPTIVE_POOL:[
 // 1) สายป้องกัน / เอาตัวรอด (เพื่อน HP < 50%, ศัตรูชาร์จท่าแรง, หรือติดดีบัฟ)
 {id:'bl_heal',cat:'def',kwTag:'[Heal]',col:'#7de2b8',name:'พรสายธารชีวา',mpCost:6,cd:2,dc:0,
  desc:'ฟื้นฟู HP ทั้งปาร์ตี้ทันที (ออกก่อน · Overheal แปลงเป็นเกราะ)',
  spec:{type:'heal',dt:'magic',el:'light',power:6,aoe:true,prio:true}},
 {id:'bl_shield',cat:'def',kwTag:'[Shield]',col:'#7cb8ff',name:'พรปราการนิรันดร์',mpCost:6,cd:2,dc:0,
  desc:'กางโล่ป้องกันให้ทั้งปาร์ตี้ทันที (ออกก่อน รับดาเมจท่าใหญ่)',
  spec:{type:'shield',dt:'magic',el:'earth',power:7,aoe:true,prio:true}},
 {id:'bl_redirect',cat:'def',kwTag:'[Damage Redirect]',col:'#d49eff',name:'พรตาทิพย์รับเคราะห์',mpCost:7,cd:3,dc:0,
  desc:'กางค่ายกลรับดาเมจแทนเพื่อน 45% + ลดดาเมจ 12% (2 เทิร์น · ออกก่อน)',
  spec:{type:'shield',dt:'magic',el:'light',power:5,prio:true,redirectDmg:{pct:0.45,dur:2,mitigate:0.12}}},
 {id:'bl_cleanse',cat:'def',kwTag:'[Cleanse]',col:'#7ce8ff',name:'พรชำระมลทิน',mpCost:5,cd:2,dc:0,
  desc:'ล้างดีบัฟทั้งหมดของปาร์ตี้ พร้อมฟื้น HP เล็กน้อย (ออกก่อน)',
  spec:{type:'heal',dt:'magic',el:'water',power:4,aoe:true,cleanse:true,prio:true}},
 {id:'bl_terr_heal',cat:'def',kwTag:'[Territory]',col:'#f5dc7e',name:'พรเขตแดนบุปผาฟื้นฟู',mpCost:7,cd:3,dc:0,
  desc:'กาง Territory ฮีลเพื่อนเลือดน้อยที่สุดเมื่อปาร์ตี้โจมตี (3 เทิร์น · สูงสุด 2 ครั้ง/รอบ)',
  spec:{type:'buff',dt:'magic',el:'light',power:0,prio:true,territory:{name:'เขตแดนพรลากูน่า',kind:'healOnHit',dur:3,val:3,el:'light',col:'#f5dc7e'}}},
 // 2) สายทะลวงเกราะ / บอส
 {id:'bl_true_dmg',cat:'pierce',kwTag:'[True DMG]',col:'#ffffff',name:'พรคมดาบสัจธรรม',mpCost:8,cd:2,dc:10,
  desc:'สร้าง True DMG ทะลุ Block, DEF, เกราะธาตุ และต้านทาน 100%',
  spec:{type:'damage',dt:'magic',el:'light',power:11,trueDmg:true}},
 {id:'bl_shred',cat:'pierce',kwTag:'[DEF Shred / Weaken]',col:'#c792ff',name:'พรทลายปราการ',mpCost:7,cd:2,dc:10,
  desc:'ลบล้างโล่และบัฟศัตรู + เจาะเกราะ + แปะสถานะเปราะบาง (+25% ดาเมจที่รับ)',
  spec:{type:'damage',dt:'magic',el:'dark',power:9,pierce:true,dispel:true,st:'vulnerable'}},
 {id:'bl_record',cat:'pierce',kwTag:'[Record DMG]',col:'#ffcb6b',name:'พรตราชั่งสะสมดาเมจ',mpCost:7,cd:2,dc:10,
  desc:'โจมตีพร้อมปลดปล่อยยอดดาเมจปาร์ตี้ที่บันทึกไว้ทั้งหมดเป็น True DMG ก้อนเดียว',
  spec:{type:'damage',dt:'magic',el:'dark',power:7,recordDmg:{pct:0.25,release:true}}},
 // 3) สายระเบิด DoT (เมื่อศัตรูติด Burn/Poison/Bleed)
 {id:'bl_detonate',cat:'dot',kwTag:'[DoT Detonate]',col:'#ff9040',name:'พรจุดชนวนพิษเพลิง',mpCost:7,cd:2,dc:10,
  desc:'โจมตีพร้อมระเบิดสถานะ DoT ทั้งหมดบนศัตรูทันที 85% โดยไม่ลบเทิร์นเดิม',
  spec:{type:'damage',dt:'magic',el:'fire',power:7,detonateDoT:0.85}},
 // 4) สายศัตรูหลายตัว / อัญเชิญคู่หู
 {id:'bl_aoe',cat:'multi',kwTag:'[AoE]',col:'#6ee7b7',name:'พรพายุพิพากษาหมู่',mpCost:7,cd:2,dc:0,
  desc:'ปล่อยพายุเวทโจมตีศัตรูทั้งหมดบนสนามพร้อมกัน',
  spec:{type:'damage',dt:'magic',el:'wind',power:8,aoe:true}},
 {id:'bl_bounce',cat:'multi',kwTag:'[Bounce]',col:'#5eead4',name:'พรสายฟ้าชิ่งประสาน',mpCost:7,cd:2,dc:0,
  desc:'ปล่อยสายฟ้าชิ่งโจมตีสุ่มศัตรูที่ยังมีชีวิต 3 ครั้งต่อเนื่อง',
  spec:{type:'damage',dt:'magic',el:'wind',power:4,hits:3,bounce:true}},
 {id:'bl_summon',cat:'multi',kwTag:'[Summon]',col:'#7de6ff',name:'พรอัญเชิญวิญญาณพิทักษ์',mpCost:8,cd:3,dc:0,
  desc:'อัญเชิญ Memosprite (3 เทิร์น) มีแถบ HP รับเป้าแทน + โจมตีประสานพร้อมเจ้าของ',
  spec:{type:'buff',dt:'magic',el:'light',power:5,summon:{name:'วิญญาณแห่งพร',dur:3,act:'atk',power:6,el:'light',isMemosprite:true,jointAttack:true,detonateHeal:false}}},
 // 5) สายคอมโบ / บุกต่อเนื่อง
 {id:'bl_fua',cat:'combo',kwTag:'[Follow-Up]',col:'#ffd966',name:'พรคมมีดไล่ล่าเสริม',mpCost:7,cd:2,dc:10,
  desc:'โจมตีและตั้งท่า Follow-Up Attack เมื่อเพื่อนโจมตีจะยิงเสริมอัตโนมัติ (สูงสุด 2/รอบ · 3 เทิร์น)',
  spec:{type:'damage',dt:'magic',el:'wind',power:6,followUp:{trigger:'allyAtk',power:5,dur:3,maxPerRound:2,el:'wind',dt:'magic'}}},
 {id:'bl_counter',cat:'combo',kwTag:'[Counter]',col:'#7ce8ff',name:'พรกระจกสะท้อนกลับ',mpCost:6,cd:2,dc:0,
  desc:'ตั้งท่าเคาน์เตอร์ 1 เทิร์น (ออกก่อน) ลดดาเมจที่รับ 40% และสวนกลับทันทีเมื่อโดนตี',
  spec:{type:'buff',dt:'magic',el:'water',power:7,counter:true,prio:true}},
 {id:'bl_shared',cat:'combo',kwTag:'[Shared Stack]',col:'#ff8a7a',name:'พรจังหวะประสานปาร์ตี้',mpCost:6,cd:2,dc:0,
  desc:'โจมตีพร้อมเติมเกจร่วมปาร์ตี้ +2 (ครบ 6 ล้างดีบัฟควบคุม + โบนัสดาเมจทั้งทีม +25% 2 เทิร์น)',
  spec:{type:'damage',dt:'magic',el:'fire',power:6,sharedStack:{name:'จังหวะพรลากูน่า',max:6,gain:2,burstDur:2,dmgBonus:0.25}}},
 {id:'bl_form',cat:'combo',kwTag:'[Form Change]',col:'#d6c7ff',name:'พรจุติพลัง 2 เทิร์น',mpCost:6,cd:2,dc:0,
  desc:'แปลงร่างรับพลังพร 2 เทิร์น (ดาเมจ +3 · รับดาเมจ -2 · SPD +5 · คริ +12% · ฮึกเหิม · ออกก่อน)',
  spec:{type:'buff',dt:'magic',el:'light',power:0,prio:true,selfSt:'strong',formBuff:{id:'adapt_form',name:'ร่างพรลากูน่า',dur:2,mods:{dmgDealt:3,dmgTaken:-2,spd:5,eva:6,crit:12,toughBonus:1,regen:1}}}},
 {id:'bl_stun',cat:'combo',kwTag:'[Stun]',col:'#facc15',name:'พรพันธนาการสยบฟ้า',mpCost:7,cd:3,dc:11,
  desc:'โจมตีศัตรูพร้อมสตั๊น (ข้าม 1 เทิร์น) หยุดท่าอันตรายของศัตรู',
  spec:{type:'damage',dt:'magic',el:'earth',power:6,st:'stun'}}
],

RANDOM_UNIQUE:[
 {name:'ดาบผ่าดารา เอ็กซ์คาลิเบอร์',desc:'ปลดปล่อยคลื่นดาบแสงกวาดศัตรูทุกตัวพร้อมกัน',type:'damage',targetType:'all_enemies',dt:'phys',el:'light',aoe:true,power:9,crit:true,cost:2,sc:{STR:.03,DEX:.02},cond:{dc:11,cd:1}},
 {name:'บทเพลงแห่งรุ่งอรุณ ลูมิน่า',desc:'ฟื้นฟู HP และล้างดีบัฟให้ทั้งปาร์ตี้ก่อนศัตรูลงมือ',type:'heal',targetType:'all_allies',el:'light',aoe:true,cleanse:true,prio:true,power:7,cost:2,sc:{WIS:.035},cond:{cd:2}},
 {name:'คมเขี้ยวโลหิต อีคลิปส์',desc:'โจมตีเวทย์มืดเจาะเกราะ ทอย d20 ฮิตแรก แล้วทอยเหรียญตีซ้ำเป้าเดิมทีละเหรียญ ×2 (สูงสุด 3 ฮิต · พลาดหยุดทันที) พร้อมดูดเลือด 50%',type:'damage',targetType:'single_enemy',dt:'magic',el:'dark',pierce:true,lifesteal:.5,hits:3,power:5,cost:3,sc:{INT:.035},cond:{dc:10,coin:2,cd:1}},
 {name:'พายุหมัดวายุ ไรจิน',desc:'กระหน่ำโจมตีธาตุลมใส่เป้าหมาย 3 ครั้งติดกัน',type:'damage',targetType:'single_enemy',dt:'phys',el:'wind',hits:3,power:5,crit:true,cost:2,sc:{DEX:.03,STR:.02},cond:{dc:11,cd:1}},
 {name:'ม่านพิทักษ์ เอจิส',desc:'กางโล่ธาตุดินให้เพื่อนทุกคนและมอบสถานะแกร่งก่อนศัตรูลงมือ',type:'shield',targetType:'all_allies',el:'earth',aoe:true,prio:true,power:6,st:'fortify',cost:2,sc:{CON:.03,WIS:.02},cond:{cd:1}},
 {name:'เพลิงฟีนิกซ์คุ้มครอง',desc:'โอบล้อมเพื่อน 1 คนด้วยเปลวไฟศักดิ์สิทธิ์ ฟื้นฟู HP และล้างดีบัฟ (อิงค่า WIS)',type:'heal',targetType:'single_ally',el:'fire',cleanse:true,power:6,cost:4,sc:{WIS:.035},cond:{dc:10,cd:2}}
],

MOVES:{
 atk:{lab:'โจมตี',w:38},
 heavy:{lab:'โจมตีหนัก',w:18,add:3,skill:1},
 guard:{lab:'ตั้งป้องกัน',w:12,block:5,prio:1},
 bite:{lab:'กัดพิษ',w:22,skill:1,st:{poison:3}},
 rend:{lab:'ฉีกกระชาก',w:20,add:1,skill:1,st:{vulnerable:2}},
 burn:{lab:'พ่นไฟ',w:20,add:2,dt:'magic',el:'fire',skill:1,st:{burn:2}},
 curse:{lab:'สาปให้อ่อนแรง',w:18,nodmg:1,el:'dark',skill:1,prio:1,st:{weak:3}},
 rage:{lab:'คำรามฮึกเหิม',w:15,nodmg:1,skill:1,prio:1,self:{strong:3}},
 sweep:{lab:'กวาดล้าง',w:16,add:1,aoe:1,cd:3,skill:1},
 drain:{lab:'ดูดพลังชีวิต',w:16,dt:'magic',el:'dark',drain:.5,skill:1},
 shock:{lab:'คลื่นกระแทก',w:14,add:1,dt:'magic',el:'water',skill:1,st:{stun:1}}
},

MATS:{
 herb:{n:'สมุนไพรเอลฟ์',desc:'ใบไม้และรากสมุนไพรใช้ปรุงยา'},
 wood:{n:'ไม้พฤกษาเวท',desc:'ไม้คุณภาพดีสำหรับทำคันธนู หอก และด้ามอาวุธ'},
 hide:{n:'หนังอสูร',desc:'หนังสัตว์อสูรใช้ตัดชุดเกราะและชุดแคมป์'},
 iron:{n:'แร่เหล็กมิธริล',desc:'แร่โลหะสำหรับตีดาบและเกราะเหล็ก'},
 crystal:{n:'ผลึกมานา',desc:'หินเรืองแสงบรรจุพลังเวทมนตร์'},
 fang:{n:'เขี้ยวเฟนริล',desc:'เขี้ยวแหลมคมเพิ่มความรุนแรงให้อาวุธ'},
 venom:{n:'ถุงพิษอสรพิษ',desc:'สารพิษสกัดจากอสูรหนองน้ำ'},
 cloth:{n:'ผ้าทอแสงจันทร์',desc:'ผ้าเนื้อแน่นใช้ทำผ้าคลุมและเต็นท์'},
 bone:{n:'กระดูกมังกรโบราณ',desc:'ชิ้นส่วนกระดูกมีออร่าลึกลับ'},
 gem:{n:'อัญมณีอัสทรา',desc:'หินสีสวยงามใช้ฝังเครื่องประดับ'},
 oil:{n:'น้ำมันตะเกียงเวท',desc:'เชื้อเพลิงสำหรับตั้งแคมป์และอาวุธไฟ'},
 essence:{n:'แก่นวิญญาณ',desc:'พลังงานเข้มข้นจากซากโบราณและอสูรระดับสูง'},
 magma:{n:'แกนหินหนืด',desc:'หินอัคนีร้อนระอุจากภูเขาไฟ'},
 frost:{n:'ผลึกเหมันต์',desc:'เกล็ดน้ำแข็งนิรันดร์จากธารน้ำแข็ง'},
 aether:{n:'ขนนกอีเธอร์',desc:'ขนนกเรืองแสงจากวิหารลอยฟ้า'},
 voidcore:{n:'แกนสุญญากาศ',desc:'สสารความมืดเข้มข้นจากหุบเขาเงา'}
},

RECIPES:[
 {id:'rc_pot',n:'ยาฟื้นฟู ×2',desc:'ปรุงยาฟื้นฟู HP/ST 2 ขวด',need:{herb:2,oil:1},out:{pot:2}},
 {id:'rc_camp',n:'อุปกรณ์ตั้งแคมป์ ×1',desc:'เย็บเต็นท์และชุดก่อไฟสำหรับตั้งแคมป์',need:{wood:2,cloth:2,oil:1},out:{camp:1}},
 {id:'rc_fangsword',n:'ดาบเขี้ยวเฟนริล',desc:'ดาบคมกริบสำหรับนักสู้ (STR+1, โจมตี+4)',need:{iron:2,fang:2},out:{item:'fangsword'}},
 {id:'rc_ironhalberd',n:'หอกมิธริล',desc:'หอกยาวสำหรับทหารยาม (DEF+1, โจมตี+4)',need:{iron:2,wood:2},out:{item:'ironhalberd'}},
 {id:'rc_spikedfist',n:'สนับมือเขี้ยวอสูร',desc:'สนับมือสำหรับนักมวย (STR+1, โจมตี+4)',need:{iron:1,fang:2,hide:1},out:{item:'spikedfist'}},
 {id:'rc_hunterbow',n:'ธนูพฤกษาเวท',desc:'ธนูแม่นยำสำหรับนักธนู/คนนำทาง (DEX+1, โจมตี+4)',need:{wood:2,fang:1,hide:1},out:{item:'hunterbow'}},
 {id:'rc_venomdagger',n:'กริชอสรพิษ',desc:'กริชสำหรับหัวขโมย/นักธนู/นักมวย (DEX+1, โจมตี+4)',need:{iron:1,venom:2},out:{item:'venomdagger'}},
 {id:'rc_crystalrod',n:'คทาผลึกมานา',desc:'ไม้เท้าสำหรับศิษย์เวท/คนปรุงยา/นักบวช (INT+1, โจมตีเวทย์+4)',need:{wood:1,crystal:2,essence:1},out:{item:'crystalrod'}},
 {id:'rc_sunmace',n:'คทาตะวัน',desc:'กระบองศักดิ์สิทธิ์สำหรับนักบวช/คนปรุงยา/สายประชิด (WIS+1, โจมตี+4)',need:{iron:1,crystal:2},out:{item:'sunmace'}},
 {id:'rc_silverlute',n:'พิณแสงจันทร์',desc:'พิณเวทย์สำหรับนักดนตรี/ศิษย์เวท (CHA+1, โจมตีเวทย์+4)',need:{wood:2,gem:1,crystal:1},out:{item:'silverlute'}},
 {id:'rc_beastarmor',n:'เกราะหนังอสูร',desc:'ชุดเกราะคล่องตัว (DEF+3, HP+3)',need:{hide:3,bone:1},out:{item:'beastarmor'}},
 {id:'rc_luckyring',n:'แหวนอัญมณีอัสทรา',desc:'เครื่องประดับเพิ่มโชคและพลัง (CHA+2, DEX+1)',need:{gem:2,iron:1},out:{item:'luckyring'}},
 {id:'rc_magma_sw',n:'ดาบอัคนีสุริยัน',desc:'ดาบไฟระดับสูง (ATK+9, STR+3, ธาตุไฟ)',need:{magma:2,iron:2,essence:1},out:{item:'sw_magma'}},
 {id:'rc_frost_st',n:'คทาธารน้ำแข็งนิรันดร์',desc:'คทาเวทน้ำแข็ง (ATK+9, INT+4, MP+6)',need:{frost:2,crystal:2,essence:1},out:{item:'st_frost'}},
 {id:'rc_aether_arm',n:'เกราะปีกอีเธอร์',desc:'เกราะระดับสูง (DEF+6, MDEF+5, HP+10)',need:{aether:2,cloth:2,gem:1},out:{item:'body_aether'}},
 {id:'rc_void_ring',n:'แหวนแกนสุญญากาศ',desc:'แหวนมิติมืด (INT+4, STR+3, MP+8, HP+6)',need:{voidcore:2,gem:2},out:{item:'ring_void'}}
],

BIO_MOBS:{
 forest:{
  early:[
   {name:'สไลม์พฤกษา',desc:'สไลม์สีมรกตที่ดูดซับพลังป่า',spr:'forest_slime_idle_sheet.png',sz:112,frames:6},
   {name:'หมาป่าหมอกซิลวา',desc:'หมาป่าเงาที่ซุ่มล่าในพงไพร',spr:'forest_wolf_idle_sheet.png',sz:128,frames:6}
  ],
  deep:[{name:'เฟนริลทมิฬ',desc:'หมาป่าอสูรเขี้ยวเพลิงแห่งป่าลึก'},{name:'เทรนท์ต้องสาป',desc:'ปีศาจต้นไม้โบราณที่ตื่นจากหลับใหล'}]
 },
 cave:{
  early:[
   {name:'ค้างคาวคลื่นเสียง',desc:'อสูรปีกมืดที่ส่งคลื่นเสียงสะท้อนในถ้ำ',spr:'cave_bat_idle_sheet.png',sz:128,frames:6,float:true},
   {name:'กอบลินถ้ำมืด',desc:'กอบลินถือคบเพลิงดักซุ่มตามซอกหิน',spr:'cave_goblin_idle_sheet.png',sz:128,frames:6}
  ],
  deep:[{name:'การ์กอยล์ศิลา',desc:'อสูรหินมีปีกที่เฝ้าทางเดินใต้พิภพ'},{name:'ไวเวิร์นถ้ำคริสตัล',desc:'มังกรน้อยเกล็ดผลึกที่ดุร้ายในความมืด'}]
 },
 river:{
  early:[
   {name:'พรายวารี',desc:'ภูตน้ำที่ควบคุมกระแสน้ำเชี่ยว',spr:'river_sprite_idle_sheet.png',sz:128,frames:6,float:true},
   {name:'ปูเกราะผลึก',desc:'อสูรกระดองแข็งริมตลิ่งแม่น้ำ',spr:'river_crab_idle_sheet.png',sz:128,frames:6}
  ],
  deep:[{name:'เลวีอาธานน้อย',desc:'อสรพิษวารีขนาดยักษ์ที่สร้างน้ำวน'},{name:'ไซเรนสายหมอก',desc:'ภูตแห่งสายน้ำที่ร่ายเวทย์คลื่นเสียง'}]
 },
 mine:{
  early:[
   {name:'โคโบลด์ขุดแร่',desc:'อสูรเหมืองถืออีเต้อเหล็ก',spr:'mine_kobold_idle_sheet.png',sz:128,frames:6},
   {name:'โกเลมเศษเหล็ก',desc:'หุ่นหินแร่ที่ขยับได้ด้วยพลังเวท',spr:'mine_golem_idle_sheet.png',sz:128,frames:6}
  ],
  deep:[{name:'โกเลมมิธริลคลั่ง',desc:'ยักษ์ศิลาหุ้มเกราะแร่ที่แข็งแกร่ง'},{name:'อัศวินเหมืองต้องสาป',desc:'ชุดเกราะว่างเปล่าที่กวัดแกว่งค้อนศึก'}]
 },
 swamp:{
  early:[
   {name:'กบอสูรพิษ',desc:'อสูรหนองน้ำที่พ่นเมือกพิษ',spr:'swamp_frog_idle_sheet.png',sz:128,frames:6},
   {name:'อสรพิษโคลนดำ',desc:'งูยักษ์ที่ซ่อนตัวในหนองน้ำ',spr:'swamp_serpent_idle_sheet.png',sz:128,frames:6}
  ],
  deep:[{name:'ไฮดร้าหนองทมิฬ',desc:'อสูรหลายหัวที่แผ่ไอพิษรุนแรง'},{name:'แม่มดบึงมรณะ',desc:'ผู้ใช้คำสาปแห่งหนองน้ำต้องห้าม'}]
 },
 ruins:{
  early:[
   {name:'โครงกระดูกอัศวิน',desc:'นักรบโบราณที่ฟื้นคืนชีพเฝ้าซาก',spr:'ruins_skeleton_idle_sheet.png',sz:128,frames:6},
   {name:'วิญญาณตะเกียง',desc:'ดวงไฟวิญญาณที่ดูดกลืนพลังชีวิต',spr:'ruins_lantern_idle_sheet.png',sz:128,frames:6,float:true}
  ],
  deep:[{name:'ดูลาฮานไร้เศียร',desc:'อัศวินมืดแห่งซากปรักหักพัง'},{name:'ลิชฝึกหัดแห่งเงา',desc:'จอมเวทโครงกระดูกผู้ใช้คาถาต้องห้าม'}]
 },
 volcano:{early:[{name:'ซาลาแมนเดอร์ลาวา',desc:'อสูรเพลิงเกล็ดหินหนืด'},{name:'อัศวินถ่านเพลิง',desc:'นักรบเกราะเหล็กที่ลุกเป็นไฟ'}],deep:[{name:'อิฟรีตเจ้าภูเขาไฟ',desc:'จิตวิญญาณเพลิงโบราณสุดคลั่ง'},{name:'มังกรเพลิงคริมสัน',desc:'มังกรลาวาที่พ่นเปลวไฟล้างผลาญ'}]},
 glacier:{early:[{name:'หมาป่าเหมันต์',desc:'หมาป่าเขี้ยวน้ำแข็งว่องไว'},{name:'โกเลมผลึกน้ำแข็ง',desc:'หุ่นศิลาน้ำแข็งที่สะท้อนเวท'}],deep:[{name:'วาลคีรีหิมะทมิฬ',desc:'นักรบน้ำแข็งผู้เยือกเย็น'},{name:'ไวเวิร์นธารน้ำแข็ง',desc:'มังกรน้ำแข็งแห่งยอดเขาหิมะ'}]},
 sky:{early:[{name:'กริฟฟอนเมฆา',desc:'อสูรมีปีกผู้พิทักษ์วิหารลอยฟ้า'},{name:'หุ่นเชิดแสงแอสทรา',desc:'จักรกลเวทแสงโบราณ'}],deep:[{name:'เซราฟิมผู้ร่วงหล่น',desc:'ทูตสวรรค์ปีกหักที่แผ่รัศมีแสง'},{name:'มังกรวายุสวรรค์',desc:'มังกรผู้ควบคุมพายุเหนือเมฆ'}]},
 abyss:{early:[{name:'เงาเคียวทมิฬ',desc:'นักล่าจากรอยแยกมิติ'},{name:'อสูรตาเดียวแห่งความว่าง',desc:'สัตว์ประหลาดที่ดูดกลืนมานา'}],deep:[{name:'อัศวินแห่งความว่างเปล่า',desc:'นักรบเกราะมืดไร้ใบหน้า'},{name:'จอมมารเงาอเวจี',desc:'อสูรระดับสูงผู้คุมหุบเขาเงา'}]}
},

/* weak = จุดอ่อนธาตุหลัก 2 ธาตุของมอนในพื้นที่นั้น, tough = เกจ Toughness (4-5) ก่อนติด BREAK */
BIO:{
 forest:{dodge:6,spd:24,tough:4,weak:['fire','wind'],edt:'phys',res:{phys:0,magic:10},n:'ป่า',hint:'ศัตรูคล่องตัว มีพิษ ดรอปสมุนไพร/ไม้',hp:.95,ab:0,g:[6,11],pot:.3,mats:['herb','wood','hide','fang'],
  trait:{id:'shadow_hide',n:'พรางตัวในเงาไม้',desc:'หลบหลีกเก่ง และมักเปิดฉากด้วยพิษ'},mv:['atk','heavy','bite','guard']},
 cave:{dodge:8,spd:26,tough:4,weak:['light','earth'],edt:'phys',res:{phys:10,magic:0},n:'ถ้ำ',hint:'ศัตรูอึด มีคลื่นกระแทก ดรอปแร่/กระดูก',hp:1.12,ab:0,g:[10,16],pot:.2,mats:['iron','bone','crystal','fang'],
  trait:{id:'echo_call',n:'คลื่นเสียงสะท้อน',desc:'มีโอกาสใช้คลื่นกระแทกทำให้มึนงง',startBlock:2},mv:['atk','heavy','curse','shock','guard']},
 river:{dodge:5,spd:25,tough:4,weak:['earth','wind'],edt:'magic',res:{phys:10,magic:10},n:'แม่น้ำ',hint:'ศัตรูว่องไว ใช้คลื่นน้ำเวทย์ ดรอปสมุนไพร/อัญมณี',hp:1.0,ab:0,g:[8,14],pot:.35,mats:['herb','gem','crystal','cloth'],
  trait:{id:'water_veil',n:'ม่านน้ำไหล',desc:'เริ่มต่อสู้พร้อมโล่ 2 และโจมตีเป็นเวทย์',startBlock:2},mv:['atk','shock','drain','guard']},
 mine:{dodge:0,spd:17,tough:5,weak:['water','fire'],edt:'phys',res:{phys:30,magic:-10},n:'เหมือง',hint:'ศัตรูเกราะหนา ต้านกายภาพ ดรอปแร่เหล็ก/น้ำมัน',hp:1.05,ab:0,g:[13,21],pot:.15,mats:['iron','oil','gem','crystal'],
  trait:{id:'stone_shell',n:'เกราะศิลา',desc:'เริ่มต่อสู้พร้อมโล่ 4 และต้านกายภาพ 30%',startBlock:4},mv:['atk','heavy','rage','sweep','guard']},
 swamp:{dodge:0,spd:19,tough:4,weak:['fire','light'],edt:'phys',res:{phys:0,magic:0},n:'หนองน้ำ',hint:'ศัตรูอึด โต้กลับเป็นพิษ ดรอปถุงพิษ/สมุนไพร',hp:1.12,ab:0,g:[7,13],pot:.45,mats:['venom','herb','hide','oil'],
  trait:{id:'toxic_skin',n:'ผิวอาบพิษ',desc:'เมื่อโดนโจมตีกายภาพ มีโอกาส 25% ทำให้ผู้โจมตีติดพิษ',thornsPoison:.25},mv:['atk','bite','curse','drain','guard']},
 ruins:{dodge:7,spd:23,tough:5,weak:['light','earth'],edt:'magic',res:{phys:30,magic:-20},n:'ซากปรักหัก',hint:'ศัตรูใช้เวทย์แรงและดูดพลัง ดรอปแก่นพลัง/กระดูก',hp:1.05,ab:1,g:[12,18],pot:.25,mats:['essence','bone','crystal','cloth'],
  trait:{id:'cursed_ward',n:'อาคมต้องสาป',desc:'โจมตีเป็นเวทย์ และเริ่มต่อสู้พร้อมโล่ 3',startBlock:3},mv:['atk','rend','burn','drain','curse']},
 volcano:{dodge:4,spd:25,tough:5,weak:['water','earth'],edt:'magic',res:{phys:15,magic:10},n:'ภูเขาไฟลาวา',hint:'อสูรธาตุไฟเผาไหม้รุนแรง ดรอปแกนหินหนืด/แร่',hp:1.15,ab:2,g:[16,24],pot:.25,mats:['magma','iron','oil','essence'],
  trait:{id:'lava_aura',n:'รัศมีลาวา',desc:'โจมตีติดเผาไหม้และเริ่มต่อสู้พร้อมโล่ 4',startBlock:4},mv:['atk','burn','heavy','sweep','rage']},
 glacier:{dodge:6,spd:26,tough:5,weak:['fire','light'],edt:'magic',res:{phys:20,magic:15},n:'ธารน้ำแข็ง',hint:'อสูรน้ำแข็งทำให้ช้าลง ดรอปผลึกเหมันต์/อัญมณี',hp:1.18,ab:1,g:[16,24],pot:.3,mats:['frost','crystal','gem','essence'],
  trait:{id:'frost_armor',n:'เกราะเหมันต์',desc:'เริ่มต่อสู้พร้อมโล่ 5 และต้านกายภาพ 20%',startBlock:5},mv:['atk','shock','curse','guard','sweep']},
 sky:{dodge:9,spd:30,tough:5,weak:['dark','wind'],edt:'magic',res:{phys:10,magic:20},n:'วิหารลอยฟ้า',hint:'ศัตรูความเร็วสูง ใช้เวทแสง ดรอปขนนกอีเธอร์',hp:1.08,ab:2,g:[18,26],pot:.3,mats:['aether','crystal','gem','cloth'],
  trait:{id:'sky_grace',n:'ปีกแห่งนภา',desc:'ความเร็วสูงมากและหลบหลีกเก่ง',startBlock:3},mv:['atk','shock','drain','rage','sweep']},
 abyss:{dodge:7,spd:28,tough:5,weak:['light','fire'],edt:'magic',res:{phys:20,magic:20},n:'หุบเขาเงา',hint:'อสูรมิติมืดดูดเลือดและสาป ดรอปแกนสุญญากาศ',hp:1.22,ab:2,g:[20,30],pot:.2,mats:['voidcore','essence','bone','crystal'],
  trait:{id:'void_cloak',n:'ม่านสุญญากาศ',desc:'ดูดเลือดและต้านทานสูงทั้งกายภาพและเวทย์',startBlock:5},mv:['atk','rend','curse','drain','sweep']}
},

NODES:[
 {act:1,ch:1,t:'village',shop:1,start:true},
 {act:1,ch:2,t:'road',rate:1,dist:3,routes:['forest','river','cave']},
 {act:1,ch:3,t:'road',rate:2,dist:3,routes:['cave','river','swamp','mine']},
 {act:1,ch:4,t:'village',shop:1},
 {act:1,ch:5,t:'road',rate:4,dist:4,routes:['mine','ruins','swamp','river']},
 {act:1,ch:6,t:'road',rate:5,dist:4,routes:['forest','cave','ruins','mine']},
 {act:1,ch:7,t:'village',shop:2},
 {act:1,ch:8,t:'road',rate:8,dist:2,boss:true},
 {act:2,ch:1,t:'village',shop:3,promo:true},
 {act:2,ch:2,t:'road',rate:9,dist:3,routes:['volcano','glacier','sky']},
 {act:2,ch:3,t:'road',rate:10,dist:4,routes:['volcano','glacier','abyss']},
 {act:2,ch:4,t:'village',shop:3},
 {act:2,ch:5,t:'road',rate:11,dist:4,routes:['glacier','sky','abyss'],miniboss:true},
 {act:2,ch:6,t:'road',rate:12,dist:4,routes:['volcano','sky','abyss']},
 {act:2,ch:7,t:'village',shop:4},
 {act:2,ch:8,t:'road',rate:15,dist:3,boss:true}
],

EVENTS:[
 {bio:['forest'],title:'ต้นไม้กลวงเรืองแสง',text:'โพรงต้นไม้เก่ากลางป่ามีแสงสีเขียวอ่อนลอดออกมาพร้อมกลิ่นสมุนไพรฉุน',opts:[
  {label:'ล้วงเก็บสมุนไพรด้านใน',check:{stat:'DEX',dc:17},ok:{mat:'herb',matN:2,hp:2},okTxt:'ได้สมุนไพรหายากโดยไม่โดนหนามเกี่ยว',fail:{hp:-3,st:{poison:2}},failTxt:'เถาวัลย์หนามพิษดีดรัดข้อมือ!'},
  {label:'ตัดกิ่งไม้พฤกษาเวทรอบ ๆ แทน',ok:{mat:'wood',matN:2},okTxt:'ได้ไม้พฤกษาเวทสภาพดีมาใช้คราฟ'}]},
 {bio:['forest'],title:'รังเฟนริลที่ถูกทิ้งร้าง',text:'พบโพรงดินใต้รากไม้ใหญ่ มีเศษกระดูกและหนังอสูรกองอยู่เต็มไปหมด',opts:[
  {label:'ค้นหาของมีค่าในโพรง',check:{stat:'WIS',dc:18},ok:{mat:'hide',matN:2,gold:7},okTxt:'เก็บหนังอสูรและถุงเหรียญที่ตกอยู่ได้ทันก่อนเจ้าของรังกลับ',fail:{sta:-3},failTxt:'ได้ยินเสียงเห่าหอนใกล้เข้ามาจนต้องรีบวิ่งหนีจนหอบ'},
  {label:'เดินเลี่ยงไปเงียบ ๆ',ok:{st:{focus:2}},okTxt:'ระวังตัวไว้ก่อน ปลอดภัยที่สุด'}]},
 {bio:['forest','river'],title:'สะพานเถาวัลย์ผุพัง',text:'สะพานไม้แขวนเหนือหุบเหวเปียกลื่นและมีเชือกขาดไปครึ่งหนึ่ง',opts:[
  {label:'ไต่ข้ามอย่างระมัดระวัง',check:{stat:'DEX',dc:18},ok:{sta:2,gold:6},okTxt:'ข้ามได้อย่างคล่องแคล่วและเก็บถุงเงินที่แขวนค้างไว้ได้',fail:{hp:-3,sta:-2},failTxt:'ไม้กระดานหักจนเกือบตกเหว ได้แผลถลอกทั้งทีม'},
  {label:'ซ่อมเชือกด้วยกิ่งไม้ก่อนข้าม',check:{stat:'INT',dc:17},ok:{mat:'wood',matN:1,st:{focus:3}},okTxt:'ผูกเงื่อนใหม่จนมั่นคง ข้ามผ่านได้สบาย',fail:{sta:-2},failTxt:'เสียแรงผูกอยู่นานแต่ก็ข้ามมาได้'}]},
 {bio:['river'],title:'แพไม้เก่าเกยตื้น',text:'แพไม้ผุพังเกยอยู่ริมตลิ่งแม่น้ำ บนแพมีหีบผ้าใบเปียกชุ่มและขวดน้ำมัน',opts:[
  {label:'ลุยน้ำไปเปิดหีบผ้าใบ',check:{stat:'STR',dc:18},ok:{mat:'cloth',matN:2,mat2:'oil',gold:6},okTxt:'ลากหีบขึ้นฝั่งสำเร็จ ได้ผ้าทอ น้ำมัน และเหรียญทอง',fail:{sta:-3,st:{slow:2}},failTxt:'กระแสน้ำเชี่ยวพัดจนลื่นล้มเปียกปอน'},
  {label:'เก็บหินสีริมตลิ่งแทน',ok:{mat:'gem',matN:1},okTxt:'พบอัญมณีอัสทราเม็ดเล็ก ๆ สะท้อนแสงน้ำ'}]},
 {bio:['river'],title:'น้ำวนมานาประหลาด',text:'กลางแม่น้ำเกิดน้ำวนหมุนติ้วและมีประกายสีฟ้าวาบขึ้นจากก้นน้ำ',opts:[
  {label:'เพ่งสมาธิอ่านกระแสเวท',check:{stat:'INT',dc:19},ok:{mat:'crystal',matN:2,st:{strong:3}},okTxt:'ดึงผลึกมานาขึ้นมาจากขอบน้ำวนได้อย่างปลอดภัย',fail:{hp:-3,st:{weak:2}},failTxt:'คลื่นเวทสะท้อนกลับใส่ปาร์ตี้จนอ่อนแรง'},
  {label:'ล้างหน้าพักเหนื่อยริมน้ำ',ok:{hp:3,sta:3},okTxt:'น้ำเย็นใสช่วยให้ทุกคนสดชื่นขึ้น'}]},
 {bio:['cave'],title:'หินงอกผลึกมานา',text:'ผนังถ้ำเต็มไปด้วยผลึกแร่ที่ส่งเสียงหึ่ง ๆ เมื่อเดินเข้าใกล้',opts:[
  {label:'สกัดผลึกออกมาอย่างเบามือ',check:{stat:'DEX',dc:19},ok:{mat:'crystal',matN:2,gold:8},okTxt:'กะเทาะผลึกออกมาได้สมบูรณ์แบบ',fail:{hp:-4},failTxt:'หินถล่มลงมาเฉียดหัวทุกคน!'},
  {label:'เก็บเศษแร่ที่ร่วงอยู่บนพื้น',ok:{mat:'iron',matN:2},okTxt:'ได้แร่เหล็กมิธริลติดมือโดยไม่เสี่ยง'}]},
 {bio:['cave'],title:'ทางแยกมืดสนิท',text:'คบไฟส่องเห็นทางแยกสองสาย สายหนึ่งมีลมเย็นพัดออก อีกสายมีกลิ่นดินอับ',opts:[
  {label:'ดมกลิ่นและฟังเสียงลมเพื่อเลือกทาง',check:{stat:'WIS',dc:18},ok:{st:{focus:3},mat:'bone',matN:2},okTxt:'เลือกทางลัดที่ปลอดภัยและเก็บกระดูกมังกรโบราณได้ระหว่างทาง',fail:{sta:-3},failTxt:'เดินหลงวนอยู่ในถ้ำพักใหญ่กว่าจะหาทางออกเจอ'},
  {label:'จุดน้ำมันตะเกียงส่องทางเดินช้า ๆ',ok:{sta:-1},okTxt:'ค่อย ๆ เดินผ่านความมืดไปได้อย่างปลอดภัย'}]},
 {bio:['mine'],title:'รถรางแร่เก่าค้างราง',text:'รถรางเหล็กบรรทุกหินแร่เต็มคันจอดนิ่งอยู่กลางอุโมงค์เหมืองร้าง',opts:[
  {label:'ช่วยกันดันรถรางเปิดทางลับ',check:{stat:'STR',dc:19},ok:{mat:'iron',matN:3,gold:10},okTxt:'ดันรถรางพ้นทาง พบสายแร่และเหรียญของคนงานเก่า!',fail:{sta:-3,hp:-2},failTxt:'รถรางตกรางกระแทกแขนขาทุกคน'},
  {label:'หยิบตะเกียงน้ำมันข้างรถราง',ok:{mat:'oil',matN:2},okTxt:'ได้น้ำมันตะเกียงเวทสภาพดีมาเก็บไว้'}]},
 {bio:['mine'],title:'ก๊าซเหมืองรั่วซึม',text:'กลิ่นกำมะถันฉุนกึกลอยออกมาจากรอยแยกผนังเหมืองด้านหน้า',opts:[
  {label:'กลั้นหายใจวิ่งฝ่าออกไป',check:{stat:'CON',dc:18},ok:{mat:'gem',matN:1},okTxt:'ฝ่าออกมาได้สบายแถมคว้าอัญมณีข้างทางติดมือมาด้วย',fail:{hp:-3,st:{poison:3}},failTxt:'สูดไอพิษเข้าไปเต็มปอด!'},
  {label:'เดินอ้อมอุโมงค์เก่า',ok:{sta:-2},okTxt:'เสียแรงเดินอ้อมแต่ไม่โดนพิษ'}]},
 {bio:['swamp'],title:'ดอกบัวพิษสีม่วง',text:'กลางหนองน้ำโคลนมีดอกบัวสีม่วงสดบานอยู่ รอบ ๆ เต็มไปด้วยฟองอากาศ',opts:[
  {label:'เก็บเกสรและถุงพิษอย่างเชี่ยวชาญ',check:{stat:'INT',dc:19},ok:{mat:'venom',matN:2,mat2:'herb'},okTxt:'สกัดถุงพิษและสมุนไพรได้ครบถ้วน',fail:{st:{poison:3}},failTxt:'ละอองเกสรฟุ้งกระจายใส่ทุกคน!'},
  {label:'โยนก้อนหินเช็กพื้นโคลนแล้วเดินเลี่ยง',ok:{st:{focus:2}},okTxt:'ผ่านจุดโคลนดูดไปได้อย่างราบรื่น'}]},
 {bio:['swamp'],title:'ซากเกวียนจมโคลน',text:'ล้อเกวียนไม้โผล่พ้นน้ำโคลน ดูเหมือนจะมีลังสินค้าค้างอยู่ครึ่งใบ',opts:[
  {label:'ช่วยกันดึงลังขึ้นจากโคลน',check:{stat:'STR',dc:18},ok:{gold:10,mat:'cloth',matN:2},okTxt:'ลากลังขึ้นมาสำเร็จ พบผ้าทอและเหรียญทอง!',fail:{sta:-3,st:{slow:3}},failTxt:'โคลนดูดรองเท้าจนเดินแทบไม่ไหว'},
  {label:'ปล่อยทิ้งไว้แล้วรีบเดินต่อ',ok:{},okTxt:'ไม่เสียเวลาและไม่เปื้อนโคลน'}]},
 {bio:['ruins'],title:'แท่นจารึกอักขระโบราณ',text:'เสาหินกลางซากปรักหักมีอักขระเรืองแสงจาง ๆ คล้ายคาถาเสริมพลัง',opts:[
  {label:'ถอดความอักขระโบราณ',check:{stat:'INT',dc:20},ok:{st:{strong:4,regen:3},mat:'essence',matN:1},okTxt:'อักขระตอบสนอง มอบพลังอุ่น ๆ และแก่นวิญญาณให้ปาร์ตี้!',fail:{st:{weak:3},hp:-2},failTxt:'อ่านผิดจังหวะจนอักขระระเบิดพลังใส่'},
  {label:'เก็บชิ้นส่วนกระดูกและผ้าคลุมรอบแท่น',ok:{mat:'bone',matN:1,mat2:'cloth'},okTxt:'เก็บวัตถุดิบได้โดยไม่แตะต้องคาถา'}]},
 {bio:['ruins'],title:'รูปปั้นอัศวินไร้หัว',text:'รูปปั้นหินโบราณถือถ้วยเหล็กที่มีประกายแสงสะท้อนอยู่ด้านใน',opts:[
  {label:'โค้งคำนับแล้วหยิบของในถ้วย',check:{stat:'CHA',dc:18},ok:{gold:12,mat:'essence',matN:1},okTxt:'รูปปั้นนิ่งสงบ ราวกับยอมรับในความเคารพของปาร์ตี้',fail:{hp:-4},failTxt:'กับดักใบมีดหินพุ่งออกจากฐานรูปปั้น!'},
  {label:'เดินผ่านอย่างสำรวม',ok:{sta:2},okTxt:'รู้สึกจิตใจสงบขึ้นเล็กน้อย'}]},
 {bio:['any'],title:'หีบเก่าข้างทาง',text:'หีบไม้ผุครึ่งหนึ่งโผล่พ้นพงหญ้า ดูเหมือนยังไม่เคยมีใครเปิด',opts:[
  {label:'งัดหีบ',check:{stat:'DEX',dc:19},ok:{gold:12,mat:'iron',matN:1},okTxt:'ล็อกเปิดออกเบา ๆ ข้างในมีเหรียญทองและชิ้นส่วนเหล็ก',fail:{hp:-3},failTxt:'กับดักเข็มพิษดีดใส่มือทุกคน'},
  {label:'เดินผ่านไป',ok:{},okTxt:'ปาร์ตี้ไม่ยุ่งกับของแปลกปลอม'}]},
 {bio:['any'],title:'พายุฝนกระหน่ำ',text:'ฟ้าครึ้มและฝนเทลงมาทันที ทางเดินกลายเป็นโคลน',opts:[
  {label:'หาที่หลบ',check:{stat:'DEX',dc:18},ok:{sta:2},okTxt:'ใต้โขดหินแห้งพอดี รอฝนซาได้สบาย',fail:{sta:-3,st:{slow:3}},failTxt:'หาที่หลบไม่ทัน เปียกและเหนื่อย ขาหนักอึ้ง'},
  {label:'ฝ่าฝนไปเลย',ok:{sta:-2},okTxt:'ฝ่าไปได้แต่หมดแรงไปบ้าง'}]}
],

NPCS:[
 {name:'เซเรน่า',role:'นักเล่นแร่แปรธาตุพเนจร',greet:'อ๊ะ นักผจญภัยนี่นา! แถวนี้มานาแปรปรวนแปลก ๆ พวกเธอกำลังมุ่งหน้าไปที่ไหนกันเหรอ?'},
 {name:'เกรย์',role:'อัศวินพเนจรแห่งเอลเดรีย',greet:'ระวังตัวด้วยล่ะ แถวนี้มีกลิ่นอายอสูรเข้มข้นขึ้นตั้งแต่เมื่อคืน'},
 {name:'ลูมิเอล',role:'ซิสเตอร์ผู้แสวงบุญ',greet:'ขอแสงศักดิ์สิทธิ์คุ้มครองนะคะ พวกท่านกำลังออกเดินทางไกลอยู่ใช่ไหมคะ?'},
 {name:'แกเร็ธ',role:'ช่างตีเหล็กพเนจร',greet:'ฮ่า ๆ เจอคนมีฝีมือระหว่างทางจนได้ แวะคุยกันสักหน่อยไหมพวกหนุ่มสาว?'},
 {name:'เอริส',role:'พรานสาวแห่งป่าซิลวา',greet:'ชู่ว... เบาเสียงหน่อย ฉันเพิ่งเห็นรอยเท้าอสูรผ่านตรงนี้ไปเมื่อครู่นี้เอง'}
],

SIDE_QUESTS:[
 {type:'hunt',title:'ล่าเฟนริลจ่าฝูงสีชาด',bio:'forest',target:'เฟนริลสีชาด คริมสัน',desc:'อสูรจ่าฝูงคอยดักปล้นคาราวานในเขตป่า ลองมุ่งหน้าเข้าเส้นทาง "ป่า" เพื่อกำจัดมัน',
  hint:'ฉันเห็นมันซุ่มอยู่ลึกเข้าไปในทาง "ป่า" ถ้าพวกเธอเลือกเข้าป่าต้องเจอมันแน่',reward:{gold:18,mat:'fang',matN:2,fame:15}},
 {type:'hunt',title:'ปราบไวเวิร์นคลื่นเสียง',bio:'cave',target:'ไวเวิร์นคลื่นเสียง น็อกซ์',desc:'อสูรมีปีกในถ้ำส่งเสียงคำรามจนไม่มีใครกล้าเข้าใกล้ เลือกเส้นทาง "ถ้ำ" เพื่อปราบมัน',
  hint:'เสียงร้องมันดังมาจากทาง "ถ้ำ" หากพวกท่านไปทางถ้ำช่วยจัดการมันทีเถอะ',reward:{gold:20,mat:'crystal',matN:2,fame:15}},
 {type:'hunt',title:'สยบพญางูวารีลูนาเรีย',bio:'river',target:'อสรพิษวารี อควาเรีย',desc:'อสูรน้ำทำลายแพข้ามฟากในแม่น้ำ เลือกเส้นทาง "แม่น้ำ" เพื่อปราบมัน',
  hint:'มันว่ายวนอยู่ตรงช่วง "แม่น้ำ" นี่เอง ถ้าเลือกไปทางแม่น้ำจะเจอมันแน่นอน',reward:{gold:18,mat:'gem',matN:2,fame:15}},
 {type:'hunt',title:'หยุดโกเลมมิธริลคลั่ง',bio:'mine',target:'โกเลมแกนศิลา ไททัน',desc:'โกเลมในเหมืองอาละวาดปิดเส้นทางลำเลียงแร่ เลือกเส้นทาง "เหมือง" เพื่อปราบมัน',
  hint:'เจ้าตัวใหญ่เดินเพ่นพ่านอยู่แถว "เหมือง" ถ้าผ่านไปทางเหมืองฝากจัดการด้วยนะ',reward:{gold:24,mat:'iron',matN:3,fame:18}},
 {type:'hunt',title:'ปลดปล่อยอัศวินดูลาฮาน',bio:'ruins',target:'อัศวินทมิฬ ดูลาฮาน',desc:'วิญญาณอัศวินแผ่ไอคำสาปจากซากปรักหัก เลือกเส้นทาง "ซากปรักหัก" เพื่อปลดปล่อยมัน',
  hint:'ไอมืดมันแผ่ออกมาจากทาง "ซากปรักหัก" ชัดเจนเลย',reward:{gold:24,mat:'essence',matN:2,fame:20}},
 {type:'puzzle',title:'ผนึกแห่งเงามายา',desc:'NPC ฝากปริศนาเปิดผนึกโบราณไว้ ลองตีความคำใบ้ที่เขากระซิบเป็นนัย ๆ แล้วตอบคำไขปริศนา',
  hint:'"ข้าไร้ร่างแต่ตามเจ้าทุกฝีก้าว ยามตะวันฉายข้าทอดยาว ยามมืดมิดข้าหายไปกับความมืด..."',
  answers:['เงา','shadow'],reward:{gold:20,mat:'essence',matN:2,fame:18}},
 {type:'puzzle',title:'ปริศนาแห่งสายน้ำลูนาเรีย',desc:'แผ่นหินโบราณต้องการคำตอบที่ซ่อนอยู่ในคำพูดของ NPC',
  hint:'"ข้ามีปากแต่พูดไม่ได้ มีเตียงแต่นอนไม่หลับ ไหลรินไม่เคยหยุดพักตลอดกาล..."',
  answers:['แม่น้ำ','สายน้ำ','ลำธาร','river'],reward:{gold:18,mat:'crystal',matN:2,fame:16}},
 {type:'puzzle',title:'ปริศนาเปลวเพลิงนิรันดร์',desc:'คบไฟเก่าสลักคำถามที่ต้องใช้ไหวพริบในการไข',
  hint:'"ยิ่งป้อนอาหารให้ข้า ข้ายิ่งเติบโตเริงระบำ แต่หากให้ข้าดื่มน้ำเพียงหยดเดียว ข้าก็ดับสิ้น..."',
  answers:['ไฟ','เปลวไฟ','เพลิง','fire'],reward:{gold:18,mat:'oil',matN:2,fame:16}}
],

SEEDS:{
 place:['นครลอยฟ้าแอสทรา','ป่าแสงจันทร์ซิลวาเนีย','ปราสาทจมสมุทรลูนาเรีย','หุบเขาผลึกมานาอัลเทีย','เมืองกลไกไอน้ำโครนอส','อารามเหนือก้อนเมฆเซเลสเทีย','เหมืองมิธริลกลางภูเขาไฟ','สุสานอัศวินแห่งหุบเขาแดง'],
 tone:['ผจญภัยแฟนตาซีเข้มข้น','ลึกลับน่าค้นหา','มหากาพย์ผู้กล้า','ดาร์กแฟนตาซีเบา ๆ','อบอุ่นปนตลกสไตล์ปาร์ตี้อนิเมะ'],
 twist:['จอมมารแท้จริงคือผู้พิทักษ์ที่ถูกคำสาป','พระจันทร์สีครามหายไปจากท้องฟ้า','ผู้คนในเมืองค่อย ๆ ลืมความทรงจำของตัวเอง','หอคอยโบราณใต้ดินเริ่มส่งเสียงกลองปลุกอสูร','ฤดูกาลทั้งสี่สลับกันภายในวันเดียว'],
 hook:['กิลด์นักผจญภัยเอลเดรียออกประกาศภารกิจด่วนระดับ S','คาราวานเสบียงของอาณาจักรหายสาบสูญในม่านหมอก','เจ้าหญิงนักบวชส่งสารขอความช่วยเหลือมายังเมืองชายแดน','ผลึกคุ้มครองเมืองถูกขโมยไปเมื่อคืนวันเพ็ญ','รอยแยกมิติเปิดออกเหนือชายป่าทำให้อสูรทะลักออกมา']
},

SLOTS:[['weapon','อาวุธ'],['head','หมวก'],['body','ชุด/เกราะ/ผ้าคลุม'],['legs','กางเกง'],['feet','รองเท้า'],['acc1','ประดับ 1'],['acc2','ประดับ 2']],
WTN:{sword:'ดาบ',spear:'หอก',knuckles:'สนับมือ',bow:'ธนู',dagger:'กริช',staff:'ไม้เท้าเวท',mace:'กระบอง/คทา',lute:'เครื่องดนตรี'},

EQUIP:{
 sword:{n:'ดาบสั้น',s:'weapon',wt:'sword',tier:0,atk:1,dt:'phys',el:'earth'},
 spear:{n:'หอกฝึกหัด',s:'weapon',wt:'spear',tier:0,atk:1,dt:'phys',el:'earth'},
 knuckles:{n:'สนับมือหนัง',s:'weapon',wt:'knuckles',tier:0,atk:1,dt:'phys',el:'fire'},
 bow:{n:'ธนูสั้น',s:'weapon',wt:'bow',tier:0,atk:1,dt:'phys',el:'wind'},
 dagger:{n:'กริชเหล็ก',s:'weapon',wt:'dagger',tier:0,atk:1,dt:'phys',el:'dark'},
 staff:{n:'ไม้เท้าเวท',s:'weapon',wt:'staff',tier:0,atk:1,dt:'magic',el:'fire'},
 mace:{n:'กระบองศักดิ์สิทธิ์',s:'weapon',wt:'mace',tier:0,atk:1,dt:'phys',el:'light'},
 lute:{n:'พิณไม้',s:'weapon',wt:'lute',tier:0,atk:1,dt:'magic',el:'wind'},
 longsword:{n:'ดาบยาวอัศวิน',s:'weapon',wt:'sword',tier:1,cost:28,atk:3,dt:'phys',el:'earth'},
 greatsword:{n:'ดาบใหญ่มิธริล',s:'weapon',wt:'sword',tier:2,cost:46,atk:5,STR:1,dt:'phys',el:'light'},
 fangsword:{n:'ดาบเขี้ยวเฟนริล',s:'weapon',wt:'sword',tier:0,atk:4,STR:1,dt:'phys',el:'fire'},
 pike:{n:'หอกยาวเอลเดรีย',s:'weapon',wt:'spear',tier:1,cost:28,atk:3,def:1,dt:'phys',el:'earth'},
 halberd:{n:'ง้าวศึกวาลคีรี',s:'weapon',wt:'spear',tier:2,cost:46,atk:5,CON:1,dt:'phys',el:'light'},
 ironhalberd:{n:'หอกมิธริล',s:'weapon',wt:'spear',tier:0,atk:4,def:1,dt:'phys',el:'earth'},
 brassfist:{n:'สนับมือทองเหลือง',s:'weapon',wt:'knuckles',tier:1,cost:26,atk:3,sta:1,dt:'phys',el:'earth'},
 warfist:{n:'ถุงมือเหล็กศึก',s:'weapon',wt:'knuckles',tier:2,cost:44,atk:5,STR:1,dt:'phys',el:'fire'},
 spikedfist:{n:'สนับมือเขี้ยวอสูร',s:'weapon',wt:'knuckles',tier:0,atk:4,STR:1,dt:'phys',el:'fire'},
 longbow:{n:'ธนูยาวซิลวา',s:'weapon',wt:'bow',tier:1,cost:28,atk:3,dt:'phys',el:'wind'},
 recurvebow:{n:'ธนูโค้งสายลม',s:'weapon',wt:'bow',tier:2,cost:46,atk:5,DEX:1,dt:'phys',el:'wind'},
 hunterbow:{n:'ธนูพฤกษาเวท',s:'weapon',wt:'bow',tier:0,atk:4,DEX:1,dt:'phys',el:'wind'},
 stilleto:{n:'กริชปลายแหลม',s:'weapon',wt:'dagger',tier:1,cost:26,atk:3,DEX:1,dt:'phys',el:'dark'},
 shadowdirk:{n:'กริชเงาจันทร์',s:'weapon',wt:'dagger',tier:2,cost:45,atk:5,DEX:1,dt:'phys',el:'dark'},
 venomdagger:{n:'กริชอสรพิษ',s:'weapon',wt:'dagger',tier:0,atk:4,DEX:1,dt:'phys',el:'water'},
 crystalstaff:{n:'ไม้เท้าผลึกมานา',s:'weapon',wt:'staff',tier:1,cost:28,atk:3,INT:1,dt:'magic',el:'water'},
 arcstaff:{n:'ไม้เท้าอาคมแอสทรา',s:'weapon',wt:'staff',tier:2,cost:48,atk:5,INT:2,dt:'magic',el:'light'},
 crystalrod:{n:'คทาผลึกมานา',s:'weapon',wt:'staff',tier:0,atk:4,INT:1,dt:'magic',el:'water'},
 holymace:{n:'คทาแสงลูมิน่า',s:'weapon',wt:'mace',tier:1,cost:28,atk:3,WIS:1,dt:'phys',el:'light'},
 warhammer:{n:'ค้อนศักดิ์สิทธิ์',s:'weapon',wt:'mace',tier:2,cost:46,atk:5,WIS:1,dt:'phys',el:'light'},
 sunmace:{n:'คทาตะวัน',s:'weapon',wt:'mace',tier:0,atk:4,WIS:1,dt:'phys',el:'fire'},
 oaklute:{n:'พิณไม้โอ๊ค',s:'weapon',wt:'lute',tier:1,cost:26,atk:3,CHA:1,dt:'magic',el:'wind'},
 grandharp:{n:'พิณทองคำเซเลสเทีย',s:'weapon',wt:'lute',tier:2,cost:46,atk:5,CHA:2,dt:'magic',el:'light'},
 silverlute:{n:'พิณแสงจันทร์',s:'weapon',wt:'lute',tier:0,atk:4,CHA:1,dt:'magic',el:'water'},
 cap:{n:'หมวกหนัง',s:'head',tier:1,cost:12,def:1},
 hood:{n:'ฮู้ดนักเวท',s:'head',tier:1,cost:14,INT:1,sta:1,mdef:1},
 bandana:{n:'ผ้าคาดหน้าผาก',s:'head',tier:1,cost:12,DEX:1,sta:1},
 hunterhat:{n:'หมวกปีกพราน',s:'head',tier:1,cost:15,WIS:1,DEX:1},
 feathercap:{n:'หมวกขนนก',s:'head',tier:1,cost:15,CHA:1,mdef:1},
 ironcap:{n:'หมวกเหล็กเบา',s:'head',tier:1,cost:18,def:2},
 helm:{n:'หมวกเหล็กศึก',s:'head',tier:2,cost:26,def:2,hp:3},
 circlet:{n:'รัดเกล้าอาคม',s:'head',tier:2,cost:28,INT:2,mdef:2},
 crownlet:{n:'รัดเกล้าศักดิ์สิทธิ์',s:'head',tier:2,cost:28,WIS:2,hp:2},
 shadowmask:{n:'หน้ากากเงา',s:'head',tier:2,cost:26,DEX:2,def:1},
 leather:{n:'เกราะหนัง',s:'body',tier:0,def:1},
 robe:{n:'ผ้าคลุมเวท',s:'body',tier:0,sta:2,mdef:1},
 tunic:{n:'เสื้อนักเดินทาง',s:'body',tier:1,cost:18,hp:2,sta:2},
 mail:{n:'เกราะโซ่',s:'body',tier:1,cost:30,def:3,hp:2},
 cloak:{n:'ผ้าคลุมเงา',s:'body',tier:1,cost:28,def:1,mdef:1,DEX:1},
 acolyterobe:{n:'เสื้อคลุมนักบวช',s:'body',tier:1,cost:26,mdef:2,WIS:1},
 bardcoat:{n:'เสื้อคลุมนักดนตรี',s:'body',tier:1,cost:26,def:1,CHA:2},
 beastarmor:{n:'เกราะหนังอสูร',s:'body',tier:0,def:3,hp:3},
 plate:{n:'เกราะแผ่นมิธริล',s:'body',tier:2,cost:50,def:5,hp:4},
 mystic:{n:'เสื้อคลุมมนตรา',s:'body',tier:2,cost:48,mdef:4,INT:2},
 rangervest:{n:'เสื้อเกราะพราน',s:'body',tier:2,cost:44,def:3,DEX:2},
 paladinmail:{n:'เกราะแสงศักดิ์สิทธิ์',s:'body',tier:2,cost:50,def:4,mdef:2,WIS:1},
 trousers:{n:'กางเกงหนัง',s:'legs',tier:1,cost:12,def:1},
 clothpants:{n:'กางเกงผ้าเวท',s:'legs',tier:1,cost:13,mdef:1,sta:1},
 swiftpants:{n:'กางเกงว่องไว',s:'legs',tier:1,cost:16,DEX:1,sta:1},
 guardleggings:{n:'สนับแข้งหนังแข็ง',s:'legs',tier:1,cost:18,def:2,hp:1},
 nomadpants:{n:'กางเกงนักเดินทาง',s:'legs',tier:1,cost:15,CON:1,sta:1},
 greaves:{n:'เกราะขาเหล็ก',s:'legs',tier:2,cost:26,def:3,hp:2},
 runepants:{n:'กางเกงรูนเวท',s:'legs',tier:2,cost:26,mdef:2,INT:1},
 shadowgreaves:{n:'สนับแข้งเงา',s:'legs',tier:2,cost:26,def:1,DEX:2},
 holycuisses:{n:'เกราะขาแสง',s:'legs',tier:2,cost:28,def:2,WIS:1,mdef:1},
 brawlerwraps:{n:'ผ้าพันขานักสู้',s:'legs',tier:2,cost:24,STR:1,CON:1,sta:2},
 boots:{n:'รองเท้าเดินทาง',s:'feet',tier:0,sta:1},
 sandals:{n:'รองเท้าสานเบา',s:'feet',tier:1,cost:12,sta:2},
 swiftboots:{n:'รองเท้าว่องไว',s:'feet',tier:1,cost:20,DEX:1,sta:1},
 runeboots:{n:'รองเท้ารูน',s:'feet',tier:1,cost:20,mdef:1,sta:1},
 leatherboots:{n:'บูทหนังหนา',s:'feet',tier:1,cost:18,def:1,hp:1},
 scoutboots:{n:'รองเท้านำทาง',s:'feet',tier:1,cost:20,WIS:1,sta:1},
 ironboots:{n:'รองเท้าเหล็ก',s:'feet',tier:2,cost:26,def:2,hp:2},
 windboots:{n:'รองเท้าสายลม',s:'feet',tier:2,cost:28,DEX:2,sta:2},
 arcaneboots:{n:'บูทอาคม',s:'feet',tier:2,cost:28,INT:1,mdef:2},
 nobleboots:{n:'บูทขุนนาง',s:'feet',tier:2,cost:26,CHA:2,sta:1},
 charm:{n:'เครื่องรางสุขภาพ',s:'acc',tier:1,cost:16,hp:3},
 ring:{n:'แหวนพลัง',s:'acc',tier:1,cost:20,STR:1},
 wardring:{n:'แหวนต้านเวทย์',s:'acc',tier:1,cost:20,mdef:2},
 dexring:{n:'แหวนว่องไว',s:'acc',tier:1,cost:20,DEX:1},
 wisbead:{n:'ลูกประคำจิตสงบ',s:'acc',tier:1,cost:20,WIS:1},
 charmbrooch:{n:'เข็มกลัดเสน่ห์',s:'acc',tier:1,cost:20,CHA:1},
 amulet:{n:'สร้อยปัญญา',s:'acc',tier:2,cost:30,INT:1,WIS:1,mdef:1},
 vigor:{n:'ตราแห่งความอึด',s:'acc',tier:2,cost:28,sta:2,hp:3},
 fangneck:{n:'สร้อยเขี้ยวเฟนริล',s:'acc',tier:2,cost:30,STR:1,atk:1},
 ironseal:{n:'ตราเกราะเหล็ก',s:'acc',tier:2,cost:28,def:2,CON:1},
 luckyring:{n:'แหวนอัญมณีอัสทรา',s:'acc',tier:0,CHA:2,DEX:1},
 sw_magma:{s:'weapon',wt:'sword',n:'ดาบอัคนีสุริยัน',tier:3,cost:95,atk:9,STR:3,el:'fire',dt:'phys'},
 sp_glacier:{s:'weapon',wt:'spear',n:'หอกเหมันต์นิรันดร์',tier:3,cost:95,atk:8,CON:3,def:2,el:'water',dt:'phys'},
 kn_aether:{s:'weapon',wt:'knuckles',n:'สนับมือพายุสวรรค์',tier:3,cost:95,atk:8,DEX:3,STR:2,el:'wind',dt:'phys'},
 bw_eclipse:{s:'weapon',wt:'bow',n:'ธนูสุริยุปราคา',tier:3,cost:98,atk:9,DEX:4,el:'light',dt:'phys'},
 dg_void:{s:'weapon',wt:'dagger',n:'มีดสั้นสุญญากาศ',tier:3,cost:95,atk:8,DEX:4,el:'dark',dt:'phys'},
 st_frost:{s:'weapon',wt:'staff',n:'คทาธารน้ำแข็งนิรันดร์',tier:3,cost:98,atk:9,INT:4,mp:6,el:'water',dt:'magic'},
 mc_seraph:{s:'weapon',wt:'mace',n:'คทาเซราฟิม',tier:3,cost:96,atk:8,WIS:4,mp:5,el:'light',dt:'magic'},
 lt_astral:{s:'weapon',wt:'lute',n:'พิณดาราจักร',tier:3,cost:96,atk:8,CHA:4,mp:5,el:'wind',dt:'magic'},
 body_aether:{s:'body',n:'เกราะปีกอีเธอร์',tier:3,cost:92,def:6,mdef:5,hp:10,DEX:2},
 body_abyss:{s:'body',n:'เกราะอเวจี',tier:4,cost:125,def:8,mdef:6,hp:14,STR:2,CON:2},
 head_seraph:{s:'head',n:'รัดเกล้าเซราฟิม',tier:3,cost:80,def:3,mdef:5,mp:6,INT:2,WIS:2},
 legs_wind:{s:'legs',n:'สนับแข้งวายุสวรรค์',tier:3,cost:78,def:4,mdef:3,DEX:3,sta:3},
 feet_void:{s:'feet',n:'รองเท้าก้าวข้ามมิติ',tier:4,cost:110,def:4,mdef:4,DEX:4,CON:2},
 ring_void:{s:'acc',n:'แหวนแกนสุญญากาศ',tier:4,cost:115,INT:4,STR:3,mp:8,hp:6}
},

BOOKS:{
 bk_cleave:{n:'คัมภีร์ฟาดปฐพี',tier:1,cost:34,ab:{name:'ฟาดปฐพี',desc:'ฟาดอาวุธธาตุดินแรงและมีโอกาสคริ',type:'damage',targetType:'single_enemy',dt:'phys',el:'earth',power:6,cost:2,sc:{STR:.03},crit:1,fx:{cd:1}}},
 bk_pierce:{n:'คัมภีร์ศรวายุ',tier:1,cost:34,ab:{name:'ศรวายุ',desc:'ยิงศรธาตุลมเข้าจุดสำคัญ',type:'damage',targetType:'single_enemy',dt:'phys',el:'wind',power:6,cost:2,sc:{DEX:.035},crit:1,fx:{cd:1}}},
 bk_venom:{n:'คัมภีร์พิษมืด',tier:1,cost:28,ab:{name:'ใบมีดอาบพิษ',desc:'ฟันธาตุมืดทำให้ศัตรูติดพิษ',type:'damage',targetType:'single_enemy',dt:'phys',el:'dark',power:3,cost:1,sc:{DEX:.02},st:'poison',fx:{cd:1}}},
 bk_frost:{n:'คัมภีร์คลื่นวารี',tier:1,cost:32,ab:{name:'คลื่นวารี',desc:'เวทธาตุน้ำทำให้ศัตรูช้าลง',type:'damage',targetType:'single_enemy',dt:'magic',el:'water',power:5,cost:2,sc:{INT:.03},st:'slow',fx:{cd:1}}},
 bk_heal:{n:'คัมภีร์น้ำพุบำบัด',tier:1,cost:30,ab:{name:'น้ำพุบำบัด',desc:'ฟื้น HP เพื่อน 1 คน (บวกตาม % Max HP) ล้างดีบัฟสุ่ม 1 อย่าง และแปลงส่วนเกินเป็นเกราะ',type:'heal',targetType:'single_ally',el:'water',power:6,cost:2,sc:{WIS:.03},fx:{cd:1}}},
 bk_focus:{n:'คัมภีร์สมาธินิ่ง',tier:1,cost:26,ab:{name:'รวมสมาธิ',desc:'มอบโล่และจดจ่อ (+2 เต๋า d20 · 4 เทิร์น) ให้เพื่อน 1 คน',type:'shield',targetType:'single_ally',el:'wind',prio:1,power:4,cost:1,sc:{WIS:.02},st:'focus',fx:{cd:1}}},
 bk_bash:{n:'คัมภีร์กระแทกศิลา',tier:1,cost:30,ab:{name:'กระแทกศิลา',desc:'กระแทกธาตุดินให้ศัตรูอ่อนแรง',type:'damage',targetType:'single_enemy',dt:'phys',el:'earth',power:4,cost:1,sc:{CON:.03},st:'weak',fx:{cd:1}}},
 bk_spark:{n:'คัมภีร์ประกายแสง',tier:1,cost:28,ab:{name:'ประกายแสง',desc:'ยิงลูกเวทธาตุแสงเร็ว ใช้มานาน้อย',type:'damage',targetType:'single_enemy',dt:'magic',el:'light',power:4,cost:1,sc:{INT:.025},fx:{cd:1}}},
 bk_bolt:{n:'คัมภีร์ลำแสงพิพากษา',tier:2,cost:50,ab:{name:'ลำแสงพิพากษา',desc:'ยิงแสงศักดิ์สิทธิ์จนศัตรูมึนงง',type:'damage',targetType:'single_enemy',dt:'magic',el:'light',power:6,cost:3,sc:{INT:.035},st:'stun',fx:{cd:2}}},
 bk_ward:{n:'คัมภีร์โล่แสง',tier:2,cost:46,ab:{name:'โล่แสง',desc:'มอบโล่ศักดิ์สิทธิ์และเกราะแกร่ง (ลดดาเมจ -28% · 4 เทิร์น) ให้เพื่อน 1 คน',type:'shield',targetType:'single_ally',el:'light',prio:1,power:6,cost:2,sc:{WIS:.03},st:'fortify',fx:{cd:2}}},
 bk_inferno:{n:'คัมภีร์เปลวเพลิงคลั่ง',tier:2,cost:54,ab:{name:'เปลวเพลิงคลั่ง',desc:'ยิงเปลวเพลิง ทอย d20 ฮิตแรก แล้วทอยเหรียญตีซ้ำเป้าเดิมทีละเหรียญ ×2 (สูงสุด 3 ฮิต · พลาดหยุดทันที) + เผาไหม้',type:'damage',targetType:'single_enemy',dt:'magic',el:'fire',hits:3,power:6,cost:3,sc:{INT:.04},st:'burn',fx:{dc:10,coin:2,cd:1}}},
 bk_shadow:{n:'คัมภีร์ฟันเงา',tier:2,cost:52,ab:{name:'ฟันเงา',desc:'ฟันธาตุมืดเร็วเหมือนเงา ต้องทอย d20 ให้ถึง 11',type:'damage',targetType:'single_enemy',dt:'phys',el:'dark',power:9,cost:3,sc:{STR:.02,DEX:.03},crit:1,fx:{dc:11,cd:1}}},
 bk_meteor:{n:'คัมภีร์อุกกาบาต',tier:3,cost:95,ab:{name:'ฝนอุกกาบาต',desc:'เวทไฟถล่มศัตรูทุกตัวพร้อมเผาไหม้',type:'damage',targetType:'all_enemies',dt:'magic',el:'fire',aoe:true,power:10,cost:6,sc:{INT:.035},st:'burn',fx:{cd:1}}},
 bk_blizzard:{n:'คัมภีร์พายุหิมะ',tier:3,cost:95,ab:{name:'พายุเหมันต์',desc:'เวทน้ำแข็งโจมตีหมู่และทำให้ศัตรูช้าลง',type:'damage',targetType:'all_enemies',dt:'magic',el:'water',aoe:true,power:9,cost:6,sc:{INT:.035},st:'slow',fx:{cd:1}}},
 bk_sanctuary:{n:'คัมภีร์วิหารศักดิ์สิทธิ์',tier:3,cost:98,ab:{name:'วิหารแห่งแสง',desc:'ฟื้น HP ทั้งปาร์ตี้พร้อมล้างดีบัฟและแปลงส่วนเกินเป็นเกราะ',type:'heal',targetType:'all_allies',el:'light',aoe:true,cleanse:true,power:7,cost:6,sc:{WIS:.035},fx:{cd:2}}},
 /* --- 30 สกิลธาตุใหม่ (ธาตุละ 5 สกิล · ครบ 6 ธาตุ · Tier 1–3) --- */
 /* ธาตุดิน (earth) */
 bk_e_tap:{n:'คัมภีร์ศิลากระตุ้น',tier:1,cost:24,elemBook:1,ab:{name:'ศิลากระตุ้น',desc:'ปาหินเวทออกก่อน (Priority) ใช้ ST น้อย แปะออร่าดินเปิดคอมโบ',type:'damage',targetType:'single_enemy',dt:'phys',el:'earth',prio:1,power:3,cost:1,sc:{STR:.02,CON:.015},fx:{cd:1}}},
 bk_e_quake:{n:'คัมภีร์สั่นสะเทือนพสุธา',tier:1,cost:32,elemBook:1,ab:{name:'สั่นสะเทือนพสุธา',desc:'กระแทกดินทำให้ศัตรูเปราะบาง (รับดาเมจ +25%)',type:'damage',targetType:'single_enemy',dt:'phys',el:'earth',power:4,cost:2,sc:{STR:.025,CON:.02},st:'vulnerable',fx:{cd:1}}},
 bk_e_wall:{n:'คัมภีร์กำแพงศิลา',tier:2,cost:46,elemBook:1,ab:{name:'กำแพงศิลา',desc:'ออกก่อน (Priority) กางโล่ธาตุดินให้ทั้งปาร์ตี้พร้อมติดแกร่ง',type:'shield',targetType:'all_allies',el:'earth',aoe:true,prio:1,power:5,cost:3,sc:{WIS:.035},st:'fortify',fx:{cd:2}}},
 bk_e_crush:{n:'คัมภีร์หอกศิลาทลายเกราะ',tier:2,cost:54,elemBook:1,ab:{name:'หอกศิลาทลายเกราะ',desc:'แทงศิลาธาตุดินเจาะเกราะรุนแรงและคริได้',type:'damage',targetType:'single_enemy',dt:'phys',el:'earth',pierce:true,crit:1,power:8,cost:3,sc:{STR:.035,CON:.02},fx:{cd:1}}},
 bk_e_titan:{n:'คัมภีร์ธรณีพิโรธ',tier:3,cost:94,elemBook:1,ab:{name:'ธรณีพิโรธ',desc:'สั่นสะเทือนพื้นดินถล่มศัตรูทั้งสนามพร้อมทำให้มึนงง',type:'damage',targetType:'all_enemies',dt:'phys',el:'earth',aoe:true,power:9,cost:6,sc:{STR:.035,CON:.025},st:'stun',fx:{cd:2}}},
 /* ธาตุน้ำ (water) */
 bk_wa_drop:{n:'คัมภีร์หยดวารีฉับไว',tier:1,cost:24,elemBook:1,ab:{name:'หยดวารีฉับไว',desc:'ยิงหยดน้ำออกก่อน (Priority) ใช้ MP น้อย แปะออร่าน้ำเปิดคอมโบ',type:'damage',targetType:'single_enemy',dt:'magic',el:'water',prio:1,power:3,cost:1,sc:{INT:.025},fx:{cd:1}}},
 bk_wa_mist:{n:'คัมภีร์หมอกเหมันต์',tier:1,cost:30,elemBook:1,ab:{name:'หมอกเหมันต์',desc:'พ่นหมอกน้ำแข็งธาตุน้ำทำให้ศัตรูอ่อนแรง (ตีเบาลง 25%)',type:'damage',targetType:'single_enemy',dt:'magic',el:'water',power:4,cost:2,sc:{INT:.025,WIS:.015},st:'weak',fx:{cd:1}}},
 bk_wa_veil:{n:'คัมภีร์ม่านวารีฟื้นฟู',tier:2,cost:48,elemBook:1,ab:{name:'ม่านวารีฟื้นฟู',desc:'ออกก่อน (Priority) คลื่นวารีฟื้น HP ทั้งทีมพร้อมติดฟื้นฟูต่อเนื่อง',type:'heal',targetType:'all_allies',el:'water',aoe:true,prio:1,power:5,cost:3,sc:{WIS:.035},st:'regen',fx:{cd:2}}},
 bk_wa_lance:{n:'คัมภีร์หอกธารน้ำแข็ง',tier:2,cost:54,elemBook:1,ab:{name:'หอกธารน้ำแข็ง',desc:'ยิงหอกน้ำแข็งเจาะเกราะแรงและทำให้ศัตรูช้าลง',type:'damage',targetType:'single_enemy',dt:'magic',el:'water',pierce:true,power:8,cost:3,sc:{INT:.035},st:'slow',fx:{cd:1}}},
 bk_wa_tidal:{n:'คัมภีร์มหาคลื่นสึนามิ',tier:3,cost:96,elemBook:1,ab:{name:'มหาคลื่นสึนามิ',desc:'ถล่มคลื่นน้ำยักษ์ใส่ศัตรูทุกตัวพร้อมทำให้เปราะบาง',type:'damage',targetType:'all_enemies',dt:'magic',el:'water',aoe:true,power:10,cost:6,sc:{INT:.04},st:'vulnerable',fx:{cd:2}}},
 /* ธาตุลม (wind) */
 bk_wi_gust:{n:'คัมภีร์สายลมจู่โจม',tier:1,cost:24,elemBook:1,ab:{name:'สายลมจู่โจม',desc:'ฟันลมออกก่อน (Priority) ใช้ ST น้อย แปะออร่าลมเปิดคอมโบ',type:'damage',targetType:'single_enemy',dt:'phys',el:'wind',prio:1,power:3,cost:1,sc:{DEX:.025},fx:{cd:1}}},
 bk_wi_gale:{n:'คัมภีร์พายุตัดกำลัง',tier:1,cost:30,elemBook:1,ab:{name:'พายุตัดกำลัง',desc:'ซัดคลื่นวายุทำให้ศัตรูช้าลงและลดความแม่นยำ',type:'damage',targetType:'single_enemy',dt:'magic',el:'wind',power:4,cost:2,sc:{INT:.025,DEX:.015},st:'slow',fx:{cd:1}}},
 bk_wi_tailwind:{n:'คัมภีร์สายลมหนุนหลัง',tier:2,cost:46,elemBook:1,ab:{name:'สายลมหนุนหลัง',desc:'ออกก่อน (Priority) บัฟจดจ่อให้ทั้งทีม (+SPD/+เต๋า) พร้อมฟื้น ST +3',type:'buff',targetType:'all_allies',el:'wind',aoe:true,prio:1,power:4,cost:2,staGain:3,sc:{WIS:.03},st:'focus',fx:{cd:2}}},
 bk_wi_slash:{n:'คัมภีร์คมดาบสุญญากาศ',tier:2,cost:54,elemBook:1,ab:{name:'คมดาบสุญญากาศ',desc:'ฟันคลื่นลมต่อเนื่อง 2 ฮิต มีโอกาสคริติคอลสูง',type:'damage',targetType:'single_enemy',dt:'phys',el:'wind',hits:2,crit:1,power:4,cost:3,sc:{DEX:.03,STR:.02},fx:{cd:1}}},
 bk_wi_tempest:{n:'คัมภีร์พายุทอร์นาโดสวรรค์',tier:3,cost:94,elemBook:1,ab:{name:'พายุทอร์นาโดสวรรค์',desc:'เรียกพายุหมุนกวาดศัตรูทั้งสนาม คริได้ และทำให้ช้าลง',type:'damage',targetType:'all_enemies',dt:'magic',el:'wind',aoe:true,crit:1,power:9,cost:5,sc:{INT:.03,DEX:.025},st:'slow',fx:{cd:1}}},
 /* ธาตุไฟ (fire) */
 bk_f_ember:{n:'คัมภีร์สะเก็ดเพลิงไว',tier:1,cost:24,elemBook:1,ab:{name:'สะเก็ดเพลิงไว',desc:'ดีดประกายไฟออกก่อน (Priority) ใช้ MP น้อย แปะออร่าไฟเปิดคอมโบ',type:'damage',targetType:'single_enemy',dt:'magic',el:'fire',prio:1,power:3,cost:1,sc:{INT:.025},fx:{cd:1}}},
 bk_f_cinder:{n:'คัมภีร์เถ้าถ่านแผดเผา',tier:1,cost:32,elemBook:1,ab:{name:'เถ้าถ่านแผดเผา',desc:'พ่นเถ้าเพลิงเผาศัตรูให้ติดไหม้ต่อเนื่อง 2 เทิร์น',type:'damage',targetType:'single_enemy',dt:'magic',el:'fire',power:4,cost:2,sc:{INT:.03},st:'burn',fx:{cd:1}}},
 bk_f_roar:{n:'คัมภีร์เปลวใจฮึกเหิม',tier:2,cost:48,elemBook:1,ab:{name:'เปลวใจฮึกเหิม',desc:'ออกก่อน (Priority) ปลุกไฟใจทั้งทีมติดฮึกเหิม (ดาเมจ +30%)',type:'buff',targetType:'all_allies',el:'fire',aoe:true,prio:1,power:4,cost:3,sc:{WIS:.03},st:'strong',fx:{cd:2}}},
 bk_f_flare:{n:'คัมภีร์เพลิงสุริยันทะลวง',tier:2,cost:56,elemBook:1,ab:{name:'เพลิงสุริยันทะลวง',desc:'ยิงลำเพลิงเป้าเดี่ยวรุนแรง คริได้ พร้อมเผาไหม้',type:'damage',targetType:'single_enemy',dt:'magic',el:'fire',crit:1,power:9,cost:3,sc:{INT:.04},st:'burn',fx:{cd:1}}},
 bk_f_nova:{n:'คัมภีร์มหาเพลิงซูเปอร์โนวา',tier:3,cost:96,elemBook:1,ab:{name:'มหาเพลิงซูเปอร์โนวา',desc:'ระเบิดเพลิงเจาะเกราะถล่มศัตรูทั้งสนามพร้อมเผาไหม้',type:'damage',targetType:'all_enemies',dt:'magic',el:'fire',aoe:true,pierce:true,power:10,cost:6,sc:{INT:.04},st:'burn',fx:{cd:2}}},
 /* ธาตุแสง (light) */
 bk_l_ray:{n:'คัมภีร์ลำแสงนำทาง',tier:1,cost:24,elemBook:1,ab:{name:'ลำแสงนำทาง',desc:'ยิงลำแสงออกก่อน (Priority) ใช้ MP น้อย แปะออร่าแสงเปิดคอมโบ',type:'damage',targetType:'single_enemy',dt:'magic',el:'light',prio:1,power:3,cost:1,sc:{INT:.02,WIS:.015},fx:{cd:1}}},
 bk_l_flash:{n:'คัมภีร์แสงจ้าพร่าตา',tier:1,cost:32,elemBook:1,ab:{name:'แสงจ้าพร่าตา',desc:'ปลดปล่อยแสงเจิดจ้าทำให้ศัตรูอ่อนแรง (ตีเบาลง 25%)',type:'damage',targetType:'single_enemy',dt:'magic',el:'light',power:4,cost:2,sc:{INT:.025,WIS:.02},st:'weak',fx:{cd:1}}},
 bk_l_grace:{n:'คัมภีร์พรแสงชำระล้าง',tier:2,cost:48,elemBook:1,ab:{name:'พรแสงชำระล้าง',desc:'ออกก่อน (Priority) ฟื้น HP เพื่อน 1 คน ล้างดีบัฟทั้งหมด และติดแกร่ง',type:'heal',targetType:'single_ally',el:'light',prio:1,cleanse:true,power:7,cost:3,sc:{WIS:.035},st:'fortify',fx:{cd:2}}},
 bk_l_spear:{n:'คัมภีร์หอกแสงสวรรค์',tier:2,cost:56,elemBook:1,ab:{name:'หอกแสงสวรรค์',desc:'พุ่งหอกแสงเจาะเกราะทะลุการป้องกันและคริติคอลได้',type:'damage',targetType:'single_enemy',dt:'magic',el:'light',pierce:true,crit:1,power:8,cost:3,sc:{INT:.03,WIS:.02},fx:{cd:1}}},
 bk_l_judgment:{n:'คัมภีร์แสงพิพากษาสวรรค์',tier:3,cost:98,elemBook:1,ab:{name:'แสงพิพากษาสวรรค์',desc:'ฟาดลำแสงพิพากษาใส่ศัตรูทั้งสนามพร้อมทำให้เปราะบาง',type:'damage',targetType:'all_enemies',dt:'magic',el:'light',aoe:true,power:10,cost:6,sc:{INT:.035,WIS:.02},st:'vulnerable',fx:{cd:2}}},
 /* ธาตุมืด (dark) */
 bk_d_needle:{n:'คัมภีร์เข็มเงาฉับไว',tier:1,cost:24,elemBook:1,ab:{name:'เข็มเงาฉับไว',desc:'ปาเข็มเงาออกก่อน (Priority) ใช้ ST น้อย แปะออร่ามืดเปิดคอมโบ',type:'damage',targetType:'single_enemy',dt:'phys',el:'dark',prio:1,power:3,cost:1,sc:{DEX:.025},fx:{cd:1}}},
 bk_d_hex:{n:'คัมภีร์คำสาปมืดมน',tier:1,cost:32,elemBook:1,ab:{name:'คำสาปมืดมน',desc:'ร่ายคำสาปความมืดใส่ศัตรูให้เปราะบาง (รับดาเมจ +25%)',type:'damage',targetType:'single_enemy',dt:'magic',el:'dark',power:4,cost:2,sc:{INT:.03},st:'vulnerable',fx:{cd:1}}},
 bk_d_cloak:{n:'คัมภีร์ม่านเงาพิทักษ์',tier:2,cost:46,elemBook:1,ab:{name:'ม่านเงาพิทักษ์',desc:'ออกก่อน (Priority) กางโล่เงาหนาให้ตัวเองพร้อมติดจดจ่อ',type:'shield',targetType:'self',el:'dark',prio:1,power:7,cost:2,sc:{WIS:.03},st:'focus',fx:{cd:2}}},
 bk_d_reap:{n:'คัมภีร์เคียวเงาดูดชีพ',tier:2,cost:56,elemBook:1,ab:{name:'เคียวเงาดูดชีพ',desc:'ฟาดเคียวเวทมืดแรงและดูดเลือดฟื้นฟูตัวเอง 50%',type:'drain',targetType:'single_enemy',dt:'magic',el:'dark',lifesteal:.5,power:7,cost:3,sc:{INT:.035},fx:{cd:1}}},
 bk_d_eclipse:{n:'คัมภีร์สุญญากาศกลืนกิน',tier:3,cost:98,elemBook:1,ab:{name:'สุญญากาศกลืนกิน',desc:'ปลดปล่อยคลื่นความมืดกวาดศัตรูทุกตัว ดูดเลือด 35% และทำให้อ่อนแรง',type:'damage',targetType:'all_enemies',dt:'magic',el:'dark',aoe:true,lifesteal:.35,power:9,cost:6,sc:{INT:.04},st:'weak',fx:{cd:2}}}
},

CLASSES:{
 fighter:{name:'นักสู้ฝึกหัด',desc:'สายประชิด เน้นพลังโจมตีกายภาพล้วน',main:'STR',wts:['sword','spear','mace'],
  bonus:{atk:1,STR:1},grow:{STR:2},
  icon:'<path d="M5 19L17 7M14 6l4 4M4 20l2-2"/>',gear:{weapon:'sword',body:'leather',feet:'boots'},
  ab:{name:'ฟาดสะท้านพื้น',desc:'ฟาดธาตุดินใส่ศัตรูจนเปราะบาง',type:'damage',targetType:'single_enemy',dt:'phys',el:'earth',power:5,cost:2,sc:{STR:.03},st:'vulnerable',fx:{cd:1}}},
 guard:{name:'ทหารยาม',desc:'สายแนวหน้า เกราะหนา อึดทน และตั้งโล่เก่ง',main:'CON',wts:['spear','mace','sword'],
  bonus:{def:2,hp:2},grow:{CON:1,STR:1},
  icon:'<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',gear:{weapon:'spear',body:'leather',feet:'boots'},
  ab:{name:'ตั้งโล่รับมือ',desc:'ตั้งการ์ดแน่น ได้โล่ สถานะแกร่ง และยั่วยุศัตรูให้เล็งโจมตีตัวเอง 2 เทิร์น',type:'shield',targetType:'self',el:'earth',prio:1,taunt:true,power:5,cost:1,sc:{WIS:.03},st:'fortify',fx:{cd:1}}},
 brawler:{name:'นักมวยข้างถนน',desc:'สายหมัดมวย อึด สตามินาเยอะ และชกตัดกำลัง',main:'STR',wts:['knuckles','dagger'],
  bonus:{hp:2,sta:2},grow:{STR:1,CON:1},
  icon:'<path d="M6 12V8a2 2 0 0 1 4 0v2m0-2a2 2 0 0 1 4 0v2m0-1a2 2 0 0 1 4 0v5a6 6 0 0 1-12 0z"/>',gear:{weapon:'knuckles',body:'leather',feet:'boots'},
  ab:{name:'หมัดเพลิงตัดกำลัง',desc:'ต่อยธาตุไฟเข้าลำตัวจนศัตรูอ่อนแรง',type:'damage',targetType:'single_enemy',dt:'phys',el:'fire',power:5,cost:2,sc:{STR:.025,CON:.015},st:'weak',fx:{cd:1}}},
 archer:{name:'นักธนูฝึกหัด',desc:'สายระยะไกล ออกตัวไว ยิงแม่นและติดคริบ่อย',main:'DEX',wts:['bow','dagger'],
  bonus:{DEX:2},grow:{DEX:2},
  icon:'<path d="M7 4c7 3 7 13 0 16"/><path d="M7 4v16"/><path d="M7 12h13M17 9l3 3-3 3"/>',gear:{weapon:'bow',body:'leather',feet:'boots'},
  ab:{name:'ยิงศรวายุ',desc:'ยิงศรธาตุลมให้ศัตรูเคลื่อนที่ช้าลง',type:'damage',targetType:'single_enemy',dt:'phys',el:'wind',crit:1,power:5,cost:2,sc:{DEX:.035},st:'slow',fx:{cd:1}}},
 thief:{name:'หัวขโมย',desc:'สายลอบโจมตี คล่องแคล่ว โชคดีและเน้นคริติคอล',main:'DEX',wts:['dagger','sword'],
  bonus:{DEX:1,CHA:1},grow:{DEX:1,CHA:1},
  icon:'<path d="M12 3l3 9-3 3-3-3z"/><path d="M12 15v6M9 17h6"/>',gear:{weapon:'dagger',body:'leather',feet:'boots'},
  ab:{name:'แทงเงาจุดตาย',desc:'แทงธาตุมืดแรงมาก แต่ต้องทอย d20 ให้ถึง 12',type:'damage',targetType:'single_enemy',dt:'phys',el:'dark',crit:1,power:9,cost:2,sc:{DEX:.025,STR:.01},fx:{dc:12,cd:1}}},
 scout:{name:'คนนำทาง',desc:'สายสำรวจ ว่องไว ต้านสถานะดี และชี้จุดอ่อนเก่ง',main:'DEX',wts:['bow','sword'],
  bonus:{DEX:1,WIS:1},grow:{DEX:1,WIS:1},
  icon:'<circle cx="12" cy="12" r="8"/><path d="M12 8l3 4-3 4-3-4z"/>',gear:{weapon:'bow',body:'leather',feet:'boots'},
  ab:{name:'ยิงเปิดจุดอ่อน',desc:'ยิงธาตุลมเล็งจุดเปราะบางให้เพื่อนตีแรงขึ้น',type:'damage',targetType:'single_enemy',dt:'phys',el:'wind',prio:1,crit:1,power:4,cost:1,sc:{DEX:.025,WIS:.015},st:'vulnerable',fx:{cd:1}}},
 apprentice:{name:'ศิษย์เวท',desc:'สายเวทมนตร์ ร่ายคาถาธาตุแรงและต้านเวทย์สูง',main:'INT',wts:['staff','lute'],
  bonus:{INT:2},grow:{INT:2},
  icon:'<path d="M12 3l2.2 6.3L21 12l-6.8 2.7L12 21l-2.2-6.3L3 12l6.8-2.7z"/>',gear:{weapon:'staff',body:'robe',feet:'boots'},
  ab:{name:'ลูกไฟ',desc:'ร่ายลูกไฟธาตุไฟ ทอย d20 ฮิตแรก แล้วทอยเหรียญตีซ้ำเป้าเดิม ×1 (สูงสุด 2 ฮิต · พลาดหยุดทันที) + เผาไหม้',type:'damage',targetType:'single_enemy',dt:'magic',el:'fire',hits:2,power:6,cost:2,sc:{INT:.04},st:'burn',fx:{dc:9,coin:1,cd:1}}},
 herbalist:{name:'คนปรุงยา',desc:'สายสมุนไพรซัพพอร์ต ผสมยาฟื้นฟู MP/ST และบั่นทอนศัตรู (ฟื้น MP +2/เทิร์น)',main:'INT',wts:['staff','mace'],
  bonus:{INT:1,WIS:1,mp:3},grow:{INT:1,WIS:1},mpRegen:2,
  icon:'<path d="M9 3h6M10 3v5l-5 9a2 2 0 0 0 1.7 3h10.6A2 2 0 0 0 19 17l-5-9V3"/>',gear:{weapon:'staff',body:'robe',feet:'boots'},
  ab:{name:'ปาขวดกรดพิษ',desc:'ขว้างกรดพิษธาตุน้ำให้ศัตรูเปราะบาง (รับดาเมจ +25% · 3 เทิร์น)',type:'damage',targetType:'single_enemy',dt:'magic',el:'water',power:4,cost:1,sc:{INT:.025,WIS:.015},st:'vulnerable',fx:{cd:1}},
  extraAbs:[
   {name:'ยาบำรุงสูตรพิเศษ',desc:'ฟื้น HP เพื่อน 1 คน (ล้างดีบัฟสุ่ม 1 อย่าง) พร้อมฟื้น ST +3 และ MP +3',type:'heal',targetType:'single_ally',el:'water',prio:1,power:6,cost:2,staGain:3,mpGain:3,sc:{WIS:.035},fx:{cd:1}}
  ]},
 acolyte:{name:'ผู้ช่วยนักบวช',desc:'สายฮีลและซัพพอร์ตเต็มตัว ฟื้นฟูตามค่า WIS ล้างดีบัฟ และกางม่านแสงคุ้มครอง (ฟื้น MP +2/เทิร์น)',main:'WIS',wts:['mace','staff'],
  bonus:{WIS:2,mdef:1,mp:4},grow:{WIS:2},mpRegen:2,
  icon:'<path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z"/>',gear:{weapon:'mace',body:'robe',feet:'boots'},
  ab:{name:'แสงฟื้นฟู',desc:'ฟื้น HP เพื่อน 1 คน (อิงค่า WIS · สูงสุดไม่เกิน 40% Max HP) ล้างดีบัฟสุ่ม 1 อย่าง พร้อมติดฟื้นฟู 4 เทิร์น',type:'heal',targetType:'single_ally',el:'light',power:5,cost:2,sc:{WIS:.03},st:'regen',fx:{cd:1}},
  extraAbs:[
   {name:'ม่านแสงชำระล้าง',desc:'มอบโล่ศักดิ์สิทธิ์ตามค่า WIS และล้างดีบัฟทั้งหมดให้เพื่อน 1 คน',type:'shield',targetType:'single_ally',el:'light',prio:1,cleanse:true,power:5,cost:3,sc:{WIS:.03},fx:{cd:2}}
  ]},
 bard:{name:'นักดนตรีพเนจร',desc:'สายซัพพอร์ตปาร์ตี้ บัฟแรง ฟื้น MP/ST ทีม และทำลายเกราะศัตรู (ฟื้น MP +2/เทิร์น)',main:'CHA',wts:['lute','bow'],
  bonus:{CHA:2,sta:1,mp:3},grow:{CHA:1,WIS:1},mpRegen:2,
  icon:'<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',gear:{weapon:'lute',body:'robe',feet:'boots'},
  ab:{name:'เพลงปลุกใจ',desc:'ออกก่อน (Priority) บัฟฮึกเหิมทั้งทีม (ดาเมจ +30% · 4 เทิร์น) พร้อมฟื้น ST +3 และ MP +3',type:'buff',targetType:'all_allies',el:'light',aoe:true,prio:1,power:4,cost:2,staGain:3,mpGain:3,sc:{WIS:.035},st:'strong',fx:{cd:1}},
  extraAbs:[
   {name:'ทำนองทลายเกราะ',desc:'คลื่นเสียงลดเกราะศัตรู ทำให้ติดเปราะบาง (รับดาเมจ +25% · 3 เทิร์น)',type:'debuff',targetType:'single_enemy',dt:'magic',el:'wind',prio:1,power:4,cost:2,sc:{CHA:.03},st:'vulnerable',fx:{cd:1}}
  ]}
},

RACES:{
 human:{name:'มนุษย์',desc:'ปรับตัวเก่ง สมดุลและอึดในการเดินทางไกล',bonus:{sta:2},ab:{name:'สู้ไม่ถอย',desc:'รวบรวมกำลังใจ ฟื้น HP ให้เพื่อน 1 คน',type:'heal',targetType:'single_ally',el:'light',power:3,cost:1,sc:{WIS:.025},fx:{cd:2}}},
 dwarf:{name:'คนแคระ',desc:'ร่างกายแข็งแกร่ง ทนทานต่อการโจมตี',bonus:{hp:3,def:1},ab:{name:'ยืนหยัด',desc:'ตั้งหลักมั่น ได้โล่และเกราะแกร่ง',type:'shield',targetType:'self',el:'earth',prio:1,power:4,cost:1,sc:{WIS:.03},fx:{cd:1}}},
 elf:{name:'เอลฟ์',desc:'ว่องไว ปราดเปรียว และแม่นยำ',bonus:{sta:1,DEX:1},ab:{name:'ก้าวพริ้ว',desc:'ก้าวเบา ๆ จนจดจ่อ (+2 เต๋า d20) และได้โล่เล็กน้อย',type:'shield',targetType:'self',el:'wind',prio:1,power:2,cost:1,sc:{WIS:.025},st:'focus',fx:{cd:1}}},
 gnome:{name:'โนม',desc:'ฉลาดหลักแหลม ถนัดเวทมนตร์และช่างสังเกต',bonus:{INT:1,WIS:1,mdef:1},ab:{name:'ตาเห็นจุดอ่อน',desc:'จับจุดอ่อนศัตรูด้วยเวทแสงให้เปราะบาง',type:'damage',targetType:'single_enemy',dt:'magic',el:'light',prio:1,power:2,cost:1,sc:{INT:.03},st:'vulnerable',fx:{cd:1}}},
 beastkin:{name:'เผ่าครึ่งสัตว์',desc:'พละกำลังสูงและมีสัญชาตญาณนักล่า',bonus:{hp:2,STR:1},ab:{name:'คำรามป่า',desc:'คำรามธาตุดินจนศัตรูอ่อนแรง',type:'damage',targetType:'single_enemy',dt:'phys',el:'earth',prio:1,power:4,cost:1,sc:{STR:.03},st:'weak',fx:{cd:1}}},
 halfling:{name:'ฮาล์ฟลิง',desc:'ตัวเล็ก คล่องตัว และโชคดีเป็นพิเศษ',bonus:{DEX:1,CHA:1},ab:{name:'ไหวตัวทัน',desc:'หลบจังหวะฉับไว ได้โล่และจดจ่อ',type:'shield',targetType:'self',el:'wind',prio:1,power:2,cost:1,sc:{WIS:.025},st:'focus',fx:{cd:1}}}
},

BOT_NAMES:['คานาตะ','อาเรีย','เร็น','ซิลเวีย','โนอาห์','มิเรย์','อัลเบิร์ต','ยูริ','ฟินน์','ลูนาเรีย'],

PASSIVE:{base:2,
 keys:{hp:{n:'HP',c:.5,max:4},sta:{n:'สตามินา',c:.5,max:3},def:{n:'ป้องกันกายภาพ',c:1,max:2},mdef:{n:'ป้องกันเวทย์',c:1,max:2},atk:{n:'โจมตีธรรมดา',c:1,max:2},
  STR:{n:'STR',c:1,max:3},DEX:{n:'DEX',c:1,max:3},CON:{n:'CON',c:1,max:3},INT:{n:'INT',c:1,max:3},WIS:{n:'WIS',c:1,max:3},CHA:{n:'CHA',c:1,max:3}},
 fallback:[
  {name:'พรานแห่งป่าซิลวา',desc:'ชำนาญป่าและแม่น้ำ แต่ไม่คุ้นกับที่อับทึบใต้ดิน',pb:{DEX:2,hp:-2},goodBio:['forest','river'],badBio:['cave','mine']},
  {name:'ทายาทช่างตีเหล็กมิธริล',desc:'คุ้นเคยกับถ้ำและเหมืองมืด แต่ว่ายน้ำไม่เป็น',pb:{STR:2,DEX:-1},goodBio:['cave','mine'],badBio:['river','swamp']},
  {name:'นักปราชญ์แห่งแอสทรา',desc:'อ่านอักขระและกลไกโบราณคล่อง แต่แพ้ป่าดิบชื้น',pb:{INT:2,CON:-1},goodBio:['ruins','night'],badBio:['swamp','forest']},
  {name:'นักเดินเรือแสงจันทร์',desc:'คล่องแคล่วริมสายน้ำและยามค่ำคืน แต่กลัวที่แคบ',pb:{WIS:2,def:-1},goodBio:['river','night'],badBio:['cave','mine']}]},

RANDOM_INTRO:[
 'เติบโตมาในหมู่บ้านชายป่าซิลวา ชำนาญการแกะรอยริมแม่น้ำแต่ไม่เคยลงถ้ำมืดมาก่อน',
 'เคยเป็นศิษย์ช่างตีเหล็กในเหมืองมิธริล รอดจากอุโมงค์ถล่มมาได้แต่หวาดกลัวสายน้ำเชี่ยว',
 'ศึกษาซากอารยธรรมแอสทรามาตั้งแต่เด็ก ชอบออกสำรวจยามค่ำคืนแต่ไม่ถูกกับหนองน้ำชื้นแฉะ',
 'เคยเป็นนักเดินเรือแห่งเมืองท่าลูนาเรีย อ่านทางน้ำและดวงดาวแม่นยำ แต่ไม่ถนัดพื้นที่แคบ'],

DER:{hpBase:10,hpPerLv:3,hpPerCon:.8,staBase:9,staPerCon:.25,staPerLv:.4,mpBase:8,mpPerInt:1,mpPerLv:.6,
 spdBase:10,spdPerDex:1.5,
 physBase:.3,pdef:.3,mdef:.3,defCap:55,
 crit:.6,critLuck:.8,critCap:70,critDmg:150,critDmgDex:1.2,evaPerDex:1.0,evaCap:28,
 luck:.5,skill:.6,heal:.5,res:1.2,resCap:60,disc:.8,discCap:30,goldLuck:1.2},

/* คลาสขั้น 2 (20 สาย · 2 ทางเลือกต่อคลาสพื้นฐาน ปลดล็อกที่บท 2-1 แทนที่สกิลคลาสเดิม + เติบโต 3 แต้ม/เลเวล) */
CLASSES_T2:{
 fighter:[
  {id:'flame_knight',name:'อัศวินดาบเพลิง',desc:'สายบุกเพลิง ฟันไฟรุนแรงพร้อมเผาไหม้ศัตรู',bonus:{STR:3,hp:6,atk:2},grow:{STR:2,CON:1},
   ab:{name:'ดาบเพลิงสุริยัน',desc:'ฟันคลื่นเพลิงรุนแรง คริได้ และติดเผาไหม้',type:'damage',targetType:'single_enemy',dt:'phys',el:'fire',power:11,cost:4,crit:1,sc:{STR:.04,CON:.015},st:'burn',fx:{cd:1}}},
  {id:'spellblade',name:'นักดาบเวท',desc:'ผสานคมดาบและเวทแสง โจมตีเจาะเกราะทะลุการป้องกัน',bonus:{STR:2,INT:3,mp:4},grow:{STR:1,INT:2},
   ab:{name:'คมดาบแสงเจาะมิติ',desc:'ฟันเวทแสงเจาะเกราะเป้าหมายอย่างแม่นยำ',type:'damage',targetType:'single_enemy',dt:'magic',el:'light',pierce:true,power:10,cost:5,crit:1,sc:{STR:.025,INT:.035},fx:{cd:1}}}
 ],
 guard:[
  {id:'lance_breaker',name:'อัศวินหอกทะลวง',desc:'แทงหอกเจาะเกราะและทำให้ศัตรูเปราะบาง',bonus:{CON:3,STR:2,hp:8},grow:{CON:2,STR:1},
   ab:{name:'หอกศิลาทะลวงเกราะ',desc:'แทงธาตุดินเจาะเกราะและติดเปราะบาง',type:'damage',targetType:'single_enemy',dt:'phys',el:'earth',pierce:true,power:10,cost:4,sc:{STR:.03,CON:.03},st:'vulnerable',fx:{cd:1}}},
  {id:'paladin',name:'พาลาดินผู้พิทักษ์',desc:'สายป้องกันขั้นสูง กางโล่หมู่ Priority พร้อมฟื้นฟูและยั่วยุศัตรู',bonus:{CON:3,WIS:3,def:3,hp:10},grow:{CON:2,WIS:1},
   ab:{name:'โล่ศักดิ์สิทธิ์แห่งรุ่งอรุณ',desc:'กางโล่ให้ทั้งปาร์ตี้ (Priority) ฟื้นฟูต่อเนื่อง และยั่วยุศัตรูให้เล็งมาที่ตัวเอง 2 เทิร์น',type:'shield',targetType:'all_allies',el:'light',aoe:true,prio:1,taunt:true,power:9,cost:5,sc:{WIS:.04},st:'regen',fx:{cd:1}}}
 ],
 brawler:[
  {id:'asura_fist',name:'จ้าวหมัดอสุรา',desc:'รัวหมัดเพลิง 3 ฮิตต่อเนื่อง คริแรงสุดขีด',bonus:{STR:3,DEX:2,hp:6},grow:{STR:2,DEX:1},
   ab:{name:'หมัดอสุรา 3 ทิศ',desc:'กระหน่ำต่อยธาตุไฟ 3 ฮิต คริได้',type:'damage',targetType:'single_enemy',dt:'phys',el:'fire',hits:3,power:5,cost:4,crit:1,sc:{STR:.035,DEX:.025},fx:{cd:1}}},
  {id:'wind_monk',name:'นักพรตปราณลม',desc:'สายปราณวายุ โจมตีธาตุลมพร้อมล้างดีบัฟและฟื้น ST',bonus:{DEX:3,WIS:2,sta:4},grow:{DEX:2,WIS:1},
   ab:{name:'ฝ่ามือวายุบริสุทธิ์',desc:'ซัดคลื่นลมใส่ศัตรู พร้อมล้างดีบัฟและฟื้น ST +3',type:'damage',targetType:'single_enemy',dt:'phys',el:'wind',cleanse:true,staGain:3,power:9,cost:3,sc:{DEX:.035,WIS:.02},fx:{cd:1}}}
 ],
 archer:[
  {id:'shadow_sniper',name:'สไนเปอร์เงา',desc:'เล็งยิงจุดตายธาตุมืด เจาะเกราะและคริสูงมาก',bonus:{DEX:4,STR:1,atk:2},grow:{DEX:2,STR:1},
   ab:{name:'ศรเงาปลิดชีพ',desc:'ยิงธาตุมืดเจาะเกราะ คริแรงมาก',type:'damage',targetType:'single_enemy',dt:'phys',el:'dark',pierce:true,power:12,cost:4,crit:1,sc:{DEX:.045,STR:.015},fx:{cd:1}}},
  {id:'storm_archer',name:'นักธนูพายุ',desc:'ฝนธนูธาตุลมโจมตีหมู่ ลดเกราะ Toughness ได้ไว',bonus:{DEX:3,WIS:2,sta:3},grow:{DEX:2,WIS:1},
   ab:{name:'ฝนศรพายุคลั่ง',desc:'ยิงธนูธาตุลมใส่ศัตรูทุกตัว คริได้',type:'damage',targetType:'all_enemies',dt:'phys',el:'wind',aoe:true,power:8,cost:4,crit:1,sc:{DEX:.04},st:'slow',fx:{cd:1}}}
 ],
 thief:[
  {id:'dark_assassin',name:'แอสซาซินทมิฬ',desc:'แทงธาตุมืดคริหนักพร้อมดูดเลือดฟื้นตัวเอง',bonus:{DEX:4,atk:2,hp:4},grow:{DEX:2,STR:1},
   ab:{name:'คมมีดดูดวิญญาณ',desc:'แทงธาตุมืดคริแรงและดูดเลือด 50%',type:'drain',targetType:'single_enemy',dt:'phys',el:'dark',lifesteal:.5,power:11,cost:4,crit:1,sc:{DEX:.045},fx:{cd:1}}},
  {id:'phantom_rogue',name:'จอมโจรลวงตา',desc:'สาย Priority บัฟจดจ่อ+โล่ และลดพลังศัตรู',bonus:{DEX:3,CHA:3,sta:3},grow:{DEX:2,CHA:1},
   ab:{name:'เงาลวงตา',desc:'ออกก่อน (Priority) ได้โล่+จดจ่อและฟื้น ST +3',type:'shield',targetType:'self',el:'dark',prio:1,staGain:3,power:7,cost:2,sc:{WIS:.035},st:'focus',fx:{cd:1}}}
 ],
 scout:[
  {id:'beast_hunter',name:'พรานล่าอสูร',desc:'ชำนาญจุดอ่อนอสูร ยิงพิษและทำดาเมจหนัก',bonus:{DEX:3,WIS:2,atk:2},grow:{DEX:2,WIS:1},
   ab:{name:'ศรล่าอสูรอาบพิษ',desc:'ยิงธาตุดินคริได้และติดพิษรุนแรง',type:'damage',targetType:'single_enemy',dt:'phys',el:'earth',power:11,cost:4,crit:1,sc:{DEX:.04,WIS:.02},st:'poison',fx:{cd:1}}},
  {id:'forest_warden',name:'ผู้พิทักษ์พงไพร',desc:'สายซัพพอร์ตปาร์ตี้ บัฟความแม่นยำและฟื้นฟูหมู่',bonus:{WIS:3,DEX:2,mp:5},grow:{WIS:2,DEX:1},
   ab:{name:'เสียงเพรียกแห่งพงไพร',desc:'ออกก่อน (Priority) บัฟจดจ่อ (+2 เต๋า d20 · 4 เทิร์น) และฟื้น HP ทั้งปาร์ตี้',type:'heal',targetType:'all_allies',el:'wind',aoe:true,prio:1,power:8,cost:4,sc:{WIS:.035},st:'focus',fx:{cd:1}}}
 ],
 apprentice:[
  {id:'archmage',name:'มหาจอมเวทธาตุ',desc:'สายเวททำลายล้าง ยิงเวทไฟหมู่สุดรุนแรง',bonus:{INT:4,mp:8,mdef:2},grow:{INT:2,WIS:1},
   ab:{name:'เพลิงสุริยันล้างผลาญ',desc:'ร่ายมหาเวทไฟโจมตีศัตรูทุกตัวพร้อมเผาไหม้',type:'damage',targetType:'all_enemies',dt:'magic',el:'fire',aoe:true,power:11,cost:7,sc:{INT:.045},st:'burn',fx:{cd:1}}},
  {id:'warlock',name:'จอมขมังเวทมืด',desc:'เวทมืดสูบพลังชีวิตพร้อมสาปศัตรูให้อ่อนแรง',bonus:{INT:3,CON:2,mp:6,hp:6},grow:{INT:2,CON:1},
   ab:{name:'คลื่นอเวจีสูบวิญญาณ',desc:'ยิงเวทมืดดูดเลือด 50% และทำให้ศัตรูอ่อนแรง',type:'drain',targetType:'single_enemy',dt:'magic',el:'dark',lifesteal:.5,power:11,cost:6,sc:{INT:.04},st:'weak',fx:{cd:1}}}
 ],
 herbalist:[
  {id:'alchemist',name:'นักเล่นแร่แปรธาตุ',desc:'ระเบิดขวดเคมีหมู่สร้างความเสียหายและติดพิษ',bonus:{INT:3,DEX:2,mp:5},grow:{INT:2,DEX:1},
   ab:{name:'ระเบิดเคมีกรดพิษ',desc:'ปาขวดเคมีธาตุน้ำโจมตีหมู่และติดพิษ',type:'damage',targetType:'all_enemies',dt:'magic',el:'water',aoe:true,power:9,cost:5,sc:{INT:.035,DEX:.02},st:'poison',fx:{cd:1}}},
  {id:'field_medic',name:'แพทย์สนาม',desc:'สายฟื้นฟูเต็มตัว ฮีลหมู่ ล้างดีบัฟ และฟื้น ST/MP ทีม',bonus:{WIS:3,INT:2,mp:6,hp:6},grow:{WIS:2,INT:1},
   ab:{name:'ยาอายุวัฒนะฉุกเฉิน',desc:'ฮีลทั้งปาร์ตี้ ล้างดีบัฟ และฟื้น ST +3 / MP +3',type:'heal',targetType:'all_allies',el:'water',aoe:true,cleanse:true,staGain:3,mpGain:3,power:6,cost:5,sc:{WIS:.035},fx:{cd:1}}}
 ],
 acolyte:[
  {id:'inquisitor',name:'อินควิซิเตอร์แสง',desc:'สายเวทแสงโจมตีรุนแรง เจาะเกราะและลดเกราะศัตรู',bonus:{WIS:3,INT:2,mp:6,mdef:2},grow:{WIS:2,INT:1},
   ab:{name:'ทัณฑ์แสงพิพากษา',desc:'ยิงลำแสงเจาะเกราะใส่ศัตรูและติดเปราะบาง',type:'damage',targetType:'single_enemy',dt:'magic',el:'light',pierce:true,power:11,cost:6,sc:{WIS:.04,INT:.025},st:'vulnerable',fx:{cd:1}}},
  {id:'high_priest',name:'มหาปุโรหิต',desc:'สุดยอดสายฮีลและซัพพอร์ต อิงค่า WIS ฟื้นฟูและเสริมเกราะทั้งปาร์ตี้',bonus:{WIS:4,CON:2,mp:8,hp:6},grow:{WIS:2,CON:1},
   ab:{name:'พรวิหารแห่งแสง',desc:'ฟื้น HP ทั้งปาร์ตี้ตามค่า WIS (ไม่เกิน 40% Max HP) ล้างดีบัฟ และติดแกร่ง',type:'heal',targetType:'all_allies',el:'light',aoe:true,cleanse:true,power:7,cost:5,sc:{WIS:.035},st:'fortify',fx:{cd:2}}}
 ],
 bard:[
  {id:'echo_singer',name:'นักร้องเสียงสะท้อน',desc:'บรรเลงคลื่นเสียงธาตุลมโจมตีหมู่และลดพลังศัตรู',bonus:{CHA:3,INT:2,mp:5},grow:{CHA:2,INT:1},
   ab:{name:'บทเพลงสั่นสะเทือน',desc:'คลื่นเสียงธาตุลมโจมตีศัตรูทุกตัวและติดอ่อนแรง',type:'damage',targetType:'all_enemies',dt:'magic',el:'wind',aoe:true,power:9,cost:5,sc:{CHA:.035,INT:.025},st:'weak',fx:{cd:1}}},
  {id:'dawn_conductor',name:'วาทยกรแห่งรุ่งอรุณ',desc:'สายบัฟทีมขั้นสุด ออกก่อน (Priority) เพิ่มพลัง+โล่+ST+MP',bonus:{CHA:4,WIS:2,mp:5},grow:{CHA:2,WIS:1},
   ab:{name:'ซิมโฟนีแห่งรุ่งอรุณ',desc:'ออกก่อน (Priority) กางโล่หมู่ บัฟฮึกเหิม (+30% ดาเมจ · 4 เทิร์น) และฟื้น ST +3 / MP +3 ทั้งทีม',type:'shield',targetType:'all_allies',el:'light',aoe:true,prio:1,staGain:3,mpGain:3,power:8,cost:4,sc:{WIS:.04},st:'strong',fx:{cd:1}}}
 ]
},

/* ผลพวงจากทางเลือกจบองก์ 1 ที่ส่งผลจริงในองก์ 2 */
ACT2_CONSEQ:{
 purify:{n:'พรแห่งผู้ปลดปล่อย',desc:'ร้านค้าองก์ 2 ลดราคาเพิ่ม 15% และรับชื่อเสียง +10 ทันที',shopDisc:15,fame:10},
 destroy:{n:'เศษซากแกนพลัง',desc:'วัตถุดิบในองก์ 2 ดรอปเพิ่มเป็น 2 เท่า แต่มอนสเตอร์คลั่งขึ้น (+10% ATK)',matMult:2,foeAtk:1.1},
 claim:{n:'อำนาจแห่งเงามายา',desc:'ปาร์ตี้โจมตีเวทย์และธาตุมืดแรงขึ้น +15% แต่ราคาของในร้านแพงขึ้น 10%',magBonus:1.15,shopDisc:-10}
},

FINAL_CHOICES:[
 {id:'purify',ic:'🕊',label:'ปลดปล่อยคำสาปและชำระล้างม่านหมอก',desc:'คืนความสงบสุขให้ผู้คนและดินแดนทั้งหมด'},
 {id:'destroy',ic:'⚔',label:'ทำลายแกนพลังให้สิ้นซาก',desc:'ตัดวงจรพลังต้องห้ามไม่ให้ใครนำไปใช้ได้อีก'},
 {id:'claim',ic:'👑',label:'ยึดครองพลังแห่งม่านหมอก',desc:'แย่งชิงอำนาจแห่งเงามายามาไว้ในมือของปาร์ตี้'}
],
ENDINGS:[
 {id:'true_dawn',ic:'🌟',title:'รุ่งอรุณแห่งความจริง (True Ending)',hint:'ชนะบอส + เลือกปลดปล่อยคำสาป พร้อมชื่อเสียง ≥ 25 หรือสำเร็จ Side Quest ≥ 2',
  summary:'ม่านหมอกสีครามสลายไปจนหมดสิ้น แสงอาทิตย์สาดส่องทั่วอาณาจักร ผู้คนต่างแซ่ซ้องนามของปาร์ตี้ในฐานะตำนานผู้กอบกู้ที่แท้จริง'},
 {id:'liberator',ic:'🕊',title:'ผู้ปลดปล่อยม่านหมอก',hint:'ชนะบอส + เลือกปลดปล่อยคำสาป',
  summary:'คำสาปโบราณถูกชำระล้าง ดินแดนกลับคืนสู่ความสงบสุข แม้ร่องรอยการต่อสู้จะยังหลงเหลือ แต่เรื่องราวของปาร์ตี้จะถูกเล่าขานต่อไป'},
 {id:'breaker',ic:'⚔',title:'ผู้ทำลายแกนพลัง',hint:'ชนะบอส + เลือกทำลายแกนพลังให้สิ้นซาก',
  summary:'แกนพลังต้องห้ามแตกสลายเป็นเสี่ยง ๆ พลังเวทในดินแดนสั่นสะเทือนอย่างรุนแรง แต่ไม่มีภัยร้ายใดจะถือกำเนิดจากที่นี่ได้อีกตลอดกาล'},
 {id:'usurper',ic:'👑',title:'ราชาเงาองค์ใหม่',hint:'ชนะบอส + เลือกยึดครองพลังแห่งม่านหมอก',
  summary:'ปาร์ตี้ดูดซับพลังของจักรพรรดิเงามายามาครอบครอง ม่านหมอกไม่ได้หายไป แต่มันได้ก้มหัวยอมรับนายเหนือหัวกลุ่มใหม่แล้ว'},
 {id:'fallen',ic:'🌑',title:'ม่านหมอกนิรันดร์ (พ่ายแพ้)',hint:'พ่ายแพ้ในการต่อสู้จนหมดปาร์ตี้',
  summary:'เสียงดาบและเวทมนตร์เงียบลงท่ามกลางหมอกหนา ความมืดกลืนกินเส้นทางทั้งหมด รอคอยนักผจญภัยรุ่นใหม่เข้ามาท้าทายอีกครั้ง'}
],

STAT_HINT:{STR:'ดาเมจต้นกายภาพ +0.3/แต้ม · ป้องกันกายภาพ +0.3%/แต้ม',DEX:'SPD +1.5/แต้ม · คริเรท +0.6%/แต้ม · คริเดม +1.2%/แต้ม · หลบหลีก (สูงสุด 28%)',CON:'HP +0.8/แต้ม · สตามินา +0.25/แต้ม',
 INT:'MP สูงสุด +1/แต้ม · ดาเมจสกิลเวทย์ +0.6%/แต้ม · ป้องกันเวทย์ +0.3%/แต้ม',WIS:'สกิลซัพพอร์ต/ฮีล/โล่อิง WIS (+0.5%/แต้ม · ฮีลสูงสุด 40% Max HP) · ต้านสถานะ 1.2%/แต้ม',CHA:'ส่วนลดร้านค้า 0.8%/แต้ม · โชค +0.5/แต้ม (1 โชค = คริ +0.8%)'}
};