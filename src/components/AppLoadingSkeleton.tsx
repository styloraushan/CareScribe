import React from 'react';
import { motion } from 'motion/react';

export function AppLoadingSkeleton() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex font-sans">
      {/* Sidebar Skeleton */}
      <div className="w-64 bg-white border-r border-slate-200 hidden lg:flex flex-col">
        <div className="p-6 space-y-6">
          {/* Logo Skeleton */}
          <div className="flex items-center gap-3">
            <motion.div
              className="h-10 w-10 bg-slate-200 rounded-lg"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <motion.div
              className="h-6 w-24 bg-slate-200 rounded"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </div>

          {/* Nav Items Skeleton */}
          <div className="space-y-3 pt-4">
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                className="h-10 bg-slate-100 rounded-lg"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity, delay: i * 0.1 }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Skeleton */}
      <div className="flex-1 flex flex-col">
        {/* Header Skeleton */}
        <div className="border-b border-slate-200 bg-white p-4 lg:p-6">
          <motion.div
            className="h-10 bg-slate-200 rounded w-48"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </div>

        {/* Stepper Skeleton */}
        <div className="bg-white border-b border-slate-200 p-6">
          <div className="flex items-center justify-center gap-4 overflow-x-auto">
            {[...Array(7)].map((_, i) => (
              <React.Fragment key={i}>
                <motion.div
                  className="h-12 w-24 bg-slate-200 rounded-lg flex-shrink-0"
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity, delay: i * 0.1 }}
                />
                {i < 6 && (
                  <motion.div
                    className="h-1 w-8 bg-slate-200 flex-shrink-0"
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity, delay: i * 0.1 }}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Main Content Skeleton */}
        <main className="flex-1 px-4 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          <div className="space-y-6">
            {/* Title Skeleton */}
            <motion.div
              className="h-8 bg-slate-200 rounded w-64"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            />

            {/* Content Cards Skeleton */}
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <motion.div
                  key={i}
                  className="bg-white rounded-xl p-6 border border-slate-200 space-y-4"
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity, delay: i * 0.15 }}
                >
                  <div className="h-4 bg-slate-200 rounded w-32" />
                  <div className="space-y-2">
                    <div className="h-3 bg-slate-100 rounded w-full" />
                    <div className="h-3 bg-slate-100 rounded w-5/6" />
                    <div className="h-3 bg-slate-100 rounded w-4/6" />
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Loading Text */}
            <div className="text-center pt-12">
              <motion.div
                className="inline-flex items-center gap-2"
                animate={{ opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <div className="flex gap-1">
                  <motion.div
                    className="h-2 w-2 bg-blue-600 rounded-full"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                  />
                  <motion.div
                    className="h-2 w-2 bg-blue-600 rounded-full"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: 0.2 }}
                  />
                  <motion.div
                    className="h-2 w-2 bg-blue-600 rounded-full"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: 0.4 }}
                  />
                </div>
                <span className="text-sm text-slate-600 ml-2">Loading your workspace…</span>
              </motion.div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
