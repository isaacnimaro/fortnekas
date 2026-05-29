import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import './Navbar.css';
import logoImg from '../assets/logo.png';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`}>
      <div className="container navbar-container">
        <a href="/#home" className="navbar-logo">
          <img src={logoImg} alt="FORT NEKAS CO. Logo" className="logo-img" />
        </a>

        <div className="desktop-menu">
          <a href="/#home" className="nav-link">Home</a>
          <a href="/#ventures" className="nav-link">Ventures</a>
          <a href="/#about" className="nav-link">About</a>
          <Link to="/book-call" className="nav-link">Strategy</Link>
          <Link to="/contact" className="btn-primary nav-btn" style={{ textDecoration: 'none' }}>Contact</Link>
        </div>

        <button 
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`}>
        <a href="/#home" onClick={() => setMobileMenuOpen(false)}>Home</a>
        <a href="/#ventures" onClick={() => setMobileMenuOpen(false)}>Ventures</a>
        <a href="/#about" onClick={() => setMobileMenuOpen(false)}>About</a>
        <Link to="/book-call" onClick={() => setMobileMenuOpen(false)}>Strategy</Link>
        <Link to="/contact" className="btn-primary" onClick={() => setMobileMenuOpen(false)} style={{ textDecoration: 'none' }}>Contact</Link>
      </div>
    </nav>
  );
};

export default Navbar;
