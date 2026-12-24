import {unzipSync,strFromU8} from 'fflate';
import {getDocument,GlobalWorkerOptions} from 'pdfjs-dist';
import {createWorker,PSM} from 'tesseract.js';
import {jsPDF} from 'jspdf';
import html2canvas from 'html2canvas';
GlobalWorkerOptions.workerSrc=new URL('vendor/pdf.worker.min.mjs',document.baseURI).href;
const langCodes={English:'eng',Marathi:'mar',Hindi:'hin',Gujarati:'guj'};
const MAX_PAGES=12;
function canvasOf(image,contrast=false){
  let w=image.width||image.naturalWidth,h=image.height||image.naturalHeight;
  if(!w||!h)throw Error('Unreadable image');
  const ratio=Math.min(2.5,Math.max(1,2200/Math.max(w,h)),3200/Math.max(w,h));
  const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*ratio));c.height=Math.max(1,Math.round(h*ratio));
  const ctx=c.getContext('2d',{willReadFrequently:contrast});ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(image,0,0,c.width,c.height);
  if(contrast){
    const pixels=ctx.getImageData(0,0,c.width,c.height),a=pixels.data,histogram=new Uint32Array(256);
    for(let i=0;i<a.length;i+=4)histogram[Math.round(.299*a[i]+.587*a[i+1]+.114*a[i+2])]++;
    let lo=0,hi=255,count=0;const tail=c.width*c.height*.025;
    for(;lo<255;lo++){count+=histogram[lo];if(count>=tail)break}count=0;
    for(;hi>0;hi--){count+=histogram[hi];if(count>=tail)break}
    const invert=histogram.slice(0,100).reduce((x,y)=>x+y,0)>c.width*c.height*.6;
    for(let i=0;i<a.length;i+=4){let v=Math.max(0,Math.min(255,(.299*a[i]+.587*a[i+1]+.114*a[i+2]-lo)*255/Math.max(30,hi-lo)));if(invert)v=255-v;a[i]=a[i+1]=a[i+2]=v;}
    ctx.putImageData(pixels,0,0);
  }
  return c;
}
async function bitmap(file){
  try{return await createImageBitmap(file,{imageOrientation:'from-image'})}catch{
    const url=URL.createObjectURL(file);try{const i=new Image();i.src=url;await i.decode();return i}finally{URL.revokeObjectURL(url)}}
}
async function extractBatch(files,{language='English',onProgress=()=>{}}={}){
  let worker=null,scanned=0;const pages=[];
  const lang=langCodes[language]||'eng';
  async function getWorker(){
    if(!worker){
      const opts={workerPath:new URL('vendor/ocr-worker.js',document.baseURI).href,corePath:new URL('vendor/tesseract-core-lstm.wasm.js',document.baseURI).href,langPath:new URL('vendor/',document.baseURI).href,logger:m=>{if(m.status==='recognizing text')onProgress('Recognizing text '+Math.round(m.progress*100)+'%');}};
      worker=await createWorker(lang==='eng'?'eng':[lang,'eng'],1,opts);
    }
    return worker;
  }
  async function scan(image){
    const w=await getWorker();const options=[[PSM.AUTO,false],[PSM.SINGLE_BLOCK,true],[PSM.SPARSE_TEXT,true]];
    let best={text:'',confidence:0,score:-Infinity,fieldCount:0,hasDate:false,hasHeadline:false};
    for(let index=0;index<options.length;index++){
      const [psm,contrast]=options[index];
      onProgress('OCR pass '+(index+1)+' of '+options.length);
      await w.setParameters({tessedit_pageseg_mode:psm,preserve_interword_spaces:'1',user_defined_dpi:'300'});
      const c=canvasOf(image,contrast);
      let d;try{d=(await w.recognize(c)).data}finally{c.width=c.height=1}
      const text=d.text?.trim()||'',parsed=window.InviteOCR?.map(text,{language});
      const mapped=(parsed?.rows.length||0)+(parsed?.schedule.filter(x=>x.date||x.time).length||0);
      const confidence=Number(d.confidence)||0,score=confidence+Math.min(mapped,14)*3+Math.min(6,text.length/180)+(parsed?.fields?.date?8:0)+(parsed?.fields?.headline?5:0);
      if(score>best.score)best={text,confidence,score,fieldCount:mapped,hasDate:!!parsed?.fields?.date,hasHeadline:!!parsed?.fields?.headline};
      if(index===1&&best.confidence>=90&&best.fieldCount>=7&&best.hasDate&&best.hasHeadline)break;
    }
    if(lang!=='eng'&&(!best.hasDate||!best.hasHeadline)){
      onProgress('Checking regional script for uncertain details');
      await w.reinitialize(lang,1);
      try {
        await w.setParameters({tessedit_pageseg_mode:PSM.AUTO,preserve_interword_spaces:'1',user_defined_dpi:'300'});
        const c=canvasOf(image,false);let d;try{d=(await w.recognize(c)).data}finally{c.width=c.height=1}
        const text=d.text?.trim()||'',parsed=window.InviteOCR?.map(text,{language});
        const mapped=(parsed?.rows.length||0)+(parsed?.schedule.filter(x=>x.date||x.time).length||0);
        const confidence=Number(d.confidence)||0,score=confidence+Math.min(mapped,14)*3+Math.min(6,text.length/180)+(parsed?.fields?.date?8:0)+(parsed?.fields?.headline?5:0);
        if(score>best.score)best={text,confidence,score,fieldCount:mapped,hasDate:!!parsed?.fields?.date,hasHeadline:!!parsed?.fields?.headline};
      }finally{await w.reinitialize([lang,'eng'],1)}
    }
    scanned++;return {text:best.text,confidence:best.confidence};
  }
  function add(name,data){if(pages.length>=MAX_PAGES)throw Error('Import up to '+MAX_PAGES+' pages at once.');pages.push({name,...data})}
  try{
    for(let f=0;f<files.length;f++){
      const file=files[f];onProgress('Reading '+(f+1)+' of '+files.length+': '+file.name);
      if(/\.docx$/i.test(file.name)){
        const unpacked=unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:entry=>entry.name==='word/document.xml'&&entry.originalSize<8*1024*1024});
        const bytes=unpacked['word/document.xml'];if(!bytes)throw Error('DOCX document text could not be opened.');
        const xml=new DOMParser().parseFromString(strFromU8(bytes),'application/xml');
        const text=Array.from(xml.getElementsByTagNameNS('*','p'),p=>p.textContent.trim()).filter(Boolean).join('\n');
        add(file.name,{text,confidence:null});continue;
      }
      if(/\.pdf$/i.test(file.name)){
        const pdf=await getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise;
        try{
          if(pdf.numPages+pages.length>MAX_PAGES)throw Error('Import up to '+MAX_PAGES+' pages at once.');
          for(let n=1;n<=pdf.numPages;n++){
            const page=await pdf.getPage(n),content=await page.getTextContent();let lastY=null,lines=[];
            for(const item of content.items){if(typeof item.str!=='string')continue;const y=item.transform?.[5];if(!lines.length||lastY!=null&&Math.abs(y-lastY)>4)lines.push('');lines[lines.length-1]+=item.str+' ';if(item.hasEOL)lines.push('');lastY=y}
            const text=lines.map(s=>s.trim()).filter(Boolean).join('\n');
            if(text.replace(/[\s\p{P}]/gu,'').length>=15)add(file.name+' p.'+n,{text,confidence:null});
            else {
              const base=page.getViewport({scale:1});const viewport=page.getViewport({scale:Math.min(3,2400/Math.max(base.width,base.height))});
              const c=document.createElement('canvas');c.width=Math.ceil(viewport.width);c.height=Math.ceil(viewport.height);
              await page.render({canvasContext:c.getContext('2d'),viewport}).promise;
              try{add(file.name+' p.'+n,await scan(c))}finally{c.width=c.height=1}
            }
          }
        }finally{await pdf.destroy()}
        continue;
      }
      const img=await bitmap(file);try{add(file.name,await scan(img))}finally{img.close?.()}
    }
    return {pages,text:pages.map(p=>p.text).filter(Boolean).join('\n\n'),scanned};
  }finally{if(worker)await worker.terminate()}
}
async function extract(file,options){return (await extractBatch([file],options)).text}
async function card(node,name){
  const canvas=await html2canvas(node,{scale:2,backgroundColor:'#ffffff'});
  const doc=new jsPDF({compress:true,unit:'pt',format:[canvas.width/2,canvas.height/2]});
  doc.addImage(canvas.toDataURL('image/png'),'PNG',0,0,doc.internal.pageSize.getWidth(),doc.internal.pageSize.getHeight());
  // Overlay the exact scannable QR at full resolution so print quality does not depend on the preview thumbnail.
  const qr=node.querySelector('.qr-svg');if(qr&&window.StudioUI?.qrPng){const b=node.getBoundingClientRect(),q=qr.getBoundingClientRect(),size=Math.min(q.width,q.height),png=await StudioUI.qrPng(qr.outerHTML);doc.addImage(new Uint8Array(await png.arrayBuffer()),'PNG',q.left-b.left+(q.width-size)/2,q.top-b.top+(q.height-size)/2,size,size);}
  doc.save(name+'.pdf');
}
window.StudioDocuments={extract,extractBatch,card};