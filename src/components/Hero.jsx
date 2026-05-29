import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import './Hero.css';
import heroBg from '../assets/hero_bg_1779209048613.png';
import logoImg from '../assets/logo.png';

const Hero = () => {
  return (
    <section id="home" className="hero-section">
      <div className="hero-background" style={{ backgroundImage: `url(${heroBg})` }}>
        <div className="hero-overlay"></div>
      </div>
      
      <div className="container hero-container">
        <motion.div 
          className="hero-content"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <motion.div 
            className="hero-logo-container"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <img src={logoImg} alt="FORT NEKAS CO. Logo" className="hero-logo" />
          </motion.div>
          

          
          <motion.p 
            className="hero-text"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.7 }}
          >
            Building systems for finance, real estate, agriculture, and future infrastructure.
          </motion.p>
          
          <motion.div 
            className="hero-buttons"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9 }}
          >
            <a href="/#ventures" className="btn-primary">Explore Ventures</a>
            <Link to="/book-call" className="btn-secondary">Book a Strategy Session</Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
