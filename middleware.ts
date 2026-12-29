import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('token')?.value;

  // 1. Wajib login untuk mengakses halaman /dashboard
  if (pathname.startsWith('/dashboard') && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 2. Jika sudah login, verifikasi role dari token JWT
  if (token) {
    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
      const { payload } = await jwtVerify(token, secret);
      const role = payload.role as string;

      // Jika sudah login tapi membuka /login, arahkan sesuai role
      if (pathname === '/login') {
        const tujuan = role === 'karyawan' ? '/dashboard/karyawan' : '/dashboard';
        return NextResponse.redirect(new URL(tujuan, request.url));
      }

      // Karyawan hanya diizinkan mengakses /dashboard/karyawan
      if (
        role === 'karyawan' &&
        pathname.startsWith('/dashboard') &&
        !pathname.startsWith('/dashboard/karyawan')
      ) {
        return NextResponse.redirect(new URL('/dashboard/karyawan', request.url));
      }
    } catch (error) {
      // Token kedaluwarsa atau rusak -> bersihkan cookie & kembalikan ke /login
      if (pathname.startsWith('/dashboard')) {
        const response = NextResponse.redirect(new URL('/login', request.url));
        response.cookies.delete('token');
        return response;
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/login'],
};
