// frontend/src/pages/Home.js
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowRight, 
  Users, 
  Briefcase, 
  Star, 
  Code, 
  Palette, 
  PenTool, 
  BarChart,
  Globe,
  Zap
} from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalProjects: 1248,
    activeFreelancers: 3567,
    completedJobs: 892,
    averageRating: 4.8
  });

  const features = [
    {
      icon: Code,
      title: 'Web Development',
      description: 'Full-stack development, APIs, and modern frameworks',
      category: 'web-development'
    },
    {
      icon: Palette,
      title: 'Design & Creative',
      description: 'UI/UX design, branding, and visual content creation',
      category: 'design'
    },
    {
      icon: PenTool,
      title: 'Content Writing',
      description: 'Blog posts, copywriting, and technical documentation',
      category: 'writing'
    },
    {
      icon: BarChart,
      title: 'Digital Marketing',
      description: 'SEO, social media, and growth strategies',
      category: 'marketing'
    }
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'Startup Founder',
      rating: 5,
      text: 'Found amazing developers who delivered beyond expectations. The platform made hiring so simple!',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=64&h=64&fit=crop&crop=face'
    },
    {
      name: 'Mike Chen',
      role: 'Freelance Designer',
      rating: 5,
      text: 'Great platform for finding quality projects. The payment system is secure and clients are professional.',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=face'
    },
    {
      name: 'Emily Rodriguez',
      role: 'Marketing Director',
      rating: 5,
      text: 'The talent pool is incredible. We found specialized experts for our complex marketing campaigns.',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=64&h=64&fit=crop&crop=face'
    }
  ];

  const handleCategoryClick = (category) => {
    navigate(`/projects?category=${category}`);
  };

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-background">
          <div className="hero-gradient"></div>
        </div>
        
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="hero-content"
          >
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="hero-title"
            >
              Find the Perfect
              <span className="gradient-text"> Freelancer</span>
              <br />
              for Your Next Project
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="hero-description"
            >
              Connect with talented professionals worldwide. From web development to design, 
              find experts who can bring your vision to life.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              className="hero-actions"
            >
              <Link to="/projects" className="btn-primary">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-content"
                >
                  Browse Projects
                  <ArrowRight size={20} />
                </motion.div>
              </Link>
              
              <Link to="/register" className="btn-secondary">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-content"
                >
                  Get Started
                </motion.div>
              </Link>
            </motion.div>
          </motion.div>

          {/* Hero Stats */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1 }}
            className="hero-stats"
          >
            <div className="stat-item">
              <Briefcase className="stat-icon" />
              <div className="stat-content">
                <div className="stat-number">{stats.totalProjects.toLocaleString()}+</div>
                <div className="stat-label">Projects Posted</div>
              </div>
            </div>
            
            <div className="stat-item">
              <Users className="stat-icon" />
              <div className="stat-content">
                <div className="stat-number">{stats.activeFreelancers.toLocaleString()}+</div>
                <div className="stat-label">Active Freelancers</div>
              </div>
            </div>
            
            <div className="stat-item">
              <Star className="stat-icon" />
              <div className="stat-content">
                <div className="stat-number">{stats.averageRating}</div>
                <div className="stat-label">Average Rating</div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="section-header"
          >
            <h2>Popular Categories</h2>
            <p>Discover talented freelancers in every field</p>
          </motion.div>

          <div className="features-grid">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -10, scale: 1.02 }}
                className="feature-card"
                onClick={() => handleCategoryClick(feature.category)}
                style={{ cursor: 'pointer' }}
              >
                <div className="feature-icon">
                  <feature.icon size={32} />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
                <div className="category-link">
                  <span>View Projects</span>
                  <ArrowRight size={16} />
                </div>
                <motion.div
                  className="feature-overlay"
                  whileHover={{ opacity: 1 }}
                  initial={{ opacity: 0 }}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="section-header"
          >
            <h2>How It Works</h2>
            <p>Get started in just a few simple steps</p>
          </motion.div>

          <div className="steps">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              viewport={{ once: true }}
              className="step"
            >
              <div className="step-number">1</div>
              <div className="step-content">
                <h3>Post Your Project</h3>
                <p>Describe your project requirements and budget</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              viewport={{ once: true }}
              className="step"
            >
              <div className="step-number">2</div>
              <div className="step-content">
                <h3>Review Proposals</h3>
                <p>Receive proposals from qualified freelancers</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              viewport={{ once: true }}
              className="step"
            >
              <div className="step-number">3</div>
              <div className="step-content">
                <h3>Work Together</h3>
                <p>Collaborate and track progress until completion</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonials">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="section-header"
          >
            <h2>What Our Users Say</h2>
            <p>Join thousands of satisfied clients and freelancers</p>
          </motion.div>

          <div className="testimonials-grid">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                viewport={{ once: true }}
                whileHover={{ y: -5 }}
                className="testimonial-card"
              >
                <div className="testimonial-rating">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} size={16} className="star-filled" />
                  ))}
                </div>
                <p>"{testimonial.text}"</p>
                <div className="testimonial-author">
                  <img src={testimonial.avatar} alt={testimonial.name} />
                  <div>
                    <h4>{testimonial.name}</h4>
                    <span>{testimonial.role}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="cta-content"
          >
            <h2>Ready to Get Started?</h2>
            <p>Join our community and start your freelancing journey today</p>
            
            <div className="cta-actions">
              <Link to="/register" className="btn-primary">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-content"
                >
                  <Zap size={20} />
                  Start Now
                </motion.div>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;