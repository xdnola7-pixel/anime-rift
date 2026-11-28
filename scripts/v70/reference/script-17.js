
const V68_EXTRA_TRACKS=[{"id":"01","title":"222","artist":"Playlist de Dani","seconds":154},{"id":"02","title":"Vanished","artist":"Crystal Castles","seconds":243},{"id":"03","title":"Enamorado tuyo (Slowed + Reverb)","artist":"El Cuarteto de Nos","seconds":273},{"id":"04","title":"FREEDOM DiVE","artist":"Playlist de Dani","seconds":148},{"id":"05","title":"Harvey","artist":"Her's","seconds":211},{"id":"06","title":"METAMORPHOSIS","artist":"INTERWORLD","seconds":144},{"id":"07","title":"Princess Bubblegum (Remix)","artist":"Playlist de Dani","seconds":166},{"id":"08","title":"Loose Cannon","artist":"Puzzle","seconds":177},{"id":"09","title":"Freaks","artist":"Surf Curse","seconds":146},{"id":"10","title":"Cigarettes Out the Window","artist":"TV Girl","seconds":206},{"id":"11","title":"See You Again","artist":"Tyler, The Creator & Kali Uchis","seconds":182},{"id":"12","title":"bedrott","artist":"duskydemise","seconds":114},{"id":"13","title":"Money","artist":"The Drums","seconds":231},{"id":"14","title":"perfect face","artist":"Playlist de Dani","seconds":84}];
/* Anime Rift V68: all-screen offline jukebox, extending V36's audio engine.
   V68_EXTRA_TRACKS is injected immediately before this script by the builder.
   The original 12 embedded tracks remain playable and unchanged. */
