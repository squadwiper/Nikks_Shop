const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// This is the blueprint for our product data
const productSchema = new Schema({
    name: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    image: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true
    }
});

// Create the model from the blueprint and export it
const Product = mongoose.model('Product', productSchema);
module.exports = Product;