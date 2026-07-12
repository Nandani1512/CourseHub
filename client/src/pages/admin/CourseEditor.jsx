import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../../api/axios';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';
import {
  FiPlus,
  FiTrash2,
  FiSave,
  FiArrowLeft,
  FiLayers,
  FiVideo,
} from 'react-icons/fi';

const CourseEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  const [courseData, setCourseData] = useState({
    title: '',
    description: '',
    price: '',
    thumbnail: '',
    category: 'Web Development',
    level: 'Beginner',
    instructor: '',
    isPublished: false,
  });

  const [modules, setModules] = useState([]);

  useEffect(() => {
    if (isEditing) {
      fetchCourse();
    }
  }, [id]);

  const fetchCourse = async () => {
    try {
      const res = await API.get(`/courses/${id}`);
      const c = res.data.data;
      setCourseData({
        title: c.title,
        description: c.description,
        price: c.price,
        thumbnail: c.thumbnail || '',
        category: c.category,
        level: c.level,
        instructor: c.instructor,
        isPublished: c.isPublished,
      });
      setModules(c.modules || []);
    } catch {
      toast.error('Course not found');
      navigate('/admin/courses');
    } finally {
      setLoading(false);
    }
  };

  const handleCourseChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCourseData({
      ...courseData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const addModule = () => {
    setModules([
      ...modules,
      {
        _id: `new_${Date.now()}`,
        title: '',
        description: '',
        lessons: [],
      },
    ]);
  };

  const updateModule = (idx, field, value) => {
    const updated = [...modules];
    updated[idx][field] = value;
    setModules(updated);
  };

  const removeModule = (idx) => {
    if (!window.confirm('Delete this module and all its lessons?')) return;
    setModules(modules.filter((_, i) => i !== idx));
  };

  const addLesson = (moduleIdx) => {
    const updated = [...modules];
    updated[moduleIdx].lessons.push({
      _id: `new_${Date.now()}`,
      title: '',
      videoUrl: '',
      description: '',
      duration: '',
    });
    setModules(updated);
  };

  const updateLesson = (moduleIdx, lessonIdx, field, value) => {
    const updated = [...modules];
    updated[moduleIdx].lessons[lessonIdx][field] = value;
    setModules(updated);
  };

  const removeLesson = (moduleIdx, lessonIdx) => {
    const updated = [...modules];
    updated[moduleIdx].lessons.splice(lessonIdx, 1);
    setModules(updated);
  };

  // --- DRAG AND DROP HANDLERS ---
  const [draggedModuleIdx, setDraggedModuleIdx] = useState(null);
  const [draggedLessonInfo, setDraggedLessonInfo] = useState(null);

  const handleModuleDragStart = (idx) => {
    setDraggedModuleIdx(idx);
  };

  const handleModuleDragEnter = (idx) => {
    if (draggedModuleIdx === null || draggedModuleIdx === idx) return;
    const newModules = [...modules];
    const draggedItem = newModules[draggedModuleIdx];
    newModules.splice(draggedModuleIdx, 1);
    newModules.splice(idx, 0, draggedItem);
    setDraggedModuleIdx(idx);
    setModules(newModules);
  };

  const handleLessonDragStart = (moduleIdx, lessonIdx, e) => {
    e.stopPropagation();
    setDraggedLessonInfo({ moduleIdx, lessonIdx });
  };

  const handleLessonDragEnter = (moduleIdx, lessonIdx, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!draggedLessonInfo) return;
    if (draggedLessonInfo.moduleIdx !== moduleIdx) return;
    
    const { lessonIdx: draggedIdx } = draggedLessonInfo;
    if (draggedIdx === lessonIdx) return;
    
    const newModules = [...modules];
    const module = newModules[moduleIdx];
    
    const draggedItem = module.lessons[draggedIdx];
    module.lessons.splice(draggedIdx, 1);
    module.lessons.splice(lessonIdx, 0, draggedItem);
    
    setDraggedLessonInfo({ moduleIdx, lessonIdx });
    setModules(newModules);
  };

  const handleDragEnd = () => {
    setDraggedModuleIdx(null);
    setDraggedLessonInfo(null);
  };

  const handleSave = async () => {
    if (!courseData.title || !courseData.description || !courseData.price || !courseData.instructor) {
      return toast.error('Please fill in all required fields');
    }

    setSaving(true);

    try {
      // Clean modules: remove temp _id prefix for new items
      const cleanModules = modules.map((mod, modIdx) => ({
        title: mod.title,
        description: mod.description || '',
        order: modIdx,
        lessons: mod.lessons.map((lesson, lesIdx) => ({
          title: lesson.title,
          videoUrl: lesson.videoUrl || '',
          description: lesson.description || '',
          duration: lesson.duration || '0:00',
          order: lesIdx,
        })),
      }));

      const payload = {
        ...courseData,
        price: Number(courseData.price),
        modules: cleanModules,
      };

      if (isEditing) {
        await API.put(`/courses/${id}`, payload);
        toast.success('Course updated!');
      } else {
        await API.post('/courses', payload);
        toast.success('Course created!');
      }

      navigate('/admin/courses');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save course');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="admin-page fade-in">
      <div className="container">
        <div className="course-editor">
          <Link to="/admin/courses" className="btn btn-ghost" style={{ marginBottom: '16px' }}>
            <FiArrowLeft /> Back to Courses
          </Link>

          <h1 style={{ marginBottom: '32px' }}>
            {isEditing ? 'Edit' : 'Create'}{' '}
            <span className="text-gradient">Course</span>
          </h1>

          {/* Course Details */}
          <div className="editor-section">
            <h3>📝 Course Details</h3>

            <div className="form-group">
              <label className="form-label">Course Title *</label>
              <input
                type="text"
                className="form-input"
                name="title"
                value={courseData.title}
                onChange={handleCourseChange}
                placeholder="e.g., Complete React Developer Course"
                id="editor-title"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea
                className="form-textarea"
                name="description"
                value={courseData.description}
                onChange={handleCourseChange}
                placeholder="Describe what students will learn..."
                rows={4}
                id="editor-description"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Price (₹) *</label>
                <input
                  type="number"
                  className="form-input"
                  name="price"
                  value={courseData.price}
                  onChange={handleCourseChange}
                  placeholder="499"
                  min="0"
                  id="editor-price"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Instructor *</label>
                <input
                  type="text"
                  className="form-input"
                  name="instructor"
                  value={courseData.instructor}
                  onChange={handleCourseChange}
                  placeholder="Instructor name"
                  id="editor-instructor"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-select"
                  name="category"
                  value={courseData.category}
                  onChange={handleCourseChange}
                  id="editor-category"
                >
                  <option value="Web Development">Web Development</option>
                  <option value="Mobile Development">Mobile Development</option>
                  <option value="Data Science">Data Science</option>
                  <option value="Machine Learning">Machine Learning</option>
                  <option value="DevOps">DevOps</option>
                  <option value="Design">Design</option>
                  <option value="Business">Business</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Level</label>
                <select
                  className="form-select"
                  name="level"
                  value={courseData.level}
                  onChange={handleCourseChange}
                  id="editor-level"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Thumbnail URL</label>
              <input
                type="url"
                className="form-input"
                name="thumbnail"
                value={courseData.thumbnail}
                onChange={handleCourseChange}
                placeholder="https://example.com/image.jpg"
                id="editor-thumbnail"
              />
            </div>

            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  name="isPublished"
                  checked={courseData.isPublished}
                  onChange={handleCourseChange}
                  style={{ width: '18px', height: '18px', accentColor: 'var(--accent-gold)' }}
                  id="editor-published"
                />
                <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                  Publish Course
                </span>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  (visible to students)
                </span>
              </label>
            </div>
          </div>

          {/* Modules & Lessons */}
          <div className="editor-section">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', paddingBottom: '12px', borderBottom: '1px solid var(--border-color)' }}>
              <h3 style={{ margin: 0, border: 'none', padding: 0 }}>
                <FiLayers style={{ marginRight: '8px' }} />
                Modules & Lessons <span style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 'normal', marginLeft: '8px' }}>(Drag to reorder)</span>
              </h3>
              <button className="btn btn-primary btn-sm" onClick={addModule}>
                <FiPlus /> Add Module
              </button>
            </div>

            {modules.length === 0 ? (
              <div className="text-center" style={{ padding: '40px', color: 'var(--text-secondary)' }}>
                <FiLayers size={40} style={{ opacity: 0.3, marginBottom: '12px' }} />
                <p>No modules yet. Click "Add Module" to get started.</p>
              </div>
            ) : (
              modules.map((mod, modIdx) => (
                <div 
                  key={mod._id} 
                  className="module-editor-item"
                  draggable
                  onDragStart={() => handleModuleDragStart(modIdx)}
                  onDragEnter={() => handleModuleDragEnter(modIdx)}
                  onDragEnd={handleDragEnd}
                  onDragOver={(e) => e.preventDefault()}
                  style={{ opacity: draggedModuleIdx === modIdx ? 0.5 : 1, cursor: 'grab' }}
                >
                  <div className="module-editor-header" style={{ cursor: 'grab' }}>
                    <h4 style={{ margin: 0, color: 'var(--text-primary)' }}>
                      Module {modIdx + 1}
                    </h4>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => removeModule(modIdx)}
                      style={{ color: '#ef4444' }}
                    >
                      <FiTrash2 />
                    </button>
                  </div>

                  <div className="form-group" style={{ cursor: 'auto' }}>
                    <input
                      type="text"
                      className="form-input"
                      value={mod.title}
                      onChange={(e) => updateModule(modIdx, 'title', e.target.value)}
                      placeholder="Module title"
                    />
                  </div>

                  <div className="form-group" style={{ cursor: 'auto' }}>
                    <input
                      type="text"
                      className="form-input"
                      value={mod.description || ''}
                      onChange={(e) => updateModule(modIdx, 'description', e.target.value)}
                      placeholder="Module description (optional)"
                    />
                  </div>

                  {/* Lessons */}
                  {mod.lessons.map((lesson, lesIdx) => (
                    <div 
                      key={lesson._id} 
                      className="lesson-editor-item"
                      draggable
                      onDragStart={(e) => handleLessonDragStart(modIdx, lesIdx, e)}
                      onDragEnter={(e) => handleLessonDragEnter(modIdx, lesIdx, e)}
                      onDragEnd={handleDragEnd}
                      onDragOver={(e) => e.preventDefault()}
                      style={{ opacity: draggedLessonInfo?.lessonIdx === lesIdx && draggedLessonInfo?.moduleIdx === modIdx ? 0.5 : 1, cursor: 'grab' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <span style={{ color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.9rem' }}>
                          <FiVideo style={{ marginRight: '4px' }} />
                          Lesson {lesIdx + 1}
                        </span>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => removeLesson(modIdx, lesIdx)}
                          style={{ color: '#ef4444' }}
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>

                      <div className="form-group" style={{ marginBottom: '12px', cursor: 'auto' }}>
                        <input
                          type="text"
                          className="form-input"
                          value={lesson.title}
                          onChange={(e) => updateLesson(modIdx, lesIdx, 'title', e.target.value)}
                          placeholder="Lesson title"
                        />
                      </div>

                      <div className="form-row" style={{ cursor: 'auto' }}>
                        <div className="form-group" style={{ marginBottom: '8px' }}>
                          <input
                            type="url"
                            className="form-input"
                            value={lesson.videoUrl || ''}
                            onChange={(e) => updateLesson(modIdx, lesIdx, 'videoUrl', e.target.value)}
                            placeholder="Video URL (YouTube/Vimeo)"
                          />
                        </div>
                        <div className="form-group" style={{ marginBottom: '8px' }}>
                          <input
                            type="text"
                            className="form-input"
                            value={lesson.duration || ''}
                            onChange={(e) => updateLesson(modIdx, lesIdx, 'duration', e.target.value)}
                            placeholder="Duration (e.g., 12:30)"
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => addLesson(modIdx)}
                    style={{ marginTop: '8px' }}
                  >
                    <FiPlus /> Add Lesson
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Save Button */}
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end' }}>
            <Link to="/admin/courses" className="btn btn-secondary btn-lg">
              Cancel
            </Link>
            <button
              className="btn btn-primary btn-lg"
              onClick={handleSave}
              disabled={saving}
              id="editor-save"
            >
              {saving ? 'Saving...' : (
                <>
                  <FiSave /> {isEditing ? 'Update Course' : 'Create Course'}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseEditor;
