import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Connections from './pages/Connections';
import Chat from './pages/Chat';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  
  if (loading) {
    return (
      <div className="min-h-screen bg-space-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-cyber-blue"></div>
      </div>
    );
  }
  
  return user ? children : <Navigate to="/login" />;
};

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  return (
    <div className="min-h-screen bg-space-950 text-gray-200 p-8 font-sans flex flex-col items-center pt-24">
      <div className="max-w-2xl w-full">
        <h1 className="text-3xl font-semibold text-white mb-2 tracking-tight">Dashboard</h1>
        <p className="text-space-400 mb-8 text-sm">Welcome back, {user?.displayName || user?.username}</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link 
            to="/connections"
            className="p-6 bg-space-900 border border-space-800 rounded-2xl hover:border-cyber-blue hover:shadow-md transition-all group"
          >
            <h3 className="text-white font-medium mb-1 group-hover:text-cyber-blue transition-colors">Network Connections</h3>
            <p className="text-sm text-space-400">Manage friends and requests</p>
          </Link>
          
          <Link 
            to="/profile"
            className="p-6 bg-space-900 border border-space-800 rounded-2xl hover:border-cyber-blue hover:shadow-md transition-all group"
          >
            <h3 className="text-white font-medium mb-1 group-hover:text-cyber-blue transition-colors">System Profile</h3>
            <p className="text-sm text-space-400">Update your account settings</p>
          </Link>
        </div>

        <div className="mt-8">
          <button 
            onClick={logout}
            className="px-6 py-2.5 bg-space-800 hover:bg-red-500/10 text-space-400 hover:text-red-400 border border-transparent hover:border-red-500/30 rounded-xl text-sm font-medium transition-all"
          >
            Disconnect
          </button>
        </div>
      </div>
    </div>
  );
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route 
        path="/" 
        element={
          <PrivateRoute>
             <Dashboard />
          </PrivateRoute>
        } 
      />
      <Route 
        path="/profile" 
        element={
          <PrivateRoute>
             <Profile />
          </PrivateRoute>
        } 
      />
      <Route 
        path="/chat/:id" 
        element={
          <PrivateRoute>
             <Chat />
          </PrivateRoute>
        } 
      />
      <Route 
        path="/connections" 
        element={
          <PrivateRoute>
             <Connections />
          </PrivateRoute>
        } 
      />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <AppRoutes />
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
