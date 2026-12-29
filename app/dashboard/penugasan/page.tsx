// 'use client';

// import { useState, useEffect } from 'react';

// export default function KelolaPenugasanAdmin() {
//   const [karyawanList, setKaryawanList] = useState<any[]>([]);
//   const [daftarTugas, setDaftarTugas] = useState<any[]>([]);
//   const [loading, setLoading] = useState(false);

//   const [form, setForm] = useState({
//     karyawanId: '',
//     namaKaryawan: '',
//     judulTugas: '',
//     deskripsi: '',
//     deadline: '',
//   });

//   useEffect(() => {
//     fetchData();
//   }, []);

//     const fetchData = async () => {
//     try {
//       const [resKaryawan, resTugas] = await Promise.all([
//         fetch('/api/karyawan'),
//         fetch('/api/tugas'),
//       ]);

//       if (resKaryawan.ok) {
//         const jsonK = await resKaryawan.json();
//         const listK = Array.isArray(jsonK) ? jsonK : jsonK.data || jsonK.karyawan || [];
//         setKaryawanList(listK);
//       }

//       if (resTugas.ok) {
//         const jsonT = await resTugas.json();
//         const listT = Array.isArray(jsonT) ? jsonT : jsonT.data || [];
//         setDaftarTugas(listT);
//       }
//     } catch (error) {
//       console.error('Gagal mengambil data:', error);
//     }
//   };

//     const handlePilihKaryawan = (id: string) => {
//     const target = karyawanList.find((k) => k._id === id);
//     if (!target) {
//       setForm({ ...form, karyawanId: '', namaKaryawan: '' });
//       return;
//     }

//     setForm({
//       ...form,
//       karyawanId: target._id,
//       namaKaryawan: target.nama || target.namaKaryawan || '',
//     });
//   };

//   const handleKirimTugas = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);

//     try {
//       const res = await fetch('/api/tugas', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           ...form,
//           status: 'Menunggu',
//         }),
//       });

//       if (res.ok) {
//         alert('✅ Penugasan berhasil dikirim ke karyawan!');
//         setForm({
//           karyawanId: '',
//           namaKaryawan: '',
//           judulTugas: '',
//           deskripsi: '',
//           deadline: '',
//         });
//         fetchData();
//       } else {
//         alert('⚠️ Gagal mengirim penugasan.');
//       }
//     } catch (error) {
//       alert('Terjadi kesalahan jaringan.');
//     } finally {
//       setLoading(false);
//     }
//   };

//     return (
//     <div className="p-6 max-w-6xl mx-auto space-y-8">
//       <h1 className="text-2xl font-bold text-white">
//         Administrasi Penugasan Karyawan
//       </h1>

//       <form
//         onSubmit={handleKirimTugas}
//         className="bg-white text-gray-900 p-6 rounded-xl shadow border space-y-4"
//       >
//         <h2 className="font-semibold text-lg text-gray-800 border-b pb-2">
//           Buat & Kirim Penugasan Baru
//         </h2>

//         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Pilih Karyawan Penerima Tugas
//             </label>
//             <select
//               required
//               className="w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 bg-white"
//               value={form.karyawanId}
//               onChange={(e) => handlePilihKaryawan(e.target.value)}
//             >
//               <option value="">-- Pilih Nama Karyawan --</option>
//               {Array.isArray(karyawanList) &&
//                 karyawanList.map((k) => (
//                   <option key={k._id} value={k._id} className="text-gray-900">
//                     {k.nama || k.namaKaryawan} - {k.jabatan}
//                   </option>
//                 ))}
//             </select>
//           </div>

//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Batas Waktu (Deadline)
//             </label>
//             <input
//               type="date"
//               required
//               className="w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 bg-white"
//               value={form.deadline}
//               onChange={(e) => setForm({ ...form, deadline: e.target.value })}
//             />
//           </div>
//         </div>

//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-1">
//             Judul Penugasan
//           </label>
//           <input
//             type="text"
//             required
//             placeholder="Contoh: Pengecekan Stok Gudang & Laporan Harian"
//             className="w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 bg-white"
//             value={form.judulTugas}
//             onChange={(e) => setForm({ ...form, judulTugas: e.target.value })}
//           />
//         </div>

