import alfaLogoSrc from '../assets/alfa-logo.png';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'full' | 'icon' | 'sidebar';
}

const iconSizes = { sm: 32, md: 48, lg: 72, xl: 100 };
const fullSizes = { sm: 80, md: 120, lg: 160, xl: 210 };

export default function Logo({ size = 'md', variant = 'full' }: LogoProps) {
  if (variant === 'icon') {
    const s = iconSizes[size];
    return (
      <img
        src={alfaLogoSrc}
        alt="ALFA Schools"
        width={s}
        height={s}
        style={{ objectFit: 'contain', display: 'block', flexShrink: 0 }}
      />
    );
  }

  if (variant === 'sidebar') {
    const s = iconSizes[size];
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '2px 0' }}>
        {/* White pill so the colourful logo reads on the dark sidebar */}
        <div style={{ background: 'white', borderRadius: 8, padding: 3, flexShrink: 0, lineHeight: 0 }}>
          <img
            src={alfaLogoSrc}
            alt="ALFA Schools"
            width={s - 6}
            height={s - 6}
            style={{ objectFit: 'contain', display: 'block' }}
          />
        </div>
        <div style={{ lineHeight: 1.25 }}>
          <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: 13, color: 'white', letterSpacing: 0.5 }}>ALFA Schools</div>
          <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 9, color: 'rgba(255,255,255,0.5)', letterSpacing: 0.4 }}>Management System</div>
        </div>
      </div>
    );
  }

  // full variant
  const s = fullSizes[size];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <img
        src={alfaLogoSrc}
        alt="ALFA Schools — Door to the future"
        width={s}
        height={s}
        style={{ objectFit: 'contain', display: 'block' }}
      />
    </div>
  );
}
