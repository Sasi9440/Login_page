import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [activeTab, setActiveTab] = useState('users');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    category: 'Programming',
    instructor: '',
    duration: '',
    level: 'Beginner',
    price: 0
  });
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    const adminUser = JSON.parse(localStorage.getItem('adminUser') || '{}');

    if (!token || !adminUser.id) {
      navigate('/admin-login');
      return;
    }

    fetchUsers();
    fetchCourses();
  }, [navigate]);

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('http://localhost:5000/api/courses', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setCourses(data);
      } else {
        setError('Failed to fetch courses');
      }
    } catch (error) {
      setError('Network error');
    }
  };

  const handleCourseSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('http://localhost:5000/api/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(courseForm)
      });

      if (response.ok) {
        alert('Course created successfully!');
        setCourseForm({
          title: '',
          description: '',
          category: 'Programming',
          instructor: '',
          duration: '',
          level: 'Beginner',
          price: 0
        });
        fetchCourses();
      } else {
        const data = await response.json();
        setError(data.message);
      }
    } catch (error) {
      setError('Network error');
    }
  };

  const handleCourseChange = (e) => {
    setCourseForm({
      ...courseForm,
      [e.target.name]: e.target.value
    });
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('http://localhost:5000/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      } else {
        setError('Failed to fetch users');
      }
    } catch (error) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    navigate('/');
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`http://localhost:5000/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setUsers(users.filter(user => user._id !== userId));
      } else {
        setError('Failed to delete user');
      }
    } catch (error) {
      setError('Network error');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <h1>Admin Dashboard</h1>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </header>

      {error && <div className="error-message">{error}</div>}

      <div className="dashboard-tabs">
        <button 
          onClick={() => setActiveTab('users')} 
          className={activeTab === 'users' ? 'tab-active' : 'tab'}
        >
          User Management
        </button>
        <button 
          onClick={() => setActiveTab('courses')} 
          className={activeTab === 'courses' ? 'tab-active' : 'tab'}
        >
          Course Management
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'users' && (
          <>
            <div className="stats">
              <div className="stat-card">
                <h3>Total Users</h3>
                <p>{users.length}</p>
              </div>
              <div className="stat-card">
                <h3>Admin Users</h3>
                <p>{users.filter(user => user.role === 'admin').length}</p>
              </div>
              <div className="stat-card">
                <h3>Regular Users</h3>
                <p>{users.filter(user => user.role === 'user').length}</p>
              </div>
            </div>

            <div className="users-table">
              <h2>User Management</h2>
              <table>
                <thead>
                  <tr>
                    <th>Email</th>
                    <th>Name</th>
                    <th>Role</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user._id}>
                      <td>{user.email}</td>
                      <td>{user.firstName} {user.lastName}</td>
                      <td>{user.role}</td>
                      <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td>
                        {user.role !== 'admin' && (
                          <button 
                            onClick={() => deleteUser(user._id)}
                            className="delete-btn"
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === 'courses' && (
          <>
            <div className="course-form">
              <h2>Add New Course</h2>
              <form onSubmit={handleCourseSubmit}>
                <div className="form-row">
                  <input
                    type="text"
                    name="title"
                    placeholder="Course Title"
                    value={courseForm.title}
                    onChange={handleCourseChange}
                    required
                  />
                  <input
                    type="text"
                    name="instructor"
                    placeholder="Instructor Name"
                    value={courseForm.instructor}
                    onChange={handleCourseChange}
                    required
                  />
                </div>
                <div className="form-row">
                  <select
                    name="category"
                    value={courseForm.category}
                    onChange={handleCourseChange}
                  >
                    <option value="Programming">Programming</option>
                    <option value="Design">Design</option>
                    <option value="Business">Business</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Data Science">Data Science</option>
                  </select>
                  <select
                    name="level"
                    value={courseForm.level}
                    onChange={handleCourseChange}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
                <div className="form-row">
                  <input
                    type="text"
                    name="duration"
                    placeholder="Duration (e.g., 8 weeks)"
                    value={courseForm.duration}
                    onChange={handleCourseChange}
                    required
                  />
                  <input
                    type="number"
                    name="price"
                    placeholder="Price in ₹"
                    value={courseForm.price}
                    onChange={handleCourseChange}
                    min="0"
                  />
                </div>
                <textarea
                  name="description"
                  placeholder="Course Description"
                  value={courseForm.description}
                  onChange={handleCourseChange}
                  rows="4"
                  required
                ></textarea>
                <button type="submit" className="submit-btn">Add Course</button>
              </form>
            </div>

            <div className="courses-list">
              <h2>Existing Courses ({courses.length})</h2>
              <div className="courses-grid">
                {courses.map(course => (
                  <div key={course._id} className="course-card">
                    <h3>{course.title}</h3>
                    <p><strong>Category:</strong> {course.category}</p>
                    <p><strong>Instructor:</strong> {course.instructor}</p>
                    <p><strong>Duration:</strong> {course.duration}</p>
                    <p><strong>Level:</strong> {course.level}</p>
                    <p><strong>Price:</strong> ₹{course.price}</p>
                    <p>{course.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;