import dotenv from 'dotenv'
dotenv.config()

import express from 'express';
import { createTables } from './src/db/db.js';
import authRoutes from './src/routes/authRoutes.js'
import bookingRoutes from './src/routes/bookingRoutes.js'
import validatetoken from './src/middlewares/authMiddleware.js';

const server = express();
server.use(express.json())


server.use('/api/auth',authRoutes);
server.use("/api/bookings",validatetoken,bookingRoutes);

server.listen(3000, () => {
    createTables();
    console.log('Server is running on port 3000');
});