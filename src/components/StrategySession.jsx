import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import './StrategySession.css';

const StrategySession = () => {
  return (
    <section id="strategy" className="strategy-section">
      <div className="strategy-bg-grid"></div>
      <div className="container">
        <motion.div 
          className="strategy-card glass-card"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <div className="strategy-content">
            <h2 className="strategy-title">
              Whatever the venture,<br/>
              your investment is safe with us.
            </h2>
            <p className="strategy-text">
              Book a session with our experts and begin your journey toward a secure future.
            </p>
            <div className="strategy-actions">
              <Link to="/book-call" className="btn-primary" style={{ textDecoration: 'none' }}>Schedule Consultation</Link>
              <Link to="/book-call" className="btn-secondary" style={{ textDecoration: 'none' }}>Contact Team</Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default StrategySession;
