import express from 'express';

const router = express.Router();

import {
  createClass,
  joinClass,
  getDetailClass,
  getClassByGuru,
  deleteClass,
  getClassBySiswa,
} from '../controllers/classController.js';

router.post(
  '/create-class',
  createClass,
);

router.post(
  '/join-class',
  joinClass,
);


router.get(
  '/detail/:id',
  getDetailClass,
);

router.get(
  '/classes/:guruId',
  getClassByGuru,
);

router.get(
  '/siswa/:userId',
  getClassBySiswa,
);

router.delete(
  '/delete-class/:id',
  deleteClass,
);

export default router;