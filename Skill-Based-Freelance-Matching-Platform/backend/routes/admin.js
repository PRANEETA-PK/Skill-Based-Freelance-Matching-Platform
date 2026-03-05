// backend/routes/admin.js
const express = require('express');
const User = require('../models/User');
const Project = require('../models/Project');
const auth = require('../middleware/auth');

const router = express.Router();

// Simple admin middleware
const adminAuth = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  
  next();
};

// Get admin dashboard stats
router.get('/stats', auth, adminAuth, async (req, res) => {
  try {
    console.log('=== ADMIN STATS DEBUG ===');
    
    const totalUsers = await User.countDocuments();
    const totalClients = await User.countDocuments({ role: 'client' });
    const totalFreelancers = await User.countDocuments({ role: 'freelancer' });
    const totalProjects = await Project.countDocuments();
    const activeProjects = await Project.countDocuments({ status: 'in-progress' });
    const completedProjects = await Project.countDocuments({ status: 'completed' });

    // Recent users (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentUsers = await User.countDocuments({ 
      createdAt: { $gte: thirtyDaysAgo } 
    });

    const stats = {
      totalUsers: totalUsers || 0,
      totalClients: totalClients || 0,
      totalFreelancers: totalFreelancers || 0,
      totalProjects: totalProjects || 0,
      activeProjects: activeProjects || 0,
      completedProjects: completedProjects || 0,
      recentUsers: recentUsers || 0
    };

    console.log('✅ Admin stats:', stats);
    res.json(stats);
    
  } catch (error) {
    console.error('❌ Admin stats error:', error);
    res.status(500).json({ 
      message: 'Server error fetching admin stats',
      totalUsers: 0,
      totalClients: 0,
      totalFreelancers: 0,
      totalProjects: 0,
      activeProjects: 0,
      completedProjects: 0,
      recentUsers: 0
    });
  }
});

// Get all users with pagination
router.get('/users', auth, adminAuth, async (req, res) => {
  try {
    console.log('=== ADMIN USERS DEBUG ===');
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await User.countDocuments();

    // Ensure all users have required fields
    const safeUsers = users.map(user => ({
      ...user,
      name: user.name || 'Unknown User',
      email: user.email || 'No email',
      role: user.role || 'client',
      createdAt: user.createdAt || new Date(),
      profile: user.profile || {}
    }));

    console.log('✅ Found users:', safeUsers.length);

    res.json({
      users: safeUsers,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalUsers: total
    });
  } catch (error) {
    console.error('❌ Get users error:', error);
    res.status(500).json({ 
      message: 'Server error fetching users',
      users: [],
      currentPage: 1,
      totalPages: 0,
      totalUsers: 0
    });
  }
});

// Get all projects with pagination
router.get('/projects', auth, adminAuth, async (req, res) => {
  try {
    console.log('=== ADMIN PROJECTS DEBUG ===');
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const projects = await Project.find()
      .populate('client', 'name email')
      .populate('freelancer', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Project.countDocuments();

    // Ensure all projects have required fields
    const safeProjects = projects.map(project => ({
      ...project,
      title: project.title || 'Untitled Project',
      status: project.status || 'open',
      createdAt: project.createdAt || new Date(),
      client: project.client || { name: 'Unknown Client', email: '' },
      budget: project.budget || { min: 0, max: 0 }
    }));

    console.log('✅ Found projects:', safeProjects.length);

    res.json({
      projects: safeProjects,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalProjects: total
    });
  } catch (error) {
    console.error('❌ Get projects error:', error);
    res.status(500).json({ 
      message: 'Server error fetching projects',
      projects: [],
      currentPage: 1,
      totalPages: 0,
      totalProjects: 0
    });
  }
});

// Delete user
router.delete('/users/:id', auth, adminAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Don't allow deleting admin users
    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Cannot delete admin users' });
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error deleting user' });
  }
});

// Delete project
router.delete('/projects/:id', auth, adminAuth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    await Project.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({ message: 'Server error deleting project' });
  }
});

module.exports = router;