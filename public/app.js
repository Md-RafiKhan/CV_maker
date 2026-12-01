
(function(){
"use strict";
/* ---------- Country rules ---------- */
const TPL=[
 {id:"us",name:"USA / Canada",page:"letter",pages:1,font:"helvetica",accent:"#1F3A5F",header:"center",layout:"inline",contactInPersonal:false,
  use:{photo:false,dob:false,nationality:false,marital:false,parents:false,address:false},
  order:["summary","experience","education","skills","languages","extras"],present:"Present",
  labels:{summary:"Summary",experience:"Experience",education:"Education",skills:"Skills",languages:"Languages",extras:"Additional"},
  tip:"Called a resume. No photo, age, nationality or marital status, because of equal-opportunity rules. Aim for one page; two is accepted after 10+ years of experience."},
 {id:"uk",name:"UK / Ireland",page:"a4",pages:2,font:"helvetica",accent:"#2B2B2B",header:"left",layout:"inline",contactInPersonal:false,
  use:{photo:false,dob:false,nationality:false,marital:false,parents:false,address:false},
  order:["summary","experience","education","skills","languages","extras"],present:"Present",
  labels:{summary:"Personal profile",experience:"Work experience",education:"Education",skills:"Key skills",languages:"Languages",extras:"Interests and additional"},
  tip:"A CV of up to two pages, starting with a short personal profile. No photo, date of birth or marital status."},
 {id:"de",name:"Germany",page:"a4",pages:2,font:"helvetica",accent:"#1A1A1A",header:"left",layout:"tabular",contactInPersonal:true,signature:true,
  use:{photo:true,dob:true,nationality:true,marital:true,parents:false,address:true},
  order:["personal","summary","experience","education","skills","languages","extras"],present:"heute",
  labels:{personal:"Persönliche Daten",summary:"Profil",experience:"Berufserfahrung",education:"Ausbildung",skills:"Kenntnisse",languages:"Sprachen",extras:"Weiteres",
   dob:"Geburtsdatum",nationality:"Staatsangehörigkeit",marital:"Familienstand",address:"Adresse",phone:"Telefon",email:"E-Mail",web:"Web",sign:"Unterschrift"},
  tip:"Tabular Lebenslauf in reverse order with dates in the left column. A photo, full address, date of birth and nationality are common. End with place, date and signature. Write the content in German for German employers."},
 {id:"fr",name:"France",page:"a4",pages:1,font:"helvetica",accent:"#1D3A8A",header:"left",layout:"inline",contactInPersonal:false,
  use:{photo:true,dob:false,nationality:false,marital:false,parents:false,address:false},
  order:["summary","experience","education","skills","languages","extras"],present:"présent",
  labels:{summary:"Profil",experience:"Expérience professionnelle",education:"Formation",skills:"Compétences",languages:"Langues",extras:"Centres d'intérêt"},
  tip:"One page for most roles. A photo is accepted but optional. Put the job you are targeting under your name. Write the content in French for French employers."},
 {id:"gulf",name:"UAE / Gulf",page:"a4",pages:2,font:"helvetica",accent:"#7A5A12",header:"left",layout:"tabular",contactInPersonal:true,
  use:{photo:true,dob:true,nationality:true,marital:true,parents:false,address:false},
  order:["personal","summary","experience","education","skills","languages","extras"],present:"Present",
  labels:{personal:"Personal details",summary:"Profile",experience:"Work experience",education:"Education",skills:"Skills",languages:"Languages",extras:"Additional information",
   dob:"Date of birth",nationality:"Nationality",marital:"Marital status",address:"Address",phone:"Mobile",email:"Email",web:"Web"},
  tip:"Employers commonly expect a photo, nationality, date of birth and marital status. Visa status and notice period are often asked, so add them under Additional information."},
 {id:"eu",name:"Europass (EU)",page:"a4",pages:2,font:"helvetica",accent:"#0E47CB",header:"left",layout:"tabular",contactInPersonal:true,
  use:{photo:true,dob:true,nationality:true,marital:false,parents:false,address:true},
  order:["personal","summary","experience","education","skills","languages","extras"],present:"Present",
  labels:{personal:"Personal information",summary:"About me",experience:"Work experience",education:"Education and training",skills:"Skills",languages:"Languages",extras:"Additional information",
   dob:"Date of birth",nationality:"Nationality",marital:"Marital status",address:"Address",phone:"Phone",email:"Email",web:"Website"},
  tip:"The EU's standard layout with dates in the left column. Photo and date of birth are optional. Marital status is not requested."},
 {id:"bd",name:"Bangladesh (Bio-data)",page:"a4",pages:2,font:"helvetica",accent:"#0B5D3B",header:"left",layout:"tabular",contactInPersonal:true,
  use:{photo:true,dob:true,nationality:true,marital:true,parents:true,address:true},
  order:["summary","experience","education","skills","languages","personal","extras"],present:"Present",
  labels:{personal:"Personal information",summary:"Career objective",experience:"Work experience",education:"Academic qualifications",skills:"Skills",languages:"Languages",extras:"Additional information",
   dob:"Date of birth",nationality:"Nationality",marital:"Marital status",father:"Father's name",mother:"Mother's name",address:"Address",phone:"Mobile",email:"Email",web:"Web"},
  tip:"Common in Bangladeshi job applications. Includes a passport-size photo, parents' names, date of birth and nationality, with personal information placed near the end."}
];
const byId=id=>TPL.find(t=>t.id===id)||TPL[0];

/* ---------- Data helpers ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>"cv_"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const clone=o=>JSON.parse(JSON.stringify(o));
const blankData=()=>({personal:{fullName:"",title:"",email:"",phone:"",address:"",city:"",country:"",dob:"",nationality:"",marital:"",father:"",mother:"",linkedin:"",photo:""},
  summary:"",experience:[{role:"",org:"",loc:"",start:"",end:"",desc:""}],education:[{degree:"",school:"",loc:"",start:"",end:"",desc:""}],skills:"",languages:[{name:"",level:""}],extras:""});
const sampleData=()=>({personal:{fullName:"Alex Rahman",title:"Marketing Analyst",email:"alex.rahman@example.com",phone:"+880 1700 000000",address:"House 12, Road 5, Dhanmondi",city:"Dhaka",country:"Bangladesh",dob:"14 March 1996",nationality:"Bangladeshi",marital:"Single",father:"",mother:"",linkedin:"linkedin.com/in/example",photo:""},
  summary:"Marketing analyst with 4 years of experience turning campaign data into decisions. Comfortable with SQL, dashboards and writing for non-technical teams.",
  experience:[
   {role:"Marketing Analyst",org:"Example Retail Ltd.",loc:"Dhaka",start:"Feb 2022",end:"",desc:"- Built weekly campaign reports used by 6 regional managers\n- Cut reporting time from 2 days to 3 hours with automated SQL queries\n- Ran A/B tests that raised email conversion by 18%"},
   {role:"Junior Analyst",org:"Sample Media Co.",loc:"Dhaka",start:"Jul 2020",end:"Jan 2022",desc:"- Tracked social media performance across 4 channels\n- Prepared monthly insight decks for the leadership team"}],
  education:[{degree:"BBA in Marketing",school:"University of Dhaka",loc:"Dhaka",start:"2015",end:"2019",desc:"CGPA 3.62 / 4.00"}],
  skills:"SQL, Excel, Google Analytics, Tableau, A/B testing, Report writing",
  languages:[{name:"Bangla",level:"Native"},{name:"English",level:"Fluent"}],
  extras:"- Google Analytics Certification (2023)\n- Volunteer mentor, university career club"});
const newCv=(country,sample)=>({id:uid(),name:sample?"Sample CV (edit me)":"Untitled CV",country:country||"us",data:sample?sampleData():blankData(),updatedAt:Date.now(),fresh:!!sample});

let cvs={}, cur=newCv("us",true); cvs[cur.id]=cur;
let mode="pending"; // pending | account | local
let db=null, userId=null, dirty=false, saveTimer=null, chain=Promise.resolve();

/* ---------- Model ---------- */
function bodyItems(t){return String(t||"").split(/\n/).map(s=>s.trim()).filter(Boolean).map(s=>/^[-•*]\s*/.test(s)?{b:true,t:s.replace(/^[-•*]\s*/,"")}:{b:false,t:s});}
function dates(a,b,tpl){a=(a||"").trim();b=(b||"").trim();if(!a&&!b)return"";if(!a)return b;return a+" – "+(b||tpl.present);}
function buildModel(cv,tpl){
  const d=cv.data,p=d.personal,L=tpl.labels,U=tpl.use;
  const loc=[U.address&&p.address,p.city,p.country].filter(Boolean).join(", ");
  const contact=[p.email,p.phone,loc,p.linkedin].filter(Boolean);
  const rows=[];
  if(tpl.contactInPersonal){
    if(loc)rows.push([L.address,loc]);
    if(p.phone)rows.push([L.phone,p.phone]);
    if(p.email)rows.push([L.email,p.email]);
    if(p.linkedin)rows.push([L.web,p.linkedin]);
  }
  if(U.dob&&p.dob)rows.push([L.dob,p.dob]);
  if(U.nationality&&p.nationality)rows.push([L.nationality,p.nationality]);
  if(U.marital&&p.marital)rows.push([L.marital,p.marital]);
  if(U.parents&&p.father)rows.push([L.father,p.father]);
  if(U.parents&&p.mother)rows.push([L.mother,p.mother]);
  const sections=[];
  for(const k of tpl.order){
    if(k==="personal"){if(rows.length)sections.push({title:L.personal,kind:"pairs",rows});}
    else if(k==="summary"){if(d.summary.trim())sections.push({title:L.summary,kind:"text",text:d.summary.trim()});}
    else if(k==="experience"||k==="education"){
      const items=(d[k]||[]).filter(e=>(e.role||e.degree||e.org||e.school||"").trim()).map(e=>({dates:dates(e.start,e.end,tpl),title:(e.role||e.degree||"").trim()||(e.org||e.school||"").trim(),sub:(e.role||e.degree)?[e.org||e.school,e.loc].filter(Boolean).join(", "):(e.loc||""),body:bodyItems(e.desc)}));
      if(items.length)sections.push({title:L[k],kind:"entries",items});
    }
    else if(k==="skills"){const s=d.skills.split(/[,\n]/).map(x=>x.trim()).filter(Boolean);if(s.length)sections.push({title:L.skills,kind:"tags",tags:s});}
    else if(k==="languages"){const l=d.languages.filter(x=>x.name.trim());if(l.length){
      if(tpl.layout==="tabular")sections.push({title:L.languages,kind:"pairs",rows:l.map(x=>[x.name,x.level||""])});
      else sections.push({title:L.languages,kind:"tags",tags:l.map(x=>x.level?x.name+" ("+x.level+")":x.name)});}}
    else if(k==="extras"){const b=bodyItems(d.extras);if(b.length)sections.push({title:L.extras,kind:"lines",lines:b});}
  }
  const now=new Date(),pad=n=>String(n).padStart(2,"0");
  return {name:p.fullName||"Your Name",title:p.title,photo:(U.photo&&p.photo)?p.photo:"",contact:tpl.contactInPersonal?[]:contact,sections,
    sign:tpl.signature?{place:p.city||"",date:pad(now.getDate())+"."+pad(now.getMonth()+1)+"."+now.getFullYear(),label:L.sign}:null};
}

/* ---------- HTML preview ---------- */
function bodyHtml(items){let h="",open=false;for(const it of items){if(it.b){if(!open){h+="<ul>";open=true;}h+="<li>"+esc(it.t)+"</li>";}else{if(open){h+="</ul>";open=false;}h+="<p>"+esc(it.t)+"</p>";}}if(open)h+="</ul>";return h;}
function renderHtml(m,tpl){
  let h='<div class="hd '+(tpl.header==="center"?"center":"")+'"><div><h1>'+esc(m.name)+"</h1>"+(m.title?'<p class="ttl">'+esc(m.title)+"</p>":"")+(m.contact.length?'<p class="ct">'+m.contact.map(esc).join("  |  ")+"</p>":"")+"</div>"+(m.photo?'<img class="ph" alt="" src="'+esc(m.photo)+'">':"")+"</div>";
  for(const s of m.sections){
    h+="<h2>"+esc(s.title)+"</h2>";
    if(s.kind==="text")h+="<p>"+esc(s.text)+"</p>";
    else if(s.kind==="tags")h+="<p>"+s.tags.map(esc).join(", ")+"</p>";
    else if(s.kind==="lines")h+=bodyHtml(s.lines);
    else if(s.kind==="pairs")h+=s.rows.map(r=>'<div class="pr"><b>'+esc(r[0])+"</b><span>"+esc(r[1])+"</span></div>").join("");
    else if(s.kind==="entries")h+=s.items.map(e=>tpl.layout==="tabular"
      ?'<div class="en tab"><div class="dt">'+esc(e.dates)+"</div><div><b>"+esc(e.title)+"</b>"+(e.sub?'<div class="sub">'+esc(e.sub)+"</div>":"")+bodyHtml(e.body)+"</div></div>"
      :'<div class="en"><div class="r1"><b>'+esc(e.title)+"</b><span>"+esc(e.dates)+"</span></div>"+(e.sub?'<div class="sub">'+esc(e.sub)+"</div>":"")+bodyHtml(e.body)+"</div>").join("");
  }
  if(m.sign)h+='<div class="sig">'+esc((m.sign.place?m.sign.place+", ":"")+m.sign.date)+"<i>"+esc(m.sign.label)+"</i></div>";
  return h;
}

/* ---------- PDF ---------- */
function hexRgb(h){return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16));}
function makePdf(m,tpl){
  const {jsPDF}=window.jspdf;
  const doc=new jsPDF({unit:"pt",format:tpl.page,compress:true});
  const W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight(),M=46,CW=W-2*M,F=tpl.font,AC=hexRgb(tpl.accent);
  let y=M;
  const clean=t=>String(t==null?"":t).replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,"-").replace(/…/g,"...").replace(/€/g,"EUR").replace(/[^\x20-\x7E -ÿ]/g,"?");
  const S=(st,sz,col)=>{doc.setFont(F,st);doc.setFontSize(sz);doc.setTextColor.apply(doc,col||[22,22,22]);};
  const lh=sz=>sz*1.34;
  const need=h=>{if(y+h>H-M){doc.addPage();y=M;}};
  const wrap=(t,w)=>doc.splitTextToSize(clean(t),w);
  function para(t,x,w,st,sz,col){S(st,sz,col);for(const l of wrap(t,w)){need(lh(sz));doc.text(l,x,y+sz*.9);y+=lh(sz);}}
  function bullets(items,x,w,sz){
    for(const it of items){
      if(it.b){S("normal",sz);const ls=wrap(it.t,w-12);need(lh(sz));doc.setFillColor(60,60,60);doc.circle(x+3,y+sz*.55,1.3,"F");
        ls.forEach((l,i)=>{if(i)need(lh(sz));doc.text(l,x+12,y+sz*.9);y+=lh(sz);});}
      else para(it.t,x,w,"normal",sz);
    }
  }
  // header
  const photoW=m.photo?86:0;
  const top=y;
  if(tpl.header==="center"){
    S("bold",22,[16,16,16]);doc.text(clean(m.name),W/2,y+20,{align:"center"});y+=28;
    if(m.title){S("normal",11.5,[60,60,60]);doc.text(clean(m.title),W/2,y+11,{align:"center"});y+=lh(11.5);}
    if(m.contact.length){S("normal",9.5,[70,70,70]);for(const l of wrap(m.contact.join("  |  "),CW)){doc.text(l,W/2,y+9,{align:"center"});y+=lh(9.5);}}
  }else{
    const tw=CW-photoW;
    S("bold",22,[16,16,16]);for(const l of wrap(m.name,tw)){doc.text(l,M,y+20);y+=26;}
    if(m.title)para(m.title,M,tw,"normal",11.5,[60,60,60]);
    if(m.contact.length)para(m.contact.join("  |  "),M,tw,"normal",9.5,[70,70,70]);
    if(m.photo){try{doc.addImage(m.photo,"JPEG",W-M-72,top,72,96);}catch(e){}y=Math.max(y,top+100);}
  }
  y+=6;doc.setDrawColor.apply(doc,AC);doc.setLineWidth(1.4);doc.line(M,y,W-M,y);y+=4;
  // sections
  for(const s of m.sections){
    need(60);y+=10;
    S("bold",10.5,AC);doc.text(clean(s.title).toUpperCase(),M,y+10);y+=lh(10.5);
    doc.setDrawColor(190,190,190);doc.setLineWidth(.5);doc.line(M,y,W-M,y);y+=6;
    if(s.kind==="text")para(s.text,M,CW,"normal",10);
    else if(s.kind==="tags")para(s.tags.join(", "),M,CW,"normal",10);
    else if(s.kind==="lines")bullets(s.lines,M,CW,10);
    else if(s.kind==="pairs"){
      for(const r of s.rows){
        S("bold",10,[70,70,70]);const rl=wrap(r[1],CW-110);need(lh(10)*Math.max(1,rl.length));
        doc.text(clean(r[0]),M,y+9);S("normal",10);rl.forEach((l,i)=>doc.text(l,M+110,y+9+i*lh(10)));y+=lh(10)*Math.max(1,rl.length)+1;
      }
    }else if(s.kind==="entries"){
      for(const e of s.items){
        need(lh(10)*3+8);
        if(tpl.layout==="tabular"){
          S("normal",9.5,[85,85,85]);doc.text(clean(e.dates),M,y+9);
          const x=M+110,w=CW-110;
          para(e.title,x,w,"bold",10.5);if(e.sub)para(e.sub,x,w,"italic",10,[70,70,70]);bullets(e.body,x,w,10);
        }else{
          S("normal",9.5,[85,85,85]);const dw=doc.getTextWidth(clean(e.dates));
          S("bold",10.5);const tl=wrap(e.title,CW-dw-14);
          tl.forEach((l,i)=>{if(i)need(lh(10.5));S("bold",10.5);doc.text(l,M,y+10.5*.9);if(i===0&&e.dates){S("normal",9.5,[85,85,85]);doc.text(clean(e.dates),W-M,y+10.5*.9,{align:"right"});}y+=lh(10.5);});
          if(e.sub)para(e.sub,M,CW,"italic",10,[70,70,70]);bullets(e.body,M,CW,10);
        }
        y+=5;
      }
    }
  }
  if(m.sign){need(80);y+=22;para((m.sign.place?m.sign.place+", ":"")+m.sign.date,M,CW,"normal",10);y+=22;doc.setDrawColor(40,40,40);doc.setLineWidth(.6);doc.line(M,y,M+170,y);y+=2;para(m.sign.label,M,170,"normal",8.5,[90,90,90]);}
  return doc;
}

