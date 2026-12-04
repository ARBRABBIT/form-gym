import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import {networkInterfaces} from 'node:os';
const target=new URL(process.env.FORM_APP_URL||'http://127.0.0.1:3000');
const port=Number(process.env.KITCHEN_PORT||3002);
if(!Number.isInteger(port)||port<1024||port>65535)throw new Error('Choose a kitchen port between 1024 and 65535.');
const server=http.createServer((request,response)=>{
 const path=new URL(request.url||'/','http://kitchen.local');
 const allowed=path.pathname==='/'||path.pathname==='/kitchen'||path.pathname.startsWith('/_next/')||path.pathname.startsWith('/api/kitchen/')||path.pathname==='/api/account'||path.pathname.startsWith('/fonts/')||path.pathname.startsWith('/images/')||['/favicon.ico','/app-icon.svg','/apple-touch-icon.png','/manifest.webmanifest'].includes(path.pathname);
 if(!allowed){response.writeHead(404,{'Content-Type':'text/plain'});response.end('This address hosts the Kitchen workspace only.');return;}
 const upstream=(target.protocol==='https:'?https:http).request({hostname:target.hostname,port:target.port|| (target.protocol==='https:'?443:80),method:request.method,path:(path.pathname==='/'?'/kitchen':path.pathname)+path.search,headers:{...request.headers,'x-forwarded-host':request.headers.host,'x-forwarded-proto':'http'}},result=>{response.writeHead(result.statusCode||502,result.headers);result.pipe(response);});
 upstream.on('error',()=>{if(!response.headersSent)response.writeHead(503,{'Content-Type':'text/plain'});response.end('Kitchen cannot connect to the Form app. Start the main app on port 3000, then refresh.');});request.pipe(upstream);
});
server.on('upgrade',(request,socket,head)=>{if(!request.url?.startsWith('/_next/')){socket.destroy();return;}const upstream=net.connect(Number(target.port||80),target.hostname,()=>{upstream.write(`${request.method} ${request.url} HTTP/${request.httpVersion}\r\n${Object.entries(request.headers).map(([key,value])=>`${key}: ${value}`).join('\r\n')}\r\n\r\n`);if(head.length)upstream.write(head);socket.pipe(upstream);upstream.pipe(socket);});upstream.on('error',()=>socket.destroy());socket.on('error',()=>upstream.destroy());});
server.on('error',error=>{process.stderr.write(`Kitchen could not start: ${error.message}\n`);process.exitCode=1;});
server.listen(port,'0.0.0.0',()=>{process.stdout.write(`Form Kitchen: http://localhost:${port}\n`);for(const list of Object.values(networkInterfaces()))for(const address of list||[])if(address.family==='IPv4'&&!address.internal)process.stdout.write(`Network: http://${address.address}:${port}\n`);});
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>process.exit(0)));
