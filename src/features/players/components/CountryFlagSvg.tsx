interface CountryFlagSvgProps {
  nationality?: string | null;
  x: number;
  y: number;
  width?: number;
  height?: number;
}

/**
 * Crisp geometric SVG flags for inside SVG cards (avoids OS flag-emoji rendering issues).
 */
export function CountryFlagSvg({
  nationality,
  x,
  y,
  width = 20,
  height = 13,
}: CountryFlagSvgProps) {
  const country = (nationality || '').trim().toLowerCase();
  const thirdW = width / 3;
  const thirdH = height / 3;

  const renderInner = () => {
    switch (country) {
      case 'france':
        return (
          <>
            <rect x={0} y={0} width={thirdW} height={height} fill="#002395" />
            <rect x={thirdW} y={0} width={thirdW} height={height} fill="#ffffff" />
            <rect x={thirdW * 2} y={0} width={thirdW} height={height} fill="#ed2939" />
          </>
        );
      case 'italy':
        return (
          <>
            <rect x={0} y={0} width={thirdW} height={height} fill="#009246" />
            <rect x={thirdW} y={0} width={thirdW} height={height} fill="#ffffff" />
            <rect x={thirdW * 2} y={0} width={thirdW} height={height} fill="#ce2b37" />
          </>
        );
      case 'belgium':
        return (
          <>
            <rect x={0} y={0} width={thirdW} height={height} fill="#111827" />
            <rect x={thirdW} y={0} width={thirdW} height={height} fill="#facc15" />
            <rect x={thirdW * 2} y={0} width={thirdW} height={height} fill="#ef4444" />
          </>
        );
      case 'spain':
        return (
          <>
            <rect x={0} y={0} width={width} height={height} fill="#aa151b" />
            <rect x={0} y={height * 0.25} width={width} height={height * 0.5} fill="#f1bf00" />
          </>
        );
      case 'germany':
        return (
          <>
            <rect x={0} y={0} width={width} height={thirdH} fill="#111827" />
            <rect x={0} y={thirdH} width={width} height={thirdH} fill="#dd0000" />
            <rect x={0} y={thirdH * 2} width={width} height={thirdH} fill="#ffce00" />
          </>
        );
      case 'netherlands':
        return (
          <>
            <rect x={0} y={0} width={width} height={thirdH} fill="#ae1c28" />
            <rect x={0} y={thirdH} width={width} height={thirdH} fill="#ffffff" />
            <rect x={0} y={thirdH * 2} width={width} height={thirdH} fill="#21468b" />
          </>
        );
      case 'portugal':
        return (
          <>
            <rect x={0} y={0} width={width * 0.4} height={height} fill="#006600" />
            <rect x={width * 0.4} y={0} width={width * 0.6} height={height} fill="#ff0000" />
            <circle cx={width * 0.4} cy={height * 0.5} r={2.3} fill="#ffcc00" />
          </>
        );
      case 'england':
        return (
          <>
            <rect x={0} y={0} width={width} height={height} fill="#ffffff" />
            <rect x={width * 0.42} y={0} width={width * 0.16} height={height} fill="#ce1124" />
            <rect x={0} y={height * 0.38} width={width} height={height * 0.24} fill="#ce1124" />
          </>
        );
      case 'brazil':
        return (
          <>
            <rect x={0} y={0} width={width} height={height} fill="#009b3a" />
            <polygon
              points={`${width / 2},1.6 ${width - 2},${height / 2} ${width / 2},${height - 1.6} 2,${height / 2}`}
              fill="#fedf00"
            />
            <circle cx={width / 2} cy={height / 2} r={2.4} fill="#002776" />
          </>
        );
      case 'argentina':
        return (
          <>
            <rect x={0} y={0} width={width} height={thirdH} fill="#74acdf" />
            <rect x={0} y={thirdH} width={width} height={thirdH} fill="#ffffff" />
            <rect x={0} y={thirdH * 2} width={width} height={thirdH} fill="#74acdf" />
            <circle cx={width / 2} cy={height / 2} r={1.6} fill="#f6b40e" />
          </>
        );
      case 'norway':
        return (
          <>
            <rect x={0} y={0} width={width} height={height} fill="#ba0c2f" />
            <rect x={width * 0.28} y={0} width={width * 0.2} height={height} fill="#ffffff" />
            <rect x={0} y={height * 0.34} width={width} height={height * 0.32} fill="#ffffff" />
            <rect x={width * 0.33} y={0} width={width * 0.1} height={height} fill="#00205b" />
            <rect x={0} y={height * 0.42} width={width} height={height * 0.16} fill="#00205b" />
          </>
        );
      case 'japan':
        return (
          <>
            <rect x={0} y={0} width={width} height={height} fill="#ffffff" />
            <circle cx={width / 2} cy={height / 2} r={height * 0.28} fill="#bc002d" />
          </>
        );
      default:
        return (
          <>
            <rect x={0} y={0} width={width} height={height} fill="#1e3a8a" />
            <circle cx={width / 2} cy={height / 2} r={3.2} fill="none" stroke="#facc15" strokeWidth="1" />
          </>
        );
    }
  };

  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={-0.5}
        y={-0.5}
        width={width + 1}
        height={height + 1}
        rx={1.5}
        fill="none"
        stroke="rgba(35, 28, 17, 0.28)"
        strokeWidth={0.8}
      />
      <svg x={0} y={0} width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {renderInner()}
      </svg>
    </g>
  );
}
