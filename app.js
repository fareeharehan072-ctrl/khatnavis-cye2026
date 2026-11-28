(() => {
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DAYS = d => {
 if(!d) return new Date().toLocaleDateString('en-GB', {day:'2-digit', month:'long', year:'numeric'});
 const dt = new Date(d + 'T00:00:00');
 return isNaN(dt.getTime()) ? d : dt.toLocaleDateString('en-GB', {day:'2-digit', month:'long', year:'numeric'});
};

let result = null, view = 'ur', rec = null, busy = false;

const SAMPLES = [
 { cat:'bank', text:'Mera Meezan Bank account bina kisi wajah ke block ho gaya hai, salary ruki hui hai aur branch wale koi jawab nahi de rahe.',
   who:{name:'Ahmed Raza', father:'Muhammad Tariq', cnic:'37405-1234567-1', phone:'0300-1234567', city:'Satellite Town, Rawalpindi'} },
 { cat:'muni', text:'Hamari gali number 4, Sector G-10/2 Islamabad mein pichle 2 hafton se street lights kharab hain, raat ko andhera hota hai aur chori ka khatra hai.',
   who:{name:'Sana Malik', father:'Tariq Mahmood', cnic:'61101-7654321-2', phone:'0321-7654321', city:'Street 4, G-10/2, Islamabad'} },
 { cat:'police', text:'Kal sham Saddar bazaar mein mera mobile phone aur wallet gum ho gaya hai, jisme mera CNIC aur ATM card tha. Report darj karwani hai.',
   who:{name:'Bilal Hussain', father:'Ghulam Abbas', cnic:'37405-9876543-5', phone:'0333-9876543', city:'Saddar, Rawalpindi'} },
 { cat:'util', text:'Is mahine IESCO ka bijli ka bill 85,000 rupay aa gaya hai jabke hamara normal bill 12,000 hota hai. Meter reading ghalat li gayi hai.',
   who:{name:'Kamran Siddiqui', father:'Abdul Rehman', cnic:'61101-2345678-9', phone:'0345-2345678', city:'F-11/1, Islamabad'} },
 { cat:'nadra', text:'Maine 2 mahine pehle Smart CNIC renewal ke liye executive category mein apply kiya tha magar abhi tak card nahi mila aur tracking par processing aa raha hai.',
   who:{name:'Ayesha Noor', father:'Zafar Iqbal', cnic:'35202-8765432-4', phone:'0312-8765432', city:'Johar Town, Lahore'} }
];

const DEMO = {
 bank: {
  detected_authority: 'Banking Mohtasib Pakistan / SBP Consumer Protection',
  readiness_score: 78,
  missing_facts: ['Bank Account / IBAN Number', 'Branch Code & City', 'Date Account Was Blocked', 'Branch Complaint Ticket #'],
  legal_basis: 'SBP BPRD Circular & Banking Companies Ordinance 1962 (Sec 82-A)',
  escalation: [
   {tier:'Branch Manager & Bank Complaint Cell', time:'Submit Day 1 — Get stamped receiving'},
   {tier:'State Bank of Pakistan (SBP Sunwai Portal)', time:'If unresolved after 15 working days'},
   {tier:'Banking Mohtasib Pakistan (Free Ombudsman)', time:'Formal hearing within 45 days'}
  ],
  department_urdu:'بخدمت جناب بینکنگ محتسب پاکستان،\nاسلام آباد۔',
  department_english:'To,\nThe Banking Mohtasib Pakistan,\nIslamabad.',
  subject_urdu:'عنوان: بلاجواز بند کیے گئے بینک اکاؤنٹ کی بحالی اور رکی ہوئی تنخواہ کی ادائیگی کے سلسلے میں۔',
  subject_english:'Subject: Request for Immediate Restoration of Wrongfully Blocked Bank Account and Release of Withheld Salary',
  body_urdu:'جناب عالی!\nگزارش ہے کہ العارض میزان بینک کا باقاعدہ اکاؤنٹ ہولڈر ہے۔ بینک انتظامیہ نے کسی پیشگی نوٹس یا تحریری وجہ بتائے بغیر میرا اکاؤنٹ بلاک کر دیا ہے، جس کے باعث میری ماہانہ تنخواہ رکی ہوئی ہے اور گھریلو اخراجات شدید متاثر ہو رہے ہیں۔\nمتعلقہ برانچ سے بارہا رجوع کیا گیا اور تمام مطلوبہ دستاویزات بھی فراہم کی گئیں، مگر کوئی تسلی بخش جواب نہیں دیا گیا۔\nلہٰذا استدعا ہے کہ اسٹیٹ بینک کے قواعد و ضوابط کے تحت معاملے کی فوری انکوائری کر کے میرا اکاؤنٹ بحال کروایا جائے اور بینک کو تحریری وضاحت پیش کرنے کا پابند کیا جائے۔ آپ کی عین نوازش ہوگی۔',
  body_english:'Respected Sir,\nI respectfully submit that I am a regular account holder with Meezan Bank. The bank administration has blocked my account without prior notice or valid written justification, resulting in my monthly salary being withheld and causing severe financial hardship to my household.\nI have visited the concerned branch multiple times and offered full KYC verification, yet no satisfactory resolution has been provided.\nIt is therefore earnestly requested that an immediate inquiry be initiated under State Bank of Pakistan consumer protection regulations, my account be restored forthwith, and the bank be directed to furnish a written explanation. Your kind intervention will be highly appreciated.',
  checklist:['Copy of valid CNIC (front and back)','Bank account statement / IBAN certificate','Salary slip or employer verification letter','Copy of written complaint submitted to branch','Screenshot of mobile banking block notification']
 },
 muni: {
  detected_authority: 'Directorate of Municipal Administration (CDA / DMA)',
  readiness_score: 84,
  missing_facts: ['Nearest Landmark / Pole Number', 'Exact Date Lights Stopped Working', 'Previous Helpline Complaint #'],
  legal_basis: 'ICT Local Government Act / Municipal Civic Maintenance Charter',
  escalation: [
   {tier:'Director Municipal Services / XEN Electrical (CDA)', time:'Submit at One-Window Facilitation Center'},
   {tier:'Deputy Commissioner / Chief Officer Municipal Corp', time:'Escalate after 7 days of inaction'},
   {tier:'Pakistan Citizen Portal (PCP) & Wafaqi Mohtasib', time:'Escalate after 14 days'}
  ],
  department_urdu:'بخدمت جناب ڈائریکٹر میونسپل سروسز،\nکیپٹل ڈویلپمنٹ اتھارٹی (CDA)، اسلام آباد۔',
  department_english:'To,\nThe Director Municipal Services,\nCapital Development Authority (CDA), Islamabad.',
  subject_urdu:'عنوان: گلی نمبر 4، سیکٹر جی-10/2 میں خراب اسٹریٹ لائٹس کی فوری مرمت کے سلسلے میں۔',
  subject_english:'Subject: Urgent Request for Repair of Non-Functional Street Lights in Street No. 4, Sector G-10/2, Islamabad',
  body_urdu:'جناب عالی!\nگزارش ہے کہ ہم گلی نمبر 4، سیکٹر جی-10/2، اسلام آباد کے مستقل رہائشی ہیں۔ پچھلے دو ہفتوں سے ہماری گلی کی تمام اسٹریٹ لائٹس خراب ہیں اور غروبِ آفتاب کے بعد مکمل اندھیرا چھایا رہتا ہے۔\nشدید اندھیرے کے باعث چوری، ڈکیتی اور ٹریفک حادثات کا سنگین خدشہ پیدا ہو گیا ہے، جبکہ بزرگوں، خواتین اور بچوں کو نماز اور آمدورفت میں شدید دشواری کا سامنا ہے۔\nلہٰذا استدعا ہے کہ متعلقہ الیکٹریکل عملے کو فوری ہدایت جاری کی جائے کہ خراب لائٹس کی مرمت کر کے بحال کیا جائے۔ آپ کی عین نوازش ہوگی۔',
  body_english:'Respected Sir,\nI respectfully state that I am a resident of Street No. 4, Sector G-10/2, Islamabad. For the past two weeks, the street lights in our lane have remained completely out of order, plunging the neighborhood into total darkness after sunset.\nThis darkness poses a grave security hazard, increasing the risk of theft and accidents, while causing severe inconvenience to women, children, and elderly residents.\nIt is therefore requested that the concerned electrical maintenance team be directed to repair and restore the street lights on an urgent basis. Your prompt cooperation will be highly appreciated.',
  checklist:['Copy of CNIC of the applicant','Recent utility bill (proof of residence)','Clear daytime/nighttime photos of faulty poles','Joint signatures of 3–5 lane residents (recommended)']
 },
 police: {
  detected_authority: 'Station House Officer (SHO) — Local Police Station',
  readiness_score: 72,
  missing_facts: ['Vehicle / Mobile Registration or IMEI Number', 'Exact Time & Location of Incident', 'Previous Helpline / 15 Call Reference #', 'Supporting Ownership Documents'],
  legal_basis: 'Section 154/155 CrPC & Police Rules 1934 (FIR / Roznamcha Entry)',
  escalation: [
   {tier:'Front Desk / Muharrar — Police Station', time:'Immediate — Obtain stamped receipt or FIR/Roznamcha #'},
   {tier:'SDPO / DSP Circle Office & Police Khidmat Markaz', time:'If local station delays registration'},
   {tier:'IGP Complaint Cell (1787) / Justice of Peace (22-A)', time:'Immediate statutory remedy'}
  ],
  department_urdu:'بخدمت جناب ایس ایچ او صاحب،\nمتعلقہ تھانہ پولیس۔',
  department_english:'To,\nThe Station House Officer (SHO),\nConcerned Police Station.',
  subject_urdu:'عنوان: چوری / گمشدگی کی رپورٹ اور قانونی کارروائی کے سلسلے میں درخواست۔',
  subject_english:'Subject: Application for Registration of Report / Legal Action Regarding Theft or Loss',
  body_urdu:'جناب عالی!\nگزارش ہے کہ العارض کے ساتھ چوری / گمشدگی کا واقعہ پیش آیا ہے جس کی تفصیل درج ذیل ہے: گاڑی / موبائل / سامان چوری یا گم ہو گیا ہے اور تلاش کے باوجود تاحال برآمد نہیں ہو سکا۔\nخدشہ ہے کہ متعلقہ چیز یا دستاویزات کا غلط استعمال کیا جا سکتا ہے۔\nلہٰذا استدعا ہے کہ واقعے کی باقاعدہ رپورٹ درج کر کے قانونی کارروائی عمل میں لائی جائے اور متعلقہ نقل عنایت فرمائی جائے۔ آپ کی عین نوازش ہوگی۔',
  body_english:'Respected Sir,\nI respectfully submit that an incident of theft / loss has occurred involving the applicant, as detailed in the complaint statement. Despite searching, the item/property has not been recovered.\nThere is a risk that the stolen or lost property/documents may be misused.\nIt is therefore requested that a formal report be registered, necessary legal action be taken, and an official copy be provided to the applicant. Your kind cooperation will be highly appreciated.',
  checklist:['Copy of applicant CNIC','Ownership / registration / purchase proof (if available)','Any photo, receipt, or emergency call reference','Bank/SIM blocking confirmation (if cards/phones involved)']
 },
 util: {
  detected_authority: 'Sub-Divisional Officer (SDO) / XEN — IESCO / WAPDA',
  readiness_score: 76,
  missing_facts: ['14-Digit Consumer Reference Number', 'Current Meter Reading Photo', 'Bill Month & Due Date'],
  legal_basis: 'NEPRA Consumer Service Manual (CSM) — Disputed Billing Clause',
  escalation: [
   {tier:'Sub-Divisional Officer (SDO) / Revenue Officer (RO)', time:'Submit before bill due date for installment/correction'},
   {tier:'Executive Engineer (XEN) / SE Customer Services', time:'If meter check is delayed beyond 7 days'},
   {tier:'NEPRA Consumer Affairs / Wafaqi Mohtasib', time:'Statutory relief against excessive billing'}
  ],
  department_urdu:'بخدمت جناب سب ڈویژنل آفیسر (SDO)،\nمتعلقہ بجلی / گیس تقسیم کار کمپنی۔',
  department_english:'To,\nThe Sub-Divisional Officer (SDO),\nConcerned Utility Distribution Company.',
  subject_urdu:'عنوان: بل میں غیر معمولی اضافے اور میٹر ریڈنگ کی درستگی کے سلسلے میں۔',
  subject_english:'Subject: Application for Correction of Excessive Utility Bill and Meter Reading',
  body_urdu:'جناب عالی!\nگزارش ہے کہ العارض متعلقہ کنکشن کا صارف ہے اور باقاعدگی سے بل ادا کرتا ہے۔ رواں ماہ کا بل معمول سے کہیں زیادہ موصول ہوا ہے جبکہ اوسط ماہانہ کھپت مختلف ہے۔\nمیٹر کی جانچ کرنے پر ریڈنگ یا میٹر کی درستگی کی ضرورت محسوس ہوئی ہے۔\nلہٰذا استدعا ہے کہ موقع پر میٹر ریڈنگ کی تصدیق کر کے بل کی فوری درستگی کی جائے۔ آپ کی عین نوازش ہوگی۔',
  body_english:'Respected Sir,\nI respectfully submit that I am a regular consumer with a history of timely bill payments. For the current billing cycle, I have received an unusually high bill compared to my normal average consumption.\nPhysical verification of the meter reading and meter accuracy is required.\nIt is therefore requested that the meter reading be verified on-site and a revised, accurate bill be issued prior to the due date. Your prompt action will be highly appreciated.',
  checklist:['Copy of current disputed bill','Copies of previous 3 months bills','Clear photograph of current meter reading with date','Copy of applicant CNIC']
 },
 nadra: {
  detected_authority: 'Zonal Director / In-Charge NADRA Registration Center',
  readiness_score: 80,
  missing_facts: ['12-Digit NADRA Tracking ID', 'Application Category (Normal/Urgent/Executive)', 'Submission Center Location'],
  legal_basis: 'NADRA Ordinance 2000 & Citizen Charter Delivery Timelines',
  escalation: [
   {tier:'In-Charge NADRA Mega / Registration Center', time:'Present original token receipt at Help Desk'},
   {tier:'Regional Head Office (RHO) NADRA Complaint Cell', time:'Call 1777 or submit written escalation'},
   {tier:'Wafaqi Mohtasib (Federal Ombudsman)', time:'If delayed beyond 30 days of promised date'}
  ],
  department_urdu:'بخدمت جناب انچارج / زونل ڈائریکٹر صاحب،\nنادرا رجسٹریشن سینٹر (NADRA)۔',
  department_english:'To,\nThe In-Charge / Zonal Director,\nNADRA Registration Center.',
  subject_urdu:'عنوان: نادرا درخواست کی تاخیر اور فوری اجراء کے سلسلے میں۔',
  subject_english:'Subject: Request for Expedited Issuance of Delayed NADRA Application',
  body_urdu:'جناب عالی!\nگزارش ہے کہ العارض نے مقررہ فیس ادا کر کے نادرا میں درخواست جمع کروائی تھی۔ مقررہ مدت گزر جانے کے باوجود مطلوبہ دستاویز تاحال موصول نہیں ہوئی۔\nدستاویز کی عدم دستیابی کے باعث ضروری امور متاثر ہو رہے ہیں۔\nلہٰذا استدعا ہے کہ درخواست کا اسٹیٹس چیک کر کے فوری کارروائی کی جائے۔ آپ کی عین نوازش ہوگی۔',
  body_english:'Respected Sir,\nI respectfully submit that I applied for my NADRA service after paying the requisite fee. Despite the lapse of the stipulated delivery period, the document has not yet been issued.\nDue to the delay, my official and personal matters are affected.\nIt is therefore requested that my application tracking status be reviewed and expedited. Your kind cooperation will be highly appreciated.',
  checklist:['Original NADRA Application Token / Receipt','Copy of previous CNIC / B-Form (if applicable)','Biometric verification slip (if applicable)']
 }
};

const KEYWORDS = {
 bank:/bank|account|atm|salary|meezan|hbl|ubl|ibft|transaction|cheque/i,
 muni:/gali|street|light|sewerage|gutter|pani|water|road|cda|lda|wasa|kachra|encroachment/i,
 police:/chori|gum|lost|mobile|wallet|fir|police|thana|report|snatch|roznamcha|gaari|car|bike|motorcycle|theft|stolen/i,
 util:/bijli|electricity|iesco|lesco|kelectric|wapda|gas|sngpl|ssgc|meter|bill|overbilling/i,
 nadra:/nadra|cnic|nicop|b-form|crc|passport|token|tracking|smart card/i
};

function setLoading(on){
 busy = on;
 const el = $('loading');
 if(el){
  el.hidden = !on;
  el.style.display = on ? 'flex' : 'none';
 }
 if($('gen')) $('gen').disabled = on;
}

function toast(m){
 const t=$('toast');
 if(!t) return;
 t.textContent=m;
 t.classList.add('show');
 clearTimeout(toast.t);
 toast.t=setTimeout(()=>t.classList.remove('show'),3000);
}

function details(){
 return {
  name:$('name')?.value.trim() || '',
  father:$('father')?.value.trim() || '',
  cnic:$('cnic')?.value.trim() || '',
  phone:$('phone')?.value.trim() || '',
  city:$('city')?.value.trim() || '',
  date:DAYS($('date')?.value)
 };
}

function normalizeDraft(r, rawText){
 const fallback = pickDemo(rawText || '');
 const merged = Object.assign({}, fallback, r || {});
 if(!String(merged.department_urdu || '').trim()) merged.department_urdu = fallback.department_urdu;
 if(!String(merged.department_english || '').trim()) merged.department_english = fallback.department_english;
 if(!String(merged.subject_urdu || '').trim()) merged.subject_urdu = fallback.subject_urdu;
 if(!String(merged.subject_english || '').trim()) merged.subject_english = fallback.subject_english;
 if(!String(merged.body_urdu || '').trim()) merged.body_urdu = fallback.body_urdu;
 if(!String(merged.body_english || '').trim()) merged.body_english = fallback.body_english;
 if(!Array.isArray(merged.checklist) || !merged.checklist.length) merged.checklist = fallback.checklist;
 if(!Array.isArray(merged.escalation) || !merged.escalation.length) merged.escalation = fallback.escalation;
 merged.__n=true;
 return merged;
}

function sheet(l){
 const r = normalizeDraft(result, $('problem')?.value || '');
 const d = details(), u = l==='ur', k = u ? 'urdu' : 'english';
 const deptLines = String(r['department_'+k]||'').split(/(?:\\n|\n)+/).map(s=>s.trim()).filter(Boolean).map(line=>`<div>${esc(line)}</div>`).join('');
 const paras = String(r['body_'+k]||'').split(/(?:\\n|\n)+/).map(s=>s.trim()).filter(Boolean).map(p=>`<p>${esc(p)}</p>`).join('');
 let subj = String(r['subject_'+k]||'').trim();
 const pre = u ? 'عنوان' : 'Subject';
 if(!subj.startsWith(pre)) subj = pre + ': ' + subj;

 const nameLine = d.name ? (d.father ? `${d.name} ${u ? 'ولد / زوجہ' : 'S/O, D/O, W/O'} ${d.father}` : d.name) : '';
 const rows = [
  [u?'نام':'Name', nameLine],
  [u?'شناختی کارڈ':'CNIC', d.cnic],
  [u?'فون':'Phone', d.phone],
  [u?'پتہ':'Address', d.city]
 ].filter(x=>x[1]).map(x=>`<div>${x[0]}: ${esc(x[1])}</div>`).join('');

 return `<article class="sheet ${l}" dir="${u?'rtl':'ltr'}" lang="${u?'ur':'en'}" contenteditable="true" spellcheck="false">
  <div class="date">${u?'تاریخ':'Date'}: ${esc(d.date)} &nbsp;|&nbsp; ${u?'حوالہ نمبر':'Ref #'}: ${esc(window.KN_REF||'')}</div>
  <div class="dept">${deptLines}</div>
  <div class="subj">${esc(subj)}</div>
  <div class="body">${paras}</div>
  <div class="sig"><b>${u?'العارض':'Yours faithfully,'}</b>${rows}</div>
  <div class="recv"><b>${u?'وصولی رسید (دفتر کے لیے)':'Receiving Acknowledgement (for office use)'}</b><div>${u?'وصول کنندہ':'Received by'}: ________________ &nbsp; ${u?'ڈائری نمبر':'Diary No.'}: __________ &nbsp; ${u?'تاریخ':'Date'}: __________ &nbsp; ${u?'مہر':'Stamp'}: ________</div></div>
 </article>`;
}

function render(){
 if(!result) return;
 if(!result.__n) result = normalizeDraft(result, $('problem')?.value || '');
 if(result!==window.KN_LAST){
  window.KN_LAST=result;
  window.KN_REF='KN-'+new Date().getFullYear()+'-'+Math.random().toString(36).slice(2,6).toUpperCase();
  document.dispatchEvent(new CustomEvent('kn:drafted'));
 }
 const p=$('paper');
 if(p){
  p.className='paper view-'+view+($('stampToggle')?.checked?' stamp-mode':'');
  p.innerHTML=sheet('ur')+sheet('en');
  p.scrollTop = 0;
 }

 const cl=Array.isArray(result.checklist)?result.checklist:[];
 if($('checkList')) $('checkList').innerHTML=cl.map(c=>`<li><label><input type="checkbox"> <span>${esc(c)}</span></label></li>`).join('');
 if($('checkBox')) $('checkBox').hidden=!cl.length;

 if($('diagBar')) $('diagBar').hidden=false;
 if($('actionStrip')) $('actionStrip').hidden=false;
 if($('readinessScore')) $('readinessScore').textContent=(result.readiness_score||82)+'%';
 if($('detectedAuth')) $('detectedAuth').textContent='🏛️ '+(result.detected_authority||'Verified Authority');

 const mf=Array.isArray(result.missing_facts)?result.missing_facts:[];
 if($('missingWrap')) $('missingWrap').hidden=!mf.length;
 if($('missingChips')) $('missingChips').innerHTML=mf.map(f=>`<button type="button" class="m-chip" data-fact="${esc(f)}">+ ${esc(f)}</button>`).join('');

 const escList=Array.isArray(result.escalation)?result.escalation:[];
 if($('escBox')) $('escBox').hidden=!escList.length;
 if($('legalRef')) $('legalRef').textContent=result.legal_basis ? '📜 ' + result.legal_basis : '';
 if($('escSteps')) $('escSteps').innerHTML=escList.map(s=>`<li><b>${esc(s.tier)}</b><span>${esc(s.time)}</span></li>`).join('');
}

function setView(v){
 view=v;
 document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('on',t.dataset.v===v));
 if(result && $('paper')){
  $('paper').className='paper view-'+v+($('stampToggle')?.checked?' stamp-mode':'');
 }
}

const STRONG={
 police:/snatch|chheen|chhin|chori|churai|stolen|theft|robber|dacoit|dakait|loot|gum ho|gum hua|gum gaya|lost|\bfir\b|thana|roznamcha|wallet|mobile|phone/gi,
 bank:/bank|account|\batm\b|salary|meezan|\bhbl\b|\bubl\b|ibft|cheque|transaction/gi,
 muni:/street ?light|\bgali\b|sewerage|gutter|gatter|kachra|wasa|\bcda\b|\blda\b|encroach|nali|park ki|sadak/gi,
 util:/bijli|electricity|iesco|lesco|k-?electric|wapda|sngpl|ssgc|gas bill|meter|overbill|bill\b/gi,
 nadra:/nadra|\bcnic\b|nicop|b-form|passport|smart card|token/gi};
function classify(t){
 let best=null,n=0;
 for(const k in STRONG){ const m=(String(t).match(STRONG[k])||[]).length*(k==='police'?2:1); if(m>n){n=m;best=k;} }
 return n>=1?best:null;
}
function genericDraft(t){
 t=String(t||'').trim();
 return {detected_authority:'Concerned authority (please confirm and edit)',readiness_score:55,
  missing_facts:['Exact date and place','Reference or complaint number'],legal_basis:'',
  escalation:[{tier:'Head of the concerned office',time:'Submit and take a receiving copy'},{tier:'Next higher authority',time:'Escalate after 7–15 days'},{tier:'Pakistan Citizen Portal / Wafaqi Mohtasib',time:'Escalate after 14+ days'}],
  department_urdu:'بخدمت جناب متعلقہ افسر صاحب،\n(محکمے کا نام اور پتہ)',department_english:'To,\nThe Concerned Officer,\n(Name and address of the department)',
  subject_urdu:'عنوان: درج ذیل مسئلے کے حل کے سلسلے میں۔',subject_english:'Subject: Application regarding '+(t.length>70?t.slice(0,70)+'…':t),
  body_urdu:'جناب عالی!\nگزارش ہے کہ '+t+'\nلہٰذا استدعا ہے کہ معاملے کی انکوائری کر کے فوری کارروائی کی جائے۔ آپ کی عین نوازش ہوگی۔',
  body_english:'Respected Sir,\nI respectfully submit the following: '+t+'\nI therefore request that the matter be inquired into and necessary action be taken at the earliest. Your kind action will be highly appreciated.',
  checklist:['Copy of CNIC','Any proof or evidence of the issue','Copy of any previous complaint']};
}
function pickDemo(text){
 const c=$('cat')?.value||'auto', k=(c!=='auto')?c:classify(text||'');
 return JSON.parse(JSON.stringify(k&&DEMO[k]?DEMO[k]:genericDraft(text)));
}

const CATS={
 auto:'Auto-detect the exact Pakistani statutory authority',
 bank:'Banking Mohtasib Pakistan / State Bank / Branch Manager',
 muni:'CDA / LDA / DMA / WASA Municipal Authority',
 police:'SHO of the concerned Pakistani Police Station',
 nadra:'NADRA Registration Center / Directorate General Immigration & Passports',
 util:'WAPDA / IESCO / LESCO / K-Electric / SNGPL Utility Company'
};

async function callClaude(text,d){
 const prompt=`You write formal Pakistani official applications (darkhwast). Write the application for the citizen's ACTUAL problem below, addressed to the correct Pakistani authority for that problem. Never switch to a different issue.
Tone: ${$('tone')?.value||'Respectful and formal'}. Authority hint: ${CATS[$('cat')?.value||'auto']}. Applicant: ${d.name||'(not given)'}, father/husband: ${d.father||'(not given)'}, area: ${d.city||'(not given)'}.
Complaint (Roman Urdu or English): """${text}"""
Return ONLY a JSON object with keys: detected_authority (string), readiness_score (0-100), missing_facts (array of 2-4 short details the citizen should add), legal_basis (a real law or regulation only if certain, else ""), escalation (array of 3 objects {tier,time}), department_urdu and department_english (exact authority title and place, lines separated by \\n), subject_urdu (starts "عنوان:"), subject_english (starts "Subject:"), body_urdu (authentic respectful Urdu starting "جناب عالی!" then a new line "گزارش ہے کہ", ending "آپ کی عین نوازش ہوگی۔", applicant called العارض, no signature), body_english (starts "Respected Sir,", formal Pakistani bureaucratic English, no signature), checklist (array of 3-5 documents to attach). Use only facts given; never invent names, numbers or dates. Separate paragraphs with \\n.`;
 const o=await window.KN_SAMPLE.json(prompt,{modelTier:'default',cache:false});
 return normalizeDraft(o,text);
}
async function askAI(prompt){
 if(window.KN_SAMPLE) return window.KN_SAMPLE.json(prompt,{modelTier:'default',cache:false});
 const key=localStorage.getItem('kn_key')||'';
 if(!key) throw new Error('AI is not connected');
 const res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent($('model')?.value||'gemini-2.5-flash')}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json',temperature:0.3}})});
 if(!res.ok) throw new Error('AI error '+res.status);
 const data=await res.json(); return JSON.parse((data?.candidates?.[0]?.content?.parts||[]).map(p=>p.text||'').join('').replace(/^\s*```(?:json)?/i,'').replace(/```\s*$/,'').trim());
}
async function callGemini(key,model,text,d){
 const ctrl = new AbortController();
 const timer = setTimeout(() => ctrl.abort(), 25000);
 try{
  const prompt=`Convert this Roman Urdu/English complaint into a formal Pakistani official application.
Tone: ${$('tone')?.value || 'Respectful and formal'}. Authority: ${CATS[$('cat')?.value || 'auto']}. Applicant: ${d.name||'(none)'}, Father/Husband: ${d.father||'(none)'}, Area: ${d.city||'(none)'}.
Complaint: """${text}"""
Return ONLY valid JSON:
{"detected_authority":"...","readiness_score":80,"missing_facts":["..."],"legal_basis":"...","escalation":[{"tier":"...","time":"..."}],"department_urdu":"بخدمت جناب...","department_english":"To,\\nThe...","subject_urdu":"عنوان:...","subject_english":"Subject:...","body_urdu":"جناب عالی!\\nگزارش ہے کہ...عین نوازش ہوگی۔","body_english":"Respected Sir,\\n...","checklist":["..."]}
Keep concise, use \\n between paragraphs, never invent numbers/IDs not given.`;

  const res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,{
   method:'POST',
   signal: ctrl.signal,
   headers:{'Content-Type':'application/json','x-goog-api-key':key},
   body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json',temperature:0.3}})
  });
  if(!res.ok){ let m=res.status; try{m=(await res.json()).error.message;}catch{} throw new Error(m); }
  const data=await res.json();
  let raw=data?.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('')||'';
  raw=raw.replace(/^\s*```(?:json)?/i,'').replace(/```\s*$/,'').trim();
  const o=JSON.parse(raw);
  return normalizeDraft(o, text);
 } finally {
  clearTimeout(timer);
 }
}

