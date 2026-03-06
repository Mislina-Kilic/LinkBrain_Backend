import express, { Request, Response } from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import linkRoutes from './api/link.Routes.js';

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json()); 


app.use('/api/links', linkRoutes);




const PORT = 3005;
app.listen(PORT, () => {
  console.log(`🚀 LinkBrain Sunucusu ${PORT} portunda başarıyla ateşlendi!`);
  console.log(`Test için: http://localhost:${PORT}/api/links`);
});