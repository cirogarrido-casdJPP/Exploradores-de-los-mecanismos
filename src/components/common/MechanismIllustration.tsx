import { MechanismId } from '../../types/app';

interface MechanismIllustrationProps {
  mechanism: MechanismId;
  className?: string;
}

export function MechanismIllustration({ mechanism, className = 'w-full h-44' }: MechanismIllustrationProps) {
  switch (mechanism) {
    case 'introduccion':
      return (
        <svg viewBox="0 0 320 180" className={className} aria-label="Diagrama de máquinas y mecanismos">
          <rect width="320" height="180" rx="14" fill="#F8FAFC" />
          <g stroke="#CBD5E1" strokeWidth="1" opacity="0.5">
            <line x1="0" y1="45" x2="320" y2="45" />
            <line x1="0" y1="90" x2="320" y2="90" />
            <line x1="0" y1="135" x2="320" y2="135" />
            <line x1="80" y1="0" x2="80" y2="180" />
            <line x1="160" y1="0" x2="160" y2="180" />
            <line x1="240" y1="0" x2="240" y2="180" />
          </g>
          {/* Left gear */}
          <g transform="translate(88, 92)">
            <circle r="34" fill="#1D4ED8" opacity="0.14" stroke="#1D4ED8" strokeWidth="3" />
            <circle r="14" fill="#FFFFFF" stroke="#0F3D82" strokeWidth="3" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <rect
                key={deg}
                x="-5"
                y="-42"
                width="10"
                height="12"
                rx="2"
                fill="#1D4ED8"
                transform={`rotate(${deg})`}
              />
            ))}
          </g>
          {/* Right gear */}
          <g transform="translate(152, 92)">
            <circle r="24" fill="#DC2626" opacity="0.14" stroke="#DC2626" strokeWidth="3" />
            <circle r="9" fill="#FFFFFF" stroke="#DC2626" strokeWidth="3" />
            {[22.5, 82.5, 142.5, 202.5, 262.5, 322.5].map((deg) => (
              <rect
                key={deg}
                x="-4"
                y="-31"
                width="8"
                height="10"
                rx="2"
                fill="#DC2626"
                transform={`rotate(${deg})`}
              />
            ))}
          </g>
          {/* Lever mini diagram */}
          <line x1="196" y1="125" x2="294" y2="95" stroke="#0F3D82" strokeWidth="6" strokeLinecap="round" />
          <polygon points="245,112 232,140 258,140" fill="#D97706" />
          <rect x="200" y="96" width="22" height="22" rx="3" fill="#DC2626" />
          <path d="M 284 70 L 284 90" stroke="#059669" strokeWidth="3" markerEnd="url(#arrow)" />
        </svg>
      );

    case 'palancas':
      return (
        <svg viewBox="0 0 320 180" className={className} aria-label="Diagrama de palanca">
          <rect width="320" height="180" rx="14" fill="#F8FAFC" />
          <line x1="32" y1="145" x2="288" y2="145" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          {/* Fulcro */}
          <polygon points="140,104 120,145 160,145" fill="#D97706" stroke="#92400E" strokeWidth="2" />
          {/* Barra */}
          <g transform="rotate(-7 140 104)">
            <rect x="44" y="96" width="224" height="12" rx="6" fill="#0F3D82" />
            {/* Carga */}
            <rect x="56" y="58" width="38" height="38" rx="5" fill="#DC2626" />
            <text x="75" y="81" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">R</text>
            {/* Potencia flecha */}
            <line x1="250" y1="54" x2="250" y2="88" stroke="#059669" strokeWidth="4" strokeLinecap="round" />
            <polygon points="250,94 242,82 258,82" fill="#059669" />
            <text x="250" y="46" textAnchor="middle" fill="#059669" fontSize="13" fontWeight="700">P</text>
          </g>
          <text x="140" y="164" textAnchor="middle" fill="#92400E" fontSize="12" fontWeight="700">Fulcro (F)</text>
        </svg>
      );

    case 'poleas':
      return (
        <svg viewBox="0 0 320 180" className={className} aria-label="Diagrama de poleas y polipasto">
          <rect width="320" height="180" rx="14" fill="#F8FAFC" />
          <rect x="70" y="18" width="180" height="10" rx="4" fill="#334155" />
          {/* Rope */}
          <path d="M 135 55 L 135 120 L 185 120 L 185 55" fill="none" stroke="#D97706" strokeWidth="4" />
          <line x1="185" y1="55" x2="228" y2="145" stroke="#D97706" strokeWidth="4" strokeLinecap="round" />
          {/* Top Fixed Pulley */}
          <line x1="160" y1="28" x2="160" y2="55" stroke="#475569" strokeWidth="4" />
          <circle cx="160" cy="55" r="24" fill="#1D4ED8" opacity="0.2" stroke="#0F3D82" strokeWidth="4" />
          <circle cx="160" cy="55" r="6" fill="#0F3D82" />
          {/* Moving Pulley */}
          <circle cx="160" cy="116" r="20" fill="#DC2626" opacity="0.2" stroke="#DC2626" strokeWidth="4" />
          <circle cx="160" cy="116" r="5" fill="#DC2626" />
          {/* Load */}
          <line x1="160" y1="136" x2="160" y2="146" stroke="#475569" strokeWidth="3" />
          <rect x="136" y="144" width="48" height="24" rx="4" fill="#0F3D82" />
          <text x="160" y="160" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">CARGA</text>
          {/* Pull arrow */}
          <polygon points="233,154 221,146 232,138" fill="#059669" />
        </svg>
      );

    case 'plano-inclinado':
      return (
        <svg viewBox="0 0 320 180" className={className} aria-label="Diagrama de plano inclinado">
          <rect width="320" height="180" rx="14" fill="#F8FAFC" />
          <polygon points="48,146 272,146 272,56" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="3" strokeLinejoin="round" />
          <g transform="translate(148, 92) rotate(-22)">
            <rect x="-20" y="-28" width="40" height="28" rx="4" fill="#DC2626" />
            <line x1="28" y1="-14" x2="66" y2="-14" stroke="#059669" strokeWidth="4" strokeLinecap="round" />
            <polygon points="74,-14 62,-21 62,-7" fill="#059669" />
          </g>
          <text x="160" y="164" textAnchor="middle" fill="#1E3A8A" fontSize="12" fontWeight="700">Longitud de rampa</text>
          <text x="286" y="106" textAnchor="middle" fill="#1E3A8A" fontSize="12" fontWeight="700">h</text>
        </svg>
      );

    case 'cuna':
      return (
        <svg viewBox="0 0 320 180" className={className} aria-label="Diagrama de cuña">
          <rect width="320" height="180" rx="14" fill="#F8FAFC" />
          {/* Split blocks */}
          <rect x="66" y="96" width="76" height="58" rx="6" fill="#FDE68A" stroke="#B45309" strokeWidth="2.5" />
          <rect x="178" y="96" width="76" height="58" rx="6" fill="#FDE68A" stroke="#B45309" strokeWidth="2.5" />
          {/* Wedge */}
          <polygon points="128,44 192,44 160,136" fill="#1D4ED8" stroke="#0F3D82" strokeWidth="3" strokeLinejoin="round" />
          {/* Input downward arrow */}
          <line x1="160" y1="14" x2="160" y2="38" stroke="#059669" strokeWidth="4" strokeLinecap="round" />
          <polygon points="160,43 153,33 167,33" fill="#059669" />
          {/* Outward arrows */}
          <line x1="132" y1="118" x2="96" y2="118" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
          <polygon points="90,118 100,112 100,124" fill="#DC2626" />
          <line x1="188" y1="118" x2="224" y2="118" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
          <polygon points="230,118 220,112 220,124" fill="#DC2626" />
        </svg>
      );

    case 'tornillo':
      return (
        <svg viewBox="0 0 320 180" className={className} aria-label="Diagrama de tornillo">
          <rect width="320" height="180" rx="14" fill="#F8FAFC" />
          {/* Head */}
          <rect x="115" y="28" width="90" height="22" rx="5" fill="#0F3D82" />
          {/* Shaft */}
          <rect x="142" y="50" width="36" height="98" rx="4" fill="#94A3B8" stroke="#475569" strokeWidth="2" />
          {/* Threads */}
          {[62, 78, 94, 110, 126].map((y) => (
            <path
              key={y}
              d={`M 136 ${y} L 184 ${y + 8}`}
              stroke="#1D4ED8"
              strokeWidth="6"
              strokeLinecap="round"
            />
          ))}
          {/* Rotation arc */}
          <path d="M 102 22 C 135 8, 185 8, 218 22" fill="none" stroke="#059669" strokeWidth="3.5" strokeLinecap="round" />
          <polygon points="224,25 212,25 217,15" fill="#059669" />
          {/* Linear advance arrow */}
          <line x1="160" y1="150" x2="160" y2="170" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
          <polygon points="160,175 153,165 167,165" fill="#DC2626" />
        </svg>
      );

    case 'ruedas-ejes':
      return (
        <svg viewBox="0 0 320 180" className={className} aria-label="Diagrama de rueda y eje">
          <rect width="320" height="180" rx="14" fill="#F8FAFC" />
          {/* Outer wheel */}
          <circle cx="136" cy="90" r="56" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="5" />
          <line x1="136" y1="34" x2="136" y2="146" stroke="#1D4ED8" strokeWidth="3" />
          <line x1="80" y1="90" x2="192" y2="90" stroke="#1D4ED8" strokeWidth="3" />
          {/* Axle cylinder */}
          <rect x="136" y="76" width="118" height="28" rx="6" fill="#64748B" stroke="#334155" strokeWidth="2.5" />
          <circle cx="136" cy="90" r="14" fill="#DC2626" stroke="#FFFFFF" strokeWidth="3" />
          {/* Rope & Bucket */}
          <line x1="224" y1="104" x2="224" y2="136" stroke="#D97706" strokeWidth="4" />
          <rect x="208" y="136" width="32" height="26" rx="4" fill="#D97706" />
        </svg>
      );

    case 'engranajes':
      return (
        <svg viewBox="0 0 320 180" className={className} aria-label="Diagrama de engranajes">
          <rect width="320" height="180" rx="14" fill="#F8FAFC" />
          {/* Big gear */}
          <g transform="translate(115, 92)">
            <circle r="44" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="4" />
            <circle r="14" fill="#FFFFFF" stroke="#0F3D82" strokeWidth="3" />
            {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
              <rect
                key={deg}
                x="-6"
                y="-54"
                width="12"
                height="13"
                rx="2"
                fill="#1D4ED8"
                transform={`rotate(${deg})`}
              />
            ))}
          </g>
          {/* Small gear */}
          <g transform="translate(198, 92)">
            <circle r="29" fill="#FEE2E2" stroke="#DC2626" strokeWidth="4" />
            <circle r="10" fill="#FFFFFF" stroke="#991B1B" strokeWidth="3" />
            {[24, 75.4, 126.8, 178.2, 229.7, 281.1, 332.5].map((deg) => (
              <rect
                key={deg}
                x="-5"
                y="-38"
                width="10"
                height="11"
                rx="2"
                fill="#DC2626"
                transform={`rotate(${deg})`}
              />
            ))}
          </g>
        </svg>
      );
  }
}
