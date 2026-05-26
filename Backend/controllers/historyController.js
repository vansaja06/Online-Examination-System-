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

    // cek apakah history sudah ada
    const existing = await History.findOne({
      siswa,
      ujianId,
    });

    // kalau sudah ada -> update
    if (existing) {

      existing.nilai = nilai;
      existing.predikat = predikat;
      existing.tanggal = tanggal;
      existing.waktu = waktu;

      // status selesai
      existing.status = 'selesai';

      await existing.save();

      return res.json(existing);
    }

    // kalau belum ada -> langsung create selesai
    const history = await History.create({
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

      // LANGSUNG selesai
      status: 'selesai',
    });

    res.json(history);

  } catch (err) {
    console.log(err);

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