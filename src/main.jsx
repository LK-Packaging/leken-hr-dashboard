import React,{useMemo,useState}from'react';
import{createRoot}from'react-dom/client';
import{LayoutDashboard,Users,ShieldCheck,Settings,Search,Bell,ChevronDown,GraduationCap,FileText,Download,MoreHorizontal,CheckCircle2,ChartNoAxesCombined,Eye,UserRoundCog,Menu,X,ArrowUpRight,Palette,Video,Star,Sparkles,BriefcaseBusiness,Target,MapPin,Route,Clock,Printer,Layers,SlidersHorizontal,CalendarDays,ClipboardList,Map,MonitorPlay}from'lucide-react';
import'./style.css';

// ข้อมูลผู้สมัครใช้นามสมมติและแสดงพื้นที่พักอาศัยในระดับย่าน/เขตเท่านั้น
// การจัดอันดับพิจารณาจากหลักฐานทักษะ งานที่ทำจริง ความหลากหลายของหน้าที่ และระยะเวลาที่ระบุได้
// ไม่ใช้ชื่อมหาวิทยาลัยหรือเกรดในการจัดอันดับ
const applicants=[
 {
  id:'C005',name:'ธนกฤต วงศ์ไพศาล',initials:'ธว',role:'Junior Graphic Designer',rank:1,rankLabel:'จุดเด่นรอบด้าน',priority:'สูง',color:'#F8E7D8',group:'Print & Promotion',status:'รอตรวจสอบ',date:'15 ธ.ค. 2026',
  standout:'กราฟิกสิ่งพิมพ์ · โปรโมชั่น · POS · Motion Graphic',experienceSummary:'ประมาณ 4 ปีตามช่วงปีที่ระบุ + งานปี 2569 ที่ยังไม่ระบุเดือน',experienceMonths:48,
  summary:'มีประสบการณ์ทำกราฟิกให้ธุรกิจคลินิกและธุรกิจอาหาร ครอบคลุมสื่อสิ่งพิมพ์ โปรโมชั่น Motion Graphic รีทัชภาพ และระบบ POS พร้อมประสานงานลูกค้าและทีมติดตั้ง',
  why:['ทำงานกราฟิกในหลายบริบทธุรกิจ ทั้งคลินิกและร้านอาหาร','เชื่อมงานออกแบบกับงานผลิตจริง เช่น ไวนิล สติกเกอร์ โครงไม้ และติดตั้งหน้างาน','ทำโปรโมชั่นรายเดือน Motion Graphic โฆษณาบนเพจ และรีทัชภาพ','มีประสบการณ์ดูแล POS หลังบ้านและให้คำปรึกษาลูกค้า'],
  fit:'เหมาะกับงาน Artwork สื่อพิมพ์ โปรโมชั่นหน้าร้าน และงานประสานผลิตของ LEKEN',
  verify:'ควรทดสอบโปรแกรมที่ใช้จริง ความแม่นยำของไฟล์พิมพ์ และขอดูผลงานก่อน–หลังที่ทำด้วยตนเอง',
  workHistory:[
   {company:'JA Asia',period:'ปี 2569',duration:'ไม่ระบุเดือน/ระยะเวลา',type:'ไม่ระบุประเภทการจ้าง',tasks:['ออกแบบเล่มอาหาร','ออกแบบโปรโมชั่น','ดูแลระบบ POS หลังบ้าน']},
   {company:'Sunday Clinic',period:'2567–2568',duration:'ประมาณ 2 ปีตามช่วงปีที่แจ้ง',type:'ไม่ระบุประเภทการจ้าง',tasks:['ออกแบบโปรโมชั่นรายเดือน','ทำ Motion Graphic','ทำโฆษณาลงเพจ','รีทัชภาพ']},
   {company:'บริษัท 11 กันยา จำกัด',period:'2565–2566',duration:'ประมาณ 2 ปีตามช่วงปีที่แจ้ง',type:'ไม่ระบุประเภทการจ้าง',tasks:['ออกแบบไวนิลและสติกเกอร์','ผลิตโครงไม้และงานประกอบ','บริการและให้คำปรึกษาลูกค้าหน้าร้าน/ออนไลน์','ควบคุมงานติดตั้งนอกสถานที่และทำงานร่วมกับทีมประกอบ']}
  ],
  skills:['Graphic Design','Print Design','Promotion','Motion Graphic','Retouch','POS','Customer Service','Production Coordination'],
  location:{label:'เสนานิคม · เขตจตุจักร · กรุงเทพฯ',area:'Sena Nikhom, Chatuchak, Bangkok, Thailand',level:'เปิด Maps เพื่อดูระยะทางโดยประมาณ',note:'Resume ระบุพื้นที่ระดับแขวง/เขตเท่านั้น ไม่ใช่พิกัดบ้านจริง'},
  salary:15000,availability:'ไม่ระบุในอีเมล',education:'ปวส. กราฟิกดีไซน์ · SBAC',educationNote:'แสดงไว้เพื่อประกอบข้อมูลเท่านั้น ไม่ใช้จัดอันดับ',evidence:'Resume ระบุสถานที่ทำงาน ช่วงปี และหน้าที่ที่ทำ',portfolio:'แนบ Resume และ Portfolio'
 },
 {
  id:'C006',name:'กฤตภาส รุ่งเรือง',initials:'กร',role:'Junior Graphic Designer',rank:2,rankLabel:'ประสบการณ์สื่อครบ',priority:'สูง',color:'#E7EAFB',group:'Graphic & Video',status:'รอตรวจสอบ',date:'15 ธ.ค. 2026',
  standout:'Artwork · Banner · Screen Print · Photo/Video · Ads',experienceSummary:'2 ปี 2 เดือน (รวมฝึกสหกิจ 4 เดือน)',experienceMonths:26,
  summary:'มีประสบการณ์ทำสื่อประชาสัมพันธ์ในหน่วยงานภาครัฐ สถาบันการศึกษา และร้านค้า ทั้ง Artwork, Banner, Promotion, วางแบบงานสกรีน ถ่ายภาพ ตัดต่อวิดีโอ และประสานงานลูกค้า',
  why:['มีประสบการณ์จ้างเหมาบริการด้านสื่อประชาสัมพันธ์ต่อเนื่อง 1 ปี 7 เดือน','ทำ Artwork, Banner, Promotion และวางแบบงานสกรีนให้ร้านค้า','มีทักษะภาพนิ่งและวิดีโอสำหรับข่าวสาร งานประชุม และคอนเทนต์ออนไลน์','ใช้ Adobe Illustrator, Photoshop, Premiere Pro, After Effects, Canva และ CapCut'],
  fit:'เหมาะกับงาน Artwork บรรจุภัณฑ์ สื่อประชาสัมพันธ์ โฆษณา และคลิปสั้นที่ต้องทำหลายรูปแบบ',
  verify:'ควรทดสอบการจัดไฟล์ส่งโรงพิมพ์ การทำไดคัท/วางเลย์เอาต์บรรจุภัณฑ์ และตรวจบทบาทจริงในแต่ละโปรเจกต์',
  workHistory:[
   {company:'International Connect Trade · Miroink Fortune',period:'ก.ค.–ก.ย. 2569',duration:'3 เดือน',type:'Graphic Design',tasks:['ออกแบบ Artwork, Banner และ Promotion สำหรับสินค้า/ผลิตภัณฑ์','วางแบบงานสกรีน','คิดคอนเทนต์และทำโฆษณาเพื่อเพิ่มยอดขาย','ประสานงานลูกค้า']},
   {company:'สำนักงานเศรษฐกิจการเกษตร',period:'ธ.ค. 2567–มิ.ย. 2569',duration:'1 ปี 7 เดือน',type:'จ้างเหมาบริการ',tasks:['ออกแบบสื่อประชาสัมพันธ์และสื่อสิ่งพิมพ์','ทำกราฟิกเผยแพร่ข่าวสารบนโซเชียลมีเดีย','ถ่ายภาพนิ่งและตัดต่อวิดีโอ','ผลิตสื่อสำหรับงานประชุมและกิจกรรมของหน่วยงาน']},
   {company:'สำนักหอสมุด มหาวิทยาลัยขอนแก่น',period:'ธ.ค. 2566–มี.ค. 2567',duration:'4 เดือน',type:'ฝึกสหกิจศึกษา',tasks:['ออกแบบ Artwork และ Banner ประชาสัมพันธ์','ตัดต่อวิดีโอ Learning Program','ทำ Intro Logo และสื่อภายในองค์กร']}
  ],
  skills:['Adobe Illustrator','Adobe Photoshop','Premiere Pro','After Effects','Canva','CapCut','Artwork','Screen Print Layout','Photography'],
  location:{label:'จันทรเกษม · เขตจตุจักร · กรุงเทพฯ',area:'Chan Kasem, Chatuchak, Bangkok, Thailand',level:'เปิด Maps เพื่อดูระยะทางโดยประมาณ',note:'Resume ระบุพื้นที่ระดับแขวง/เขตเท่านั้น ไม่ใช่พิกัดบ้านจริง'},
  salary:18000,availability:'ไม่ระบุในอีเมล',education:'สารสนเทศศาสตร์ · มหาวิทยาลัยมหาสารคาม',educationNote:'แสดงไว้เพื่อประกอบข้อมูลเท่านั้น ไม่ใช้จัดอันดับ',evidence:'Resume ระบุ 3 สถานที่ทำงาน/ฝึกสหกิจ พร้อมช่วงเวลาและหน้าที่',portfolio:'แนบ Resume และ Portfolio'
 },
 {
  id:'C007',name:'อชิรญา เมธาวี',initials:'อม',role:'Junior Graphic Designer',rank:3,rankLabel:'สาย 3D เฉพาะทาง',priority:'กลาง–สูง',color:'#E0F1EE',group:'3D & Animation',status:'รอตรวจสอบ',date:'14 ธ.ค. 2026',
  standout:'3D Modeling · Texturing · Game Animation · Mocap Cleanup',experienceSummary:'14 เดือน (รวมฝึกงาน 11 เดือน และสัญญาจ้าง 3 เดือน)',experienceMonths:14,
  summary:'มีประสบการณ์เฉพาะทางด้าน 3D Modeling, Texturing และ Animation ทั้งฝึกงานและสัญญาจ้างในสาย Game พร้อมใช้เครื่องมือ 3D หลายโปรแกรม',
  why:['มีงาน 3D Modeling และ Texturing ทั้ง Character, Retopology และ Props','ผ่านการฝึกงาน 8 เดือนและสัญญาจ้าง 3 เดือนในบริษัทเดียวกัน','ทำ Hand-Keyed Animation และ Motion Capture Cleanup ในแผนก Game','ใช้ Maya, 3ds Max, ZBrush, Substance 3D Painter, Nomad Sculpt และ Illustrator'],
  fit:'น่าสนใจสำหรับงานภาพ 3D สินค้า/แพ็กเกจ Mockup, ภาพคอนเซปต์ และ Motion มากกว่างานกราฟิกสิ่งพิมพ์ทั่วไป',
  verify:'ควรทดสอบงาน 2D Layout, Typography, Artwork สำหรับโรงพิมพ์ และความสามารถทำงานกราฟิกประจำวัน',
  workHistory:[
   {company:'Original Force Thailand',period:'ส.ค.–ต.ค. 2569',duration:'3 เดือน',type:'สัญญาจ้าง · 3D Animation · แผนก Game',tasks:['ทำ Hand-Keyed Animation','ทำ Motion Capture Cleanup']},
   {company:'Original Force Thailand',period:'ธ.ค. 2568–ก.ค. 2569',duration:'8 เดือน',type:'ฝึกงาน',tasks:['Resume ระบุช่วงฝึกงาน 8 เดือน แต่ไม่ได้แจกแจงหน้าที่แยกตามช่วงเวลา']},
   {company:'Geckostudio',period:'พ.ค.–ก.ค. 2568',duration:'3 เดือน',type:'ฝึกงาน · 3D Modelling / Texturing',tasks:['Character Modeling และ Character Retopology','Prop Modeling','Prop Texturing']}
  ],
  skills:['Autodesk Maya','3ds Max','ZBrush','Substance 3D Painter','Nomad Sculpt','Procreate','Adobe Illustrator','CapCut','3D Animation','Motion Capture Cleanup','Storyboard','Character Design'],
  location:{label:'ตลาดบางเขน · เขตหลักสี่ · กรุงเทพฯ',area:'Talat Bang Khen, Lak Si, Bangkok, Thailand',level:'เปิด Maps เพื่อดูระยะทางโดยประมาณ',note:'Resume ระบุพื้นที่ระดับแขวง/เขตเท่านั้น ไม่ใช่พิกัดบ้านจริง'},
  salary:null,availability:'ไม่ระบุในอีเมล',education:'ดิจิทัลมีเดีย · Animation & Visual Effects (3D)',educationNote:'แสดงไว้เพื่อประกอบข้อมูลเท่านั้น ไม่ใช้จัดอันดับ',evidence:'Resume ระบุ 2 บริษัท 3 ช่วงงาน พร้อมหน้าที่ 3D ที่ทำ',portfolio:'แนบ Resume และ Portfolio'
 },
 {
  id:'C003',name:'ณิชา พูนทรัพย์',initials:'ณพ',role:'Junior Graphic Designer',rank:4,rankLabel:'เครื่องมือหลากหลาย',priority:'กลาง',color:'#FBE8D7',group:'Graphic & Digital',status:'รอตรวจสอบ',date:'16 ธ.ค. 2026',
  standout:'Graphic · Figma · Video · AI Tools · Social Media',experienceSummary:'ยังไม่พบช่วงเวลาทำงานที่ยืนยันได้จากข้อมูลอีเมล',experienceMonths:null,
  summary:'ระบุเครื่องมือทั้งสาย Graphic Design, UI และ AI พร้อมส่ง Resume/Portfolio และตัวอย่างช่องทางวิดีโอ/โซเชียลมาให้พิจารณา',
  why:['ใช้ Adobe Illustrator, Photoshop, Figma, Canva และ CapCut','ระบุการใช้ ChatGPT และ Gemini เพื่อช่วยงานสร้างสรรค์','ส่ง Resume/Portfolio และตัวอย่างช่องทางคอนเทนต์ทั้งส่วนตัวและช่องบริษัท','แจ้งว่าสามารถเริ่มงานได้หลังผ่านการสัมภาษณ์'],
  fit:'น่าสนใจสำหรับงานกราฟิกดิจิทัล คอนเทนต์ Social Media และงานที่ใช้ AI ช่วยทำงาน',
  verify:'ต้องตรวจ Resume/Portfolio เพื่อยืนยันสถานที่ทำงาน ระยะเวลา บทบาทจริง และสัดส่วนผลงานที่ทำด้วยตนเอง',
  workHistory:[],
  skills:['Adobe Illustrator','Adobe Photoshop','Figma','Canva','CapCut','ChatGPT','Gemini','Graphic Design','Social Content'],
  location:null,salary:21000,availability:'เริ่มงานได้หลังผ่านสัมภาษณ์',education:'รายละเอียดการศึกษาอยู่ใน Resume',educationNote:'ยังไม่ใช้ข้อมูลการศึกษาในการจัดอันดับ',evidence:'ยืนยันได้จากอีเมลและลิงก์ผลงานที่ส่งมา; รายละเอียด Resume ยังต้องเปิดตรวจ',portfolio:'มี Resume, Portfolio และลิงก์ผลงานวิดีโอ/โซเชียล'
 },
 {
  id:'C002',name:'ภาคิน ศรีธนา',initials:'ภศ',role:'Junior Graphic Designer',rank:5,rankLabel:'ครีเอทีฟและวิดีโอ',priority:'กลาง',color:'#E2F2E9',group:'Content & Video',status:'รอตรวจสอบ',date:'16 ธ.ค. 2026',
  standout:'Creative Content · Video Editing · Graphic · Production',experienceSummary:'ระบุว่ามี Creative Project/Production และฝึกงานสื่อสิ่งพิมพ์ แต่ไม่ระบุช่วงเวลา',experienceMonths:null,
  summary:'มีพื้นฐานคิดคอนเทนต์ ตัดต่อวิดีโอ ออกแบบกราฟิก และทำ Creative Project/Production เคยฝึกงานเกี่ยวกับสื่อสิ่งพิมพ์ พร้อมเริ่มงานได้ทันที',
  why:['ทักษะผสมระหว่างคอนเทนต์ วิดีโอ กราฟิก และ Production','มีประสบการณ์ทำ Creative Project และ Production ตามที่แจ้งในอีเมล','เคยฝึกงานเกี่ยวกับสื่อสิ่งพิมพ์','ส่ง Resume, Portfolio และ Showreel มาให้พิจารณา และระบุว่าเริ่มงานได้ทันที'],
  fit:'เหมาะกับงานคอนเทนต์โปรโมตสินค้า คลิปสั้น และการช่วยผลิตสื่อหลายรูปแบบ',
  verify:'ควรเปิดดู Showreel และ Resume เพื่อระบุชื่อบริษัท ตำแหน่ง และระยะเวลาทำงานให้ชัดก่อนเปรียบเทียบขั้นสุดท้าย',
  workHistory:[],
  skills:['Creative Content','Video Editing','Graphic Design','Creative Project','Production','Print Media Internship'],
  location:null,salary:null,availability:'เริ่มงานได้ทันที',education:'Creative Content Production and Digital Experience',educationNote:'แสดงไว้เพื่อประกอบข้อมูลเท่านั้น ไม่ใช้จัดอันดับ',evidence:'ยืนยันจากอีเมล; ช่วงเวลางานและสถานที่ทำงานยังไม่ปรากฏ',portfolio:'มี Resume, Portfolio และ Showreel'
 },
 {
  id:'C001',name:'มินตรา วัฒนศิลป์',initials:'มว',role:'Junior Graphic Designer',rank:6,rankLabel:'Illustration เด่น',priority:'กลาง',color:'#EEE8FC',group:'Illustration',status:'รอตรวจสอบ',date:'16 ธ.ค. 2026',
  standout:'Illustration · Character Design · Painting · Digital Art',experienceSummary:'ยังไม่มีประวัติงานประจำ; มีโปรเจกต์อาสาและงานแสดงศิลปะที่ผ่านการคัดเลือก',experienceMonths:null,
  summary:'มีเอกลักษณ์ด้านลายเส้นและภาพประกอบ วางองค์ประกอบภาพได้ดี ทำงานวาดหลายเทคนิค และเคยทำแอนิเมชันรณรงค์สิ่งแวดล้อม 5 นาที',
  why:['ถนัดวาดภาพหลายเทคนิค ทั้งสีน้ำมัน อะคริลิก สีน้ำ ดินสอ และ Digital Art','ออกแบบ Storyboard และ Character สำหรับแอนิเมชันรณรงค์สิ่งแวดล้อมความยาว 5 นาที','มีผลงานได้รับคัดเลือกแสดงในนิทรรศการศิลปะหลายรายการ','สามารถปรับลายเส้นตามแนวทางแบรนด์และสร้าง Character ที่มีเรื่องราวได้'],
  fit:'น่าสนใจสำหรับงานภาพประกอบ Character, ลายเส้นเฉพาะแบรนด์ และภาพคอนเซปต์สินค้า',
  verify:'ควรทดสอบการแปลงงานวาดเป็น Artwork เชิงพาณิชย์ การจัด Layout และความเร็วในการทำงานตาม Brief',
  workHistory:[],
  projectHistory:[
   {name:'Environmental Advocacy Animation Project',period:'ธ.ค. 2566',type:'โปรเจกต์อาสา',detail:'สร้างแอนิเมชัน 5 นาทีเพื่อรณรงค์การตระหนักรู้ด้านสิ่งแวดล้อม รับผิดชอบ Storyboard และ Character Design'},
   {name:'นิทรรศการ Awakening Being Series',period:'ก.ย. 2569–ม.ค. 2570',type:'ผลงานแสดงที่ผ่านการคัดเลือก',detail:'ผลงานศิลปิน 5 รายที่ได้รับคัดเลือกจากผู้สมัครทั่วประเทศ'},
   {name:'Art Wall Exhibition · MMAD Gallery',period:'ก.ค.–ก.ย. 2569',type:'ผลงานแสดงที่ผ่านการคัดเลือก',detail:'ร่วมแสดงผลงานศิลปินที่ได้รับคัดเลือกจากผู้สมัครทั่วประเทศ'},
   {name:'The Best Art Thesis Exhibition 2025',period:'มิ.ย.–ส.ค. 2568',type:'นิทรรศการผลงานวิทยานิพนธ์',detail:'ผลงาน Thesis ที่ได้รับคัดเลือกจากสถาบันศิลปะทั่วประเทศ'},
   {name:'Artistic Voices in the Public Sphere · BACC',period:'ก.ค. 2568',type:'นิทรรศการผลงานวิทยานิพนธ์',detail:'ผลงานวิทยานิพนธ์ที่ได้รับคัดเลือกจากแต่ละสาขา'}
  ],
  skills:['Illustration','Character Design','Storyboard','Adobe Illustrator','Adobe Photoshop','Procreate','Canva','Painting','Digital Art'],
  location:{label:'กรุงเทพฯ (ไม่ระบุเขต)',area:null,level:'ยังประเมินระยะทางไม่ได้',note:'Resume ระบุเพียง Bangkok, Thailand'},
  salary:14000,availability:'พร้อมเรียนรู้',education:'ทัศนศิลป์ / จิตรกรรม',educationNote:'แสดงไว้เพื่อประกอบข้อมูลเท่านั้น ไม่ใช้จัดอันดับ',evidence:'Resume ระบุทักษะ โปรเจกต์อาสา และนิทรรศการที่ผ่านการคัดเลือก',portfolio:'แนบ Resume และ Portfolio'
 },
 {
  id:'C008',name:'ปัณณวิชญ์ กิตติพงศ์',initials:'ปก',role:'Junior Graphic Designer',rank:7,rankLabel:'กำลังต่อยอดกราฟิก',priority:'ต้องประเมินเพิ่ม',color:'#FCECDD',group:'3D & Graphic',status:'รอตรวจสอบ',date:'15 ธ.ค. 2026',
  standout:'3D Animation · Composition · Affinity · Canva',experienceSummary:'แจ้งว่ามีประสบการณ์ด้าน 3D Animation แต่ไม่ระบุบริษัทและระยะเวลา',experienceMonths:null,
  summary:'มีพื้นฐาน 3D Animation และการจัดองค์ประกอบภาพ กำลังพัฒนาทักษะ Graphic Design ด้วย Affinity และ Canva พร้อมรับคำแนะนำและปรับแก้งาน',
  why:['มีประสบการณ์สาย 3D Animation ตามที่ระบุในอีเมล','มีพื้นฐานการจัดองค์ประกอบภาพและความคิดสร้างสรรค์','กำลังฝึกใช้ Affinity และ Canva เพื่อพัฒนางาน Graphic Design','ระบุว่าสามารถปรับปรุงผลงานตามคำแนะนำได้'],
  fit:'อาจเหมาะกับงานภาพประกอบ/คอนเทนต์ที่มีองค์ประกอบ 3D หากทักษะกราฟิก 2D ผ่านการทดสอบ',
  verify:'ควรตรวจ Resume/Portfolio เพื่อยืนยันประสบการณ์ 3D, ระยะเวลาทำงาน และความชำนาญงานกราฟิก 2D',
  workHistory:[],skills:['3D Animation','Composition','Affinity','Canva','Graphic Design (กำลังพัฒนา)'],
  location:null,salary:null,availability:'ไม่ระบุในอีเมล',education:'รายละเอียดการศึกษาอยู่ใน Resume',educationNote:'ยังไม่ใช้ข้อมูลการศึกษาในการจัดอันดับ',evidence:'อีเมลระบุประสบการณ์ 3D และการฝึกกราฟิก; ระยะเวลายังไม่ชัด',portfolio:'มี Resume และ Portfolio'
 },
 {
  id:'C004',name:'ปาริชาติ ธารากุล',initials:'ปธ',role:'Junior Graphic Designer',rank:8,rankLabel:'รอตรวจ Portfolio',priority:'ข้อมูลยังไม่พอ',color:'#F9E7EF',group:'Graphic & Digital',status:'รอตรวจสอบ',date:'15 ธ.ค. 2026',
  standout:'Media Technology · Resume/Portfolio ส่งแล้ว',experienceSummary:'ยังไม่มีรายละเอียดงานและระยะเวลาที่สรุปได้จากอีเมล',experienceMonths:null,
  summary:'ส่ง Resume และ Portfolio เพื่อประกอบการสมัคร แต่ข้อมูลอีเมลยังไม่มีรายละเอียดทักษะเฉพาะและประสบการณ์ทำงานให้สรุปได้',
  why:['มี Resume และ Portfolio ส่งมาครบสำหรับการตรวจเพิ่มเติม','อีเมลระบุพื้นฐานด้าน Media Technology','ควรเปิดดูผลงานจริงก่อนประเมินทักษะและความเหมาะสม'],
  fit:'ยังสรุปความเหมาะสมกับงาน LEKEN ไม่ได้จนกว่าจะตรวจ Resume และ Portfolio',
  verify:'ตรวจ Resume/Portfolio เพื่อดึงทักษะ โปรแกรมที่ใช้ สถานที่ทำงาน ระยะเวลา และผลงานที่ทำจริง',
  workHistory:[],skills:['Media Technology (ต้องตรวจยืนยัน)','Graphic Design (ต้องตรวจผลงาน)'],
  location:null,salary:null,availability:'ไม่ระบุในอีเมล',education:'เทคโนโลยีมีเดีย',educationNote:'ไม่ใช้การศึกษาในการจัดอันดับ',evidence:'อีเมลยืนยันเพียงการส่ง Resume/Portfolio และสาขาที่เรียน',portfolio:'มี Resume และ Portfolio (ยังไม่ได้สรุปเนื้อหา)'
 }
];
const roles=[['Super Admin','ดูและจัดการได้ทุกส่วน'],['Executive','ดู Dashboard และรายงาน'],['HR Manager','จัดการผู้สมัครและทีมงาน'],['Recruiter','จัดการข้อมูลผู้สมัคร'],['Interviewer','ดูข้อมูลเพื่อสัมภาษณ์'],['Viewer','ดูข้อมูลอย่างเดียว']];
const nav=[['ภาพรวม','Dashboard',LayoutDashboard],['ผู้สมัคร','Applicants',Users],['สิทธิ์','Roles & Permissions',ShieldCheck],['ทีมงาน','Team',UserRoundCog],['ตั้งค่า','Settings',Settings]];
const OFFICE_ADDRESS='99/15 Ratchadaphisek Road, Din Daeng, Bangkok 10400, Thailand';
function mapsUrl(origin,mode='driving'){
 const url=new URL('https://www.google.com/maps/dir/');url.searchParams.set('api','1');url.searchParams.set('origin',origin);url.searchParams.set('destination',OFFICE_ADDRESS);url.searchParams.set('travelmode',mode);return url.toString();
}
function App(){
 const[page,setPage]=useState('Dashboard'),[role,setRole]=useState('Super Admin'),[query,setQuery]=useState(''),[filter,setFilter]=useState('ทั้งหมด'),[selected,setSelected]=useState(null),[mobile,setMobile]=useState(false),[statuses,setStatuses]=useState({}),[notes,setNotes]=useState({});
 const data=useMemo(()=>applicants.map(a=>({...a,status:statuses[a.id]||a.status})).sort((a,b)=>a.rank-b.rank),[statuses]);
 const filtered=useMemo(()=>data.filter(a=>(a.name+a.id+a.skills.join(' ')+a.education+a.standout+a.group+(a.location?.label||'')).toLowerCase().includes(query.toLowerCase())&&(filter==='ทั้งหมด'||a.status===filter)),[data,query,filter]);
 const canEdit=['Super Admin','HR Manager','Recruiter'].includes(role);const setStatus=(id,s)=>setStatuses(p=>({...p,[id]:s}));
 const detailedHistory=data.filter(a=>a.workHistory.length>0).length;const knownLocation=data.filter(a=>a.location?.area).length;const projectCount=data.filter(a=>a.projectHistory?.length).length;
 function exportCSV(){const rows=[['อันดับ','รหัส','ชื่อสมมติ','จุดเด่น','ประสบการณ์โดยสรุป','ประวัติการทำงาน','พื้นที่พักอาศัย','ทักษะ','เหตุผลที่น่าสนใจ','สถานะ'],...filtered.map(a=>[a.rank,a.id,a.name,a.standout,a.experienceSummary,a.workHistory.map(w=>`${w.company} (${w.period}; ${w.duration}) — ${w.tasks.join(' / ')}`).join(' | '),a.location?.label||'รอตรวจข้อมูล',a.skills.join('; '),a.why.join(' / '),a.status])];const csv='\ufeff'+rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));const link=document.createElement('a');link.href=url;link.download='LEKEN_applicants_ranked_anonymized.csv';link.click();URL.revokeObjectURL(url)}
 const openProfile=a=>setSelected(a);
 return <div className="app">
  <aside className={'sidebar '+(mobile?'show':'')}>
   <div className="brand"><div className="brandmark" title="LEKEN">L</div><div><b>LEKEN</b><small>PEOPLE & CULTURE</small></div><button className="close" onClick={()=>setMobile(false)} aria-label="ปิดเมนู"><X/></button></div>
   <div className="workspace" title="LEKEN PACKAGING"><span className="dot"/> LEKEN PACKAGING <ChevronDown size={14}/></div><div className="navlabel">เมนูระบบ</div>
   <nav>{nav.map(([th,en,Icon])=><button key={en} title={th} aria-label={th} className={'navitem '+(page===en?'active':'')} onClick={()=>{setPage(en);setMobile(false)}}><Icon size={20}/><span>{th}</span>{en==='Applicants'&&<em>08</em>}</button>)}</nav>
   <div className="sidebottom"><div className="helpbox"><div className="helpicon"><ShieldCheck size={18}/></div><b>Demo workspace</b><p>ข้อมูลผู้สมัครใช้นามสมมติ</p></div><div className="profile"><div className="avatar dark" title="LEKEN HR">HR</div><div><b>LEKEN HR</b><small>{role}</small></div><MoreHorizontal size={18}/></div></div>
  </aside>
  <main className="main">
   <header><button className="mobilemenu" onClick={()=>setMobile(true)} aria-label="เปิดเมนู"><Menu/></button><div className="crumb">LEKEN PEOPLE <span>/</span> <b>{nav.find(n=>n[1]===page)?.[0]||page}</b></div><div className="headright"><span className="demo-tag"><span/> DEMO MODE</span><button className="iconbtn" aria-label="การแจ้งเตือน"><Bell size={18}/><i/></button><div className="rolepick"><label>มุมมองการใช้งาน</label><select value={role} onChange={e=>setRole(e.target.value)}>{roles.map(r=><option key={r[0]}>{r[0]}</option>)}</select></div><div className="avatar">HR</div></div></header>
   <div className="content">
    {page==='Dashboard'&&<>
     <section className="decision-heading"><div><span className="section-kicker">LEKEN · TALENT OVERVIEW</span><h1>Dashboard ผู้สมัคร</h1><p>ภาพรวมคนที่สมัคร พร้อมจัดอันดับจากหลักฐานจุดเด่นที่ตรวจพบ</p></div><button className="secondary" onClick={exportCSV}><Download size={16}/> ส่งออกข้อมูล</button></section>
     <div className="metric-grid">
      <Metric color="lavender" icon={<Users size={19}/>} label="ผู้สมัครทั้งหมด" value={`${data.length} คน`} note="รายชื่อใช้นามสมมติ"/>
      <Metric color="mint" icon={<BriefcaseBusiness size={19}/>} label="มีประวัติงานพร้อมช่วงเวลา" value={`${detailedHistory} คน`} note="แยกงานประจำ/ฝึกงาน/สัญญาจ้าง"/>
      <Metric color="peach" icon={<Sparkles size={19}/>} label="มีโปรเจกต์/ผลงานเด่น" value={`${projectCount} คน`} note="นับผลงานที่มีรายละเอียดชัด"/>
      <Metric color="blue" icon={<MapPin size={19}/>} label="ระบุพื้นที่พักอาศัยได้" value={`${knownLocation} คน`} note="แสดงเพียงระดับย่าน/เขต"/>
     </div>
     <div className="ranking-note"><div className="ranking-note-icon"><Target size={19}/></div><div><b>เกณฑ์การเรียงลำดับ</b><p>ดูทักษะที่ใช้ได้จริง หน้าที่รับผิดชอบ ความหลากหลายของงาน ประสบการณ์ที่ระบุระยะเวลา และหลักฐานผลงาน <strong>ไม่นับมหาวิทยาลัยหรือเกรด</strong> อันดับนี้เป็นการคัดกรองเบื้องต้น ไม่ใช่ผลสัมภาษณ์หรือการตัดสินจ้างงาน</p></div></div>
     <div className="section-heading ranking-heading"><div><span className="section-kicker">RANKED BY EVIDENCE</span><h2>ผู้สมัครเรียงตามจุดเด่นมากไปน้อย</h2><p>คลิกการ์ดเพื่อดูเหตุผล ประวัติการทำงาน และพื้นที่เดินทาง</p></div><button className="quiet-link" onClick={()=>setPage('Applicants')}>ดูรายชื่อทั้งหมด <ArrowUpRight size={15}/></button></div>
     <div className="people-grid ranked-grid">{data.map(a=><ApplicantCard key={a.id} applicant={a} onClick={()=>openProfile(a)}/>)}</div>
     <div className="lower-grid"><section className="panel insight-panel"><div className="panel-title"><div><span className="section-kicker">KEY TAKEAWAYS</span><h3>ประเด็นที่ HR ควรให้ความสนใจ</h3><p>ข้อสังเกตจากข้อมูลที่ปรากฏในใบสมัคร</p></div><Sparkles size={21}/></div>
      <div className="insight-row"><span className="insight-num">01</span><div><b>สายสิ่งพิมพ์และโปรโมชั่น</b><p>C005 มีประสบการณ์งานกราฟิก ไวนิล สติกเกอร์ โปรโมชั่น Motion Graphic และ POS เหมาะกับงานที่เชื่อมกับการผลิตจริง</p></div></div>
      <div className="insight-row"><span className="insight-num">02</span><div><b>สื่อประชาสัมพันธ์และวิดีโอ</b><p>C006 มีทั้ง Artwork, Banner, วางแบบสกรีน ถ่ายภาพ และตัดต่อวิดีโอ น่าตรวจความชำนาญด้าน Packaging Artwork เพิ่ม</p></div></div>
      <div className="insight-row"><span className="insight-num">03</span><div><b>ความสามารถเฉพาะทาง 3D</b><p>C007 มีประสบการณ์ 3D Modeling, Texturing และ Game Animation อาจเพิ่มมิติด้านภาพ 3D สินค้า/แพ็กเกจให้ทีม</p></div></div>
     </section><section className="panel process-panel"><div className="panel-title"><div><span className="section-kicker">HIRING FLOW</span><h3>ความคืบหน้าการคัดเลือก</h3><p>สถานะปัจจุบันของผู้สมัคร</p></div><Target size={21}/></div><div className="process-stats">{[['รอตรวจสอบ',data.filter(a=>a.status==='รอตรวจสอบ').length,'amber'],['นัดสัมภาษณ์',data.filter(a=>a.status==='นัดสัมภาษณ์').length,'blue'],['ผ่านการคัดเลือก',data.filter(a=>a.status==='ผ่านการคัดเลือก').length,'green'],['ไม่ผ่าน',data.filter(a=>a.status==='ไม่ผ่านการคัดเลือก').length,'red']].map(([s,n,c])=><div className="process-stat" key={s}><span className={'mini-dot '+c}/><span>{s}</span><b>{n}</b></div>)}</div><button className="text-action" onClick={()=>setPage('Applicants')}>จัดการสถานะผู้สมัคร <ArrowUpRight size={14}/></button></section></div>
     <p className="data-caveat">หมายเหตุ: ข้อมูลระยะเวลาที่ระบุเป็นปีโดยไม่มีเดือนจะแสดงเป็นค่าประมาณ ส่วนผู้สมัครที่ยังเข้าถึง Resume/Portfolio แบบอ่านรายละเอียดไม่ได้ จะไม่สมมติประวัติการทำงานหรือที่อยู่ให้</p>
    </>}
    {page==='Applicants'&&<><div className="page-intro"><div><span className="section-kicker">TALENT DIRECTORY</span><h1>ผู้สมัครทั้งหมด</h1><p>เรียงตามหลักฐานจุดเด่น โดยไม่นับมหาวิทยาลัยหรือเกรด</p></div><button className="secondary" onClick={exportCSV}><Download size={16}/> ส่งออก CSV</button></div><div className="toolbar"><div className="search"><Search size={17}/><input placeholder="ค้นหาชื่อสมมติ ทักษะ จุดเด่น หรือพื้นที่..." value={query} onChange={e=>setQuery(e.target.value)}/></div><div className="filter"><SlidersHorizontal size={16}/><select value={filter} onChange={e=>setFilter(e.target.value)}><option>ทั้งหมด</option>{['รอตรวจสอบ','นัดสัมภาษณ์','ผ่านการคัดเลือก','ไม่ผ่านการคัดเลือก'].map(s=><option key={s}>{s}</option>)}</select></div><span className="resultcount">พบ {filtered.length} คน</span></div><div className="people-grid all-people ranked-grid">{filtered.map(a=><ApplicantCard key={a.id} applicant={a} onClick={()=>openProfile(a)}/>)}{filtered.length===0&&<div className="empty">ไม่พบผู้สมัครที่ตรงกับการค้นหา</div>}</div><div className="privacyline"><ShieldCheck size={16}/> ใช้นามสมมติ ไม่แสดงข้อมูลติดต่อ และแสดงที่อยู่เพียงระดับย่าน/เขต</div></>}
    {page==='Roles & Permissions'&&<><div className="page-intro"><div><span className="section-kicker">ACCESS PREVIEW</span><h1>บทบาทและสิทธิ์การใช้งาน</h1><p>เลือกบทบาทด้านบนเพื่อทดลองมุมมองการใช้งานที่แตกต่างกัน</p></div></div><div className="rolegrid">{roles.map(([r,d],i)=><div className={'rolecard '+(role===r?'chosen':'')} key={r}><div className="roleicon">{[<ShieldCheck/>,<ChartNoAxesCombined/>,<Users/>,<BriefcaseBusiness/>,<Eye/>,<FileText/>][i]}</div><div><h3>{r}</h3><p>{d}</p></div>{role===r&&<span className="selectedtag">กำลังทดลอง</span>}</div>)}</div><section className="panel perm"><h3>สิทธิ์ตัวอย่างของบทบาท: {role}</h3><p className="muted">เป็นการจำลองหน้าจอ Demo ยังไม่ใช่การควบคุมสิทธิ์ฝั่งเซิร์ฟเวอร์</p><table><thead><tr><th>ฟังก์ชัน</th><th>สิทธิ์</th></tr></thead><tbody>{[['ดู Dashboard',true],['ดูข้อมูลผู้สมัคร',true],['แก้ไขสถานะผู้สมัคร',canEdit],['เพิ่มบันทึกภายใน',canEdit],['จัดการบทบาทและทีมงาน',role==='Super Admin'||role==='HR Manager'],['ตั้งค่าระบบ',role==='Super Admin']].map(([s,v])=><tr key={s}><td>{s}</td><td>{v?<span className="allow"><CheckCircle2 size={15}/> อนุญาต (จำลอง)</span>:<span className="deny">จำกัดสิทธิ์</span>}</td></tr>)}</tbody></table></section></>}
    {page==='Team'&&<><div className="page-intro"><div><span className="section-kicker">PEOPLE DIRECTORY</span><h1>ทีมงานและผู้ใช้งาน</h1><p>ตัวอย่างโครงสร้างผู้ใช้งานสำหรับระบบ HR</p></div></div><div className="rolegrid">{roles.map(([r,d],i)=><div className="rolecard" key={r}><div className="avatar">{['SA','EX','HR','RC','IN','VW'][i]}</div><div><h3>{r}</h3><p>{d}</p></div><span className="selectedtag">ตัวอย่าง</span></div>)}</div></>}
    {page==='Settings'&&<><div className="page-intro"><div><span className="section-kicker">PREFERENCES</span><h1>ตั้งค่าระบบ</h1><p>การตั้งค่าพื้นฐานของพื้นที่ทดลองใช้งาน</p></div></div><section className="panel setting"><h3>สถานะระบบ</h3><div className="settingrow"><div><b>โหมด Demo แบบไม่ต้องเข้าสู่ระบบ</b><p>เปิดให้ดูหน้าเว็บไซต์และทดลองเปลี่ยนบทบาทได้โดยไม่ใช้รหัสผ่าน</p></div><span className="on">เปิดใช้งาน</span></div><div className="settingrow"><div><b>ข้อมูลผู้สมัครใช้นามสมมติ</b><p>ไม่แสดงชื่อจริง เบอร์โทร อีเมล และเลขที่บ้าน</p></div><span className="on">เปิดใช้งาน</span></div><div className="settingrow"><div><b>การบันทึกข้อมูล</b><p>สถานะและบันทึกใน Demo จะอยู่ในหน่วยความจำของหน้าเว็บเท่านั้น</p></div><span className="off">ชั่วคราว</span></div></section><div className="warning"><ShieldCheck/><div><b>ข้อควรทราบก่อนใช้งานจริง</b><p>เว็บไซต์นี้ยังไม่มี Login, Database หรือการตรวจสอบสิทธิ์ฝั่งเซิร์ฟเวอร์ ห้ามใช้เก็บข้อมูล Resume ฉบับเต็มหรือข้อมูลส่วนบุคคลจริงในเว็บไซต์สาธารณะ</p></div></div></>}
   </div>
   <footer>© 2026 LEKEN PACKAGING <span>PEOPLE FIRST · HR DASHBOARD DEMO</span></footer>
  </main>
  {selected&&<div className="overlay" onClick={()=>setSelected(null)}><div className="drawer" onClick={e=>e.stopPropagation()}><div className="drawertop"><span>PERSON PROFILE · {selected.id} · RANK #{selected.rank}</span><button onClick={()=>setSelected(null)} aria-label="ปิดโปรไฟล์"><X/></button></div>
   <div className="profile-hero"><div className="avatar big" style={{background:selected.color}}>{selected.initials}</div><div className="profile-identity"><div className="rankline"><span className="rank-pill">อันดับ {selected.rank}</span><span className="rank-label">{selected.rankLabel}</span></div><h2>{selected.name}</h2><p>{selected.role}</p><Status status={selected.status}/></div></div>
   <div className="profile-highlight"><span><Sparkles size={14}/> จุดเด่นหลัก</span><h3>{selected.standout}</h3><p>{selected.summary}</p></div>
   <div className="detailsection"><h4><Star size={15}/> ทำไมคนนี้ถึงน่าสนใจ</h4><ul className="reason-list">{selected.why.map((w,i)=><li key={i}>{w}</li>)}</ul><div className="fit-box"><b>ความเหมาะสมเบื้องต้นกับ LEKEN</b><p>{selected.fit}</p></div><div className="verify-box"><b>เรื่องที่ควรตรวจเพิ่มในการสัมภาษณ์/ทดสอบ</b><p>{selected.verify}</p></div></div>
   <div className="detailsection"><h4><BriefcaseBusiness size={15}/> ประวัติการทำงานและระยะเวลา</h4><div className="experience-total"><span>ระยะเวลาจากประวัติที่อ่านได้</span><b>{selected.experienceSummary}</b></div>{selected.workHistory.length?selected.workHistory.map((w,i)=><div className="work-item" key={i}><div className="work-head"><div><b>{w.company}</b><small>{w.period} · {w.type}</small></div><span>{w.duration}</span></div><ul>{w.tasks.map((t,j)=><li key={j}>{t}</li>)}</ul></div>):<p>{selected.id==='C001'?'ไม่พบประวัติงานประจำใน Resume แต่มีโปรเจกต์อาสาและนิทรรศการแสดงผลงาน': 'ยังไม่พบข้อมูลสถานที่ทำงานและช่วงเวลาที่ตรวจยืนยันได้จากรายละเอียดอีเมล ต้องตรวจ Resume/Portfolio ก่อน ไม่สรุปว่าไม่มีประสบการณ์'}</p>}
    {selected.projectHistory?.length>0&&<><h4 className="subheading"><ClipboardList size={15}/> โปรเจกต์และผลงานที่นับแยกจากงานประจำ</h4>{selected.projectHistory.map((p,i)=><div className="project-item" key={i}><b>{p.name}</b><small>{p.period} · {p.type}</small><p>{p.detail}</p></div>)}</>}
   </div>
   <div className="detailsection"><h4><MapPin size={15}/> พื้นที่พักอาศัยและการเดินทาง</h4>{selected.location?<><p className="location-label">{selected.location.label}</p><p>{selected.location.note}</p>{selected.location.area?<><div className="commute-estimate"><span>เทียบกับ LEKEN PACKAGING · ดินแดง</span><b>{selected.location.level}</b><small>ยังไม่ใส่เวลาเดินทางตายตัว เพราะขึ้นกับช่วงเวลาและพาหนะ</small></div><div className="map-actions"><a href={mapsUrl(selected.location.area,'driving')} target="_blank" rel="noreferrer"><Map size={14}/> เส้นทางรถยนต์/ดูเวลาเดินทาง</a><a href={mapsUrl(selected.location.area,'transit')} target="_blank" rel="noreferrer"><Route size={14}/> ขนส่งสาธารณะ</a></div></>:<p>ยังระบุจุดเริ่มต้นที่ละเอียดพอสำหรับประเมินเส้นทางไม่ได้</p>}</>:<p>ยังไม่พบข้อมูลพื้นที่พักอาศัยที่ยืนยันได้จาก Resume/อีเมลที่อ่านได้</p>}<small className="subline">ที่ตั้งออฟฟิศที่ใช้เทียบ: {OFFICE_ADDRESS}. ต้นทางเป็นชื่อย่านจาก Resume ไม่ใช่พิกัดบ้านจริง; Google Maps จะประเมินระยะทางและ ETA เมื่อเปิดดู</small></div>
   <div className="detailsection"><h4><Star size={15}/> ทักษะและเครื่องมือ</h4><div className="skill-cloud">{selected.skills.map(s=><span key={s}>{s}</span>)}</div></div>
   <div className="detailsection"><h4><GraduationCap size={15}/> การศึกษา</h4><p>{selected.education}</p><small className="subline">{selected.educationNote}</small></div>
   <div className="detailsection"><h4><Target size={15}/> ข้อมูลประกอบการพิจารณา</h4><p>กลุ่มความสามารถ: {selected.group}</p><p>ความพร้อม: {selected.availability}</p><p>เงินเดือนที่คาดหวัง: {selected.salary?'฿'+selected.salary.toLocaleString()+' / เดือน':'ไม่ได้ระบุ'}</p><p>หลักฐานข้อมูล: {selected.evidence}</p><p>เอกสาร: {selected.portfolio}</p></div>
   <div className="detailsection"><h4>สถานะการสมัคร</h4><select disabled={!canEdit} value={selected.status} onChange={e=>{setStatus(selected.id,e.target.value);setSelected({...selected,status:e.target.value})}}>{['รอตรวจสอบ','นัดสัมภาษณ์','ผ่านการคัดเลือก','ไม่ผ่านการคัดเลือก'].map(s=><option key={s}>{s}</option>)}</select>{!canEdit&&<small className="subline">บทบาทนี้ดูข้อมูลได้ แต่ไม่สามารถแก้ไขสถานะใน Demo</small>}</div>
   <div className="detailsection"><h4>บันทึกภายใน (เฉพาะ Demo)</h4><textarea placeholder="เพิ่มบันทึกสำหรับทีม HR..." value={notes[selected.id]||''} onChange={e=>setNotes(p=>({...p,[selected.id]:e.target.value}))}/><small className="subline">บันทึกนี้ไม่ถูกส่งหรือบันทึกไปยังฐานข้อมูล</small></div>
  </div></div>}
 </div>
}
function Metric({color,icon,label,value,note}){return <div className="metric-card"><div className={'metric-icon '+color}>{icon}</div><div><span>{label}</span><b>{value}</b><small>{note}</small></div></div>}
function ApplicantCard({applicant:a,onClick}){return <button className="applicant-card ranked-card" onClick={onClick}><div className="card-top"><div className="avatar" style={{background:a.color}}>{a.initials}</div><div className="card-rank"><b>#{a.rank}</b><small>{a.rankLabel}</small></div><span className="card-arrow"><ArrowUpRight size={16}/></span></div><div className="card-name">{a.name}</div><div className="card-role">{a.role}</div><div className="standout"><span><Sparkles size={13}/> จุดเด่น</span><b>{a.standout}</b></div><div className="card-reason">{a.why[0]}</div><div className="card-tags">{a.skills.slice(0,3).map(s=><span key={s}>{s}</span>)}{a.skills.length>3&&<span>+{a.skills.length-3}</span>}</div><div className="card-meta"><span><BriefcaseBusiness size={12}/>{a.experienceSummary}</span>{a.location?<span><MapPin size={12}/>{a.location.label}</span>:<span><MapPin size={12}/>รอตรวจพื้นที่พักอาศัย</span>}</div><div className="card-bottom"><Status status={a.status}/><small>{a.group}</small></div></button>}
function Status({status}){let c=status==='ผ่านการคัดเลือก'?'green':status==='นัดสัมภาษณ์'?'blue':status==='ไม่ผ่านการคัดเลือก'?'red':'amber';return <span className={'status '+c}><i/>{status}</span>}
createRoot(document.getElementById('root')).render(<App/>);