/* ---------- Editor ---------- */
const PFIELDS=[["fullName","Full name","span2"],["title","Professional title","span2"],["email","Email"],["phone","Phone"],["address","Street address","span2","address"],["city","City"],["country","Country"],["dob","Date of birth","","dob"],["nationality","Nationality","","nationality"],["marital","Marital status","","marital"],["father","Father's name","","parents"],["mother","Mother's name","","parents"],["linkedin","LinkedIn or website","span2"]];
const ARR={
 experience:{title:"Work experience",add:"Add job",f:[["role","Job title","span2"],["org","Company"],["loc","Location"],["start","Start (e.g. Jan 2022)"],["end","End (blank = present)"],["desc","What you did","span2","area"]]},
 education:{title:"Education",add:"Add education",f:[["degree","Degree or course","span2"],["school","School or university"],["loc","Location"],["start","Start"],["end","End"],["desc","Details","span2","area"]]},
 languages:{title:"Languages",add:"Add language",f:[["name","Language"],["level","Level (e.g. Fluent)"]]}
};
const inp=(id,label,val,attrs,opt)=>{opt=opt||{};const area=opt.area;return '<label class="f '+(opt.span||"")+(opt.off?" off":"")+'"><span>'+esc(label)+"<em>not used in this format</em></span>"+(area?'<textarea id="'+id+'" '+attrs+">"+esc(val)+"</textarea>":'<input id="'+id+'" type="text" '+attrs+' value="'+esc(val)+'">')+"</label>";};
function renderEditor(){
  const tpl=byId(cur.country),d=cur.data,U=tpl.use;
  let h='<fieldset><legend>Personal details</legend><div class="grid2">';
  for(const [k,l,span,flag] of PFIELDS){
    const off=flag?!U[flag]:false;
    h+=inp("f-p-"+k,l,d.personal[k],'data-p="'+k+'"',{span,off});
  }
  h+='</div><div class="photo '+(U.photo?"":"off")+'">'+(d.personal.photo?'<img alt="Your photo" src="'+esc(d.personal.photo)+'">':"")+'<div><label class="f"><span>Photo'+(U.photo?"":" (not used in this format)")+'</span><input id="photoFile" type="file" accept="image/*"></label>'+(d.personal.photo?'<button type="button" class="sm" data-act="rmphoto">Remove photo</button>':"")+'</div></div></fieldset>';
  h+='<fieldset><legend>'+esc(tpl.labels.summary)+'</legend>'+inp("f-summary","Short paragraph about you",d.summary,'data-s="summary"',{area:true,span:"span2"})+"</fieldset>";
  for(const key of ["experience","education","languages"]){
    const a=ARR[key];h+='<fieldset><legend>'+a.title+"</legend>";
    d[key].forEach((e,i)=>{
      h+='<div class="entry"><div class="entry-h"><b>'+a.title.replace(/s$/,"")+" "+(i+1)+'</b><div><button type="button" class="sm" data-act="up" data-a="'+key+'" data-i="'+i+'" aria-label="Move up">↑</button><button type="button" class="sm" data-act="down" data-a="'+key+'" data-i="'+i+'" aria-label="Move down">↓</button><button type="button" class="sm danger" data-act="del" data-a="'+key+'" data-i="'+i+'">Remove</button></div></div><div class="grid2">';
      for(const [k,l,span,type] of a.f)h+=inp("f-"+key+"-"+i+"-"+k,l,e[k],'data-a="'+key+'" data-i="'+i+'" data-k="'+k+'"',{span,area:type==="area"});
      h+="</div>"+(key==="experience"?'<p class="hint">One achievement per line. Start a line with - to make it a bullet.</p>':"")+"</div>";
    });
    h+='<div><button type="button" data-act="add" data-a="'+key+'">'+a.add+"</button></div></fieldset>";
  }
  h+='<fieldset><legend>Skills</legend>'+inp("f-skills","Separate with commas",d.skills,'data-s="skills"',{area:true,span:"span2"})+"</fieldset>";
  h+='<fieldset><legend>'+esc(tpl.labels.extras)+'</legend>'+inp("f-extras","Certifications, interests, visa status, notice period… one per line",d.extras,'data-s="extras"',{area:true,span:"span2"})+"</fieldset>";
  $("#editor").innerHTML=h;
}

