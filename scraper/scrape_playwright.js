const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  console.log('Navigating to Arogga...');
  await page.goto('https://www.arogga.com/category/medicine/6322/medicine', { waitUntil: 'networkidle' });

  console.log('Extracting product URLs from DOM...');
  const domProducts = await page.evaluate(() => {
    const products = [];
    document.querySelectorAll('a[href*="/product/"]').forEach(el => {
       const url = el.href;
       const text = el.innerText;
       // Filter valid product links that have price/discount info to avoid duplicate empty links
       if (text && url.includes('-') && text.includes('৳')) {
           products.push({ url });
       }
    });
    return products;
  });
  
  // Remove duplicate URLs
  const uniqueUrls = [...new Set(domProducts.map(p => p.url))];
  console.log(`Found ${uniqueUrls.length} unique products. Scraping details for the first 10...`);
  
  const results = [];
  
  for (let i = 0; i < Math.min(uniqueUrls.length, 10); i++) {
     const url = uniqueUrls[i];
     console.log(`Scraping ${url}...`);
     try {
       await page.goto(url, { waitUntil: 'networkidle' });
       
       const productInfo = await page.evaluate(() => {
          const data = {};
          
          // Medicine Name
          const titleEl = document.querySelector('h1');
          data['Medicine Name'] = titleEl ? titleEl.innerText.trim() : '';
          
          // Variant, Generic Name, Brand Name (Manufacturer) are usually in a table or list
          // Arogga usually puts these in elements with specific labels
          const labels = document.querySelectorAll('div, span, th, td');
          labels.forEach(el => {
             const text = el.innerText.trim();
             if (text.toLowerCase() === 'generic name' || text.toLowerCase() === 'generic') {
                 data['Generic Name'] = el.nextElementSibling ? el.nextElementSibling.innerText.trim() : '';
             }
             if (text.toLowerCase() === 'manufacturer' || text.toLowerCase() === 'brand') {
                 data['Brand Name'] = el.nextElementSibling ? el.nextElementSibling.innerText.trim() : '';
             }
             if (text.toLowerCase() === 'unit' || text.toLowerCase() === 'form') {
                 data['Medicine Variant'] = el.nextElementSibling ? el.nextElementSibling.innerText.trim() : '';
             }
          });
          
          // Try to extract Variant from title if not found (e.g. "Tablet", "Capsule")
          if (!data['Medicine Variant'] && data['Medicine Name']) {
             const lowerTitle = data['Medicine Name'].toLowerCase();
             if (lowerTitle.includes('tablet')) data['Medicine Variant'] = 'Tablet';
             else if (lowerTitle.includes('capsule')) data['Medicine Variant'] = 'Capsule';
             else if (lowerTitle.includes('syrup')) data['Medicine Variant'] = 'Syrup';
             else if (lowerTitle.includes('suppository')) data['Medicine Variant'] = 'Suppository';
             else if (lowerTitle.includes('suspension')) data['Medicine Variant'] = 'Suspension';
          }
          
          // Price Per Unit
          // Arogga displays price like "৳ 12"
          const priceEls = document.querySelectorAll('*');
          for (let p of priceEls) {
              if (p.innerText && p.innerText.includes('৳') && p.tagName.match(/^H[1-6]$|DIV|SPAN/)) {
                  // Usually the price is prominent, maybe a large font or specific class
                  // We'll just grab the first match that looks like a clean price
                  const match = p.innerText.match(/৳\s*([\d,\.]+)/);
                  if (match && !data['Price Per Unit']) {
                      data['Price Per Unit'] = match[0];
                  }
              }
          }
          
          // Generic name fallback using links
          if (!data['Generic Name']) {
             const genLink = document.querySelector('a[href*="/generic/"]');
             if (genLink) data['Generic Name'] = genLink.innerText.trim();
          }
          
          // Brand Name fallback using links
          if (!data['Brand Name']) {
             const brandLink = document.querySelector('a[href*="/brand/"]');
             if (brandLink) data['Brand Name'] = brandLink.innerText.trim();
          }

          return data;
       });
       
       results.push(productInfo);
     } catch (err) {
       console.error(`Failed to scrape ${url}:`, err.message);
     }
  }

  fs.writeFileSync('medicines.json', JSON.stringify(results, null, 2));
  console.log('Successfully saved data to medicines.json');
  
  await browser.close();
})();
