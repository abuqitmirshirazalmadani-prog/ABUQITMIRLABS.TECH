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

async function main() {
  const imageUrl = 'https://i.postimg.cc/QMRSBRN2/Brand-Experience-Checklist-for-Delivery-Businesses.png';
  const outputFilename = 'brand-experience-checklist-cod-delivery.webp';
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
  if (fs.existsSync(outputPath)) {
    fs.copyFileSync(outputPath, distOutputPath);
  }

  console.log('Successfully saved cover image to:', outputPath);
}

main().catch(err => {
  console.error('Error downloading COD cover:', err);
  process.exit(1);
});
