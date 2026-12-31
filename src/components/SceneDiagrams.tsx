import { useExhibitionStore } from '../store/useExhibitionStore'

interface SceneDiagramProps {
  sceneId: number
}

/**
 * High-legibility technical SVG illustrations (viewBox 420x236, minimum 9.5–11px labels,
 * WCAG AA contrast, semantic <title>/<desc>, and color+shape+label redundancy).
 */
export function SceneTechnicalDiagram({ sceneId }: SceneDiagramProps) {
  const activeProjectors = useExhibitionStore((s) => s.activeProjectors)
  const maquetteFaceProjectors = useExhibitionStore((s) => s.maquetteFaceProjectors)
  const immersiveProjectors = useExhibitionStore((s) => s.immersiveProjectors)
  const edgeBlendActive = useExhibitionStore((s) => s.edgeBlendActive)
  const projectorLensType = useExhibitionStore((s) => s.projectorLensType)
  const maquetteMode = useExhibitionStore((s) => s.maquetteMode)
  const lastSensorEvent = useExhibitionStore((s) => s.lastSensorEvent)

  // SCENE 01: Exhibition Hall Masterplan
  if (sceneId === 0) {
    return (
      <svg
        viewBox="0 0 420 236"
        className="h-auto w-full"
        role="img"
        aria-labelledby="diag-s1-title diag-s1-desc"
      >
        <title id="diag-s1-title">Mặt bằng Phòng Panorama 180 độ, Phòng Điều Khiển liền kề tường phải và Phòng Immersive 360 độ</title>
        <desc id="diag-s1-desc">
          Sơ đồ mặt bằng gồm Phòng Panorama 180 độ (4 máy chiếu vách P1–P4 và 4 máy chiếu sa bàn P5–P8),
          Phòng Điều Khiển Trung Tâm đặt liền kề ngay sau cửa tường phải (không hành lang dài),
          Trạm Gallery sát tường trái, bục ghế xem phim 3 bậc 42 ghế và cửa đôi dẫn sang Phòng Immersive 360 độ 5 máy UST (tổng 13 máy chiếu Laser).
        </desc>
        <defs>
          <pattern id="grid01" width="21" height="21" patternUnits="userSpaceOnUse">
            <path d="M 21 0 L 0 0 0 21" fill="none" stroke="rgba(148,163,184,0.08)" strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect width="420" height="236" rx="10" fill="#08090c" />
        <rect width="420" height="236" rx="10" fill="url(#grid01)" />

        {/* Room main hall boundary (Left-Center) */}
        <rect x="14" y="16" width="298" height="206" rx="5" fill="none" stroke="rgba(226,232,240,0.22)" strokeWidth="1.2" />

        {/* Compact Instant-Entry Control Room IMMEDIATELY behind Right-Wall Door (ZERO long corridor!) */}
        <rect x="314" y="40" width="94" height="82" rx="5" fill="rgba(125,211,252,0.10)" stroke="#7dd3fc" strokeWidth="1.3" />
        <text x="361" y="64" textAnchor="middle" fill="#bae6fd" fontSize="8.2" fontWeight="700" fontFamily="JetBrains Mono">
          ĐIỀU KHIỂN
        </text>
        <text x="361" y="77" textAnchor="middle" fill="#cbd5e1" fontSize="7.4" fontFamily="JetBrains Mono">
          TRUNG TÂM
        </text>
        <text x="361" y="92" textAnchor="middle" fill="#7dd3fc" fontSize="7.2" fontFamily="Be Vietnam Pro">
          Resolume + MM
        </text>
        <text x="361" y="106" textAnchor="middle" fill="#6ee7b7" fontSize="7.0" fontFamily="JetBrains Mono">
          13× LASER
        </text>

        {/* Immersive 360° Room Connector Block on Lower Right */}
        <rect x="314" y="136" width="94" height="82" rx="5" fill="rgba(224,190,133,0.10)" stroke="#d4b07a" strokeWidth="1.2" strokeDasharray="4 2" />
        <text x="361" y="164" textAnchor="middle" fill="#d4b07a" fontSize="8.2" fontWeight="700" fontFamily="JetBrains Mono">
          IMMERSIVE
        </text>
        <text x="361" y="177" textAnchor="middle" fill="#f8fafc" fontSize="7.8" fontWeight="600" fontFamily="JetBrains Mono">
          360° (8×8m)
        </text>
        <text x="361" y="192" textAnchor="middle" fill="#cbd5e1" fontSize="7.2" fontFamily="Be Vietnam Pro">
          5× UST + ToF
        </text>

        {/* Wall-to-Wall Seamless 180° Screen (flush to Left & Right hall walls!) */}
        <path
          d="M 16 74 L 62 34 Q 80 24 102 24 L 224 24 Q 246 24 264 34 L 310 74"
          fill="none"
          stroke="#7dd3fc"
          strokeWidth="4.2"
          strokeLinecap="round"
        />

        {/* 2 Dual-Zone 90° Wall Sensors */}
        <circle cx="102" cy="29" r="3.8" fill="#34d399" />
        <text x="102" y="45" textAnchor="middle" fill="#6ee7b7" fontSize="8.0" fontWeight="600" fontFamily="JetBrains Mono">
          S1 • 90°
        </text>
        <circle cx="224" cy="29" r="3.8" fill="#34d399" />
        <text x="224" y="45" textAnchor="middle" fill="#6ee7b7" fontSize="8.0" fontWeight="600" fontFamily="JetBrains Mono">
          S2 • 90°
        </text>

        {/* 4 High Wall/Corner-Mounted Speakers (FL, FR, RL, RR — zero floor speakers!) */}
        {[
          [28, 70, 'FL'],
          [298, 70, 'FR'],
          [28, 206, 'RL'],
          [298, 206, 'RR'],
        ].map(([x, y, lbl]) => (
          <g key={String(lbl)}>
            <rect
              x={Number(x) - 8}
              y={Number(y) - 7}
              width="16"
              height="14"
              rx="3"
              fill="rgba(224,190,133,0.22)"
              stroke="#d4b07a"
              strokeWidth="1.2"
            />
            <text x={Number(x)} y={Number(y) + 3} textAnchor="middle" fill="#f8fafc" fontSize="7.6" fontWeight="700" fontFamily="JetBrains Mono">
              {lbl}
            </text>
          </g>
        ))}

        {/* Closed Architectural Main Entrance Door on Left Wall */}
        <rect x="11" y="96" width="6" height="22" rx="2" fill="#94a3b8" />
        <text x="21" y="110" textAnchor="start" fill="#cbd5e1" fontSize="7.0" fontWeight="700" fontFamily="JetBrains Mono">
          CỬA CHÍNH
        </text>

        {/* Direct Right-Wall Control Room Door (step right in!) */}
        <rect x="309" y="88" width="8" height="22" rx="2" fill="#7dd3fc" />
        <text x="304" y="102" textAnchor="end" fill="#7dd3fc" fontSize="7.4" fontWeight="700" fontFamily="JetBrains Mono">
          CỬA ĐK →
        </text>

        {/* Portal Double Door to Immersive 360° on Lower-Right Wall */}
        <rect x="309" y="156" width="8" height="28" rx="2" fill="#d4b07a" />
        <text x="304" y="173" textAnchor="end" fill="#d4b07a" fontSize="7.4" fontWeight="700" fontFamily="JetBrains Mono">
          CỬA 360° →
        </text>

        {/* Matte-White Physical Maquette (3.76m × 2.21m, 4-Face P5–P8) */}
        <rect x="108" y="76" width="110" height="44" rx="4" fill="#1e293b" stroke="#d4b07a" strokeWidth="1.6" />
        <rect x="126" y="88" width="14" height="18" fill="#cbd5e1" />
        <rect x="153" y="81" width="20" height="26" fill="#f8fafc" />
        <rect x="186" y="86" width="14" height="20" fill="#cbd5e1" />
        <text x="163" y="135" textAnchor="middle" fill="#d4b07a" fontSize="8.2" fontWeight="600" fontFamily="JetBrains Mono">
          SA BÀN 3.76×2.21m (4 MÁY P5–P8)
        </text>

        {/* GL Gallery Kiosk beside Left Wall */}
        <rect x="24" y="126" width="54" height="30" rx="5" fill="rgba(52,211,153,0.14)" stroke="#34d399" strokeWidth="1.3" />
        <text x="51" y="140" textAnchor="middle" fill="#6ee7b7" fontSize="8.0" fontWeight="700" fontFamily="JetBrains Mono">
          TRẠM GL
        </text>
        <text x="51" y="151" textAnchor="middle" fill="#cbd5e1" fontSize="7.2" fontFamily="Be Vietnam Pro">
          Sát tường
        </text>

        {/* Rear Ergonomic 3-Tier Cinema Seating Platform (42 seats) */}
        <rect x="18" y="166" width="286" height="48" rx="4" fill="rgba(224,190,133,0.10)" stroke="#d4b07a" strokeWidth="1.4" />
        <line x1="22" y1="182" x2="300" y2="182" stroke="rgba(224,190,133,0.40)" strokeWidth="1" />
        <line x1="22" y1="198" x2="300" y2="198" stroke="rgba(224,190,133,0.40)" strokeWidth="1" />
        <text x="161" y="194" textAnchor="middle" fill="#f8fafc" fontSize="8.4" fontWeight="700" fontFamily="JetBrains Mono">
          BỤC GHẾ 3 BẬC (42 GHẾ) • 4 VÁCH + 4 SA BÀN + 5 360°
        </text>
      </svg>
    )
  }

  // SCENE 02: 4 Projectors Overlapping Rectangular Footprints + Live Short-Throw vs Standard-Throw + Blend Curve
  if (sceneId === 1) {
    const isStandard = projectorLensType === 'standard_throw'
    const rectZones = [
      { id: 1, x: 18, w: 108, col: '#f59e0b', label: 'P1 Trái' },
      { id: 2, x: 108, w: 108, col: '#38bdf8', label: 'P2 Giữa L' },
      { id: 3, x: 204, w: 108, col: '#818cf8', label: 'P3 Giữa R' },
      { id: 4, x: 294, w: 108, col: '#f59e0b', label: 'P4 Phải' },
    ]
    const overlaps = [
      { x: 108, w: 18, ok: activeProjectors[0] && activeProjectors[1] },
      { x: 204, w: 12, ok: activeProjectors[1] && activeProjectors[2] },
      { x: 294, w: 18, ok: activeProjectors[2] && activeProjectors[3] },
    ]

    return (
      <svg
        viewBox="0 0 420 248"
        className="h-auto w-full"
        role="img"
        aria-labelledby="diag-s2-title diag-s2-desc"
      >
        <title id="diag-s2-title">Sơ đồ 4 máy chiếu khung chữ nhật chồng lấn 15 phần trăm</title>
        <desc id="diag-s2-desc">
          4 máy chiếu P1 đến P4 đang ở chế độ {isStandard ? 'Chiếu xa tiêu chuẩn TR 1.2 đến 1.6 (ít méo rìa nhưng dễ dính bóng người)' : 'Chiếu gần Short-Throw TR 0.4 đến 0.8 (đặt sát vách chống bóng người)'} chiếu 4 khung hình chữ nhật chồng lấn 15 phần trăm.
          Trạng thái Edge-Blending hiện tại là {edgeBlendActive ? 'Đang bật (cộng sáng phẳng 100 phần trăm)' : 'Đang tắt (lộ dải chồng sáng 200 phần trăm)'}.
        </desc>
        <rect width="420" height="248" rx="10" fill="#08090c" />

        <text x="210" y="20" textAnchor="middle" fill={isStandard ? '#7dd3fc' : '#d4b07a'} fontSize="9.6" fontWeight="700" fontFamily="JetBrains Mono">
          {isStandard
            ? 'CHIẾU XA TIÊU CHUẨN (TR 1.2–1.6 • LÙI ~4.2m • DỄ BÓNG NGƯỜI)'
            : 'CHIẾU GẦN SHORT-THROW (TR 0.4–0.8 • SÁT ~2.0m • CHỐNG BÓNG)'}
        </text>

        {/* Projector ceiling nodes — visibly shift higher/farther in Standard-Throw! */}
        {rectZones.map((z, idx) => {
          const cx = z.x + z.w / 2
          const on = activeProjectors[idx]
          const py = isStandard ? 26 : 36
          return (
            <g key={`st-${z.id}`}>
              <rect
                x={cx - 16}
                y={py}
                width="32"
                height="15"
                rx="3"
                fill={on ? '#f8fafc' : '#1e293b'}
                stroke={z.col}
                strokeWidth="1.4"
              />
              <text
                x={cx}
                y={py + 11}
                textAnchor="middle"
                fill={on ? '#0b101b' : '#94a3b8'}
                fontSize="9"
                fontWeight="700"
                fontFamily="JetBrains Mono"
              >
                P{z.id}
              </text>
              <line x1={cx - 7} y1={py + 15} x2={z.x + 2} y2={66} stroke={z.col} strokeOpacity={on ? 0.65 : 0.16} strokeWidth="1" strokeDasharray="3 2" />
              <line x1={cx + 7} y1={py + 15} x2={z.x + z.w - 2} y2={66} stroke={z.col} strokeOpacity={on ? 0.65 : 0.16} strokeWidth="1" strokeDasharray="3 2" />
            </g>
          )
        })}

        {/* Shadow risk indicator strip when Standard-Throw is active */}
        {isStandard && (
          <g>
            <rect x="20" y="51" width="380" height="12" rx="3" fill="rgba(251,113,133,0.18)" stroke="rgba(251,113,133,0.55)" strokeWidth="0.9" strokeDasharray="3 2" />
            <text x="210" y="60" textAnchor="middle" fill="#fda4af" fontSize="8.2" fontWeight="700" fontFamily="JetBrains Mono">
              VÙNG DỄ DÍNH BÓNG KHÁCH KHI ĐỨNG CHẠM SÁT VÁCH
            </text>
          </g>
        )}

        {/* 4 Overlapping Rectangular Footprints */}
        {rectZones.map((z, idx) => {
          const on = activeProjectors[idx]
          return (
            <g key={`rect-${z.id}`}>
              <rect
                x={z.x}
                y={66}
                width={z.w}
                height={50}
                fill={z.col}
                fillOpacity={on ? 0.15 : 0.03}
                stroke={z.col}
                strokeOpacity={on ? 0.92 : 0.28}
                strokeWidth={on ? 1.6 : 1}
              />
              <text
                x={z.x + z.w / 2}
                y={89}
                textAnchor="middle"
                fill={on ? '#f8fafc' : '#94a3b8'}
                fontSize="9.2"
                fontWeight="700"
                fontFamily="JetBrains Mono"
              >
                {z.label}
              </text>
              <text
                x={z.x + z.w / 2}
                y={104}
                textAnchor="middle"
                fill={on ? '#cbd5e1' : '#64748b'}
                fontSize="8.5"
                fontFamily="JetBrains Mono"
              >
                {on ? 'BẬT' : 'TẮT'}
              </text>
            </g>
          )
        })}

        {/* 3 Overlap Bands */}
        {overlaps.map((ov, i) => (
          <g key={`ov-${i}`}>
            <rect
              x={ov.x}
              y={66}
              width={ov.w}
              height={50}
              fill={ov.ok ? (edgeBlendActive ? 'rgba(250,204,21,0.28)' : 'rgba(244,63,94,0.48)') : 'rgba(255,255,255,0.03)'}
              stroke={ov.ok ? (edgeBlendActive ? '#facc15' : '#fda4af') : 'rgba(255,255,255,0.16)'}
              strokeWidth="1.2"
              strokeDasharray="3 2"
            />
            <text
              x={ov.x + ov.w / 2}
              y={131}
              textAnchor="middle"
              fill={edgeBlendActive ? '#fde047' : '#fda4af'}
              fontSize="9"
              fontWeight="700"
              fontFamily="JetBrains Mono"
            >
              15%
            </text>
          </g>
        ))}

        {/* Bottom Live Curve Graph */}
        <line x1="16" y1="142" x2="404" y2="142" stroke="rgba(226,232,240,0.14)" />
        <text x="20" y="160" fill={edgeBlendActive ? '#cbd5e1' : '#fda4af'} fontSize="9.6" fontWeight="600" fontFamily="JetBrains Mono">
          {edgeBlendActive
            ? 'SOFT-EDGE BẬT: GAMMA 2.2 + BÙ BLACK LEVEL'
            : 'CHƯA BLEND: LỘ DẢI SÁNG 200% & XÁM CẢNH TỐI'}
        </text>

        <rect
          x="162"
          y="170"
          width="96"
          height="50"
          fill={edgeBlendActive ? 'rgba(250,204,21,0.10)' : 'rgba(244,63,94,0.20)'}
          stroke={edgeBlendActive ? 'rgba(250,204,21,0.40)' : 'rgba(253,164,175,0.65)'}
          strokeDasharray="4 3"
        />

        {edgeBlendActive ? (
          <>
            <line x1="24" y1="177" x2="396" y2="177" stroke="#facc15" strokeWidth="1.8" strokeDasharray="6 3" />
            <path d="M 24 177 L 162 177 C 194 177 226 216 258 216 L 396 216" fill="none" stroke="#38bdf8" strokeWidth="2.2" />
            <path d="M 24 216 L 162 216 C 194 216 226 177 258 177 L 396 177" fill="none" stroke="#f59e0b" strokeWidth="2.2" />
            <text x="210" y="238" textAnchor="middle" fill="#fde047" fontSize="9.2" fontWeight="600" fontFamily="JetBrains Mono">
              ĐỘ SÁNG CỘNG HỢP PHẲNG 100% — KHÔNG LỘ MÍ
            </text>
          </>
        ) : (
          <>
            <path d="M 24 200 L 162 200 L 162 172 L 258 172 L 258 200 L 396 200" fill="none" stroke="#fb7185" strokeWidth="2.4" />
            <text x="210" y="190" textAnchor="middle" fill="#ffe4e6" fontSize="9.6" fontWeight="700" fontFamily="JetBrains Mono">
              200% CHỒNG SÁNG
            </text>
            <text x="210" y="238" textAnchor="middle" fill="#fda4af" fontSize="9.2" fontWeight="600" fontFamily="JetBrains Mono">
              LỖI: CHỒNG 2 KHUNG CHỮ NHẬT GÂY VẠCH SÁNG DỌC
            </text>
          </>
        )}
      </svg>
    )
  }

  // SCENE 03: 4-Face Angled Maquette Projectors (P5 Front, P6 Left, P7 Right, P8 Back)
  if (sceneId === 2) {
    const [p5On, p6On, p7On, p8On] = maquetteFaceProjectors
    const anyOn = p5On || p6On || p7On || p8On
    return (
      <svg
        viewBox="0 0 420 236"
        className="h-auto w-full"
        role="img"
        aria-labelledby="diag-s3-title diag-s3-desc"
      >
        <title id="diag-s3-title">Sơ đồ cụm 4 máy chiếu sa bàn P5 đến P8 phủ đủ 4 mặt đứng</title>
        <desc id="diag-s3-desc">
          Bốn máy chiếu Laser treo trần ở cao độ 4.32m đặt nghiêng bốn phía gồm P5 Mặt Trước, P6 Mặt Trái,
          P7 Mặt Phải và P8 Mặt Sau chiếu đồng bộ lên sa bàn trắng nhám 3.76m nhân 2.21m để triệt tiêu bóng khuất mặt đứng.
        </desc>
        <rect width="420" height="236" rx="10" fill="#08090c" />

        <text x="210" y="18" textAnchor="middle" fill="#d4b07a" fontSize="9.2" fontWeight="700" fontFamily="JetBrains Mono">
          CỤM 4 MÁY CHIẾU SA BÀN (P5–P8) • CAO ĐỘ TRẦN 4.32m
        </text>

        {/* P8 Back (Top) */}
        <rect x="176" y="26" width="68" height="20" rx="4" fill={p8On ? '#d4b07a' : '#1e293b'} stroke="#d4b07a" strokeWidth="1.2" />
        <text x="210" y="39" textAnchor="middle" fill={p8On ? '#0b101b' : '#94a3b8'} fontSize="8.8" fontWeight="700" fontFamily="JetBrains Mono">
          P8 • SAU
        </text>
        <polygon
          points="194,46 226,46 268,86 152,86"
          fill={p8On ? 'rgba(224,190,133,0.18)' : 'rgba(255,255,255,0.02)'}
          stroke={p8On ? 'rgba(224,190,133,0.65)' : 'rgba(255,255,255,0.12)'}
          strokeWidth="1"
        />

        {/* P6 Left */}
        <rect x="16" y="103" width="68" height="22" rx="4" fill={p6On ? '#7dd3fc' : '#1e293b'} stroke="#7dd3fc" strokeWidth="1.2" />
        <text x="50" y="117" textAnchor="middle" fill={p6On ? '#0b101b' : '#94a3b8'} fontSize="8.8" fontWeight="700" fontFamily="JetBrains Mono">
          P6 • TRÁI
        </text>
        <polygon
          points="84,106 84,122 146,144 146,84"
          fill={p6On ? 'rgba(125,211,252,0.18)' : 'rgba(255,255,255,0.02)'}
          stroke={p6On ? 'rgba(125,211,252,0.65)' : 'rgba(255,255,255,0.12)'}
          strokeWidth="1"
        />

        {/* P7 Right */}
        <rect x="336" y="103" width="68" height="22" rx="4" fill={p7On ? '#7dd3fc' : '#1e293b'} stroke="#7dd3fc" strokeWidth="1.2" />
        <text x="370" y="117" textAnchor="middle" fill={p7On ? '#0b101b' : '#94a3b8'} fontSize="8.8" fontWeight="700" fontFamily="JetBrains Mono">
          P7 • PHẢI
        </text>
        <polygon
          points="336,106 336,122 274,144 274,84"
          fill={p7On ? 'rgba(125,211,252,0.18)' : 'rgba(255,255,255,0.02)'}
          stroke={p7On ? 'rgba(125,211,252,0.65)' : 'rgba(255,255,255,0.12)'}
          strokeWidth="1"
        />

        {/* P5 Front (Bottom) */}
        <rect x="172" y="176" width="76" height="20" rx="4" fill={p5On ? '#d4b07a' : '#1e293b'} stroke="#d4b07a" strokeWidth="1.2" />
        <text x="210" y="189" textAnchor="middle" fill={p5On ? '#0b101b' : '#94a3b8'} fontSize="8.8" fontWeight="700" fontFamily="JetBrains Mono">
          P5 • TRƯỚC
        </text>
        <polygon
          points="194,176 226,176 268,142 152,142"
          fill={p5On ? 'rgba(224,190,133,0.18)' : 'rgba(255,255,255,0.02)'}
          stroke={p5On ? 'rgba(224,190,133,0.65)' : 'rgba(255,255,255,0.12)'}
          strokeWidth="1"
        />

        {/* Center Matte-White Scale Model (3.76m × 2.21m) */}
        <rect x="146" y="84" width="128" height="60" rx="5" fill="#161f30" stroke="#d4b07a" strokeWidth="1.6" />
        <rect x="164" y="102" width="20" height="24" rx="2" fill={anyOn ? '#2563eb' : '#cbd5e1'} stroke="#7dd3fc" strokeWidth="1.1" />
        <rect x="196" y="96" width="28" height="36" rx="2" fill={anyOn ? '#1d4ed8' : '#f8fafc'} stroke="#d4b07a" strokeWidth="1.4" />
        <rect x="236" y="102" width="20" height="24" rx="2" fill={anyOn ? '#2563eb' : '#cbd5e1'} stroke="#7dd3fc" strokeWidth="1.1" />
        {/* 4 Calibration Anchor Dots */}
        {[
          [146, 84],
          [274, 84],
          [146, 144],
          [274, 144],
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r="3" fill="#34d399" />
        ))}

        <text x="210" y="213" textAnchor="middle" fill="#f8fafc" fontSize="9" fontWeight="600" fontFamily="JetBrains Mono">
          SA BÀN 3.76m × 2.21m (H 0.56m) • CHẾ ĐỘ: {maquetteMode.toUpperCase()}
        </text>
        <text x="210" y="227" textAnchor="middle" fill="#6ee7b7" fontSize="8.4" fontFamily="JetBrains Mono">
          PHỦ ĐỦ 4 MẶT ĐỨNG — TRIỆT TIÊU BÓNG KHUẤT THÁP CAO
        </text>
      </svg>
    )
  }

  // SCENE 05 (sceneId === 4): Tech Control Room — Resolume Arena -> Spout/NDI -> MadMapper -> 8× Laser + 5.1 Spatial Audio
  if (sceneId === 4) {
    return (
      <svg
        viewBox="0 0 420 232"
        className="h-auto w-full"
        role="img"
        aria-labelledby="diag-s4-title diag-s4-desc"
      >
        <title id="diag-s4-title">Sơ đồ phối hợp Resolume Arena, MadMapper và âm thanh vòm 5.1</title>
        <desc id="diag-s4-desc">
          Resolume Arena phát nội dung vách 180 độ và gửi luồng thời gian thực qua Spout hoặc NDI sang MadMapper để căn chỉnh 3D sa bàn, đồng bộ cùng hệ âm thanh vòm 5.1 hai lớp.
        </desc>
        <rect width="420" height="232" rx="10" fill="#08090c" />

        {/* Block 1: Resolume */}
        <rect x="14" y="18" width="124" height="92" rx="7" fill="#131b2b" stroke="#34d399" strokeWidth="1.5" />
        <text x="76" y="38" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono">
          RESOLUME ARENA
        </text>
        <text x="76" y="56" textAnchor="middle" fill="#f8fafc" fontSize="9.2" fontFamily="Be Vietnam Pro">
          Phát đa lớp vách 180°
        </text>
        <text x="76" y="72" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontFamily="Be Vietnam Pro">
          Advanced Output
        </text>
        <text x="76" y="88" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontFamily="Be Vietnam Pro">
          Soft Edge + OSC/DMX
        </text>
        <text x="76" y="103" textAnchor="middle" fill="#6ee7b7" fontSize="8.8" fontWeight="600" fontFamily="JetBrains Mono">
          P1 – P4 (180°)
        </text>

        {/* Spout / NDI arrow */}
        <line x1="138" y1="64" x2="174" y2="64" stroke="#7dd3fc" strokeWidth="2" />
        <polygon points="174,59 182,64 174,69" fill="#7dd3fc" />
        <text x="159" y="52" textAnchor="middle" fill="#7dd3fc" fontSize="8.8" fontWeight="700" fontFamily="JetBrains Mono">
          SPOUT
        </text>
        <text x="159" y="80" textAnchor="middle" fill="#cbd5e1" fontSize="8.4" fontFamily="JetBrains Mono">
          NDI
        </text>

        {/* Block 2: MadMapper */}
        <rect x="184" y="18" width="124" height="92" rx="7" fill="#131b2b" stroke="#7dd3fc" strokeWidth="1.5" />
        <text x="246" y="38" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono">
          MADMAPPER 5.6
        </text>
        <text x="246" y="56" textAnchor="middle" fill="#f8fafc" fontSize="9.2" fontFamily="Be Vietnam Pro">
          Mesh &amp; Quad Warp
        </text>
        <text x="246" y="72" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontFamily="Be Vietnam Pro">
          3D Surface Calib
        </text>
        <text x="246" y="88" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontFamily="Be Vietnam Pro">
          Khớp .OBJ Sa bàn
        </text>
        <text x="246" y="103" textAnchor="middle" fill="#bae6fd" fontSize="8.8" fontWeight="600" fontFamily="JetBrains Mono">
          P5–P8 (4 MẶT)
        </text>

        {/* Output arrow */}
        <line x1="308" y1="64" x2="332" y2="64" stroke="#d4b07a" strokeWidth="2" />
        <polygon points="332,59 340,64 332,69" fill="#d4b07a" />

        {/* Block 3: 8 Laser Outputs in Room A */}
        <rect x="342" y="18" width="64" height="92" rx="7" fill="#171e2d" stroke="#d4b07a" strokeWidth="1.4" />
        <text x="374" y="34" textAnchor="middle" fill="#d4b07a" fontSize="9.2" fontWeight="700" fontFamily="JetBrains Mono">
          8× LASER
        </text>
        {['P1', 'P2', 'P3', 'P4'].map((lbl, i) => (
          <text
            key={lbl}
            x="358"
            y={50 + i * 14}
            textAnchor="middle"
            fill={activeProjectors[i] ? '#f8fafc' : '#64748b'}
            fontSize="8.4"
            fontWeight="600"
            fontFamily="JetBrains Mono"
          >
            {lbl}{activeProjectors[i] ? '●' : '○'}
          </text>
        ))}
        {['P5', 'P6', 'P7', 'P8'].map((lbl, i) => (
          <text
            key={lbl}
            x="390"
            y={50 + i * 14}
            textAnchor="middle"
            fill={maquetteFaceProjectors[i] ? '#d4b07a' : '#64748b'}
            fontSize="8.4"
            fontWeight="600"
            fontFamily="JetBrains Mono"
          >
            {lbl}{maquetteFaceProjectors[i] ? '●' : '○'}
          </text>
        ))}

        {/* Bottom Audio 5.1/7.1 + Dual-PC Stability */}
        <rect x="14" y="128" width="194" height="86" rx="7" fill="#141b29" stroke="rgba(224,190,133,0.48)" strokeWidth="1.2" />
        <text x="111" y="148" textAnchor="middle" fill="#d4b07a" fontSize="9.6" fontWeight="700" fontFamily="JetBrains Mono">
          ÂM THANH VÒM 5.1 / 7.1
        </text>
        <text x="26" y="168" fill="#f8fafc" fontSize="9.2" fontFamily="Be Vietnam Pro">
          • Lớp nền: Nhạc &amp; thuyết minh
        </text>
        <text x="26" y="185" fill="#6ee7b7" fontSize="9.2" fontFamily="Be Vietnam Pro">
          • Spatial SFX: Đúng hướng chạm
        </text>
        <text x="26" y="202" fill="#cbd5e1" fontSize="8.8" fontFamily="Be Vietnam Pro">
          • Subwoofer đặt giữa sa bàn
        </text>

        <rect x="220" y="128" width="186" height="86" rx="7" fill="#141b29" stroke="rgba(125,211,252,0.40)" strokeWidth="1.2" />
        <text x="313" y="148" textAnchor="middle" fill="#7dd3fc" fontSize="9.6" fontWeight="700" fontFamily="JetBrains Mono">
          VẬN HÀNH DÀI NGÀY
        </text>
        <text x="232" y="168" fill="#f8fafc" fontSize="9.2" fontFamily="Be Vietnam Pro">
          • 1 PC: Spout / Syphon nội bộ
        </text>
        <text x="232" y="185" fill="#cbd5e1" fontSize="9.2" fontFamily="Be Vietnam Pro">
          • 2 PC: Tách Vách + Sa bàn
        </text>
        <text x="232" y="202" fill="#7dd3fc" fontSize="8.8" fontFamily="JetBrains Mono">
          ĐỒNG BỘ NDI / OSC LAN
        </text>
      </svg>
    )
  }

  // SCENE 06: Room B — Immersive 5× UST (4 Walls 360° + 1 Interactive Floor 8.0m × 8.0m)
  if (sceneId === 5) {
    const [b1, b2, b3, b4, b5] = immersiveProjectors
    return (
      <svg
        viewBox="0 0 420 236"
        className="h-auto w-full"
        role="img"
        aria-labelledby="diag-s6-title diag-s6-desc"
      >
        <title id="diag-s6-title">Mặt bằng Phòng Immersive 360 độ 5 máy chiếu UST 8m nhân 8m</title>
        <desc id="diag-s6-desc">
          Phòng Immersive 360 độ khối lập phương 8.0m nhân 8.0m nối từ hành lang chắn sáng 3.0m của Phòng Panorama 180 độ qua cửa âm tường Tây,
          sử dụng bốn máy chiếu tường siêu gần B-P1 đến B-P4, một máy chiếu sàn chính tâm B-P5, hai Camera ToF sàn, bốn LiDAR tường và liên kết cáp quang về Phòng Điều Khiển Trung Tâm đặt sau vách chiếu 180 độ.
        </desc>
        <rect width="420" height="236" rx="10" fill="#08090c" />

        {/* Corridor from Panorama 180° on West */}
        <rect x="12" y="88" width="84" height="44" rx="4" fill="rgba(224,190,133,0.10)" stroke="#d4b07a" strokeWidth="1.2" strokeDasharray="4 2" />
        <text x="54" y="107" textAnchor="middle" fill="#d4b07a" fontSize="8.2" fontWeight="700" fontFamily="JetBrains Mono">
          HÀNH LANG 3m
        </text>
        <text x="54" y="120" textAnchor="middle" fill="#cbd5e1" fontSize="7.4" fontFamily="JetBrains Mono">
          PANORAMA →
        </text>

        {/* 8×8m Room B Square Cube */}
        <rect x="96" y="24" width="172" height="172" rx="4" fill={b5 ? 'rgba(56,189,248,0.10)' : '#111827'} stroke="rgba(226,232,240,0.35)" strokeWidth="1.5" />

        {/* 4 Active Projection Walls */}
        <line x1="98" y1="26" x2="266" y2="26" stroke={b1 ? '#7dd3fc' : '#334155'} strokeWidth="4" />
        <line x1="266" y1="26" x2="266" y2="194" stroke={b2 ? '#7dd3fc' : '#334155'} strokeWidth="4" />
        <line x1="98" y1="194" x2="266" y2="194" stroke={b3 ? '#7dd3fc' : '#334155'} strokeWidth="4" />
        <line x1="98" y1="26" x2="98" y2="194" stroke={b4 ? '#7dd3fc' : '#334155'} strokeWidth="4" />

        {/* Single Flush West Portal Door from Room A */}
        <line x1="98" y1="96" x2="98" y2="124" stroke="#d4b07a" strokeWidth="4.5" />

        {/* Center Truss & 5 UST Projectors */}
        <rect x="150" y="78" width="64" height="64" rx="4" fill="none" stroke="rgba(226,232,240,0.28)" strokeWidth="1" strokeDasharray="3 2" />
        <circle cx="182" cy="110" r="14" fill={b5 ? '#d4b07a' : '#1e293b'} stroke="#d4b07a" strokeWidth="1.3" />
        <text x="182" y="113" textAnchor="middle" fill={b5 ? '#0b101b' : '#94a3b8'} fontSize="8" fontWeight="700" fontFamily="JetBrains Mono">
          B-P5
        </text>
        {[
          [182, 64, 'P1 Bắc', b1],
          [228, 110, 'P2', b2],
          [182, 156, 'P3 Nam', b3],
          [136, 110, 'P4', b4],
        ].map(([x, y, lbl, on]) => (
          <g key={String(lbl)}>
            <rect
              x={Number(x) - 18}
              y={Number(y) - 9}
              width="36"
              height="18"
              rx="3"
              fill={on ? '#7dd3fc' : '#1e293b'}
              stroke="#7dd3fc"
              strokeWidth="1"
            />
            <text
              x={Number(x)}
              y={Number(y) + 3}
              textAnchor="middle"
              fill={on ? '#0b101b' : '#94a3b8'}
              fontSize="7.6"
              fontWeight="700"
              fontFamily="JetBrains Mono"
            >
              {lbl}
            </text>
          </g>
        ))}

        {/* 2 ToF Sensors */}
        <circle cx="132" cy="64" r="4" fill="#34d399" />
        <circle cx="232" cy="156" r="4" fill="#34d399" />

        {/* Right Info Legend */}
        <rect x="282" y="24" width="126" height="172" rx="6" fill="#131b2b" stroke="rgba(226,232,240,0.16)" strokeWidth="1.1" />
        <text x="345" y="44" textAnchor="middle" fill="#d4b07a" fontSize="8.8" fontWeight="700" fontFamily="JetBrains Mono">
          KHỐI 8.0m × 8.0m
        </text>
        <text x="292" y="66" fill="#7dd3fc" fontSize="8.4" fontWeight="600" fontFamily="Be Vietnam Pro">
          • 4× UST Tường (TR 0.34)
        </text>
        <text x="292" y="84" fill="#d4b07a" fontSize="8.4" fontWeight="600" fontFamily="Be Vietnam Pro">
          • 1× UST Sàn (8.500 lm)
        </text>
        <text x="292" y="102" fill="#6ee7b7" fontSize="8.4" fontWeight="600" fontFamily="Be Vietnam Pro">
          • 2× Camera IR / ToF
        </text>
        <text x="292" y="120" fill="#6ee7b7" fontSize="8.4" fontWeight="600" fontFamily="Be Vietnam Pro">
          • 4× LiDAR 2D Tường
        </text>
        <line x1="292" y1="134" x2="398" y2="134" stroke="rgba(226,232,240,0.14)" />
        <text x="345" y="152" textAnchor="middle" fill="#f8fafc" fontSize="7.6" fontWeight="700" fontFamily="JetBrains Mono">
          ĐIỀU KHIỂN TRUNG TÂM
        </text>
        <text x="345" y="168" textAnchor="middle" fill="#cbd5e1" fontSize="7.6" fontFamily="Be Vietnam Pro">
          Dùng chung với Panorama 180°
        </text>
        <text x="345" y="184" textAnchor="middle" fill="#7dd3fc" fontSize="7.6" fontFamily="JetBrains Mono">
          CÁP QUANG 5× + 4.1 AUDIO
        </text>

        <text x="210" y="219" textAnchor="middle" fill="#cbd5e1" fontSize="8.2" fontWeight="600" fontFamily="JetBrains Mono">
          1 CỬA ÂM TƯỜNG TÂY TỪ PANORAMA 180° • ĐỒNG BỘ TỪ PHÒNG ĐIỀU KHIỂN CHUNG
        </text>
      </svg>
    )
  }

  // SCENE 05: 2×90° Wall Sensors + Single GL Gallery Station -> TouchDesigner/Unity -> Wall + Maquette + Rear Corner Mini Speakers
  const activeType = lastSensorEvent?.type ?? null
  const sensorNodes = [
    { id: 'lidar', label: 'S1: Vách 90° Trái', sub: 'LiDAR 2D / IR', y: 34 },
    { id: 'lidar2', label: 'S2: Vách 90° Phải', sub: 'LiDAR 2D / IR', y: 88 },
    { id: 'touch', label: 'Trạm Gallery (GL)', sub: 'Đặt sát tường cạnh bục ghế', y: 142 },
  ] as const

  return (
    <svg
      viewBox="0 0 420 226"
      className="h-auto w-full"
      role="img"
      aria-labelledby="diag-s5-title diag-s5-desc"
    >
      <title id="diag-s5-title">Luồng xử lý 2 cảm biến vách 90 độ và Trạm Gallery GL</title>
      <desc id="diag-s5-desc">
        Hai cảm biến vách S1 và S2 mỗi bộ 90 độ cùng Trạm Gallery GL đặt sát tường trái gửi dữ liệu về Phòng Điều Khiển Trung Tâm sau màn chiếu qua OSC và TUIO, điều khiển đồng bộ vách 180 độ, sa bàn 3.76m và hệ loa vòm 5.1.
      </desc>
      <rect width="420" height="226" rx="10" fill="#08090c" />

      {sensorNodes.map((s) => {
        const lit =
          s.id === 'lidar' || s.id === 'lidar2'
            ? activeType === 'lidar'
            : activeType === s.id
        return (
          <g key={s.id}>
            <rect
              x="14"
              y={s.y - 6}
              width="142"
              height="40"
              rx="6"
              fill={lit ? 'rgba(52,211,153,0.22)' : '#141b29'}
              stroke={lit ? '#34d399' : 'rgba(226,232,240,0.2)'}
              strokeWidth={lit ? '1.8' : '1.1'}
            />
            <text x="24" y={s.y + 11} fill={lit ? '#6ee7b7' : '#f8fafc'} fontSize="9.4" fontWeight="700" fontFamily="JetBrains Mono">
              {s.label}
            </text>
            <text x="24" y={s.y + 26} fill="#cbd5e1" fontSize="8.6" fontFamily="Be Vietnam Pro">
              {s.sub}
            </text>
            <line
              x1="156"
              y1={s.y + 14}
              x2="188"
              y2="108"
              stroke={lit ? '#34d399' : 'rgba(148,163,184,0.34)'}
              strokeWidth={lit ? '2' : '1.1'}
            />
          </g>
        )
      })}

      {/* Center Hub */}
      <rect x="188" y="60" width="96" height="96" rx="7" fill="#131f30" stroke="#34d399" strokeWidth="1.5" />
      <text x="236" y="84" textAnchor="middle" fill="#6ee7b7" fontSize="9.6" fontWeight="700" fontFamily="JetBrains Mono">
        GỘP TRỤC 180°
      </text>
      <text x="236" y="102" textAnchor="middle" fill="#f8fafc" fontSize="9.2" fontFamily="Be Vietnam Pro">
        TouchDesigner
      </text>
      <text x="236" y="117" textAnchor="middle" fill="#cbd5e1" fontSize="9.2" fontFamily="Be Vietnam Pro">
        / Unity Tracking
      </text>
      <line x1="198" y1="128" x2="274" y2="128" stroke="rgba(226,232,240,0.16)" />
      <text x="236" y="145" textAnchor="middle" fill="#7dd3fc" fontSize="9.4" fontWeight="700" fontFamily="JetBrains Mono">
        OSC / TUIO
      </text>

      {/* Output Reaction Lines */}
      <line x1="284" y1="84" x2="310" y2="48" stroke="#7dd3fc" strokeWidth="1.8" />
      <line x1="284" y1="108" x2="310" y2="108" stroke="#d4b07a" strokeWidth="1.8" />
      <line x1="284" y1="132" x2="310" y2="168" stroke="#34d399" strokeWidth="1.8" />

      <rect x="310" y="22" width="96" height="50" rx="6" fill="#131b2b" stroke="#7dd3fc" strokeWidth="1.3" />
      <text x="358" y="43" textAnchor="middle" fill="#7dd3fc" fontSize="9.4" fontWeight="700" fontFamily="JetBrains Mono">
        VÁCH 180°
      </text>
      <text x="358" y="59" textAnchor="middle" fill="#f8fafc" fontSize="8.8" fontFamily="Be Vietnam Pro">
        Gợn sóng sáng
      </text>

      <rect x="310" y="83" width="96" height="50" rx="6" fill="#171e2d" stroke="#d4b07a" strokeWidth="1.3" />
      <text x="358" y="104" textAnchor="middle" fill="#d4b07a" fontSize="9.4" fontWeight="700" fontFamily="JetBrains Mono">
        SA BÀN TRẮNG
      </text>
      <text x="358" y="120" textAnchor="middle" fill="#f8fafc" fontSize="8.8" fontFamily="Be Vietnam Pro">
        Đổi texture 3D
      </text>

      <rect x="310" y="144" width="96" height="50" rx="6" fill="#132222" stroke="#34d399" strokeWidth="1.3" />
      <text x="358" y="165" textAnchor="middle" fill="#6ee7b7" fontSize="9.4" fontWeight="700" fontFamily="JetBrains Mono">
        LOA VÒM 5.1
      </text>
      <text x="358" y="181" textAnchor="middle" fill="#f8fafc" fontSize="8.8" fontFamily="Be Vietnam Pro">
        SFX đúng hướng
      </text>

      <text x="210" y="213" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="600" fontFamily="JetBrains Mono">
        PHẢN HỒI ĐỒNG BỘ THỊ GIÁC &amp; ÂM THANH &lt; 12ms
      </text>
    </svg>
  )
}
