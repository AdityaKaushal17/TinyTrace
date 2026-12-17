// Verify the real MP4 in Chromium and render its native SVG cover.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const root=resolve(import.meta.dirname,'..');
process.env.PLAYWRIGHT_BROWSERS_PATH ||= resolve(root,'.tools/pw-browsers');
const {chromium}=await import('@playwright/test');
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1600,height:900}});
 await page.goto(pathToFileURL(resolve(root,'docs/demo/cover.svg')).href);
 await page.screenshot({path:resolve(root,'docs/demo/cover.png')});
 const mp4=pathToFileURL(resolve(root,'docs/demo/TinyTrace-demo.mp4')).href;
 const player=resolve(root,'.cache/demo/player.html');
 writeFileSync(player,`<!doctype html><meta charset="utf-8"><title>TinyTrace demo playback check</title><style>html,body{margin:0;background:#121217}video{width:100vw;height:100vh;object-fit:contain}</style><video src="${mp4}" muted preload="auto"></video>`);
 await page.goto(pathToFileURL(player).href);
 await page.waitForFunction(()=>document.querySelector('video').readyState>=2);
 const duration=await page.locator('video').evaluate(video=>video.duration);assert.ok(duration>=60&&duration<=75.1);
 await page.locator('video').evaluate(video=>video.play());
 await page.waitForFunction(()=>document.querySelector('video').currentTime>1);
 await page.locator('video').evaluate(video=>video.pause());
 mkdirSync(resolve(root,'docs/screenshots'),{recursive:true});
 for(const [second,name]of [[20,'demo-duplicate'],[46,'demo-onyx'],[61,'demo-regression'],[73,'demo-public-site']]){
  await page.locator('video').evaluate((video,second)=>new Promise((resolve,reject)=>{video.onseeked=()=>resolve();video.onerror=()=>reject(Error('video decode error'));video.currentTime=second;}),second);
  await page.screenshot({path:resolve(root,'docs/screenshots',name+'.png')});
 }
 const info=await page.locator('video').evaluate(video=>({duration:video.duration,width:video.videoWidth,height:video.videoHeight,error:video.error?.message||null,decodedFrames:video.getVideoPlaybackQuality().totalVideoFrames}));
 assert.equal(info.error,null);assert.ok(info.decodedFrames>0);assert.equal(info.width,1920);assert.equal(info.height,1080);
 const file=resolve(root,'docs/demo/recording.json'),record=JSON.parse(readFileSync(file));
 record.playbackVerification={checkedAt:new Date().toISOString(),browser:await browser.version(),played:true,seekedSeconds:[20,46,61,73],...info};
 writeFileSync(file,JSON.stringify(record,null,2)+'\n');console.log(JSON.stringify(record.playbackVerification,null,2));
}finally{await browser.close();}
