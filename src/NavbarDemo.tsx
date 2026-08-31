import React, { useState } from 'react';
import { LandingNavbar } from './components/LandingNavbar';
import { motion } from 'motion/react';

/**
 * Navbar Preview & Demo Component
 * 
 * This component helps you test and preview the LandingNavbar in different states:
 * - Desktop view
 * - Mobile view
 * - Scroll behavior
 * 
 * Usage: Import and render this component to see the navbar in action
 */

export const NavbarDemo: React.FC = () => {
  const [scrollPosition, setScrollPosition] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(window.innerWidth);

  React.useEffect(() => {
    const handleScroll = () => {
      setScrollPosition(window.scrollY);
    };

    const handleResize = () => {
      setViewportWidth(window.innerWidth);
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const isMobile = viewportWidth < 768;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <LandingNavbar />

      {/* Debug Info (top left, sticky) */}
      <motion.div
        className="fixed bottom-6 left-6 bg-slate-800/90 backdrop-blur-sm border border-slate-700 rounded-lg p-4 text-white text-sm z-40 max-w-xs"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="space-y-2 font-mono text-xs">
          <div>
            <span className="text-blue-400">Scroll:</span> {Math.round(scrollPosition)}px
          </div>
          <div>
            <span className="text-emerald-400">Navbar:</span>{' '}
            {scrollPosition > 10 ? '✓ Frosted' : '✗ Transparent'}
          </div>
          <div>
            <span className="text-yellow-400">View:</span>{' '}
            {isMobile ? '📱 Mobile' : '🖥️ Desktop'} ({viewportWidth}px)
          </div>
          <div className="text-slate-400 text-[11px] mt-2">
            Scroll down to see navbar transform
          </div>
        </div>
      </motion.div>

      {/* Hero Section */}
      <motion.section className="h-screen flex items-center justify-center px-4 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl" />
        </div>

        <motion.div
          className="relative z-10 text-center max-w-3xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-6 tracking-tight">
            Premium Navigation
          </h1>
          <p className="text-xl md:text-2xl text-slate-300 mb-8 leading-relaxed">
            Scroll down to see the navbar transform from transparent to frosted glass. Test mobile view by resizing
            your browser.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.button
              className="px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-lg shadow-blue-600/30 hover:shadow-xl hover:shadow-blue-600/50 transition-all"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Start for Free
            </motion.button>
            <motion.button
              className="px-8 py-4 text-lg font-semibold text-white border-2 border-white/30 rounded-lg hover:bg-white/10 transition-all"
              whileHover={{ scale: 1.05, borderColor: 'rgba(255, 255, 255, 0.6)' }}
              whileTap={{ scale: 0.95 }}
            >
              Sign In
            </motion.button>
          </div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
          animate={{ y: [0, 12, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="flex flex-col items-center gap-2">
            <span className="text-sm text-slate-400">Scroll to see navbar change</span>
            <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </motion.div>
      </motion.section>

      {/* Feature Sections */}
      {[
        {
          title: 'Desktop Navigation',
          description: 'On desktop screens (md and above), the navbar displays:',
          features: [
            'Nurser logo with icon (left)',
            'Navigation links: Features, How It Works, Security, Pricing (center)',
            'Sign In button (outline style)',
            'Start for Free button (primary blue with gradient)',
          ],
        },
        {
          title: 'Mobile Navigation',
          description: 'On mobile screens (below md breakpoint), the navbar displays:',
          features: [
            'Nurser logo (left)',
            'Hamburger menu icon (right)',
            'Clicking hamburger opens smooth animated menu',
            'All nav links and buttons in mobile menu',
            'Menu closes on link click',
          ],
        },
        {
          title: 'Scroll Behavior',
          description: 'The navbar transforms based on scroll position:',
          features: [
            'At top (0-10px): Transparent background',
            'Below 10px: White/semi-transparent (bg-white/95)',
            'Frosted glass effect: backdrop-blur-xl',
            'Bottom border and shadow appear on scroll',
            'All transitions are smooth (300ms)',
          ],
        },
        {
          title: 'Interactive Features',
          description: 'The navbar includes smooth animations:',
          features: [
            'Button hover: Scale 1.05x with enhanced shadow',
            'Button press: Scale 0.95x feedback',
            'Logo: Subtle scale animation on hover',
            'Links: Color transition on hover',
            'Mobile menu: Staggered item animations',
          ],
        },
      ].map((section, idx) => (
        <motion.section
          key={idx}
          className="px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-700/50"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <div className="max-w-3xl mx-auto">
            <motion.h2
              className="text-3xl md:text-4xl font-bold text-white mb-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              {section.title}
            </motion.h2>
            <motion.p
              className="text-lg text-slate-300 mb-8"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              viewport={{ once: true }}
            >
              {section.description}
            </motion.p>
            <motion.ul className="space-y-4">
              {section.features.map((feature, fidx) => (
                <motion.li
                  key={fidx}
                  className="flex gap-4 items-start text-slate-300 group"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: fidx * 0.1 }}
                  viewport={{ once: true }}
                >
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-r from-blue-500 to-emerald-500 flex items-center justify-center mt-1 group-hover:scale-110 transition-transform">
                    <span className="text-white text-sm font-bold">✓</span>
                  </div>
                  <span className="text-base leading-relaxed">{feature}</span>
                </motion.li>
              ))}
            </motion.ul>
          </div>
        </motion.section>
      ))}

      {/* Testing Guide */}
      <motion.section
        className="px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-700/50"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
      >
        <div className="max-w-3xl mx-auto">
          <motion.h2
            className="text-3xl md:text-4xl font-bold text-white mb-8"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            Testing Guide
          </motion.h2>
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-8 space-y-6">
            {[
              {
                step: '1',
                title: 'Desktop Testing',
                desc: 'Open this page on a desktop browser. Resize to see the navbar adapt at the md breakpoint (768px).',
              },
              {
                step: '2',
                title: 'Scroll Testing',
                desc: 'Scroll down to see the navbar background transition from transparent to white/frosted. Watch the shadow and border appear.',
              },
              {
                step: '3',
                title: 'Mobile Testing',
                desc: 'Resize to mobile width (<768px) or test on a mobile device. Click the hamburger menu to see the mobile navigation.',
              },
              {
                step: '4',
                title: 'Interaction Testing',
                desc: 'Hover over buttons and links to see the scale animations. Click buttons and menu items to verify interactions.',
              },
              {
                step: '5',
                title: 'Responsive Testing',
                desc: 'Test at different breakpoints: xs, sm, md, lg, xl. The navbar should adapt smoothly at each breakpoint.',
              },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                className="flex gap-6 items-start"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                viewport={{ once: true }}
              >
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-r from-blue-600 to-blue-700 flex items-center justify-center text-white font-bold">
                  {item.step}
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">{item.title}</h3>
                  <p className="text-slate-300 leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Footer */}
      <footer className="border-t border-slate-700/50 px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-3xl mx-auto text-center text-slate-400">
          <p>Navbar Demo & Testing Component</p>
          <p className="text-sm mt-2">
            Check the{' '}
            <span className="text-blue-400 font-mono">NAVBAR_INTEGRATION_GUIDE.md</span> for complete
            documentation and integration instructions.
          </p>
        </div>
      </footer>
    </div>
  );
};
