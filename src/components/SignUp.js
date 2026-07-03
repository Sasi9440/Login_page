import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const SignUp = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/email/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // For now, show OTP in alert (in production, use EmailJS)
        alert(`Your OTP is: ${data.otp}\nPlease remember this code for verification.`);
        
        localStorage.setItem('pendingEmail', formData.email);
        localStorage.setItem('pendingOTP', data.otp);
        navigate('/verify-email');
      } else {
        setError(data.message);
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <header className="navbar animate-slide-down">
        <div className="nav-left">
          <h1 className="title">Learn</h1>
        </div>
      </header>

      <main className="signin-container">
        <div className="signin-form animate-fade-in">
          <div className="signin-content">
            <h2>Create New Account</h2>
            {error && <div className="error-message">{error}</div>}
            <form onSubmit={handleSubmit}>
              <input 
                type="text" 
                name="firstName"
                placeholder="First Name" 
                value={formData.firstName}
                onChange={handleChange}
                required 
              />
              <input 
                type="text" 
                name="lastName"
                placeholder="Last Name" 
                value={formData.lastName}
                onChange={handleChange}
                required 
              />
              <input 
                type="email" 
                name="email"
                placeholder="Email" 
                pattern=".*@gmail\.com$"
                title="Please enter a Gmail address ending with @gmail.com"
                value={formData.email}
                onChange={handleChange}
                required 
              />
              <input 
                type="password" 
                name="password"
                placeholder="Password" 
                value={formData.password}
                onChange={handleChange}
                required 
              />
              <input 
                type="password" 
                name="confirmPassword"
                placeholder="Confirm Password" 
                value={formData.confirmPassword}
                onChange={handleChange}
                required 
              />
              <button type="submit" disabled={loading}>
                {loading ? 'Sending verification email...' : 'Sign Up'}
              </button>
            </form>
            <p className="create-account">
              Already have an account? <Link to="/signin">Sign In</Link>
            </p>
          </div>
        </div>
      </main>

      <div className="back-home">
        <Link to="/">← Go back to home page</Link>
      </div>
    </div>
  );
};

export default SignUp;