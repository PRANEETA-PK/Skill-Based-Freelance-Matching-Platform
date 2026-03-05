// backend/routes/projects.js
// Replace your ENTIRE projects.js file with this:

const express = require('express');
const Project = require('../models/Project');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all projects (public) - FIXED VERSION
router.get('/', async (req, res) => {
  try {
    console.log('=== GET ALL PROJECTS DEBUG ===');
    console.log('Query params:', req.query);
    
    const { category, search, status = 'open' } = req.query;
    
    let filter = { status };
    
    if (category && category !== 'all') {
      filter.category = category;
    }
    
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { skills: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    console.log('Filter being used:', filter);
    
    const projects = await Project.find(filter)
      .populate('client', 'name email profile')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean(); // Add lean() for better performance
    
    console.log('✅ Found projects:', projects.length);
    
    // Ensure all projects have required fields
    const safeProjects = projects.map(project => ({
      ...project,
      proposals: project.proposals || [],
      skills: project.skills || [],
      client: project.client || { name: 'Unknown Client', email: '' }
    }));
    
    res.json(safeProjects);
    
  } catch (error) {
    console.error('❌ Get all projects error:', error);
    console.error('Error stack:', error.stack);
    
    res.status(500).json({ 
      message: 'Server error fetching projects',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get single project - FIXED VERSION
router.get('/:id', async (req, res) => {
  try {
    console.log('=== GET SINGLE PROJECT DEBUG ===');
    console.log('Project ID requested:', req.params.id);
    
    // Validate MongoDB ObjectId format
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      console.log('❌ Invalid ObjectId format');
      return res.status(400).json({ message: 'Invalid project ID format' });
    }
    
    const project = await Project.findById(req.params.id)
      .populate('client', 'name email profile')
      .lean(); // Use lean() for better performance
    
    console.log('Project found:', project ? 'YES' : 'NO');
    
    if (!project) {
      console.log('❌ Project not found with ID:', req.params.id);
      return res.status(404).json({ message: 'Project not found' });
    }
    
    console.log('✅ Project details:', {
      id: project._id,
      title: project.title,
      client: project.client ? project.client.name : 'No client',
      status: project.status,
      proposalsCount: project.proposals ? project.proposals.length : 0
    });
    
    // Add empty arrays if they don't exist
    if (!project.proposals) {
      project.proposals = [];
    }
    
    if (!project.skills) {
      project.skills = [];
    }
    
    res.json(project);
    
  } catch (error) {
    console.error('❌ Get single project error:', error);
    console.error('Error stack:', error.stack);
    
    // Handle specific error types
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid project ID format' });
    }
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: 'Data validation error' });
    }
    
    res.status(500).json({ 
      message: 'Server error fetching project',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Create new project (clients only) - WORKING VERSION
router.post('/', auth, async (req, res) => {
  try {
    console.log('=== CREATE PROJECT DEBUG ===');
    console.log('User:', req.user.email, 'Role:', req.user.role);
    console.log('Request body:', JSON.stringify(req.body, null, 2));

    // Check if user is client
    if (req.user.role !== 'client') {
      console.log('❌ User is not a client, role:', req.user.role);
      return res.status(403).json({ message: 'Only clients can create projects' });
    }

    // Extract and validate data
    const { title, description, category, budget, duration, skills } = req.body;

    // Basic validation
    if (!title || !description || !category || !budget || !duration || !skills) {
      console.log('❌ Missing required fields');
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (!Array.isArray(skills) || skills.length === 0) {
      console.log('❌ Skills validation failed:', skills);
      return res.status(400).json({ message: 'At least one skill is required' });
    }

    // Create project
    const projectData = {
      title: title.trim(),
      description: description.trim(),
      category,
      budget: {
        min: Number(budget.min),
        max: Number(budget.max)
      },
      duration,
      skills: skills.filter(skill => skill.trim().length > 0),
      client: req.user._id,
      status: 'open',
      proposals: [] // Initialize empty proposals array
    };

    console.log('✅ Creating project with data:', {
      title: projectData.title,
      category: projectData.category,
      budget: projectData.budget,
      skillsCount: projectData.skills.length
    });

    const project = new Project(projectData);
    const savedProject = await project.save();

    console.log('✅ Project saved with ID:', savedProject._id);

    // Populate client data for response
    const populatedProject = await Project.findById(savedProject._id)
      .populate('client', 'name email profile')
      .lean();

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      project: populatedProject
    });

  } catch (error) {
    console.error('❌ CREATE PROJECT ERROR:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message
    });

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        message: 'Validation error', 
        errors: validationErrors 
      });
    }

    res.status(500).json({ 
      message: 'Server error creating project',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Submit proposal (freelancers only)
router.post('/:id/proposals', auth, async (req, res) => {
  try {
    console.log('=== SUBMIT PROPOSAL DEBUG ===');
    console.log('User:', req.user.email, 'Role:', req.user.role);
    console.log('Project ID:', req.params.id);
    
    if (req.user.role !== 'freelancer') {
      return res.status(403).json({ message: 'Only freelancers can submit proposals' });
    }
    
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    if (project.status !== 'open') {
      return res.status(400).json({ message: 'Project is no longer accepting proposals' });
    }
    
    // Check if freelancer already submitted a proposal
    const existingProposal = project.proposals.find(
      p => p.freelancer.toString() === req.user._id.toString()
    );
    
    if (existingProposal) {
      return res.status(400).json({ message: 'You have already submitted a proposal for this project' });
    }
    
    const { coverLetter, bidAmount, deliveryTime } = req.body;
    
    if (!coverLetter || !bidAmount || !deliveryTime) {
      return res.status(400).json({ message: 'All proposal fields are required' });
    }
    
    project.proposals.push({
      freelancer: req.user._id,
      coverLetter: coverLetter.trim(),
      bidAmount: Number(bidAmount),
      deliveryTime,
      submittedAt: new Date()
    });
    
    await project.save();
    
    console.log('✅ Proposal submitted successfully');
    
    res.json({
      success: true,
      message: 'Proposal submitted successfully'
    });
    
  } catch (error) {
    console.error('❌ Submit proposal error:', error);
    res.status(500).json({ message: 'Server error submitting proposal' });
  }
});

// Get user projects - FIXED VERSION
router.get('/user/my-projects', auth, async (req, res) => {
  try {
    console.log('=== GET USER PROJECTS DEBUG ===');
    console.log('User ID:', req.user._id);
    console.log('User role:', req.user.role);
    console.log('User email:', req.user.email);
    
    let filter = {};
    
    if (req.user.role === 'client') {
      filter.client = req.user._id;
      console.log('Filtering by client ID:', req.user._id);
    } else if (req.user.role === 'freelancer') {
      filter.freelancer = req.user._id;
      console.log('Filtering by freelancer ID:', req.user._id);
    } else if (req.user.role === 'admin') {
      // Admin can see all projects, no filter needed
      console.log('Admin user - showing all projects');
    }
    
    console.log('Filter being used:', filter);
    
    const projects = await Project.find(filter)
      .populate('client', 'name email profile _id')
      .populate('freelancer', 'name email profile _id')
      .sort({ createdAt: -1 })
      .lean();
    
    console.log('Found projects:', projects.length);
    console.log('Projects:', projects.map(p => ({ 
      id: p._id, 
      title: p.title, 
      client: p.client?.name,
      clientId: p.client?._id,
      status: p.status 
    })));
    
    res.json(projects);
    
  } catch (error) {
    console.error('❌ Get user projects error:', error);
    res.status(500).json({ message: 'Server error fetching user projects' });
  }
});
// Accept proposal
router.post('/:id/proposals/:proposalId/accept', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    // Only client can accept
    if (project.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only project owner can accept proposals' });
    }
    
    const proposal = project.proposals.id(req.params.proposalId);
    if (!proposal) {
      return res.status(404).json({ message: 'Proposal not found' });
    }
    
    project.freelancer = proposal.freelancer;
    project.status = 'in-progress';
    await project.save();
    
    res.json({ success: true, message: 'Proposal accepted', project });
  } catch (error) {
    console.error('Accept proposal error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Submit outcome
router.post('/:id/submit-outcome', auth, async (req, res) => {
  try {
    const { description } = req.body;
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    // Only assigned freelancer can submit
    if (!project.freelancer || project.freelancer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only assigned freelancer can submit outcome' });
    }
    
    project.outcome = {
      submitted: true,
      submittedAt: new Date(),
      description,
      clientReviewed: false
    };
    
    await project.save();
    
    res.json({ success: true, message: 'Outcome submitted', project });
  } catch (error) {
    console.error('Submit outcome error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Approve outcome
router.post('/:id/approve-outcome', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    // Only client can approve
    if (project.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only project owner can approve' });
    }
    
    project.outcome.clientReviewed = true;
    project.outcome.clientApproved = true;
    project.outcome.reviewedAt = new Date();
    project.status = 'completed';
    
    await project.save();
    
    res.json({ success: true, message: 'Outcome approved', project });
  } catch (error) {
    console.error('Approve outcome error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete project (only project owner can delete) - FIXED VERSION
router.delete('/:id', auth, async (req, res) => {
  try {
    console.log('=== DELETE PROJECT DEBUG ===');
    console.log('User:', req.user.email, 'Role:', req.user.role);
    console.log('User ID:', req.user._id);
    console.log('Project ID:', req.params.id);
    
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      console.log('❌ Project not found');
      return res.status(404).json({ message: 'Project not found' });
    }
    
    console.log('Project client ID:', project.client);
    console.log('Current user ID:', req.user._id);
    
    // Check permissions - only project owner (client) or admin can delete
    const isOwner = project.client.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    
    console.log('Is owner:', isOwner);
    console.log('Is admin:', isAdmin);
    
    if (!isOwner && !isAdmin) {
      console.log('❌ Permission denied - not owner or admin');
      return res.status(403).json({ message: 'You can only delete your own projects or you must be an admin' });
    }
    
    // Admin can delete any project, but clients can't delete in-progress projects
    if (!isAdmin && project.status === 'in-progress') {
      return res.status(400).json({ message: 'Cannot delete projects that are in progress' });
    }
    
    await Project.findByIdAndDelete(req.params.id);
    
    console.log('✅ Project deleted successfully by:', req.user.email);
    
    res.json({ 
      success: true, 
      message: 'Project deleted successfully' 
    });
    
  } catch (error) {
    console.error('❌ Delete project error:', error);
    res.status(500).json({ message: 'Server error deleting project' });
  }
});

module.exports = router;