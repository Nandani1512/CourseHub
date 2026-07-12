import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import Loader from '../../components/common/Loader';
import { FiUsers, FiBookOpen, FiDollarSign, FiAward, FiPlus } from 'react-icons/fi';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await API.get('/admin/stats');
      setStats(res.data.data);
    } catch (err) {
      console.error('Error fetching admin stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="admin-page fade-in">
      <div className="container">
        <div className="admin-header">
          <div>
            <h1>Admin <span className="text-gradient">Dashboard</span></h1>
            <p style={{ color: 'var(--text-secondary)' }}>
              Manage your platform at a glance
            </p>
          </div>
          <Link to="/admin/courses/new" className="btn btn-primary">
            <FiPlus /> Add Course
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="admin-stats">
          <div className="admin-stat-card">
            <div
              className="admin-stat-icon"
              style={{ background: '#f8f9fa', color: '#0f172a' }}
            >
              <FiUsers />
            </div>
            <h3>{stats?.totalUsers || 0}</h3>
            <p>Total Users</p>
          </div>
          <div className="admin-stat-card">
            <div
              className="admin-stat-icon"
              style={{ background: '#fef9c3', color: '#b8960e' }}
            >
              <FiBookOpen />
            </div>
            <h3>{stats?.totalCourses || 0}</h3>
            <p>Total Courses</p>
          </div>
          <div className="admin-stat-card">
            <div
              className="admin-stat-icon"
              style={{ background: '#dcfce7', color: '#16a34a' }}
            >
              <FiAward />
            </div>
            <h3>{stats?.totalEnrollments || 0}</h3>
            <p>Total Enrollments</p>
          </div>
          <div className="admin-stat-card">
            <div
              className="admin-stat-icon"
              style={{ background: '#fef9c3', color: '#b8960e' }}
            >
              <FiDollarSign />
            </div>
            <h3>₹{(stats?.totalRevenue || 0).toLocaleString('en-IN')}</h3>
            <p>Total Revenue</p>
          </div>
        </div>

        {/* Quick Links */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '20px',
          marginBottom: '40px',
        }}>
          <Link to="/admin/courses" className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#fef9c3', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#b8960e' }}>
              <FiBookOpen size={22} />
            </div>
            <div>
              <h4>Manage Courses</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Add, edit, or delete courses</p>
            </div>
          </Link>
          <Link to="/admin/users" className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#f8f9fa', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0f172a' }}>
              <FiUsers size={22} />
            </div>
            <div>
              <h4>View Users</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>See all registered users</p>
            </div>
          </Link>
        </div>

        {/* Recent Enrollments */}
        <h2 style={{ marginBottom: '20px' }}>Recent Enrollments</h2>
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Amount</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {stats?.recentEnrollments?.length > 0 ? (
                stats.recentEnrollments.map((enrollment) => (
                  <tr key={enrollment._id}>
                    <td style={{ color: 'var(--text-primary)' }}>
                      {enrollment.user?.name || 'N/A'}
                    </td>
                    <td>{enrollment.course?.title || 'N/A'}</td>
                    <td style={{ color: 'var(--accent-gold)' }}>
                      ₹{((enrollment.amount || 0) / 100).toLocaleString('en-IN')}
                    </td>
                    <td>
                      {new Date(enrollment.createdAt).toLocaleDateString('en-IN')}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: '40px' }}>
                    No enrollments yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
