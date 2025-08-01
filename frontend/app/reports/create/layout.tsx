'use client';

import { AddReportProvider, useAddReport } from '@/contexts/AddReportContext';

export default function AddReportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AddReportProvider>
      <WizardShell>{children}</WizardShell>
    </AddReportProvider>
  );
}

/* ---- top navigation bar ------------------------------------------- */
function WizardShell({ children }: { children: React.ReactNode }) {
  const { activeStep, goInfo, goParams } = useAddReport();

  const btn = (
    idx: number,
    step: 'info' | 'params',
    label: string,
    onClick: () => void,
  ) => (
    <div
      onClick={onClick}
      className={`flex items-center transition-all duration-200 col-span-3 justify-center
      ${activeStep === step
          ? 'border-b font-semibold'
          : 'text-gray-700 '
        }`}
    >
      {/* <div className="rounded-full w-6 h-6 text-center m-1 bg-gray-800 text-white font-semibold">
        {idx}
      </div> */}
      <span className="m-1 cursor-pointer">{label}</span>
    </div>
  );

  return (
    <>
        <div className="grid grid-cols-6 text-lg">
          {btn(1, 'info', 'Report Information', goInfo)}
          {btn(2, 'params', 'Report Query Parameter', goParams)}
        </div>

        {children}
    </>
  );
}
