/* VivahaAR: evidence-based invitation mapping; no guesses for missing values. */
(function(root,factory){ const api=factory(); if(typeof module==='object'&&module.exports)module.exports=api; else root.InviteOCR=api; })(typeof globalThis!=='undefined'?globalThis:this,()=>{
  const schema={occasion:'Event / Occasion',language:'Language',headline:'Couple / Event title',bride:'Bride',groom:'Groom',hosts:'Hosts / families',subtitle:'Invitation line',date:'Main event date',time:'Main event time',venue:'Venue & city',rsvp:'RSVP phone',note:'Dress code / notes',community:'Community / tradition'};
  const scripts={Marathi:/[\u0900-\u097f]/,Gujarati:/[\u0a80-\u0aff]/,Punjabi:/[\u0a00-\u0a7f]/,Tamil:/[\u0b80-\u0bff]/,Telugu:/[\u0c00-\u0c7f]/,Urdu:/[\u0600-\u06ff]/,Bengali:/[\u0980-\u09ff]/,Kannada:/[\u0c80-\u0cff]/,Malayalam:/[\u0d00-\u0d7f]/};
  const labels={
    headline:/^(?:headline|couple(?: names?)?|title|event title|name|वधू वर|वधूवर|नाव|वर वधू|दूल्हा दुल्हन|વર વધૂ)\s*[:：;；\-–]\s*(.*)$/iu,
    bride:/^(?:bride|bride's name|वधू|वधु|दुल्हन|कन्या|वधूचे नाव|વધૂ|કન્યા)\s*[:：;；\-–]\s*(.*)$/iu,
    groom:/^(?:groom|groom's name|वर|दूल्हा|वराचे नाव|વર)\s*[:：;；\-–]\s*(.*)$/iu,
    hosts:/^(?:hosts?|parents|families|निमंत्रक|निमंत्रण देणारे|आमंत्रक|आमंत्रणकर्ता|મંગલ આમંત્રણ|નિમંત્રક)\s*[:：;；\-–]\s*(.*)$/iu,
    subtitle:/^(?:subtitle|invitation line|message|invited by|सस्नेह निमंत्रण|विनंती|स्नेह निमंत्रण)\s*[:：;；\-–]\s*(.*)$/iu,
    date:/^(?:date|event date|wedding date|दिनांक|तारीख|दि\.?|તારીખ|दिन)\s*[:：;；\-–]?\s*(.*)$/iu,
    time:/^(?:time|start time|muhurta|मुहूर्त|वेळ|समय|સમય)\s*[:：;；\-–]?\s*(.*)$/iu,
    venue:/^(?:venue|address|location|at|स्थळ|विवाह स्थळ|ठिकाण|स्थान|पता|સ્થળ|સરનામું)\s*[:：;；\-–]\s*(.*)$/iu,
    occasion:/^(?:occasion|event|ceremony|कार्यक्रम|समारंभ|प्रसंग|પ્રસંગ)\s*[:：;；\-–]\s*(.*)$/iu,
    rsvp:/^(?:phone|rsvp|contact|mobile|संपर्क|मोबाईल|फोन|संपर्क क्रमांक|સંપર્ક)\s*[:：;；\-–]?\s*(.*)$/iu,
    note:/^(?:note|dress code|attire|arrival|instructions|सूचना|विनंती|નોંધ)\s*[:：;；\-–]\s*(.*)$/iu,
    language:/^(?:language|भाषा)\s*[:：;；\-–]\s*(.*)$/iu,
    community:/^(?:community|tradition|समाज|परंपरा|રીતરિવાજ)\s*[:：;；\-–]\s*(.*)$/iu
  };
  const kinds=[
    ['Engagement',/\b(?:engagement|ring ceremony|sakharp[uou]da|sagai|roka)\b|साखरपुडा|साखरपुडे|सगाई|સગાઈ/iu],
    ['Haldi',/\b(?:hal[ad]i|hald[iy]|halad|pithi|turmeric ceremony)\b|हळद|हल्दी|हलद|પીઠી|હલ્દી/iu],
    ['Mehendi',/\b(?:meh[eai]n?di|mehandi|henna)\b|मेहंदी|मेंहदी|मेहेंदी|મહેંદી/iu],
    ['Sangeet',/\b(?:sangeet|musical night|garba)\b|संगीत|संगीत संध्या|સંગીત|ગરબા/iu],
    ['Wedding',/\b(?:wedding(?: ceremony)?|marriage(?: ceremony)?|muhurta|mangalashtak|pheras|vivah|shaadi|baraat)\b|विवाह|लग्न|मंगलाष्टक|मुहूर्त|शादी|લગ્ન|વિવાહ|ફેરા/iu],
    ['Nikah',/\b(?:nikah|nikaah|nikkah)\b|निकाह|نکاح/iu],
    ['Reception',/\b(?:reception|walima|wedding reception)\b|स्वागत समारंभ|स्वागत समारोह|रिसेप्शन|સ્વાગત/iu],
    ['Puja',/\b(?:puja|pooja|ganesh pujan|satyanarayan)\b|पूजा|गणेश पूजन|ગણેશ પૂજન/iu],
    ['Birthday',/\bbirthday\b|वाढदिवस|जन्मदिन|જન્મદિવસ/iu],
    ['Corporate event',/\b(?:conference|corporate|summit|conclave)\b/iu],
  ];
  // Prioritize reception over wedding when a line names both.
  function kind(s){return kinds.filter(([_,r])=>r.test(s)).sort((a,b)=>(a[0]==='Wedding'?1:0)-(b[0]==='Wedding'?1:0))[0]?.[0]||''}
  const ord=(n)=>String(n).padStart(2,'0');
  function norm(s){return String(s??'').normalize('NFKC').replace(/[०-९૦-૯٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-([0x966,0xae6,0x660,0x6f0].find(base=>c.charCodeAt(0)>=base&&c.charCodeAt(0)<base+10)))).replace(/\u00a0/g,' ').replace(/[ \t]+/g,' ').trim()}
  const months=[['january','jan','जानेवारी','जनवरी','જાન્યુઆરી'],['february','feb','फेब्रुवारी','फरवरी','ફેબ્રુઆરી'],['march','mar','मार्च','માર્ચ'],['april','apr','एप्रिल','अप्रैल','એપ્રિલ'],['may','मे','મે','મેઈ'],['june','jun','जून','જૂન'],['july','jul','जुलै','जुलाई','જુલાઈ'],['august','aug','ऑगस्ट','अगस्त','ઓગસ્ટ'],['september','sep','sept','सप्टेंबर','सितंबर','સપ્ટેમ્બર'],['october','oct','ऑक्टोबर','अक्टूबर','ઓક્ટોબર'],['november','nov','नोव्हेंबर','नवंबर','નવેમ્બર'],['december','dec','डिसेंबर','दिसंबर','ડિસેમ્બર']];
  const monthPattern=months.flat().sort((a,b)=>b.length-a.length).join('|'); const month=s=>months.findIndex(a=>a.includes(s.toLowerCase()))+1;
  function validDate(y,m,d){y=+y;m=+m;d=+d;if(y<1900||y>2100||m<1||m>12||d<1||d>31)return '';const a=new Date(Date.UTC(y,m-1,d));return a.getUTCMonth()===m-1&&a.getUTCDate()===d?y+'-'+ord(m)+'-'+ord(d):''}
  function getDate(input){const s=norm(input);let m=s.match(/\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/);if(m)return validDate(m[1],m[2],m[3]);m=s.match(/\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})\b/);if(m)return validDate(m[3],m[2],m[1]);m=s.match(new RegExp('(\\d{1,2})(?:st|nd|rd|th)?\\s*(?:of\\s+)?('+monthPattern+')\\.?\\s*[,\\-]?\\s*(\\d{4})','iu'));if(m)return validDate(m[3],month(m[2]),m[1]);m=s.match(new RegExp('('+monthPattern+')\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\s*[,]?\\s*(\\d{4})','iu'));if(m)return validDate(m[3],month(m[1]),m[2]);return ''}
  function getTime(input){let s=norm(input);let m=s.match(/(?:^|[^\d])(\d{1,2})[:.](\d{2})(?:\s*(a\.?m\.?|p\.?m\.?))?(?![\d/.-])/iu);if(!m){const x=s.match(/(?:^|[^\d])(\d{1,2})\s*(a\.?m\.?|p\.?m\.?)(?!\p{L})/iu);if(x)m=[x[0],x[1],'00',x[2]];}if(!m){let x=s.match(/(\d{1,2})(?:[:.](\d{2}))?\s*(?:वाजता|वा\.?|बजे|વાગ્યે)/u);if(x){let h=+x[1],mi=+(x[2]||0);if(/संध्याकाळ|सायं|शाम|रात्र|रात|સાંજે/.test(s)&&h<12)h+=12;if(/सकाळ|सुबह|સવારે/.test(s)&&h===12)h=0;return h<24&&mi<60?ord(h)+':'+ord(mi):''}return ''}
    let h=+m[1],mi=+m[2],ap=m[3]||'';if(ap){if(h<1||h>12)return '';if(/^p/i.test(ap)&&h<12)h+=12;if(/^a/i.test(ap)&&h===12)h=0}else{if(/संध्याकाळ|सायं|शाम|रात्र|रात|સાંજે/.test(s)&&h<12)h+=12;if(/सकाळ|सुबह|સવારે/.test(s)&&h===12)h=0}return h<24&&mi<60?ord(h)+':'+ord(mi):''}
  function phone(s){const t=norm(s);const found=t.match(/(?:\+?91[\s.-]?)?[6-9]\d{4}[\s.-]?\d{5}\b/g)||[];return [...new Set(found.map(x=>{const d=x.replace(/\D/g,'');return '+91 '+d.slice(-10,-5)+' '+d.slice(-5)}))].join(', ')}
  function plausibleName(s){return s.length>=2&&s.length<=85&&!/\d|https?:|@|invite|invitation|ceremony|wedding|venue|family|families|blessings|rsvp|together|welcome|save the date|celebrate|join us|honour|presence|with love|request the/i.test(s)&&!kind(s)&&/\p{L}/u.test(s)}
  const clean=s=>norm(s).replace(/^[•·|:;–—,.\s]+|[•·|:;–—,.\s]+$/g,'');
  function map(raw,options={}){
    const lines=String(raw??'').split(/\r?\n/).map(norm).filter(Boolean); const fields={}, rows=[], events=[];const evidence={};
    function put(key,val,line,strength='Review'){val=clean(val);if(!val||fields[key])return;fields[key]=val;evidence[key]=line||val;rows.push({key,field:schema[key]||key,value:val,confidence:strength,evidence:line||val})}
    function replace(key,val,line,strength='Review'){if(!val)return;delete fields[key];const i=rows.findIndex(x=>x.key===key);if(i>=0)rows.splice(i,1);put(key,val,line,strength)}
    const lineLabel=(s)=>Object.entries(labels).find(([,r])=>r.test(s));
    const globalVenue=lines.findIndex(s=>labels.venue.test(s));
    let current=null; const eventLine=s=>{const k=kind(s);return k&&!(/invitation|invite|you're invited|we invite|celebrate|join us|together|request|blessing|grand wedding/i.test(s)&&!getDate(s)&&!getTime(s))&&s.length<100};
    for(let i=0;i<lines.length;i++){
      const line=lines[i], labeled=lineLabel(line);
      if(labeled){
        const [key,re]=labeled, match=line.match(re);let value=clean(match[1]);
        if(!value&&lines[i+1]&&!lineLabel(lines[i+1])&&!eventLine(lines[i+1]))value=lines[++i];
        if(key==='date')value=getDate(value);
        if(key==='time')value=getTime(value);
        if(key==='rsvp')value=phone(value)||phone(lines[i+1]||'');
        if(key==='venue'&&value&&lines[i+1]&&!lineLabel(lines[i+1])&&!eventLine(lines[i+1])&&!getDate(lines[i+1])&&!getTime(lines[i+1])&&!phone(lines[i+1])&&/road|street|city|mumbai|thane|pune|nagar|district|pin|near|india|hall|resort|hotel|lane|तालुका|जि\.|रोड|नगर/i.test(lines[i+1]))value+=', '+lines[++i];
        if(current&&['date','time','venue'].includes(key)&&value){current[key] ||= value;current.evidence+=' | '+line}
        else put(key,value,line,'Labeled');
        continue;
      }
      if(eventLine(line)){
        const k=kind(line), d=getDate(line),t=getTime(line);
        if(!current||current.name!==k||(d&&current.date&&d!==current.date)){current={name:k,date:d,time:t,venue:'',note:'',evidence:line};events.push(current)}
        else {current.date||=d;current.time||=t}
        const loc=line.match(/(?:\bat\b|\bvenue\s*:|स्थळ\s*:|સ્થળ\s*:)\s*([^0-9].*)$/iu);if(loc&&!getTime(loc[1])&&!getDate(loc[1]))current.venue ||= clean(loc[1]);
        continue;
      }
      let date=getDate(line),time=getTime(line);
      if(current){if(date&&!current.date){current.date=date;current.evidence+=' | '+line}if(time&&!current.time){current.time=time;current.evidence+=' | '+line}
        if(!date&&!time&&!current.venue&&/hall|resort|hotel|garden|palace|lawn|banquet|mandap|club|auditorium|मंगल कार्यालय|मंडप|हॉल|હોલ/i.test(line)&&line.length<120){current.venue=line;current.evidence+=' | '+line}
      } else {if(date)put('date',date,line);if(time)put('time',time,line)}
      if(!fields.rsvp&&phone(line))put('rsvp',phone(line),line);
      if(!fields.headline){let x=line.match(/^(.{2,50}?)\s+(?:&|and|weds|with|व\s|आणि|संग|साथे|અને|અને)\s+(.{2,50})$/iu);if(x&&plausibleName(x[1])&&plausibleName(x[2]))put('headline',clean(x[1])+' & '+clean(x[2]),line)}
      if(!fields.headline&&/^(?:&|and|weds|आणि|संग|અને)$/iu.test(line)&&plausibleName(lines[i-1]||'')&&plausibleName(lines[i+1]||''))put('headline',lines[i-1]+' & '+lines[i+1],lines.slice(i-1,i+2).join(' | '));
      if(!fields.bride){let x=line.match(/^(?:चि\.?\s*सौ\.?\s*कां\.?|कु\.?|कुमारी|ચિ\.?\s*સૌ\.?\s*કાં\.?)\s+(.+)$/u);if(x&&plausibleName(x[1]))put('bride',x[1],line)}
      if(!fields.groom){let x=line.match(/^(?:चि\.?|ચિ\.?)\s+(.+)$/u);if(x&&!/सौ|કાં/.test(x[1])&&plausibleName(x[1]))put('groom',x[1],line)}
      if(!fields.subtitle&&/request (?:the honour|your presence)|cordially invite|together with their families|join us for|सस्नेह निमंत्रण|सप्रेम निमंत्रण/i.test(line))put('subtitle',line,line);
    }
    if(!fields.headline&&fields.bride&&fields.groom)put('headline',fields.groom+' & '+fields.bride,[evidence.groom,evidence.bride].join(' | '));
    const main=events.find(e=>['Wedding','Nikah'].includes(e.name)&&(e.date||e.time||e.venue))||events.find(e=>e.date||e.time||e.venue);
    if(main){for(const key of ['date','time','venue'])if(main[key]&&!fields[key])put(key,main[key],main.evidence);if(!fields.occasion)put('occasion',main.name+' invitation',main.evidence)}
    if(!fields.occasion){const k=kind(lines.join(' '));if(k)put('occasion',k+' invitation',lines.find(l=>kind(l)===k))}
    if(!fields.venue&&globalVenue<0){const line=lines.find(l=>/hall|resort|hotel|garden|palace|lawn|banquet|मंगल कार्यालय|હોલ/i.test(l)&&!kind(l)&&l.length<130);if(line)put('venue',line,line)}
    if(!fields.language){const all=lines.join(' '); const matches=Object.entries(scripts).filter(([,r])=>r.test(all)); if(matches.length){const script=matches[0][0];const language=script==='Marathi'?(options.language==='Hindi'?'Hindi':options.language==='Marathi'?'Marathi':'Marathi / Hindi'):script; if(language!=='Marathi / Hindi')put('language',language,lines.find(l=>scripts[script].test(l)),'Script');}else if(/[A-Za-z]/.test(all))put('language','English',lines[0],'Script')}
    // Do not turn a cover heading with no detail into an empty ceremony.
    const schedule=events.filter(e=>e.date||e.time||e.venue).map(({evidence,...rest})=>rest);
    let count=0; return {fields,rows,schedule,evidence,unmapped:Object.keys(schema).filter(k=>!fields[k]),text:lines.join('\n')};
  }
  function parseSchedule(s){try{let a=typeof s==='string'?JSON.parse(s||'[]'):s;return Array.isArray(a)?a.filter(x=>x&&typeof x==='object').slice(0,20).map(x=>Object.fromEntries(['name','date','time','venue','note'].map(k=>[k,String(x[k]??'').slice(0,250)]))):[]}catch{return []}}
  return {map,getDate,getTime,phone,parseSchedule,schema};
});