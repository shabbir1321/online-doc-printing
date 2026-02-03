import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { PDFDocument } from 'pdf-lib';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import db from '../db.js';
import { printFile } from '../services/printer.js';

const router = express.Router();

// Multer Setup
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(process.cwd(), 'uploads');
        if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});
const upload = multer({ storage });

// Helper: Count Pages
async function countPages(filePath, mimeType) {
    if (mimeType === 'application/pdf') {
        const buffer = fs.readFileSync(filePath);
        const pdfDoc = await PDFDocument.load(buffer);
        return pdfDoc.getPageCount();
    }
    return 1;
}

// Routes

// 1. Upload File & Analyze
router.post('/upload', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
        const pages = await countPages(req.file.path, req.file.mimetype);
        res.json({
            filename: req.file.filename,
            originalName: req.file.originalname,
            path: req.file.path,
            pages,
            size: req.file.size
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to process file' });
    }
});

// 2. Get Pricing
router.get('/pricing', (req, res) => {
    const prices = db.prepare('SELECT * FROM pricing').all();
    res.json(prices);
});

// 3. Calculate Cost
router.post('/calculate', (req, res) => {
    const { pages, copies, color, size } = req.body;
    const priceRow = db.prepare('SELECT price_per_page FROM pricing WHERE type = ? AND size = ?').get(color, size);
    if (!priceRow) return res.status(400).json({ error: 'Invalid print settings' });
    const totalCost = pages * copies * priceRow.price_per_page;
    res.json({ totalCost, perPage: priceRow.price_per_page });
});

// 4. Create Order (Manual QR -> Pending Approval)
router.post('/order', async (req, res) => {
    const { filePath, originalName, pages, copies, color, size, totalCost } = req.body;

    try {
        const result = db.prepare(`
        INSERT INTO orders (file_name, file_path, pages, copies, color_mode, paper_size, total_cost, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING_APPROVAL')
        `).run(originalName, filePath, pages, copies, color, size, totalCost);

        res.json({
            success: true,
            orderId: result.lastInsertRowid,
            message: 'Order received. Waiting for admin approval.'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Order creation failed' });
    }
});

// 5. Admin Login
router.post('/admin/login', (req, res) => {
    const { username, password } = req.body;
    if (username === process.env.ADMIN_USER && password === process.env.ADMIN_PASS) {
        res.json({ success: true, token: 'admin-token-123' });
    } else {
        res.status(401).json({ error: 'Invalid credentials' });
    }
});

// 6. Admin Approve & Print
router.post('/admin/approve', async (req, res) => {
    const { orderId } = req.body;

    try {
        const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
        if (!order) return res.status(404).json({ error: 'Order not found' });

        // Trigger Print
        console.log(`[ADMIN] Approving Order #${orderId}`);
        await printFile(order.file_path, {
            copies: order.copies,
            color: order.color_mode, // pdf-to-printer usually needs mapping, but simple pass-through for now
            size: order.paper_size
        });

        db.prepare('UPDATE orders SET status = ? WHERE id = ?').run('PRINTED', orderId);
        res.json({ success: true, message: 'Approved and printed' });
    } catch (e) {
        console.error("Print Error", e);
        db.prepare('UPDATE orders SET status = ? WHERE id = ?').run('PRINT_FAILED', orderId);
        res.status(500).json({ error: 'Printing failed' });
    }
});

// 7. Get Single Order Status (For Polling)
router.get('/order/:id', (req, res) => {
    const order = db.prepare('SELECT status, id FROM orders WHERE id = ?').get(req.params.id);
    if (order) res.json(order);
    else res.status(404).json({ error: 'Not found' });
});

// 8. Admin: List All Orders
router.get('/orders', (req, res) => {
    const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
    res.json(orders);
});

export default router;
