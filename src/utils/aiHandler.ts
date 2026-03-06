import axios from "axios";
import * as cheerio from 'cheerio';
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export const analyzeLink = async (url: string) => {
  try {
    console.log(">>> ANALİZ BAŞLADI: ", url);

    const { data: html } = await axios.get(url, { timeout: 7000 });
    
    console.log("2. HTML çekildi, temizleniyor...");
    const $ = cheerio.load(html);

    $('script, style, nav, footer, iframe, ads').remove();
    const pageTitle = $('title').text() || "Başlıksız Sayfa";
    const textContent = $('body').text().replace(/\s+/g, ' ').trim().slice(0, 2000);

    console.log("3. Gemini'ye veri gönderiliyor...");
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    // Tırnak hatası düzeltildi
    const aiPrompt = `
      Aşağıdaki içeriği analiz et ve SADECE JSON formatında cevap ver. 
      Markdown işaretleri kullanma.
      {
        "title": "${pageTitle}",
        "summary": "İçeriğin 2 cümlelik özeti",
        "tags": ["etiket1", "etiket2", "etiket3"]
      }
      İçerik: ${textContent}`;

    const result = await model.generateContent(aiPrompt);
    const response = await result.response;
    const text = response.text();
    
    console.log("4. Gemini'den cevap geldi!");

    const cleanJson = text.replace(/```json|```/g, "").trim();
    
    return JSON.parse(cleanJson);

  } catch (error: any) {
    console.error("!!! AI HANDLER HATASI:", error.message);
    return {
      title: "Analiz Edilemedi",
      summary: "Bu linkin içeriğine ulaşılamadı veya AI yanıt vermedi.",
      tags: ["hata"]
    };
  }
};