'use client';

import React, { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import CasesList from '@/components/CasesList';
import CaseDetailModal from '@/components/CaseDetailModal';

const CasesPage: React.FC = () => {
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleCaseSelect = (caseId: string) => {
    setSelectedCaseId(caseId);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedCaseId(null);
  };

  const handleCaseUpdated = (caseId: string) => {
    // Optionally refresh the cases list or show a success message
    console.log(`Case ${caseId} updated successfully`);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">Case Management</h1>
          <p className="text-gray-400">
            Manage law enforcement cases and investigations
          </p>
        </div>

        <CasesList 
          onCaseSelect={handleCaseSelect}
          className="w-full"
        />

        {selectedCaseId && (
          <CaseDetailModal
            caseId={selectedCaseId}
            isOpen={isModalOpen}
            onClose={handleCloseModal}
            onCaseUpdated={handleCaseUpdated}
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default CasesPage;