import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Penggajian from '@/models/penggajian'; // 'penggajian' huruf kecil sesuai nama file Anda

export async function GET() {
  try {
    await connectDB();
    const data = await Penggajian.find({}).sort({ createdAt: -1 });
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: 'Gagal memuat data penggajian' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await connectDB();
    const body = await request.json();
    const {
      karyawanId,
      namaKaryawan,
      jabatan,
      periode,
      gajiPokok,
      skorKinerja,
      tunjanganKinerja,
      potongan,
    } = body;

    if (!namaKaryawan || !periode || gajiPokok === undefined) {
      return NextResponse.json(
        { message: 'Nama karyawan, periode, dan gaji pokok wajib diisi!' },
        { status: 400 }
      );
    }

    const totalGaji =
      Number(gajiPokok) + Number(tunjanganKinerja || 0) - Number(potongan || 0);

    const slipBaru = await Penggajian.create({
      karyawanId,
      namaKaryawan,
      jabatan,
      periode,
      gajiPokok: Number(gajiPokok),
      skorKinerja: Number(skorKinerja || 0),
      tunjanganKinerja: Number(tunjanganKinerja || 0),
      potongan: Number(potongan || 0),
      totalGaji,
      status: 'Diterbitkan',
    });

    return NextResponse.json(
      { message: 'Slip gaji berhasil diterbitkan!', data: slipBaru },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json({ message: 'Terjadi kesalahan saat menyimpan slip gaji' }, { status: 500 });
  }
}