/* ---------- Rendering ---------- */
let pvTimer=null;
function renderTop(){
  const sel=$("#cvSelect"),list=Object.values(cvs).sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
  sel.innerHTML=list.map(c=>'<option value="'+esc(c.id)+'"'+(c.id===cur.id?" selected":"")+">"+esc(c.name||"Untitled CV")+"</option>").join("");
  $("#cvName").value=cur.name;
  $("#countries").innerHTML=TPL.map(t=>'<button type="button" class="chip" role="radio" data-c="'+t.id+'" aria-checked="'+(t.id===cur.country)+'">'+esc(t.name)+"</button>").join("");
  const t=byId(cur.country);
  $("#tip").innerHTML="<b>"+esc(t.name)+" format</b><p>"+esc(t.tip)+"</p>";
}
function renderPreview(){
  const tpl=byId(cur.country),m=buildModel(cur,tpl);
  $("#paper").style.setProperty("--pa",tpl.accent);
  $("#paper").innerHTML=renderHtml(m,tpl);
  $("#fmtInfo").textContent=(tpl.page==="letter"?"US Letter":"A4")+" · recommended "+tpl.pages+" page"+(tpl.pages>1?"s":"");
  const all=JSON.stringify(cur.data).replace(/"photo":"[^"]*"/,"");
  $("#latinWarn").hidden=!/[^\u0000-ÿ–—‘’“”•…€]/.test(all);
  try{const n=makePdf(m,tpl).getNumberOfPages();
    $("#pageInfo").innerHTML=n>tpl.pages?'<span class="warn">PDF is '+n+" pages, over the recommended "+tpl.pages+"</span>":'<span class="good">PDF is '+n+" page"+(n>1?"s":"")+", within the recommended "+tpl.pages+"</span>";
  }catch(e){$("#pageInfo").textContent="";}
}
const schedulePreview=()=>{clearTimeout(pvTimer);pvTimer=setTimeout(renderPreview,250);};
function renderAll(){renderTop();renderEditor();renderPreview();}

