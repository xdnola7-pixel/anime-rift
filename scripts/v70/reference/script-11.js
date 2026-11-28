
/* Visual menus based on approved concept art. The functional router is kept. */
(function animeRiftV60Screens(){
  'use strict';
  document.body.classList.add('v60');
  const loading=document.getElementById('v45LoadScreen');
  if(loading){
    loading.setAttribute('aria-label','Cargando Anime Rift con Kaien, el viajero de la grieta');
    const heading=loading.querySelector('.v45LoadCore h1');
    if(heading)heading.textContent='ABRIENDO LA GRIETA...';
    const fact=loading.querySelector('#v45LoadFact');
    if(fact)fact.textContent='PREPARANDO LOS UNIVERSOS';
  }
  const stage=document.getElementById('titleTapZone');
  if(!stage)return;
  stage.setAttribute('aria-label','Anime Rift · menú principal: Kaien frente al portal dimensional');
  const primary=document.getElementById('pressStartBtn');
  if(primary){
    primary.textContent='ENTRAR EN LA GRIETA';
    primary.setAttribute('role','button');
    primary.setAttribute('tabindex','0');
    primary.setAttribute('aria-label','Entrar en la grieta y abrir el menú del juego');
    primary.addEventListener('keydown',ev=>{
      if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();ev.stopPropagation();enterFromTitle()}
    });
  }
  const nav=document.createElement('nav');nav.id='v60TitleNav';
  nav.setAttribute('aria-label','Accesos rápidos de Anime Rift');
  const routes=[
    ['PERSONAJES','v60Characters','char'],
    ['CONFIGURACIÓN','v60Settings','config']
  ];
  for(const [label,cls,to] of routes){
    const button=document.createElement('button');
    button.type='button';button.textContent=label;button.className=cls;
    button.setAttribute('aria-label','Ir a '+label.toLowerCase());
    button.onclick=ev=>{
      ev.stopPropagation();
      try{goScreen(to,{instant:false})}catch(error){console.warn('No se pudo abrir '+label,error)}
    };
    nav.appendChild(button);
  }
  stage.appendChild(nav);

  const petals=document.createElement('div');petals.id='v60Petals';
  petals.setAttribute('aria-hidden','true');
  for(let i=0;i<14;i++){
    const petal=document.createElement('i');
    petal.style.setProperty('--x',(7+i*37%93)+'%');
    petal.style.setProperty('--s',(4+i%5*2)+'px');
    petal.style.setProperty('--dx',(-80+i%6*30)+'px');
    petal.style.setProperty('--t',(13+i%7*1.4)+'s');
    petal.style.setProperty('--d',(-i*1.7)+'s');
    petals.appendChild(petal);
  }
  stage.appendChild(petals);
  window.AnimeRiftV60Screens=Object.freeze({loading:!!loading,menu:!!stage,nav:routes.length,petals:14});
})();

