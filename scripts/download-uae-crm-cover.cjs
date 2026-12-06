const fs = require('fs');
const path = require('path');

async function main() {
  const imageUrl = 'https://i.postimg.cc/522fd2Rg/UAE-Real-Estate-CRM-Automation-Dashboard.png';
  const outputPath = path.join(__dirname, '../public/images/blog-covers/uae-real-estate-crm-automation.webp');
  const distOutputPath = path.join(__dirname, '../dist/images/blog-covers/uae-real-estate-crm-automation.webp');

  console.log('Downloading image from:', imageUrl);
  const res = await fetch(imageUrl);
  if (!res.ok) {
    throw new Error(`Failed to fetch image: ${res.status} ${res.statusText}`);
  }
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

  // Ensure dist directory exists
  fs.mkdirSync(path.dirname(distOutputPath), { recursive: true });
  fs.copyFileSync(outputPath, distOutputPath);

  console.log('Successfully saved cover image to:', outputPath);
}

main().catch(err => {
  console.error('Error downloading cover image:', err);
  process.exit(1);
});