/* ---------- Supabase ---------- */
const CFG=window.APP_CONFIG||{};
const configured=!!(window.supabase&&CFG.SUPABASE_URL&&CFG.SUPABASE_ANON_KEY&&!/YOUR_/.test(CFG.SUPABASE_URL+CFG.SUPABASE_ANON_KEY));
const sb=configured?window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}):null;
let me=null,recovering=/type=recovery/.test(location.hash);
function nice(e){
  const m=(e&&e.message)||"Something went wrong.";
  if(/Invalid login credentials/i.test(m))return "Email or password is incorrect.";
  if(/Email not confirmed/i.test(m))return "Confirm your email first. Open the link we sent you, then log in.";
  if(/already registered|already been registered/i.test(m))return "An account with this email already exists. Log in instead.";
  if(/rate limit|too many|after \d+ seconds/i.test(m))return "Too many attempts. Wait a few minutes and try again.";
  if(/at least \d+ characters/i.test(m))return "Password must be at least 8 characters.";
  if(/same as the old|different from the old/i.test(m))return "Choose a password you have not used on this account before.";
  if(/failed to fetch|networkerror|load failed/i.test(m))return "Cannot reach the server. Check your internet connection.";
  return m;
}
const must=r=>{if(r&&r.error)throw r.error;return r;};
const isAuthErr=e=>e&&(e.status===401||/JWT|not logged in/i.test(e.message||""));
function setStatus(t){$("#saveStatus").textContent=t;}
const payload=c=>({id:c.id,name:c.name,country:c.country,data:c.data,updatedAt:c.updatedAt});
function touch(){
  cur.updatedAt=Date.now();cur.fresh=false;dirty=true;setStatus("Saving…");
  clearTimeout(saveTimer);saveTimer=setTimeout(flush,800);
}
function flush(){
  saveTimer=null;const c=cur,b=payload(c);
  chain=chain.then(async()=>{
    try{
      must(await sb.from("cvs").upsert({user_id:me.id,id:b.id,name:b.name,country:b.country,data:b.data,updated_at:b.updatedAt},{onConflict:"user_id,id"}));
      setStatus("Saved to your account");
    }catch(e){if(isAuthErr(e)){showAuth("login","Your session ended. Log in again.");return;}setStatus("Not saved: "+nice(e));}
    if(!saveTimer)dirty=false;
  });
}
function openCv(c){cur=c;renderAll();}
async function loadCvs(){
  const r=must(await sb.from("cvs").select("id,name,country,data,updated_at")),remote={};
  for(const c of r.data)remote[c.id]={id:c.id,name:c.name,country:c.country,data:c.data,updatedAt:Number(c.updated_at)};
  applyRemote(remote);
  if(!dirty)setStatus(r.data.length?"Saved to your account":"Edits save to your account");
}
function applyRemote(remote){
  const ids=Object.keys(remote);let changed=false;
  if(cur&&cur.fresh&&ids.length&&!dirty){delete cvs[cur.id];cur=null;}
  for(const id of ids){
    const r=remote[id],l=cvs[id];
    if(!l){cvs[id]=r;r.synced=true;changed=true;}
    else if((r.updatedAt||0)>(l.updatedAt||0)&&!(cur&&id===cur.id&&dirty)){cvs[id]=r;r.synced=true;changed=true;if(cur&&id===cur.id)cur=r;}
    else l.synced=true;
  }
  for(const id of Object.keys(cvs))if(cvs[id].synced&&!remote[id]&&!(cur&&id===cur.id&&dirty)){delete cvs[id];changed=true;if(cur&&cur.id===id)cur=null;}
  if(!cur){const list=Object.values(cvs).sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));cur=list[0]||newCv("us",true);cvs[cur.id]=cur;changed=true;}
  if(changed)renderAll();else renderTop();
}
const toMe=u=>({id:u.id,email:u.email,name:(u.user_metadata&&u.user_metadata.full_name)||String(u.email||"").split("@")[0]});
async function verifyPassword(pw){
  const r=await sb.auth.signInWithPassword({email:me.email,password:String(pw||"")});
  if(r.error)throw new Error(/Invalid login/i.test(r.error.message)?"Current password is incorrect.":nice(r.error));
}

