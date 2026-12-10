import express from "express";
import { adminOnly } from "../Middlewares/adminMiddleware.js";
import { 
  updateStock, 
  updatePrice, 
  updateDiscount,
  editProduct,
  updateProduct,
  bulkPriceUpdate,
  bulkUpdateByCategory,
  bulkUpdateByBrand,
  getLowStockProducts,
  getDiscountedProducts,
  getAllProducts,
  getAllOrders,
  updateOrderStatus,
  getDashboardStats,
  updateProductRatings
} from "../controllers/adminController.js";

export const adminRoute = express.Router();

// Product management - Individual updates
adminRoute.put("/products/:id/stock", adminOnly, updateStock);
adminRoute.put("/products/:id/price", adminOnly, updatePrice);
adminRoute.put("/products/:id/discount", adminOnly, updateDiscount);
adminRoute.put("/products/:id/edit", adminOnly, editProduct);
adminRoute.put("/products/:id", adminOnly, updateProduct);

// Bulk operations
adminRoute.put("/products/bulk/price", adminOnly, bulkPriceUpdate);
adminRoute.put("/products/bulk/category/:category", adminOnly, bulkUpdateByCategory);
adminRoute.put("/products/bulk/brand/:brand", adminOnly, bulkUpdateByBrand);

// Utility endpoints
adminRoute.get("/products/low-stock", adminOnly, getLowStockProducts);
adminRoute.get("/products/discounted", adminOnly, getDiscountedProducts);
adminRoute.get("/products", adminOnly, getAllProducts);

// Order management
adminRoute.get("/orders", adminOnly, getAllOrders);
adminRoute.put("/orders/:id/status", adminOnly, updateOrderStatus);

// Dashboard stats
adminRoute.get("/stats", adminOnly, getDashboardStats);

// Update all product ratings based on reviews
adminRoute.post("/products/update-ratings", adminOnly, updateProductRatings);
