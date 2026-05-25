import Class from '../models/classModel.js';

const generateKode = () => {
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

  let result = '';

  for (let i = 0; i < 6; i++) {
    result += chars.charAt(
      Math.floor(Math.random() * chars.length),
    );
  }

  return result.slice(0, 3) + '-' + result.slice(3);
};

// ========================
// CREATE CLASS
// ========================
export const createClass = async (
  req,
  res,
) => {
  try {
    const {
      mapel,
      namaKelas,
      guruId,
    } = req.body;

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
};

// ========================
// JOIN CLASS
// ========================
export const joinClass = async (
  req,
  res,
) => {
  try {
    const {
      kode,
      userId,
      nama,
      avatar,
    } = req.body;

    const kelas = await Class.findOne({
      kode: kode.toUpperCase(),
    });

    if (!kelas) {
      return res.status(404).json({
        message: 'Kelas tidak ditemukan',
      });
    }

    if (!kelas.siswa) {
      kelas.siswa = [];
    }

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

    kelas.siswa.push({
    id: userId,

    nama: nama || 'Siswa',

    avatar: avatar || '',
    });

    await kelas.save();

    res.json({
      success: true,
      message: 'Berhasil join',
      kelas,
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      message: err.message,
    });
  }
};

// ========================
// DETAIL CLASS
// ========================
export const getDetailClass = async (
  req,
  res,
) => {
  try {
    const kelas = await Class.findById(
      req.params.id,
    );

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
};

// ========================
// GET CLASS BY GURU
// ========================
export const getClassByGuru =
  async (req, res) => {
    try {

      const kelas =
        await Class.find({
          guruId: req.params.guruId,
        });

      res.json(kelas);

    } catch (err) {
      res.status(500).json({
        message: err.message,
      });
    }
  };

  export const getClassBySiswa =
  async (req, res) => {
    try {

      const kelas = await Class.find({
        'siswa.id': req.params.userId,
      });

      res.json(kelas);

    } catch (err) {
      res.status(500).json({
        message: err.message,
      });
    }
  };

// ========================
// DELETE CLASS
// ========================
export const deleteClass = async (
  req,
  res,
) => {
  try {
    await Class.findByIdAndDelete(
      req.params.id,
    );

    res.json({
      message: 'Kelas berhasil dihapus',
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};