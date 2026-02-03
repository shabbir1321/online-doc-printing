import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import apiRoutes from './routes/api.js';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('uploads'));

// Ensure required directories exist
const uploadDir = path.join(__dirname, '../uploads');
const printDir = path.join(__dirname, '../print_queue');

if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
if (!fs.existsSync(printDir)) fs.mkdirSync(printDir);

// Routes
app.use('/api', apiRoutes);

app.get('/', (req, res) => {
    res.send('Print System API is Running');
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
