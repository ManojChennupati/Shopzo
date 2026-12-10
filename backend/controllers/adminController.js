import Product from "../models/ProductModel.js";
import Order from "../models/OrderModel.js";
import { sendOrderStatusEmail } from "../services/emailService.js";
import { updateAllProductRatings } from "../utils/updateAllProductRatings.js";

// Update single product stock
export const updateStock = async (req, res) => {
  try {
    const { stock } = req.body;
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { stock },
      { new: true }
    );
    
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    
    res.json({ message: "Stock updated successfully", product });
  } catch (err) {
    res.status(500).json({ message: "Failed to update stock", error: err.message });
  }
};

// Update single product price
export const updatePrice = async (req, res) => {
  try {
    const { price } = req.body;
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { price },
      { new: true }
    );
    
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    
    res.json({ message: "Price updated successfully", product });
  } catch (err) {
    res.status(500).json({ message: "Failed to update price", error: err.message });
  }
};

// Update single product discount
export const updateDiscount = async (req, res) => {
  try {
    const { discountPercentage } = req.body;
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { discountPercentage },
      { new: true }
    );
    
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    
    res.json({ message: "Discount updated successfully", product });
  } catch (err) {
    res.status(500).json({ message: "Failed to update discount", error: err.message });
  }
};

// Edit existing product - cost and discount
export const editProduct = async (req, res) => {
  try {
    const { price, discountPercentage, stock } = req.body;
    const updateData = {};
    
    if (price !== undefined) updateData.price = price;
    if (discountPercentage !== undefined) updateData.discountPercentage = discountPercentage;
    if (stock !== undefined) updateData.stock = stock;
    
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    
    res.json({ message: "Product updated successfully", product });
  } catch (err) {
    res.status(500).json({ message: "Failed to update product", error: err.message });
  }
};

// Update multiple product fields at once
export const updateProduct = async (req, res) => {
  try {
    const { price, stock, discountPercentage } = req.body;
    const updateData = {};
    
    if (price !== undefined) updateData.price = price;
    if (stock !== undefined) updateData.stock = stock;
    if (discountPercentage !== undefined) updateData.discountPercentage = discountPercentage;
    
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    
    res.json({ message: "Product updated successfully", product });
  } catch (err) {
    res.status(500).json({ message: "Failed to update product", error: err.message });
  }
};

