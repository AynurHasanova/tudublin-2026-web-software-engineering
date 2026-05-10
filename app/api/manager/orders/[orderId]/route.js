import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { z } from "zod";

import { auth } from "@/auth";
import dbConnect from "@/lib/mongoose";
import { toPlainObject } from "@/lib/serialize";
import Order from "@/models/Order";

export const runtime = "nodejs";

const updateStatusSchema = z.object({
  status: z.enum(["placed", "preparing", "delivered", "cancelled"]),
});

export async function PATCH(request, { params }) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  if (session.user.role !== "manager") {
    return NextResponse.json({ message: "Manager access required" }, { status: 403 });
  }

  const { orderId } = await params;

  if (!mongoose.isValidObjectId(orderId)) {
    return NextResponse.json({ message: "Invalid order id" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsedBody = updateStatusSchema.safeParse(body);

    if (!parsedBody.success) {
      return NextResponse.json(
        { message: parsedBody.error.issues[0]?.message || "Invalid status" },
        { status: 400 }
      );
    }

    await dbConnect();

    const order = await Order.findByIdAndUpdate(
      orderId,
      { status: parsedBody.data.status },
      { new: true, runValidators: true }
    ).populate("userId", "name email");

    if (!order) {
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }

    return NextResponse.json(toPlainObject(order));
  } catch (error) {
    return NextResponse.json({ message: "Unable to update order status" }, { status: 500 });
  }
}
