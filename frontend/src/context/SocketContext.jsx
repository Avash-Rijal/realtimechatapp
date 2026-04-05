import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { AuthContext } from './AuthContext';

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    if (user) {
      // Connect to socket when user is logged in
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      // derive base URL
      const baseUrl = apiUrl.replace('/api', '');
      
      const newSocket = io(baseUrl);
      setSocket(newSocket);

      newSocket.emit('setup', user._id);

      return () => {
        newSocket.close();
      };
    }
  }, [user]);

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
};
