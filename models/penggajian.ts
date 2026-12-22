import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IPenggajian extends Document {
  karyawanId: mongoose.Types.ObjectId | string;
  namaKaryawan: string;
  jabatan: string;
  periode: string;
  gajiPokok: number;
  skorKinerja: number;
  tunjanganKinerja: number;
  potongan: number;
  totalGaji: number;
  status: 'Diterbitkan' | 'Draft';
}

const PenggajianSchema: Schema<IPenggajian> = new Schema(
  {
    karyawanId: { type: Schema.Types.ObjectId, ref: 'Karyawan', required: true },
    namaKaryawan: { type: String, required: true, trim: true },
    jabatan: { type: String, required: true, default: 'Staff' },
    periode: { type: String, required: true, trim: true },
    gajiPokok: { type: Number, required: true, min: 0 },
    skorKinerja: { type: Number, default: 0, min: 0 },
    tunjanganKinerja: { type: Number, default: 0, min: 0 },
    potongan: { type: Number, default: 0, min: 0 },
    totalGaji: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['Diterbitkan', 'Draft'], default: 'Diterbitkan' },
  },
  { timestamps: true }
);

const Penggajian: Model<IPenggajian> =
  mongoose.models.Penggajian || mongoose.model<IPenggajian>('Penggajian', PenggajianSchema);

export default Penggajian;
