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

// GET /api/products/[id] - Get a single product details and sale info if Sold
export async function GET(req, { params }) {
  try {
    const user = await authenticate();
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized: Access denied' },
        { status: 401 }
      );
    }

    await dbConnect();

    // Await params as per Next.js 16 requirements
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    const product = await Product.findById(id);
    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    let saleInfo = null;

    // If product status is Sold, find the sales record
    if (product.status === 'Sold') {
      const sale = await Sale.findOne({ 'items.productId': product._id });
      if (sale) {
        // Find the specific item's actual selling price
        const saleItem = sale.items.find(
          item => item.productId.toString() === product._id.toString()
        );

        saleInfo = {
          invoiceNumber: sale.invoiceNumber,
          customerName: sale.customerName,
          customerShopName: sale.customerShopName,
          customerPhone: sale.customerPhone,
          customerAddress: sale.customerAddress,
          paymentMethod: sale.paymentMethod,
          actualSalePrice: saleItem ? saleItem.actualPrice : product.sellingPrice,
          saleDate: sale.saleDate,
          saleId: sale._id,
        };
      }
    }

    let resultProduct = product.toObject();
    let resultSaleInfo = saleInfo;

    if (user.role === 'sales-staff') {
      delete resultProduct.costPrice;
    }

    return NextResponse.json({
      success: true,
      product: resultProduct,
      saleInfo: resultSaleInfo,
    });
  } catch (error) {
    console.error('GET Single Product API Error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error: ' + error.message },
      { status: 500 }
    );
  }
}
