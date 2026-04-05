import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, UserPlus, Check, X, Users, ArrowLeft, MessageSquare } from 'lucide-react';
import { searchUsers } from '../services/userApi';
import { getConnections, getPendingRequests, sendRequest, handleRequest } from '../services/connectionApi';

const Connections = () => {
  const [activeTab, setActiveTab] = useState('friends'); // friends, requests, search
  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const navigate = useNavigate();

  const fetchConnectionsData = async () => {
    try {
      const friendsData = await getConnections();
      setFriends(friendsData);
      const reqData = await getPendingRequests();
      setRequests(reqData);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchConnectionsData();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setLoading(true);
    try {
      const results = await searchUsers(searchQuery);
      setSearchResults(results);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendRequest = async (userId) => {
    try {
      await sendRequest(userId);
      setStatusMsg('Connection request sent.');
      setTimeout(() => setStatusMsg(''), 3000);
      setSearchResults(searchResults.filter(u => u._id !== userId));
    } catch (err) {
      setStatusMsg(err.response?.data?.message || 'Error transmitting request');
      setTimeout(() => setStatusMsg(''), 3000);
    }
  };

  const handleRespondRequest = async (connId, action) => {
    try {
      await handleRequest(connId, action);
      fetchConnectionsData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-space-950 font-sans flex flex-col">

      {/* Header */}
      <div className="h-14 px-4 flex items-center border-b border-space-800">
        <Link
          to="/"
          className="p-2 rounded-md text-space-400 hover:text-white hover:bg-space-800 transition"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>

        <h2 className="ml-2 text-sm font-medium text-white">
          Connections
        </h2>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-space-800 text-sm">
        <button
          onClick={() => setActiveTab('friends')}
          className={`flex-1 py-3 text-center transition ${activeTab === 'friends'
            ? 'text-white border-b-2 border-cyber-blue'
            : 'text-space-400 hover:text-white'
            }`}
        >
          Active
        </button>

        <button
          onClick={() => setActiveTab('requests')}
          className={`flex-1 py-3 text-center transition ${activeTab === 'requests'
            ? 'text-white border-b-2 border-cyber-blue'
            : 'text-space-400 hover:text-white'
            }`}
        >
          Pending {requests.length > 0 && `(${requests.length})`}
        </button>

        <button
          onClick={() => setActiveTab('search')}
          className={`flex-1 py-3 text-center transition ${activeTab === 'search'
            ? 'text-white border-b-2 border-cyber-blue'
            : 'text-space-400 hover:text-white'
            }`}
        >
          Discover
        </button>
      </div>

      {/* Status */}
      {statusMsg && (
        <div className="px-4 py-2 text-xs text-cyber-blue border-b border-space-800">
          {statusMsg}
        </div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-y-auto">

        {/* FRIENDS */}
        {activeTab === 'friends' && (
          <div>
            {friends.length === 0 ? (
              <p className="text-space-400 text-sm text-center py-10">
                No connections
              </p>
            ) : (
              friends.map(friend => (
                <div
                  key={friend._id}
                  className="flex items-center justify-between px-4 py-3 hover:bg-space-900/40 transition"
                >
                  <div className="flex items-center gap-3">

                    <div className="relative">
                      <div className="w-10 h-10 rounded-full bg-space-800 overflow-hidden">
                        {friend.profilePicture ? (
                          <img src={friend.profilePicture} className="w-full h-full object-cover" />
                        ) : null}
                      </div>
                      {friend.isOnline && (
                        <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border border-space-950"></div>
                      )}
                    </div>

                    <div className="leading-tight">
                      <p className="text-sm text-white">
                        {friend.displayName || friend.username}
                      </p>
                      <p className="text-xs text-space-500">
                        @{friend.username}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate(`/chat/${friend._id}`)}
                    className="text-cyber-blue text-sm hover:text-blue-400 transition flex items-center gap-1"
                  >
                    <MessageSquare className="w-4 h-4" />
                    Message
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* REQUESTS */}
        {activeTab === 'requests' && (
          <div>
            {requests.length === 0 ? (
              <p className="text-space-400 text-sm text-center py-10">
                No pending requests
              </p>
            ) : (
              requests.map(req => (
                <div
                  key={req._id}
                  className="flex items-center justify-between px-4 py-3 hover:bg-space-900/40 transition"
                >
                  <div className="flex items-center gap-3">

                    <div className="w-10 h-10 rounded-full bg-space-800 overflow-hidden">
                      {req.requester.profilePicture ? (
                        <img src={req.requester.profilePicture} className="w-full h-full object-cover" />
                      ) : null}
                    </div>

                    <div className="leading-tight">
                      <p className="text-sm text-white">
                        {req.requester.displayName || req.requester.username}
                      </p>
                      <p className="text-xs text-space-500">
                        @{req.requester.username}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleRespondRequest(req._id, 'accept')}
                      className="p-1.5 text-green-500 hover:bg-green-500/10 rounded-md transition"
                    >
                      <Check className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleRespondRequest(req._id, 'decline')}
                      className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-md transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* SEARCH */}
        {activeTab === 'search' && (
          <div>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="p-4 border-b border-space-800 flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search users..."
                className="flex-1 bg-space-800 text-white text-sm px-3 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-cyber-blue"
              />

              <button
                type="submit"
                disabled={loading}
                className="text-cyber-blue px-2 text-sm hover:text-blue-400 transition"
              >
                <Search className="w-5 h-5" />
              </button>
            </form>

            {/* Results */}
            <div>
              {searchResults.map(user => (
                <div
                  key={user._id}
                  className="flex items-center justify-between px-4 py-3 hover:bg-space-900/40 transition"
                >
                  <div className="flex items-center gap-3">

                    <div className="w-10 h-10 rounded-full bg-space-800 overflow-hidden">
                      {user.profilePicture ? (
                        <img src={user.profilePicture} className="w-full h-full object-cover" />
                      ) : null}
                    </div>

                    <div>
                      <p className="text-sm text-white">
                        {user.displayName || user.username}
                      </p>
                      <p className="text-xs text-space-500">
                        @{user.username}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleSendRequest(user._id)}
                    className="text-cyber-blue text-sm hover:text-blue-400 transition flex items-center gap-1"
                  >
                    <UserPlus className="w-4 h-4" />
                    Add
                  </button>
                </div>
              ))}

              {searchResults.length === 0 && !loading && searchQuery && (
                <p className="text-center text-space-400 text-sm py-8">
                  No users found
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Connections;
