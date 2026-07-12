import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/common/Loader';
import { FiBookOpen, FiPlay, FiAward, FiTrendingUp } from 'react-icons/fi';

const Dashboard = () => {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const fetchEnrollments = async () => {
    try {
      const res = await API.get('/enroll/my-enrollments');
      setEnrollments(res.data.data);
    } catch (err) {
      console.error('Error fetching enrollments:', err);
    } finally {
      setLoading(false);
    }
  };

  const completedCourses = enrollments.filter(
    (e) => e.progress?.progressPercent === 100
  ).length;

  const avgProgress = enrollments.length > 0
    ? Math.round(
        enrollments.reduce((acc, e) => acc + (e.progress?.progressPercent || 0), 0) /
        enrollments.length
      )
    : 0;

  const defaultThumbnail = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=250&fit=crop';

  if (loading) return <Loader />;

  return (
    <div className="dashboard fade-in">
      <div className="container">
        {/* Header */}
        <div className="dashboard-header">
          <h1>
            Welcome back, <span className="text-gradient">{user?.name?.split(' ')[0]}</span>
          </h1>
          <p>Track your progress and continue learning</p>
        </div>

        {/* Stats */}
        <div className="dashboard-stats">
          <div className="stat-card">
            <div
              className="stat-card-icon"
              style={{ background: '#f8f9fa', color: '#f5c518' }}
            >
              <FiBookOpen size={22} />
            </div>
            <h3>{enrollments.length}</h3>
            <p>Enrolled Courses</p>
          </div>
          <div className="stat-card">
            <div
              className="stat-card-icon"
              style={{ background: '#dcfce7', color: '#16a34a' }}
            >
              <FiAward size={22} />
            </div>
            <h3>{completedCourses}</h3>
            <p>Completed</p>
          </div>
          <div className="stat-card">
            <div
              className="stat-card-icon"
              style={{ background: '#f8f9fa', color: '#0f172a' }}
            >
              <FiTrendingUp size={22} />
            </div>
            <h3>{avgProgress}%</h3>
            <p>Avg. Progress</p>
          </div>
        </div>

        {/* Enrolled Courses */}
        <h2 style={{ marginBottom: '24px' }}>My Courses</h2>

        {enrollments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📚</div>
            <h3>No Courses Yet</h3>
            <p>Start your learning journey by enrolling in a course.</p>
            <Link to="/courses" className="btn btn-primary">
              Browse Courses
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {enrollments.map((enrollment) => (
              <Link
                to={`/learn/${enrollment.course._id}`}
                key={enrollment._id}
                className="enrolled-card"
              >
                <div className="enrolled-card-image">
                  <img
                    src={enrollment.course.thumbnail || defaultThumbnail}
                    alt={enrollment.course.title}
                    onError={(e) => { e.target.src = defaultThumbnail; }}
                  />
                </div>
                <div className="enrolled-card-content">
                  <span style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {enrollment.course.category}
                  </span>
                  <h3>{enrollment.course.title}</h3>
                  <p>{enrollment.course.instructor} • {enrollment.course.level}</p>

                  <div className="progress-bar-container" style={{ marginTop: 'auto' }}>
                    <div className="progress-bar-header">
                      <span>Progress</span>
                      <span>{enrollment.progress?.progressPercent || 0}%</span>
                    </div>
                    <div className="progress-bar-track">
                      <div
                        className="progress-bar-fill"
                        style={{ width: `${enrollment.progress?.progressPercent || 0}%` }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {enrollment.progress?.completedLessons || 0} / {enrollment.course.totalLessons || 0} lessons
                    </span>
                    <span className="btn btn-primary btn-sm">
                      <FiPlay size={14} /> Continue
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
