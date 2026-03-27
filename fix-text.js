const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'src');

const files = [
  'app/page.tsx',
  'app/login/page.tsx',
  'app/register/page.tsx',
  'app/dashboard/page.tsx',
  'app/menu/[slug]/menu-client.tsx',
  'app/menu/[slug]/page.tsx',
  'app/layout.tsx',
];

files.forEach(f => {
  const fp = path.join(dir, f);
  if (!fs.existsSync(fp)) { console.log('SKIP:', f); return; }
  let c = fs.readFileSync(fp, 'utf8');
  const before = c.length;

  // Fix \é \è \ê \ë \à \â \ô \ù \û \ç \î \ï and other accented chars with stray backslash
  const chars = 'éèêëàâôùûçîïÉÈÊËÀÂÔÙÛÇÎÏ—•©®™°…½¼¾×÷±²³µ¶';
  for (const ch of chars) {
    c = c.split('\\' + ch).join(ch);
  }

  // Fix Arabic chars with stray backslash
  // Match \X where X is an Arabic character (U+0600-U+06FF)
  c = c.replace(/\\([\u0600-\u06FF])/g, '$1');

  // Fix emoji with stray backslash like \⚠\️ \❤\️
  c = c.replace(/\\([\u2600-\u27FF\u2B50-\u2BFF\uFE00-\uFE0F])/g, '$1');
  // Extended emoji ranges
  c = c.replace(/\\(\u26a0)/g, '$1');
  c = c.replace(/\\(\ufe0f)/g, '$1');
  c = c.replace(/\\(\u2764)/g, '$1');

  // Fix non-breaking space \  (backslash + nbsp)
  c = c.split('\\\u00a0').join('\u00a0');
  // Also fix "\ " (backslash + regular space that should be nbsp)
  // Only in specific known patterns like "100\ %" or "8\ 00+"
  c = c.replace(/(\d)\\ (%|0)/g, '$1\u00a0$2');

  if (c.length !== before || c !== fs.readFileSync(fp, 'utf8')) {
    fs.writeFileSync(fp, c);
    console.log('FIXED:', f);
  } else {
    console.log('OK:', f);
  }
});

console.log('DONE');
