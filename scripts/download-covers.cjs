const fs = require('fs');
const path = require('path');

async function fetchWithRetry(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      });
      if (res.ok) return res;
    } catch (err) {
      console.log(`Attempt ${i + 1} failed for ${url}: ${err.message}`);
      if (i === retries - 1) throw err;
      await new Promise(r => setTimeout(r, 2000));
    }
  }
  throw new Error(`Failed to fetch ${url} after ${retries} attempts`);
}

async function downloadAndSave(imageUrl, outputFilename) {
  const outputPath = path.join(__dirname, '../public/images/blog-covers', outputFilename);
  const distOutputPath = path.join(__dirname, '../dist/images/blog-covers', outputFilename);

  console.log('Downloading image from:', imageUrl);
  const res = await fetchWithRetry(imageUrl);
  const buffer = Buffer.from(await res.arrayBuffer());

  let sharp;
  try {
    sharp = require('sharp');
  } catch (e) {
    console.log('sharp not available, writing buffer directly as webp');
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  if (sharp) {
    await sharp(buffer)
      .webp({ quality: 85 })
      .toFile(outputPath);
  } else {
    fs.writeFileSync(outputPath, buffer);
  }

  fs.mkdirSync(path.dirname(distOutputPath), { recursive: true });
  fs.copyFileSync(outputPath, distOutputPath);

  console.log('Successfully saved cover image to:', outputPath);
}

async function main() {
  await downloadAndSave(
    'https://i.postimg.cc/gkqckKrS/Technical-SEO-Audit-for-Pakistani-B2B-Sites.jpg',
    'technical-seo-audit-pakistan.webp'
  );
  await downloadAndSave(
    'https://i.postimg.cc/T11jYPJc/USP-vs-Positioning-Small-Business-Branding.png',
    'usp-vs-brand-positioning.webp'
  );
}

main().catch(err => {
  console.error('Error downloading covers:', err);
  process.exit(1);
});
