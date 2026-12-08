import { ImageResponse } from 'next/og';
import { SITE_NAME } from '@/lib/site';

export const alt = `${SITE_NAME} — daily keyword rank tracking for App Store & Google Play`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const rows = [
  ['habit tracker', '#4', '▲ 3'],
  ['daily routine', '#11', '▼ 2'],
  ['streak app', '#7', '▲ 5'],
];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: 'radial-gradient(circle at 50% -20%, #1d4ed8 0%, #0b1120 55%)',
          color: '#f1f5f9',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 34, fontWeight: 700 }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, display: 'flex', background: 'linear-gradient(135deg,#2563eb,#06b6d4)' }}>
            <svg width="52" height="52" viewBox="0 0 32 32">
              <path d="M7.5 22.5l6-6 4 3.5 7-9" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M19.5 10.5h5.5v5.5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <span style={{ fontWeight: 800 }}>{SITE_NAME}</span>
            <span style={{ color: '#94a3b8', fontWeight: 600 }}>Tracker</span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.05 }}>Know where your app ranks.</div>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.05, color: '#60a5fa' }}>Every keyword, every day.</div>
          <div style={{ fontSize: 28, color: '#94a3b8', marginTop: 8 }}>App Store & Google Play · 48 countries · free beta</div>
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          {rows.map(([k, r, d]) => (
            <div
              key={k}
              style={{
                display: 'flex',
                gap: 18,
                alignItems: 'center',
                padding: '14px 22px',
                borderRadius: 14,
                background: '#131c2e',
                border: '1px solid #2a3750',
                fontSize: 26,
              }}
            >
              <span style={{ color: '#94a3b8' }}>{k}</span>
              <span style={{ fontWeight: 700 }}>{r}</span>
              <span style={{ color: d!.startsWith('▲') ? '#22c55e' : '#f87171' }}>{d}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
