import { ImageResponse } from 'next/og';

export const alt = 'Pawan Buildhome — Plots, Flats & Commercial Property in Noida, Greater Noida & Yamuna Expressway';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #191916 0%, #26231b 60%, #342c1a 100%)',
          color: '#f2eee3',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: '-0.03em', color: '#faf8f1' }}>
              Pawan Buildhome<span style={{ color: '#e4ba45' }}>.</span>
            </span>
            <span style={{ fontSize: 16, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#beb8a8', marginTop: 6 }}>
              Trusted Real Estate in NCR
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              padding: '10px 22px',
              borderRadius: 999,
              border: '1px solid rgba(228, 186, 69, 0.45)',
              color: '#e4ba45',
              fontSize: 18,
              fontWeight: 600,
            }}
          >
            +91-9811186086
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 960 }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.08, letterSpacing: '-0.04em', color: '#faf8f1' }}>
            Residential Plots, Flats &amp; Commercial Spaces in NCR
          </div>
          <div style={{ fontSize: 25, lineHeight: 1.45, color: '#d5cfc0' }}>
            Noida Sector 76 · Greater Noida · Gaur Yamuna City · Yamuna Expressway &amp; Jewar Airport Corridor
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(222, 215, 197, 0.22)',
            paddingTop: 24,
            fontSize: 18,
            color: '#beb8a8',
          }}
        >
          <span>Noida Office: Sector 76</span>
          <span>Greater Noida Office: Gaur Yamuna City Sec-19</span>
          <span style={{ color: '#e4ba45', fontWeight: 600 }}>Verified Local Guidance</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
