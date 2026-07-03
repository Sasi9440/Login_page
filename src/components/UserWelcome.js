import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const UserWelcome = () => {
  const [user, setUser] = useState(null);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    
    if (!token) {
      navigate('/signin');
      return;
    }
    
    setUser(userData);
    fetchEnrolledCourses();
  }, [navigate]);

  const fetchEnrolledCourses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/courses/my-courses', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setEnrolledCourses(data);
      }
    } catch (error) {
      console.error('Error fetching enrolled courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <header className="navbar animate-slide-down">
        <div className="nav-left">
          <h1 className="title">Learn</h1>
        </div>
        <div className="nav-right">
          <Link to="/courses" className="nav-link">Browse Courses</Link>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </header>

      <main style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
        <h2>Welcome, {user?.firstName}!</h2>
        
        <div style={{ marginBottom: '30px' }}>
          <h3>My Enrolled Courses ({enrolledCourses.length})</h3>
          
          {enrolledCourses.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
              <p>You haven't enrolled in any courses yet.</p>
              <Link to="/courses">
                <button style={{ backgroundColor: '#4CAF50', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '5px' }}>
                  Browse Courses
                </button>
              </Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
              {enrolledCourses.map(course => (
                <div key={course._id} style={{ 
                  border: '1px solid #ddd', 
                  borderRadius: '8px', 
                  padding: '20px',
                  backgroundColor: '#fff'
                }}>
                  <h4>{course.title}</h4>
                  <p><strong>Instructor:</strong> {course.instructor}</p>
                  <p><strong>Duration:</strong> {course.duration}</p>
                  <p><strong>Progress:</strong> {course.progress}%</p>
                  <p><strong>Status:</strong> {course.status}</p>
                  <p><strong>Enrolled:</strong> {new Date(course.enrolledAt).toLocaleDateString()}</p>
                  
                  <div style={{ marginTop: '10px' }}>
                    <div style={{ 
                      width: '100%', 
                      backgroundColor: '#e0e0e0', 
                      borderRadius: '10px', 
                      height: '10px' 
                    }}>
                      <div style={{ 
                        width: `${course.progress}%`, 
                        backgroundColor: '#4CAF50', 
                        height: '100%', 
                        borderRadius: '10px' 
                      }}></div>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => navigate(`/chat/${course._id}`)}
                    style={{
                      marginTop: '15px',
                      backgroundColor: '#2196F3',
                      color: 'white',
                      padding: '10px 20px',
                      border: 'none',
                      borderRadius: '5px',
                      cursor: 'pointer',
                      width: '100%'
                    }}
                  >
                    Chat
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default UserWelcome;