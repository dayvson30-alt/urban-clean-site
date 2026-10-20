// node tools/social/set-photos.js  -> grava o campo photo: nos posts (mapa abaixo) em tools/social/posts.js
// Fotos geradas no Gemini (tools/social/gemini-scenes.js). Ilustrativas: nunca usar como antes/depois.
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, 'posts.js');
const map = {
  'tip-microwave-en': 'microwave.jpg',
  'price-weekly-en': 'kitchen-wipe.jpg', 'price-monthly-es': 'kitchen-wipe.jpg',
  'myth-bleach-en': 'supplies.jpg', 'myth-more-en': 'supplies.jpg', 'tip-disinfect-es': 'supplies.jpg',
  'svc-turnover-en': 'turnover-bed.jpg', 'tip-mattress-es': 'turnover-bed.jpg',
  'tip-tracks-en': 'lanai-door.jpg', 'tip-microfiber-en': 'lanai-door.jpg',
  'trust-languages-es': 'greeting.jpg', 'trust-steps-en': 'greeting.jpg',
  'tip-fan-en': 'fan.jpg', 'tip-topdown-en': 'fan.jpg',
  'offer-60-en': 'living-room.jpg', 'svc-onetime-en': 'living-room.jpg',
  'tip-closet-es': 'closet.jpg',
  'svc-deep-en': 'baseboards.jpg', 'trust-checklist-en': 'baseboards.jpg',
  'tip-showerhead-en': 'shower.jpg',
  'pets-safe-es': 'pet.jpg',
  'geo-reunion-en': 'community.jpg',
  'svc-moveout-es': 'moveout.jpg',
  'tip-dishwasher-en': 'dishwasher.jpg',
  'tip-fridge-es': 'fridge.jpg',
  'tip-ac-vents-en': 'ac-vent.jpg',
};
let s = fs.readFileSync(file, 'utf8');
let n = 0;
for (const [slug, photo] of Object.entries(map)) {
  if (!fs.existsSync(path.join(__dirname, 'photos', photo))) continue; // foto ainda nao gerada
  const re = new RegExp(String.raw`(\{ slug: '${slug}', kind: '[\w-]+', type: '\w+',)( photo: '[^']+',)?`);
  if (!re.test(s)) throw new Error('nao achou ' + slug);
  s = s.replace(re, `$1 photo: '${photo}',`);
  n++;
}
fs.writeFileSync(file, s);
console.log('posts com foto:', n, 'de', Object.keys(map).length);
