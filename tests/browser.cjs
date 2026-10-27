const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const browser = await chromium.launch({headless:true,channel:"chrome"});
 const context = await browser.newContext({viewport:{width:1440,height:1000},permissions:['clipboard-read','clipboard-write']});
 const page = await context.newPage(); const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 await page.goto(process.env.TEST_URL || 'http://localhost:8768');
 await page.waitForFunction(()=>window.VPG && !document.querySelector('#results').hidden);
 assert.equal(await page.locator('[role=tab]').count(),4);
 await page.locator('label[for=m-h3]').click();
 let out=await page.evaluate(()=>VPG.generate()); assert.equal(out.models[0],'h3');
 assert.match(out.per.h3.prompts[0],/^integrated_multimodal_description: \[Shot 1\]/);
 await page.locator('label[for=mode-i2v]').click();
 out=await page.evaluate(()=>VPG.generate()); assert.match(out.per.h3.prompts[0],/0.00 seconds.*<Picture 1>/);
 await page.locator('label[for=workflow-auto]').click();
 await page.locator('#subject').fill('a red fox');
 await page.locator('#action').fill('');await page.locator('#scene').fill('');
 out=await page.evaluate(()=>VPG.generate());assert.match(out.inp.scene,/woodland/);assert.match(out.inp.action,/pauses/);
 assert.equal(await page.locator('#creativeControls').isVisible(),false);
 await page.locator('#action').fill('leaps across a stream');await page.locator('#scene').fill('a forest at sunrise');
 await page.locator('#soundscape').fill('silence');await page.locator('#music').fill('slow piano');
 out=await page.evaluate(()=>VPG.generate());assert.equal(out.inp.action,'leaps across a stream');assert.equal(out.inp.light,'dawn');
 assert.match(out.per.h3.prompts[0],/overall_soundscape: N\/A/);assert.match(out.per.h3.prompts[0],/non_diegetic_music: slow piano/);
 await page.locator('button[type=submit]').click();
 await page.reload();out=await page.evaluate(()=>VPG.generate());assert.equal(out.raw.workflow,'auto');assert.equal(out.raw.subject,'a red fox');
 await page.locator('#dialogue').fill('We finally made it.');
 await page.locator('summary').click();
 await page.locator('#h3Var').selectOption('full');await page.locator('#h3Res').selectOption('2k');
 out=await page.evaluate(()=>VPG.generate());
 assert.match(out.per.h3.prompts[0], /<d>\[English\] We finally made it\.<\/d>/);
 assert.ok(out.per.h3.prompts.slice(1).every(p=>!p.includes('We finally made it.')));
 assert.match(JSON.stringify(out.per.h3.settings.rows), /2K/);
 await page.reload();out=await page.evaluate(()=>VPG.generate());assert.equal(out.inp.h3Res,'2k');assert.equal(out.inp.h3Var,'full');
 assert.match(await page.locator('#editKit').innerText(), /We finally made it/);
 await page.locator('label[for=m-all]').click();
 for (const model of ['wan','ltx','hy','h3']) { await page.locator('#tab-'+model).click(); assert.equal(await page.locator('#panel-'+model).isVisible(),true); }
 await page.locator('label[for=workflow-manual]').click();assert.equal(await page.locator('#creativeControls').isVisible(),true);
 await page.locator('label[for=m-h3]').click();await page.locator('[data-copyall=h3]').click();
 assert.match(await page.evaluate(()=>navigator.clipboard.readText()),/integrated_multimodal_description/);
 await page.setViewportSize({width:390,height:844});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.deepEqual(errors,[]);
 await page.screenshot({path:'screens/h3-mobile.png',fullPage:true});
 console.log('PASS: four models, H3 T2VA/I2VA, automatic completion, explicit detail preservation, sound/music, reload/history, tabs, manual mode, clipboard, mobile width, no browser errors');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});