//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-1">
//             Deskripsi / Instruksi Pekerjaan
//           </label>
//           <textarea
//             rows={3}
//             required
//             placeholder="Tuliskan detail instruksi pekerjaan yang harus diselesaikan karyawan..."
//             className="w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 bg-white"
//             value={form.deskripsi}
//             onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
//           />
//         </div>

//         <button
//           type="submit"
//           disabled={loading}
//           className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition cursor-pointer"
//         >
//           {loading ? 'Mengirim...' : '📤 Kirim Penugasan ke Karyawan'}
//         </button>
//       </form>

//       <div className="bg-white text-gray-900 rounded-xl shadow border overflow-hidden">
//         <div className="p-5 border-b">
//           <h2 className="text-lg font-bold text-gray-800">
//             Monitoring Penugasan Karyawan
//           </h2>
//         </div>

//         <table className="w-full text-sm text-left text-gray-900">
//           <thead className="bg-gray-100 text-gray-700 uppercase text-xs">
//             <tr>
//               <th className="p-4">Karyawan</th>
//               <th className="p-4">Judul Tugas</th>
//               <th className="p-4">Deadline</th>
//               <th className="p-4 text-center">Status</th>
//             </tr>
//           </thead>
//           <tbody className="divide-y divide-gray-200">
//             {daftarTugas.length === 0 ? (
//               <tr>
//                 <td colSpan={4} className="p-6 text-center text-gray-500">
//                   Belum ada penugasan yang diberikan.
//                 </td>
//               </tr>
//             ) : (
//               daftarTugas.map((tugas) => (
//                 <tr key={tugas._id} className="hover:bg-gray-50">
//                   <td className="p-4 font-semibold text-gray-900">
//                     {tugas.namaKaryawan}
//                   </td>
//                   <td className="p-4">
//                     <p className="font-medium text-gray-900">{tugas.judulTugas}</p>
//                     <p className="text-xs text-gray-500">{tugas.deskripsi}</p>
//                   </td>
//                   <td className="p-4 text-gray-700">{tugas.deadline}</td>
//                   <td className="p-4 text-center">
//                     <span
//                       className={`px-3 py-1 text-xs font-semibold rounded-full ${
//                         tugas.status === 'Selesai'
//                           ? 'bg-green-100 text-green-800'
//                           : 'bg-amber-100 text-amber-800'
//                       }`}
//                     >
//                       {tugas.status}
//                     </span>
//                   </td>
//                 </tr>
//               ))
//             )}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// }

'use client';

import { useState, useEffect } from 'react';