/* ---------- Sign in, sign up, reset, profile ---------- */
let authMode="login";
function page(p){document.body.dataset.page=p;$("#auth").hidden=p!=="auth";$("#app").hidden=p==="auth";$("#profileView").hidden=p!=="profile";$("#mainView").hidden=p==="profile"||p==="auth";}
function showAuth(m,msg,info){
  authMode=m;page("auth");
  const T={login:"Log in",register:"Create your account",forgot:"Reset your password",reset:"Choose a new password"};
  const B={login:"Log in",register:"Create account",forgot:"Send reset link",reset:"Save new password"};
  const S={login:["New here?","Create an account","register"],register:["Already have an account?","Log in","login"],forgot:["Remembered it?","Log in","login"],reset:null};
  $("#authTitle").textContent=T[m];$("#authSubmit").textContent=B[m];
  $("#nameRow").hidden=m!=="register";$("#emailRow").hidden=m==="reset";$("#passRow").hidden=m==="forgot";
  $("#passHint").hidden=!(m==="register"||m==="reset");$("#authForgot").hidden=m!=="login";
  $("#authPass").autocomplete=(m==="register"||m==="reset")?"new-password":"current-password";
  $("#authSwitchRow").hidden=!S[m];
  if(S[m]){$("#authSwitchText").textContent=S[m][0];$("#authSwitch").textContent=S[m][1];$("#authSwitch").dataset.to=S[m][2];}
  const e=$("#authErr"),i=$("#authInfo");e.hidden=!(msg&&!info);i.hidden=!(msg&&info);e.textContent=info?"":(msg||"");i.textContent=info?msg:"";
  cvs={};cur=null;me=null;dirty=false;clearTimeout(saveTimer);saveTimer=null;
  $("#authPass").value="";
}
function showSetup(){
  page("auth");$("#authTitle").textContent="Setup needed";
  for(const id of ["#authForm","#authSwitchRow"])$(id).hidden=true;
  $("#setupNote").hidden=false;
}
function enter(user){
  me=toMe(user);cvs={};cur=newCv("us",true);cvs[cur.id]=cur;
  page("main");$("#whoName").textContent=me.name;
  renderAll();setStatus("Loading your CVs…");
  loadCvs().catch(e=>{if(isAuthErr(e))showAuth("login","Your session ended. Log in again.");else setStatus("Could not load your CVs: "+nice(e));});
}
$("#authSwitch").addEventListener("click",()=>showAuth($("#authSwitch").dataset.to||"login"));
$("#authForgot").addEventListener("click",()=>showAuth("forgot"));
$("#showPw").addEventListener("change",e=>{$("#authPass").type=e.target.checked?"text":"password";});
$("#authForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const err=$("#authErr"),inf=$("#authInfo"),btn=$("#authSubmit");err.hidden=true;inf.hidden=true;
  const em=$("#authEmail").value.trim(),pw=$("#authPass").value;
  btn.disabled=true;
  try{
    if(authMode==="login"){
      const r=must(await sb.auth.signInWithPassword({email:em,password:pw}));enter(r.data.user);
    }else if(authMode==="register"){
      const name=$("#authName").value.trim();
      if(!name)throw new Error("Enter your full name.");
      if(pw.length<8)throw new Error("Password must be at least 8 characters.");
      const r=must(await sb.auth.signUp({email:em,password:pw,options:{data:{full_name:name},emailRedirectTo:location.origin}}));
      if(r.data.user&&r.data.user.identities&&r.data.user.identities.length===0)throw new Error("An account with this email already exists. Log in instead.");
      if(r.data.session)enter(r.data.user);
      else showAuth("login","Account created. We sent a confirmation link to "+em+". Open it, then log in.",true);
    }else if(authMode==="forgot"){
      must(await sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin}));
      showAuth("login","If an account exists for "+em+", a reset link is on its way.",true);
    }else if(authMode==="reset"){
      if(pw.length<8)throw new Error("Password must be at least 8 characters.");
      must(await sb.auth.updateUser({password:pw}));
      recovering=false;history.replaceState(null,"",location.pathname);
      const s=must(await sb.auth.getSession());enter(s.data.session.user);
    }
  }catch(x){err.textContent=nice(x);err.hidden=false;}
  finally{btn.disabled=false;}
});
async function logout(){try{await sb.auth.signOut();}catch(e){}showAuth("login","You are logged out.",true);}
$("#btnLogout").addEventListener("click",logout);
$("#btnProfile").addEventListener("click",()=>{
  $("#profEmailNow").textContent=me.email;$("#fName").value=me.name;
  for(const el of document.querySelectorAll("#profileView .msg"))el.textContent="";
  for(const el of document.querySelectorAll("#profileView input[type=password],#fEmail"))el.value="";
  page("profile");
});
$("#profBack").addEventListener("click",()=>page("main"));
function msg(id,text,ok){const el=$(id);el.textContent=text;el.className="msg "+(ok?"ok":"bad");}
async function guard(fn,id){try{await fn();}catch(e){if(isAuthErr(e))return showAuth("login","Your session ended. Log in again.");msg(id,nice(e),false);}}
$("#nameForm").addEventListener("submit",e=>{e.preventDefault();guard(async()=>{
  const name=$("#fName").value.trim();if(!name)throw new Error("Enter your name.");
  must(await sb.auth.updateUser({data:{full_name:name}}));
  must(await sb.from("profiles").update({full_name:name,updated_at:new Date().toISOString()}).eq("id",me.id));
  me.name=name;$("#whoName").textContent=name;msg("#nameMsg","Name updated.",true);},"#nameMsg");});
