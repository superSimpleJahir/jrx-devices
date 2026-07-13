import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import dbConnect from '@/lib/dbConnect';
import Product from '@/models/Product';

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

// GET /api/products - Get products list with filtering and search
export async function GET(req) {
  try {
    const user = await authenticate();
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized: Access denied' },
        { status: 401 }
      );
    }

    await dbConnect();

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';

    const query = {};

    // Filter by status if specified and not 'All'
    if (status && status !== 'All') {
      query.status = status;
    }

    // Search by brand, model, imei1, or imei2 if search is provided
    if (search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { brand: searchRegex },
        { model: searchRegex },
        { imei1: searchRegex },
        { imei2: searchRegex }
      ];
    }

    // Retrieve products sorted by newest first
    let products = await Product.find(query).sort({ createdAt: -1 });

    if (user.role === 'sales-staff') {
      products = products.map(p => {
        const productObj = p.toObject();
        delete productObj.costPrice;
        return productObj;
      });
    }

    return NextResponse.json({
      success: true,
      products,
    });
  } catch (error) {
    console.error('GET Products API Error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

// POST /api/products - Create/Add a new product
export async function POST(req) {
  try {
    const user = await authenticate();
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized: Access denied' },
        { status: 401 }
      );
    }

    await dbConnect();

    const body = await req.json();
    const {
      brand,
      model,
      imei1,
      imei2,
      ram,
      rom,
      color,
      costPrice,
      sellingPrice,
      supplier,
      purchaseDate,
      status
    } = body;

    // Basic Validation
    if (!brand || !model || !imei1 || !ram || !rom || !color || !costPrice || !sellingPrice || !supplier) {
      return NextResponse.json(
        { error: 'All fields except IMEI 2 are required' },
        { status: 400 }
      );
    }

    const trimmedImei1 = imei1.trim();
    const trimmedImei2 = imei2 && imei2.trim() !== '' ? imei2.trim() : undefined;

    // Check unique constraints for imei1 and imei2
    const duplicateQuery = {
      $or: [
        { imei1: trimmedImei1 },
        { imei2: trimmedImei1 }
      ]
    };

    if (trimmedImei2) {
      duplicateQuery.$or.push({ imei1: trimmedImei2 });
      duplicateQuery.$or.push({ imei2: trimmedImei2 });
    }

    const existingProduct = await Product.findOne(duplicateQuery);
    if (existingProduct) {
      return NextResponse.json(
        { error: 'Duplicate IMEI: A phone with this IMEI 1 or IMEI 2 already exists in stock' },
        { status: 400 }
      );
    }

    // Create new product
    const product = new Product({
      brand: brand.trim(),
      model: model.trim(),
      imei1: trimmedImei1,
      imei2: trimmedImei2,
      ram: ram.trim(),
      rom: rom.trim(),
      color: color.trim(),
      costPrice: Number(costPrice),
      sellingPrice: Number(sellingPrice),
      supplier: supplier.trim(),
      purchaseDate: purchaseDate ? new Date(purchaseDate) : undefined,
      status: status || 'In Stock'
    });

    await product.save();

    return NextResponse.json({
      success: true,
      message: 'Product added to inventory successfully',
      product
    }, { status: 201 });

  } catch (error) {
    console.error('POST Product API Error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error: ' + error.message },
      { status: 500 }
    );
  }
}
