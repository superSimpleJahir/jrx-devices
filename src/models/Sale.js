import mongoose from 'mongoose';

const SaleSchema = new mongoose.Schema({
  invoiceNumber: { 
    type: String, 
    required: true, 
    unique: true 
  },
  customerName: { 
    type: String, 
    required: [true, 'Please enter customer name'] 
  },
  customerShopName: { 
    type: String 
  },
  customerPhone: { 
    type: String, 
    required: [true, 'Please enter customer phone number'] 
  },
  customerAddress: { 
    type: String, 
    required: [true, 'Please enter customer address'] 
  },
  paymentMethod: { 
    type: String, 
    enum: ['COD', 'Bkash', 'Nagad', 'Bank Transfer'], 
    required: [true, 'Please select payment method'] 
  },
  items: [{
    productId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Product', 
      required: true 
    },
    brand: String,
    model: String,
    imei1: String,
    imei2: String,
    actualPrice: { 
      type: Number, 
      required: true 
    }
  }],
  subTotal: { 
    type: Number, 
    required: true 
  },
  discount: { 
    type: Number, 
    default: 0 
  },
  grandTotal: { 
    type: Number, 
    required: true 
  },
  saleDate: { 
    type: Date, 
    required: true, 
    default: Date.now 
  }
}, { 
  timestamps: true 
});

export default mongoose.models.Sale || mongoose.model('Sale', SaleSchema);
