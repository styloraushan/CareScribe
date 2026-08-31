import React from 'react';
import { LandingPage } from './LandingPage';
import { App as CareScribeApp } from './App';

/**
 * Example Router configuration that includes:
 * - Landing page at root path "/"
 * - CareScribe app at "/app/*"
 * 
 * You can use this with:
 * - React Router v6 (recommended)
 * - Your custom routing solution
 * 
 * @example With React Router:
 * ```tsx
 * import { BrowserRouter, Routes, Route } from 'react-router-dom';
 * 
 * export default function RootRouter() {
 *   return (
 *     <BrowserRouter>
 *       <Routes>
 *         <Route path="/" element={<Router />} />
 *       </Routes>
 *     </BrowserRouter>
 *   );
 * }
 * ```
 */

export const Router: React.FC = () => {
  // Get the current path
  const pathname = window.location.pathname;

  // Route to landing page if at root
  if (pathname === '/' || pathname === '') {
    return <LandingPage />;
  }

  // Route to CareScribe app for all other paths
  return <CareScribeApp />;
};

/**
 * Alternative: React Router v6 Configuration
 * 
 * Uncomment and use if you prefer React Router:
 * 
 * ```tsx
 * import { BrowserRouter, Routes, Route } from 'react-router-dom';
 * 
 * export default function Router() {
 *   return (
 *     <BrowserRouter>
 *       <Routes>
 *         <Route path="/" element={<LandingPage />} />
 *         <Route path="/app/*" element={<CareScribeApp />} />
 *         <Route path="/signin" element={<SignInPage />} />
 *         <Route path="/signup" element={<SignUpPage />} />
 *       </Routes>
 *     </BrowserRouter>
 *   );
 * }
 * ```
 */