async function generate(){
 if(busy) return;
 const text=$('problem')?.value.trim() || '';
 if(text.length<6){ toast('Please describe your problem first (type or speak).'); $('problem')?.focus(); return; }
 const key=localStorage.getItem('kn_key')||'', d=details();
 setLoading(true);
 const safetyTimer = setTimeout(() => setLoading(false), 60000);
 try{
  if(window.KN_SAMPLE){
   try{ result=await callClaude(text,d); toast('Drafted with Claude AI ✓'); }
   catch(e){ console.error(e); result=pickDemo(text); toast('AI is unavailable right now — showing a basic draft you can edit.'); }
  } else if(key){
   try{
    result=await callGemini(key,$('model')?.value || 'gemini-2.5-flash',text,d);
    toast('Drafted with Gemini ✓');
   }catch(e){
    result=pickDemo(text);
    toast(e.name==='AbortError' ? 'Timed out — loaded instant draft.' : 'API fallback — loaded instant draft.');
   }
  } else {
   result=pickDemo(text);
   toast(classify(text)||$('cat').value!=='auto'?'Demo draft ready ✓':'Basic draft ready — connect AI for a fully tailored letter.');
  }
  render();
 }catch(e){
  result=pickDemo(text);
  try{ render(); }catch{}
  toast('Loaded instant draft.');
 }finally{
  clearTimeout(safetyTimer);
  setLoading(false);
 }
}

