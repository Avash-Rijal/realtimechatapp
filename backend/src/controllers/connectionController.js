import Connection from '../models/Connection.js';
import User from '../models/User.js';

// @desc    Send a connection request
// @route   POST /api/connections/request/:id
// @access  Private
export const sendRequest = async (req, res) => {
  try {
    const recipientId = req.params.id;
    const requesterId = req.user._id;

    if (requesterId.toString() === recipientId.toString()) {
      return res.status(400).json({ message: "Cannot send a request to yourself" });
    }

    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({ message: "Recipient not found" });
    }

    // Check if a connection already exists
    const existingConnection = await Connection.findOne({
      $or: [
        { requester: requesterId, recipient: recipientId },
        { requester: recipientId, recipient: requesterId },
      ],
    });

    if (existingConnection) {
      return res.status(400).json({ message: "Connection request already exists or you are already connected" });
    }

    const connection = new Connection({
      requester: requesterId,
      recipient: recipientId,
      status: 'pending',
    });

    await connection.save();
    res.status(201).json({ message: "Connection request sent", connection });
  } catch (error) {
    res.status(500).json({ message: "Server error sending request" });
  }
};

// @desc    Handle (accept/decline) a connection request
// @route   PUT /api/connections/handle/:id
// @access  Private
export const handleRequest = async (req, res) => {
  try {
    const connectionId = req.params.id;
    const { action } = req.body; // 'accept' or 'decline'

    const connection = await Connection.findById(connectionId);

    if (!connection) {
      return res.status(404).json({ message: "Connection request not found" });
    }

    if (connection.recipient.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to handle this request" });
    }

    if (action === 'accept') {
      connection.status = 'accepted';
      await connection.save();
      res.json({ message: "Connection accepted", connection });
    } else if (action === 'decline') {
      await Connection.findByIdAndDelete(connectionId);
      res.json({ message: "Connection declined/removed" });
    } else {
      res.status(400).json({ message: "Invalid action" });
    }
  } catch (error) {
    res.status(500).json({ message: "Server error handling request" });
  }
};

// @desc    Get all active connections
// @route   GET /api/connections
// @access  Private
export const getConnections = async (req, res) => {
  try {
    const userId = req.user._id;

    const connections = await Connection.find({
      $or: [{ requester: userId }, { recipient: userId }],
      status: 'accepted',
    })
      .populate('requester', 'username displayName profilePicture isOnline')
      .populate('recipient', 'username displayName profilePicture isOnline');

    // Extract just the peer user object
    const friends = connections.map(conn => {
      const isRequester = conn.requester._id.toString() === userId.toString();
      return isRequester ? conn.recipient : conn.requester;
    });

    res.json(friends);
  } catch (error) {
    res.status(500).json({ message: "Server error getting connections" });
  }
};

// @desc    Get pending connection requests
// @route   GET /api/connections/pending
// @access  Private
export const getPendingRequests = async (req, res) => {
  try {
    const userId = req.user._id;

    const requests = await Connection.find({
      recipient: userId,
      status: 'pending',
    }).populate('requester', 'username displayName profilePicture');

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: "Server error getting pending requests" });
  }
};
