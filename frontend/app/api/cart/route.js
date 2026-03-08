import { NextResponse } from 'next/server';

const DJANGO_API_URL = process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://127.0.0.1:8000/api';

export async function GET(request) {
  const authHeader = request.headers.get('authorization');
  const res = await fetch(`${DJANGO_API_URL}/cart/`, {
    headers: { 'Authorization': authHeader },
  });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
