import express from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import { getMessages, sendMessage, sendImageMessage } from '../controllers/chatController.js';
import upload from '../config/multerUpload.js';

const router = express.Router();

router.get('/:userId', protect, getMessages);
router.post('/', protect, sendMessage);
router.post('/image', protect, upload.single('image'), sendImageMessage);

export default router;
