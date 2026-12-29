
'use client';

import { useState, useEffect } from 'react';

export default function DashboardKaryawan() {
  const [activeTab, setActiveTab] = useState<'penugasan' | 'histori' | 'slip-gaji'>('penugasan');
  const [karyawanList, setKaryawanList] = useState<any[]>([]);
  const [selectedKaryawanId, setSelectedKaryawanId] = useState<string>('');
  const [tugasList, setTugasList] = useState<any[]>([]);
  const [slipGajiList, setSlipGajiList] = useState<any[]>([]);
  const [selectedSlip, setSelectedSlip] = useState<any>(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

     const fetchInitialData = async () => {
    try {
      const [resKaryawan, resTugas, resGaji, resMe] = await Promise.all([
        fetch('/api/karyawan'),
        fetch('/api/tugas'),
        fetch('/api/penggajian'),
        fetch('/api/auth/me'),
      ]);

      let listK: any[] = [];
      if (resKaryawan.ok) {
        const jsonK = await resKaryawan.json();
        listK = Array.isArray(jsonK) ? jsonK : jsonK.data || jsonK.karyawan || [];
        setKaryawanList(listK);
      }

      if (resTugas.ok) {
        const jsonT = await resTugas.json();
        setTugasList(Array.isArray(jsonT) ? jsonT : jsonT.data || []);
      }

      if (resGaji.ok) {
        const jsonG = await resGaji.json();
        setSlipGajiList(Array.isArray(jsonG) ? jsonG : jsonG.data || []);
      }

      // Deteksi otomatis user yang sedang login
      let loggedInUser: any = null;
      if (resMe.ok) {
        const jsonMe = await resMe.json();
        loggedInUser = jsonMe.user;
      }

      if (loggedInUser && listK.length > 0) {
        const matchedKaryawan = listK.find(
          (k) =>
            k._id === loggedInUser.karyawanId ||
            k._id === loggedInUser.id ||
            (k.email && k.email === loggedInUser.email) ||
            (k.nama && k.nama.toLowerCase() === String(loggedInUser.nama || '').toLowerCase())
        );

        if (matchedKaryawan) {
          setSelectedKaryawanId(matchedKaryawan._id);
          return;
        }
      }

      if (listK.length > 0 && !selectedKaryawanId) {
        setSelectedKaryawanId(listK[0]._id);
      }
    } catch (error) {
      console.error('Gagal memuat dashboard karyawan:', error);
    }
  };




    const handleSelesaikanTugas = async (tugasId: string) => {
    const konfirmasi = confirm('Tandai pekerjaan ini sebagai SELESAI?');
    if (!konfirmasi) return;

    const res = await fetch('/api/tugas', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: tugasId, status: 'Selesai' }),
    });

    if (res.ok) {
      alert('✅ Pekerjaan telah dipindahkan ke Histori Pekerjaan Selesai!');
      fetchInitialData();
    } else {
      alert('⚠️ Gagal memperbarui status pekerjaan.');
    }
  };

    const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/login';
  };

  const karyawanAktif = karyawanList.find((k) => k._id === selectedKaryawanId);

  const tugasAktif = tugasList.filter(
    (t) =>
      (t.karyawanId === selectedKaryawanId || t.namaKaryawan === karyawanAktif?.nama) &&
      t.status !== 'Selesai'
  );

  const historiSelesai = tugasList.filter(
    (t) =>
      (t.karyawanId === selectedKaryawanId || t.namaKaryawan === karyawanAktif?.nama) &&
      t.status === 'Selesai'
  );

  const slipKaryawan = slipGajiList.filter(
    (s) =>
      s.karyawanId === selectedKaryawanId ||
      s.namaKaryawan === karyawanAktif?.nama ||
      s.nama === karyawanAktif?.nama
  );

 const groupHistoriPerHari = (list: any[]) => {
    return list.reduce((groups: Record<string, any[]>, item) => {
      const tgl = item.tanggalSelesai ? new Date(item.tanggalSelesai) : new Date(item.createdAt);
      const labelHari = tgl.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

      if (!groups[labelHari]) groups[labelHari] = [];
      groups[labelHari].push(item);
      return groups;
    }, {});
  };

  const historiPerHari = groupHistoriPerHari(historiSelesai);

    return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="bg-white text-gray-900 p-6 rounded-xl shadow border flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Portal Karyawan — PT. Anindo Bertahannuts Perkasa
          </span>
          <h1 className="text-2xl font-bold text-gray-900 mt-1">
            Selamat Datang, {karyawanAktif?.nama || 'Karyawan'}
          </h1>
          <p className="text-sm text-gray-500 capitalize">
            Jabatan: {karyawanAktif?.jabatan || '-'}
          </p>
        </div>

        <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
          <label className="block text-xs font-semibold text-gray-600 mb-1">
            Tampilkan Data Akun Karyawan:
          </label>
          <div className="flex items-center gap-3">
          <div className="bg-green-50 px-4 py-2 rounded-lg border border-green-200 text-right">
            <span className="text-xs font-semibold text-green-700 block">
              ● Status Akun Aktif
            </span>
            <span className="text-xs text-gray-600">
              {karyawanAktif?.email || 'Terhubung dengan Sesi Login'}
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-lg text-xs font-semibold transition cursor-pointer"
          >
            Keluar
          </button>
        </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white text-gray-900 p-5 rounded-xl shadow border-l-4 border-amber-500">
          <p className="text-xs font-semibold text-gray-500 uppercase">Penugasan Aktif</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{tugasAktif.length} Tugas</p>
        </div>
        <div className="bg-white text-gray-900 p-5 rounded-xl shadow border-l-4 border-green-600">
          <p className="text-xs font-semibold text-gray-500 uppercase">Pekerjaan Selesai</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{historiSelesai.length} Tugas</p>
        </div>
        <div className="bg-white text-gray-900 p-5 rounded-xl shadow border-l-4 border-blue-600">
          <p className="text-xs font-semibold text-gray-500 uppercase">Slip Gaji Diterbitkan</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{slipKaryawan.length} Bulan</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-gray-700 pb-2">
        <button
          onClick={() => setActiveTab('penugasan')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
            activeTab === 'penugasan'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
        >
          📋 List Penugasan ({tugasAktif.length})
        </button>
        <button
          onClick={() => setActiveTab('histori')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
            activeTab === 'histori'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
        >
          ✅ Histori Pekerjaan Selesai ({historiSelesai.length})
        </button>
        <button
          onClick={() => setActiveTab('slip-gaji')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
            activeTab === 'slip-gaji'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
        >
          🧾 Slip Gaji Bulanan ({slipKaryawan.length})
        </button>
      </div>

      {activeTab === 'penugasan' && (
        <div className="bg-white text-gray-900 rounded-xl shadow border p-6 space-y-4">
          <h2 className="text-lg font-bold text-gray-800 border-b pb-2">
            Daftar Penugasan dari Admin
          </h2>
          {tugasAktif.length === 0 ? (
            <p className="text-sm text-gray-500 py-6 text-center">
              Belum ada penugasan aktif saat ini.
            </p>
          ) : (
            <div className="space-y-3">
              {tugasAktif.map((tugas) => (
                <div
                  key={tugas._id}
                  className="p-4 border border-gray-200 rounded-lg flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-gray-50"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">
                        {tugas.status}
                      </span>
                      <span className="text-xs text-gray-500">
                        Batas Waktu: <strong>{tugas.deadline}</strong>
                      </span>
                    </div>
                    <h3 className="font-bold text-base text-gray-900 mt-1">{tugas.judulTugas}</h3>
                    <p className="text-sm text-gray-600 mt-0.5">{tugas.deskripsi}</p>
{tugas.fileSuratUrl && (
  <a
    href={tugas.fileSuratUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-1.5 mt-2 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-md text-xs font-semibold"
  >
    📄 Buka / Unduh Surat Penugasan ({tugas.namaFileSurat || 'File Surat'})
  </a>
)}


                  </div>
                  <button
                    onClick={() => handleSelesaikanTugas(tugas._id)}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    ✓ Tandai Selesai
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

           {/* KONTEN TAB 2: HISTORI PEKERJAAN SELESAI PER HARI */}
      {activeTab === 'histori' && (
        <div className="bg-white text-gray-900 rounded-xl shadow border p-6 space-y-4">
          <div className="border-b pb-3 flex justify-between items-center">
            <h2 className="text-lg font-bold text-gray-800">Histori Pekerjaan Selesai (Per Hari)</h2>
            <span className="text-xs text-gray-500">
              Otomatis terhapus 30 hari setelah slip gaji terbit
            </span>
          </div>

          {Object.keys(historiPerHari).length === 0 ? (
            <p className="text-sm text-gray-500 py-6 text-center">
              Belum ada riwayat pekerjaan yang diselesaikan.
            </p>
          ) : (
            Object.entries(historiPerHari).map(([tanggalHari, daftarItem]) => (
              <div key={tanggalHari} className="border border-gray-200 rounded-xl overflow-hidden">
                <div className="bg-gray-100 px-4 py-2.5 font-bold text-sm text-gray-800 border-b flex justify-between">
                  <span>📅 {tanggalHari}</span>
                  <span className="text-xs font-normal text-gray-500">
                    {daftarItem.length} Pekerjaan
                  </span>
                </div>
                <div className="divide-y divide-gray-200">
                  {daftarItem.map((item) => (
                    <div key={item._id} className="p-4 flex justify-between items-center bg-white">
                      <div>
                        <p className="font-semibold text-gray-900">{item.judulTugas}</p>
                        <p className="text-xs text-gray-500">{item.deskripsi}</p>
                        {item.tanggalSlipTerbit && (
                          <span className="inline-block mt-1 text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                            ⏳ Slip gaji telah terbit — Riwayat akan terhapus 30 hari setelah penerbitan slip
                          </span>
                        )}
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                        Selesai
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}


      {activeTab === 'slip-gaji' && (
        <div className="bg-white text-gray-900 rounded-xl shadow border overflow-hidden">
          <div className="p-5 border-b">
            <h2 className="text-lg font-bold text-gray-800">Riwayat Slip Gaji Bulanan</h2>
          </div>
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-100 text-gray-700 uppercase text-xs">
              <tr>
                <th className="p-4">Periode Bulan</th>
                <th className="p-4">Gaji Pokok</th>
                <th className="p-4">Bonus Kinerja</th>
                <th className="p-4">Total Gaji Bersih</th>
                <th className="p-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {slipKaryawan.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-gray-500">
                    Belum ada slip gaji yang diterbitkan oleh admin.
                  </td>
                </tr>
              ) : (
                slipKaryawan.map((slip) => (
                  <tr key={slip._id} className="hover:bg-gray-50">
                    <td className="p-4 font-semibold text-gray-900">{slip.periode}</td>
                    <td className="p-4 text-gray-700">
                      Rp {Number(slip.gajiPokok || 0).toLocaleString('id-ID')}
                    </td>
                    <td className="p-4 text-green-700">
                      + Rp {Number(slip.tunjanganKinerja || 0).toLocaleString('id-ID')}
                    </td>
                    <td className="p-4 font-bold text-gray-900">
                      Rp {Number(slip.totalGaji || 0).toLocaleString('id-ID')}
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => setSelectedSlip(slip)}
                        className="bg-gray-800 hover:bg-gray-900 text-white px-3 py-1.5 rounded text-xs font-medium cursor-pointer"
                      >
                        Lihat & Cetak Slip
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {selectedSlip && (
        <>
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
                        Total Gaji Bersih Diterima
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-gray-900">
                        Rp {Number(selectedSlip.totalGaji || 0).toLocaleString('id-ID')}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="pt-4 flex justify-between items-end text-xs text-gray-700">
                <div className="max-w-xs text-[11px] text-gray-500 italic">
                  * Slip gaji ini diterbitkan secara otomatis oleh Sistem Informasi Penggajian PT.
                  Anindo Bertahannuts Perkasa.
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
