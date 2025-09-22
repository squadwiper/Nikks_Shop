const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const cookieParser = require('cookie-parser');
const session = require('express-session');

const Product = require('./models/product');
const User = require('./models/user');
const Order = require('./models/order');

const app = express();
const PORT = 3000;

// --- DATABASE CONNECTION ---
const dbURI = 'mongodb+srv://nikks_shop:Rajput123@cluster0.r8gh3ej.mongodb.net/NikksShopDB?retryWrites=true&w=majority&appName=Cluster0';

mongoose.connect(dbURI)
    .then(() => console.log('✅ Database connected successfully!'))
    .catch(err => console.log('❌ Database connection error:', err));

// --- Middleware ---
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(cookieParser());
app.use(session({ secret: 'a_secret_key_to_sign_the_cookie', resave: false, saveUninitialized: false, cookie: { maxAge: 1000 * 60 * 60 * 24 } }));

const requireLogin = (req, res, next) => { if (!req.session.user) { return res.status(401).json({ message: 'You must be logged in.' }); } next(); };

// --- API ROUTES ---
// AUTH
app.get('/api/check-auth', (req, res) => {
    if (req.session.user) {
        // ADDED CHECK: Is the user an admin?
        const isAdmin = req.session.user.email === 'admin@nikks.shop';
        res.status(200).json({ loggedIn: true, user: req.session.user, isAdmin: isAdmin });
    } else {
        res.status(200).json({ loggedIn: false });
    }
});
app.post('/api/logout', (req, res) => { req.session.destroy(err => { if (err) return res.status(500).json({ message: 'Could not log out' }); res.clearCookie('connect.sid'); res.status(200).json({ message: 'Logout successful' }); }); });
app.post('/api/signup', async (req, res) => { try { const { username, email, password } = req.body; const existingUser = await User.findOne({ email }); if (existingUser) return res.status(400).json({ message: 'Email already in use.' }); const salt = await bcrypt.genSalt(10); const hashedPassword = await bcrypt.hash(password, salt); const newUser = new User({ username, email, password: hashedPassword }); await newUser.save(); res.status(201).json({ message: 'User created successfully!' }); } catch (err) { res.status(500).json({ message: 'Server error' }); } });
app.post('/api/login', async (req, res) => { try { const { email, password } = req.body; const user = await User.findOne({ email }); if (!user) return res.status(400).json({ message: 'Invalid credentials' }); const isMatch = await bcrypt.compare(password, user.password); if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' }); req.session.user = { id: user._id, username: user.username, email: user.email }; res.status(200).json({ message: 'Login successful!' }); } catch (err) { res.status(500).json({ message: 'Server error' }); } });

// PRODUCTS
app.get('/api/products', async (req, res) => { try { const filter = {}; if (req.query.category) filter.category = req.query.category; const products = await Product.find(filter); res.json(products); } catch (err) { res.status(500).json({ message: 'Server error' }); } });
app.post('/api/products', async (req, res) => { try { const { name, price, image, category } = req.body; const newProduct = new Product({ name, price, image, category }); await newProduct.save(); res.status(201).json({ message: 'Product added!', product: newProduct }); } catch(err) { res.status(500).json({ message: 'Server error' }); } });
app.delete('/api/products/:id', async (req, res) => { try { await Product.findByIdAndDelete(req.params.id); res.status(200).json({ message: 'Product deleted!' }); } catch (err) { res.status(500).json({ message: 'Server error' }); } });

// ORDERS
app.post('/api/orders', requireLogin, async (req, res) => { try { const { cart, address, totalAmount } = req.body; const newOrder = new Order({ user: req.session.user.id, products: cart.map(item => ({ name: item.name, price: item.price, quantity: item.quantity })), totalAmount: totalAmount, shippingAddress: address }); await newOrder.save(); res.status(201).json({ message: 'Order placed!', orderId: newOrder._id }); } catch (err) { res.status(500).json({ message: 'Server error' }); } });
app.get('/api/orders', async (req, res) => { try { const orders = await Order.find({}).populate('user', 'email').sort({ createdAt: -1 }); res.json(orders); } catch (err) { res.status(500).json({ message: 'Server error' }); } });
app.put('/api/orders/:id/status', async (req, res) => { try { const { status } = req.body; const order = await Order.findByIdAndUpdate(req.params.id, { status: status }, { new: true }); res.json(order); } catch (err) { res.status(500).json({ message: 'Server error' }); } });
app.get('/api/my-orders', requireLogin, async (req, res) => { try { const orders = await Order.find({ user: req.session.user.id }).sort({ createdAt: -1 }); res.json(orders); } catch (err) { res.status(500).json({ message: 'Server error' }); } });

// --- Server Listener ---
app.listen(PORT, () => {
    console.log(`Server is running! Your shop is now live at http://localhost:${PORT}`);
});