function fillSample(i){
 const s=SAMPLES[i];
 if(!s) return;
 $('problem').value=s.text;
 $('cat').value=s.cat;
 for(const k in s.who) if($(k)) $(k).value=s.who[k];
 $('problem').dispatchEvent(new Event('input'));
 generate();
}

function setupVoice(){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition, mic=$('mic'), box=$('problem'), st=$('micStatus');
 if(!mic) return;
 let base='',fin='',dict=null,on=false,want=false,lang='',errShown=false;
 const say=m=>{ errShown=true; st.style.color='#b42318'; st.textContent=m; toast(m); };
 const ui=l=>{ on=l; mic.classList.toggle('rec',l); mic.textContent=l?'⏹ Stop':'🎙️ Speak'; if(l){ errShown=false; st.style.color=''; st.textContent='Listening… speak now'; } else if(!errShown) st.textContent=''; };
 const put=t=>{ box.value=(base?base+' ':'')+fin+t; box.dispatchEvent(new Event('input')); };
 if(window.claude&&window.claude.use) window.claude.use('dictation').then(d=>{ if(!d) return; dict=d; d.onPartial(({text})=>put(text)); d.onFinal(({text})=>{ fin+=text+' '; put(''); }); d.onState(({state})=>ui(state==='listening'||state==='starting')); }).catch(()=>{});
 const ERR={'not-allowed':'Microphone is blocked. Click the lock icon in the address bar, allow Microphone, then try again. If this page is embedded inside another page, open it in its own tab.','service-not-allowed':'Microphone is blocked in browser settings.','network':'Voice needs an internet connection (the browser sends audio to its speech service).','audio-capture':'No microphone found. Plug one in or check Windows sound settings.','aborted':'Voice stopped.'};
 function begin(l){
  const r=new SR(); rec=r; r.lang=l; r.interimResults=true; r.continuous=true; let failed=false;
  r.onstart=()=>ui(true);
  r.onresult=e=>{ let interim=''; for(let i=e.resultIndex;i<e.results.length;i++){ const t=e.results[i][0].transcript; if(e.results[i].isFinal) fin+=t+' '; else interim+=t; } put(interim); };
  r.onerror=e=>{
   if(e.error==='no-speech') return;
   if(e.error==='language-not-supported'&&l!=='en-US'){ lang='en-US'; toast('Urdu voice is not supported here — switching to English voice.'); return; }
   failed=true; want=false; say(ERR[e.error]||('Voice error: '+e.error));
  };
  r.onend=()=>{ rec=null; if(want&&!failed){ try{ begin(lang||l); }catch{ want=false; ui(false); } } else { want=false; ui(false); } };
  try{ r.start(); }catch{ rec=null; want=false; say('Could not start the microphone. Reload the page and try again.'); }
 }
 mic.addEventListener('click',()=>{
  if(dict){
   if(on){ dict.stop(); return; }
   base=box.value.trim(); fin='';
   dict.start({language:$('lang').value}).catch(e=>say(e&&e.code==='not_granted'?'Microphone permission was declined.':'Voice is unavailable here — please type your problem.'));
   return;
  }
  if(!SR){ say('Voice input needs Google Chrome or Microsoft Edge on a laptop.'); return; }
  if(location.protocol==='file:'){ say('Voice needs http://localhost — double-click start.bat, or use the hosted link.'); return; }
  if(want||rec){ want=false; if(rec) rec.stop(); return; }
  base=box.value.trim(); fin=''; want=true; lang=$('lang').value||'ur-PK'; begin(lang);
 });
}

