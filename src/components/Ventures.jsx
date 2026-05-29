import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { TrendingUp, Home, Leaf } from 'lucide-react';
import { useVentureData } from '../hooks/useVentureData';
import './Ventures.css';

import financeImg from '../assets/finance_card_1779209185183.png';
import realEstateImg from '../assets/real_estate_card_1779209322192.png';
import agricultureImg from '../assets/agriculture_card_1779209439882.png';

const staticVentures = [
  {
    id: 'fnhf',
    title: 'FORT NEKAS HEDGE FUND',
    theme: 'finance',
    icon: <TrendingUp size={32} />,
    defaultText: ['Insured Risk Capital.', 'Consistent Returns.', 'Built for Longevity.'],
    image: financeImg,
    accentColor: 'var(--color-primary)'
  },
  {
    id: 'divan',
    title: 'FORT NEKAS DIVAN',
    theme: 'realestate',
    icon: <Home size={32} />,
    defaultText: ['Building Value.', 'Creating Legacy.'],
    image: realEstateImg,
    accentColor: '#F5B041'
  },
  {
    id: 'flora',
    title: 'FLORA & THE FAUNS',
    theme: 'agriculture',
    icon: <Leaf size={32} />,
    defaultText: ['Crop farming and livestock like never before.'],
    image: agricultureImg,
    accentColor: 'var(--color-accent-green)'
  }
];

const Ventures = () => {
  const { ventures } = useVentureData();

  return (
    <section id="ventures" className="ventures-section">
      <div className="container">
        <motion.div 
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="section-title">Our Ventures</h2>
          <div className="section-divider"></div>
        </motion.div>

        <div className="ventures-grid">
          {staticVentures.map((venture, index) => {
            // Merge in real-time title and stats from server
            const liveData = ventures[venture.id];
            const title = liveData ? liveData.title : venture.title;
            const stats = liveData ? liveData.stats : [];

            return (
              <motion.div 
                key={venture.id}
                className={`venture-card theme-${venture.theme}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                style={{ '--card-accent': venture.accentColor }}
              >
                <Link to={`/venture/${venture.id}`} style={{ display: 'block', height: '100%', width: '100%', textDecoration: 'none', color: 'inherit' }}>
                  <div className="venture-bg" style={{ backgroundImage: `url(${venture.image})` }}></div>
                  <div className="venture-content">
                    <div className="venture-icon">
                      {venture.icon}
                    </div>
                    <h3 className="venture-title">{title}</h3>
                    
                    <div className="venture-text">
                      {venture.defaultText.map((line, i) => (
                        <p key={i}>{line}</p>
                      ))}
                    </div>

                    {/* Dynamic Real-Time Stat Badges */}
                    {stats && stats.length > 0 && (
                      <div className="venture-card-stats">
                        {stats.slice(0, 2).map((stat, i) => (
                          <div key={i} className="venture-card-stat-badge">
                            <span className="stat-badge-label">{stat.label}:</span>
                            <span className="stat-badge-value" style={{ color: venture.accentColor }}>{stat.value}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="venture-btn">
                      <span>Learn More</span>
                      <div className="btn-line"></div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Ventures;
