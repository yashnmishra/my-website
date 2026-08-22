import React from 'react';

interface CRTOverlayProps {
  crtEnabled: boolean;
}

export const CRTOverlay: React.FC<CRTOverlayProps> = ({ crtEnabled }) => {
  if (!crtEnabled) return null;

  return (
    <>
      <div className="crt-overlay" aria-hidden="true" />
      <div className="crt-vignette" aria-hidden="true" />
    </>
  );
};
