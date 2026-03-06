import { Router } from 'express';
import { createLink, getLinks } from './linkController.js';

const router = Router();

// Araya giren başka hiçbir kelime veya fonksiyon olmamalı!
router.get('/', getLinks);
router.post('/', createLink); 

export default router;