(() => {
'use strict';
const $ = id => document.getElementById(id), KN = window.KN;
const store = {
 get:(k,d)=>{ try{ return JSON.parse(localStorage.getItem(k))??d; }catch{ return d; } },
 set:(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch{} }
};
const esc = s => String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

const TIPS = {
 auto:['Print 2 copies: submit one and get a stamped "Receiving Copy" on the second.','Attach self-attested photocopies of CNIC and evidence — never hand over originals.','You can also upload this draft directly to the Pakistan Citizen Portal (PCP) app.'],
 bank:['First submit to the Branch Manager and obtain a written complaint ticket number.','If unresolved in 15 days, lodge a complaint on SBP Sunwai Portal or Banking Mohtasib.','Attach account statement and screenshot of error/block message.'],
 muni:['Submit at the CDA/LDA/Municipal One-Window Facilitation Center and note the Diary #.','Attach dated photographs of the civic issue (street light, road, water leakage).','Adding 3–4 neighbors\' signatures converts an individual note into a community petition.'],
 police:['Request a stamped copy of the Daily Diary (Roznamcha) entry from the Front Desk.','For lost phones, immediately block the IMEI via PTA DIRBS (8484) and block bank SIMs.','Keep a copy of the Roznamcha entry to apply for a duplicate CNIC at NADRA.'],
 nadra:['Carry your original NADRA token receipt and previous CNIC when visiting the center.','Ask for the Center In-Charge / Zonal Director if your Executive card exceeds 15 days.','Call NADRA Helpline 1777 to log your tracking ID alongside your written application.'],
 util:['Submit disputed bill applications to the SDO/Revenue Officer BEFORE the due date.','Request a "Part-Payment" voucher so your connection is not disconnected during inquiry.','Attach photos of your current meter reading and last 3 months\' paid bills.']
};

function tips(){
 $('tips').innerHTML=(TIPS[$('cat').value]||TIPS.auto).map(t=>`<li>${esc(t)}</li>`).join('');
}

function meter(){
 const f=['name','father','cnic','phone','city'].filter(i=>$(i).value.trim()).length+($('problem').value.trim().length>8?1:0);
 const p=Math.round(f/6*100);
 $('meter').style.width=p+'%';
 $('meterTxt').textContent=p+'%';
 $('count').textContent=$('problem').value.length+' chars';
}

function chk(){
 const b=[...document.querySelectorAll('#checkList input')];
 const n=b.filter(x=>x.checked).length;
 $('chkTxt').textContent=n+'/'+b.length;
 $('chkBar').style.width=(b.length?n/b.length*100:0)+'%';
}

function hist(){
 const h=store.get('kn_hist',[]);
 $('hist').innerHTML=h.length?h.map((x,i)=>`<li data-i="${i}">${esc(x.title)}<small>${esc(x.when)} · ${esc(x.ref)}</small></li>`).join(''):'<li class="hint">No drafts yet.</li>';
}

// Auto-format CNIC (37405-1234567-1) & Phone (0300-1234567)
$('cnic').addEventListener('input', e => {
 let v = e.target.value.replace(/\D/g,'').slice(0,13);
 if(v.length > 5) v = v.slice(0,5) + '-' + v.slice(5);
 if(v.length > 13) v = v.slice(0,13) + '-' + v.slice(13);
 e.target.value = v;
});
$('phone').addEventListener('input', e => {
 let v = e.target.value.replace(/\D/g,'').slice(0,11);
 if(v.length > 4) v = v.slice(0,4) + '-' + v.slice(4);
 e.target.value = v;
});

// Save / Load Citizen Profile ("Remember Me")
function syncProfile(){
 if($('rememberProf').checked){
  store.set('kn_profile', {
   name:$('name').value, father:$('father').value, cnic:$('cnic').value, phone:$('phone').value, city:$('city').value
  });
 }
}
$('rememberProf').addEventListener('change', e => {
 if(e.target.checked){ syncProfile(); KN.toast('Citizen profile saved for future drafts ✓'); }
 else { localStorage.removeItem('kn_profile'); KN.toast('Saved profile cleared'); }
});
const savedProf = store.get('kn_profile', null);
if(savedProf){
 $('rememberProf').checked = true;
 for(const k in savedProf) if($(k)) $(k).value = savedProf[k];
}

// Missing-Fact Interactive Prompting
$('missingChips').addEventListener('click', e => {
 const btn = e.target.closest('.m-chip');
 if(!btn) return;
 const fact = btn.dataset.fact;
 const val = prompt(`Enter your "${fact}" to strengthen this application:`);
 if(val && val.trim()){
  const box = $('problem');
  box.value = box.value.trim() + `\n[${fact}: ${val.trim()}]`;
  meter();
  KN.toast(`Added ${fact} — re-drafting...`);
  $('gen').click();
 }
});

// Pakistan Citizen Portal (PCP) Summary Copy
$('pcpCopy').addEventListener('click', () => {
 const r = KN.r; if(!r) return;
 const summary = `CATEGORY: ${r.detected_authority || 'Public Grievance'}\nSUBJECT: ${String(r.subject_english||'').replace(/^Subject:\s*/i,'')}\nREF: ${window.KN_REF}\n\nDETAILS:\n${r.body_english}\n\nAPPLICANT: ${$('name').value || 'Citizen'} | CNIC: ${$('cnic').value || 'N/A'} | Contact: ${$('phone').value || 'N/A'} | Area: ${$('city').value || 'N/A'}`;
 navigator.clipboard.writeText(summary).then(() => KN.toast('Copied formatted summary for Pakistan Citizen Portal ✓'));
});

// WhatsApp Share
$('waShare').addEventListener('click', () => {
 const r = KN.r; if(!r) return;
 const text = `*KhatNavis Official Application (${window.KN_REF})*\n\n*${r.subject_english}*\n\n${r.body_english}\n\n— Drafted via KhatNavis`;
 window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
});

// Insert Formal Urdu Attestation / Oath Line
$('insertUrduClause').addEventListener('click', () => {
 const urBody = document.querySelector('.sheet.ur .body');
 if(!urBody){ KN.toast('Draft an application first.'); return; }
 const p = document.createElement('p');
 p.textContent = 'حلفاً بیان کیا جاتا ہے کہ مندرجہ بالا تمام کوائف میرے علم و یقین کے مطابق بالکل درست ہیں۔';
 urBody.appendChild(p);
 KN.toast('Added formal Urdu verification clause ✓');
});

// History & Events
document.addEventListener('kn:drafted', () => {
 const r=KN.r; if(!r) return;
 const h=store.get('kn_hist',[]);
 h.unshift({
  title:String(r.subject_english||'Application').replace(/^Subject:\s*/i,'').slice(0,60),
  when:new Date().toLocaleString('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}),
  ref:window.KN_REF,
  r
 });
 store.set('kn_hist',h.slice(0,8));
 hist(); chk();
});

$('hist').addEventListener('click', e => {
 const li=e.target.closest('li[data-i]'); if(!li) return;
 const x=store.get('kn_hist',[])[+li.dataset.i];
 if(x){ KN.load(x.r,x.ref); chk(); KN.toast('Draft restored ✓'); }
});
$('histClear').onclick=()=>{ store.set('kn_hist',[]); hist(); };
$('checkList').addEventListener('change',chk);
$('zoom').oninput=e=>{ $('paper').style.zoom=e.target.value/100; };

$('dlDoc').onclick=()=>{
 const els=[...document.querySelectorAll('.sheet')].filter(s=>document.getElementById('paper').classList.contains('view-both')||document.getElementById('paper').classList.contains('view-'+s.classList[1]));
 if(!els.length){ KN.toast('Draft an application first.'); return; }
 const html='<html xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><style>@page{size:A4;margin:20mm}body{font-family:Times New Roman}.ur{font-family:Noto Nastaliq Urdu,Arial;text-align:right;line-height:2.1}.dept,.subj{font-weight:bold}</style></head><body>'+els.map(s=>s.outerHTML.replace(/contenteditable="true"/g,'')).join('<br clear=all style="page-break-before:always">')+'</body></html>';
 const nm=(window.KN_REF||'KhatNavis-Application'), blob=new Blob(['\ufeff'+html],{type:'application/msword'});
 if(window.claude&&window.claude.use){ window.claude.use('downloads').then(async dl=>{ if(!dl) throw 0; try{ await dl.save({filename:nm+'.doc',data:blob}); }catch(e){ await dl.save({filename:nm+'.html',data:blob}); } KN.toast('Word file saved ✓'); }).catch(()=>KN.toast('Download blocked here — use Copy instead.')); return; }
 const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=nm+'.doc'; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 KN.toast('Editable Word (.doc) downloaded ✓');
};

// Modal Controls
$('guideBtn').onclick=()=> $('guideModal').showModal();
$('closeGuide').onclick=()=> $('guideModal').close();
$('guideModal').addEventListener('click', e => { if(e.target === $('guideModal')) $('guideModal').close(); });

document.querySelectorAll('.gtab').forEach(b=>b.onclick=()=>{ document.querySelectorAll('.gtab').forEach(x=>x.classList.toggle('on',x===b)); $('g-en').hidden=b.dataset.g!=='en'; $('g-ur').hidden=b.dataset.g!=='ur'; });
if(!store.get('kn_seen',false)){ store.set('kn_seen',true); setTimeout(()=>{ try{ $('guideModal').showModal(); }catch{} },600); }
document.addEventListener('keydown', e => { if((e.ctrlKey||e.metaKey)&&e.key==='Enter') $('gen').click(); });
const t=store.get('kn_tone',null); if(t) $('tone').value=t;
$('tone').onchange=()=>store.set('kn_tone',$('tone').value);

['name','father','cnic','phone','city','problem'].forEach(i=>$(i).addEventListener('input',()=>{ meter(); syncProfile(); }));
$('cat').addEventListener('change',tips);
document.querySelectorAll('.chip').forEach(b=>b.addEventListener('click',()=>setTimeout(()=>{meter();tips();},0)));
$('clear').addEventListener('click',()=>{ meter(); chk(); });

if(window.claude&&window.claude.use) window.claude.use('sample').then(s=>{ if(!s) return; window.KN_SAMPLE=s; const b=$('modeBadge'); b.textContent='Claude AI'; b.classList.add('live'); }).catch(()=>{});
if(location.protocol==='file:'){ const b=document.createElement('div'); b.style.cssText='background:#fff3cd;color:#664d03;padding:8px 14px;text-align:center;font:600 13px Inter,sans-serif'; b.textContent='🎙️ Voice input needs http://localhost — double-click start.bat (Windows) or run start.sh, then open http://localhost:8000'; document.body.prepend(b); }
// AI refine bar
(()=>{ const strip=$('actionStrip'); if(!strip) return; const d=document.createElement('div'); d.id='refineBar'; d.className='refine'; d.hidden=true;
 d.innerHTML='<div class="refine-chips"><button type="button" data-i="Make the tone firmer and more urgent">💪 Firmer</button><button type="button" data-i="Make it shorter and simpler">✂️ Shorter</button><button type="button" data-i="Make it more polite and respectful">🙏 More polite</button><button type="button" data-i="Add that I request a written reply within 7 days">📨 Ask for reply</button></div><div class="refine-row"><input id="refineIn" placeholder="Tell AI what to change… e.g. it happened on 27 November at 8 pm"><button id="refineBtn" class="btn sm" type="button">✨ Improve with AI</button></div>';
 strip.after(d);
 async function go(){ const ins=$('refineIn').value.trim(); if(!ins||!KN.r) return; const cur=JSON.stringify(KN.r);
  KN.setLoading(true);
  try{ const o=await KN.ask(`You are editing a formal Pakistani official application. Current application (JSON): ${cur}\nCitizen's instruction: "${ins}"\nApply ONLY this change to every relevant field (Urdu and English). Keep all keys exactly the same, keep the same issue and authority, never invent facts, names or numbers. Return ONLY the full updated JSON.`); KN.load(o,window.KN_REF); $('refineIn').value=''; KN.toast('Application updated by AI ✓'); }
  catch(e){ KN.toast(window.KN_SAMPLE||localStorage.getItem('kn_key')?'AI could not update it now — try again.':'AI editing needs the hosted version, or a Gemini key in AI Engine.'); }
  finally{ KN.setLoading(false); } }
 $('refineBtn').onclick=go; $('refineIn').addEventListener('keydown',e=>{ if(e.key==='Enter') go(); });
 d.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{ $('refineIn').value=b.dataset.i; go(); });
 document.addEventListener('kn:drafted',()=>{ d.hidden=false; }); })();
tips(); meter(); hist();
})();