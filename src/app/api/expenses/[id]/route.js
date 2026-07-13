import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import dbConnect from '@/lib/dbConnect';
import Expense from '@/models/Expense';

// Helper to authenticate user from cookies
async function authenticate() {
  const cookieStore = await cookies();
  const tokenCookie = cookieStore.get('token');

  if (!tokenCookie || !tokenCookie.value) {
    return null;
  }

  try {
    const decoded = jwt.verify(tokenCookie.value, process.env.JWT_SECRET);
    return decoded;
  } catch (err) {
    return null;
  }
}

// DELETE /api/expenses/[id] - Delete an expense by ID
export async function DELETE(req, { params }) {
  try {
    const user = await authenticate();
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized: Access denied' },
        { status: 401 }
      );
    }

    if (user.role === 'sales-staff') {
      return NextResponse.json(
        { error: 'Forbidden: Access denied' },
        { status: 403 }
      );
    }

    await dbConnect();

    // Await params as per Next.js 16 requirements
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: 'Expense ID is required' },
        { status: 400 }
      );
    }

    const expense = await Expense.findById(id);
    if (!expense) {
      return NextResponse.json(
        { error: 'Expense record not found' },
        { status: 404 }
      );
    }

    await Expense.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: 'Expense deleted successfully',
    });
  } catch (error) {
    console.error('DELETE Expense API Error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error: ' + error.message },
      { status: 500 }
    );
  }
}
