import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="max-w-lg w-full bg-white rounded-2xl shadow-md p-8 text-center">
        <span className="inline-block text-xs font-semibold uppercase tracking-wider bg-blue-100 text-blue-700 px-3 py-1 rounded-full mb-4">
          Sistem Informasi Manajemen
        </span>
        <h1 className="text-3xl font-bold text-gray-800 mb-3">
          Sistem Informasi Anindo
        </h1>
        <p className="text-sm text-gray-600 mb-8 leading-relaxed">
          Platform terintegrasi untuk pengelolaan data master karyawan, penilaian indikator kinerja bulanan, dan perhitungan penggajian otomatis.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/login"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition"
          >
            Masuk ke Sistem (Login)
          </Link>
          <Link
            href="/register"
            className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold px-6 py-2.5 rounded-lg text-sm transition"
          >
            Daftar Akun Baru
          </Link>
        </div>
      </div>
    </div>
  );
}
