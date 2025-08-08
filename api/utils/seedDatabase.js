const axios = require('axios');
const Product = require('../models/Product');
const Category = require('../models/Category');

const seedDatabase = async () => {
    try {
        const productCount = await Product.countDocuments();
        const categoryCount = await Category.countDocuments();

        console.log(`Product Count: ${productCount}, Category Count: ${categoryCount}`);

        if (productCount > 0 || categoryCount > 0) {
            console.log('✅ Database already seeded. Skipping seeding...');
            return;
        }

        console.log('🌱 Seeding database...');

        // 1. Fetch FakeStore API data
        const response = await axios.get('https://fakestoreapi.com/products');
        const productsData = response.data;

        // 2. Extract unique categories
        const uniqueCategories = [...new Set(productsData.map(p => p.category))];

        // 3. Insert categories
        const categoryDocs = await Category.insertMany(
            uniqueCategories.map(cat => ({
                systemName: cat.toLowerCase().replace(/\s+/g, '-'),
                displayName: cat
            }))
        );

        console.log(`✅ Inserted ${categoryDocs.length} categories`);

        // Map category names to ObjectId
        const categoryMap = {};
        categoryDocs.forEach(cat => {
            categoryMap[cat.displayName] = cat._id;
        });

        // 4. Prepare product data
        const productDocs = productsData.map(p => ({
            name: p.title,
            brand: null,
            quantity: Math.floor(Math.random() * 50) + 1,
            category: [categoryMap[p.category]],
            averageRating: p.rating?.rate || 0,
            totalRatingUsers: p.rating?.count || 0,
            soldBy: null,
            images: [],
            warranty: '1 Year Warranty',
            return: '7 Days Return',
            size: [],
            model: '',
            color: [],
            weight: [],
            description: p.description,
            highlights: p.description.substring(0, 200),
            tags: [p.category],
            price: p.price,
            discountRate: Math.floor(Math.random() * 20),
            videoURL: [],
            availableDistricts: ['baglung'], // Replace with your enum value
            remark: []
        }));

        // 5. Insert products
        await Product.insertMany(productDocs);
        console.log(`✅ Inserted ${productDocs.length} products`);

    } catch (error) {
        console.error('❌ Error in seedDatabase:', error);
    }
};

module.exports = seedDatabase;
