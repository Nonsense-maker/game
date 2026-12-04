import http from "node:http";
import {readFile,stat} from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";

const root=path.dirname(fileURLToPath(import.meta.url));
const types={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".json":"application/json; charset=utf-8",".svg":"image/svg+xml"};
const server=http.createServer(async(request,response)=>{
  if(request.method!=="GET"&&request.method!=="HEAD"){response.writeHead(405,{"Content-Type":"text/plain; charset=utf-8"});response.end("Method not allowed");return;}
  try{
    const pathname=decodeURIComponent(new URL(request.url,"http://localhost").pathname);
    let file=path.resolve(root,`.${pathname}`);
    const relative=path.relative(root,file);
    if(relative.startsWith("..")||path.isAbsolute(relative)){response.writeHead(403);response.end();return;}
    if((await stat(file)).isDirectory())file=path.join(file,"index.html");
    const body=await readFile(file);
    response.writeHead(200,{"Content-Type":types[path.extname(file)]||"application/octet-stream","Cache-Control":"no-store"});
    response.end(request.method==="HEAD"?undefined:body);
  }catch(error){
    response.writeHead(error.code==="ENOENT"?404:400,{"Content-Type":"text/plain; charset=utf-8"});response.end("Not found");
  }
});
server.listen(4173,"127.0.0.1",()=>console.log("亿中一人 Alpha 1.1: http://localhost:4173/"));
