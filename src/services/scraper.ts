import axios from 'axios';
import * as cheerio from 'cheerio';

export const scrapeUrl = async (url: string) => {
  try {
    const { data } = await axios.get(url);
    const $ = cheerio.load(data);

    const title = $('title').text();
    const description = $('meta[name="description"]').attr('content') || "";
    
    // Sayfadaki ana metni basitçe çekelim
    const bodyText = $('p').text().substring(0, 1000); 

    return { title, description, bodyText };
  } catch (error) {
    console.error("Scraping hatası:", error);
    return null;
  }
};