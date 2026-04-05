import express from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import { getUserProfile, updateUserProfile, searchUsers } from '../controllers/userController.js';

const router = express.Router();

router.get('/search', protect, searchUsers);
router.get('/:id', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);

export default router;
