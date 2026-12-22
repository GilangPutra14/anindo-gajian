'use client';

import { useState, useEffect } from 'react';

export default function KelolaSlipGajiAdmin() {
  const [karyawanList, setKaryawanList] = useState<any[]>([]);
  const [riwayatGaji, setRiwayatGaji] = useState<any[]>([]);
  const [selectedSlip, setSelectedSlip] = useState<any>(null);
  const [kinerjaList, setKinerjaList] = useState<any[]>([]);

  const [form, setForm] = useState({
    karyawanId: '',
    namaKaryawan: '',
    jabatan: '',
    periode: 'Desember 2026',
    gajiPokok: 0,
    skorKinerja: 0,
    tunjanganKinerja: 0,
    potongan: 0,
  });

  useEffect(() => {
    fetchData();
  }, []);
    const fetchData = async () => {
    try {
      const [resKaryawan, resGaji, resKinerja] = await Promise.all([
        fetch('/api/karyawan'),
        fetch('/api/penggajian'),
        fetch('/api/kinerja'), // <-- Mengambil data dari koleksi kinerja
      ]);

      if (resKaryawan.ok) {
        const jsonKaryawan = await resKaryawan.json();
        const listKaryawan = Array.isArray(jsonKaryawan)
          ? jsonKaryawan
          : jsonKaryawan.data || jsonKaryawan.karyawan || [];
        setKaryawanList(listKaryawan);
      }

      if (resGaji.ok) {
        const jsonGaji = await resGaji.json();
        const listGaji = Array.isArray(jsonGaji)
          ? jsonGaji
          : jsonGaji.data || [];
        setRiwayatGaji(listGaji);
      }

      if (resKinerja.ok) {
        const jsonKinerja = await resKinerja.json();
        const listKinerja = Array.isArray(jsonKinerja)
          ? jsonKinerja
          : jsonKinerja.data || jsonKinerja.kinerja || [];
        setKinerjaList(listKinerja);
      }
    } catch (err) {
      console.error('Gagal mengambil data:', err);
    }
  };

   const handlePilihKaryawan = (id: string) => {
    const target = karyawanList.find((k) => k._id === id);
    if (!target) return;

    const gajiPokok = Number(target.gajiPokok || 0);

    // Cari data kinerja milik karyawan ini (cocokkan ID atau Nama)
    const dataKinerja = kinerjaList.find(
      (kn) =>
        kn.karyawanId === target._id ||
        kn.karyawanId?._id === target._id ||
        kn.namaKaryawan === target.nama ||
        kn.nama === target.nama
    );

    // Ambil nilai skor dari berbagai kemungkinan nama field di models/kinerja.ts
    const skor = Number(
      dataKinerja?.skorAkhir ||
      dataKinerja?.totalSkor ||
      dataKinerja?.nilaiAkhir ||
      dataKinerja?.skor ||
      target.skorKinerja ||
      0
    );

    // Contoh aturan bonus: Skor >= 85 dapat 10%, Skor >= 70 dapat 5%, di bawah itu 0
    let bonus = 0;
    if (skor >= 85) {
      bonus = Math.round(gajiPokok * 0.1);
    } else if (skor >= 70) {
      bonus = Math.round(gajiPokok * 0.05);
    }

    setForm({
      ...form,
      karyawanId: target._id,
      namaKaryawan: target.nama || target.namaKaryawan || '',
      jabatan: target.jabatan || 'Staff',
      gajiPokok,
      skorKinerja: skor,
      tunjanganKinerja: bonus,
    });
  };


  const handleBuatSlip = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/penggajian', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      alert('✅ Slip gaji berhasil dibuat dan diterbitkan!');
      fetchData();
    } else {
      alert('⚠️ Gagal membuat slip gaji.');
    }
  };

  const totalDiterima =
    Number(form.gajiPokok) + Number(form.tunjanganKinerja) - Number(form.potongan);
   return (
    <div className="p-6 max-w-6xl mx-auto space-y-8">
      <h1 className="text-2xl font-bold text-white">
        Administrasi Penggajian & Pembuatan Slip Gaji
      </h1>

      <form onSubmit={handleBuatSlip} className="bg-white text-gray-900 p-6 rounded-xl shadow border space-y-4">
        <h2 className="font-semibold text-lg text-gray-800 border-b pb-2">
          Terbitkan Slip Gaji Baru
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Pilih Karyawan</label>
            <select
              required
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 bg-white"
              value={form.karyawanId}
              onChange={(e) => handlePilihKaryawan(e.target.value)}
            >
              <option value="">-- Pilih Nama Karyawan --</option>
              {Array.isArray(karyawanList) &&
                karyawanList.map((k) => (
                  <option key={k._id} value={k._id} className="text-gray-900">
                    {k.nama || k.namaKaryawan} - {k.jabatan}
                  </option>
                ))}
            </select>
          </div>

                    <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Periode Bulan</label>
            <input
              type="text"
              required
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 bg-white"
              value={form.periode}
              onChange={(e) => setForm({ ...form, periode: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Gaji Pokok (Rp)</label>
            <input
              type="number"
              required
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 bg-gray-50"
              value={form.gajiPokok}
              onChange={(e) => setForm({ ...form, gajiPokok: Number(e.target.value) })}
            />
          </div>

                    <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tunjangan / Bonus Kinerja (Skor: {form.skorKinerja})
            </label>
            <input
              type="number"
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 bg-white"
              value={form.tunjanganKinerja}
              onChange={(e) => setForm({ ...form, tunjanganKinerja: Number(e.target.value) })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Potongan (Rp)</label>
            <input
              type="number"
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 bg-white"
              value={form.potongan}
              onChange={(e) => setForm({ ...form, potongan: Number(e.target.value) })}
            />
          </div>


          <div className="bg-blue-50 p-3 rounded-lg flex flex-col justify-center">
            <span className="text-xs text-blue-600 font-semibold uppercase">Total Gaji Bersih</span>
            <span className="text-xl font-bold text-blue-800">
              Rp {totalDiterima.toLocaleString('id-ID')}
            </span>
          </div>
        </div>

        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition"
        >
          Simpan & Terbitkan Slip Gaji
        </button>
      </form>
            <div className="bg-white text-gray-900 rounded-xl shadow border overflow-hidden">
        <table className="w-full text-sm text-left text-gray-900">
          <thead className="bg-gray-100 text-gray-700 uppercase text-xs">
            <tr>
              <th className="p-4">Karyawan</th>
              <th className="p-4">Periode</th>
              <th className="p-4">Total Gaji</th>
              <th className="p-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 text-gray-900">
            {Array.isArray(riwayatGaji) &&
              riwayatGaji.map((slip) => (
                <tr key={slip._id} className="hover:bg-gray-50">
                  <td className="p-4 font-medium text-gray-900">
                    {slip.namaKaryawan || slip.nama || slip.karyawanId?.nama || '-'}
                  </td>
                  <td className="p-4 text-gray-800">{slip.periode}</td>
                  <td className="p-4 font-semibold text-green-700">
                    Rp {Number(slip.totalGaji || 0).toLocaleString('id-ID')}
                  </td>
                  <td className="p-4 text-center">
                    <button
                      onClick={() => setSelectedSlip(slip)}
                      className="bg-gray-800 hover:bg-gray-900 text-white px-3 py-1.5 rounded text-xs font-medium"
                    >
                      Lihat & Cetak Slip
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>


              {/* MODAL PRATINJAU SLIP GAJI SIAP CETAK */}
            {/* MODAL PRATINJAU SLIP GAJI RESMI SIAP CETAK */}
      {selectedSlip && (
        <>
          {/* CSS Khusus Cetak: Menyembunyikan semua elemen halaman kecuali area #area-slip-gaji */}
          <style jsx global>{`
            @media print {
              @page {
                size: A4 portrait;
                margin: 15mm;
              }
              body * {
                visibility: hidden;
              }
              #area-slip-gaji,
              #area-slip-gaji * {
                visibility: visible;
              }
              #area-slip-gaji {
                position: fixed;
                left: 0;
                top: 0;
                width: 100%;
                max-width: 100% !important;
                box-shadow: none !important;
                border: 2px solid #1f2937 !important;
                padding: 24px !important;
                margin: 0 !important;
                background: white !important;
              }
              .no-print {
                display: none !important;
              }
            }
          `}</style>

          <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div
              id="area-slip-gaji"
              className="bg-white text-gray-900 max-w-2xl w-full rounded-lg p-8 shadow-2xl border-2 border-gray-800 space-y-6"
            >
              {/* KOP PERUSAHAAN */}
              <div className="border-b-4 border-double border-gray-800 pb-4 flex justify-between items-start">
                <div>
                  <h2 className="font-extrabold text-xl tracking-wide text-gray-900 uppercase">
                    PT. ANINDO BERTAHANNUTS PERKASA
                  </h2>
                  <p className="text-xs text-gray-600 mt-0.5">
                    Divisi Keuangan & Sumber Daya Manusia (HRD)
                  </p>
                </div>
                <div className="text-right">
                  <span className="inline-block bg-gray-900 text-white text-xs font-bold px-3 py-1 tracking-wider uppercase">
                    SLIP GAJI KARYAWAN
                  </span>
                  <p className="text-xs text-gray-600 mt-1 font-medium">
                    Periode: {selectedSlip.periode}
                  </p>
                </div>
              </div>

              {/* IDENTITAS KARYAWAN */}
              <div className="grid grid-cols-2 gap-y-2 text-sm bg-gray-50 p-4 rounded border border-gray-300">
                <div>
                  <span className="text-gray-500 block text-xs">Nama Karyawan</span>
                  <span className="font-bold text-gray-900 text-base">
                    {selectedSlip.namaKaryawan || selectedSlip.nama || '-'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block text-xs">Jabatan / Divisi</span>
                  <span className="font-semibold text-gray-900 capitalize">
                    {selectedSlip.jabatan || 'Staff'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block text-xs">No. Referensi Slip</span>
                  <span className="font-mono text-xs text-gray-800">
                    SLP-{String(selectedSlip._id || '').slice(-6).toUpperCase()}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block text-xs">Status Pembayaran</span>
                  <span className="font-semibold text-green-700">
                    {selectedSlip.status || 'Diterbitkan / Lunas'}
                  </span>
                </div>
              </div>

              {/* TABEL RINCIAN PENERIMAAN & POTONGAN */}
              <div className="border border-gray-400 rounded overflow-hidden">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-gray-800 text-white text-xs uppercase tracking-wider">
                      <th className="py-2.5 px-4 text-left border-r border-gray-600">
                        Keterangan Komponen Gaji
                      </th>
                      <th className="py-2.5 px-4 text-right w-44">Jumlah (IDR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-300">
                    <tr>
                      <td className="py-2.5 px-4 border-r border-gray-300 font-medium">
                        Gaji Pokok Bulanan
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono">
                        Rp {Number(selectedSlip.gajiPokok || 0).toLocaleString('id-ID')}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 border-r border-gray-300">
                        Tunjangan / Bonus Penilaian Kinerja{' '}
                        <span className="text-xs text-gray-500">
                          (Skor: {selectedSlip.skorKinerja || 0})
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-green-700">
                        + Rp {Number(selectedSlip.tunjanganKinerja || 0).toLocaleString('id-ID')}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 border-r border-gray-300">
                        Potongan (Keterlambatan / Lainnya)
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-red-600">
                        - Rp {Number(selectedSlip.potongan || 0).toLocaleString('id-ID')}
                      </td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr className="bg-gray-100 border-t-2 border-gray-800 font-bold text-base">
                      <td className="py-3 px-4 border-r border-gray-300 uppercase">
                        Total Gaji Bersih Diterima (Take Home Pay)
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-gray-900">
                        Rp {Number(selectedSlip.totalGaji || 0).toLocaleString('id-ID')}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* CATATAN & KOLOM TANDA TANGAN */}
              <div className="pt-4 flex justify-between items-end text-xs text-gray-700">
                <div className="max-w-xs text-[11px] text-gray-500 italic">
                  * Slip gaji ini diterbitkan secara otomatis oleh Sistem Informasi Penggajian PT.
                  Anindo Bertahannuts Perkasa dan sah sebagai bukti pembayaran gaji.
                </div>
                <div className="flex gap-10 text-center">
                  <div>
                    <p className="mb-14">Penerima,</p>
                    <p className="font-bold border-t border-gray-800 pt-1 px-2 text-gray-900">
                      {selectedSlip.namaKaryawan || selectedSlip.nama || 'Karyawan'}
                    </p>
                  </div>
                  <div>
                    <p className="mb-14">Mengetahui, Admin Keuangan</p>
                    <p className="font-bold border-t border-gray-800 pt-1 px-2 text-gray-900">
                      PT. Anindo Bertahannuts Perkasa
                    </p>
                  </div>
                </div>
              </div>

              {/* TOMBOL AKSI (Otomatis hilang saat dicetak/Save PDF) */}
              <div className="no-print flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setSelectedSlip(null)}
                  className="px-5 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold cursor-pointer shadow"
                >
                  🖨️ Cetak / Simpan PDF
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
} 
