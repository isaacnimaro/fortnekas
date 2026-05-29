import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Target, Anchor } from 'lucide-react';
import './WhyInvest.css';

const reasons = [
  {
    icon: <Shield size={48} />,
    title: 'Insured Risk Capital',
    text: 'Protected by design.',
    delay: 0.2
  },
  {
    icon: <Target size={48} />,
    title: 'Consistent Returns',
    text: 'Disciplined. Reliable. Repeatable.',
    delay: 0.4
  },
  {
    icon: <Anchor size={48} />,
    title: 'Built For Longevity',
    text: 'Designed to endure across generations.',
    delay: 0.6
  }
];

const WhyInvest = () => {
  return (
    <section className="why-invest-section">
      <div className="container">
        <motion.div 
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="section-title">Why Invest With Us</h2>
          <div className="section-divider"></div>
        </motion.div>

        <div className="reasons-grid">
          {reasons.map((reason, index) => (
            <motion.div 
              key={index}
              className="reason-card"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: reason.delay }}
            >
              <div className="reason-icon-wrapper">
                {reason.icon}
              </div>
              <h3 className="reason-title">{reason.title}</h3>
              <p className="reason-text">{reason.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyInvest;
