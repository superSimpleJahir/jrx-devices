import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import dbConnect from '@/lib/dbConnect';
import Product from '@/models/Product';
import Sale from '@/models/Sale';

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

// GET /api/sales - Get list of all sales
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

    // Fetch sales sorted by saleDate and createdAt newest first
    const sales = await Sale.find({}).sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      sales
    });
  } catch (error) {
    console.error('GET Sales API Error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

// POST /api/sales - Process a new sale (transaction-like rollback safety)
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
      customerName,
      customerShopName,
      customerPhone,
      customerAddress,
      paymentMethod,
      items,
      subTotal,
      discount,
      grandTotal,
      saleDate
    } = body;

    // Validation
    if (!customerName || !customerPhone || !customerAddress || !paymentMethod || !items || !items.length) {
      return NextResponse.json(
        { error: 'Missing required customer or items fields' },
        { status: 400 }
      );
    }

    if (typeof subTotal !== 'number' || typeof grandTotal !== 'number') {
      return NextResponse.json(
        { error: 'Invalid calculations for Subtotal or Grand Total' },
        { status: 400 }
      );
    }

    // 1. Generate Invoice Number (e.g. INV-10001)
    const lastSale = await Sale.findOne().sort({ createdAt: -1 });
    let nextInvoiceNum = 10001;
    if (lastSale && lastSale.invoiceNumber) {
      const match = lastSale.invoiceNumber.match(/INV-(\d+)/);
      if (match) {
        nextInvoiceNum = parseInt(match[1]) + 1;
      }
    }
    const invoiceNumber = `INV-${nextInvoiceNum}`;

    // 2. Validate all products exist and are "In Stock"
    const productIds = items.map(item => item.productId);
    const products = await Product.find({ _id: { $in: productIds } });

    if (products.length !== productIds.length) {
      return NextResponse.json(
        { error: 'One or more selected products were not found in inventory' },
        { status: 400 }
      );
    }

    const unavailableProducts = products.filter(p => p.status !== 'In Stock');
    if (unavailableProducts.length > 0) {
      const names = unavailableProducts.map(p => `${p.brand} ${p.model} (IMEI: ${p.imei1})`).join(', ');
      return NextResponse.json(
        { error: `The following products are already sold or unavailable: ${names}` },
        { status: 400 }
      );
    }

    // 3. Update Inventory (mark as Sold) with manual rollback setup
    const updatedProductIds = [];
    try {
      for (const item of items) {
        const updatedProduct = await Product.findOneAndUpdate(
          { _id: item.productId, status: 'In Stock' },
          { status: 'Sold' },
          { new: true }
        );

        if (!updatedProduct) {
          throw new Error(`Product ${item.brand} ${item.model} (IMEI: ${item.imei1}) could not be updated. It may have been sold by another user.`);
        }
        updatedProductIds.push(item.productId);
      }

      // 4. Create and save Sale document
      const sale = new Sale({
        invoiceNumber,
        customerName: customerName.trim(),
        customerShopName: customerShopName ? customerShopName.trim() : undefined,
        customerPhone: customerPhone.trim(),
        customerAddress: customerAddress.trim(),
        paymentMethod,
        items: items.map(item => ({
          productId: item.productId,
          brand: item.brand,
          model: item.model,
          imei1: item.imei1,
          imei2: item.imei2,
          actualPrice: Number(item.actualPrice)
        })),
        subTotal: Number(subTotal),
        discount: Number(discount || 0),
        grandTotal: Number(grandTotal),
        saleDate: saleDate ? new Date(saleDate) : undefined
      });

      await sale.save();

      return NextResponse.json({
        success: true,
        message: 'Sale completed and recorded successfully',
        sale
      }, { status: 201 });

    } catch (dbError) {
      // Rollback Inventory updates if any step fails
      if (updatedProductIds.length > 0) {
        await Product.updateMany(
          { _id: { $in: updatedProductIds } },
          { status: 'In Stock' }
        );
      }
      throw dbError;
    }

  } catch (error) {
    console.error('POST Sales API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
