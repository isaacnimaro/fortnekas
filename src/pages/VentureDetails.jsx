import React, { useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { ArrowLeft, Activity, PieChart, ShieldCheck, TrendingUp, Loader2 } from 'lucide-react';
import { useVentureData } from '../hooks/useVentureData';
import './VentureDetails.css';

// Import image assets
import financeImg from '../assets/finance_card_1779209185183.png';
import realEstateImg from '../assets/real_estate_card_1779209322192.png';
import agricultureImg from '../assets/agriculture_card_1779209439882.png';

// Maps to translate backend strings to dynamic React components/assets
const imageMap = {
  fnhf: financeImg,
  divan: realEstateImg,
  flora: agricultureImg
};

const iconMap = {
  ShieldCheck: <ShieldCheck size={24} />,
  Activity: <Activity size={24} />,
  PieChart: <PieChart size={24} />,
  TrendingUp: <TrendingUp size={24} />
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip" style={{ backgroundColor: 'rgba(5, 11, 20, 0.9)', padding: '1rem', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '4px' }}>
        <p className="label" style={{ color: '#fff', marginBottom: '0.5rem' }}>{`Year: ${label}`}</p>
        <p className="intro" style={{ color: payload[0].color, fontWeight: 'bold' }}>{`Growth Index: ${payload[0].value}`}</p>
      </div>
    );
  }
  return null;
};

const VentureDetails = () => {
  const { id } = useParams();
  const { ventures, loading, error, pulsingKeys } = useVentureData();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  // Construct active venture with local asset pointers merged
  const venture = useMemo(() => {
    if (!ventures || !ventures[id]) return null;
    
    return {
      ...ventures[id],
      image: imageMap[id] || financeImg
    };
  }, [ventures, id]);

  if (loading) {
    return (
      <div className="venture-details-not-found">
        <Loader2 size={48} className="animate-spin text-primary" style={{ color: 'var(--color-primary)' }} />
        <p style={{ color: 'var(--color-text)' }}>Establishing secure link to Fort Nekas Core...</p>
      </div>
    );
  }

  if (error || !venture) {
    return (
      <div className="venture-details-not-found">
        <h2 style={{ color: '#ef4444' }}>Venture Details Offline</h2>
        <p style={{ color: 'var(--color-text)' }}>{error || 'The requested venture could not be loaded.'}</p>
        <Link to="/" className="btn-primary">Return Home</Link>
      </div>
    );
  }

  return (
    <div className="venture-details-page">
      <div className="venture-hero" style={{ backgroundImage: `url(${venture.image})` }}>
        <div className="venture-hero-overlay"></div>
        <div className="container venture-hero-content">
          <Link to="/" className="back-link">
            <ArrowLeft size={20} /> Back to Home
          </Link>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="venture-hero-title"
          >
            {venture.title}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="venture-hero-subtitle text-gradient"
          >
            {venture.subtitle}
          </motion.p>
        </div>
      </div>

      <div className="container venture-content-wrapper">
        <div className="venture-main-content">
          <motion.div 
            className={`venture-overview glass-card ${pulsingKeys[`${id}-overview`] ? 'pulse-glow' : ''}`}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            style={{ '--accent-pulse': venture.accentColor }}
          >
            <h2>Strategic Overview</h2>
            <p>{venture.overview}</p>
          </motion.div>

          <motion.div 
            className="venture-features"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {venture.features && venture.features.map((feat, idx) => (
              <div key={idx} className="feature-card">
                <div className="feature-icon" style={{ color: venture.accentColor }}>
                  {iconMap[feat.iconName] || <Activity size={24} />}
                </div>
                <h3>{feat.title}</h3>
                <p>{feat.text}</p>
              </div>
            ))}
          </motion.div>
        </div>

        <div className="venture-sidebar">
          <motion.div 
            className="venture-stats glass-card"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h3>Key Metrics</h3>
            <div className="stats-list">
              {venture.stats && venture.stats.map((stat, idx) => {
                const statKey = `stat-${stat.label.toLowerCase().replace(/\s+/g, '')}`;
                const isPulsing = pulsingKeys[`${id}-${statKey}`];
                return (
                  <div key={idx} className="stat-row">
                    <span className="stat-label">{stat.label}</span>
                    <span 
                      className={`stat-value ${isPulsing ? 'pulse-glow' : ''}`} 
                      style={{ 
                        color: venture.accentColor,
                        '--accent-pulse': venture.accentColor
                      }}
                    >
                      {stat.value}
                    </span>
                  </div>
                );
              })}
            </div>
          </motion.div>

          <motion.div 
            className={`venture-chart-container glass-card ${pulsingKeys[`${id}-chart`] ? 'pulse-glow' : ''}`}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            style={{ '--accent-pulse': venture.accentColor }}
          >
            <h3>Historical Growth</h3>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={venture.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id={`colorValue-${id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={venture.accentColor} stopOpacity={0.4}/>
                      <stop offset="95%" stopColor={venture.accentColor} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} />
                  <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area 
                    type="monotone" 
                    dataKey="value" 
                    stroke={venture.accentColor} 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill={`url(#colorValue-${id})`} 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>
      </div>
      
      <div className="venture-cta">
        <div className="container">
          <h2>Ready to dive deeper?</h2>
          <Link to="/book-call" className="btn-primary">Book a Strategy Session</Link>
        </div>
      </div>
    </div>
  );
};

export default VentureDetails;
