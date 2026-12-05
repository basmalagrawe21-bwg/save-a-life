import { ImageResponse } from 'next/og'

export const alt = 'إنقاذ حياة | Saving a Life'
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #071921 0%, #0b2936 55%, #071a24 100%)',
          padding: '70px 90px',
          fontFamily: 'sans-serif',
          color: '#ffffff',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 260,
            height: 260,
            position: 'relative',
          }}
        >
          <div
            style={{
              width: 210,
              height: 210,
              borderRadius: '50%',
              background: 'linear-gradient(180deg, #34d399 0%, #10b981 100%)',
              display: 'flex',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 72,
              top: 22,
              width: 185,
              height: 185,
              borderRadius: '50%',
              background: '#081d26',
              display: 'flex',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 145,
              top: 105,
              width: 16,
              height: 16,
              borderRadius: '50%',
              background: '#6ee7b7',
              display: 'flex',
            }}
          />
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            textAlign: 'right',
            maxWidth: 740,
          }}
        >
          <div
            style={{
              fontSize: 96,
              fontWeight: 800,
              color: '#ffffff',
              lineHeight: 1.15,
              marginBottom: 14,
              display: 'flex',
            }}
          >
            إنقاذ حياة
          </div>
          <div
            style={{
              fontSize: 40,
              fontWeight: 700,
              color: '#34d399',
              marginBottom: 28,
              display: 'flex',
            }}
          >
            Saving a Life
          </div>
          <div
            style={{
              fontSize: 32,
              color: '#cbd5e1',
              marginBottom: 34,
              display: 'flex',
            }}
          >
            مساحة أمان وهدوء لقلبك
          </div>
          <div
            style={{
              fontSize: 22,
              color: '#6ee7b7',
              display: 'flex',
            }}
          >
            saving-a-life.space
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  )
}
