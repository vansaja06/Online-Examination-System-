import express from 'express';

const router = express.Router();

import {
  saveHistory,
  getHistorySiswa,
} from '../controllers/historyController.js';

router.post('/save', saveHistory);

router.get(
  '/siswa/:id',
  getHistorySiswa,
);

export default router;