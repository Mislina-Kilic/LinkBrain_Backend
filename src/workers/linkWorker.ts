import { Worker } from 'bullmq';
import { scrapeUrl } from '../services/scraper.js';
import { PrismaClient } from '@prisma/client';


const prisma = new PrismaClient();

const worker = new Worker('link-queue', async (job) => {
  const { linkId, url } = job.data;
  console.log(`🔍 İşleniyor: ${url}`);

  try {
    await prisma.link.update({
      where: { id: linkId },
      data: { status: 'PROCESSING' }
    });

    const scrapedData = await scrapeUrl(url);

    if (scrapedData) {
      await prisma.link.update({
        where: { id: linkId },
        data: {
          title: scrapedData.title,
          content: scrapedData.bodyText,
          status: 'COMPLETED'
        }
      });
      console.log(`✅ Başarıyla tamamlandı: ${scrapedData.title}`);
    }
  } catch (error) {
    console.error(`❌ Hata oluştu (Job ID: ${job.id}):`, error);
    await prisma.link.update({
      where: { id: linkId },
      data: { status: 'FAILED' }
    });
  }
}, {
  connection: { host: 'localhost', port: 6379 } 
});

export default worker;