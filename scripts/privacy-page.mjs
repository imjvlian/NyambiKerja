import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { sections, supportEmail } from '../src/utils/privacy.ts';

// Export only the app's public privacy notice. No client bundle or environment variables.
const folder = '.expo/tmp/privacy-alpha';
mkdirSync(folder, { recursive: true });
if (readdirSync(folder).some(name => name !== 'index.html')) throw Error('Unexpected deployment files');
const icon = readFileSync('assets/favicon.png').toString('base64');
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>Kebijakan Privasi · Nyambi Kerja</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#f4f7fb;color:#14213a;font:1rem/1.7 system-ui,sans-serif}
main{max-width:48rem;margin:auto;padding:clamp(1rem,4vw,2.5rem)}
header{padding:2rem;background:#0b1831;color:white;border-radius:1.5rem}
strong,h2{display:flex;align-items:center;gap:.75rem}
img{border-radius:.7rem}
h1{font-size:clamp(1.65rem,6vw,2.6rem);line-height:1.16;margin:1.7rem 0 .6rem;letter-spacing:-.035em}
time{color:#d3deed;font-size:.9rem}
section{border-bottom:1px solid #ced8e7;padding:1.5rem .5rem}
h2{font-size:1.14rem;line-height:1.4;margin:0}
span{background:#ddfa80;color:#213b0a;border-radius:.55rem;font-size:.85rem;padding:.35rem .6rem}
p{margin:.65rem 0 0;color:#394962}
a{display:inline-block;padding:1rem .5rem;font-weight:bold;color:#395e0b}
@media(prefers-color-scheme:dark){body{background:#050d20;color:#fff}p{color:#ced8e7}section{border-color:#27334a}a{color:#d4ff00}}
</style>
</head>
<body><main id="awal">
<header><strong><img width="40" height="40" alt="" src="data:image/png;base64,${icon}">Nyambi Kerja · Alpha</strong>
<h1>Kebijakan Privasi</h1><time datetime="2026-12-30">Diperbarui 30 Desember 2026</time></header>
${sections.map(({ heading, text }, index) =>
    `<section><h2><span>${String(index + 1).padStart(2, '0')}</span>${escape(heading)}</h2><p>${escape(text).replace(supportEmail, `<a href="mailto:${supportEmail}">${supportEmail}</a>`)}</p></section>`
  ).join('\n')}
<a href="#awal">Kembali ke atas ↑</a>
</main></body></html>`;
writeFileSync(folder + '/index.html', html);
