import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';

const ResetPasswordForm = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const t = searchParams.get('token');
    if (t) {
      setToken(t);
    } else {
      setError('Token not found in URL!');
    }
  }, [location]);

  const handleReset = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (password !== confirmPassword) {
      return setError('Passwords do not match!');
    }

    try {
      const res = await axios.post('http://localhost:5000/api/auth/reset-password', {
        token,
        password,
      });

      setMessage(res.data.message || 'Password reset successful!');
      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      const msg = err.response?.data?.message || 'Reset failed!';
      setError(msg);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gradient-to-r from-white to-[#e0f0ff]">
      <div className="bg-white p-8 rounded-lg shadow-lg w-96">
        <h2 className="text-center text-2xl font-semibold mb-6">Reset Password</h2>
        <form onSubmit={handleReset} autoComplete="on">
          <label className="block text-left mb-1 font-medium" htmlFor="new-password">
            New Password
          </label>
          <input
            id="new-password"
            type="password"
            name="new-password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-3 py-2 mb-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
          />

          <label className="block text-left mb-1 font-medium" htmlFor="confirm-password">
            Confirm Password
          </label>
          <input
            id="confirm-password"
            type="password"
            name="confirm-password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className="w-full px-3 py-2 mb-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
          />

          {error && <p className="text-red-600 mb-4">{error}</p>}
          {message && <p className="text-green-600 mb-4">{message}</p>}

          <button
            type="submit"
            className="w-full py-2 bg-[#e2b600] text-white font-bold rounded-md  transition cursor-pointer"
          >
            Reset Password
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPasswordForm;
