import express from 'express';
import Exam from '../models/Exam.js';

const router = express.Router();

// ========================
// CREATE EXAM
// ========================
router.post('/create', async (req, res) => {
  try {
    const {
      kelasId,
      judul,
      tanggal,
      waktu,
      durasi,
      jumlahSoal,
      soal,
      guruNama,
    } = req.body;

    const exam = await Exam.create({
      kelasId,
      judul,
      tanggal,
      waktu,
      durasi,
      jumlahSoal,
      soal,

      guru: {
        nama: guruNama,
      },

      selesai: 0,
      dikerjakan: 0,
      belum: 0,
      ditutup: false,
    });

    res.status(201).json({
      success: true,
      message: 'Ujian berhasil dibuat',
      exam,
    });
  } catch (err) {
    console.log('ERROR CREATE EXAM:', err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});
// ========================
// GET EXAM BERDASARKAN KELAS
// ========================
router.get('/kelas/:kelasId', async (req, res) => {
  try {
    const exams = await Exam.find({
      kelasId: req.params.kelasId,
    }).sort({ createdAt: -1 });

    res.status(200).json(exams);
  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

// ========================
// TUTUP UJIAN
// ========================
router.put('/close/:id', async (req, res) => {
  try {
    const exam = await Exam.findByIdAndUpdate(
      req.params.id,
      { ditutup: true },
      { new: true },
    );

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Ujian tidak ditemukan',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Ujian berhasil ditutup',
      exam,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

// ========================
// DELETE UJIAN
// ========================
router.delete('/delete/:id', async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Ujian tidak ditemukan',
      });
    }

    if (!exam.ditutup) {
      return res.status(400).json({
        success: false,
        message: 'Ujian harus ditutup dulu sebelum dihapus',
      });
    }

    await Exam.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Ujian berhasil dihapus',
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

export default router;
