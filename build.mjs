import fs from 'node:fs';
import Diagram from './diagram.js';
const read=file=>fs.readFileSync(new URL('./'+file,import.meta.url),'utf8').trim();
const icon='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="M2 25 20 35 38 25v6L20 40 2 31Z" fill="#343bbd"/><path d="M2 15 20 25 38 15v6L20 31 2 21Z" fill="#6477ff"/><path d="M2 10 20 1 38 10 20 20Z" fill="#5261ef"/><path d="M20 1 38 10 20 20Z" fill="#8aaaff"/></svg>';
const html=`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#111831">
<title>LayerLab · Deep Learning Visualizer</title>
<meta name="description" content="Work through neural networks visually with editable examples, step-by-step math and practice problems.">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(icon)}">
<style>
${read('styles.css')}
</style>
</head>
<body>
<a href="#workspace" class="skip">Skip to experiment</a>
<header>
  <div class="wrap top">
    <div class="brand">${icon}<strong>Layer<span>Lab</span></strong><span class="tagline">Deep Learning Visualizer</span></div>
    <div class="row actions"><button class="icon" id="theme" aria-label="Switch theme"></button><button class="primary" id="practice"></button></div>
  </div>
  <nav class="wrap" aria-label="Experiments"></nav>
</header>
<main class="wrap" id="workspace" tabindex="-1"><noscript>This lab uses JavaScript to calculate and draw the examples. Enable it in your browser to start.</noscript></main>
<footer class="wrap"><span>LayerLab <i>·</i> v1.0</span><button id="about">About &amp; references</button></footer>
<dialog id="dialog" aria-labelledby="dialogTitle"></dialog>
<script>
'use strict';
${['models.js','diagram.js','practice.js','app.js'].map(read).join('\n')}
</script>
</body>
</html>
`;
for (const [file,data] of [['index.html',html],['architecture.svg',Diagram.map(1,1000,false,true)+'\n']]) {
  const path=new URL('./'+file,import.meta.url);
  if(process.argv.includes('--check')){
    if(fs.readFileSync(path,'utf8')!==data) throw Error('Stale '+file+'. Run node build.mjs.');
  } else fs.writeFileSync(path,data);
}
