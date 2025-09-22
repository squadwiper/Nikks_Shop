const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// This is the blueprint for our order data
const orderSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId, // Links to a User document
        ref: 'User',
        required: true
    },
    products: [{
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true }
    }],
    totalAmount: {
        type: Number,
        required: true
    },
    shippingAddress: {
        fullName: { type: String, required: true },
        address: { type: String, required: true },
        city: { type: String, required: true },
        pincode: { type: String, required: true },
        mobile: { type: String, required: true }
    },
    status: {
        type: String,
        default: 'Pending' // e.g., Pending, Shipped, Delivered
    }
}, { timestamps: true }); // Automatically adds 'createdAt' and 'updatedAt'

const Order = mongoose.model('Order', orderSchema);
module.exports = Order;