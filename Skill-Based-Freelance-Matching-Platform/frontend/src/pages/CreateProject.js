// frontend/src/pages/CreateProject.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { 
  Plus, 
  X, 
  DollarSign, 
  Clock, 
  Briefcase,
  FileText,
  Tag,
  Users
} from 'lucide-react';

const CreateProject = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'web-development',
    budget: {
      min: '',
      max: ''
    },
    duration: 'less-than-1-week',
    skills: []
  });
  
  const [currentSkill, setCurrentSkill] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const categories = [
    { value: 'web-development', label: 'Web Development' },
    { value: 'mobile-development', label: 'Mobile Development' },
    { value: 'design', label: 'Design & Creative' },
    { value: 'writing', label: 'Content Writing' },
    { value: 'marketing', label: 'Digital Marketing' },
    { value: 'data-science', label: 'Data Science' },
    { value: 'other', label: 'Other' }
  ];

  const durations = [
    { value: 'less-than-1-week', label: 'Less than 1 week' },
    { value: '1-2-weeks', label: '1-2 weeks' },
    { value: '2-4-weeks', label: '2-4 weeks' },
    { value: '1-3-months', label: '1-3 months' },
    { value: 'more-than-3-months', label: 'More than 3 months' }
  ];

  // Redirect if not a client
  React.useEffect(() => {
    if (user && user.role !== 'client') {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    setError('');
  };

  const addSkill = (e) => {
    if (e) e.preventDefault();
    const skillToAdd = currentSkill.trim();
    if (skillToAdd && !formData.skills.includes(skillToAdd)) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, skillToAdd]
      }));
      setCurrentSkill('');
    }
  };

  const handleSkillKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSkill();
    }
  };

  const removeSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill !== skillToRemove)
    }));
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      setError('Project title is required');
      return false;
    }
    if (!formData.description.trim()) {
      setError('Project description is required');
      return false;
    }
    if (!formData.budget.min || !formData.budget.max) {
      setError('Budget range is required');
      return false;
    }
    if (parseInt(formData.budget.min) >= parseInt(formData.budget.max)) {
      setError('Maximum budget must be greater than minimum budget');
      return false;
    }
    if (formData.skills.length === 0) {
      setError('At least one skill is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log('Form submitted with data:', formData);
    
    if (!validateForm()) return;
    
    setLoading(true);
    setError('');

    try {
      const projectData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        budget: {
          min: parseInt(formData.budget.min),
          max: parseInt(formData.budget.max)
        },
        duration: formData.duration,
        skills: formData.skills.filter(skill => skill.trim().length > 0)
      };

      console.log('Sending project data:', projectData);

      const response = await axios.post('/projects', projectData);
      
      console.log('Project creation response:', response.data);
      
      setSuccess(true);
      
      // Redirect to project details after 2 seconds
      setTimeout(() => {
        console.log('Redirect response data:', response.data);
        if (response.data.project && response.data.project._id) {
          console.log('Redirecting to project:', response.data.project._id);
          navigate(`/projects/${response.data.project._id}`);
        } else {
          console.log('No project ID, redirecting to dashboard');
          navigate('/dashboard');
        }
      }, 2000);
      
    } catch (error) {
      console.error('Error creating project:', error);
      console.error('Error response:', error.response);
      
      if (error.response) {
        // Server responded with error status
        const errorMessage = error.response.data?.message || 'Failed to create project';
        setError(errorMessage);
        
        // Log additional error details
        if (error.response.data?.errors) {
          console.error('Validation errors:', error.response.data.errors);
          setError(`${errorMessage}: ${error.response.data.errors.join(', ')}`);
        }
      } else if (error.request) {
        // Request made but no response
        console.error('No response from server:', error.request);
        setError('Unable to connect to server. Please check your connection.');
      } else {
        // Something else happened
        console.error('Request setup error:', error.message);
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="create-project-page">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="success-container"
          >
            <div className="success-icon">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                ✅
              </motion.div>
            </div>
            <h1>Project Created Successfully!</h1>
            <p>Your project has been posted and is now live. Freelancers can start submitting proposals.</p>
            <div className="loading-spinner"></div>
            <p className="redirect-text">Redirecting to your project...</p>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="create-project-page">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="page-header"
        >
          <h1>
            <Briefcase size={32} />
            Post a New Project
          </h1>
          <p>Tell us about your project and find the perfect freelancer</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="form-container"
        >
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="error-message"
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="create-project-form">
            {/* Project Title */}
            <div className="form-group">
              <label htmlFor="title">
                <FileText size={20} />
                Project Title *
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g. Build a modern e-commerce website"
                required
              />
            </div>

            {/* Project Description */}
            <div className="form-group">
              <label htmlFor="description">
                <FileText size={20} />
                Project Description *
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe your project in detail. What do you want to build? What are your requirements?"
                rows="6"
                className="form-textarea"
                required
              />
            </div>

            {/* Category and Duration */}
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="category">
                  <Tag size={20} />
                  Category *
                </label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="form-select"
                  required
                >
                  {categories.map(category => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="duration">
                  <Clock size={20} />
                  Project Duration *
                </label>
                <select
                  id="duration"
                  name="duration"
                  value={formData.duration}
                  onChange={handleInputChange}
                  className="form-select"
                  required
                >
                  {durations.map(duration => (
                    <option key={duration.value} value={duration.value}>
                      {duration.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Budget */}
            <div className="form-group">
              <label>
                <DollarSign size={20} />
                Budget Range (USD) *
              </label>
              <div className="budget-inputs">
                <div className="budget-input">
                  <span className="currency">$</span>
                  <input
                    type="number"
                    name="budget.min"
                    value={formData.budget.min}
                    onChange={handleInputChange}
                    placeholder="Min"
                    min="1"
                    required
                  />
                </div>
                <span className="budget-separator">to</span>
                <div className="budget-input">
                  <span className="currency">$</span>
                  <input
                    type="number"
                    name="budget.max"
                    value={formData.budget.max}
                    onChange={handleInputChange}
                    placeholder="Max"
                    min="1"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Skills */}
            <div className="form-group">
              <label>
                <Users size={20} />
                Required Skills * (Select from dropdown or add custom)
              </label>
              <div className="skills-input-container">
                {/* Skills Dropdown */}
                <div className="skills-dropdown-wrapper">
                  <select
                    value=""
                    onChange={(e) => {
                      const selectedSkill = e.target.value;
                      if (selectedSkill && !formData.skills.includes(selectedSkill)) {
                        setFormData(prev => ({
                          ...prev,
                          skills: [...prev.skills, selectedSkill]
                        }));
                      }
                      // Reset dropdown after selection
                      e.target.selectedIndex = 0;
                    }}
                    className="skills-dropdown"
                  >
                    <option value="">Select a skill...</option>
                    <optgroup label="Programming Languages">
                      <option value="JavaScript">JavaScript</option>
                      <option value="Python">Python</option>
                      <option value="Java">Java</option>
                      <option value="PHP">PHP</option>
                      <option value="C++">C++</option>
                      <option value="C#">C#</option>
                      <option value="Ruby">Ruby</option>
                      <option value="Go">Go</option>
                      <option value="Swift">Swift</option>
                      <option value="Kotlin">Kotlin</option>
                    </optgroup>
                    <optgroup label="Web Development">
                      <option value="React">React</option>
                      <option value="Vue.js">Vue.js</option>
                      <option value="Angular">Angular</option>
                      <option value="Node.js">Node.js</option>
                      <option value="Express.js">Express.js</option>
                      <option value="HTML">HTML</option>
                      <option value="CSS">CSS</option>
                      <option value="SASS/SCSS">SASS/SCSS</option>
                      <option value="Bootstrap">Bootstrap</option>
                      <option value="Tailwind CSS">Tailwind CSS</option>
                      <option value="WordPress">WordPress</option>
                      <option value="Shopify">Shopify</option>
                    </optgroup>
                    <optgroup label="Mobile Development">
                      <option value="React Native">React Native</option>
                      <option value="Flutter">Flutter</option>
                      <option value="iOS Development">iOS Development</option>
                      <option value="Android Development">Android Development</option>
                      <option value="Ionic">Ionic</option>
                    </optgroup>
                    <optgroup label="Databases">
                      <option value="MongoDB">MongoDB</option>
                      <option value="MySQL">MySQL</option>
                      <option value="PostgreSQL">PostgreSQL</option>
                      <option value="Redis">Redis</option>
                      <option value="Firebase">Firebase</option>
                      <option value="SQLite">SQLite</option>
                    </optgroup>
                    <optgroup label="Design">
                      <option value="UI/UX Design">UI/UX Design</option>
                      <option value="Graphic Design">Graphic Design</option>
                      <option value="Adobe Photoshop">Adobe Photoshop</option>
                      <option value="Adobe Illustrator">Adobe Illustrator</option>
                      <option value="Figma">Figma</option>
                      <option value="Sketch">Sketch</option>
                      <option value="Adobe XD">Adobe XD</option>
                      <option value="Canva">Canva</option>
                    </optgroup>
                    <optgroup label="Marketing & SEO">
                      <option value="Digital Marketing">Digital Marketing</option>
                      <option value="SEO">SEO</option>
                      <option value="Social Media Marketing">Social Media Marketing</option>
                      <option value="Content Marketing">Content Marketing</option>
                      <option value="Google Ads">Google Ads</option>
                      <option value="Facebook Ads">Facebook Ads</option>
                      <option value="Email Marketing">Email Marketing</option>
                    </optgroup>
                    <optgroup label="Writing & Content">
                      <option value="Content Writing">Content Writing</option>
                      <option value="Copywriting">Copywriting</option>
                      <option value="Blog Writing">Blog Writing</option>
                      <option value="Technical Writing">Technical Writing</option>
                      <option value="Creative Writing">Creative Writing</option>
                    </optgroup>
                    <optgroup label="Data & Analytics">
                      <option value="Data Science">Data Science</option>
                      <option value="Machine Learning">Machine Learning</option>
                      <option value="Data Analysis">Data Analysis</option>
                      <option value="Excel">Excel</option>
                      <option value="Power BI">Power BI</option>
                      <option value="Tableau">Tableau</option>
                    </optgroup>
                  </select>
                </div>

                {/* Custom Skill Input */}
                <div className="custom-skill-section">
                  <div className="skill-input-wrapper">
                    <input
                      type="text"
                      value={currentSkill}
                      onChange={(e) => setCurrentSkill(e.target.value)}
                      placeholder="Or type a custom skill and press Enter"
                      onKeyPress={handleSkillKeyPress}
                    />
                    <button
                      type="button"
                      onClick={() => addSkill()}
                      className="add-skill-btn"
                      disabled={!currentSkill.trim()}
                    >
                      <Plus size={16} />
                      Add
                    </button>
                  </div>
                </div>
                
                {formData.skills.length > 0 && (
                  <div className="selected-skills">
                    <p className="selected-skills-text">Selected skills ({formData.skills.length}):</p>
                    <div className="skill-tags">
                      {formData.skills.map((skill, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          transition={{ duration: 0.3 }}
                          className="skill-tag"
                        >
                          <span className="skill-name">{skill}</span>
                          <button
                            type="button"
                            onClick={() => removeSkill(skill)}
                            className="remove-skill-btn"
                            title={`Remove ${skill}`}
                          >
                            ×
                          </button>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {formData.skills.length === 0 && (
                  <div className="no-skills-message">
                    <p>No skills added yet. Add at least one skill to continue.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="submit-project-btn"
            >
              {loading ? (
                <>
                  <div className="loading-spinner"></div>
                  Creating Project...
                </>
              ) : (
                <>
                  <Plus size={20} />
                  Post Project
                </>
              )}
            </motion.button>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default CreateProject;