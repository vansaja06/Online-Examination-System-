import express from 'express';
import Class from '../models/classModel.js';

const router = express.Router();

const generateKode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';

  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return result.slice(0, 3) + '-' + result.slice(3);
};

// ========================
// CREATE CLASS
// ========================
router.post('/create-class', async (req, res) => {
  try {
    const { mapel, namaKelas, guruId } = req.body;

    const kelas = await Class.create({
      mapel,
      namaKelas,
      guruId,
      kode: generateKode(),
      siswa: [],
    });

    res.json(kelas);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

// ========================
// JOIN CLASS (🔥 INI YANG KAMU BUTUH)
// ========================
router.post('/join-class', async (req, res) => {
  try {
    console.log('BODY MASUK:', req.body);

    const { kode, userId, nama } = req.body;

    const kelas = await Class.findOne({
      kode: kode.toUpperCase(),
    });

    if (!kelas) {
      return res.status(404).json({
        message: 'Kelas tidak ditemukan',
      });
    }

    // FIX siswa undefined
    if (!kelas.siswa) {
      kelas.siswa = [];
    }

    // CEK SUDAH JOIN
    const sudahMasuk = kelas.siswa.some(
      s =>
        s &&
        (
          s.id?.toString() === userId ||
          s._id?.toString() === userId
        ),
    );

    if (sudahMasuk) {
      return res.status(400).json({
        message: 'Sudah join kelas',
      });
    }

    // PUSH SISWA
    kelas.siswa.push({
      id: userId,
      nama: nama || 'Siswa',
    });

    await kelas.save();

    console.log('KELAS SETELAH SAVE:', kelas);

    res.json({
      success: true,
      message: 'Berhasil join',
      kelas,
    });

  } catch (err) {
  console.log('ERROR JOIN FULL:', err);

  res.status(500).json({
    message: err.message,
    error: err,
  });
}
});

// ========================
// DETAIL CLASS
// ========================
router.get('/detail/:id', async (req, res) => {
  try {

    const kelas = await Class.findById(req.params.id);

    if (!kelas) {
      return res.status(404).json({
        message: 'Kelas tidak ditemukan',
      });
    }

    res.json(kelas);

  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

// ========================
// GET CLASS BY GURU
// ========================
router.get('/classes/:guruId', async (req, res) => {
  try {
    const kelas = await Class.find({
      guruId: req.params.guruId,
    });

    res.json(kelas);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

// ========================
// DELETE CLASS
// ========================
router.delete('/delete-class/:id', async (req, res) => {
  try {
    await Class.findByIdAndDelete(req.params.id);

    res.json({
      message: 'Kelas berhasil dihapus',
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

export default router;
