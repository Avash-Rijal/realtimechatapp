import Message from '../models/Message.js';
import { convertImageToAudio } from '../services/imageConverter.js';
import { encryptText, decryptText } from '../services/encryptionService.js';

// @desc    Fetch chat history between logged in user and another user
// @route   GET /api/chat/:userId
// @access  Private
export const getMessages = async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { sender: req.user._id, receiver: req.params.userId },
        { sender: req.params.userId, receiver: req.user._id },
      ],
    }).sort({ createdAt: 1 })
      .populate('sender', 'username displayName profilePicture')
      .populate('receiver', 'username displayName profilePicture');

    const decryptedMessages = messages.map(msg => {
      const msgObj = msg.toObject();
      if (msgObj.type === 'text') {
        msgObj.content = decryptText(msgObj.content);
      }
      return msgObj;
    });

    res.json(decryptedMessages);
  } catch (error) {
    res.status(500).json({ message: "Server error getting messages" });
  }
};

// @desc    Send a new message
// @route   POST /api/chat
// @access  Private
export const sendMessage = async (req, res) => {
  try {
    const { receiverId, content, type } = req.body;
    
    const msgType = type || 'text';
    let encryptedContent = content;
    if (msgType === 'text') {
      encryptedContent = encryptText(content);
    }
    
    const message = new Message({
      sender: req.user._id,
      receiver: receiverId,
      content: encryptedContent,
      type: msgType
    });
    
    const savedMessage = await message.save();
    
    await savedMessage.populate('sender', 'username displayName profilePicture');
    await savedMessage.populate('receiver', 'username displayName profilePicture');

    const msgToEmit = savedMessage.toObject();
    if (msgToEmit.type === 'text') {
      msgToEmit.content = content; // Send original content over socket
    }

    // Emit via active socket
    const io = req.app.get('io');
    // Using socket rooms named after user _id
    io.to(receiverId.toString()).emit('receiveMessage', msgToEmit);
    
    res.status(201).json(msgToEmit);
  } catch (error) {
    res.status(500).json({ message: "Server error sending message" });
  }
};

// @desc    Upload an image, convert to audio, and send as message
// @route   POST /api/chat/image
// @access  Private
export const sendImageMessage = async (req, res) => {
  try {
    const { receiverId } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ message: "No image file provided" });
    }

    // 1. Pass the uploaded image to the Core Converter Service
    const audioFilePath = await convertImageToAudio(req.file);

    // 2. Transmit the resulting Audio as a message payload
    const message = new Message({
      sender: req.user._id,
      receiver: receiverId,
      content: audioFilePath, // Contains URL to the .mp3
      type: 'audio'           // Label as an encrypted/converted audio file
    });
    
    const savedMessage = await message.save();
    
    await savedMessage.populate('sender', 'username displayName profilePicture');
    await savedMessage.populate('receiver', 'username displayName profilePicture');

    // 3. Emit via WebSockets immediately to recipient
    const io = req.app.get('io');
    io.to(receiverId.toString()).emit('receiveMessage', savedMessage);
    
    res.status(201).json(savedMessage);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error transmitting image payload" });
  }
};
