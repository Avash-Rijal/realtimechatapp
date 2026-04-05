import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { updateUserProfile } from '../services/userApi';
import { User, Save, Link as LinkIcon, FileText, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const Profile = () => {
  const { user } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    displayName: user?.displayName || '',
    bio: user?.bio || '',
    profilePicture: user?.profilePicture || '',
  });

  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateUserProfile(formData);
      setStatus({ type: 'success', message: 'Profile updated successfully.' });
    } catch (err) {
      setStatus({ type: 'error', message: err.response?.data?.message || 'Failed to update profile' });
    } finally {
      setTimeout(() => setStatus({ type: '', message: '' }), 4000);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-space-950 font-sans">

      {/* Header */}
      <div className="h-14 px-4 flex items-center border-b border-space-800">
        <Link
          to="/"
          className="p-2 rounded-md text-space-400 hover:text-white hover:bg-space-800 transition"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>

        <h2 className="ml-2 text-sm font-medium text-white">
          Profile
        </h2>
      </div>

      {/* Content */}
      <div className="max-w-xl mx-auto p-4 space-y-6">

        {/* Status */}
        {status.message && (
          <div
            className={`text-sm px-3 py-2 rounded-md ${status.type === 'error'
                ? 'text-red-400'
                : 'text-green-400'
              }`}
          >
            {status.message}
          </div>
        )}

        {/* Avatar Section */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-space-800 overflow-hidden flex items-center justify-center">
            {formData.profilePicture ? (
              <img
                src={formData.profilePicture}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-6 h-6 text-space-400" />
            )}
          </div>

          <div>
            <p className="text-sm text-white font-medium">
              {user?.displayName || user?.username}
            </p>
            <p className="text-xs text-space-500">
              @{user?.username}
            </p>
          </div>
        </div>

        {/* ID */}
        <div className="text-xs text-space-500">
          ID: {user?.username}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Display Name */}
          <div>
            <label className="text-xs text-space-500 mb-1 block">
              Display Name
            </label>
            <input
              type="text"
              value={formData.displayName}
              onChange={(e) =>
                setFormData({ ...formData, displayName: e.target.value })
              }
              className="w-full bg-space-800 text-white text-sm px-3 py-2 rounded-md border border-space-700 focus:outline-none focus:ring-1 focus:ring-cyber-blue"
            />
          </div>

          {/* Bio */}
          <div>
            <label className="text-xs text-space-500 mb-1 block">
              Bio
            </label>
            <textarea
              rows="3"
              value={formData.bio}
              onChange={(e) =>
                setFormData({ ...formData, bio: e.target.value })
              }
              className="w-full bg-space-800 text-white text-sm px-3 py-2 rounded-md border border-space-700 focus:outline-none focus:ring-1 focus:ring-cyber-blue resize-none"
            />
          </div>

          {/* Avatar URL */}
          <div>
            <label className="text-xs text-space-500 mb-1 block">
              Avatar URL
            </label>
            <input
              type="text"
              value={formData.profilePicture}
              onChange={(e) =>
                setFormData({ ...formData, profilePicture: e.target.value })
              }
              className="w-full bg-space-800 text-white text-sm px-3 py-2 rounded-md border border-space-700 focus:outline-none focus:ring-1 focus:ring-cyber-blue"
            />
          </div>

          {/* Save Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-cyber-blue text-white text-sm rounded-md hover:bg-blue-600 transition disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
