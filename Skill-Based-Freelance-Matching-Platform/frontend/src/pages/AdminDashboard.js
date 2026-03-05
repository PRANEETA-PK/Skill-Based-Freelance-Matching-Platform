// frontend/src/pages/AdminDashboard.js
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Shield, 
  Users, 
  Briefcase, 
  TrendingUp,
  Trash2,
  Edit3,
  Eye,
  Search,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  CheckCircle,
  Clock,
  UserPlus
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Redirect if not admin
  useEffect(() => {
    if (user && user.role !== 'admin') {
      navigate('/dashboard');
    }
  }, [user, navigate]);
  // Add to AdminDashboard.js
{user?.isSuperAdmin && (
  <div className="super-admin-section">
    <h3>Super Admin Controls</h3>
    <button onClick={() => setActiveTab('manage-admins')}>
      Manage Admins
    </button>
  </div>
)}
  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAdminData();
    }
  }, [user, activeTab, currentPage]);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      // Always fetch stats
      const statsResponse = await axios.get('/admin/stats');
      setStats(statsResponse.data || {});

      // Fetch users or projects based on active tab
      if (activeTab === 'users') {
        try {
          const usersResponse = await axios.get(`/admin/users?page=${currentPage}&limit=10`);
          setUsers(usersResponse.data.users || []);
          setTotalPages(usersResponse.data.totalPages || 1);
        } catch (error) {
          console.error('Error fetching users:', error);
          setUsers([]);
        }
      } else if (activeTab === 'projects') {
        try {
          const projectsResponse = await axios.get(`/admin/projects?page=${currentPage}&limit=10`);
          setProjects(projectsResponse.data.projects || []);
          setTotalPages(projectsResponse.data.totalPages || 1);
        } catch (error) {
          console.error('Error fetching projects:', error);
          setProjects([]);
        }
      }
    } catch (error) {
      console.error('Error fetching admin data:', error);
      // Set default empty values to prevent crashes
      setStats({});
      setUsers([]);
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await axios.delete(`/admin/users/${userId}`);
        alert('User deleted successfully!');
        fetchAdminData(); // Refresh data
      } catch (error) {
        console.error('Error deleting user:', error);
        alert(error.response?.data?.message || 'Error deleting user');
      }
    }
  };

  const deleteProject = async (projectId) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        await axios.delete(`/admin/projects/${projectId}`);
        alert('Project deleted successfully!');
        fetchAdminData(); // Refresh data
      } catch (error) {
        console.error('Error deleting project:', error);
        alert(error.response?.data?.message || 'Error deleting project');
      }
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Unknown';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      'open': 'text-blue-600 bg-blue-100',
      'in-progress': 'text-yellow-600 bg-yellow-100',
      'completed': 'text-green-600 bg-green-100',
      'cancelled': 'text-red-600 bg-red-100'
    };
    return colors[status] || 'text-gray-600 bg-gray-100';
  };

  const getRoleColor = (role) => {
    const colors = {
      'client': 'text-purple-600 bg-purple-100',
      'freelancer': 'text-green-600 bg-green-100',
      'admin': 'text-red-600 bg-red-100'
    };
    return colors[role] || 'text-gray-600 bg-gray-100';
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="container" style={{ padding: '2rem', textAlign: 'center' }}>
        <div className="empty-state">
          <div className="empty-icon">
            <Shield size={48} />
          </div>
          <h1>Access Denied</h1>
          <p>You need admin privileges to access this page.</p>
          <button onClick={() => navigate('/dashboard')} className="btn-primary">
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="admin-header"
        >
          <div className="header-content">
            <div className="header-icon">
              <Shield size={32} />
            </div>
            <div>
              <h1>Admin Dashboard</h1>
              <p>Manage users, projects, and monitor platform activity</p>
            </div>
          </div>
        </motion.div>

        {/* Navigation Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="admin-tabs"
        >
          <button
            onClick={() => {
              setActiveTab('overview');
              setCurrentPage(1);
            }}
            className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          >
            <TrendingUp size={20} />
            Overview
          </button>
          <button
            onClick={() => {
              setActiveTab('users');
              setCurrentPage(1);
            }}
            className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          >
            <Users size={20} />
            Users
          </button>
          <button
            onClick={() => {
              setActiveTab('projects');
              setCurrentPage(1);
            }}
            className={`tab-btn ${activeTab === 'projects' ? 'active' : ''}`}
          >
            <Briefcase size={20} />
            Projects
          </button>
        </motion.div>

        {/* Content */}
        {loading ? (
          <LoadingSpinner />
        ) : (
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="admin-content"
          >
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="overview-content">
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-icon users">
                      <Users size={24} />
                    </div>
                    <div className="stat-info">
                      <h3>{stats.totalUsers || 0}</h3>
                      <p>Total Users</p>
                    </div>
                  </div>

                  <div className="stat-card">
                    <div className="stat-icon clients">
                      <UserPlus size={24} />
                    </div>
                    <div className="stat-info">
                      <h3>{stats.totalClients || 0}</h3>
                      <p>Clients</p>
                    </div>
                  </div>

                  <div className="stat-card">
                    <div className="stat-icon freelancers">
                      <Users size={24} />
                    </div>
                    <div className="stat-info">
                      <h3>{stats.totalFreelancers || 0}</h3>
                      <p>Freelancers</p>
                    </div>
                  </div>

                  <div className="stat-card">
                    <div className="stat-icon projects">
                      <Briefcase size={24} />
                    </div>
                    <div className="stat-info">
                      <h3>{stats.totalProjects || 0}</h3>
                      <p>Total Projects</p>
                    </div>
                  </div>

                  <div className="stat-card">
                    <div className="stat-icon active">
                      <Clock size={24} />
                    </div>
                    <div className="stat-info">
                      <h3>{stats.activeProjects || 0}</h3>
                      <p>Active Projects</p>
                    </div>
                  </div>

                  <div className="stat-card">
                    <div className="stat-icon completed">
                      <CheckCircle size={24} />
                    </div>
                    <div className="stat-info">
                      <h3>{stats.completedProjects || 0}</h3>
                      <p>Completed</p>
                    </div>
                  </div>
                </div>

                <div className="recent-activity">
                  <h2>Recent Activity</h2>
                  <div className="activity-card">
                    <div className="activity-item">
                      <div className="activity-icon">
                        <UserPlus size={16} />
                      </div>
                      <div className="activity-text">
                        <strong>{stats.recentUsers || 0}</strong> new users joined in the last 30 days
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <div className="users-content">
                <div className="table-header">
                  <h2>All Users ({stats.totalUsers || 0})</h2>
                </div>
                
                <div className="data-table">
                  <div className="table-responsive">
                    <table>
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Role</th>
                          <th>Joined</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users && users.length > 0 ? users.map((user) => (
                          <tr key={user._id || Math.random()}>
                            <td>
                              <div className="user-info">
                                <div className="user-avatar">
                                  {user.profile?.avatar ? (
                                    <img src={user.profile.avatar} alt={user.name || 'User'} />
                                  ) : (
                                    <span>{(user.name || 'Unknown').charAt(0).toUpperCase()}</span>
                                  )}
                                </div>
                                <span>{user.name || 'Unknown User'}</span>
                              </div>
                            </td>
                            <td>{user.email || 'No email'}</td>
                            <td>
                              <span className={`role-badge ${getRoleColor(user.role || 'client')}`}>
                                {user.role || 'client'}
                              </span>
                            </td>
                            <td>{formatDate(user.createdAt)}</td>
                            <td>
                              <div className="action-buttons">
                                <button
                                  onClick={() => deleteUser(user._id)}
                                  className="delete-btn"
                                  disabled={user.role === 'admin'}
                                  title={user.role === 'admin' ? 'Cannot delete admin users' : 'Delete user'}
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        )) : (
                          <tr>
                            <td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>
                              No users found
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="pagination">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className="page-btn"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <span className="page-info">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="page-btn"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Projects Tab */}
            {activeTab === 'projects' && (
              <div className="projects-content">
                <div className="table-header">
                  <h2>All Projects ({stats.totalProjects || 0})</h2>
                </div>

                <div className="data-table">
                  <div className="table-responsive">
                    <table>
                      <thead>
                        <tr>
                          <th>Title</th>
                          <th>Client</th>
                          <th>Budget</th>
                          <th>Status</th>
                          <th>Created</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {projects && projects.length > 0 ? projects.map((project) => (
                          <tr key={project._id || Math.random()}>
                            <td>
                              <div className="project-title">
                                {project.title && project.title.length > 50 
                                  ? `${project.title.substring(0, 50)}...` 
                                  : (project.title || 'Untitled Project')
                                }
                              </div>
                            </td>
                            <td>{project.client?.name || 'Unknown Client'}</td>
                            <td>
                              {project.budget?.min && project.budget?.max 
                                ? `${project.budget.min} - ${project.budget.max}`
                                : 'Budget not set'
                              }
                            </td>
                            <td>
                              <span className={`status-badge ${getStatusColor(project.status || 'open')}`}>
                                {project.status || 'open'}
                              </span>
                            </td>
                            <td>{formatDate(project.createdAt)}</td>
                            <td>
                              <div className="action-buttons">
                                <button
                                  onClick={() => navigate(`/projects/${project._id}`)}
                                  className="view-btn"
                                  title="View project"
                                >
                                  <Eye size={16} />
                                </button>
                                <button
                                  onClick={() => deleteProject(project._id)}
                                  className="delete-btn"
                                  title="Delete project"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        )) : (
                          <tr>
                            <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>
                              No projects found
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="pagination">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className="page-btn"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <span className="page-info">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="page-btn"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;