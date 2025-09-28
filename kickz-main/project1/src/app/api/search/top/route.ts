import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET(req: NextRequest) {
  const limit = Number(req.nextUrl.searchParams.get("limit")) || 10;

  try {
    const [rows] = await pool.query(
      `SELECT term, COUNT(*) as cnt FROM search_log GROUP BY term ORDER BY cnt DESC LIMIT ?`,
      [limit]
    );

    return NextResponse.json(rows);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to get top searches" }, { status: 500 });
  }
}
