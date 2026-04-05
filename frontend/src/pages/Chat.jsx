import React, { useState, useEffect, useContext, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import { fetchMessages, sendMessage, sendEncryptedImage } from '../services/chatApi';
import { encryptMessage, decryptMessage } from '../services/chacha20';
import { getUserProfile } from '../services/userApi';
import { ArrowLeft, Send, Lock, Image as ImageIcon, ShieldCheck } from 'lucide-react';

const Chat = () => {
  const { id: recipientId } = useParams();
  const { user } = useContext(AuthContext);
  const { socket } = useContext(SocketContext);

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [recipient, setRecipient] = useState(null);
  const [uploading, setUploading] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const loadChatData = async () => {
      try {
        const userProfile = await getUserProfile(recipientId);
        setRecipient(userProfile);
        const history = await fetchMessages(recipientId);
        const decryptedHistory = history.map(msg => {
          if (msg.type === 'text') {
            return { ...msg, content: decryptMessage(msg.content) };
          }
          return msg;
        });
        setMessages(decryptedHistory);
      } catch (err) {
        console.error(err);
      }
    };
    loadChatData();
  }, [recipientId]);

  useEffect(() => {
    if (socket) {
      const handleMessage = (newMessageRecv) => {
        if (newMessageRecv.sender._id === recipientId || newMessageRecv.sender === recipientId) {
          const decryptedMsg = newMessageRecv.type === 'text' 
            ? { ...newMessageRecv, content: decryptMessage(newMessageRecv.content) }
            : newMessageRecv;
          setMessages(prev => [...prev, decryptedMsg]);
        }
      };

      socket.on('receiveMessage', handleMessage);

      return () => {
        socket.off('receiveMessage', handleMessage);
      };
    }
  }, [socket, recipientId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      const encryptedContent = encryptMessage(newMessage);
      const savedMsg = await sendMessage({
        receiverId: recipientId,
        content: encryptedContent,
        type: 'text'
      });
      const decryptedSavedMsg = { ...savedMsg, content: decryptMessage(savedMsg.content) };
      setMessages(prev => [...prev, decryptedSavedMsg]);
      setNewMessage('');
    } catch (err) {
      console.error('Failed to send msg', err);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('receiverId', recipientId);

      const savedMsg = await sendEncryptedImage(formData);
      setMessages(prev => [...prev, savedMsg]);
    } catch (err) {
      console.error('Failed to upload and convert image', err);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="h-screen bg-space-950 flex flex-col font-sans">

      {/* Container */}
      <div className="flex flex-col w-full max-w-4xl mx-auto h-full">

        {/* Header */}
        <header className="h-16 px-4 flex items-center justify-between border-b border-space-800 bg-space-950">
          <div className="flex items-center gap-3">
            <Link
              to="/connections"
              className="p-2 rounded-md text-space-400 hover:text-white hover:bg-space-800 transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>

            {recipient && (
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-space-800 border border-space-700 overflow-hidden">
                  {recipient.profilePicture ? (
                    <img src={recipient.profilePicture} className="w-full h-full object-cover" />
                  ) : null}
                </div>

                <div className="flex flex-col leading-tight">
                  <span className="text-sm text-white font-medium">
                    {recipient.displayName || recipient.username}
                  </span>
                  <span className="text-xs text-space-500 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    Encrypted
                  </span>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {messages.map((msg, idx) => {
            const isMe = msg.sender._id === user._id || msg.sender === user._id;

            return (
              <div key={msg._id || idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>

                <div
                  className={`max-w-[75%] px-3 py-2 text-sm rounded-lg 
                ${isMe
                      ? 'bg-cyber-blue text-white'
                      : 'bg-space-800 text-gray-100'
                    }`}
                >
                  {msg.type === 'text' && (
                    <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                  )}

                  {msg.type === 'audio' && (
                    <div className="flex flex-col gap-1">
                      <span className={`text-[10px] flex items-center gap-1 ${isMe ? 'text-blue-100' : 'text-space-400'}`}>
                        <Lock className="w-3 h-3" />
                        Encrypted media
                      </span>
                      <audio
                        controls
                        src={`http://localhost:5000${msg.content}`}
                        className="h-8"
                      />
                    </div>
                  )}

                  <div className={`text-[10px] mt-1 ${isMe ? 'text-blue-100/70 text-right' : 'text-space-500'}`}>
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="border-t border-space-800 bg-space-950 px-3 py-3">
          <form onSubmit={handleSend} className="flex items-center gap-2">

            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              hidden
              onChange={handleImageUpload}
            />

            {/* Attachment */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="p-2 text-space-400 hover:text-white transition"
            >
              <ImageIcon className="w-5 h-5" />
            </button>

            {/* Input */}
            <div className="flex-1">
              <textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Message..."
                className="w-full bg-space-800 text-white text-sm px-3 py-2 rounded-md resize-none focus:outline-none focus:ring-1 focus:ring-cyber-blue"
                style={{ height: '40px' }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    if (newMessage.trim()) handleSend(e);
                  }
                }}
              />
            </div>

            {/* Send */}
            <button
              type="submit"
              disabled={!newMessage.trim() && !uploading}
              className={`p-2 rounded-md transition
              ${newMessage.trim()
                  ? 'text-cyber-blue hover:text-blue-400'
                  : 'text-space-600 cursor-not-allowed'
                }`}
            >
              <Send className="w-5 h-5" />
            </button>

          </form>
        </div>
      </div>
    </div>
  );
};

export default Chat;
