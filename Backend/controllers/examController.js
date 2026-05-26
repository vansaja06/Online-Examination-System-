import Exam from '../models/Exam.js';

// ========================
// CREATE EXAM
// ========================
export const createExam = async (
  req,
  res,
) => {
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
      mapel,
    } = req.body;

    const exam = await Exam.create({
      kelasId,
      judul,
      tanggal,
      waktu,
      durasi,
      jumlahSoal,
      soal,
      mapel,

      guru: {
        nama: guruNama,
      },

      ditutup: false,
    });

    res.status(201).json({
      success: true,
      message: 'Ujian berhasil dibuat',
      exam,
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ========================
// GET EXAM BY CLASS
// ========================
import HasilUjian from '../models/historyModel.js';

export const getExamByClass = async (req, res) => {
  try {

    const exams = await Exam.find({
      kelasId: req.params.kelasId,
    }).sort({
      createdAt: -1,
    });

    const result = await Promise.all(
      exams.map(async exam => {

        // ambil jawaban siswa
       const hasil = await HasilUjian.find({
        ujianId: exam._id,
      });

      console.log(hasil);

        // hitung selesai
        const selesai = hasil.filter(
          item => item.status === 'selesai'
        ).length;

        // hitung mengerjakan
        const dikerjakan = hasil.filter(
          item => item.status === 'mengerjakan'
        ).length;

        return {
          ...exam._doc,
          selesai,
          dikerjakan,
        };
      }),
    );

    res.status(200).json(result);

  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ========================
// CLOSE EXAM
// ========================
export const closeExam = async (
  req,
  res,
) => {
  try {
    const exam =
      await Exam.findByIdAndUpdate(
        req.params.id,
        {
          ditutup: true,
        },
        {
          new: true,
        },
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
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ========================
// DELETE EXAM
// ========================
export const deleteExam = async (
  req,
  res,
) => {
  try {
    const exam = await Exam.findById(
      req.params.id,
    );

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Ujian tidak ditemukan',
      });
    }

    if (!exam.ditutup) {
      return res.status(400).json({
        success: false,
        message:
          'Ujian harus ditutup dulu sebelum dihapus',
      });
    }

    await Exam.findByIdAndDelete(
      req.params.id,
    );

    res.status(200).json({
      success: true,
      message: 'Ujian berhasil dihapus',
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const getExamStatistics = async (req, res) => {
  try {
    const { examId } = req.params;

    const hasil = await HasilUjian.find({
      ujianId: examId,
      status: 'selesai',
    }).populate('siswa', 'nama');

    if (!hasil.length) {
      return res.status(200).json({
        average: 0,
        totalStudents: 0,

        highest: {
          score: 0,
          name: '-',
        },

        lowest: {
          score: 0,
          name: '-',
        },

        distribution: [
          { range: '0-20', count: 0 },
          { range: '21-40', count: 0 },
          { range: '41-60', count: 0 },
          { range: '61-80', count: 0 },
          { range: '81-100', count: 0 },
        ],
      });
    }

    // ambil semua nilai
    const nilai = hasil.map(item => item.nilai);

    // rata-rata
    const average =
      nilai.reduce((a, b) => a + b, 0) /
      nilai.length;

    // tertinggi
    const highestData = hasil.reduce((prev, current) =>
      current.nilai > prev.nilai
        ? current
        : prev,
    );

    // terendah
    const lowestData = hasil.reduce((prev, current) =>
      current.nilai < prev.nilai
        ? current
        : prev,
    );

    // distribusi grafik
    const distribution = [
      { range: '0-20', count: 0 },
      { range: '21-40', count: 0 },
      { range: '41-60', count: 0 },
      { range: '61-80', count: 0 },
      { range: '81-100', count: 0 },
    ];

    nilai.forEach(score => {
      if (score <= 20) {
        distribution[0].count++;
      } else if (score <= 40) {
        distribution[1].count++;
      } else if (score <= 60) {
        distribution[2].count++;
      } else if (score <= 80) {
        distribution[3].count++;
      } else {
        distribution[4].count++;
      }
    });

    res.status(200).json({
      average: Number(average.toFixed(1)),

      totalStudents: hasil.length,

     highest: {
        score: highestData.nilai,
        name:
          highestData.siswa?.nama ||
          'Siswa',
      },

      lowest: {
        score: lowestData.nilai,
        name:
          lowestData.siswa?.nama ||
          'Siswa',
      },
      
      distribution,
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};