import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit, FiTrash2, FiEye, FiArrowLeft } from 'react-icons/fi';

const ManageCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await API.get('/courses/admin/all');
      setCourses(res.data.data);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      await API.delete(`/courses/${id}`);
      toast.success('Course deleted');
      setCourses(courses.filter((c) => c._id !== id));
    } catch (err) {
      toast.error('Failed to delete course');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="admin-page fade-in">
      <div className="container">
        <div className="admin-header">
          <div>
            <Link to="/admin" className="btn btn-ghost" style={{ marginBottom: '8px' }}>
              <FiArrowLeft /> Back to Dashboard
            </Link>
            <h1>Manage <span className="text-gradient">Courses</span></h1>
          </div>
          <Link to="/admin/courses/new" className="btn btn-primary">
            <FiPlus /> New Course
          </Link>
        </div>

        {courses.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📚</div>
            <h3>No Courses Yet</h3>
            <p>Create your first course to get started.</p>
            <Link to="/admin/courses/new" className="btn btn-primary">
              <FiPlus /> Create Course
            </Link>
          </div>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Modules</th>
                  <th>Enrollments</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((course) => (
                  <tr key={course._id}>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                      {course.title}
                    </td>
                    <td>{course.category}</td>
                    <td style={{ color: 'var(--accent-gold)' }}>
                      ₹{course.price?.toLocaleString('en-IN')}
                    </td>
                    <td>
                      <span className={`badge ${course.isPublished ? 'badge-success' : 'badge-warning'}`}>
                        {course.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td>{course.modules?.length || 0}</td>
                    <td>{course.enrollmentCount || 0}</td>
                    <td>
                      <div className="actions">
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => navigate(`/courses/${course._id}`)}
                          title="View"
                        >
                          <FiEye size={16} />
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => navigate(`/admin/courses/${course._id}`)}
                          title="Edit"
                        >
                          <FiEdit size={16} />
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleDelete(course._id, course.title)}
                          title="Delete"
                          style={{ color: 'var(--accent-red)' }}
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageCourses;
