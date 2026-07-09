import { NextResponse } from "next/server";

// This route is static-friendly: returns the same response every time.
// Required for `output: export` compatibility.
export const dynamic = "force-static";

export async function GET() {
  return NextResponse.json({ message: "Hello, world!" });
}
