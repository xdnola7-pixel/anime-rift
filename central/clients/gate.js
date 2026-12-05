// Await before enabling the home screen; call again between rounds.
export async function checkChannel({base,version,platform,apply,activeMatch}){
  if(activeMatch())return;
  const response=await fetch(new URL('/v1/channel',base),{cache:'no-store',signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error('Servidor de versiones no disponible');
  const channel=await response.json(),release=channel.release;
  const parts=s=>s.split('.').map(Number);
  const newer=(a,b)=>{const x=parts(a),y=parts(b);for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]>y[i];return false};
  if(!channel.maintenance&&(!release||!newer(release.version,version)))return;
  if(activeMatch())return;
  const d=document.createElement('dialog');d.style.cssText='color:#fff4e9;background:#201428;border:2px solid #df4888;border-radius:12px;width:min(92vw,720px);max-height:90dvh;overflow:auto;padding:24px;font:16px system-ui';document.body.append(d);
  const add=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;d.append(e);return e};
  d.oncancel=e=>e.preventDefault();d.showModal();
  const wait=new Promise(resolve=>d.addEventListener('close',resolve,{once:true}));
  if(channel.maintenance){add('h2','La grieta está en mantenimiento');add('p',release?.anuncios||'Vuelve a comprobar el estado en unos minutos.');add('button','Comprobar estado').onclick=()=>location.reload();return wait}
  const file=release.files[platform],mb=b=>(b/1048576).toFixed(1)+' MiB';
  if(release.image){const img=add('img','');img.src=release.image;img.alt='';img.style.cssText='width:100%;max-height:32vh;object-fit:cover'}
  add('h1',release.nombre);add('p',version+' → '+release.version+' · '+release.date.slice(0,10)+' · '+mb(file.size));
  for(const k of ['novedades','contenido','mejoras','buffs','nerfs','correcciones','anuncios'])if(release[k]){add('h3',k.toUpperCase());add('p',release[k]).style.whiteSpace='pre-line'}
  const bar=add('progress',''),status=add('p',''),button=add('button','Actualizar ahora');bar.max=1;
  const later=channel.required?null:add('button','Más tarde');
  if(later)later.onclick=()=>{d.close();d.remove()};
  button.onclick=async()=>{button.disabled=true;if(later)later.disabled=true;const start=performance.now();
    try{await apply({release,file,publication:channel.id,url:new URL('/v1/download/'+channel.id+'/'+platform,base).href},(bytes,total)=>{const rate=bytes/Math.max(.1,(performance.now()-start)/1000);bar.value=total?bytes/total:0;status.textContent=mb(bytes)+' · '+mb(rate)+'/s'+(rate&&total?' · '+Math.ceil((total-bytes)/rate)+' s':'')});status.textContent='Instalación solicitada.'}
    catch(e){status.textContent=e.message;button.textContent='Reintentar'}finally{button.disabled=false;if(later)later.disabled=false}};
  return wait
}
