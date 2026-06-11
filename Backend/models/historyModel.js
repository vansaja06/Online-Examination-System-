import mongoose from 'mongoose';

const historySchema = new mongoose.Schema(
  {
    siswa: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    kelas: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      required: true,
    },

    ujianId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    judulUjian: String,

    mapel: String,

    guru: {
      type: String,
      default: 'Guru',
    },

    nilai: Number,

    predikat: String,

    tanggal: String,

    waktu: String,

    status: {
      type: String,
      enum: ['mengerjakan', 'selesai'],
      default: 'mengerjakan',
    },
  },
  {
    timestamps: true,
  },
);

const History = mongoose.model('History', historySchema);

export default History;
