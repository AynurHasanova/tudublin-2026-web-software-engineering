import { NextResponse } from "next/server";

import { auth } from "@/auth";
import dbConnect from "@/lib/mongoose";
import { toPlainObject } from "@/lib/serialize";
import Order from "@/models/Order";

export const runtime = "nodejs";

export async function GET() {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  if (session.user.role !== "manager") {
    return NextResponse.json({ message: "Manager access required" }, { status: 403 });
  }

  await dbConnect();

  const orders = await Order.find()
    .populate("userId", "name email")
    .sort({ createdAt: -1 });

  return NextResponse.json(toPlainObject(orders));
}
