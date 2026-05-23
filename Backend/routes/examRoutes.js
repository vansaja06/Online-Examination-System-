import express from "express";
import Exam from "../models/Exam.js";

const router = express.Router();


// ========================
// CREATE EXAM
// ========================
router.post("/create", async (req, res) => {
  try {

    const {
      kelasId,
      judul,
      tanggal,
      waktu,
      durasi,
      jumlahSoal,
      soal,
    } = req.body;

    const exam = await Exam.create({
      kelasId,
      judul,
      tanggal,
      waktu,
      durasi,
      jumlahSoal,
      soal,

      selesai: 0,
      dikerjakan: 0,
      belum: 0,
    });

    res.status(201).json({
      success: true,
      message: "Ujian berhasil dibuat",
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
// GET EXAM BERDASARKAN KELAS
// ========================
router.get("/kelas/:kelasId", async (req, res) => {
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

export default router;