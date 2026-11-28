
/* Anime Rift V58: actual chapter replay controls, with no save rewrites. */
(function animeRiftV58StoryReplay(){
  'use strict';
  const total=V41_CHAPTERS.length;

  function status(index){
    if(!Number.isInteger(index)||index<0||index>=total)return 'invalid';
    if(v41Save.finale)return 'completed';
    const frontier=v41ChapterOf(v41Save.progress);
    return index<frontier?'completed':index===frontier?'current':'locked';
  }

  function launch(index,replayOnly=false){
    const mode=status(index);
    if(mode==='invalid'||mode==='locked'||(replayOnly&&mode!=='completed'))return false;
    v41Selected=index;
    v55LaunchChapter();
    return !!v41Fight;
  }

  function refresh(){
    const list=document.getElementById('v41Chapters');
    const copy=document.getElementById('v41ChapterCopy');
    if(!list||!copy)return;
    const selected=status(v41Selected);
    const main=copy.querySelector('#v41StartBtn');
    if(main){
      main.disabled=selected==='locked'||selected==='invalid';
      main.textContent=selected==='completed'
        ?(v41Selected===total-1?'↻ REPETIR BATALLA FINAL':'↻ REPETIR ESTE CAPÍTULO')
        :selected==='current'?(v41Selected===total-1?'COMENZAR BATALLA FINAL':'CONTINUAR LA HISTORIA')
        :'CAPÍTULO BLOQUEADO';
      main.setAttribute('aria-label',main.textContent);
    }
    if(selected==='completed'){
      const oldNote=copy.querySelector('.v58-replay-hint');
      if(oldNote)oldNote.remove();
      const note=document.createElement('p');
      note.className='v58-replay-hint';
      note.textContent='Ya completaste este capítulo. Puedes repetirlo sin perder tus victorias, técnicas ni puntos.';
      copy.append(note);
    }

    // Add an independent, one-click replay action to each completed entry.
    // The old row click still previews the chapter; replay never targets the
    // current campaign cursor accidentally.
    const chapters=Array.from(list.querySelectorAll('.v41-chap[data-chapter]'));
    for(const row of chapters){
      const index=Number(row.dataset.chapter);
      if(status(index)!=='completed')continue;
      if(row.parentElement?.classList.contains('v58-chapter-wrap'))continue;
      const shell=document.createElement('div');
      shell.className='v58-chapter-wrap';
      row.before(shell);
      shell.append(row);
      const button=document.createElement('button');
      button.className='v58-replay-button';
      button.type='button';
      button.dataset.replayChapter=String(index);
      button.textContent='↻ REPETIR';
      button.setAttribute('aria-label','Repetir capítulo '+(index+1)+': '+V41_CHAPTERS[index].title);
      button.title='Jugar este capítulo de nuevo';
      button.onclick=event=>{
        event.preventDefault();
        event.stopPropagation();
        launch(index,true);
      };
      shell.append(button);
    }
  }

  const baseRender=v41RenderHub;
  v41RenderHub=function(){baseRender();refresh();};
  if(document.getElementById('screen-story'))refresh();
  window.AnimeRiftStoryReplay=Object.freeze({status,start:launch,refresh});
})();

