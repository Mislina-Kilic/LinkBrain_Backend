import type { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { analyzeLink } from '../utils/aiHandler.js';
import { error } from 'console';

const prisma = new PrismaClient();
//const linkQueue = new Queue('link-queue', {
  //connection: { host: 'localhost', port: 6379 }
//});

export const createLink = async (req: Request, res: Response) => {
  try {
    const { url } = req.body;
    
    console.log("-> 1. İstek geldi, URL:", url);

    if (!url) {
      return res.status(400).json({ error: "Lütfen bir URL gönderin!" });
    }

    console.log("-> 2. AI Handler çağrılıyor...");
    const aiData = await analyzeLink(url);
    
    console.log("-> 3. AI'dan veri geldi, Veritabanına yazılıyor...");

    const newLink = await prisma.link.create({
      data: {
        url: url,
        title: aiData.title || "Başlıksız",
        summary: aiData.summary || "Özet bulunamadı",
        tags: Array.isArray(aiData.tags) ? aiData.tags.join(', ') : "genel"
      }
    });

    res.status(201).json(newLink);
  } catch (error) {
    console.error("Hata oluştu:", error);
    res.status(500).json({ error: "Link eklenirken bir hata oluştu!" });
  }
};

export const getLinks = async (req: Request, res: Response)=>{
  try{
    const allLinks = await prisma.link.findMany({
      orderBy: { createdAt: 'desc'}
    });
    res.json(allLinks);
  }catch (error){
    res.status(500).json({ error: "Veriler çekilirken bir hata oluştu!"});
  }
};