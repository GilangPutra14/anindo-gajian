import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ITugas extends Document {
  karyawanId: mongoose.Types.ObjectId | string;
  namaKaryawan: string;
  judulTugas: string;
  deskripsi: string;
  fileSuratUrl?: string;
  namaFileSurat?: string;
  deadline: string;
  status: 'Menunggu' | 'Dikerjakan' | 'Selesai';
  tanggalSelesai?: Date;
  tanggalSlipTerbit?: Date;
}

const TugasSchema: Schema<ITugas> = new Schema(
  {
    karyawanId: { type: Schema.Types.ObjectId, ref: 'Karyawan', required: true },
    namaKaryawan: { type: String, required: true, trim: true },
    judulTugas: { type: String, required: true, trim: true },
    deskripsi: { type: String, default: '' },
    fileSuratUrl: { type: String, default: '' },
    namaFileSurat: { type: String, default: '' },
    deadline: { type: String, required: true },
    status: { type: String, enum: ['Menunggu', 'Dikerjakan', 'Selesai'], default: 'Menunggu' },
    tanggalSelesai: { type: Date },
    tanggalSlipTerbit: { type: Date, default: null },
  },
  { timestamps: true }
);

const Tugas: Model<ITugas> = mongoose.models.Tugas || mongoose.model<ITugas>('Tugas', TugasSchema);
export default Tugas;
