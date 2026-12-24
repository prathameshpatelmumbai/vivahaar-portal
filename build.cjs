const {buildSync}=require('esbuild');
const {mkdirSync,copyFileSync}=require('node:fs');
mkdirSync('vendor',{recursive:true});
for (const [entry,outfile] of [['ui.jsx','studio-ui.js'],['documents.js','vendor/documents.js']]) {
  buildSync({entryPoints:[entry],bundle:true,minify:true,outfile,define:{'process.env.NODE_ENV':'"production"'}});
}
copyFileSync('node_modules/pdfjs-dist/build/pdf.worker.min.mjs','vendor/pdf.worker.min.mjs');
copyFileSync('node_modules/tesseract.js/dist/worker.min.js','vendor/ocr-worker.js');

copyFileSync('node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js','vendor/tesseract-core-lstm.wasm.js');
copyFileSync('node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz','vendor/eng.traineddata.gz');

for(const lang of ["mar","hin","guj"]){const src="node_modules/@tesseract.js-data/"+lang+"/4.0.0_best_int/"+lang+".traineddata.gz";if(require("node:fs").existsSync(src))copyFileSync(src,"vendor/"+lang+".traineddata.gz");}
