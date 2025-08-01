'use client';

import ReportInformation from '@/components/reportInformation';
import ReportQueryParameters from '@/components/reportQueryParameters';
import { useAddReport } from '@/contexts/AddReportContext';

export default function AddReport() {
  const { activeStep, paramKeys, query } = useAddReport();

  return (
    <>
        {activeStep === 'info' && <ReportInformation isActive />}
        {activeStep === 'params' && (
          <ReportQueryParameters isActive />
        )}
    </>
  );
}
