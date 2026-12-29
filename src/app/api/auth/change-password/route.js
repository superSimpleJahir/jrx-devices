import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dbConnect from '@/lib/dbConnect';
import User from '@/models/User';

const MIN_LENGTH = 8;
const MAX_BYTES = 72; // bcrypt ignores everything past 72 bytes

export async function POST(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return NextResponse.json(
        { error: 'সেশন শেষ হয়ে গেছে। আবার লগইন করুন।' },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => null);
    const currentPassword = body?.currentPassword;
    const newPassword = body?.newPassword;

    if (
      typeof currentPassword !== 'string' ||
      typeof newPassword !== 'string' ||
      !currentPassword ||
      !newPassword
    ) {
      return NextResponse.json(
        { error: 'বর্তমান ও নতুন পাসওয়ার্ড উভয়ই আবশ্যক।' },
        { status: 400 }
      );
    }

    if (newPassword.length < MIN_LENGTH) {
      return NextResponse.json(
        { error: 'নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।' },
        { status: 400 }
      );
    }

    if (Buffer.byteLength(newPassword, 'utf8') > MAX_BYTES) {
      return NextResponse.json(
        { error: 'নতুন পাসওয়ার্ড অনেক বড়। ছোট করে দিন।' },
        { status: 400 }
      );
    }

    if (newPassword === currentPassword) {
      return NextResponse.json(
        { error: 'নতুন পাসওয়ার্ড আগেরটার থেকে আলাদা হতে হবে।' },
        { status: 400 }
      );
    }

    await dbConnect();
    const user = await User.findById(decoded.id);
    if (!user) {
      return NextResponse.json(
        { error: 'ইউজার পাওয়া যায়নি।' },
        { status: 404 }
      );
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return NextResponse.json(
        { error: 'বর্তমান পাসওয়ার্ড ভুল।' },
        { status: 400 }
      );
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Change Password API Error:', error);
    return NextResponse.json(
      { error: 'সার্ভার ত্রুটি। আবার চেষ্টা করুন।' },
      { status: 500 }
    );
  }
}
