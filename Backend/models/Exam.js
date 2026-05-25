import mongoose from 'mongoose';

const soalSchema = new mongoose.Schema({
  pertanyaan: String,

  pilihan: [String],

  // 0=A
  // 1=B
  // 2=C
  // dst
  jawabanBenar: Number,
});

const examSchema = new mongoose.Schema(
  {
   kelasId: {
  type:
    mongoose.Schema.Types.ObjectId,
  ref: "Class",
  required: true,
},

    judul: {
      type: String,
      required: true,
    },

    mapel: String,

    guru: {
      nama: String,
    },

    tanggal: {
      type: String,
      required: true,
    },

    waktu: {
      type: String,
      required: true,
    },

    durasi: {
      type: Number,
      required: true,
    },

    jumlahSoal: {
      type: Number,
      required: true,
    },

    soal: [soalSchema],

    selesai: {
      type: Number,
      default: 0,
    },

    dikerjakan: {
      type: Number,
      default: 0,
    },

    belum: {
      type: Number,
      default: 0,
    },

    ditutup: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

const Exam = mongoose.model('Exam', examSchema);

export default Exam;
