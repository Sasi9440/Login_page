import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const VerifyEmail = () => {
  const [otp, setOtp] = useState('');
  const [verificationStatus, setVerificationStatus] = useState('pending');
  const [message, setMessage] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const email = localStorage.getItem('pendingEmail');
    if (email) {
      setPendingEmail(email);
    } else {
      navigate('/signup');
    }
  }, [navigate]);

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await fetch('http://localhost:5000/api/email/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: pendingEmail,
          otp: otp
        })
      });

      const data = await response.json();

      if (response.ok) {
        setVerificationStatus('success');
        setMessage('Email verified successfully! Your account has been created.');
        localStorage.removeItem('pendingEmail');
        localStorage.removeItem('pendingOTP');
        setTimeout(() => {
          navigate('/signin');
        }, 3000);
      } else {
        setVerificationStatus('error');
        setMessage(data.message || 'Verification failed');
      }
    } catch (error) {
      setVerificationStatus('error');
      setMessage('Network error. Please try again.');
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
            {verificationStatus === 'pending' && (
              <>
                <h2>Verify Your Email</h2>
                <p className="verification-text">
                  We've sent a 6-digit OTP to {pendingEmail}. 
                  Please enter the OTP below to verify your email.
                </p>
                
                <form onSubmit={handleVerifyOTP}>
                  <input
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    maxLength="6"
                    pattern="[0-9]{6}"
                    required
                    style={{
                      fontSize: '18px',
                      textAlign: 'center',
                      letterSpacing: '2px',
                      marginBottom: '20px'
                    }}
                  />
                  <button type="submit" disabled={loading || otp.length !== 6}>
                    {loading ? 'Verifying...' : 'Verify OTP'}
                  </button>
                </form>
                
                {message && <p style={{ color: 'red', marginTop: '10px' }}>{message}</p>}
                
                <p className="create-account">
                  Didn't receive the OTP? Check your spam folder.
                </p>
              </>
            )}
            
            {verificationStatus === 'success' && (
              <>
                <h2>✅ Email Verified!</h2>
                <p className="verification-text">{message}</p>
                <p>Redirecting to login page...</p>
              </>
            )}
            
            {verificationStatus === 'error' && (
              <>
                <h2>❌ Verification Failed</h2>
                <p className="verification-text">{message}</p>
                <Link to="/signup">Try signing up again</Link>
              </>
            )}
          </div>
        </div>
      </main>

      <div className="back-home">
        <Link to="/">← Go back to home page</Link>
      </div>
    </div>
  );
};

export default VerifyEmail;