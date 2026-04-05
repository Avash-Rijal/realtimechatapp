import express from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import { sendRequest, handleRequest, getConnections, getPendingRequests } from '../controllers/connectionController.js';

const router = express.Router();

router.get('/', protect, getConnections);
router.get('/pending', protect, getPendingRequests);
router.post('/request/:id', protect, sendRequest);
router.put('/handle/:id', protect, handleRequest);

export default router;
