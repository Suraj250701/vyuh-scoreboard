/* Minimal obs-websocket v5 client (Match Control side) */
const OBS=(()=>{let ws,ok=false,n=0;const wait={},last={};
const hash=async s=>btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))));
const req=(requestType,requestData)=>new Promise((res,rej)=>{if(!ok)return rej(Error('OBS not connected'));const id=String(++n);wait[id]=[res,rej];ws.send(JSON.stringify({op:6,d:{requestType,requestId:id,requestData}}))});
const emit=(type,data)=>{last[type]=data;if(ok)req('CallVendorRequest',{vendorName:'obs-browser',requestType:'emit_event',requestData:{event_name:'vyuh',event_data:{type,room:roomId,data}}}).catch(console.warn)};
const connect=(url,pass,status)=>{if(ws){ws.onclose=null;ws.close()}ok=false;status('CONNECTING…');ws=new WebSocket(url);
ws.onclose=()=>{ok=false;status('OBS DISCONNECTED')};
ws.onmessage=async e=>{const{op,d}=JSON.parse(e.data);
if(op===0){const a=d.authentication;ws.send(JSON.stringify({op:1,d:{rpcVersion:1,eventSubscriptions:0,...(a&&{authentication:await hash(await hash(pass+a.salt)+a.challenge)})}}))}
if(op===2){ok=true;status('OBS CONNECTED');for(const k in last)emit(k,last[k])}
if(op===7){const w=wait[d.requestId];delete wait[d.requestId];if(w)d.requestStatus.result?w[0](d.responseData):w[1](Error(d.requestStatus.comment))}}};
return{connect,emit,req}})();