$("#emailForm").addEventListener("submit",e=>{e.preventDefault();guard(async()=>{
  const em=$("#fEmail").value.trim();if(!em)throw new Error("Enter the new email address.");
  await verifyPassword($("#fEmailPw").value);
  must(await sb.auth.updateUser({email:em},{emailRedirectTo:location.origin}));
  $("#fEmail").value="";$("#fEmailPw").value="";
  msg("#emailMsg","Check your inbox. Open the confirmation link we sent (you may need to confirm on both the old and new address). Your email changes after that.",true);},"#emailMsg");});
$("#passForm").addEventListener("submit",e=>{e.preventDefault();guard(async()=>{
  if($("#fNew").value!==$("#fNew2").value)throw new Error("The new passwords do not match.");
  if($("#fNew").value.length<8)throw new Error("Password must be at least 8 characters.");
  await verifyPassword($("#fOld").value);
  must(await sb.auth.updateUser({password:$("#fNew").value}));
  try{await sb.auth.signOut({scope:"others"});}catch(x){}
  for(const id of ["#fOld","#fNew","#fNew2"])$(id).value="";msg("#passMsg","Password updated. Other devices were logged out.",true);},"#passMsg");});
$("#btnLogoutAll").addEventListener("click",()=>guard(async()=>{await sb.auth.signOut({scope:"global"});showAuth("login","Logged out on all devices.",true);},"#sessMsg"));
let delArm2=null;
$("#delForm").addEventListener("submit",e=>{e.preventDefault();
  const b=$("#delGo");
  if(!delArm2){b.textContent="Tap again to delete everything";delArm2=setTimeout(()=>{delArm2=null;b.textContent="Delete my account";},4000);return;}
  clearTimeout(delArm2);delArm2=null;b.textContent="Delete my account";
  guard(async()=>{
    await verifyPassword($("#fDelPw").value);
    must(await sb.rpc("delete_my_account"));
    try{await sb.auth.signOut();}catch(x){}
    showAuth("login","Your account and all CVs were deleted.",true);},"#delMsg");});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&me&&!dirty&&document.body.dataset.page==="main")loadCvs().catch(()=>{});});
