import { NextResponse } from "next/server";

import { auth } from "@/auth";
import dbConnect from "@/lib/mongoose";
import { toPlainObject } from "@/lib/serialize";
import Product from "@/models/Product";

export const runtime = "nodejs";

export async function GET() {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();

  const query = session.user.role === "manager" ? {} : { available: true };
  const products = await Product.find(query).sort({ name: 1 });

  return NextResponse.json(toPlainObject(products));
}
