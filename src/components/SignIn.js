import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const SignIn = () => {
  const [activeTab] = useState('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        navigate('/user-welcome');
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
            <h2>User Sign In</h2>
            {error && <div className="error-message" style={{color: 'red', marginBottom: '10px'}}>{error}</div>}
            <form onSubmit={handleSubmit}>
              <input 
                type="email" 
                placeholder="Email"
                pattern=".*@gmail\.com$"
                title="Please enter a Gmail address ending with @gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
              <input 
                type="password" 
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
              <button type="submit" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
            <p className="create-account">
              Don't have an account? <Link to="/signup">Create new account</Link>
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

export default SignIn;