import mongoose from "mongoose";

const classSchema = new mongoose.Schema(
  {
    mapel: {
      type: String,
      required: true,
    },

    namaKelas: {
      type: String,
      required: true,
    },

    kode: {
      type: String,
      required: true,
      unique: true,
    },

    guruId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    siswa: [
      {
        id: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },

        nama: String,

        avatar: String,
      },
    ],

    // 🔥 untuk statistik cepat
    riwayatUjian: [
      {
        siswaId: {
          type:
            mongoose.Schema.Types.ObjectId,
          ref: "User",
        },

        ujianId: {
          type:
            mongoose.Schema.Types.ObjectId,
          ref: "Exam",
        },

        nilai: Number,

        predikat: String,

        selesaiPada: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

export default mongoose.model(
  "Class",
  classSchema,
);