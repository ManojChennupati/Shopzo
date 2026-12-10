import User from "../models/userModel.js";
import { hash, compare } from "bcryptjs";
import { generateToken } from "../utils/jwt.js";
import { OAuth2Client } from "google-auth-library";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const register = async (req, res) => {
    try {
        const { email, password, name, phone, address } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: "Name, email, and password are required" });
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ message: "Invalid email format" });
        }
        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" });
        }

        // Block admin email from registration
        if (email === process.env.ADMIN_EMAIL) {
            return res.status(403).json({ message: "This email is reserved" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "Email already exists" });
        }

        const hashedPassword = await hash(password, 12);
        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            phone,
            address,
            role: "USER" // Force all registrations to be USER role
        });

        const token = generateToken(newUser);
        res.status(201).json({ 
            message: "User created successfully",
            token,
            user: { 
                id: newUser._id, 
                name: newUser.name, 
                email: newUser.email, 
                phone: newUser.phone,
                address: newUser.address,
                role: newUser.role 
            }
        });
    } catch (err) {
        res.status(500).json({ message: "Registration failed", error: err.message });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const isPasswordValid = await compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        if (!user.isActive) {
            return res.status(403).json({ message: "Account is deactivated" });
        }

        const token = generateToken(user);
        res.json({ 
            message: "Login successful",
            token,
            user: { 
                id: user._id, 
                name: user.name, 
                email: user.email, 
                phone: user.phone,
                address: user.address,
                role: user.role 
            }
        });
    } catch (err) {
        res.status(500).json({ message: "Login failed", error: err.message });
    }
};

export const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: "Failed to fetch profile", error: err.message });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const { name, email, phone, address } = req.body;

        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ message: "Invalid email format" });
        }

        if (email) {
            const conflict = await User.findOne({ email, _id: { $ne: req.user.id } });
            if (conflict) {
                return res.status(400).json({ message: "Email already in use" });
            }
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { name, email, phone, address },
            { new: true, runValidators: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json({ message: "Profile updated successfully", user });
    } catch (err) {
        res.status(500).json({ message: "Failed to update profile", error: err.message });
    }
};

export const googleAuth = async (req, res) => {
    try {
        const { credential } = req.body;

        if (!credential) {
            return res.status(400).json({ message: "No credential provided" });
        }

        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const googleUser = ticket.getPayload();

        if (!googleUser?.email) {
            return res.status(400).json({ message: "Invalid Google token" });
        }
        
        // Check if user exists, create if not
        let user = await User.findOne({ email: googleUser.email });
        
        if (!user) {
            user = await User.create({
                name: googleUser.name,
                email: googleUser.email,
                password: await hash(Math.random().toString(36), 12),
                phone: '',
                address: {
                    street: '',
                    city: '',
                    state: '',
                    country: '',
                    zipCode: ''
                },
                role: "USER",
                isActive: true
            });
        }
        
        const token = generateToken(user);
        
        res.json({ 
            message: "Google login successful",
            token,
            user: { 
                id: user._id, 
                name: user.name, 
                email: user.email, 
                phone: user.phone,
                address: user.address,
                role: user.role 
            }
        });
    } catch (err) {
        console.error('Google Auth Error:', err);
        res.status(500).json({ message: "Google authentication failed", error: err.message });
    }
};
