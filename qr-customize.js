import qr from 'qrcode-generator';
import jsQR from 'jsqr';

const PALETTES=[['#BF827D','#E5B6B5','#91AF91','#203A61','#C6A04C','#2B3036','#327779','#F17F6E'],['#CBB082','#D8B082','#C5798C','#77885F','#727D89','#89445D','#B66A51','#181512']];
const FRAMES=[['blossom','Blossom Corner'],['leafy','Leafy Garland'],['ornate','Ornate Border'],['arch','Golden Mandap / Arch'],['minimal','Minimal Frame'],['none','No Border']];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hex=(s,f='#181512')=>/^#[0-9a-f]{6}$/i.test(String(s))?String(s).toUpperCase():f;
const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
const luminance=s=>rgb(s).map(c=>{let x=c/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((v,c,i)=>v+c*[.2126,.7152,.0722][i],0);
function safeInk(s){let a=rgb(hex(s));let color=()=> '#'+a.map(c=>Math.round(c).toString(16).padStart(2,'0')).join('').toUpperCase();while((1.05)/(luminance(color())+.05)<5.5)a=a.map(c=>c*.94);return color();}
function logoValid(s){return typeof s==='string'&&s.length<=125000&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(s);}
function plain(color='#181512'){return {primary:hex(color),secondary:hex(color),monogram:'none',initials:'',logo:'',frame:'none'};}
function cleanStyle(v){
 const p=typeof v==='string'?plain(v):v||plain();
 return {primary:hex(p.primary),secondary:hex(p.secondary,hex(p.primary)),monogram:['none','initials','logo'].includes(p.monogram)?p.monogram:'none',initials:String(p.initials||'').trim().slice(0,6),logo:logoValid(p.logo)?p.logo:'',frame:FRAMES.some(([id])=>id===p.frame)?p.frame:'none'};
}
export function qrStyleFor(inv,ar=false){return cleanStyle(inv?.[ar?'arQrStyle':'qrStyle']||plain(inv?.[ar?'arTone':'tone']||(ar?'#8E2942':'#181512')));}
function initialsFor(title){const parts=String(title||'').split(/\s*(?:&|\band\b|\bweds\b|\+)\s*/i).filter(Boolean);const get=s=>Array.from(s.trim())[0]?.toUpperCase()||'';return parts.length>1?get(parts[0])+'&'+get(parts[1]):String(title||'').trim().split(/\s+/).slice(0,2).map(get).join('')||'V';}
let uid=0;
const f=n=>Number(n.toFixed(3));
function bloom(x,y,r,petal,leaf){
 const petals=Array.from({length:7},(_,i)=>' <ellipse cx="'+f(x)+'" cy="'+f(y-r*.54)+'" rx="'+f(r*.34)+'" ry="'+f(r*.64)+'" fill="'+petal+'" opacity=".9" transform="rotate('+(i*360/7)+' '+x+' '+y+')"/>').join('');
 return '<g>'+petals+'<circle cx="'+x+'" cy="'+y+'" r="'+f(r*.21)+'" fill="#C3A274"/><ellipse cx="'+f(x+r*.87)+'" cy="'+f(y+r*.68)+'" rx="'+f(r*.34)+'" ry="'+f(r*.75)+'" fill="'+leaf+'" transform="rotate(-55 '+f(x+r*.87)+' '+f(y+r*.68)+')"/><ellipse cx="'+f(x-r*.8)+'" cy="'+f(y+r*.65)+'" rx="'+f(r*.32)+'" ry="'+f(r*.70)+'" fill="'+leaf+'" transform="rotate(50 '+f(x-r*.8)+' '+f(y+r*.65)+')"/></g>';
}
function frameArt(type,size,color1,color2){if(type==='none')return '';const m=4.8,p=2.5,outer=size-2*p,d='#BF9B71',leaf='#829580';let out='<rect x="'+p+'" y="'+p+'" width="'+outer+'" height="'+outer+'" rx="3.5" fill="none" stroke="#D8CCB8" stroke-width=".35"/>';
 if(type==='minimal')return out;
 if(type==='blossom'){const r=3.8;for(const [x,y] of [[m,m],[size-m,m],[m,size-m],[size-m,size-m]]){out+=bloom(x,y,r,color1,leaf);out+=bloom(x+(x<size/2?3.1:-3.1),y+(y<size/2?2.0:-2.0),1.8,color2,leaf);}return out;}
 if(type==='leafy'){for(const side of [0,1,2,3]){const angle=side*90;let art='<path d="M 6 4 Q '+size/2+' 1 '+(size-6)+' 4" stroke="'+leaf+'" stroke-width=".45" fill="none"/>';const step=(size-12)/8;for(let n=0;n<9;n++){const x=6+n*step;art+='<ellipse cx="'+f(x)+'" cy="3.25" rx="2" ry=".8" fill="'+leaf+'" opacity=".86" transform="rotate('+((n%2)?-24:24)+' '+f(x)+' 3.25)"/>';}out+='<g transform="rotate('+angle+' '+size/2+' '+size/2+')">'+art+'</g>';}return out;}
 if(type==='ornate'){out+='<rect x="4" y="4" width="'+(size-8)+'" height="'+(size-8)+'" rx="2" stroke="'+d+'" stroke-width=".6" fill="none"/>';for(const [x,y] of [[5,5],[size-5,5],[5,size-5],[size-5,size-5]]){out+='<path d="M '+x+' '+(y-2)+' l 2 2 -2 2 -2 -2 z" fill="'+d+'"/><circle cx="'+x+'" cy="'+y+'" r=".7" fill="#FFF7E8"/>';}return out;}
 if(type==='arch'){const mid=size/2;return '<path d="M 3 '+(size-3)+' V '+mid+' Q 3 5 '+mid+' 3 Q '+(size-3)+' 5 '+(size-3)+' '+mid+' V '+(size-3)+' Z" fill="none" stroke="'+d+'" stroke-width=".8"/><path d="M 5 '+(size-5)+' V '+mid+' Q 5 7 '+mid+' 5 Q '+(size-5)+' 7 '+(size-5)+' '+mid+' V '+(size-5)+'" stroke="#E2C9A0" stroke-width=".45" fill="none"/>'+bloom(4, size-4,2,color2,leaf)+bloom(size-4,size-4,2,color2,leaf);}
 return out;
}
function matrix(url,logo){for(const level of (logo?['H','Q','M']:['H','Q','M','L'])){try{const q=qr(0,level);q.addData(url,'Byte');q.make();return {q,level};}catch{}}throw Error('Invitation link exceeds QR capacity. Shorten invitation details.');}
export function qrSvg(url,value='#181512'){
 const s=cleanStyle(value),logo=(s.monogram==='initials'&&s.initials)||(s.monogram==='logo'&&s.logo);
 const {q,level}=matrix(url,logo),n=q.getModuleCount(),pad=s.frame==='none'?0:8,quiet=4,offset=pad+quiet,total=n+2*offset,caption=s.frame==='none'?0:Math.max(6,total*.075),
 id='qrInk'+(++uid),a=safeInk(s.primary),b=safeInk(s.secondary);
 // Keep the quiet zone clear. Decorative art is underneath an opaque QR white square.
 let svg='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" class="qr-svg" aria-label="Invitation QR code" viewBox="0 0 '+total+' '+(total+caption)+'" preserveAspectRatio="xMidYMid meet">';
 svg+='<defs><linearGradient id="'+id+'" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="'+a+'"/><stop offset="100%" stop-color="'+b+'"/></linearGradient></defs><rect width="100%" height="100%" fill="#FFFFFF"/>';
 svg+=frameArt(s.frame,total,s.primary,s.secondary);
 svg+='<rect x="'+pad+'" y="'+pad+'" width="'+(n+8)+'" height="'+(n+8)+'" fill="#FFFFFF"/>';
 const plainStyle=s.frame==='none'&&!logo;
 let path='';
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x)){
   const px=x+offset,py=y+offset;const finder=(x<7&&y<7)||(x>=n-7&&y<7)||(x<7&&y>=n-7),timing=x===6||y===6;
   if(finder||timing||plainStyle)path+='M'+px+' '+py+'h1v1h-1z';
   else path+='M'+f(px+.12)+' '+py+'h.76q.12 0 .12 .12v.76q0 .12 -.12 .12h-.76q-.12 0 -.12 -.12v-.76q0 -.12 .12 -.12z';
 }
 svg+='<path fill="url(#'+id+')" d="'+path+'"/>';
 if(logo){
   // Compact mark; actual generated raster must decode before saving.
   const box=Math.max(5,Math.min(n*(level==='H'?.145:.10),12)),cx=offset+n/2,cy=offset+n/2;
   svg+='<rect x="'+f(cx-box/2-1)+'" y="'+f(cy-box/2-1)+'" width="'+f(box+2)+'" height="'+f(box+2)+'" rx="'+f(box*.25)+'" fill="#FFFFFF"/>';
   if(s.monogram==='logo'&&s.logo)svg+='<image x="'+f(cx-box/2)+'" y="'+f(cy-box/2)+'" width="'+f(box)+'" height="'+f(box)+'" href="'+s.logo+'" preserveAspectRatio="xMidYMid meet"/>';
   else svg+='<rect x="'+f(cx-box/2)+'" y="'+f(cy-box/2)+'" width="'+f(box)+'" height="'+f(box)+'" rx="'+f(box*.24)+'" fill="#F7F0E5" stroke="#D5B88E" stroke-width=".3"/><text x="'+f(cx)+'" y="'+f(cy+box*.14)+'" font-family="Georgia,serif" font-size="'+f(box*.36)+'" text-anchor="middle" font-weight="bold" fill="#69462C">'+esc(s.initials)+'</text>';
 }
 if(caption)svg+='<text x="'+total/2+'" y="'+(total+caption*.58)+'" text-anchor="middle" font-family="Arial,sans-serif" font-size="'+f(Math.max(2.8,total*.05))+'" fill="#5B5045">Scan to view invitation</text>';
 return svg+'</svg>';
}
async function canvasFor(svg,size=1200){const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await img.decode();const c=document.createElement('canvas');c.width=c.height=size;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#fff';ctx.fillRect(0,0,size,size);const ratio=img.naturalWidth/img.naturalHeight||1;const width=ratio>=1?size:size*ratio,height=ratio>=1?size/ratio:size;ctx.drawImage(img,(size-width)/2,(size-height)/2,width,height);return c;}
export async function verifyQr(url,svg){try{const c=await canvasFor(svg,1000),ctx=c.getContext('2d',{willReadFrequently:true}),d=ctx.getImageData(0,0,c.width,c.height);return jsQR(d.data,d.width,d.height,{inversionAttempts:'dontInvert'})?.data===url;}catch{return false;}}
export async function qrPng(svg){const canvas=await canvasFor(svg,1200);return await new Promise((res,rej)=>canvas.toBlob(b=>b?res(b):rej(Error('QR export failed')),'image/png'));}
async function iconFile(file){if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>5*1024*1024)throw Error('Choose a PNG, JPG or WebP icon up to 5 MB.');const src=URL.createObjectURL(file);try{const img=new Image();img.src=src;await img.decode();const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.clearRect(0,0,128,128);const ratio=Math.min(128/img.naturalWidth,128/img.naturalHeight);x.drawImage(img,(128-img.naturalWidth*ratio)/2,(128-img.naturalHeight*ratio)/2,img.naturalWidth*ratio,img.naturalHeight*ratio);const data=c.toDataURL('image/png');if(!logoValid(data))throw Error('Icon is too detailed; choose a smaller image.');return data;}finally{URL.revokeObjectURL(src);}}
export function openQRCustomizer({inv,ar=false,url,dialog,close,onApply,toast}){
 const saved=inv?.[ar?'arQrStyle':'qrStyle'],legacy=inv?.[ar?'arTone':'tone'];
 let style=saved||legacy?qrStyleFor(inv,ar):{primary:'#BF827D',secondary:'#CBB082',frame:'blossom',monogram:'initials',initials:initialsFor(inv.title),logo:''};
 if(!style.initials)style.initials=initialsFor(inv.title);
 const pick=(key,colors)=>'<div class="qr-color-row"><span>'+ (key==='primary'?'Primary Color':'Secondary Color')+'</span><div class="qr-swatches">'+colors.map(c=>'<button type="button" class="qr-swatch" data-color-key="'+key+'" data-color="'+c+'" title="'+c+'" aria-label="'+key+' '+c+'" style="--swatch:'+c+'"></button>').join('')+'<label class="qr-custom-color">＋ Custom Color<input type="color" id="qr-'+key+'-picker" aria-label="Custom '+key+' color" value="'+hex(style[key])+'"></label></div></div>';
 const html='<div class="qr-customizer"><p class="qr-modal-sub">Customize your QR code with floral borders, gradient colors, and monograms.</p><div class="qr-preview-area"><div id="qr-live-preview" class="qr-live-preview" aria-label="Live QR preview"></div><div id="qr-scan-status" class="qr-scan-status" role="status" aria-live="polite">Checking scan…</div></div><section class="qr-colors"><h4>Colors</h4><p>Choose colors to create a soft gradient</p>'+pick('primary',PALETTES[0])+pick('secondary',PALETTES[1])+'<p class="qr-color-hint" id="qr-contrast-hint">Tip: Mix colors to create your perfect gradient.</p></section><div class="qr-settings-grid"><section class="qr-monogram"><h4>Monogram / Logo</h4><p>Add center initials or a custom icon</p><button type="button" class="qr-option" data-monogram="none">None</button><button type="button" class="qr-option" data-monogram="initials">Initials — <span id="qr-initials-label"></span></button><div id="qr-initials-field" class="qr-initials-field"><label for="qr-initials">Edit initials</label><input class="input" maxlength="6" id="qr-initials" value="'+esc(style.initials)+'"></div><label class="qr-option qr-icon-upload" data-monogram-label="logo">＋ Custom Icon<input type="file" id="qr-logo-file" accept="image/png,image/jpeg,image/webp" class="accessible-file"></label><small class="qr-logo-name" id="qr-logo-name"></small><button type="button" class="qr-option" id="qr-use-logo" hidden>Use uploaded icon</button></section><section class="qr-frames"><h4>Frame Style</h4><p>Choose a decorative frame around your QR</p><div class="qr-frame-grid">'+FRAMES.map(([key,label])=>'<button data-frame="'+key+'" type="button" class="qr-frame-option"><svg class="qr-frame-icon" viewBox="0 0 30 30" aria-hidden="true">'+frameArt(key,30,'#DDB6AA','#D9C1A1')+(key==='none'?'<rect x="4" y="4" width="22" height="22" rx="2" fill="none" stroke="#BAAD9D" stroke-dasharray="2 2"/><path d="M5 25 25 5" stroke="#BAAD9D"/>':'')+'</svg><span>'+label+'</span><b class="qr-frame-check">✓</b></button>').join('')+'</div></section></div><div class="qr-custom-footer"><button class="btn" type="button" id="qr-reset">Reset</button><button class="btn primary" type="button" id="qr-apply" disabled>Apply Changes</button></div></div>';
 dialog('QR Customization',html);const host=document.querySelector('#modal-body'),modal=host.closest('.modal-dialog');modal.classList.add('qr-custom-modal');
 const q=s=>host.querySelector(s),qa=s=>host.querySelectorAll(s);let version=0,timer,valid=false;
 async function validate(v,svg){
   const ok=await verifyQr(url,svg);if(v!==version||!host.querySelector('.qr-customizer'))return false;
   valid=ok;const status=q('#qr-scan-status');status.textContent=ok?'✓ Scan verified — invitation link matches':'QR could not be verified. Remove the logo or try darker colors.';status.classList.toggle('ok',ok);status.classList.toggle('warn',!ok);q('#qr-apply').disabled=!ok;return ok;
 }
 function draw(){
   version++;valid=false;clearTimeout(timer);
   const s=cleanStyle(style);style={...s};q('#qr-live-preview').innerHTML=qrSvg(url,s);
   q('#qr-scan-status').textContent='Checking scan…';q('#qr-scan-status').className='qr-scan-status';q('#qr-apply').disabled=true;
   qa('[data-color]').forEach(el=>{const pressed=hex(el.dataset.color)===s[el.dataset.colorKey];el.setAttribute('aria-pressed',String(pressed));el.classList.toggle('selected',pressed);el.textContent=pressed?'✓':'';});
   for(const key of ['primary','secondary'])q('#qr-'+key+'-picker').value=s[key];
   qa('[data-monogram]').forEach(el=>{const active=el.dataset.monogram===s.monogram;el.setAttribute('aria-pressed',String(active));el.classList.toggle('selected',active);});
   q('[data-monogram-label]').classList.toggle('selected',s.monogram==='logo');
   q('#qr-initials-label').textContent=s.initials||initialsFor(inv.title);q('#qr-initials-field').hidden=s.monogram!=='initials';
   q('#qr-use-logo').hidden=!s.logo||s.monogram==='logo';q('#qr-logo-name').textContent=s.logo?(s.monogram==='logo'?'Custom icon selected':'Icon uploaded'):'';
   qa('[data-frame]').forEach(el=>{const active=el.dataset.frame===s.frame;el.setAttribute('aria-pressed',String(active));el.classList.toggle('selected',active);});
   q('#qr-contrast-hint').textContent=(safeInk(s.primary)!==s.primary||safeInk(s.secondary)!==s.secondary)?'Light shades are deepened on the code for reliable scanning; the frame keeps your selected colors.':'Tip: Mix colors to create your perfect gradient.';
   const v=version,svg=q('#qr-live-preview').innerHTML;timer=setTimeout(()=>validate(v,svg),100);
 }
 qa('[data-color]').forEach(el=>el.onclick=()=>{style[el.dataset.colorKey]=el.dataset.color;draw();});
 for(const key of ['primary','secondary'])q('#qr-'+key+'-picker').oninput=e=>{style[key]=e.target.value;draw();};
 qa('[data-monogram]').forEach(el=>el.onclick=()=>{style.monogram=el.dataset.monogram;if(style.monogram==='initials'&&!style.initials)style.initials=initialsFor(inv.title);q('#qr-initials').value=style.initials;draw();});
 q('#qr-initials').oninput=e=>{style.initials=e.target.value.slice(0,6);draw();};
 q('#qr-logo-file').onchange=async e=>{try{style.logo=await iconFile(e.target.files[0]);style.monogram='logo';draw();}catch(err){toast(err.message);}};
 q('#qr-use-logo').onclick=()=>{if(style.logo){style.monogram='logo';draw();}};
 qa('[data-frame]').forEach(el=>el.onclick=()=>{style.frame=el.dataset.frame;draw();});
 q('#qr-reset').onclick=()=>{style={...plain(),initials:initialsFor(inv.title)};q('#qr-initials').value=style.initials;q('#qr-logo-file').value='';draw();};
 q('#qr-apply').onclick=async()=>{if(!valid)return;const v=version;q('#qr-apply').disabled=true;const svg=q('#qr-live-preview').innerHTML;if(!await validate(v,svg)||v!==version)return;try{onApply(cleanStyle(style));close();toast('QR design saved. Download the customized QR or card.');}catch(err){toast(err.message);q('#qr-apply').disabled=false;}};
 draw();
}
