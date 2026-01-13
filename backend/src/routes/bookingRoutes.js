import express from 'express'
import { bookCar, deleteBooking, getBookings, updateBooking } from '../controllers/booking.contoller.js';
const router = express.Router()

router.post('/',bookCar)
router.get('/',getBookings)
router.put('/:bookingId',updateBooking)
router.delete('/:bookingId',deleteBooking)


export default router;