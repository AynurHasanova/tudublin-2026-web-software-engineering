import { NextResponse } from "next/server";

import { auth } from "@/auth";
import dbConnect from "@/lib/mongoose";
import { toPlainObject } from "@/lib/serialize";
import Order from "@/models/Order";
import Product from "@/models/Product";

export const runtime = "nodejs";

export async function GET() {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();

  const orders = await Order.find({ userId: session.user.id }).sort({ createdAt: -1 });
  return NextResponse.json(toPlainObject(orders));
}

export async function POST(request) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  if (session.user.role !== "customer") {
    return NextResponse.json(
      { message: "Only customers can place orders" },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { message: "Order must contain at least one item" },
        { status: 400 }
      );
    }

    // Normalize the payload so the route accepts both UI cart objects and minimal API input.
    const normalizedItems = body.items
      .map((item) => ({
        productId: item.productId || item._id,
        quantity: Number(item.quantity ?? item.qty),
      }))
      .filter((item) => item.productId && item.quantity > 0);

    if (normalizedItems.length === 0) {
      return NextResponse.json({ message: "Order items are invalid" }, { status: 400 });
    }

    await dbConnect();

    const products = await Product.find({
      _id: { $in: normalizedItems.map((item) => item.productId) },
      available: true,
    });

    if (products.length !== normalizedItems.length) {
      return NextResponse.json(
        { message: "One or more products are unavailable" },
        { status: 400 }
      );
    }

    // Snapshot the current product price into the order so later price changes do not rewrite history.
    const productMap = new Map(products.map((product) => [product._id.toString(), product]));
    const orderItems = normalizedItems.map((item) => {
      const product = productMap.get(item.productId.toString());

      return {
        productId: product._id,
        name: product.name,
        quantity: item.quantity,
        priceAtPurchase: product.price,
      };
    });

    const total = Number(
      orderItems
        .reduce((sum, item) => sum + item.quantity * item.priceAtPurchase, 0)
        .toFixed(2)
    );

    const order = await Order.create({
      userId: session.user.id,
      items: orderItems,
      total,
      status: "placed",
    });

    return NextResponse.json(toPlainObject(order), { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: "Unable to create order" }, { status: 500 });
  }
}
