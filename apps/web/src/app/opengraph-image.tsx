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
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 40 }}>
            <div style={{ width: 10, height: 18, background: '#338ced', opacity: 0.55, borderRadius: 3 }} />
            <div style={{ width: 10, height: 28, background: '#338ced', opacity: 0.8, borderRadius: 3 }} />
            <div style={{ width: 10, height: 40, background: '#338ced', borderRadius: 3 }} />
          </div>
          {SITE_NAME}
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
