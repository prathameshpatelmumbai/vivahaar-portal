const fs=require('fs'),crypto=require('crypto');
for(const page of ['index.html','guest.html']){
 const html=fs.readFileSync(page,'utf8');
 const updated=html.replace(/(src|href)="((?:[\w.-]+\/)*[\w.-]+\.(?:js|css))(?:\?v=[a-f0-9]+)?"/g,(all,attr,file)=>fs.existsSync(file)?attr+'="'+file+'?v='+crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0,12)+'"':all);
 if(updated!==html)fs.writeFileSync(page,updated);
}