if(sb)sb.auth.onAuthStateChange((evt,session)=>{setTimeout(()=>{
  if(evt==="PASSWORD_RECOVERY"){recovering=true;showAuth("reset");}
  else if(evt==="SIGNED_OUT"&&me){showAuth("login","You are logged out.",true);}
  else if(evt==="USER_UPDATED"&&session&&me){me=toMe(session.user);$("#whoName").textContent=me.name;}
},0);});

/* ---------- Install on phone ---------- */
let installEvt=null;
const isIos=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const standalone=window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
function showInstall(){document.querySelectorAll(".installBtn").forEach(b=>b.hidden=!installEvt);document.querySelectorAll(".iosHint").forEach(h=>h.hidden=!(isIos&&!standalone));}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvt=e;showInstall();});
window.addEventListener("appinstalled",()=>{installEvt=null;showInstall();});
document.querySelectorAll(".installBtn").forEach(b=>b.addEventListener("click",async()=>{if(!installEvt)return;installEvt.prompt();try{await installEvt.userChoice;}catch(e){}installEvt=null;showInstall();}));
showInstall();
if("serviceWorker" in navigator&&location.protocol!=="file:")window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));

/* ---------- Events ---------- */
const edit=$("#editor");
edit.addEventListener("input",e=>{
  const t=e.target,d=cur.data;
  if(t.dataset.p!==undefined)d.personal[t.dataset.p]=t.value;
  else if(t.dataset.s!==undefined)d[t.dataset.s]=t.value;
  else if(t.dataset.a){d[t.dataset.a][+t.dataset.i][t.dataset.k]=t.value;}
  else return;
  touch();schedulePreview();
});
edit.addEventListener("change",e=>{
  if(e.target.id!=="photoFile"||!e.target.files[0])return;
  const f=e.target.files[0],img=new Image(),url=URL.createObjectURL(f);
  img.onload=()=>{
    const cv=document.createElement("canvas"),W=300,H=400;cv.width=W;cv.height=H;const g=cv.getContext("2d");
    const r=Math.max(W/img.width,H/img.height),w=img.width*r,h=img.height*r;g.fillStyle="#fff";g.fillRect(0,0,W,H);g.drawImage(img,(W-w)/2,(H-h)/2,w,h);
    cur.data.personal.photo=cv.toDataURL("image/jpeg",.82);URL.revokeObjectURL(url);touch();renderEditor();renderPreview();
  };
  img.onerror=()=>URL.revokeObjectURL(url);img.src=url;
});
edit.addEventListener("click",e=>{
  const b=e.target.closest("button[data-act]");if(!b)return;
  const a=b.dataset.a,i=+b.dataset.i,act=b.dataset.act,d=cur.data;
  if(act==="rmphoto"){d.personal.photo="";}
  else if(act==="add"){d[a].push(Object.fromEntries(ARR[a].f.map(f=>[f[0],""])));}
  else if(act==="del"){d[a].splice(i,1);if(!d[a].length)d[a].push(Object.fromEntries(ARR[a].f.map(f=>[f[0],""])));}
  else if(act==="up"&&i>0){[d[a][i-1],d[a][i]]=[d[a][i],d[a][i-1]];}
  else if(act==="down"&&i<d[a].length-1){[d[a][i+1],d[a][i]]=[d[a][i],d[a][i+1]];}
  else return;
  touch();renderEditor();renderPreview();
});
$("#countries").addEventListener("click",e=>{const b=e.target.closest("button[data-c]");if(!b)return;cur.country=b.dataset.c;touch();renderAll();});
$("#cvSelect").addEventListener("change",e=>{const c=cvs[e.target.value];if(c)openCv(c);});
$("#cvName").addEventListener("input",e=>{cur.name=e.target.value;touch();const o=$("#cvSelect").selectedOptions[0];if(o)o.textContent=cur.name||"Untitled CV";});
$("#btnNew").addEventListener("click",()=>{const c=newCv(cur.country,false);c.fresh=false;cvs[c.id]=c;cur=c;touch();renderAll();});
$("#btnDup").addEventListener("click",()=>{const c=clone(payload(cur));c.id=uid();c.name=(cur.name||"CV")+" (copy)";c.updatedAt=Date.now();cvs[c.id]=c;cur=c;touch();renderAll();});
let delArm=null;
$("#btnDel").addEventListener("click",()=>{
  const b=$("#btnDel");
  if(!delArm){b.textContent="Confirm delete";delArm=setTimeout(()=>{delArm=null;b.textContent="Delete";},3000);return;}
  clearTimeout(delArm);delArm=null;b.textContent="Delete";
  const id=cur.id;delete cvs[id];
  chain=chain.then(async()=>{try{must(await sb.from("cvs").delete().eq("id",id));}catch(e){}});
  const list=Object.values(cvs).sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
  cur=list[0]||newCv("us",false);cvs[cur.id]=cur;if(!list.length)touch();renderAll();setStatus("CV deleted");
});
$("#btnDownload").addEventListener("click",async()=>{
  try{
    const tpl=byId(cur.country),doc=makePdf(buildModel(cur,tpl),tpl);
    const name=((cur.data.personal.fullName||cur.name||"CV")+"-"+tpl.id).replace(/[^\w\-]+/g,"_")+".pdf";
    const file=new File([doc.output("blob")],name,{type:"application/pdf"});
    const phone=/android|iphone|ipad|ipod/i.test(navigator.userAgent)||isIos;
    if(phone&&navigator.canShare&&navigator.canShare({files:[file]})){
      try{await navigator.share({files:[file],title:name});setStatus("PDF ready");return;}
      catch(e){if(e&&e.name==="AbortError")return;}
    }
    doc.save(name);setStatus("PDF downloaded");
  }catch(e){setStatus("Could not create the PDF: "+(e&&e.message?e.message:"unknown error"));}
});
function view(v){document.body.dataset.view=v;$("#tabEdit").setAttribute("aria-pressed",v==="edit");$("#tabPrev").setAttribute("aria-pressed",v==="preview");}
$("#tabEdit").addEventListener("click",()=>view("edit"));$("#tabPrev").addEventListener("click",()=>{view("preview");renderPreview();});
view("edit");

renderAll();
(async()=>{
  if(!sb){showSetup();return;}
  if(recovering){showAuth("reset");return;}
  try{
    const r=must(await sb.auth.getSession());
    if(recovering)return;
    if(r.data.session)enter(r.data.session.user);else showAuth("login");
  }catch(e){showAuth("login",nice(e));}
})();
})();
