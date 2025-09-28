import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { term, parsedType, resultsCount } = await req.json();

    if (!term) return NextResponse.json({ error: "No term provided" }, { status: 400 });

    const [result] = await pool.query(
      "INSERT INTO search_log (term, parsed_type, results_count) VALUES (?, ?, ?)",
      [term, parsedType, resultsCount]
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to log search" }, { status: 500 });
  }
}
