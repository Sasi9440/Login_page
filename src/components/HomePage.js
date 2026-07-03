import React from 'react';
import { Link } from 'react-router-dom';

const HomePage = () => {
  return (
    <div>
      <header className="navbar">
        <div className="nav-left">
          <h1 className="title">Learn</h1>
        </div>
        <div className="nav-right">
          <Link to="/signin" className="nav-link signin">Sign In</Link>
          <Link to="/signup" className="nav-link signup">Sign Up</Link>
          <Link to="/admin-login" className="nav-link">Admin</Link>
        </div>
      </header>
      <main className="main-content animate-fade-in">
        <div className="welcome-section">
          <h1>Welcome to Learn</h1>
          <p>Your journey to knowledge starts here</p>
        </div>
      </main>
    </div>
  );
};

export default HomePage;