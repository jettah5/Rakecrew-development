import { NextRequest, NextResponse } from "next/server";
import { isValidUkPostcode, lookupPostcode } from "@/lib/address";

export async function GET(req: NextRequest) {
  const postcode = req.nextUrl.searchParams.get("postcode") || "";
  if (!isValidUkPostcode(postcode)) {
    return NextResponse.json(
      { error: "Please enter a valid UK postcode" },
      { status: 400 }
    );
  }

  try {
    const addresses = await lookupPostcode(postcode);
    return NextResponse.json({ addresses });
  } catch {
    return NextResponse.json(
      { error: "Address lookup failed. Please enter manually." },
      { status: 502 }
    );
  }
}