function copyText(){
 const els=[...document.querySelectorAll('.sheet')].filter(s=>view==='both'||s.classList.contains(view));
 if(!els.length){ toast('Nothing to copy yet.'); return; }
 const t=els.map(s=>s.innerText.trim()).join('\n\n────────────────────\n\n');
 navigator.clipboard.writeText(t).then(()=>toast('Application copied to clipboard ✓')).catch(()=>toast('Copy failed'));
}

function init(){
 setLoading(false);
 if($('date') && !$('date').value) $('date').value=new Date().toISOString().slice(0,10);
 const key=localStorage.getItem('kn_key')||'';
 if($('apiKey')) $('apiKey').value=key;
 const m=localStorage.getItem('kn_model');
 if(m && $('model') && [...$('model').options].some(o=>o.value===m)) $('model').value=m;

 const badge=()=>{
  const on=!!localStorage.getItem('kn_key');
  if($('modeBadge')){
   $('modeBadge').textContent=on?'Gemini Live':'Demo Mode';
   $('modeBadge').classList.toggle('live',on);
  }
 };
 badge();

 if($('saveKey')){
  $('saveKey').onclick=()=>{
   const v=$('apiKey').value.trim();
   v?localStorage.setItem('kn_key',v):localStorage.removeItem('kn_key');
   localStorage.setItem('kn_model',$('model').value);
   badge();
   toast(v?'Gemini API key saved ✓':'Key removed — Demo Mode');
  };
 }

 document.querySelectorAll('.chip').forEach(b=>b.onclick=()=>fillSample(+b.dataset.s));
 document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>setView(b.dataset.v));
 if($('gen')) $('gen').onclick=generate;
 if($('print')) $('print').onclick=()=>{ if(!result){ toast('Draft an application first.'); return; } try{ window.print(); }catch(e){ toast('Print is blocked here — use Copy or Word instead.'); } };
 if($('copy')) $('copy').onclick=copyText;

 if($('clear')){
  $('clear').onclick=()=>{
   setLoading(false);
   ['problem','name','father','cnic','phone','city'].forEach(i=>{ if($(i)) $(i).value=''; });
   if($('cat')) $('cat').value='auto';
   result=null;
   ['checkBox','diagBar','actionStrip','escBox'].forEach(id=>{ if($(id)) $(id).hidden=true; });
   if($('paper')){
    $('paper').className='paper view-'+view;
    $('paper').innerHTML='<div class="empty"><div class="seal">خ</div><strong>Your official A4 application will appear here.</strong><p>Select a sample case or describe your problem.</p><span dir="rtl" class="urdu" style="font-size:18px;color:var(--g)">آپ کی سرکاری درخواست یہاں تیار ہوگی</span></div>';
   }
   toast('Workspace cleared');
  };
 }

 ['name','father','cnic','phone','city','date'].forEach(i=>{
  if($(i)) $(i).addEventListener('change',()=>{ if(result) render(); });
 });
 setupVoice();
}

window.KN={get r(){return result},ask:askAI,setLoading,load(r,ref){result=normalizeDraft(r,'');window.KN_LAST=result;window.KN_REF=ref;setLoading(false);render()},toast};
try{ init(); }catch(e){ setLoading(false); console.error(e); }
})();