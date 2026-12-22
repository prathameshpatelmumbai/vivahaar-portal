import {unzipSync,strFromU8} from 'fflate';
import {getDocument,GlobalWorkerOptions} from 'pdfjs-dist';
import {createWorker} from 'tesseract.js';
import {jsPDF} from 'jspdf';
import html2canvas from 'html2canvas';

GlobalWorkerOptions.workerSrc = new URL('vendor/pdf.worker.min.mjs',document.baseURI).href;

async function scan(image) {
  const worker=await createWorker('eng',1,{workerPath:new URL('vendor/ocr-worker.js',document.baseURI).href,corePath:new URL('vendor/tesseract-core-lstm.wasm.js',document.baseURI).href,langPath:new URL('vendor/',document.baseURI).href});
  try { return (await worker.recognize(image)).data.text; }
  finally { await worker.terminate(); }
}

async function extract(file) {
  if (/\.docx$/i.test(file.name)) {
    const files=unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:entry=>entry.name==='word/document.xml'});
    const xml=new DOMParser().parseFromString(strFromU8(files['word/document.xml']),'application/xml');
    return Array.from(xml.getElementsByTagNameNS('*','p'),p=>p.textContent).join('\n');
  }
  if (/\.pdf$/i.test(file.name)) {
    const pdf=await getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise;
    const pages=[];
    try {
      for (let i=1;i<=pdf.numPages;i++) {
        const page=await pdf.getPage(i);
        const content=await page.getTextContent();
        let text=content.items.map(item=>item.str+(item.hasEOL?'\n':' ')).join('');
        if (!text.trim()) {
          const viewport=page.getViewport({scale:1.5});
          const canvas=document.createElement('canvas');
          canvas.width=viewport.width; canvas.height=viewport.height;
          await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
          text=await scan(canvas);
        }
        pages.push(text);
      }
    } finally { await pdf.destroy(); }
    return pages.join('\n');
  }
  return scan(file);
}

async function card(node,name) {
  const canvas=await html2canvas(node,{scale:2,backgroundColor:'#ffffff'});
  const doc=new jsPDF({compress:true,unit:'pt',format:[canvas.width/2,canvas.height/2]});
  doc.addImage(canvas.toDataURL('image/png'),'PNG',0,0,doc.internal.pageSize.getWidth(),doc.internal.pageSize.getHeight());
  doc.save(name+'.pdf');
}

window.StudioDocuments={extract,card};
