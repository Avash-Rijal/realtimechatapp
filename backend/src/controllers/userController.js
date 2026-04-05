import User from '../models/User.js';

// @desc    Get user profile by ID or username
// @route   GET /api/users/:id
// @access  Private
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error retrieving user' });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.displayName = req.body.displayName || user.displayName;
      user.profilePicture = req.body.profilePicture || user.profilePicture;
      user.bio = req.body.bio !== undefined ? req.body.bio : user.bio;
      
      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        username: updatedUser.username,
        displayName: updatedUser.displayName,
        email: updatedUser.email,
        profilePicture: updatedUser.profilePicture,
        bio: updatedUser.bio,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error updating user profile' });
  }
};

// @desc    Search users by username
// @route   GET /api/users/search?q=...
// @access  Private
export const searchUsers = async (req, res) => {
  const keyword = req.query.q
    ? {
        username: {
          $regex: `^${req.query.q}$`,
          $options: 'i',
        },
      }
    : {};

  try {
    // Exclude the current user from search results
    const users = await User.find({ ...keyword, _id: { $ne: req.user._id } })
        .select('username displayName profilePicture isOnline');
    
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error searching users' });
  }
};
