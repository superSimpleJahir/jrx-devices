import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import dbConnect from '@/lib/dbConnect';
import Product from '@/models/Product';
import Sale from '@/models/Sale';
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

// GET /api/dashboard/stats - Fetch aggregated stats and chart data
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

    const { searchParams } = new URL(req.url);
    const startDateStr = searchParams.get('startDate');
    const endDateStr = searchParams.get('endDate');

    let start = new Date();
    if (startDateStr) {
      const parsedStart = new Date(startDateStr);
      if (!isNaN(parsedStart.getTime())) {
        start = parsedStart;
      } else {
        start.setDate(start.getDate() - 30);
      }
    } else {
      start.setDate(start.getDate() - 30);
    }
    start.setHours(0, 0, 0, 0);

    let end = new Date();
    if (endDateStr) {
      const parsedEnd = new Date(endDateStr);
      if (!isNaN(parsedEnd.getTime())) {
        end = parsedEnd;
      }
    }
    end.setHours(23, 59, 59, 999);

    // Fetch sales and populate products (costPrice is required)
    const sales = await Sale.find({
      saleDate: { $gte: start, $lte: end }
    }).populate('items.productId');

    // Fetch expenses
    const expenses = await Expense.find({
      expenseDate: { $gte: start, $lte: end }
    });

    // 1. Calculations
    const totalRevenue = sales.reduce((sum, s) => sum + s.grandTotal, 0);
    
    let totalCOGS = 0;
    sales.forEach(sale => {
      sale.items.forEach(item => {
        totalCOGS += item.productId?.costPrice || 0;
      });
    });

    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const netProfit = totalRevenue - totalCOGS - totalExpenses;

    // 2. Format grouped chart data (chronological timeline)
    const chartDataMap = new Map();
    const currentDate = new Date(start);
    const maxDays = 180; // Safeguard
    let count = 0;

    while (currentDate <= end && count < maxDays) {
      const dateLabel = currentDate.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
      chartDataMap.set(dateLabel, { date: dateLabel, sales: 0, costs: 0, expenses: 0, cogs: 0 });
      currentDate.setDate(currentDate.getDate() + 1);
      count++;
    }

    // Populate chart sales and COGS
    sales.forEach(sale => {
      const saleDateObj = new Date(sale.saleDate);
      const dateLabel = saleDateObj.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
      
      let saleCOGS = 0;
      sale.items.forEach(item => {
        saleCOGS += item.productId?.costPrice || 0;
      });

      if (chartDataMap.has(dateLabel)) {
        const dayData = chartDataMap.get(dateLabel);
        dayData.sales += sale.grandTotal;
        dayData.cogs += saleCOGS;
        dayData.costs += saleCOGS;
      } else {
        chartDataMap.set(dateLabel, {
          date: dateLabel,
          sales: sale.grandTotal,
          costs: saleCOGS,
          expenses: 0,
          cogs: saleCOGS
        });
      }
    });

    // Populate chart expenses
    expenses.forEach(expense => {
      const expenseDateObj = new Date(expense.expenseDate);
      const dateLabel = expenseDateObj.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });

      if (chartDataMap.has(dateLabel)) {
        const dayData = chartDataMap.get(dateLabel);
        dayData.expenses += expense.amount;
        dayData.costs += expense.amount;
      } else {
        chartDataMap.set(dateLabel, {
          date: dateLabel,
          sales: 0,
          costs: expense.amount,
          expenses: expense.amount,
          cogs: 0
        });
      }
    });

    const chartData = Array.from(chartDataMap.values());

    // 3. Format expense breakdown by category for Pie chart
    const expenseCategories = {
      Rent: 0,
      Utility: 0,
      Salary: 0,
      Transport: 0,
      Others: 0
    };

    expenses.forEach(e => {
      if (expenseCategories[e.category] !== undefined) {
        expenseCategories[e.category] += e.amount;
      } else {
        expenseCategories.Others += e.amount;
      }
    });

    const expensePieData = Object.keys(expenseCategories).map(cat => ({
      name: cat,
      value: expenseCategories[cat]
    })).filter(item => item.value > 0);

    return NextResponse.json({
      success: true,
      stats: {
        totalRevenue,
        totalCOGS,
        totalExpenses,
        netProfit
      },
      chartData,
      expensePieData
    });

  } catch (error) {
    console.error('GET Dashboard Stats API Error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error: ' + error.message },
      { status: 500 }
    );
  }
}
