import { NextResponse } from "next/server";

// API route to set demo token cookie

export async function POST(request) {
  const { token } = await request.json();

  if (!token) {
    return NextResponse.json({ error: "No token provided" }, { status: 400 });
  }

  // Create response
  const response = NextResponse.json({ success: true, token });

  // Set token as cookie
  response.cookies.set("demo-token", token, {
    httpOnly: false, // Can be read by client (demo only - use httpOnly: true in production)
    secure: process.env.NODE_ENV === "production", // HTTPS only in production
    sameSite: "strict",
    maxAge: 60 * 60 * 24, // 24 hours
  });

  return response;
}
