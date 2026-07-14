const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = process.argv[2], PORT = +(process.argv[3]||8080);
const TYPES = {'.html':'text/html','.mp4':'video/mp4','.webp':'image/webp','.js':'text/javascript','.css':'text/css','.png':'image/png','.ico':'image/x-icon'};
http.createServer((req,res)=>{
  let p = decodeURIComponent(req.url.split('?')[0]); if(p==='/')p='/index.html';
  const fp = path.join(ROOT,p);
  fs.stat(fp,(e,st)=>{
    if(e||!st.isFile()){res.writeHead(404);return res.end('nf');}
    const type = TYPES[path.extname(fp)]||'application/octet-stream';
    const range = req.headers.range;
    if(range){
      const m=/bytes=(\d*)-(\d*)/.exec(range); let s=+m[1]||0, en=m[2]?+m[2]:st.size-1;
      if(s>=st.size){res.writeHead(416);return res.end();}
      res.writeHead(206,{'Content-Range':`bytes ${s}-${en}/${st.size}`,'Accept-Ranges':'bytes','Content-Length':en-s+1,'Content-Type':type});
      fs.createReadStream(fp,{start:s,end:en}).pipe(res);
    } else {
      res.writeHead(200,{'Content-Length':st.size,'Content-Type':type,'Accept-Ranges':'bytes'});
      fs.createReadStream(fp).pipe(res);
    }
  });
}).listen(PORT,()=>console.log('range server on '+PORT));
