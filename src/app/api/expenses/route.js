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

// GET /api/expenses - Get all expenses
export async function GET(req) {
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

    // Retrieve all expenses sorted by expense date descending, then newest created first
    const expenses = await Expense.find({}).sort({ expenseDate: -1, createdAt: -1 });

    return NextResponse.json({
      success: true,
      expenses,
    });
  } catch (error) {
    console.error('GET Expenses API Error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error: ' + error.message },
      { status: 500 }
    );
  }
}

// POST /api/expenses - Create a new expense
export async function POST(req) {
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

    const body = await req.json();
    const { title, category, amount, expenseDate, notes } = body;

    // Validation
    if (!title || !category || amount === undefined || amount === null) {
      return NextResponse.json(
        { error: 'Title, Category, and Amount are required fields' },
        { status: 400 }
      );
    }

    if (isNaN(Number(amount)) || Number(amount) <= 0) {
      return NextResponse.json(
        { error: 'Amount must be a positive number' },
        { status: 400 }
      );
    }

    const validCategories = ['Rent', 'Utility', 'Salary', 'Transport', 'Others'];
    if (!validCategories.includes(category)) {
      return NextResponse.json(
        { error: 'Invalid category. Must be one of Rent, Utility, Salary, Transport, Others' },
        { status: 400 }
      );
    }

    const expense = new Expense({
      title: title.trim(),
      category,
      amount: Number(amount),
      expenseDate: expenseDate ? new Date(expenseDate) : new Date(),
      notes: notes ? notes.trim() : '',
    });

    await expense.save();

    return NextResponse.json({
      success: true,
      message: 'Expense recorded successfully',
      expense,
    }, { status: 201 });

  } catch (error) {
    console.error('POST Expense API Error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error: ' + error.message },
      { status: 500 }
    );
  }
}
