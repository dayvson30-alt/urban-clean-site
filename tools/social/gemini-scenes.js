// Cenas p/ gerar no Gemini (app web, via dev-browser no Chrome de automacao logado).
// node tools/social/gemini-scenes.js <nome1,nome2,...>  -> imprime o script dev-browser p/ esse lote
// Saida do dev-browser: linhas "IMG:<nome>:data:image/jpeg;base64,..." -> tools/social/save-gemini.js grava em photos/
const BASE = 'Create a photorealistic image, landscape 4:3. Advertising photo for a residential cleaning company in Central Florida. No logos, no text, no brand labels on bottles or appliances. 35mm photo, natural window light, realistic skin, hands and fabric, bright clean airy colors.';
const PRO = 'a friendly professional house cleaner in a plain navy blue polo shirt with no logo and light blue gloves';
const scenes = {
  'microwave': `Close-up of ${PRO} wiping the clean white interior of an open microwave in a bright modern kitchen; a small glass bowl with lemon slices and water sits inside. Shallow depth of field.`,
  'kitchen-wipe': `${PRO} wiping a white quartz kitchen island with a blue microfiber cloth in a bright, tidy open-plan Florida home kitchen. Sunlight through windows, plants, everything spotless.`,
  'supplies': 'A neat cleaning caddy on a white kitchen counter with plain unlabeled spray bottles, folded microfiber cloths in blue and gray, a scrub brush and rubber gloves. Bright, minimal, product-style still life.',
  'turnover-bed': `${PRO} smoothing crisp white hotel-style sheets and fluffy pillows on a king bed in a bright Florida vacation home bedroom; fresh folded towels at the foot of the bed.`,
  'lanai-door': `${PRO} cleaning the glass of a large sliding door that opens to a screened pool lanai with palm trees in a Florida vacation home. Sparkling glass, sunny day.`,
  'greeting': `${PRO} smiling and greeting a homeowner at the front door of a Central Florida stucco house with palm trees, holding a cleaning caddy. Warm, trustworthy mood, daytime.`,
  'fan': `${PRO} on a small step ladder dusting a white ceiling fan blade with a microfiber duster in a bright living room with high ceilings.`,
  'living-room': 'A spotless, bright living room of a Florida vacation home: light gray sofa with fluffy pillows, glass coffee table, gleaming tile floor, sliding doors to a pool lanai, palm trees outside. Fresh, just-cleaned look, nobody in the frame.',
  'closet': 'A tidy walk-in closet in a Florida home with clothes hanging neatly on matching wooden hangers, a small white dehumidifier on the floor, open door letting in light. Clean, organized, fresh.',
  'baseboards': `${PRO} kneeling and wiping a white baseboard and door frame with a microfiber cloth in a bright hallway with tile floor. Detail-oriented deep cleaning.`,
  'shower': `${PRO} scrubbing the glass panel of a modern walk-in shower with chrome rain shower head, white tiles, sparkling clean bathroom.`,
  'pet': `A happy golden retriever lying on a freshly mopped light wood floor in a bright living room while ${PRO} mops in the background, out of focus.`,
  'community': 'Aerial drone photo of an upscale Central Florida resort community: vacation homes with tile roofs and private screened pools, a golf course, lakes and palm-lined curving streets. Bright sunny day.',
  'moveout': `${PRO} mopping the tile floor of an empty, freshly vacated bright room in a Florida house, a few moving boxes stacked by the door, sunlight on the floor.`,
  'dishwasher': `Close-up of hands in light blue gloves pulling out and rinsing the filter of an open stainless dishwasher in a bright kitchen. Clean, practical.`,
  'fridge': 'Interior of an open, spotless refrigerator with clear glass shelves, neatly arranged fresh vegetables, fruit and glass containers, white light, a hand in a light blue glove wiping a shelf. No brand labels.',
  'ac-vent': `${PRO} on a step ladder wiping a white ceiling air-conditioning vent with a microfiber cloth in a bright Florida home hallway.`,
};
module.exports = { scenes };
if (require.main === module) {
  const names = (process.argv[2] || '').split(',').filter(Boolean);
  for (const n of names) if (!scenes[n]) throw new Error('cena desconhecida ' + n);
  const jobs = names.map(n => ({ n, p: `${BASE} ${scenes[n]}` }));
  process.stdout.write(`const jobs = ${JSON.stringify(jobs)};
const page = await browser.getPage("gemini");
for (const j of jobs) {
  await page.goto("https://gemini.google.com/app", { waitUntil: "commit", timeout: 30000 });
  await page.waitForTimeout(6000);
  const box = page.locator('rich-textarea .ql-editor, div[contenteditable="true"]').first();
  await box.click(); await box.fill(j.p); await page.waitForTimeout(400); await page.keyboard.press('Enter');
  let data = null;
  for (let i = 0; i < 40 && !data; i++) {
    await page.waitForTimeout(5000);
    data = await page.evaluate(() => {
      const imgs = [...document.querySelectorAll('model-response img')].filter(i => i.src.startsWith('blob:') && i.complete && i.naturalWidth > 300);
      if (!imgs.length) return null;
      const i = imgs[imgs.length - 1];
      const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight;
      c.getContext('2d').drawImage(i, 0, 0);
      return c.toDataURL('image/jpeg', 0.95);
    });
  }
  if (!data) {
    const msg = await page.evaluate(() => { const r = [...document.querySelectorAll('model-response')].pop(); return r ? r.innerText.slice(0, 200).replace(/\\n+/g, ' ') : 'sem resposta'; });
    console.log('FAIL:' + j.n + ':' + msg);
  } else console.log('IMG:' + j.n + ':' + data);
}
`);
}
