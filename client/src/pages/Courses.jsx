import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import API from '../api/axios';
import Loader from '../components/common/Loader';
import { FiSearch, FiBookOpen, FiClock, FiUsers } from 'react-icons/fi';
import { HiOutlineAcademicCap } from 'react-icons/hi';

const CATEGORIES = [
  'All',
  'Web Development',
  'Mobile Development',
  'Data Science',
  'Machine Learning',
  'DevOps',
  'Design',
  'Business',
  'Marketing',
];

const LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced'];

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ current: 1, pages: 1, total: 0 });
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [level, setLevel] = useState(searchParams.get('level') || 'All');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchCourses();
  }, [category, level, sort, page]);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12, sort };
      if (search) params.search = search;
      if (category !== 'All') params.category = category;
      if (level !== 'All') params.level = level;

      const res = await API.get('/courses', { params });
      setCourses(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error('Error fetching courses:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchCourses();
  };

  const defaultThumbnail = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=250&fit=crop';

  return (
    <div className="fade-in" style={{ padding: '40px 0 80px' }}>
      <div className="container">
        {/* Header */}
        <div className="text-center" style={{ marginBottom: '48px' }}>
          <h1>
            Explore <span className="text-gradient">Courses</span>
          </h1>
          <p className="subtitle" style={{ margin: '12px auto 0' }}>
            Discover {pagination.total || 'our'} courses to accelerate your learning
          </p>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }}>
          <div className="search-bar" style={{ maxWidth: '520px', width: '100%' }}>
            <FiSearch size={18} />
            <input
              type="text"
              placeholder="Search courses by title, instructor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              id="course-search"
            />
          </div>
        </form>

        {/* Category Filters */}
        <div className="filter-bar" style={{ justifyContent: 'center' }}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`filter-chip ${category === cat ? 'active' : ''}`}
              onClick={() => { setCategory(cat); setPage(1); }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Level + Sort */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                className={`filter-chip ${level === lvl ? 'active' : ''}`}
                onClick={() => { setLevel(lvl); setPage(1); }}
              >
                {lvl}
              </button>
            ))}
          </div>
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: '160px' }}
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            id="course-sort"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="popular">Most Popular</option>
          </select>
        </div>

        {/* Course Grid */}
        {loading ? (
          <Loader inline />
        ) : courses.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📚</div>
            <h3>No Courses Found</h3>
            <p>Try adjusting your search or filters to find what you're looking for.</p>
          </div>
        ) : (
          <>
            <div className="courses-grid">
              {courses.map((course, idx) => (
                <Link to={`/courses/${course._id}`} key={course._id} className="course-card stagger-item">
                  <div className="course-card-image">
                    <img
                      src={course.thumbnail || defaultThumbnail}
                      alt={course.title}
                      onError={(e) => { e.target.src = defaultThumbnail; }}
                    />
                    <span className="course-card-badge">{course.level}</span>
                  </div>
                  <div className="course-card-content">
                    <span className="course-card-category">{course.category}</span>
                    <h3 className="course-card-title">{course.title}</h3>
                    <p className="course-card-desc">{course.description}</p>
                    <div className="course-card-meta">
                      <span>
                        <FiBookOpen size={14} /> {course.totalLessons || 0} lessons
                      </span>
                      <span>
                        <FiUsers size={14} /> {course.enrollmentCount || 0}
                      </span>
                      <span>
                        <HiOutlineAcademicCap size={14} /> {course.instructor}
                      </span>
                    </div>
                    <div className="course-card-footer">
                      <span className="course-card-price">
                        <span className="currency">₹</span>
                        {course.price?.toLocaleString('en-IN')}
                      </span>
                      <span className="btn btn-primary btn-sm">View Course</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="pagination">
                <button
                  className="pagination-btn"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  ←
                </button>
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    className={`pagination-btn ${page === p ? 'active' : ''}`}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </button>
                ))}
                <button
                  className="pagination-btn"
                  disabled={page === pagination.pages}
                  onClick={() => setPage(page + 1)}
                >
                  →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Courses;