// Bulk price update with percentage change
export const bulkPriceUpdate = async (req, res) => {
  try {
    const { percentage, operation } = req.body;

    if (!percentage || !['increase', 'decrease'].includes(operation)) {
        return res.status(400).json({ message: "Valid percentage and operation ('increase'|'decrease') are required" });
    }

    const products = await Product.find({});
    const bulkOps = products.map(product => ({
      updateOne: {
        filter: { _id: product._id },
        update: {
          price: operation === 'increase' 
            ? Math.round(product.price * (1 + percentage / 100) * 100) / 100
            : Math.round(product.price * (1 - percentage / 100) * 100) / 100
        }
      }
    }));
    
    const result = await Product.bulkWrite(bulkOps);
    
    res.json({
      message: `Bulk price ${operation} of ${percentage}% completed`,
      modifiedCount: result.modifiedCount
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to bulk update prices", error: err.message });
  }
};

// Bulk update products by category
export const bulkUpdateByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const { price, stock, discountPercentage } = req.body;
    const updateData = {};
    
    if (price !== undefined) updateData.price = price;
    if (stock !== undefined) updateData.stock = stock;
    if (discountPercentage !== undefined) updateData.discountPercentage = discountPercentage;
    
    const result = await Product.updateMany(
      { category: { $regex: category, $options: 'i' } },
      updateData
    );
    
    res.json({ 
      message: `Updated ${result.modifiedCount} products in category: ${category}`,
      modifiedCount: result.modifiedCount
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to bulk update products", error: err.message });
  }
};

// Bulk update products by brand
export const bulkUpdateByBrand = async (req, res) => {
  try {
    const { brand } = req.params;
    const { price, stock, discountPercentage } = req.body;
    const updateData = {};
    
    if (price !== undefined) updateData.price = price;
    if (stock !== undefined) updateData.stock = stock;
    if (discountPercentage !== undefined) updateData.discountPercentage = discountPercentage;
    
    const result = await Product.updateMany(
      { brand: { $regex: brand, $options: 'i' } },
      updateData
    );
    
    res.json({ 
      message: `Updated ${result.modifiedCount} products for brand: ${brand}`,
      modifiedCount: result.modifiedCount
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to bulk update products", error: err.message });
  }
};

// Get low stock products
export const getLowStockProducts = async (req, res) => {
  try {
    const { threshold = 10 } = req.query;
    const products = await Product.find({ 
      stock: { $lte: threshold },
      isActive: true 
    }).sort({ stock: 1 });
    
    res.json({ products, count: products.length });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch low stock products", error: err.message });
  }
};

// Get products with active discounts
export const getDiscountedProducts = async (req, res) => {
  try {
    const products = await Product.find({ 
      discountPercentage: { $gt: 0 },
      isActive: true 
    }).sort({ discountPercentage: -1 });
    
    res.json({ products, count: products.length });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch discounted products", error: err.message });
  }
};

// Get all products for admin management
export const getAllProducts = async (req, res) => {
  try {
    const { page = 1, limit = 20, category, brand, search } = req.query;
    const filter = {};
    
    if (category) filter.category = { $regex: category, $options: 'i' };
    if (brand) filter.brand = { $regex: brand, $options: 'i' };
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    const products = await Product.find(filter)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
      
    const total = await Product.countDocuments(filter);
    
    res.json({
      products,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch products", error: err.message });
  }
};

// Get all orders for admin
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('userId', 'name email phone')
      .populate('items.productId', 'title thumbnail price')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch orders", error: err.message });
  }
};

// Update order status
export const updateOrderStatus = async (req, res) => {
  try {
    const VALID_STATUSES = ['PLACED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
    const { orderStatus } = req.body;
    
    if (!VALID_STATUSES.includes(orderStatus)) {
      return res.status(400).json({ message: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}` });
    }
    
    // First, update the order
    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus },
      { new: true }
    );
    
    if (!updatedOrder) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Now fetch the complete order with user populated
    const order = await Order.findById(req.params.id)
      .populate('userId', 'name email')
      .populate('items.productId', 'title thumbnail');

    // Log order and user info for debugging
    console.log('Order updated:', {
      orderId: order._id,
      status: orderStatus,
      userId: order.userId?._id,
      userEmail: order.userId?.email,
      userName: order.userId?.name,
      hasItems: order.items?.length > 0
    });

    // Send email notification to the user
    if (order.userId && order.userId.email) {
      console.log(`📧 Sending order status email to: ${order.userId.email} for status: ${orderStatus}`);
      
      try {
        const emailResult = await sendOrderStatusEmail(
          order.userId.email,
          order.userId.name || 'Customer',
          order,
          orderStatus
        );
        console.log('✅ Email result:', emailResult);
        
        if (emailResult.success) {
          res.json({ 
            message: "Order status updated and email sent successfully", 
            order,
            emailSent: true 
          });
        } else {
          res.json({ 
            message: "Order status updated but email failed", 
            order,
            emailSent: false,
            emailError: emailResult.error 
          });
        }
      } catch (emailError) {
        console.error('❌ Email sending error:', emailError);
        res.json({ 
          message: "Order status updated but email failed", 
          order,
          emailSent: false,
          emailError: emailError.message 
        });
      }
    } else {
      console.log('⚠️ No user email found for order:', {
        hasUserId: !!order.userId,
        userId: order.userId?._id,
        hasEmail: !!order.userId?.email
      });
      res.json({ 
        message: "Order status updated (no email - user data missing)", 
        order,
        emailSent: false 
      });
    }
  } catch (err) {
    console.error('❌ Failed to update order status:', err);
    res.status(500).json({ message: "Failed to update order status", error: err.message });
  }
};

// Get dashboard stats
export const getDashboardStats = async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalRevenue = await Order.aggregate([
      { $match: { paymentStatus: 'PAID' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    
    res.json({
      totalProducts,
      totalOrders,
      totalRevenue: totalRevenue[0]?.total || 0
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch stats", error: err.message });
  }
};

// Update all product ratings based on reviews
export const updateProductRatings = async (req, res) => {
  try {
    await updateAllProductRatings();
    res.json({ message: "All product ratings updated successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to update product ratings", error: err.message });
  }
};