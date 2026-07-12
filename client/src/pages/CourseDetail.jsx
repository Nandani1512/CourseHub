import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/common/Loader';
import toast from 'react-hot-toast';
import {
  FiBookOpen,
  FiClock,
  FiUsers,
  FiCheck,
  FiPlay,
  FiChevronDown,
  FiChevronUp,
  FiAward,
  FiLayers,
} from 'react-icons/fi';
import { HiOutlineAcademicCap } from 'react-icons/hi';

const CourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [openModules, setOpenModules] = useState({});

  useEffect(() => {
    fetchCourse();
    if (isAuthenticated) {
      checkEnrollment();
    }
  }, [id, isAuthenticated]);

  const fetchCourse = async () => {
    try {
      const res = await API.get(`/courses/${id}`);
      setCourse(res.data.data);
      // Open first module by default
      if (res.data.data.modules?.length > 0) {
        setOpenModules({ [res.data.data.modules[0]._id]: true });
      }
    } catch (err) {
      toast.error('Course not found');
      navigate('/courses');
    } finally {
      setLoading(false);
    }
  };

  const checkEnrollment = async () => {
    try {
      const res = await API.get(`/enroll/check/${id}`);
      setIsEnrolled(res.data.isEnrolled);
    } catch {
      // silently fail
    }
  };

  const toggleModule = (moduleId) => {
    setOpenModules((prev) => ({ ...prev, [moduleId]: !prev[moduleId] }));
  };

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to enroll');
      navigate('/login');
      return;
    }

    setEnrolling(true);

    try {
      // 1. Create order
      const orderRes = await API.post('/enroll/create-order', { courseId: id });
      const { order, key } = orderRes.data;

      // Mock flow if dummy key is used
      if (key === 'rzp_test_xxxxxxxxxxxx') {
        await API.post('/enroll/verify-payment', {
          razorpay_order_id: order.id,
          razorpay_payment_id: `mock_pay_${Date.now()}`,
          razorpay_signature: 'mock_signature',
          courseId: id,
        });
        toast.success('Enrollment successful! 🎉 (Mocked)');
        setIsEnrolled(true);
        navigate('/dashboard');
        return;
      }

      // 2. Open Razorpay checkout
      const options = {
        key,
        amount: order.amount,
        currency: order.currency,
        name: 'CourseHub',
        description: `Enrollment: ${course.title}`,
        order_id: order.id,
        handler: async (response) => {
          try {
            // 3. Verify payment
            await API.post('/enroll/verify-payment', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              courseId: id,
            });

            toast.success('Enrollment successful! 🎉');
            setIsEnrolled(true);
            navigate('/dashboard');
          } catch (err) {
            toast.error('Payment verification failed');
          }
        },
        prefill: {
          name: user?.name,
          email: user?.email,
        },
        theme: {
          color: '#f5c518',
        },
        modal: {
          ondismiss: () => {
            setEnrolling(false);
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create order');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <Loader />;
  if (!course) return null;

  const totalLessons = course.modules?.reduce(
    (acc, mod) => acc + mod.lessons.length,
    0
  ) || 0;

  return (
    <div className="course-detail fade-in">
      <div className="container">
        <div className="course-detail-header">
          {/* Left: Course Info */}
          <div className="course-detail-info">
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
              <span className="badge badge-info">{course.category}</span>
              <span className="badge badge-success">{course.level}</span>
            </div>

            <h1>{course.title}</h1>

            <div className="course-detail-meta">
              <div className="course-meta-item">
                <HiOutlineAcademicCap size={18} />
                <span>{course.instructor}</span>
              </div>
              <div className="course-meta-item">
                <FiBookOpen size={16} />
                <span>{totalLessons} lessons</span>
              </div>
              <div className="course-meta-item">
                <FiLayers size={16} />
                <span>{course.modules?.length || 0} modules</span>
              </div>
              <div className="course-meta-item">
                <FiUsers size={16} />
                <span>{course.enrollmentCount || 0} enrolled</span>
              </div>
            </div>

            <p className="course-detail-desc">{course.description}</p>
          </div>

          {/* Right: Enroll Card */}
          <div className="enroll-card">
            {course.thumbnail && (
              <img
                src={course.thumbnail}
                alt={course.title}
                style={{
                  width: '100%',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '24px',
                }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            )}

            <div className="enroll-card-price">
              <span className="currency">₹</span>
              {course.price?.toLocaleString('en-IN')}
            </div>

            {isEnrolled ? (
              <button
                className="btn btn-primary btn-full btn-lg"
                onClick={() => navigate(`/learn/${id}`)}
                id="continue-learning-btn"
              >
                <FiPlay /> Continue Learning
              </button>
            ) : (
              <button
                className="btn btn-primary btn-full btn-lg"
                onClick={handleEnroll}
                disabled={enrolling}
                id="enroll-btn"
              >
                {enrolling ? 'Processing...' : '🎓 Enroll Now'}
              </button>
            )}

            <div className="enroll-card-features" style={{ marginTop: '24px' }}>
              <div className="enroll-feature">
                <FiCheck size={16} />
                <span>Full lifetime access</span>
              </div>
              <div className="enroll-feature">
                <FiCheck size={16} />
                <span>{totalLessons} video lessons</span>
              </div>
              <div className="enroll-feature">
                <FiCheck size={16} />
                <span>{course.modules?.length || 0} structured modules</span>
              </div>
              <div className="enroll-feature">
                <FiCheck size={16} />
                <span>Progress tracking</span>
              </div>
              <div className="enroll-feature">
                <FiAward size={16} />
                <span>Certificate on completion</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modules Accordion */}
        <div className="modules-section">
          <h2>Course Content</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
            {course.modules?.length || 0} modules • {totalLessons} lessons
          </p>

          {course.modules?.map((mod, modIdx) => (
            <div key={mod._id} className="module-accordion">
              <button
                className={`module-header ${openModules[mod._id] ? 'open' : ''}`}
                onClick={() => toggleModule(mod._id)}
              >
                <div className="module-title-group">
                  <span className="module-number">{modIdx + 1}</span>
                  <div>
                    <div style={{ fontWeight: 600 }}>{mod.title}</div>
                    <span className="module-meta">
                      {mod.lessons.length} lessons
                    </span>
                  </div>
                </div>
                {openModules[mod._id] ? (
                  <FiChevronUp size={18} />
                ) : (
                  <FiChevronDown size={18} />
                )}
              </button>

              {openModules[mod._id] && (
                <div className="module-lessons">
                  {mod.lessons.map((lesson, lessonIdx) => (
                    <div key={lesson._id} className="lesson-item">
                      <FiPlay size={14} />
                      <span>
                        {modIdx + 1}.{lessonIdx + 1} {lesson.title}
                      </span>
                      {lesson.duration && (
                        <span className="lesson-duration">
                          <FiClock size={12} /> {lesson.duration}
                        </span>
                      )}
                    </div>
                  ))}
                  {mod.lessons.length === 0 && (
                    <div className="lesson-item" style={{ color: 'var(--text-muted)' }}>
                      No lessons added yet
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;
