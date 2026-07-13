import mongoose from 'mongoose';

const ExpenseSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: [true, 'Please enter expense title'] 
  },
  category: { 
    type: String, 
    enum: ['Rent', 'Utility', 'Salary', 'Transport', 'Others'], 
    required: [true, 'Please select expense category'] 
  },
  amount: { 
    type: Number, 
    required: [true, 'Please enter expense amount'] 
  },
  expenseDate: { 
    type: Date, 
    required: [true, 'Please select expense date'], 
    default: Date.now 
  },
  notes: { 
    type: String 
  }
}, { 
  timestamps: true 
});

export default mongoose.models.Expense || mongoose.model('Expense', ExpenseSchema);
