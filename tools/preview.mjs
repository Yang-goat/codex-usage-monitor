import http from 'node:http';
import fs from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const files=new Map([
  ['/','preview.html'],
  ['/renderer.js','src/renderer.js'],
  ['/assets/preview-native-settings.js','tools/preview-native-settings.mjs'],
]);
http.createServer(async(req,res)=>{
  const name=files.get(req.url);
  if(!name){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',name.endsWith('.html')?'text/html; charset=utf-8':'text/javascript; charset=utf-8');
  res.end(await fs.readFile(new URL(name,root)));
}).listen(9841,'127.0.0.1',()=>console.log('Preview: http://127.0.0.1:9841'));
