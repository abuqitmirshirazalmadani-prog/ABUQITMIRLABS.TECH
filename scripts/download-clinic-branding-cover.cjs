const fs = require('fs');
const path = require('path');

async function downloadAndSave(imageUrl, outputFilename) {
  const outputPath = path.join(__dirname, '../public/images/blog-covers', outputFilename);
  const distOutputPath = path.join(__dirname, '../dist/images/blog-covers', outputFilename);

  console.log('Downloading image from:', imageUrl);
  const res = await fetch(imageUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
  });
  if (!res.ok) throw new Error(`Failed to fetch ${imageUrl}: ${res.statusText}`);
  const buffer = Buffer.from(await res.arrayBuffer());

  let sharp;
  try {
    sharp = require('sharp');
  } catch (e) {
    console.log('sharp not available, writing buffer directly');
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

downloadAndSave(
  'https://i.postimg.cc/HnNQCqDt/Gemini-Generated-Image-w87pliw87pliw87p.jpg',
  'clinic-branding-pakistan.webp'
).catch(err => {
  console.error('Error downloading cover:', err);
  process.exit(1);
});
