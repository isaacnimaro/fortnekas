import React from 'react';
import Hero from '../components/Hero';
import Ventures from '../components/Ventures';
import About from '../components/About';
import WhyInvest from '../components/WhyInvest';
import StrategySession from '../components/StrategySession';

const Home = () => {
  return (
    <>
      <Hero />
      <Ventures />
      <About />
      <WhyInvest />
      <StrategySession />
    </>
  );
};

export default Home;
