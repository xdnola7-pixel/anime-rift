// Main process only. Trusted configuration and publication are obtained server-side.
const {NsisUpdater}=require('electron-updater');
async function installWindows(base,current,notify){
  const channel=await fetch(new URL('/v1/channel',base),{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Canal no disponible');return r.json()});
  if(channel.maintenance||!channel.release||channel.id!==current)throw Error('La publicación cambió. Reabre el menú.');
  const updater=new NsisUpdater({provider:'generic',url:new URL('/v1/feed/'+current+'/',base).href});
  updater.autoDownload=false;updater.autoInstallOnAppQuit=false;
  updater.on('download-progress',p=>notify(p.transferred,p.total));
  const offer=await updater.checkForUpdates();
  if(!offer?.isUpdateAvailable||offer.updateInfo.version!==channel.release.version)throw Error('Versión incompatible');
  await updater.downloadUpdate();updater.quitAndInstall(false,true);
}
module.exports={installWindows};
