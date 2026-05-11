const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');

async function scrape() {
  try {
    const { data } = await axios.get('https://www.arogga.com/category/medicine/6322/medicine', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });

    const $ = cheerio.load(data);
    const medicines = [];

    // Let's print out the script tags to see if there's any NEXT_DATA or similar state object
    let foundJson = false;
    $('script').each((i, el) => {
      const html = $(el).html();
      if (html && html.includes('__NEXT_DATA__')) {
        foundJson = true;
        const jsonStr = html.split('__NEXT_DATA__ = ')[1].split('module={}')[0].trim().replace(/;$/, '');
        const jsonData = JSON.parse(jsonStr);
        // We can inspect the JSON later
        fs.writeFileSync('raw_data.json', JSON.stringify(jsonData, null, 2));
        console.log('Saved __NEXT_DATA__ to raw_data.json');
      }
    });

    if (!foundJson) {
        console.log('No __NEXT_DATA__ found. Trying to parse HTML...');
        // Fallback: try parsing some product blocks if we can identify them.
        fs.writeFileSync('page.html', data);
        console.log('Saved raw HTML to page.html for inspection.');
    }

  } catch (error) {
    console.error('Error fetching page:', error.message);
  }
}

scrape();
