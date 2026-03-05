// frontend/src/pages/Dashboard.js
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { 
  Briefcase, 
  DollarSign, 
  Star, 
  TrendingUp, 
  Plus,
  Eye,
  Clock,
  CheckCircle,
  User,
  Trash2
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const Dashboard = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    totalEarnings: 0
  });

  useEffect(() => {
    fetchUserProjects();
  }, []);

  const fetchUserProjects = async () => {
    try {
      const response = await axios.get('/projects/user/my-projects');
      setProjects(response.data);
      
      // Calculate stats
      const totalProjects = response.data.length;
      const activeProjects = response.data.filter(p => p.status === 'in-progress').length;
      const completedProjects = response.data.filter(p => p.status === 'completed').length;
      
      setStats({
        totalProjects,
        activeProjects,
        completedProjects,
        totalEarnings: user?.totalEarnings || 0
      });
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteProject = async (projectId) => {
    if (window.confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
      try {
        await axios.delete(`/projects/${projectId}`);
        alert('Project deleted successfully!');
        fetchUserProjects(); // Refresh the list
      } catch (error) {
        console.error('Error deleting project:', error);
        alert(error.response?.data?.message || 'Error deleting project');
      }
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'open':
        return <Eye size={16} className="text-blue-500" />;
      case 'in-progress':
        return <Clock size={16} className="text-yellow-500" />;
      case 'completed':
        return <CheckCircle size={16} className="text-green-500" />;
      default:
        return <Briefcase size={16} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open':
        return 'badge-primary';
      case 'in-progress':
        return 'badge-warning';
      case 'completed':
        return 'badge-success';
      default:
        return 'badge-primary';
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="dashboard">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="dashboard-header"
        >
          <div>
            <h1>Welcome back, {user?.name}!</h1>
            <p>Here's what's happening with your projects</p>
          </div>
          
          {user?.role === 'client' && (
            <Link to="/create-project" className="btn-primary">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="btn-content"
              >
                <Plus size={20} />
                Post New Project
              </motion.div>
            </Link>
          )}
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="stats-grid"
        >
          <div className="stat-card">
            <div className="stat-icon">
              <Briefcase size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-number">{stats.totalProjects}</div>
              <div className="stat-label">Total Projects</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <Clock size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-number">{stats.activeProjects}</div>
              <div className="stat-label">Active Projects</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <CheckCircle size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-number">{stats.completedProjects}</div>
              <div className="stat-label">Completed</div>
            </div>
          </div>

          {user?.role === 'freelancer' && (
            <div className="stat-card">
              <div className="stat-icon">
                <DollarSign size={24} />
              </div>
              <div className="stat-content">
                <div className="stat-number">${stats.totalEarnings}</div>
                <div className="stat-label">Total Earnings</div>
              </div>
            </div>
          )}

          {user?.role === 'freelancer' && (
            <div className="stat-card">
              <div className="stat-icon">
                <Star size={24} />
              </div>
              <div className="stat-content">
                <div className="stat-number">{user?.averageRating || '5.0'}</div>
                <div className="stat-label">Average Rating</div>
              </div>
            </div>
          )}
        </motion.div>

        {/* Recent Projects */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="projects-section"
        >
          <div className="section-header">
            <h2>Your Projects</h2>
            <Link to="/projects" className="btn-outline">
              View All Projects
            </Link>
          </div>

          {projects.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <Briefcase size={48} />
              </div>
              <h3>No projects yet</h3>
              <p>
                {user?.role === 'client' 
                  ? "Start by posting your first project to find talented freelancers."
                  : "Browse available projects and submit your proposals to get started."
                }
              </p>
              <Link 
                to={user?.role === 'client' ? '/create-project' : '/projects'} 
                className="btn-primary"
              >
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-content"
                >
                  {user?.role === 'client' ? (
                    <>
                      <Plus size={20} />
                      Post Your First Project
                    </>
                  ) : (
                    <>
                      <Eye size={20} />
                      Browse Projects
                    </>
                  )}
                </motion.div>
              </Link>
            </div>
          ) : (
            <div className="projects-grid">
              {projects.slice(0, 6).map((project, index) => (
                <motion.div
                  key={project._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 * index }}
                  className="card"
                >
                  <div className="card-header">
                    <div>
                      <h3 className="card-title">{project.title}</h3>
                      <div className="card-subtitle">
                        {user?.role === 'client' ? (
                          project.freelancer ? (
                            <span>Assigned to: {project.freelancer.name}</span>
                          ) : (
                            <span>{project.proposals?.length || 0} proposals received</span>
                          )
                        ) : (
                          <span>Client: {project.client?.name || 'Unknown'}</span>
                        )}
                      </div>
                    </div>
                    <div className={`badge ${getStatusColor(project.status)}`}>
                      {getStatusIcon(project.status)}
                      {project.status.charAt(0).toUpperCase() + project.status.slice(1).replace('-', ' ')}
                    </div>
                  </div>

                  <p className="card-content">
                    {project.description.length > 150 
                      ? `${project.description.substring(0, 150)}...` 
                      : project.description
                    }
                  </p>

                  <div className="card-footer">
                    <div className="project-budget">
                      <strong>${project.budget.min} - ${project.budget.max}</strong>
                    </div>
                    
                    <div className="project-actions">
                      <Link 
                        to={`/projects/${project._id}`} 
                        className="btn-outline"
                      >
                        <motion.div
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          View Details
                        </motion.div>
                      </Link>
                      
                      {user?.role === 'client' && project.client && user.id === project.client._id && (
                        <button
                          onClick={() => deleteProject(project._id)}
                          className="btn-delete"
                          title="Delete Project"
                        >
                          <motion.div
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="btn-content"
                          >
                            <Trash2 size={16} />
                          </motion.div>
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;