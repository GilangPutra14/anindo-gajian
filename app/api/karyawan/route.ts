import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Karyawan } from '@/models/karyawan';
import { User } from '@/models/user';
import bcrypt from 'bcryptjs';

export async function GET() {
  try {
    await connectDB();
    const list = await Karyawan.find({}).select('-password').sort({ createdAt: -1 });
    return NextResponse.json(list, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: 'Gagal memuat data karyawan' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await connectDB();
    const body = await request.json();
    const { nip, nama, email, password, jabatan, divisi, gajiPokok, status } = body;

    if (!nama || !jabatan || !divisi) {
      return NextResponse.json(
        { message: 'Nama, jabatan, dan divisi wajib diisi!' },
        { status: 400 }
      );
    }

    const nipOtomatis = nip && nip.trim() !== '' ? nip : `NIP-${Date.now().toString().slice(-6)}`;
    const namaSlug = nama.toLowerCase().trim().replace(/\s+/g, '.');
    const emailAkun =
      email && email.trim() !== '' ? email.toLowerCase().trim() : `${namaSlug}@anindo.com`;

    const cekUser = await User.findOne({ email: emailAkun });
    const cekKaryawan = await Karyawan.findOne({
      $or: [{ email: emailAkun }, { nip: nipOtomatis }],
    });

    if (cekUser || cekKaryawan) {
      return NextResponse.json(
        { message: `Email ${emailAkun} atau NIP sudah digunakan!` },
        { status: 400 }
      );
    }

    const plainPassword = password && password.trim() !== '' ? password : 'anindo123';
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    const karyawanBaru = await Karyawan.create({
      nip: nipOtomatis,
      nama,
      email: emailAkun,
      password: hashedPassword,
      jabatan,
      divisi,
      gajiPokok: Number(gajiPokok || 0),
      status: status || 'aktif',
    });

    await User.create({
      nama,
      email: emailAkun,
      password: hashedPassword,
      role: 'karyawan',
    });

    return NextResponse.json(
      {
        message: 'Data karyawan & akun login berhasil dibuat!',
        data: karyawanBaru,
        akunLogin: {
          nip: nipOtomatis,
          email: emailAkun,
          password: plainPassword,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { message: 'Gagal menambahkan karyawan', error: error.message },
      { status: 500 }
    );
  }
}
