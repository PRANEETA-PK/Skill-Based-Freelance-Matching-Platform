// frontend/src/pages/ProjectDetails.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { 
  ArrowLeft,
  Calendar,
  DollarSign,
  MapPin,
  Clock,
  User,
  Star,
  Send,
  Briefcase,
  Eye,
  Users,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Proposal form state
  const [showProposalForm, setShowProposalForm] = useState(false);
  const [proposalData, setProposalData] = useState({
    coverLetter: '',
    bidAmount: '',
    deliveryTime: '1-week'
  });
  const [submittingProposal, setSubmittingProposal] = useState(false);

  useEffect(() => {
    fetchProjectDetails();
  }, [id]);

  const fetchProjectDetails = async () => {
    try {
      const response = await axios.get(`/projects/${id}`);
      setProject(response.data);
    } catch (error) {
      console.error('Error fetching project:', error);
      setError('Project not found or you don\'t have permission to view it');
    } finally {
      setLoading(false);
    }
  };

  const handleProposalSubmit = async (e) => {
    e.preventDefault();
    setSubmittingProposal(true);
    
    try {
      await axios.post(`/projects/${id}/proposals`, proposalData);
      alert('Proposal submitted successfully!');
      setShowProposalForm(false);
      fetchProjectDetails(); // Refresh to show new proposal
    } catch (error) {
      console.error('Error submitting proposal:', error);
      alert(error.response?.data?.message || 'Error submitting proposal');
    } finally {
      setSubmittingProposal(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'open': 'text-green-600 bg-green-100',
      'in-progress': 'text-blue-600 bg-blue-100',
      'completed': 'text-gray-600 bg-gray-100',
      'cancelled': 'text-red-600 bg-red-100'
    };
    return colors[status] || 'text-gray-600 bg-gray-100';
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getDurationLabel = (duration) => {
    const labels = {
      'less-than-1-week': 'Less than 1 week',
      '1-2-weeks': '1-2 weeks',
      '2-4-weeks': '2-4 weeks', 
      '1-3-months': '1-3 months',
      'more-than-3-months': 'More than 3 months'
    };
    return labels[duration] || duration;
  };

  const getCategoryLabel = (category) => {
    const labels = {
      'web-development': 'Web Development',
      'mobile-development': 'Mobile Development',
      'design': 'Design',
      'writing': 'Writing',
      'marketing': 'Marketing',
      'data-science': 'Data Science',
      'other': 'Other'
    };
    return labels[category] || category;
  };

  if (loading) return <LoadingSpinner />;
  
  if (error) {
    return (
      <div className="project-details-page">
        <div className="container">
          <div className="error-state">
            <AlertCircle size={48} />
            <h2>Project Not Found</h2>
            <p>{error}</p>
            <button onClick={() => navigate('/projects')} className="btn-primary">
              Back to Projects
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!project) return <LoadingSpinner />;

  const canSubmitProposal = user && user.role === 'freelancer' && project.status === 'open';
  const isProjectOwner = user && project.client._id === user.id;
  const hasAlreadyProposed = user && project.proposals.some(p => p.freelancer._id === user.id);

  return (
    <div className="project-details-page">
      <div className="container">
        {/* Back Button */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          onClick={() => navigate(-1)}
          className="back-button"
        >
          <ArrowLeft size={20} />
          Back
        </motion.button>

        <div className="project-details-grid">
          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="project-main"
          >
            {/* Project Header */}
            <div className="project-header">
              <div className="project-title-section">
                <h1>{project.title}</h1>
                <div className="project-meta">
                  <span className={`status-badge ${getStatusColor(project.status)}`}>
                    {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
                  </span>
                  <span className="project-date">
                    <Calendar size={16} />
                    Posted {formatDate(project.createdAt)}
                  </span>
                </div>
              </div>
              
              <div className="project-budget">
                <DollarSign size={20} />
                ${project.budget.min.toLocaleString()} - ${project.budget.max.toLocaleString()}
              </div>
            </div>

            {/* Project Details */}
            <div className="project-details-card">
              <h3>Project Description</h3>
              <p className="project-description">{project.description}</p>

              <div className="project-info-grid">
                <div className="info-item">
                  <Clock size={16} />
                  <span>Duration: {getDurationLabel(project.duration)}</span>
                </div>
                <div className="info-item">
                  <Briefcase size={16} />
                  <span>Category: {getCategoryLabel(project.category)}</span>
                </div>
                <div className="info-item">
                  <Eye size={16} />
                  <span>Proposals: {project.proposals.length}</span>
                </div>
              </div>

              <div className="skills-section">
                <h4>Required Skills</h4>
                <div className="skills-list">
                  {project.skills.map((skill, index) => (
                    <span key={index} className="skill-badge">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Proposals Section */}
            {project.proposals.length > 0 && (
              <div className="proposals-section">
                <h3>Proposals ({project.proposals.length})</h3>
                <div className="proposals-list">
                  {project.proposals.map((proposal) => (
                    <div key={proposal._id} className="proposal-card">
                      <div className="proposal-header">
                        <div className="freelancer-info">
                          <div className="freelancer-avatar">
                            {proposal.freelancer.profile?.avatar ? (
                              <img src={proposal.freelancer.profile.avatar} alt={proposal.freelancer.name} />
                            ) : (
                              <User size={20} />
                            )}
                          </div>
                          <div>
                            <h4>{proposal.freelancer.name}</h4>
                            <div className="freelancer-rating">
                              <Star size={12} />
                              <span>4.8 • 15 reviews</span>
                            </div>
                          </div>
                        </div>
                        <div className="proposal-amount">
                          <strong>${proposal.bidAmount.toLocaleString()}</strong>
                          <span>in {proposal.deliveryTime}</span>
                        </div>
                      </div>
                      <p className="proposal-cover-letter">{proposal.coverLetter}</p>
                      <div className="proposal-date">
                        Submitted {formatDate(proposal.submittedAt)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="project-sidebar"
          >
            {/* Client Info */}
            <div className="client-card">
              <h3>About the Client</h3>
              <div className="client-info">
                <div className="client-avatar">
                  {project.client.profile?.avatar ? (
                    <img src={project.client.profile.avatar} alt={project.client.name} />
                  ) : (
                    <User size={24} />
                  )}
                </div>
                <div>
                  <h4>{project.client.name}</h4>
                  <div className="client-rating">
                    <Star size={12} />
                    <span>5.0 • 12 reviews</span>
                  </div>
                </div>
              </div>
              {project.client.profile?.bio && (
                <p className="client-bio">{project.client.profile.bio}</p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="action-buttons">
              {canSubmitProposal && !hasAlreadyProposed && (
                <button
                  onClick={() => setShowProposalForm(true)}
                  className="btn-primary submit-proposal-btn"
                >
                  <Send size={20} />
                  Submit Proposal
                </button>
              )}

              {hasAlreadyProposed && (
                <div className="already-proposed">
                  <CheckCircle size={20} />
                  <span>Proposal Submitted</span>
                </div>
              )}

              {!user && (
                <button
                  onClick={() => navigate('/register')}
                  className="btn-primary"
                >
                  Sign Up to Apply
                </button>
              )}
            </div>
          </motion.div>
        </div>

        {/* Proposal Form Modal */}
        {showProposalForm && (
          <div className="modal-overlay">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="proposal-modal"
            >
              <div className="modal-header">
                <h3>Submit Your Proposal</h3>
                <button
                  onClick={() => setShowProposalForm(false)}
                  className="close-modal-btn"
                >
                  ×
                </button>
              </div>
              
              <form onSubmit={handleProposalSubmit} className="proposal-form">
                <div className="form-group">
                  <label>Cover Letter</label>
                  <textarea
                    value={proposalData.coverLetter}
                    onChange={(e) => setProposalData(prev => ({...prev, coverLetter: e.target.value}))}
                    placeholder="Explain why you're the best fit for this project..."
                    rows="6"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Your Bid Amount ($)</label>
                    <input
                      type="number"
                      value={proposalData.bidAmount}
                      onChange={(e) => setProposalData(prev => ({...prev, bidAmount: e.target.value}))}
                      placeholder="Enter your bid"
                      min="1"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Delivery Time</label>
                    <select
                      value={proposalData.deliveryTime}
                      onChange={(e) => setProposalData(prev => ({...prev, deliveryTime: e.target.value}))}
                      required
                    >
                      <option value="1-week">1 week</option>
                      <option value="2-weeks">2 weeks</option>
                      <option value="3-weeks">3 weeks</option>
                      <option value="1-month">1 month</option>
                      <option value="2-months">2 months</option>
                    </select>
                  </div>
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    onClick={() => setShowProposalForm(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingProposal}
                    className="btn-primary"
                  >
                    {submittingProposal ? 'Submitting...' : 'Submit Proposal'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectDetails;