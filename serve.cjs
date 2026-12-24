const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assets = new Set([
  'index.html','guest.html','styles.css','charts.js','data.js','templates.js',
  'app.js','studio-ui.js','invitation.js','portal-actions.js','ocr-mapper.js','invitation-wizard.js','invitation-media.js','custom-order.js','guest.js',
  ...fs.readdirSync(path.join(__dirname,'vendor')).map(name=>'vendor/'+name)
]);
const types = {'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.gz':'application/gzip'};
const server = http.createServer((req,res)=>{
  const name = new URL(req.url,'http://localhost').pathname.slice(1) || 'index.html';
  if (!assets.has(name)) {res.writeHead(404).end();return;}
  res.setHeader('Content-Type',types[path.extname(name)] || 'application/octet-stream');
  fs.createReadStream(path.join(__dirname,name)).on('error',()=>res.destroy()).pipe(res);
});
if (require.main===module) {
  server.listen(Number(process.env.PORT)||3000,'127.0.0.1',()=>console.log('VivahaAR Studio at http://127.0.0.1:'+server.address().port));
}
module.exports=server;
