import History from '../models/historyModel.js';

// ========================
// SAVE HISTORY
// ========================
export const saveHistory = async (
  req,
  res,
) => {
  try {
    const {
      siswa,
      kelas,
      ujianId,
      judulUjian,
      mapel,
      guru,
      nilai,
      predikat,
      tanggal,
      waktu,
    } = req.body;

    const sudahAda =
      await History.findOne({
        siswa,
        ujianId,
      });

    if (sudahAda) {
      return res.status(400).json({
        message:
          'Ujian sudah dikerjakan',
      });
    }

    const history =
      await History.create({
        siswa,
        kelas,
        ujianId,
        judulUjian,
        mapel,
        guru,
        nilai,
        predikat,
        tanggal,
        waktu,
      });

    res.json(history);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ========================
// GET HISTORY SISWA
// ========================
export const getHistorySiswa =
  async (req, res) => {
    try {
      const data = await History.find({
        siswa: req.params.id,
      }).sort({
        createdAt: -1,
      });

      res.json(data);
    } catch (err) {
      res.status(500).json({
        message: err.message,
      });
    }
  };