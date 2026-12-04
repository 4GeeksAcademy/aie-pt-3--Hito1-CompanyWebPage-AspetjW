/**
 * Página principal del Talent Pipeline Tracker
 * Ruta: /
 */

import { Suspense } from 'react';
import { CandidatesList } from '@/components/candidates/CandidatesList';
import { LoadingSkeleton } from '@/components/common/UIElements';

export const metadata = {
  title: 'HealthCore - Candidates Tracker',
  description: 'Talent Pipeline Management System for Healthcare Recruitment',
};

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8 border-b border-blue-100 pb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold">
              HC
            </div>
            <h1 className="text-4xl font-bold text-gray-900">
              HealthCore Candidates
            </h1>
          </div>
          <p className="text-gray-600 text-lg">
            Healthcare Recruitment Pipeline Management System
          </p>
          <p className="text-gray-500 text-sm mt-2">
            Track and manage healthcare professional candidates across recruitment stages
          </p>
        </div>

        <Suspense fallback={<LoadingSkeleton />}>
          <CandidatesList />
        </Suspense>
      </div>
    </main>
  );
}
