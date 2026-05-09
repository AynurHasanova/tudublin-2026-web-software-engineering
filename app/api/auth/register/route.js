import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";

import dbConnect from "@/lib/mongoose";
import User from "@/models/User";

export const runtime = "nodejs";

const registerSchema = z.object({
  name: z.string().trim().min(1, "Full name is required"),
  email: z.string().email("A valid email address is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export async function POST(request) {
  try {
    const body = await request.json();
    const parsedBody = registerSchema.safeParse(body);

    if (!parsedBody.success) {
      return NextResponse.json(
        { message: parsedBody.error.issues[0]?.message || "Invalid registration data" },
        { status: 400 }
      );
    }

    const { name, email, password } = parsedBody.data;

    await dbConnect();

    const normalizedEmail = email.toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });

    if (existing) {
      return NextResponse.json(
        { message: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashed,
      role: "customer",
    });

    return NextResponse.json(
      {
        id: user._id.toString(),
        message: "User created",
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json({ message: "Unable to register user" }, { status: 500 });
  }
}
