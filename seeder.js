const mongoose = require('mongoose');
const bcrypt = require('bcrypt'); // We need this to hash the admin password
const Product = require('./models/product');
const User = require('./models/user');

// --- IMPORTANT: PASTE YOUR CONNECTION STRING HERE ---
const dbURI = 'mongodb+srv://nikks_shop:Rajput123@cluster0.r8gh3ej.mongodb.net/NikksShopDB?retryWrites=true&w=majority&appName=Cluster0';

mongoose.connect(dbURI)
    .then(async () => {
        console.log('✅ Database connected for seeding.');
        
        // --- SEED PRODUCTS ---
        await Product.deleteMany({});
        console.log('🧹 Old products cleared.');
        const products = [
            // ... (full list of 15 products) ...
            { name: 'Gaming Laptop', price: 1200, image: 'https://placehold.co/300x300/1a1a1a/white?text=Laptop', category: 'Electronics' },
            { name: 'Wireless Headphones', price: 150, image: 'https://placehold.co/300x300/1a1a1a/white?text=Headphones', category: 'Electronics' },
            { name: 'Denim Jacket', price: 90, image: 'https://placehold.co/300x300/1a1a1a/white?text=Jacket', category: 'Fashion' },
            { name: 'Running Shoes', price: 110, image: 'https://placehold.co/300x300/1a1a1a/white?text=Shoes', category: 'Fashion' },
            { name: 'Coffee Maker', price: 60, image: 'https://placehold.co/300x300/1a1a1a/white?text=Coffee', category: 'Home' },
            { name: 'Plush Sofa', price: 750, image: 'https://placehold.co/300x300/1a1a1a/white?text=Sofa', category: 'Home' },
            { name: 'Sci-Fi Novel', price: 25, image: 'https://placehold.co/300x300/1a1a1a/white?text=Sci-Fi', category: 'Books' },
            { name: 'History Book', price: 45, image: 'https://placehold.co/300x300/1a1a1a/white?text=History', category: 'Books' },
            { name: 'Basketball', price: 30, image: 'https://placehold.co/300x300/1a1a1a/white?text=Ball', category: 'Sports' },
            { name: 'Yoga Mat', price: 20, image: 'https://placehold.co/300x300/1a1a1a/white?text=Mat', category: 'Sports' },
            { name: 'Face Cream', price: 50, image: 'https://placehold.co/300x300/1a1a1a/white?text=Cream', category: 'Beauty' },
            { name: 'LEGO Set', price: 80, image: 'https://placehold.co/300x300/1a1a1a/white?text=LEGO', category: 'Toys' },
            { name: 'Organic Honey', price: 15, image: 'https://placehold.co/300x300/1a1a1a/white?text=Honey', category: 'Groceries' },
            { name: 'Car Freshener', price: 5, image: 'https://placehold.co/300x300/1a1a1a/white?text=Car', category: 'Automotive' },
            { name: 'Smartphone Pro', price: 999, image: 'https://placehold.co/300x300/1a1a1a/white?text=Phone', category: 'Mobiles' },
        ];
        await Product.insertMany(products);
        console.log('🌱 Products seeded successfully!');

        // --- CREATE ADMIN USER ---
        const adminEmail = 'admin@nikks.shop';
        const adminPassword = 'adminpassword123';

        // Check if admin already exists
        const existingAdmin = await User.findOne({ email: adminEmail });
        if (!existingAdmin) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(adminPassword, salt);
            const adminUser = new User({
                username: 'Admin',
                email: adminEmail,
                password: hashedPassword,
            });
            await adminUser.save();
            console.log('👑 Admin user created successfully!');
            console.log(`   Email: ${adminEmail}`);
            console.log(`   Password: ${adminPassword} (Use this to log in)`);
        } else {
            console.log('👑 Admin user already exists.');
        }
        
        await mongoose.disconnect();
        console.log('🔌 Database disconnected.');
    })
    .catch(err => console.log('❌ Error during seeding:', err));