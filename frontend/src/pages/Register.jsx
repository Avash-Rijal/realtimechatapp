import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Shield, Mail, KeyRound, User, ArrowRight } from 'lucide-react';

const Register = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { registerUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await registerUser({ username, email, password });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-space-950 px-4 font-sans">

      <div className="w-full max-w-sm">

        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto w-10 h-10 flex items-center justify-center rounded-md bg-space-800 mb-3">
            <Shield className="w-5 h-5 text-cyber-blue" />
          </div>

          <h2 className="text-lg font-medium text-white">
            Create account
          </h2>
          <p className="text-space-500 text-sm mt-1">
            Join the network
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Username */}
          <div>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username"
              className="w-full bg-space-800 text-white text-sm px-3 py-2 rounded-md border border-space-700 focus:outline-none focus:ring-1 focus:ring-cyber-blue"
              required
            />
          </div>

          {/* Email */}
          <div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full bg-space-800 text-white text-sm px-3 py-2 rounded-md border border-space-700 focus:outline-none focus:ring-1 focus:ring-cyber-blue"
              required
            />
          </div>

          {/* Password */}
          <div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full bg-space-800 text-white text-sm px-3 py-2 rounded-md border border-space-700 focus:outline-none focus:ring-1 focus:ring-cyber-blue"
              required
            />
          </div>

          {/* Button */}
          <button
            type="submit"
            className="w-full py-2 bg-cyber-blue text-white text-sm rounded-md hover:bg-blue-600 transition"
          >
            Register
          </button>
        </form>

        {/* Footer */}
        <p className="text-center text-space-500 text-sm mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-cyber-blue hover:text-blue-400">
            Sign in
          </Link>
        </p>

      </div>
    </div>
  );
};

export default Register;
