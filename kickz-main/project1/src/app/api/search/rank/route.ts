import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET(req: NextRequest) {
  const term = req.nextUrl.searchParams.get("term");
  if (!term) return NextResponse.json({ rank: null });

  try {
    const [rows] = await pool.query(
      `SELECT term, COUNT(*) as cnt FROM search_log GROUP BY term ORDER BY cnt DESC`
    );

    const rank = (rows as any[]).findIndex(r => r.term === term) + 1 || null;

    return NextResponse.json({ rank });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ rank: null });
  }
}
