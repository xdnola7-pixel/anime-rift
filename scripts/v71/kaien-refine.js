/* V72.1: opt-in Kaien pixel-art keyframes.
 * Preserves every existing skill, transformation and thrown-scythe state.
 * Sprite sheet is loaded locally/offline on both Windows and Android. */
(() => {
  'use strict';
  if (window.AnimeRiftKaienRefine) return;
  const sheet = new Image();
  sheet.decoding = 'async';
  sheet.src = 'v71/kaien-8frame.webp';
  const original = v41DrawKaien;
  let frameCount = 0;
  let fallbackCount = 0;

  function frameFor(h,t) {
    if (h.stun > 0 || (h.animTime > 0 && h.animation === 'hurt')) return 7;
    if (h.animTime > 0) {
      if (h.animation === 'attack') {
        const windup = Math.max(0,Math.min(1,h.animTime/.34));
        return windup > .38 ? 4 : 5;
      }
      // The original animation pack has unique choreography for all specials.
      return -1;
    }
    if (h.guard) return 6;
    // The legacy atlas has longer running, jumping and idle cycles. Keep
    // those multi-frame animations until the replacement sheets are complete.
    return -1;
  }

  v41DrawKaien = function v72KaienNewKeyframes(ctx,h,t,scale=1.34) {
    if (!h || !sheet.complete || !sheet.naturalWidth ||
        h.scytheAway || h.transformed>0) {
      fallbackCount++;
      return original(ctx,h,t,scale);
    }
    const frame=frameFor(h,t);
    if(frame<0) {
      fallbackCount++;
      return original(ctx,h,t,scale);
    }
    const cols=4,fw=sheet.naturalWidth/cols,fh=sheet.naturalHeight/2;
    const dx=-fw*.44*scale,dy=-fh*.945*scale;
    ctx.save();
    ctx.translate(h.x,h.y+4);
    ctx.scale(h.face||1,1);
    ctx.imageSmoothingEnabled=false;
    if(h.invuln>0 && Math.floor(t*18)%3===0)ctx.globalAlpha=.8;
    if(h.guard) {
      ctx.save();
      ctx.strokeStyle='#cc9cff';
      ctx.globalAlpha=.42;
      ctx.lineWidth=3;
      ctx.beginPath();
      ctx.ellipse(0,-fw*.42*scale,fw*.38*scale,fh*.42*scale,0,0,Math.PI*2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.drawImage(sheet,(frame%cols)*fw,Math.floor(frame/cols)*fh,
      fw,fh,dx,dy,fw*scale,fh*scale);
    ctx.restore();
    frameCount++;
  };
  window.AnimeRiftKaienRefine=Object.freeze({
    version:'72.1',sheet:'v71/kaien-8frame.webp',
    get loaded(){return sheet.complete && !!sheet.naturalWidth;},
    stats:()=>({newFrames:frameCount,originalFrames:fallbackCount}),
  });
})();
