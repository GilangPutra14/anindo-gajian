import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Tugas from '@/models/tugas';

// Mengambil daftar tugas (bisa difilter berdasarkan karyawanId atau nama)
// export async function GET(request: Request) {
//   try {
//     await connectDB();
//     const { searchParams } = new URL(request.url);
//     const karyawanId = searchParams.get('karyawanId');

//     const filter = karyawanId ? { karyawanId } : {};
//     const dataTugas = await Tugas.find(filter).sort({ createdAt: -1 });

//     return NextResponse.json(dataTugas, { status: 200 });
//   } catch (error) {
//     return NextResponse.json({ message: 'Gagal memuat data tugas' }, { status: 500 });
//   }
// }

export async function GET(request: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const karyawanId = searchParams.get('karyawanId');

    // Hitung batas waktu 30 hari lalu
    const batasSebulan = new Date();
    batasSebulan.setDate(batasSebulan.getDate() - 30);

    // Hapus permanen riwayat pekerjaan yang slip gajinya terbit > 30 hari lalu
    await Tugas.deleteMany({
      status: 'Selesai',
      tanggalSlipTerbit: { $ne: null, $lt: batasSebulan },
    });

    const filter = karyawanId ? { karyawanId } : {};
    const dataTugas = await Tugas.find(filter).sort({ tanggalSelesai: -1, createdAt: -1 });

    return NextResponse.json(dataTugas, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: 'Gagal memuat data tugas' }, { status: 500 });
  }
}


// Membuat tugas baru (digunakan oleh Admin)
// export async function POST(request: Request) {
//   try {
//     await connectDB();
//     const body = await request.json();
//     const tugasBaru = await Tugas.create(body);
//     return NextResponse.json(
//       { message: 'Tugas berhasil diberikan!', data: tugasBaru },
//       { status: 201 }
//     );
//   } catch (error) {
//     return NextResponse.json({ message: 'Gagal membuat tugas' }, { status: 500 });
//   }
// }

export async function POST(request: Request) {
  try {
    await connectDB();
    const body = await request.json();

    const tugasBaru = await Tugas.create({
      karyawanId: body.karyawanId,
      namaKaryawan: body.namaKaryawan,
      judulTugas: body.judulTugas || body.judul,
      deskripsi: body.deskripsi || '',
      fileSuratUrl: body.fileSuratUrl || '',
      namaFileSurat: body.namaFileSurat || '',
      deadline: body.deadline,
      status: body.status || 'Menunggu',
    });

    return NextResponse.json(tugasBaru, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { message: 'Gagal menyimpan tugas', error: error.message },
      { status: 500 }
    );
  }
}



// Memperbarui status tugas (misalnya dari 'Menunggu' menjadi 'Selesai' oleh Karyawan)
export async function PATCH(request: Request) {
  try {
    await connectDB();
    const body = await request.json();
    const { id, status } = body;

    const updateData: any = { status };
    if (status === 'Selesai') {
      updateData.tanggalSelesai = new Date();
    }

    const tugasUpdate = await Tugas.findByIdAndUpdate(id, updateData, { new: true });
    return NextResponse.json(
      { message: 'Status tugas diperbarui!', data: tugasUpdate },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json({ message: 'Gagal memperbarui status tugas' }, { status: 500 });
  }
}
