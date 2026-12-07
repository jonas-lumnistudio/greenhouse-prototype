// Local preview: node serve.js, then open http://localhost:4173
const http=require('http'),fs=require('fs'),path=require('path');
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.jpg':'image/jpeg','.ttf':'font/ttf','.woff2':'font/woff2','.mp4':'video/mp4'};
http.createServer((q,r)=>{
  const url=decodeURIComponent(q.url.split('?')[0]);
  const f=path.join(__dirname,url==='/'?'index.html':url);
  if(!f.startsWith(__dirname+path.sep)){r.writeHead(403);return r.end();}
  fs.stat(f,(e,s)=>{
    if(e||!s.isFile()){r.writeHead(404);return r.end();}
    const head={'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store','Accept-Ranges':'bytes'};
    const m=/^bytes=(\d+)-(\d*)$/.exec(q.headers.range||''); // lets videos skip ahead
    const a=m?+m[1]:0,b=m&&m[2]?Math.min(+m[2],s.size-1):s.size-1;
    if(a>b&&s.size){r.writeHead(416,{'Content-Range':'bytes */'+s.size});return r.end();}
    head['Content-Length']=s.size?b-a+1:0;
    if(m)head['Content-Range']=`bytes ${a}-${b}/${s.size}`;
    r.writeHead(m?206:200,head);
    if(!s.size)return r.end();
    fs.createReadStream(f,{start:a,end:b}).on('error',()=>r.destroy()).pipe(r);
  });
}).listen(4173,'127.0.0.1');
