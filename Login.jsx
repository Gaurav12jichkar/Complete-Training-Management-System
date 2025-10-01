import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useUser } from '../context/userContext';
import { useLogo } from '../context/logoContext';
import InterscafeLogo from "../assets/images/interscafe-logo.png";


const Login = () => {
  const {user, setUser, setIsLogin } = useUser();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { logo } = useLogo();

  useEffect(() => {
    // Clear old user info when entering login page
    setUser(null);
    setIsLogin(false);
    localStorage.removeItem('token');
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Email and password are required');
      return;
    }
    // Reset error before making API call   
    setError('');
    // Make API call to sign in
    console.log('Attempting to sign in with:', { email, password });

    try {
      const res = await axios.post('http://localhost:5000/api/auth/signin', {
        email,
        password,
      });

      if (!res.data.success) {
        setError(res.data.message || 'Login failed');
        return;
      }

      // Save token to localStorage
      const token = res.data.token;
      localStorage.setItem('token', token);
      const userName = res.data.user.name;
      localStorage.setItem('user-name', userName);

      setIsLogin(true);
    }
    catch (err) {
      console.error('Signin error:', err);
      setError(err.response?.data?.message || 'Login failed');
      return;
    }
    // Redirect to dashboard on successful login
    navigate('/dashboard');
    console.log('Login successful, redirecting to dashboard');
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gradient-to-r from-white to-[#e0f0ff] font-sans">
      <div className="bg-white p-10 rounded-xl shadow w-95">
        <div className="text-center mb-8">
          <img src={`http://localhost:5000/${logo}`} alt="Login Logo" className="h-16 mx-auto mb-2" onError={(e) => {
            e.target.onerror = null; // prevent infinite loop
            e.target.src = InterscafeLogo; // fallback logo
          }} />
          <p className="text-[#e2b600] font-semibold text-sm">FOR SECURITY TRAINING LLC</p>
        </div>

        <form onSubmit={handleSubmit}>
          <label htmlFor="email" className="block mb-1 text-sm text-left text-black">Email</label>
          <input
            id="email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            className="w-full px-3 py-2 mb-4 border border-gray-300 rounded-md text-sm text-black"
          />

          <label htmlFor="password" className="block mb-1 text-sm text-left text-black">Password</label>
          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            className="w-full px-3 py-2 mb-4 border border-gray-300 rounded-md text-sm text-black"
          />

          <div className="text-right -mt-2 mb-4">
            <button
              type="button"
              onClick={() => navigate('/forget-password')}
              className="text-blue-600 text-sm underline hover:text-blue-800"
            >
              Forgot Password?
            </button>
          </div>

          {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

          <button
            type="submit"
            className="w-full py-2 bg-[#e2b600] text-white font-bold text-base rounded-md  transition cursor-pointer"
          >
            Sign in
          </button>
        </form>

        <div className="text-center text-xs text-gray-500 mt-6">
          <p>© {new Date().getFullYear()} All Rights Reserved</p>
          <p>🌐 English</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
