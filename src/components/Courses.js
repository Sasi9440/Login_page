import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/courses');
      const data = await response.json();
      setCourses(data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (courseId) => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/signin');
      return;
    }

    setEnrolling(courseId);
    try {
      const response = await fetch(`http://localhost:5000/api/courses/enroll/${courseId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        alert('Successfully enrolled in course!');
      } else {
        const data = await response.json();
        alert(data.message);
      }
    } catch (error) {
      alert('Error enrolling in course');
    } finally {
      setEnrolling(null);
    }
  };

  if (loading) return <div>Loading courses...</div>;

  return (
    <div>
      <header className="navbar">
        <div className="nav-left">
          <h1 className="title">Learn</h1>
        </div>
        <div className="nav-right">
          <button onClick={() => navigate('/user-welcome')} className="logout-btn">My Dashboard</button>
        </div>
      </header>

      <main style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
        <h2>Available Courses</h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px', marginTop: '20px' }}>
          {courses.map(course => (
            <div key={course._id} style={{ 
              border: '1px solid #ddd', 
              borderRadius: '8px', 
              padding: '20px',
              backgroundColor: '#f9f9f9'
            }}>
              <h3>{course.title}</h3>
              <p><strong>Category:</strong> {course.category}</p>
              <p><strong>Instructor:</strong> {course.instructor}</p>
              <p><strong>Duration:</strong> {course.duration}</p>
              <p><strong>Level:</strong> {course.level}</p>
              <p><strong>Price:</strong> ${course.price}</p>
              <p>{course.description}</p>
              
              <button 
                onClick={() => handleEnroll(course._id)}
                disabled={enrolling === course._id}
                style={{
                  backgroundColor: '#4CAF50',
                  color: 'white',
                  padding: '10px 20px',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  width: '100%'
                }}
              >
                {enrolling === course._id ? 'Enrolling...' : 'Enroll Now'}
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default Courses;