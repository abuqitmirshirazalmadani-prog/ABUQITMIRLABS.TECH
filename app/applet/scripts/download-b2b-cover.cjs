const fs = require('fs');
const path = require('path');
const https = require('https');

const imageUrl = 'https://i.postimg.cc/7ZLpGM7Y/B2B-Branding-Pakistan-Get-Verified.png';
const webpOutputPath = path.join(__dirname, '../public/images/blog-covers/b2b-branding-pakistan.webp');
const distWebpOutputPath = path.join(__dirname, '../dist/images/blog-covers/b2b-branding-pakistan.webp');

console.log('Downloading B2B branding cover image...');
https.get(imageUrl, (res) => {
  if (res.statusCode !== 200) {
    console.error(`Failed to download: status ${res.statusCode}`);
    process.exit(1);
  }
  const chunks = [];
  res.on('data', (chunk) => chunks.push(chunk));
  res.on('end', async () => {
    const buffer = Buffer.concat(chunks);
    try {
      const sharp = require('sharp');
      const webpBuffer = await sharp(buffer)
        .webp({ quality: 90 })
        .toBuffer();
      
      fs.mkdirSync(path.dirname(webpOutputPath), { recursive: true });
      fs.writeFileSync(webpOutputPath, webpBuffer);
      console.log(`✓ Saved WebP cover to ${webpOutputPath}`);

      fs.mkdirSync(path.dirname(distWebpOutputPath), { recursive: true });
      fs.writeFileSync(distWebpOutputPath, webpBuffer);
      console.log(`✓ Saved WebP cover to ${distWebpOutputPath}`);
    } catch (e) {
      console.error('Error converting image with sharp:', e);
      fs.mkdirSync(path.dirname(webpOutputPath), { recursive: true });
      fs.writeFileSync(webpOutputPath, buffer);
      console.log(`✓ Saved raw buffer to ${webpOutputPath}`);
    }
  });
}).on('error', (err) => {
  console.error('Download error:', err);
  process.exit(1);
});