(function installAnimeRiftV68Jukebox(){
  'use strict';
  if(typeof V34_AUDIO_FILES==='undefined'||typeof v34StartTrack!=='function'||
     typeof v34SetBgm!=='function'||typeof renderConfigTab!=='function')return;

  const SONG_KEY='anime-rift-v68-jukebox-1';
  let saved={};
  try{saved=JSON.parse(localStorage.getItem(SONG_KEY)||'{}')||{}}catch(_){}
  const state={shuffle:saved.shuffle!==false,current:null,last:[],bag:[],
    paused:false,lastRetry:0,played:0};
  const fresh=V68_EXTRA_TRACKS.map(track=>[track.title,track.artist,'v68/'+track.id+'.mp3']);
  const existing=['menu','battle','defeat'].flatMap(mode=>V34_AUDIO_FILES[mode]||[]);
  const all=[...new Map([...existing,...fresh].map(track=>[track[2],track])).values()];
  const byFile=new Map(all.map((track,i)=>[track[2],i]));
  const external=new Set(fresh.map(t=>t[2]));

  // Everything in the submitted audio folder is deliberately kept separate
  // from the huge embedded sprite/illustration data of the original V67.
  const oldTrackUrl=v34TrackUrl;
  v34TrackUrl=function(file){
    return external.has(file)?'audio/'+file:oldTrackUrl(file);
  };

  function store(){
    try{localStorage.setItem(SONG_KEY,JSON.stringify({shuffle:state.shuffle}))}catch(_){}
  }
  function randomize(arr){
    for(let i=arr.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];
    }
    return arr;
  }
  function pickNext(){
    if(!all.length)return null;
    const current=state.current||v34LastSong;
    if(!state.shuffle){
      const i=byFile.get(current);
      return all[i===undefined?0:(i+1)%all.length];
    }
    if(!state.bag.length){
      state.bag=randomize(all.map((_,i)=>i));
      if(state.bag.length>1&&all[state.bag[state.bag.length-1]][2]===current){
        const first=state.bag[0];state.bag[0]=state.bag[state.bag.length-1];
        state.bag[state.bag.length-1]=first;
      }
    }
    return all[state.bag.pop()];
  }
  // Both the old 'next' button and the later menu wrappers call v34PickTrack.
  // Keep that entry point, but use a non-repeating bag for the full library.
  const oldPick=v34PickTrack;
  v34PickTrack=function(mode){
    return ['menu','battle','defeat','victory'].includes(mode)?pickNext():oldPick(mode);
  };

  function liveTrack(){
    for(let i=v34MusicDeck.length-1;i>=0;i--){
      if(v34MusicDeck[i]&&!v34MusicDeck[i].failed)return v34MusicDeck[i];
    }
    return null;
  }
  function sync(){
    const root=document.getElementById('v68Jukebox');if(!root)return;
    const originalToggle=document.getElementById('v34MusicEnabled');
    if(originalToggle)originalToggle.checked=!!v34Prefs.musicEnabled;
    const track=liveTrack();
    const file=state.current||track?.song?.[2];
    const song=all[byFile.get(file)]||track?.song;
    const title=root.querySelector('[data-v68=title]');
    const artist=root.querySelector('[data-v68=artist]');
    const select=root.querySelector('#v68SongSelect');
    const toggle=root.querySelector('#v68PlayPause');
    const shuffle=root.querySelector('#v68Shuffle');
    const progress=root.querySelector('#v68SongBar');
    const timing=root.querySelector('[data-v68=time]');
    if(title)title.textContent=song?.[0]||'ELIGE TU PRIMER TEMA';
    if(artist)artist.textContent=song?.[1]||'26 canciones · Jukebox Dimensional';
    if(select)select.value=file||'';
    if(toggle){
      toggle.textContent=v34Prefs.musicEnabled?'❚❚ PAUSAR':'▶ REANUDAR';
      toggle.setAttribute('aria-label',v34Prefs.musicEnabled?'Pausar música':'Reanudar música');
    }
    if(shuffle){
      shuffle.textContent=state.shuffle?'⤨ ALEATORIO: ON':'⇥ EN ORDEN: ON';
      shuffle.setAttribute('aria-pressed',String(state.shuffle));
    }
    if(progress||timing){
      const audio=track?.element;
      const currentTime=Number(audio?.currentTime)||0;
      const total=Number.isFinite(audio?.duration)?audio.duration:0;
      if(progress)progress.style.width=(total?Math.max(0,Math.min(100,currentTime/total*100)):0)+'%';
      if(timing)timing.textContent=formatTime(currentTime)+' / '+(total?formatTime(total):'–:––');
    }
  }
  function formatTime(s){
    const n=Math.max(0,Math.floor(s||0));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
  }

  const oldStart=v34StartTrack;
  v34StartTrack=function(song,options={}){
    if(!song||!v34Prefs.musicEnabled)return;
    oldStart(song,options);
    const track=liveTrack();
    if(!track||track.song?.[2]!==song[2])return;
    if(state.current&&state.current!==song[2]){
      state.last.push(state.current);
      if(state.last.length>35)state.last.shift();
    }
    state.current=song[2];state.paused=false;state.played++;
    state.bag=state.bag.filter(i=>all[i]?.[2]!==song[2]);
    // Original V36 handles the other screens. Battles now play a full song
    // and move to another one when it finishes, not a fixed 12-second clip.
    track.element.addEventListener('ended',()=>{
      if(v34MusicMode==='battle'&&v34Prefs.musicEnabled&&liveTrack()===track)
        v34StartTrack(pickNext(),{crossfade:650});
    });
    sync();
  };

  function next(){
    if(!v34Prefs.musicEnabled){v34Prefs.musicEnabled=true;v34StorePrefs();}
    const song=pickNext();
    if(song)v34StartTrack(song,{crossfade:780});
    sync();return song;
  }
  function previous(){
    const file=state.last.pop();
    const song=all[byFile.get(file)];
    if(!song)return next();
    if(!v34Prefs.musicEnabled){v34Prefs.musicEnabled=true;v34StorePrefs();}
    v34StartTrack(song,{crossfade:750});sync();return song;
  }
  function selectTrack(index){
    const song=all[index];if(!song)return false;
    if(!v34Prefs.musicEnabled){v34Prefs.musicEnabled=true;v34StorePrefs();}
    v34StartTrack(song,{crossfade:800});sync();return true;
  }
  function togglePlay(){
    const track=liveTrack();
    if(v34Prefs.musicEnabled){
      v34Prefs.musicEnabled=false;state.paused=true;v34StorePrefs();
      for(const item of v34MusicDeck)try{item.element.pause()}catch(_){}
    }else{
      v34Prefs.musicEnabled=true;state.paused=false;v34StorePrefs();
      if(track?.element){
        const promise=track.element.play();if(promise?.catch)promise.catch(()=>{});
      }else next();
    }
    v34UpdateVolumes();sync();
  }

  // Every screen (including story battles and the VS mode) uses the same
  // playback state. This avoids one menu pausing a song and another silently
  // creating a second track on top of it.
  v34SetBgm=function(mode){
    if(mode===v34MusicMode&&liveTrack())return;
    v34StopAudio();v34MusicMode=mode;
    if(mode==='battle'){
      v34BattleTriggered=false;v36ClipCount=0;v36LastClipAt=performance.now();
    }else v34BattleTriggered=false;
    if(['menu','battle','victory','defeat'].includes(mode)&&v34Prefs.musicEnabled){
      v34StartTrack(pickNext(),{crossfade:750});
    }
    sync();
  };
  v36PlayBattleClip=function(){
    if(v34MusicMode!=='battle'||!v34Prefs.musicEnabled)return false;
    if(liveTrack())return false;
    v36ClipCount++;v36LastClipAt=performance.now();
    const song=pickNext();
    if(!song)return false;
    v34StartTrack(song,{crossfade:650});
    return true;
  };
  // The old monitor cut menu music after 48 seconds and cropped battles into
  // snippets. V68 preserves full songs and lets each 'ended' event rotate.
  let lastRetryAt=0;
  v34AudioMonitor=function(){
    v34UpdateVolumes();
    if(!v34Prefs.musicEnabled||!['menu','battle','victory','defeat'].includes(v34MusicMode))return;
    if(!liveTrack()&&performance.now()-lastRetryAt>3500){
      lastRetryAt=performance.now();next();
    }
  };

  const previousRender=renderConfigTab;
  renderConfigTab=function(){
    const result=previousRender.apply(this,arguments);
    if(curCfgTab!=='audio')return result;
    const body=document.getElementById('cfgBody');if(!body)return result;
    const originalRow=body.querySelector('.v34AudioExtra');
    if(originalRow){
      const heading=originalRow.querySelector('b');
      if(heading)heading.textContent='✦ JUKEBOX DIMENSIONAL · '+all.length+' CANCIONES';
      const note=originalRow.querySelector('small');
      if(note)note.textContent='Tus temas antiguos y los nuevos, mezclados. Elige uno o deja que el azar decida.';
    }
    const panel=document.createElement('section');panel.id='v68Jukebox';panel.className='v68Jukebox';
    panel.innerHTML=`
      <div class="v68Disc" aria-hidden="true"><span>✦</span></div>
      <div class="v68SongBody">
        <div class="v68SongEyebrow">✦ AHORA SUENA · LA GRIETA EN STEREO</div>
        <strong data-v68="title">ELIGE TU PRIMER TEMA</strong>
        <small data-v68="artist">26 canciones · Jukebox Dimensional</small>
        <div class="v68Progress"><div id="v68SongBar"></div></div>
        <div class="v68SongTime" data-v68="time">0:00 / –:––</div>
        <label for="v68SongSelect">ELIGE CUALQUIER CANCIÓN</label>
        <select id="v68SongSelect" aria-label="Elegir canción"><option value="">Seleccionar una canción…</option></select>
        <div class="v68MusicButtons">
          <button id="v68Previous" type="button" aria-label="Canción anterior">❮❮ ANTERIOR</button>
          <button id="v68PlayPause" class="v68Primary" type="button">❚❚ PAUSAR</button>
          <button id="v68Next" type="button" aria-label="Siguiente canción">SIGUIENTE ❯❯</button>
          <button id="v68Shuffle" type="button" aria-pressed="true">⤨ ALEATORIO: ON</button>
        </div>
        <p class="v68MusicHint">La selección manual suena al instante. Cuando termine, seguirá el modo aleatorio o el orden de la lista.</p>
      </div>`;
    const select=panel.querySelector('#v68SongSelect');
    all.forEach((song,index)=>{
      const option=document.createElement('option');option.value=song[2];
      option.textContent=String(index+1).padStart(2,'0')+' · '+song[0]+' — '+song[1];
      select.append(option);
    });
    select.onchange=()=>selectTrack(byFile.get(select.value));
    panel.querySelector('#v68Previous').onclick=previous;
    panel.querySelector('#v68PlayPause').onclick=togglePlay;
    panel.querySelector('#v68Next').onclick=next;
    panel.querySelector('#v68Shuffle').onclick=()=>{
      state.shuffle=!state.shuffle;state.bag=[];store();sync();
    };
    originalRow?.after(panel);if(!originalRow)body.prepend(panel);
    sync();return result;
  };
  setInterval(sync,900);
  window.AnimeRiftV68=Object.freeze({
    playlist:()=>all.map(t=>({title:t[0],artist:t[1],file:t[2]})),
    status:()=>({tracks:all.length,added:external.size,shuffle:state.shuffle,
      current:state.current,enabled:v34Prefs.musicEnabled,mode:v34MusicMode,played:state.played}),
    next,previous,selectTrack,
    setShuffle(value){state.shuffle=!!value;state.bag=[];store();sync();}
  });
  try{if(curCfgTab==='audio'&&curScreen==='config')renderConfigTab()}catch(_){}
})();

