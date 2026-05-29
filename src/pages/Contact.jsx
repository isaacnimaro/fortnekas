import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, UserCircle } from 'lucide-react';
import './Contact.css';

const agentsData = [
  {
    id: 'finance',
    name: 'Alexander Pierce',
    role: 'Managing Director, Hedge Fund',
    email: 'a.pierce@fortnekas.com',
    phone: '+1 (555) 019-8234',
    accent: 'var(--color-primary)'
  },
  {
    id: 'realestate',
    name: 'Sarah Chen',
    role: 'Head of Global Acquisitions, Divan',
    email: 's.chen@fortnekas.com',
    phone: '+1 (555) 019-8235',
    accent: '#F5B041'
  },
  {
    id: 'agriculture',
    name: 'Dr. Marcus Thorne',
    role: 'Chief Agronomist, Flora & Fauns',
    email: 'm.thorne@fortnekas.com',
    phone: '+1 (555) 019-8236',
    accent: 'var(--color-accent-green)'
  }
];

const Contact = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="contact-page">
      <div className="contact-hero">
        <div className="container contact-hero-content">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            Our Directory
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-gradient"
          >
            Direct access to the minds building our ventures.
          </motion.p>
        </div>
      </div>

      <div className="container">
        <div className="agents-grid">
          {agentsData.map((agent, idx) => (
            <motion.div 
              key={agent.id}
              className="agent-card glass-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: idx * 0.2 }}
              style={{ '--agent-accent': agent.accent }}
            >
              <div className="agent-avatar" style={{ color: agent.accent }}>
                <UserCircle size={64} strokeWidth={1} />
              </div>
              <div className="agent-info">
                <h3>{agent.name}</h3>
                <p className="agent-role" style={{ color: agent.accent }}>{agent.role}</p>
                
                <div className="agent-contact-list">
                  <a href={`mailto:${agent.email}`} className="agent-contact-item">
                    <Mail size={18} />
                    <span>{agent.email}</span>
                  </a>
                  <a href={`tel:${agent.phone}`} className="agent-contact-item">
                    <Phone size={18} />
                    <span>{agent.phone}</span>
                  </a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div 
          className="headquarters-section glass-card"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <div className="hq-content">
            <h2>Global Headquarters</h2>
            <p>For general inquiries, corporate partnerships, or press relations.</p>
            
            <div className="hq-details">
              <div className="hq-detail-item">
                <MapPin size={24} className="hq-icon" />
                <div>
                  <strong>New York Office</strong>
                  <p>1 World Trade Center, Suite 4500<br/>New York, NY 10007</p>
                </div>
              </div>
              <div className="hq-detail-item">
                <Mail size={24} className="hq-icon" />
                <div>
                  <strong>Corporate Email</strong>
                  <p>contact@fortnekas.com</p>
                </div>
              </div>
              <div className="hq-detail-item">
                <Phone size={24} className="hq-icon" />
                <div>
                  <strong>Main Desk</strong>
                  <p>+1 (800) 555-0199</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Contact;
