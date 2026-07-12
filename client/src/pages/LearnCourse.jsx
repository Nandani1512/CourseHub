import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import Loader from '../components/common/Loader';
import toast from 'react-hot-toast';
import {
  FiPlay,
  FiCheck,
  FiChevronDown,
  FiChevronRight,
  FiArrowLeft,
  FiArrowRight,
} from 'react-icons/fi';

const LearnCourse = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeLesson, setActiveLesson] = useState(null);
  const [activeModuleId, setActiveModuleId] = useState(null);
  const [openModules, setOpenModules] = useState({});

  useEffect(() => {
    fetchData();
  }, [courseId]);

  const fetchData = async () => {
    try {
      const [courseRes, progressRes] = await Promise.all([
        API.get(`/courses/${courseId}`),
        API.get(`/progress/${courseId}`),
      ]);

      setCourse(courseRes.data.data);
      setProgress(progressRes.data.data);

      const courseData = courseRes.data.data;

      // Open all modules
      const allOpen = {};
      courseData.modules.forEach((mod) => {
        allOpen[mod._id] = true;
      });
      setOpenModules(allOpen);

      // Set first lesson as active
      if (courseData.modules?.length > 0 && courseData.modules[0].lessons?.length > 0) {
        setActiveLesson(courseData.modules[0].lessons[0]);
        setActiveModuleId(courseData.modules[0]._id);
      }
    } catch (err) {
      if (err.response?.status === 403) {
        toast.error('You are not enrolled in this course');
        navigate('/courses');
      } else {
        toast.error('Error loading course');
        navigate('/dashboard');
      }
    } finally {
      setLoading(false);
    }
  };

  const isLessonCompleted = (lessonId) => {
    return progress?.completedLessons?.some(
      (l) => l.lessonId === lessonId
    );
  };

  const handleToggleComplete = async (lessonId) => {
    const completed = isLessonCompleted(lessonId);
    const endpoint = completed ? '/progress/incomplete' : '/progress/complete';

    try {
      const res = await API.post(endpoint, { courseId, lessonId });
      setProgress(res.data.data);
      toast.success(completed ? 'Marked as incomplete' : 'Lesson completed! 🎉');
    } catch (err) {
      toast.error('Failed to update progress');
    }
  };

  const selectLesson = (lesson, moduleId) => {
    setActiveLesson(lesson);
    setActiveModuleId(moduleId);
  };

  const toggleModule = (moduleId) => {
    setOpenModules((prev) => ({ ...prev, [moduleId]: !prev[moduleId] }));
  };

  // Get all lessons in order for navigation
  const getAllLessons = () => {
    if (!course) return [];
    const lessons = [];
    course.modules.forEach((mod) => {
      mod.lessons.forEach((lesson) => {
        lessons.push({ ...lesson, moduleId: mod._id, moduleName: mod.title });
      });
    });
    return lessons;
  };

  const navigateLesson = (direction) => {
    const allLessons = getAllLessons();
    const currentIdx = allLessons.findIndex(
      (l) => l._id === activeLesson?._id
    );
    const newIdx = currentIdx + direction;

    if (newIdx >= 0 && newIdx < allLessons.length) {
      setActiveLesson(allLessons[newIdx]);
      setActiveModuleId(allLessons[newIdx].moduleId);
    }
  };

  const getVideoEmbed = (url) => {
    if (!url) return null;

    // YouTube
    const ytMatch = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]+)/
    );
    if (ytMatch) {
      return `https://www.youtube.com/embed/${ytMatch[1]}`;
    }

    // Vimeo
    const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch) {
      return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
    }

    // Direct video URL
    return url;
  };

  if (loading) return <Loader />;
  if (!course) return null;

  const allLessons = getAllLessons();
  const currentLessonIdx = allLessons.findIndex(
    (l) => l._id === activeLesson?._id
  );

  return (
    <div className="learn-page fade-in">
      {/* Sidebar */}
      <div className="learn-sidebar">
        <div className="learn-sidebar-header">
          <h3>{course.title}</h3>
          <div className="progress-bar-container">
            <div className="progress-bar-header">
              <span>Overall Progress</span>
              <span>{progress?.progressPercent || 0}%</span>
            </div>
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill"
                style={{ width: `${progress?.progressPercent || 0}%` }}
              />
            </div>
          </div>
        </div>

        {course.modules.map((mod, modIdx) => (
          <div key={mod._id} className="sidebar-module">
            <button
              className="sidebar-module-header"
              onClick={() => toggleModule(mod._id)}
            >
              {openModules[mod._id] ? (
                <FiChevronDown size={16} />
              ) : (
                <FiChevronRight size={16} />
              )}
              <span style={{ flex: 1 }}>
                {modIdx + 1}. {mod.title}
              </span>
            </button>

            {openModules[mod._id] &&
              mod.lessons.map((lesson) => {
                const completed = isLessonCompleted(lesson._id);
                const isActive = activeLesson?._id === lesson._id;

                return (
                  <div
                    key={lesson._id}
                    className={`sidebar-lesson ${isActive ? 'active' : ''} ${completed ? 'completed' : ''}`}
                    onClick={() => selectLesson(lesson, mod._id)}
                  >
                    <div
                      className={`lesson-checkbox ${completed ? 'checked' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleComplete(lesson._id);
                      }}
                    >
                      {completed && <FiCheck size={12} color="white" />}
                    </div>
                    <span style={{ flex: 1 }}>{lesson.title}</span>
                    {lesson.duration && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {lesson.duration}
                      </span>
                    )}
                  </div>
                );
              })}
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div className="learn-content">
        {activeLesson ? (
          <>
            {/* Video Player */}
            <div className="video-container">
              {activeLesson.videoUrl ? (
                (() => {
                  const embedUrl = getVideoEmbed(activeLesson.videoUrl);
                  const isDirectVideo =
                    embedUrl &&
                    (embedUrl.endsWith('.mp4') ||
                      embedUrl.endsWith('.webm') ||
                      embedUrl.endsWith('.ogg'));

                  if (isDirectVideo) {
                    return (
                      <video controls autoPlay>
                        <source src={embedUrl} />
                        Your browser does not support video.
                      </video>
                    );
                  }

                  return (
                    <iframe
                      src={embedUrl}
                      title={activeLesson.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  );
                })()
              ) : (
                <div className="video-placeholder">
                  <div style={{ textAlign: 'center' }}>
                    <FiPlay size={48} style={{ marginBottom: '12px', opacity: 0.5 }} />
                    <p>No video available for this lesson</p>
                  </div>
                </div>
              )}
            </div>

            {/* Lesson Info */}
            <div className="lesson-info">
              <h2>{activeLesson.title}</h2>
              {activeLesson.description && (
                <p style={{ marginTop: '12px' }}>{activeLesson.description}</p>
              )}

              <div style={{ marginTop: '20px' }}>
                <button
                  className={`btn ${isLessonCompleted(activeLesson._id) ? 'btn-secondary' : 'btn-primary'}`}
                  onClick={() => handleToggleComplete(activeLesson._id)}
                >
                  {isLessonCompleted(activeLesson._id) ? (
                    <>
                      <FiCheck /> Completed
                    </>
                  ) : (
                    <>
                      <FiCheck /> Mark as Complete
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Navigation */}
            <div className="lesson-nav">
              <button
                className="btn btn-secondary"
                disabled={currentLessonIdx <= 0}
                onClick={() => navigateLesson(-1)}
              >
                <FiArrowLeft /> Previous
              </button>
              <button
                className="btn btn-primary"
                disabled={currentLessonIdx >= allLessons.length - 1}
                onClick={() => navigateLesson(1)}
              >
                Next <FiArrowRight />
              </button>
            </div>
          </>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">📺</div>
            <h3>Select a Lesson</h3>
            <p>Choose a lesson from the sidebar to start learning.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LearnCourse;
