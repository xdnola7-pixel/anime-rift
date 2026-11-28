
/* Final fallback for old ID-specific polygon styles and buttons added later. */
(function animeRiftV52(){
  'use strict';
  document.body.classList.add('v52');
  const selectors='button,input[type="button"],input[type="submit"],[role="button"],.fgBtn,.profChip';
  let squared=0;
  function square(element){
    if(!element||element.nodeType!==1)return;
    if(element.matches(selectors)){
      // Inline !important wins over the older #screen-* themed !important rules.
      element.style.setProperty('clip-path','none','important');
      element.style.setProperty('-webkit-clip-path','none','important');
      element.style.setProperty('border-radius','3px','important');
      element.style.setProperty('mask-image','none','important');
      element.style.setProperty('-webkit-mask-image','none','important');
      squared++;
    }
    element.querySelectorAll(selectors).forEach(square);
  }
  square(document.body);
  const observer=new MutationObserver(records=>{
    for(const record of records)
      for(const node of record.addedNodes)
        if(node.nodeType===1)square(node);
  });
  observer.observe(document.body,{childList:true,subtree:true});
  window.v52Debug=()=>({squared,back:document.getElementById('charBackBtn')?.style.getPropertyValue('clip-path'),
    confirm:document.getElementById('confirmCharBtn')?.style.getPropertyValue('clip-path'),
    result:document.querySelector('#result .resActions button')?.style.getPropertyValue('clip-path')});
})();