export default function KelolaPenugasanAdmin() {
  const [karyawanList, setKaryawanList] = useState<any[]>([]);
  const [daftarTugas, setDaftarTugas] = useState<any[]>([]);
  const [fileSurat, setFileSurat] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    karyawanId: '',
    namaKaryawan: '',
    judulTugas: '',
    deskripsi: '',
    deadline: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  //2
  const fetchData = async () => {
    try {
      const [resKaryawan, resTugas] = await Promise.all([
        fetch('/api/karyawan'),
        fetch('/api/tugas'),
      ]);

      if (resKaryawan.ok) {
        const jsonK = await resKaryawan.json();
        const listK = Array.isArray(jsonK) ? jsonK : jsonK.data || jsonK.karyawan || [];
        setKaryawanList(listK);
      }

      if (resTugas.ok) {
        const jsonT = await resTugas.json();
        const listT = Array.isArray(jsonT) ? jsonT : jsonT.data || [];
        setDaftarTugas(listT);
      }
    } catch (error) {
      console.error('Gagal mengambil data:', error);
    }
  };

  //3
    const handlePilihKaryawan = (id: string) => {
    const target = karyawanList.find((k) => k._id === id);
    if (!target) {
      setForm({ ...form, karyawanId: '', namaKaryawan: '' });
      return;
    }

    setForm({
      ...form,
      karyawanId: target._id,
      namaKaryawan: target.nama || target.namaKaryawan || '',
    });
  };

  const handleKirimTugas = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let fileSuratUrl = '';
      let namaFileSurat = '';

      // 1. Jika admin melampirkan file surat penugasan, upload terlebih dahulu
      if (fileSurat) {
        const formData = new FormData();
        formData.append('file', fileSurat);

        const resUpload = await fetch('/api/tugas/upload', {
          method: 'POST',
          body: formData,
        });

        if (!resUpload.ok) {
          alert('⚠️ Gagal mengunggah file surat penugasan.');
          setLoading(false);
          return;
        }

        const dataUpload = await resUpload.json();
        fileSuratUrl = dataUpload.url;
        namaFileSurat = dataUpload.namaFile;
      }

      // 2. Simpan data penugasan beserta link suratnya ke database
      const res = await fetch('/api/tugas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          fileSuratUrl,
          namaFileSurat,
          status: 'Menunggu',
        }),
      });

      if (res.ok) {
        alert('✅ Surat penugasan berhasil dikirim ke karyawan!');
        setForm({
          karyawanId: '',
          namaKaryawan: '',
          judulTugas: '',
          deskripsi: '',
          deadline: '',
        });
        setFileSurat(null);
        // Reset input file HTML
        const fileInput = document.getElementById('input-surat-tugas') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
        fetchData();
      } else {
        alert('⚠️ Gagal menyimpan penugasan.');
      }
    } catch (error) {
      alert('Terjadi kesalahan saat memproses penugasan.');
    } finally {
      setLoading(false);
    }
  };

  //4
    return (
    <div className="p-6 max-w-6xl mx-auto space-y-8">
      <h1 className="text-2xl font-bold text-white">
        Administrasi Surat Penugasan Karyawan
      </h1>

      <form
        onSubmit={handleKirimTugas}
        className="bg-white text-gray-900 p-6 rounded-xl shadow border space-y-4"
      >
        <h2 className="font-semibold text-lg text-gray-800 border-b pb-2">
          Upload & Kirim Surat Penugasan Baru
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Pilih Karyawan Penerima Tugas
            </label>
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
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Batas Waktu (Deadline)
            </label>
            <input
              type="date"
              required
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 bg-white"
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
            />
          </div>
        </div>

     //5

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Judul Penugasan
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Surat Tugas Proyek Instalasi Cabang Malang"
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 bg-white"
              value={form.judulTugas}
              onChange={(e) => setForm({ ...form, judulTugas: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Upload File Surat Penugasan (PDF / DOC / Gambar)
            </label>
            <input
              id="input-surat-tugas"
              type="file"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              required
              onChange={(e) => setFileSurat(e.target.files?.[0] || null)}
              className="w-full border border-gray-300 rounded-lg p-2 text-sm text-gray-900 bg-gray-50 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Catatan / Ringkasan Instruksi
          </label>
          <textarea
            rows={3}
            required
            placeholder="Tuliskan ringkasan instruksi pekerjaan yang tercantum dalam surat..."
            className="w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 bg-white"
            value={form.deskripsi}
            onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition cursor-pointer"
        >
          {loading ? 'Mengunggah & Mengirim...' : '📤 Upload Surat & Kirim Penugasan'}
        </button>
      </form>

      <div className="bg-white text-gray-900 rounded-xl shadow border overflow-hidden">
        <div className="p-5 border-b">
          <h2 className="text-lg font-bold text-gray-800">
            Monitoring Surat Penugasan Karyawan
          </h2>
        </div>

        <table className="w-full text-sm text-left text-gray-900">
          <thead className="bg-gray-100 text-gray-700 uppercase text-xs">
            <tr>
              <th className="p-4">Karyawan</th>
              <th className="p-4">Judul & Surat Tugas</th>
              <th className="p-4">Deadline</th>
              <th className="p-4 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {daftarTugas.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-6 text-center text-gray-500">
                  Belum ada surat penugasan yang dikirim.
                </td>
              </tr>
            ) : (
              daftarTugas.map((tugas) => (
                <tr key={tugas._id} className="hover:bg-gray-50">
                  <td className="p-4 font-semibold text-gray-900">
                    {tugas.namaKaryawan}
                  </td>
                  <td className="p-4 space-y-1">
                    <p className="font-medium text-gray-900">{tugas.judulTugas}</p>
                    <p className="text-xs text-gray-500">{tugas.deskripsi}</p>
                    {tugas.fileSuratUrl && (
                      <a
                        href={tugas.fileSuratUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline mt-1"
                      >
                        📄 Lihat Surat ({tugas.namaFileSurat || 'Dokumen'})
                      </a>
                    )}
                  </td>
                  <td className="p-4 text-gray-700">{tugas.deadline}</td>
                  <td className="p-4 text-center">
                    <span
                      className={`px-3 py-1 text-xs font-semibold rounded-full ${
                        tugas.status === 'Selesai'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {tugas.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

