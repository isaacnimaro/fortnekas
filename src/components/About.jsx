import React from 'react';
import { motion } from 'framer-motion';
import './About.css';

const About = () => {
  return (
    <section id="about" className="about-section">
      <div className="animated-bg-graph"></div>
      <div className="container about-container">
        <motion.div 
          className="about-left"
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="about-statement">
            <span className="text-primary">FORT NEKAS</span> IS NOT JUST A COMPANY.<br/>
            IT IS INFRASTRUCTURE FOR FUTURE WEALTH.
          </h2>
        </motion.div>
        
        <motion.div 
          className="about-right"
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <div className="about-content glass-card">
            <p>
              We are architects of long-term investment structures designed for sustainable growth and disciplined execution. By bridging high-yield institutional finance, luxury real estate development, and modern agricultural innovation, we construct diversified portfolios that endure.
            </p>
            <p>
              Our multi-sector expansion is rooted in deep market intelligence, robust risk management, and an unwavering commitment to generating consistent returns across generations.
            </p>
            <div className="about-stats">
              <div className="stat-item">
                <span className="stat-value text-primary">3</span>
                <span className="stat-label">Core Sectors</span>
              </div>
              <div className="stat-item">
                <span className="stat-value text-primary">100%</span>
                <span className="stat-label">Disciplined Execution</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default About;
