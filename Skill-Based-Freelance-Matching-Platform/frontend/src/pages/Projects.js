import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import { 
  Search, 
  Filter, 
  MapPin, 
  Clock, 
  DollarSign,
  Eye,
  Star,
  User
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const Projects = () => {
  const location = useLocation();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    category: 'all',
    status: 'open'
  });

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'web-development', label: 'Web Development' },
    { value: 'mobile-development', label: 'Mobile Development' },
    { value: 'design', label: 'Design' },
    { value: 'writing', label: 'Writing' },
    { value: 'marketing', label: 'Marketing' },
    { value: 'data-science', label: 'Data Science' },
    { value: 'other', label: 'Other' }
  ];

  useEffect(() => {
    // Get category from URL query params
    const searchParams = new URLSearchParams(location.search);
    const categoryParam = searchParams.get('category');
    const searchParam = searchParams.get('search');
    
    if (categoryParam) {
      setFilters(prev => ({
        ...prev,
        category: categoryParam,
        search: searchParam || ''
      }));
    }
  }, [location.search]);

  useEffect(() => {
    fetchProjects();
  }, [filters]);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.category !== 'all') params.append('category', filters.category);
      if (filters.status) params.append('status', filters.status);

      const response = await axios.get(`/projects?${params.toString()}`);
      setProjects(response.data);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProjects();
  };

  const formatTimeAgo = (date) => {
    const now = new Date();
    const projectDate = new Date(date);
    const diffTime = Math.abs(now - projectDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    return `${Math.ceil(diffDays / 30)} months ago`;
  };

  const getCategoryColor = (category) => {
    const colors = {
      'web-development': 'bg-blue-100 text-blue-800',
      'mobile-development': 'bg-green-100 text-green-800',
      'design': 'bg-purple-100 text-purple-800',
      'writing': 'bg-yellow-100 text-yellow-800',
      'marketing': 'bg-pink-100 text-pink-800',
      'data-science': 'bg-indigo-100 text-indigo-800',
      'other': 'bg-gray-100 text-gray-800'
    };
    return colors[category] || colors['other'];
  };

  return (
    <div className="projects-page">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="page-header"
        >
          <h1>Browse Projects</h1>
          <p>Find your next opportunity from thousands of available projects</p>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="filters-container"
        >
          <form onSubmit={handleSearch} className="search-form">
            <div className="search-input-wrapper">
              <Search className="search-icon" size={20} />
              <input
                type="text"
                placeholder="Search projects..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="search-input"
              />
            </div>
            <button type="submit" className="search-btn">
              <Search size={20} />
            </button>
          </form>

          <div className="filter-controls">
            <select
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
              className="filter-select"
            >
              {categories.map(category => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>

            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="filter-select"
            >
              <option value="open">Open Projects</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </motion.div>

        {/* Projects Grid */}
        {loading ? (
          <LoadingSpinner />
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="projects-container"
          >
            {projects.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <Search size={48} />
                </div>
                <h3>No projects found</h3>
                <p>Try adjusting your filters or search terms</p>
              </div>
            ) : (
              <div className="projects-grid">
                {projects.map((project, index) => (
                  <motion.div
                    key={project._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1 * index }}
                    className="project-card"
                  >
                    <div className="project-header">
                      <div className="project-title-section">
                        <h3 className="project-title">
                          <Link to={`/projects/${project._id}`}>
                            {project.title}
                          </Link>
                        </h3>
                        <div className="project-meta">
                          <span className="project-budget">
                            <DollarSign size={16} />
                            ${project.budget.min} - ${project.budget.max}
                          </span>
                          <span className="project-time">
                            <Clock size={16} />
                            {formatTimeAgo(project.createdAt)}
                          </span>
                        </div>
                      </div>
                      <div className={`project-category ${getCategoryColor(project.category)}`}>
                        {categories.find(c => c.value === project.category)?.label || project.category}
                      </div>
                    </div>

                    <p className="project-description">
                      {project.description.length > 200 
                        ? `${project.description.substring(0, 200)}...` 
                        : project.description
                      }
                    </p>

                    <div className="project-skills">
                      {project.skills.slice(0, 4).map((skill, skillIndex) => (
                        <span key={skillIndex} className="skill-tag">
                          {skill}
                        </span>
                      ))}
                      {project.skills.length > 4 && (
                        <span className="skill-tag-more">
                          +{project.skills.length - 4} more
                        </span>
                      )}
                    </div>

                    <div className="project-footer">
                      <div className="project-client">
                        <div className="client-avatar">
                          {project.client.profile?.avatar ? (
                            <img 
                              src={project.client.profile.avatar} 
                              alt={project.client.name}
                            />
                          ) : (
                            <User size={20} />
                          )}
                        </div>
                        <div className="client-info">
                          <span className="client-name">{project.client.name}</span>
                          <div className="client-rating">
                            <Star size={12} className="star-icon" />
                            <span>4.8</span>
                          </div>
                        </div>
                      </div>

                      <div className="project-stats">
                        <span className="proposals-count">
                          {project.proposals.length} proposals
                        </span>
                        <Link 
                          to={`/projects/${project._id}`} 
                          className="view-project-btn"
                        >
                          <motion.div
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                          >
                            <Eye size={16} />
                            View
                          </motion.div>
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Load More Button */}
            {projects.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.8 }}
                className="load-more-container"
              >
                <button className="btn-outline">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Load More Projects
                  </motion.div>
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Projects;


