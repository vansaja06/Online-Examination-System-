import express from 'express';

import multer from 'multer';

import fs from 'fs';

import cloudinary
from '../config/cloudinary.js';

const router = express.Router();

const upload = multer({
  dest: 'uploads/',
});

router.post(
  '/image',

  upload.single('image'),

  async (req, res) => {

    try {

      const result =
        await cloudinary.uploader.upload(
          req.file.path,
        );

      fs.unlinkSync(req.file.path);

      res.json({
        imageUrl:
          result.secure_url,
      });

    } catch (err) {

      res.status(500).json({
        message: err.message,
      });
    }
  },
);

export default router;