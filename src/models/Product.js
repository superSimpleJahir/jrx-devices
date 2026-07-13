import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema({
  brand: { 
    type: String, 
    required: [true, 'Please enter product brand'] 
  },
  model: { 
    type: String, 
    required: [true, 'Please enter product model'] 
  },
  imei1: { 
    type: String, 
    required: [true, 'Please enter IMEI 1'], 
    unique: true 
  },
  imei2: { 
    type: String, 
    unique: true, 
    sparse: true 
  },
  ram: { 
    type: String, 
    required: [true, 'Please enter RAM size'] 
  },
  rom: { 
    type: String, 
    required: [true, 'Please enter ROM size'] 
  },
  color: { 
    type: String, 
    required: [true, 'Please enter color'] 
  },
  costPrice: { 
    type: Number, 
    required: [true, 'Please enter cost price'] 
  },
  sellingPrice: { 
    type: Number, 
    required: [true, 'Please enter selling price'] 
  },
  supplier: { 
    type: String, 
    required: [true, 'Please enter supplier name'] 
  },
  purchaseDate: { 
    type: Date, 
    required: [true, 'Please select purchase date'],
    default: Date.now 
  },
  status: { 
    type: String, 
    enum: ['In Stock', 'Sold'], 
    default: 'In Stock' 
  }
}, { 
  timestamps: true 
});

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);
