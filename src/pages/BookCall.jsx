import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, CheckCircle, ShieldAlert } from 'lucide-react';
import './BookCall.css';

const BookCall = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    interest: 'General Inquiry',
    message: ''
  });
  
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');
    
    try {
      const API_BASE = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${API_BASE}/api/leads`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        setIsSubmitted(true);
      } else {
        setErrorMsg(data.error || 'Failed to submit consultation request. Please try again.');
      }
    } catch (err) {
      console.error('Lead submission error:', err);
      setErrorMsg('Connection error. Could not reach the Fort Nekas Core server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="book-call-page">
      <div className="book-call-bg"></div>
      
      <div className="container book-call-container">
        <motion.div 
          className="book-call-header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1>Book a Strategy Session</h1>
          <p>Partner with us. Let's discuss how Fort Nekas can help architect your financial future.</p>
        </motion.div>

        <motion.div 
          className="form-wrapper glass-card"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {isSubmitted ? (
            <div className="success-message">
              <CheckCircle size={64} className="success-icon" />
              <h2>Request Received</h2>
              <p>Thank you, {formData.name}. Our team has recorded your details and will reach out shortly to schedule your session.</p>
              <button className="btn-primary mt-4" onClick={() => {
                setIsSubmitted(false);
                setFormData({
                  name: '',
                  email: '',
                  phone: '',
                  interest: 'General Inquiry',
                  message: ''
                });
              }}>Submit Another Request</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="contact-form">
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input 
                  type="text" 
                  id="name" 
                  name="name" 
                  required 
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>

              <div className="form-row">
                <div className="form-group half">
                  <label htmlFor="email">Email Address</label>
                  <input 
                    type="email" 
                    id="email" 
                    name="email" 
                    required 
                    placeholder="john@example.com"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group half">
                  <label htmlFor="phone">Phone Number</label>
                  <input 
                    type="tel" 
                    id="phone" 
                    name="phone" 
                    placeholder="+1 (555) 000-0000"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="interest">Area of Interest</label>
                <div className="select-wrapper">
                  <select 
                    id="interest" 
                    name="interest"
                    value={formData.interest}
                    onChange={handleChange}
                  >
                    <option value="General Inquiry">General Inquiry</option>
                    <option value="Fort Nekas Hedge Fund">Fort Nekas Hedge Fund (Finance)</option>
                    <option value="Fort Nekas Divan">Fort Nekas Divan (Real Estate)</option>
                    <option value="Flora & The Fauns">Flora & The Fauns (Agriculture)</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="message">Specific Request or Details</label>
                <textarea 
                  id="message" 
                  name="message" 
                  rows="5" 
                  placeholder="Tell us what you'd like to discuss..."
                  value={formData.message}
                  onChange={handleChange}
                ></textarea>
              </div>

              {errorMsg && (
                <div className="form-error-msg" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#fca5a5', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '0.75rem 1rem', borderRadius: '4px', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                  <ShieldAlert size={18} />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button type="submit" className="btn-primary submit-btn" disabled={isSubmitting}>
                {isSubmitting ? 'Sending Request...' : 'Request Session'}
                {!isSubmitting && <Send size={18} className="btn-icon" />}
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default BookCall;
