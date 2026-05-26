import express from 'express';

const router = express.Router();

import {
  createExam,
  getExamByClass,
  closeExam,
  deleteExam,
  getExamStatistics,
} from '../controllers/examController.js';

router.post(
  '/create',
  createExam,
);

router.get(
  '/kelas/:kelasId',
  getExamByClass,
);

router.put(
  '/close/:id',
  closeExam,
);

router.delete(
  '/delete/:id',
  deleteExam,
);

router.get(
  '/statistics/:examId',
  getExamStatistics,
);

export default router;