import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "./models/ProductModel.js";

dotenv.config();

const products = [
  {
    title: "Wireless Bluetooth Headphones",
    description: "Premium noise-cancelling wireless headphones with 30hr battery life.",
    price: 4999,
    discountPercentage: 20,
    stock: 50,
    brand: "SoundMax",
    category: "Electronics",
    thumbnail: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
    rating: 4.5,
    isActive: true
  },
  {
    title: "Running Shoes",
    description: "Lightweight and breathable running shoes for all terrains.",
    price: 2999,
    discountPercentage: 15,
    stock: 30,
    brand: "SpeedFit",
    category: "Footwear",
    thumbnail: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400",
    rating: 4.2,
    isActive: true
  },
  {
    title: "Stainless Steel Water Bottle",
    description: "Insulated 1L water bottle, keeps drinks cold for 24hrs.",
    price: 799,
    discountPercentage: 10,
    stock: 100,
    brand: "HydroLife",
    category: "Sports",
    thumbnail: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400",
    rating: 4.7,
    isActive: true
  },
  {
    title: "Mechanical Keyboard",
    description: "RGB backlit mechanical keyboard with tactile switches.",
    price: 3499,
    discountPercentage: 5,
    stock: 25,
    brand: "TypePro",
    category: "Electronics",
    thumbnail: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400",
    rating: 4.6,
    isActive: true
  },
  {
    title: "Cotton Casual T-Shirt",
    description: "100% cotton comfortable everyday t-shirt available in multiple colors.",
    price: 499,
    discountPercentage: 0,
    stock: 200,
    brand: "UrbanWear",
    category: "Clothing",
    thumbnail: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400",
    rating: 4.0,
    isActive: true
  },
  {
    title: "Smartwatch",
    description: "Fitness tracking smartwatch with heart rate monitor and GPS.",
    price: 8999,
    discountPercentage: 25,
    stock: 15,
    brand: "FitTech",
    category: "Electronics",
    thumbnail: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
    rating: 4.3,
    isActive: true
  }
];

await mongoose.connect(process.env.MONGO_URI);
console.log("DB connected");

await Product.deleteMany({});
await Product.insertMany(products);
console.log(`${products.length} products seeded successfully`);

await mongoose.disconnect();
