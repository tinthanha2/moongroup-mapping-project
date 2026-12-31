import { create } from 'zustand'

export type RoomZone = 'A' | 'B'
export type ImmersiveSubView = 'scroll' | 'cube' | 'rig' | 'floor'
export type ImmersiveTheme = 'horizon360' | 'panorama360' | 'botanical' | 'calibration'
export type ImmersivePanoIndex = 0 | 1 | 2

export interface ImmersivePanoSceneSpec {
  index: ImmersivePanoIndex
  code: string
  label: string
  url: string
  yawOffset: number
}

export const IMMERSIVE_PANO_SCENES: ImmersivePanoSceneSpec[] = [
  {
    index: 0,
    code: 'Góc 1',
    label: 'Góc 1 · Khách & Ăn',
    url: `${import.meta.env.BASE_URL}media/immersive_pin_1.jpg?v=2`,
    yawOffset: -1.78,
  },
  {
    index: 1,
    code: 'Góc 2',
    label: 'Góc 2 · Phòng tắm',
    url: `${import.meta.env.BASE_URL}media/immersive_pin_2.jpg?v=2`,
    yawOffset: 0.55,
  },
  {
    index: 2,
    code: 'Góc 3',
    label: 'Góc 3 · Khu bếp',
    url: `${import.meta.env.BASE_URL}media/immersive_pin_3.jpg?v=2`,
    yawOffset: -1.95,
  },
]
export type WallContentMode =
  | 'arch_promo'
  | 'real_video'
  | 'art_2d'
  | 'amenities'
  | 'panorama'
  | 'calibration'
  | 'edgeblend'
  | 'sensor_fx'
export type MaquetteContentMode = 'lit_city' | 'laser_scan' | 'smart_data'
export type Scene2Target = 'wall' | 'maquette'
export type AmenityZoneId = 'plaza' | 'park' | 'clubhouse' | 'promenade'
export type ProjectorLensType = 'short_throw' | 'standard_throw'
export type ProjectorFocusTarget = 'all' | 'p1' | 'p2' | 'p3' | 'p4'
export type MaquetteCamAngle = 'overhead_p5' | 'side_3d'
export type InteractiveCamAngle = 'gallery_seating' | 'wall_sensors'
export type WorkstationZoom = 'dual' | 'resolume' | 'madmapper'
export type SensorTriggerType = 'lidar' | 'touch'
export type GuideTab = 'overview' | 'setup' | 'specs'

export interface BootCheckpoints {
  roomAModel: boolean
  roomBModel: boolean
  videoReady: boolean
  art2DReady: boolean
  pano360Ready: boolean
  shadersCompiled: boolean
}

export interface AmenityZoneSpec {
  id: AmenityZoneId
  code: string
  name: string
  shortLabel: string
  locationLabel: string
  description: string
  imageUrl: string
  accent: string
  /** World 3D coordinates directly on top of the maquette plaza base (Y = 0.595) around the 3 towers */
  maquettePos: [number, number, number]
  radius: number
}

export const AMENITY_ZONES: AmenityZoneSpec[] = [
  {
    id: 'plaza',
    code: 'TI-01',
    name: 'Quảng trường Ánh sáng',
    shortLabel: 'Quảng trường',
    locationLabel: 'Quảng trường trước tháp trung tâm',
    description:
      'Quảng trường nước và trình diễn ánh sáng kiến trúc nằm ngay trục trung tâm phía trước tòa tháp biểu tượng.',
    imageUrl: `${import.meta.env.BASE_URL}media/amenities/amenity_plaza.jpg?v=1`,
    accent: '#e0be85',
    maquettePos: [0.0, 0.595, 1.78],
    radius: 0.24,
  },
  {
    id: 'park',
    code: 'TI-02',
    name: 'Công viên Ven sông',
    shortLabel: 'Công viên',
    locationLabel: 'Khoảng xanh cánh Tây cạnh tháp trái',
    description:
      'Công viên cây xanh, đường dạo gỗ uốn lượn và đèn cảnh quan ôm trọn phía Tây khu phức hợp.',
    imageUrl: `${import.meta.env.BASE_URL}media/amenities/amenity_park.jpg?v=1`,
    accent: '#34d399',
    maquettePos: [-1.52, 0.595, 1.71],
    radius: 0.23,
  },
  {
    id: 'clubhouse',
    code: 'TI-03',
    name: 'Hồ bơi Vô cực & Clubhouse',
    shortLabel: 'Hồ bơi & Club',
    locationLabel: 'Cánh Đông trước tháp phải',
    description:
      'Tổ hợp hồ bơi vô cực mặt gương và sảnh lounge kính mở tầm nhìn hướng thẳng ra quảng trường.',
    imageUrl: `${import.meta.env.BASE_URL}media/amenities/amenity_clubhouse.jpg?v=1`,
    accent: '#7dd3fc',
    maquettePos: [1.06, 0.595, 1.76],
    radius: 0.23,
  },
  {
    id: 'promenade',
    code: 'TI-04',
    name: 'Phố Thương mại Nghệ thuật',
    shortLabel: 'Phố Nghệ thuật',
    locationLabel: 'Trục đại lộ phía sau 3 tháp',
    description:
      'Tuyến phố thương mại mái vòm LED, phòng trưng bày nghệ thuật và không gian đi bộ liên kết ba khối đế.',
    imageUrl: `${import.meta.env.BASE_URL}media/amenities/amenity_promenade.jpg?v=1`,
    accent: '#f0abfc',
    maquettePos: [0.0, 0.595, 0.93],
    radius: 0.24,
  },
]

export interface CameraScrollWaypoint {
  id: string
  progress: number
  sceneId: number
  projFocus: ProjectorFocusTarget
  camPos: [number, number, number]
  camTarget: [number, number, number]
  fov: number
}

/**
 * Continuous GSAP ScrollTrigger camera choreography synced with projection_room_4proj.glb (v3):
 * - Scene 01 (0.00): VIP perspective from luxury tiered cinema seating looking across wider/lower maquette to wider 180° screen
 * - Scene 02 (0.14 → 0.48):
 *     * 0.15: Clean view of all 4 P1–P4 wall projectors (P5 stays above top frame edge!)
 *     * 0.23 → 0.47: Close-up fly-through across P1 → P2 → P3 → P4
 * - Scene 03 (0.55 → 0.65): Lift to Overhead Projector P5 → tilt straight DOWN onto wider/lower 3.9m×2.35m matte-white maquette
 * - Scene 04 (0.73 → 0.85): Glide past right screen wing → through open Tech Room Doorway → into enclosed Tech Control Room behind screen (Resolume + MadMapper)
 * - Scene 05 (0.93 → 1.00): Glide back to main hall → GL Gallery Kiosk beside left wall, Luxury 4-Tier Cinema Seating, 2 Rear Corner Mini Speakers & Plants
 */
export const CAMERA_SCROLL_WAYPOINTS: CameraScrollWaypoint[] = [
  {
    id: 's1-overview',
    progress: 0.0,
    sceneId: 0,
    projFocus: 'all',
    // Low-luxury symmetrical establishing shot from VIP seating crest: frames 180° screen, floating 3D maquette, basalt reflections & 7 ceiling projectors!
    camPos: [0.0, 2.38, 8.35],
    camTarget: [0.0, 1.88, -3.0],
    fov: 48,
  },
  {
    id: 's2-all-4proj',
    progress: 0.095,
    sceneId: 1,
    projFocus: 'all',
    // Dramatic diagonal architectural crane reveal sweeping across all 4 wall Laser beams & 180° screen!
    camPos: [3.35, 3.02, 4.85],
    camTarget: [-0.45, 2.58, -2.65],
    fov: 56,
  },
  {
    id: 's2-proj-p1',
    progress: 0.15,
    sceneId: 1,
    projFocus: 'p1',
    // Smooth orbital ceiling rail — over-the-shoulder POV behind P1 framing full left wing throw footprint
    camPos: [-1.45, 4.12, 1.55],
    camTarget: [-3.55, 2.28, -2.55],
    fov: 60,
  },
  {
    id: 's2-proj-p2',
    progress: 0.205,
    sceneId: 1,
    projFocus: 'p2',
    // Clean unobstructed POV past P8 framing P2 center-left footprint & 15% overlap band
    camPos: [-1.68, 3.84, 0.92],
    camTarget: [-1.72, 2.18, -3.76],
    fov: 60,
  },
  {
    id: 's2-proj-p3',
    progress: 0.26,
    sceneId: 1,
    projFocus: 'p3',
    // Symmetrical smooth glide across center flat seam to P3 (P8 cleanly out of frame!)
    camPos: [1.68, 3.84, 0.92],
    camTarget: [1.72, 2.18, -3.76],
    fov: 60,
  },
  {
    id: 's2-proj-p4',
    progress: 0.315,
    sceneId: 1,
    projFocus: 'p4',
    // Over-the-shoulder POV behind P4 closing the 180° curved arc on the right wing
    camPos: [1.45, 4.12, 1.55],
    camTarget: [3.55, 2.28, -2.55],
    fov: 60,
  },
  {
    id: 's3-p5-approach',
    progress: 0.382,
    sceneId: 2,
    projFocus: 'all',
    // Sweeping elevated crane descent showcasing the 4 converging maquette beams (P5–P8) pouring down onto the 3 towers!
    camPos: [3.25, 3.68, 4.20],
    camTarget: [0.0, 1.38, 1.45],
    fov: 54,
  },
  {
    id: 's3-p5-downward-pov',
    progress: 0.435,
    sceneId: 2,
    projFocus: 'all',
    // Elevated 3/4 architectural hero composition: reveals 4-face projection cones, glowing city light trails & clean dark right margin for copy
    camPos: [-2.75, 3.38, 5.05],
    camTarget: [0.22, 1.24, 1.45],
    fov: 52,
  },
  {
    id: 's4-gallery-hold-start',
    progress: 0.490,
    sceneId: 3,
    projFocus: 'all',
    // Intimate Steadicam arrival squarely behind the GL Touch Control Desk framing all 4 cards + maquette + 180° wall
    camPos: [-7.42, 1.76, 7.02],
    camTarget: [-3.55, 0.62, 0.12],
    fov: 58,
  },
  {
    id: 's4-gallery-seating',
    progress: 0.520,
    sceneId: 3,
    projFocus: 'all',
    // Zero-drift hold plateau behind GL Kiosk for effortless reading & clicking
    camPos: [-7.42, 1.76, 7.02],
    camTarget: [-3.55, 0.62, 0.12],
    fov: 58,
  },
  {
    id: 's4-to-s5-plaza-sweep',
    progress: 0.555,
    sceneId: 4,
    projFocus: 'all',
    // Turn directly toward the open Right-Wall Control Door — door swings cleanly South so dark studio & glowing monitors invite you in!
    camPos: [4.45, 1.72, 1.35],
    camTarget: [10.40, 1.32, 0.15],
    fov: 50,
  },
  {
    id: 's5-tech-door-approach',
    progress: 0.592,
    sceneId: 4,
    projFocus: 'all',
    // Glide straight through the unobstructed Right-Wall doorway directly into the Dark Acoustic Control Studio
    camPos: [8.15, 1.54, 0.32],
    camTarget: [12.85, 1.14, -0.42],
    fov: 48,
  },
  {
    id: 's5-workstation',
    progress: 0.642,
    sceneId: 4,
    projFocus: 'all',
    camPos: [10.48, 1.40, -0.45],
    camTarget: [13.03, 1.08, -0.45],
    fov: 48,
  },
  {
    id: 's5-workstation-hold',
    progress: 0.672,
    sceneId: 4,
    projFocus: 'all',
    camPos: [10.48, 1.40, -0.45],
    camTarget: [13.03, 1.08, -0.45],
    fov: 48,
  },
  {
    id: 's6-tech-exit',
    progress: 0.718,
    sceneId: 5,
    projFocus: 'all',
    // Step cleanly back out the Right-Wall Control Door turning South toward the Immersive 360° portal!
    camPos: [7.45, 1.68, 0.85],
    camTarget: [6.40, 1.68, 4.10],
    fov: 52,
  },
  {
    id: 's6-maquette-portal-view',
    progress: 0.758,
    sceneId: 5,
    projFocus: 'all',
    // Emerge beside the maquette turning squarely toward the Walnut Double Portal Door into Immersive 360°
    camPos: [4.20, 1.76, 5.10],
    camTarget: [11.60, 1.68, 5.40],
    fov: 52,
  },
  {
    id: 's6-corridor-glide',
    progress: 0.802,
    sceneId: 5,
    projFocus: 'all',
    // Centered Steadicam push-in straight down the exact Z = 5.40 centerline of the Smoked-Oak Light-Trap Corridor
    camPos: [10.35, 1.68, 5.40],
    camTarget: [16.50, 1.70, 5.40],
    fov: 56,
  },
  {
    id: 's6-immersive-cube',
    progress: 0.848,
    sceneId: 5,
    projFocus: 'all',
    // Center-standing 360° emotional climax inside the 8×8m cube facing the glowing midnight aurora skyline & mirror water floor
    camPos: [15.40, 1.68, 5.40],
    camTarget: [18.20, 1.66, 2.60],
    fov: 66,
  },
  {
    id: 's6-immersive-ust-rig',
    progress: 0.888,
    sceneId: 5,
    projFocus: 'all',
    // Smooth upward tilt showcasing all 5 radial UST ceiling projectors & 3D tubular box-truss rig
    camPos: [15.40, 1.56, 5.40],
    camTarget: [16.50, 3.72, 4.30],
    fov: 66,
  },
  {
    id: 's6-return-west-door',
    progress: 0.922,
    sceneId: 5,
    projFocus: 'all',
    // Straight centerline exit out of the 8×8m cube back into the Smoked-Oak Corridor (zero wall clipping!)
    camPos: [11.65, 1.68, 5.40],
    camTarget: [7.20, 1.68, 5.40],
    fov: 54,
  },
  {
    id: 's7-return-corridor',
    progress: 0.955,
    sceneId: 6,
    projFocus: 'all',
    // Emerge cleanly back into Room A at Z = 5.40 before sweeping smoothly to the closing crane finale
    camPos: [7.10, 1.78, 5.40],
    camTarget: [0.45, 1.90, 0.40],
    fov: 52,
  },
  {
    id: 's7-closing-finale',
    progress: 1.0,
    sceneId: 6,
    projFocus: 'all',
    // Full-circle asymmetric closing crane composition balancing the 180° screen & 3D maquette against the right-side Contact panel
    camPos: [-0.95, 2.46, 8.52],
    camTarget: [0.95, 1.88, -3.0],
    fov: 48,
  },
]

export const PROJECTOR_FOCUS_PROGRESS: Record<ProjectorFocusTarget, number> = {
  all: 0.095,
  p1: 0.15,
  p2: 0.205,
  p3: 0.26,
  p4: 0.315,
}

export interface EditorialSpecMetric {
  value: string
  label: string
}

export interface ProjectorEditorialCallout {
  side: 'left' | 'right'
  eyebrow: string
  title: string
  summary: string
  metrics: EditorialSpecMetric[]
}

export const PROJECTOR_EDITORIAL_CALLOUTS: Record<ProjectorFocusTarget, ProjectorEditorialCallout> = {
  all: {
    side: 'left',
    eyebrow: '02 / 07 — HỆ 13 MÁY CHIẾU LASER ĐỒNG BỘ',
    title: 'Hệ 13 Máy Chiếu Laser\nToàn Cảnh & Sa Bàn 3D',
    summary:
      'Toàn tổ hợp vận hành 13 máy chiếu Laser đồng bộ: 4 máy chiếu vách 180° (P1–P4) ghép biên 15%, 4 máy chiếu sa bàn 3D (P5–P8) phủ đủ 4 mặt đứng và 5 máy chiếu UST trong Phòng Immersive 360°.',
    metrics: [
      { value: '4× Vách', label: 'P1–P4 · 180°' },
      { value: '4× Sa bàn', label: 'P5–P8 · 4 mặt' },
      { value: '5× Immersive', label: 'UST · 360°' },
    ],
  },
  p1: {
    side: 'right',
    eyebrow: 'P1 / 04 — VÙNG 45° CÁNH TRÁI',
    title: 'Máy Chiếu Cánh Trái & Góc Bo Cong',
    summary:
      'Máy chiếu P1 đảm nhiệm cánh trái và đoạn chuyển tiếp bo cong của vách chiếu. Thiết bị dùng ống kính chiếu gần (TR 0.4–0.8) để khách đứng sát tương tác không tạo bóng đổ.',
    metrics: [
      { value: '45°–55°', label: 'góc phủ trái' },
      { value: 'TR 0.71', label: 'ống kính chiếu gần' },
      { value: '15% → P2', label: 'chồng mí mềm' },
    ],
  },
  p2: {
    side: 'right',
    eyebrow: 'P2 / 04 — VÙNG PHẲNG GIỮA TRÁI',
    title: 'Máy Chiếu Trung Tâm Trái',
    summary:
      'Máy chiếu P2 phủ nửa trái của vùng màn phẳng trung tâm và chồng mí hai biên sang P1 cùng P3. Tính năng Black Level Compensation giữ nền tối đồng nhất, không lộ dải xám dọc.',
    metrics: [
      { value: 'Mặt phẳng', label: 'vùng giữa trái' },
      { value: 'Gamma 2.2', label: 'đường cong sáng' },
      { value: 'P1 ↔ P3', label: 'chồng mí 2 biên' },
    ],
  },
  p3: {
    side: 'left',
    eyebrow: 'P3 / 04 — VÙNG PHẲNG GIỮA PHẢI',
    title: 'Máy Chiếu Trung Tâm Phải',
    summary:
      'Máy chiếu P3 phủ nửa phải của vùng màn phẳng trung tâm và phối hợp ghép biên cùng P2 và P4. Hệ thống cân chỉnh RGB Gain/Offset cùng lưới Test Card giúp điểm ảnh khớp tuyệt đối.',
    metrics: [
      { value: 'WUXGA', label: '1920×1200 sắc nét' },
      { value: 'RGB Gain', label: 'cân bằng trắng' },
      { value: 'P2 ↔ P4', label: 'chồng mí 2 biên' },
    ],
  },
  p4: {
    side: 'left',
    eyebrow: 'P4 / 04 — VÙNG 45° CÁNH PHẢI',
    title: 'Máy Chiếu Cánh Phải & Khép Trọn 180°',
    summary:
      'Máy chiếu P4 phủ góc bo cong phải và cánh tường mở rộng, ghép biên liền mạch cùng P3 để khép kín trường nhìn toàn cảnh 14.1m bao trọn tầm mắt người xem.',
    metrics: [
      { value: '45°–55°', label: 'góc phủ phải' },
      { value: '14.1m', label: 'tổng cung 180°' },
      { value: '0 đường cắt', label: 'liền mạch 100%' },
    ],
  },
}

export interface SceneChapterSpec {
  id: number
  indexLabel: string
  shortLabel: string
  category: string
  title: string
  editorialSide: 'left' | 'right'
  editorialTitle: string
  editorialSummary: string
  editorialMetrics: EditorialSpecMetric[]
  description: string
  metaLine: string[]
  jumpProgress: number
  camPos: [number, number, number]
  camTarget: [number, number, number]
  fov: number
  defaultWallMode: WallContentMode
  defaultMaquetteMode: MaquetteContentMode
  defaultShowBeams: boolean
  defaultShowFootprints: boolean
  defaultEdgeBlend: boolean
  defaultShowSensors: boolean
}

export const SCENE_CHAPTERS: SceneChapterSpec[] = [
  {
    id: 0,
    indexLabel: '01',
    shortLabel: 'Tổng quan',
    category: 'PHÒNG PANORAMA 180° • SA BÀN 3D MAPPING & BỤC GHẾ 3 BẬC',
    title: 'Phòng Panorama 180° & Sa Bàn 3D Mapping',
    editorialSide: 'left',
    editorialTitle: 'Phòng Panorama 180°\n& Sa Bàn 3D Mapping',
    editorialSummary:
      'Phòng Panorama 180° kết nối đồng bộ vách chiếu toàn cảnh dài 14.1m liền mạch, sa bàn kiến trúc trắng nhám 3.76m × 2.21m chiếu đủ 4 mặt đứng và bục ghế xem phim 3 bậc trong không gian tối ưu quang học.',
    editorialMetrics: [
      { value: '14.1m', label: 'cung chiếu 180°' },
      { value: '13× Laser', label: '4 vách · 4 sa bàn · 5 Immersive' },
      { value: '3.76×2.21m', label: 'sa bàn vật lý' },
    ],
    description:
      'Góc nhìn từ bục ghế xem phim 3 bậc nhìn thẳng qua sa bàn vật lý trắng nhám hướng về vách chiếu 180° liền mạch, kết nối trực tiếp ngay bên tường phải với Phòng Điều Khiển Trung Tâm và Phòng Immersive 360°.',
    metaLine: ['Vách chiếu 180° dài 14.1m', 'Sa bàn 3.76m × 2.21m (4 máy P5–P8)', 'Bục ghế 3 bậc (42 ghế)'],
    jumpProgress: 0.0,
    camPos: [0.0, 2.58, 8.55],
    camTarget: [0.0, 1.98, -3.0],
    fov: 50,
    defaultWallMode: 'real_video',
    defaultMaquetteMode: 'lit_city',
    defaultShowBeams: false,
    defaultShowFootprints: false,
    defaultEdgeBlend: true,
    defaultShowSensors: false,
  },
  {
    id: 1,
    indexLabel: '02',
    shortLabel: 'Hệ 13 Máy',
    category: 'HỆ 13 MÁY CHIẾU LASER • 4 VÁCH 180° · 4 SA BÀN 3D · 5 IMMERSIVE 360°',
    title: 'Hệ 13 Máy Chiếu Laser (4 Vách 180° · 4 Sa Bàn 3D · 5 Immersive 360°)',
    editorialSide: 'left',
    editorialTitle: 'Hệ 13 Máy Chiếu Laser\nToàn Cảnh & Sa Bàn 3D',
    editorialSummary:
      'Toàn tổ hợp vận hành 13 máy chiếu Laser đồng bộ: 4 máy chiếu vách 180° (P1–P4) ghép biên 15%, 4 máy chiếu sa bàn 3D (P5–P8) phủ đủ 4 mặt đứng và 5 máy chiếu UST trong Phòng Immersive 360°.',
    editorialMetrics: [
      { value: '4× Vách', label: 'P1–P4 · 180°' },
      { value: '4× Sa bàn', label: 'P5–P8 · 4 mặt' },
      { value: '5× Immersive', label: 'UST · 360°' },
    ],
    description:
      'Hệ thống gồm 4 máy chiếu vách P1–P4 ghép biên 15% cho màn hình 180°, 4 máy chiếu nghiêng P5–P8 phủ đủ 4 mặt đứng sa bàn 3D và 5 máy chiếu UST trong Phòng Immersive 360°.',
    metaLine: ['4 máy chiếu vách 180° (P1–P4)', '4 máy chiếu sa bàn 3D (P5–P8)', '5 máy chiếu UST Immersive 360°'],
    jumpProgress: 0.095,
    camPos: [0.0, 2.72, 4.48],
    camTarget: [0.0, 3.00, -2.25],
    fov: 62,
    defaultWallMode: 'panorama',
    defaultMaquetteMode: 'lit_city',
    defaultShowBeams: true,
    defaultShowFootprints: true,
    defaultEdgeBlend: true,
    defaultShowSensors: false,
  },
  {
    id: 2,
    indexLabel: '03',
    shortLabel: 'Sa bàn',
    category: '4 MÁY CHIẾU SA BÀN P5–P8 • CHIẾU ĐỦ 4 MẶT ĐỨNG TÒA NHÀ',
    title: 'Cụm 4 Máy Chiếu Sa Bàn (P5–P8) Phủ Đủ 4 Mặt Đứng & Đỉnh Tháp',
    editorialSide: 'right',
    editorialTitle: 'Cụm 4 Máy Chiếu Sa Bàn\nPhủ Đủ 4 Mặt Đứng',
    editorialSummary:
      'Hệ thống bố trí bốn máy chiếu Laser treo trần ở cao độ 4.32m đặt nghiêng bốn hướng (P5 Trước, P6 Trái, P7 Phải, P8 Sau) để ánh sáng phủ sắc nét cả bốn mặt đứng của ba tòa tháp mà không bị bóng đổ khuất góc.',
    editorialMetrics: [
      { value: '4× Laser', label: 'P5–P8 bốn hướng' },
      { value: '360°', label: 'phủ đủ 4 mặt đứng' },
      { value: 'Matte', label: 'chống lóa hotspot' },
    ],
    description:
      'Sa bàn vật lý trắng nhám kích thước 3.76m × 2.21m (cao độ mặt bàn 0.56m) nhận ánh xạ 3D đồng bộ từ 4 máy chiếu đặt nghiêng P5–P8, giúp mặt đứng cửa sổ và đỉnh của 3 tòa tháp luôn rõ nét từ mọi góc nhìn.',
    metaLine: ['4 máy chiếu 4 hướng P5–P8', 'Phủ rõ 4 mặt đứng tòa nhà', 'MadMapper 3D Calibration'],
    jumpProgress: 0.435,
    camPos: [0.0, 3.35, 5.25],
    camTarget: [0.0, 1.42, 1.45],
    fov: 54,
    defaultWallMode: 'panorama',
    defaultMaquetteMode: 'lit_city',
    defaultShowBeams: true,
    defaultShowFootprints: false,
    defaultEdgeBlend: true,
    defaultShowSensors: false,
  },
  {
    id: 3,
    indexLabel: '04',
    shortLabel: 'Gallery',
    category: 'TRẠM GALLERY (GL) • BỤC GHẾ 3 BẬC • 2 LOA GÓC & 2× CẢM BIẾN',
    title: 'Trạm Gallery Sát Tường, Bục Ghế 3 Bậc & Cảm Biến Kép 180°',
    editorialSide: 'right',
    editorialTitle: 'Trạm Gallery, Bục Ghế\n& Cảm Biến Kép 180°',
    editorialSummary:
      'Khách tham quan chuyển cảnh toàn phòng ngay tại Trạm Gallery đặt sát tường trái hoặc chạm trực tiếp lên vách chiếu 180° nhờ hai cảm biến LiDAR 90°+90° truyền tọa độ OSC/TUIO tức thì.',
    editorialMetrics: [
      { value: '2× 90°', label: 'LiDAR cảm ứng vách' },
      { value: '3 bậc · 42 ghế', label: 'bục ngồi công thái học' },
      { value: '5.1 Vòm', label: '2 loa góc trần sau' },
    ],
    description:
      'Khu khán giả gồm bục ghế xem phim 3 bậc công thái học (42 ghế có bậc để chân), hai loa vệ tinh treo cao ở hai góc trần phía sau và Trạm Gallery cảm ứng sát tường trái điều khiển đồng bộ sa bàn cùng vách 180°.',
    metaLine: ['Trạm Gallery cảm ứng sát tường', 'Bục ghế 3 bậc công thái học', 'Khoanh sáng tiện ích & Video 30s'],
    jumpProgress: 0.50,
    camPos: [-7.48, 1.82, 7.12],
    camTarget: [-3.85, 0.56, 0.10],
    fov: 60,
    defaultWallMode: 'amenities',
    defaultMaquetteMode: 'lit_city',
    defaultShowBeams: false,
    defaultShowFootprints: false,
    defaultEdgeBlend: true,
    defaultShowSensors: false,
  },
  {
    id: 4,
    indexLabel: '05',
    shortLabel: 'Điều khiển',
    category: 'PHÒNG ĐIỀU KHIỂN TRUNG TÂM NGAY CỬA TƯỜNG PHẢI • RESOLUME + MADMAPPER',
    title: 'Phòng Điều Khiển Trung Tâm: Resolume Arena, MadMapper & DSP',
    editorialSide: 'left',
    editorialTitle: 'Phòng Điều Khiển Trung Tâm\nResolume & MadMapper',
    editorialSummary:
      'Bước trực tiếp qua cửa kỹ thuật trên tường phải là vào ngay Phòng Điều Khiển Trung Tâm cách âm (không qua hành lang dài), nơi vận hành đồng bộ đủ 13 máy chiếu Laser cho cả Phòng Panorama 180° và Phòng Immersive 360°.',
    editorialMetrics: [
      { value: '13× Laser', label: '4 vách · 4 sa bàn · 5 Immersive' },
      { value: 'Arena + MM', label: 'Spout / NDI đồng bộ' },
      { value: 'DSP 5.1', label: 'âm thanh đa hướng' },
    ],
    description:
      'Phòng Điều Khiển Trung Tâm bố trí gọn ngay sau cửa kỹ thuật bên tường phải để kỹ thuật viên bước vào thao tác trực tiếp trên Resolume Arena, MadMapper, bàn trộn DSP 5.1 và tủ AV Rack.',
    metaLine: ['Bước qua cửa phải vào thẳng phòng', 'Resolume Arena + MadMapper', 'Điều phối đủ 13 máy chiếu & DSP 5.1'],
    jumpProgress: 0.642,
    camPos: [10.48, 1.40, -0.45],
    camTarget: [13.03, 1.08, -0.45],
    fov: 48,
    defaultWallMode: 'panorama',
    defaultMaquetteMode: 'lit_city',
    defaultShowBeams: true,
    defaultShowFootprints: false,
    defaultEdgeBlend: true,
    defaultShowSensors: false,
  },
  {
    id: 5,
    indexLabel: '06',
    shortLabel: 'Immersive',
    category: 'PHÒNG IMMERSIVE 360° • KHỐI 4 TƯỜNG & SÀN TƯƠNG TÁC (5× UST)',
    title: 'Phòng Immersive 360° — 5 Máy Chiếu UST (4 Tường & Sàn Tương Tác)',
    editorialSide: 'left',
    editorialTitle: 'Phòng Immersive 360°\n4 Tường & Sàn Tương Tác',
    editorialSummary:
      'Khối lập phương 8.0m × 8.0m tách riêng nội dung 4 tường toàn cảnh 360° và mặt sàn nước tương tác theo chuẩn Showroom Immersive thực tế, kết hợp chế độ Nhà mẫu 360° tự tính phối cảnh theo góc nhìn người đứng.',
    editorialMetrics: [
      { value: '8×8m', label: '4 tường + sàn' },
      { value: '5× UST', label: 'TR 0.34–0.47' },
      { value: '360°', label: 'kéo chuột nhìn quanh' },
    ],
    description:
      'Phòng Immersive 360° liên thông trực tiếp với Phòng Panorama 180° qua cửa đôi gỗ óc chó và hành lang chắn sáng 3.0m. Đứng tại tâm phòng, người xem có thể kéo chuột xoay nhìn 360° toàn bộ bốn mặt tường, dàn 5 máy chiếu UST trên trần và nhấp chạm mặt sàn tương tác.',
    metaLine: ['Đứng giữa phòng xoay nhìn 360°', '5× Máy chiếu UST (4 Tường + 1 Sàn)', '2× ToF sàn & 4× LiDAR tường'],
    jumpProgress: 0.85,
    camPos: [15.40, 1.68, 5.40],
    camTarget: [18.20, 1.72, 2.60],
    fov: 68,
    defaultWallMode: 'panorama',
    defaultMaquetteMode: 'lit_city',
    defaultShowBeams: true,
    defaultShowFootprints: false,
    defaultEdgeBlend: true,
    defaultShowSensors: false,
  },
  {
    id: 6,
    indexLabel: '07',
    shortLabel: 'Liên hệ',
    category: 'TƯ VẤN THIẾT KẾ & THI CÔNG PHÒNG CHIẾU TƯƠNG TÁC',
    title: 'Kết Thúc Hành Trình & Đăng Ký Tư Vấn Kỹ Thuật',
    editorialSide: 'left',
    editorialTitle: 'Triển Khai Không Gian\nTrình Chiếu Riêng',
    editorialSummary:
      'Đội ngũ kỹ thuật MoonGroup — Mapping Project đồng hành từ khâu khảo sát mặt bằng, tính toán quang học máy chiếu, hoàn thiện sa bàn trắng nhám đến lập trình Resolume Arena, MadMapper và hệ cảm biến tương tác.',
    editorialMetrics: [
      { value: '13× Laser', label: 'Panorama + Immersive' },
      { value: '180° + 360°', label: 'vách, sa bàn và sàn' },
      { value: 'Trọn gói', label: 'thiết kế & cân chỉnh' },
    ],
    description:
      'Camera quay trở lại góc nhìn toàn cảnh sảnh trình chiếu 180° và sa bàn trung tâm như màn hình khởi đầu, kết hợp biểu mẫu đăng ký tư vấn kỹ thuật cho dự án thực tế.',
    metaLine: ['Khảo sát & tính toán quang học', 'Thi công vách 180° & sa bàn 3D', 'Lập trình Resolume & MadMapper'],
    jumpProgress: 1.0,
    camPos: [-0.65, 2.60, 8.68],
    camTarget: [0.85, 1.96, -3.0],
    fov: 50,
    defaultWallMode: 'real_video',
    defaultMaquetteMode: 'lit_city',
    defaultShowBeams: false,
    defaultShowFootprints: false,
    defaultEdgeBlend: true,
    defaultShowSensors: false,
  },
]

export interface EquipmentHotspot {
  id: string
  code: string
  shortRole: string
  name: string
  category: string
  shortDesc: string
  systemRole: string
  deviceSpec: string
  accent: string
  pos3D: [number, number, number]
  connectTo: [number, number, number][]
  scenes: number[]
}

export const EQUIPMENT_HOTSPOTS: EquipmentHotspot[] = [
  {
    id: 'proj-1',
    code: 'P1',
    shortRole: '45° Trái · Overlap 15%',
    name: 'Máy chiếu (1) — Vùng 45° Trái',
    category: 'Laser Wall Projector',
    shortDesc:
      'Máy chiếu P1 đảm nhiệm khung chữ nhật cánh trái và góc bo cong trái của vách chiếu 180°, đồng thời hỗ trợ so sánh giữa ống kính chiếu gần (TR 0.6) và chiếu xa (TR 1.4).',
    systemRole:
      'Thiết bị chồng mí 15% sang máy P2 qua kỹ thuật Soft-Edge Blending và khóa đồng bộ nhiệt độ màu 6500K.',
    deviceSpec: 'Laser 20.000h • 4.000–6.000+ lm • WUXGA',
    accent: '#e0be85',
    pos3D: [-3.485, 4.26, -1.663],
    connectTo: [[-5.05, 2.05, -2.55]],
    scenes: [1],
  },
  {
    id: 'proj-2',
    code: 'P2',
    shortRole: 'Giữa Trái · Blend 2 biên',
    name: 'Máy chiếu (2) — Vùng Giữa Trái',
    category: 'Laser Wall Projector',
    shortDesc:
      'Máy chiếu P2 đảm nhiệm khung chữ nhật nửa trái của vùng màn phẳng trung tâm và chồng lấn 15% hai biên với P1 cùng P3.',
    systemRole:
      'Thiết bị giữ độ sắc nét chi tiết ở cự ly gần và áp dụng bù Black Level Compensation để xóa vệt xám trong cảnh tối.',
    deviceSpec: 'Laser 20.000h • WUXGA 1920×1200',
    accent: '#7dd3fc',
    pos3D: [-1.685, 4.26, -1.75],
    connectTo: [[-1.75, 2.05, -3.78]],
    scenes: [1],
  },
  {
    id: 'proj-3',
    code: 'P3',
    shortRole: 'Giữa Phải · Gamma 2.2',
    name: 'Máy chiếu (3) — Vùng Giữa Phải',
    category: 'Laser Wall Projector',
    shortDesc:
      'Máy chiếu P3 đảm nhiệm khung chữ nhật nửa phải của vùng màn phẳng trung tâm và chồng lấn 15% hai biên với P2 cùng P4.',
    systemRole:
      'Thiết bị cân chỉnh Gamma 2.2 và RGB Gain/Offset nhằm đồng nhất sắc trắng và thang xám trên toàn dải vách 180°.',
    deviceSpec: 'Laser 20.000h • WUXGA 1920×1200',
    accent: '#7dd3fc',
    pos3D: [1.685, 4.26, -1.75],
    connectTo: [[1.75, 2.05, -3.78]],
    scenes: [1],
  },
  {
    id: 'proj-4',
    code: 'P4',
    shortRole: '45° Phải · Khép 180°',
    name: 'Máy chiếu (4) — Vùng 45° Phải',
    category: 'Laser Wall Projector',
    shortDesc:
      'Máy chiếu P4 đảm nhiệm khung chữ nhật phủ góc bo cong phải và cánh tường phải, ghép biên 15% với máy P3.',
    systemRole:
      'Thiết bị hoàn thiện vách chiếu 180° dài 14.1m liền mạch và không để lộ đường cắt đen giữa các khung hình.',
    deviceSpec: 'Laser 20.000h • 4.000–6.000+ lm • WUXGA',
    accent: '#e0be85',
    pos3D: [3.485, 4.26, -1.663],
    connectTo: [[5.05, 2.05, -2.55]],
    scenes: [1],
  },
  {
    id: 'proj-5',
    code: 'P5',
    shortRole: 'Sa bàn · Mặt Trước',
    name: 'Máy chiếu Sa Bàn (5) — Mặt Trước (Hướng Ghế VIP)',
    category: 'Maquette 4-Face Laser Projector',
    shortDesc:
      'Máy chiếu P5 treo trần ở cao độ 4.32m phía trước sa bàn, chiếu góc nghiêng phủ sắc nét mặt tiền ba tòa tháp hướng về bục ghế xem phim.',
    systemRole:
      'Thiết bị phối hợp cùng P6, P7 và P8 để loại bỏ hoàn toàn vùng bóng khuất mặt đứng trên mô hình nhà cao tầng.',
    deviceSpec: 'Laser 360° Mount • WUXGA • Mặt Trước',
    accent: '#e0be85',
    pos3D: [0.0, 4.32, 3.55],
    connectTo: [[0.0, 1.25, 2.25]],
    scenes: [2],
  },
  {
    id: 'proj-6',
    code: 'P6',
    shortRole: 'Sa bàn · Mặt Trái',
    name: 'Máy chiếu Sa Bàn (6) — Mặt Hông Trái',
    category: 'Maquette 4-Face Laser Projector',
    shortDesc:
      'Máy chiếu P6 treo nghiêng bên trái sa bàn, chiếu phủ trọn mặt đứng phía Tây của ba tòa tháp và các khối đế đô thị.',
    systemRole:
      'Phần mềm MadMapper cân chỉnh 3D Calibration để P6 ghép mép góc vuông 90° liền mạch với P5 (Trước) và P8 (Sau).',
    deviceSpec: 'Laser 360° Mount • WUXGA • Mặt Trái',
    accent: '#7dd3fc',
    pos3D: [-3.45, 4.32, 1.45],
    connectTo: [[-1.25, 1.25, 1.45]],
    scenes: [2],
  },
  {
    id: 'proj-7',
    code: 'P7',
    shortRole: 'Sa bàn · Mặt Phải',
    name: 'Máy chiếu Sa Bàn (7) — Mặt Hông Phải',
    category: 'Maquette 4-Face Laser Projector',
    shortDesc:
      'Máy chiếu P7 treo nghiêng bên phải sa bàn, chiếu phủ trọn mặt đứng phía Đông của ba tòa tháp và cầu nối trên không.',
    systemRole:
      'Thiết bị bảo đảm khách tham quan khi đi vòng quanh sa bàn vẫn thấy rõ hiệu ứng cửa sổ và ánh sáng trên mọi mặt đứng.',
    deviceSpec: 'Laser 360° Mount • WUXGA • Mặt Phải',
    accent: '#7dd3fc',
    pos3D: [3.45, 4.32, 1.45],
    connectTo: [[1.25, 1.25, 1.45]],
    scenes: [2],
  },
  {
    id: 'proj-8',
    code: 'P8',
    shortRole: 'Sa bàn · Mặt Sau',
    name: 'Máy chiếu Sa Bàn (8) — Mặt Sau (Hướng Vách 180°)',
    category: 'Maquette 4-Face Laser Projector',
    shortDesc:
      'Máy chiếu P8 treo nghiêng phía sau sa bàn (giữa khoảng trống trước hàng máy vách), chiếu phủ trọn mặt lưng của ba tòa tháp.',
    systemRole:
      'Thiết bị hoàn thiện cấu hình 4 máy chiếu 4 hướng cho sa bàn, giúp triệt tiêu 100% điểm mù bóng đổ mặt đứng.',
    deviceSpec: 'Laser 360° Mount • WUXGA • Mặt Sau',
    accent: '#e0be85',
    pos3D: [0.0, 4.32, -0.55],
    connectTo: [[0.0, 1.25, 0.65]],
    scenes: [2],
  },
  {
    id: 'maquette',
    code: '3D',
    shortRole: 'Sa bàn trắng nhám 3.76m',
    name: 'Sa Bàn Vật Lý Trắng Nhám (3.76m × 2.21m)',
    category: 'Matte White Scale Model',
    shortDesc:
      'Sa bàn vật lý có mặt bằng 3.76m × 2.21m ở cao độ mặt bàn 0.56m, phủ sơn trắng nhám (matte white) chống lóa hotspot, gồm ba tòa tháp (cao tối đa 1.90m), cầu nối và khối đế đô thị.',
    systemRole:
      'Bề mặt sa bàn tiếp nhận đồng thời bốn kênh ánh xạ 3D từ P5, P6, P7 và P8; cao độ mặt bàn 0.56m giúp cả người đứng lẫn khán giả trên bục ghế 3 bậc đều quan sát trọn vẹn.',
    deviceSpec: 'Matte White • 3.76m × 2.21m × H 0.56m',
    accent: '#e0be85',
    pos3D: [0.0, 1.88, 1.45],
    connectTo: [
      [0.0, 4.32, 3.55],
      [-3.45, 4.32, 1.45],
      [3.45, 4.32, 1.45],
      [0.0, 4.32, -0.55],
    ],
    scenes: [2],
  },
  {
    id: 'workstation',
    code: 'WS',
    shortRole: 'Resolume + MadMapper',
    name: 'Phòng Điều Khiển Trung Tâm — Media Server (Resolume + MadMapper)',
    category: 'Compact Technical Control Room',
    shortDesc:
      'Phòng Điều Khiển Trung Tâm cách âm nằm trực tiếp ngay sau cửa kỹ thuật bên tường phải (bước qua cửa là tới bàn vận hành ngay), giúp ngăn tiếng ồn quạt và không để lọt ánh sáng màn hình ra sảnh trình chiếu.',
    systemRole:
      'Resolume Arena phát video đa lớp cho 4 máy chiếu vách 180° (P1–P4) và 5 máy UST Phòng Immersive 360°, đồng thời truyền tín hiệu thời gian thực qua Spout/NDI sang MadMapper để căn chỉnh 4 máy sa bàn P5–P8.',
    deviceSpec: 'Resolume Arena 7 + MadMapper 5.6 • 13× Laser Sync',
    accent: '#7dd3fc',
    pos3D: [13.03, 1.52, -0.45],
    connectTo: [
      [-3.485, 4.52, -1.663],
      [-1.685, 4.52, -1.75],
      [1.685, 4.52, -1.75],
      [3.485, 4.52, -1.663],
      [0.0, 4.32, 3.55],
    ],
    scenes: [4],
  },
  {
    id: 'audio-ctrl',
    code: 'AU',
    shortRole: 'DSP Âm thanh vòm 5.1',
    name: 'Bàn Trộn Âm Thanh DSP 5.1 & Hệ Loa Đa Hướng',
    category: 'Spatial Surround Audio',
    shortDesc:
      'Bàn trộn DSP đặt ngay trên bàn vận hành trong Phòng Điều Khiển Trung Tâm, điều phối cặp loa mảng treo cao hai góc tường trước, Subwoofer trung tâm và hai loa vệ tinh treo góc trần phía sau bục ghế.',
    systemRole:
      'Hệ thống âm thanh treo cao toàn bộ không chiếm diện tích sàn, tách hai lớp riêng biệt gồm lớp nền (Ambient/Narrative) và lớp hiệu ứng định hướng (Spatial SFX) phản hồi đúng vị trí khách chạm trên vách 180°.',
    deviceSpec: '5.1 / 7.1 Surround DSP • 2× Flown Front + 2× Rear Corner',
    accent: '#e0be85',
    pos3D: [12.80, 1.02, 0.48],
    connectTo: [
      [-8.16, 4.42, -1.15],
      [8.16, 4.42, -1.15],
      [-8.14, 4.48, 10.36],
      [8.14, 4.48, 10.36],
    ],
    scenes: [4],
  },
  {
    id: 'touch-kiosk',
    code: 'GL',
    shortRole: 'Trạm Gallery chuyển cảnh',
    name: 'Trạm Điều Khiển Gallery (Hướng Về Vách 180°)',
    category: 'Interactive Gallery Control',
    shortDesc:
      'Trạm điều khiển Gallery đặt sát mép tường trái cạnh bục ghế 3 bậc, xoay mặt màn hình cảm ứng về phía vách chiếu để người vận hành vừa chạm chọn vừa quan sát sa bàn và màn 180°.',
    systemRole:
      'Thiết bị cho phép khách chọn chủ đề, mốc thời gian hoặc phân khu để kích hoạt chuyển cảnh đồng bộ trên vách chiếu 180°, cụm sa bàn P5–P8 và hệ âm thanh vòm.',
    deviceSpec: 'Màn cảm ứng 32" • Hướng về vách 180°',
    accent: '#34d399',
    pos3D: [-7.05, 1.48, 5.55],
    connectTo: [
      [3.10, 1.12, -7.95],
      [0.0, 1.25, 1.45],
    ],
    scenes: [3],
  },
  {
    id: 'rear-speaker-l',
    code: 'RL',
    shortRole: 'Loa vòm góc trần trái',
    name: 'Loa Mini Góc Trần Trái (Trên Bục Ghế 3 Bậc)',
    category: 'High Corner Surround Mini Speaker',
    shortDesc:
      'Loa vệ tinh mini treo cao tại góc tường–trần phía sau trái (cao độ 4.48m), hướng chéo xuống phủ đều khu vực ngồi trên bục ghế 3 bậc.',
    systemRole:
      'Thiết bị tạo trường âm thanh vòm phía sau và phát hiệu ứng định hướng không gian đồng bộ với vách chiếu 180°.',
    deviceSpec: 'Treo góc tường–trần • Hệ vòm 5.1',
    accent: '#e0be85',
    pos3D: [-8.14, 4.48, 10.36],
    connectTo: [[0.0, 1.45, 8.85]],
    scenes: [3],
  },
  {
    id: 'rear-speaker-r',
    code: 'RR',
    shortRole: 'Loa vòm góc trần phải',
    name: 'Loa Mini Góc Trần Phải (Trên Bục Ghế 3 Bậc)',
    category: 'High Corner Surround Mini Speaker',
    shortDesc:
      'Loa vệ tinh mini treo đối xứng tại góc tường–trần phía sau phải (cao độ 4.48m) để bao phủ đồng đều toàn bộ dãy ghế xem phim.',
    systemRole:
      'Thiết bị phối hợp cùng loa góc trái RL hoàn thiện kênh âm thanh vòm phía sau cho cả 42 vị trí ngồi.',
    deviceSpec: 'Treo góc tường–trần • Hệ vòm 5.1',
    accent: '#e0be85',
    pos3D: [8.14, 4.48, 10.36],
    connectTo: [[0.0, 1.45, 8.85]],
    scenes: [3],
  },
  {
    id: 'lidar-left',
    code: 'S1',
    shortRole: 'LiDAR 90° Trái · OSC',
    name: 'Cảm Biến Vách (1) — Bao Phủ 90° Trái',
    category: 'Dual 180° Wall Sensor (Left 90°)',
    shortDesc:
      'Cảm biến LiDAR 2D / Depth IR gắn sát viền trên vách chiếu quét tạo mặt phẳng cảm ứng vô hình cách tường vài cm và không bị nhiễu bởi ánh sáng máy chiếu.',
    systemRole:
      'Thiết bị đảm nhiệm nửa trái 90° của vách 180°, gửi tọa độ (X, Y) về TouchDesigner hoặc Unity để gộp trục và xuất tín hiệu OSC/TUIO.',
    deviceSpec: 'LiDAR 2D (90° Trái) • TUIO/OSC',
    accent: '#34d399',
    pos3D: [-4.45, 4.08, -3.66],
    connectTo: [
      [-4.6, 2.0, -2.8],
      [-1.7, 2.0, -3.78],
    ],
    scenes: [3],
  },
  {
    id: 'lidar-right',
    code: 'S2',
    shortRole: 'LiDAR 90° Phải · OSC',
    name: 'Cảm Biến Vách (2) — Bao Phủ 90° Phải',
    category: 'Dual 180° Wall Sensor (Right 90°)',
    shortDesc:
      'Cảm biến S2 quét trọn nửa phải 90° của vách chiếu 180°, bảo đảm thao tác chạm tay hoặc di chuyển được nhận diện mượt mà không có điểm mù.',
    systemRole:
      'Thiết bị kết hợp cùng S1 tạo thành một hệ trục 180° thống nhất để kích hoạt sóng sáng, hiệu ứng hạt và âm thanh đúng loa phía phải.',
    deviceSpec: 'LiDAR 2D (90° Phải) • TUIO/OSC',
    accent: '#34d399',
    pos3D: [4.45, 4.08, -3.66],
    connectTo: [
      [1.7, 2.0, -3.78],
      [4.6, 2.0, -2.8],
    ],
    scenes: [3],
  },
]

// World offset of Room B (Immersive 5P) physically attached to the East end of the Light-Trap Corridor from Room A!
export const ROOM_B_OFFSET: [number, number, number] = [15.40, 0.0, 5.40]

export const IMMERSIVE_SUBVIEWS: Record<
  Exclude<ImmersiveSubView, 'scroll'>,
  { pos: [number, number, number]; tgt: [number, number, number]; fov: number }
> = {
  cube: {
    pos: [15.40, 1.68, 5.40],
    tgt: [18.20, 1.72, 2.60],
    fov: 68,
  },
  rig: {
    pos: [15.40, 1.56, 5.40],
    tgt: [16.50, 3.72, 4.30],
    fov: 68,
  },
  floor: {
    pos: [15.40, 1.78, 5.40],
    tgt: [17.40, 0.12, 3.40],
    fov: 68,
  },
}

export const IMMERSIVE_HOTSPOTS: EquipmentHotspot[] = [
  {
    id: 'imm-portal',
    code: '360°',
    shortRole: 'Cửa đôi & Hành lang Immersive',
    name: 'Cửa Kết Nối Sang Phòng Immersive 360° (Hành Lang Chắn Sáng)',
    category: 'Architectural Portal Corridor',
    shortDesc:
      'Hệ cửa đôi gỗ óc chó mở tự động dẫn qua hành lang chắn sáng dài 3.0m sang Phòng Immersive 360° với 5 máy chiếu UST.',
    systemRole:
      'Hành lang chắn toàn bộ ánh sáng hắt chéo giữa Phòng Panorama 180° và Phòng Immersive 360°, đồng thời cho phép khách di chuyển thông suốt.',
    deviceSpec: 'Cửa đôi gỗ óc chó • Hành lang chắn sáng 3.0m',
    accent: '#d4b07a',
    pos3D: [8.42, 2.35, 5.40],
    connectTo: [[11.40, 1.8, 5.40]],
    scenes: [5],
  },
  {
    id: 'imm-p1',
    code: 'B-P1',
    shortRole: 'UST Tường Bắc · TR 0.34',
    name: 'Immersive 360° — Máy chiếu UST (1) Tường Bắc',
    category: 'Wall UST Laser Projector',
    shortDesc:
      'Máy chiếu Laser ống kính siêu gần B-P1 gắn cạnh Bắc khung truss trần, phủ trọn vách Bắc 8.0m × 3.8m mà không gây bóng người đứng sát tường.',
    systemRole:
      'Thiết bị khớp góc vuông 90° liền mạch sang Tường Đông (B-P2) và Tường Tây (B-P4).',
    deviceSpec: 'Laser 6.500 lm • TR 0.34 UST • WUXGA',
    accent: '#7dd3fc',
    pos3D: [15.40, 3.84, 4.10],
    connectTo: [[15.40, 1.94, 1.42]],
    scenes: [5],
  },
  {
    id: 'imm-p2',
    code: 'B-P2',
    shortRole: 'UST Tường Đông · TR 0.34',
    name: 'Immersive 360° — Máy chiếu UST (2) Tường Đông',
    category: 'Wall UST Laser Projector',
    shortDesc:
      'Máy chiếu B-P2 đảm nhiệm toàn bộ mặt tường Đông dài 8.0m và được đồng bộ nhiệt độ màu 6500K cùng độ sáng với ba tường còn lại.',
    systemRole:
      'Thiết bị khớp góc 90° với Tường Bắc và Tường Nam, đồng thời căn khít chân tường với mặt sàn chiếu (B-P5).',
    deviceSpec: 'Laser 6.500 lm • TR 0.34 UST • WUXGA',
    accent: '#7dd3fc',
    pos3D: [16.70, 3.84, 5.40],
    connectTo: [[19.38, 1.94, 5.40]],
    scenes: [5],
  },
  {
    id: 'imm-p3',
    code: 'B-P3',
    shortRole: 'UST Tường Nam · TR 0.34',
    name: 'Immersive 360° — Máy chiếu UST (3) Tường Nam',
    category: 'Wall UST Laser Projector',
    shortDesc:
      'Máy chiếu B-P3 chiếu phủ trọn mặt tường Nam liền khối dài 8.0m nhận tín hiệu quang từ Phòng Điều Khiển Trung Tâm, giúp không gian 360° hoàn toàn liền mạch.',
    systemRole:
      'Thiết bị khép kín vòng hình ảnh 360° cùng ba vách tường còn lại.',
    deviceSpec: 'Laser 6.500 lm • TR 0.34 UST • WUXGA',
    accent: '#7dd3fc',
    pos3D: [15.40, 3.84, 6.70],
    connectTo: [[15.40, 1.94, 9.38]],
    scenes: [5],
  },
  {
    id: 'imm-p4',
    code: 'B-P4',
    shortRole: 'UST Tường Tây · Phủ cửa âm',
    name: 'Immersive 360° — Máy chiếu UST (4) Tường Tây',
    category: 'Wall UST Laser Projector',
    shortDesc:
      'Máy chiếu B-P4 phủ trọn mặt tường Tây dài 8.0m, bao gồm cánh cửa âm phẳng nối từ hành lang Phòng Panorama 180°.',
    systemRole:
      'Thiết bị giữ cả bốn vách tường 360° liên tục mà không xuất hiện khoảng tối tại vị trí cửa ra vào.',
    deviceSpec: 'Laser 6.500 lm • TR 0.34 UST • WUXGA',
    accent: '#7dd3fc',
    pos3D: [14.10, 3.84, 5.40],
    connectTo: [[11.42, 1.94, 5.40]],
    scenes: [5],
  },
  {
    id: 'imm-p5',
    code: 'B-P5',
    shortRole: 'UST Sàn 8×8m · 8.500 lm',
    name: 'Immersive 360° — Máy chiếu Sàn Chính Tâm (5)',
    category: 'Overhead Interactive Floor Projector',
    shortDesc:
      'Máy chiếu B-P5 gắn chính tâm trần dọi thẳng đứng xuống mặt sàn vinyl trắng nhám 8.0m × 8.0m với cường độ sáng 8.500 ANSI Lumens.',
    systemRole:
      'Thiết bị tạo mặt nước, gợn sóng và hiệu ứng bước chân đồng bộ với bốn mặt tường thông qua hai Camera chiều sâu IR/ToF.',
    deviceSpec: 'Laser 8.500 lm • 360° Mount • UST 0.47',
    accent: '#d4b07a',
    pos3D: [15.40, 3.98, 5.40],
    connectTo: [[15.40, 0.05, 5.40]],
    scenes: [5],
  },
  {
    id: 'imm-tof1',
    code: 'TOF',
    shortRole: 'Camera IR bắt bước chân sàn',
    name: 'Immersive 360° — 2× Camera Chiều Sâu IR / ToF',
    category: 'Floor Interactive Depth Tracking',
    shortDesc:
      'Hai cảm biến chiều sâu hồng ngoại lắp đối xứng trên khung truss trần quét toàn bộ diện tích sàn 8.0m × 8.0m.',
    systemRole:
      'Hệ thống cảm biến ghi nhận vị trí bước chân theo thời gian thực để tạo sóng ánh sáng và phản hồi âm thanh ngay dưới chân khách tham quan.',
    deviceSpec: 'Dual IR ToF Depth • 60 FPS • TUIO/OSC',
    accent: '#34d399',
    pos3D: [13.55, 3.96, 5.40],
    connectTo: [[13.9, 0.05, 6.2], [16.9, 0.05, 4.6]],
    scenes: [5],
  },
]

interface ExhibitionStore {
  bootCheckpoints: BootCheckpoints
  sceneReady: boolean
  currentWalkZone: RoomZone
  activeScene: number
  immersiveSubView: ImmersiveSubView
  immersiveTheme: ImmersiveTheme
  immersivePanoIndex: ImmersivePanoIndex
  immersiveProjectors: [boolean, boolean, boolean, boolean, boolean]
  immersiveBeams: boolean
  immersiveSensors: boolean
  immersiveRipplePos: [number, number]
  immersiveRippleId: number
  immersiveWallTouchUV: [number, number]
  immersiveWallTouchId: number
  activeProjectorFocus: ProjectorFocusTarget
  maquetteCamAngle: MaquetteCamAngle
  interactiveCamAngle: InteractiveCamAngle
  scrollProgress: number
  freeOrbit: boolean
  pointerLocked: boolean
  studioLight: boolean
  guideOpen: boolean
  activeGuideTab: GuideTab
  workstationZoom: WorkstationZoom
  wallMode: WallContentMode
  maquetteMode: MaquetteContentMode
  scene2Target: Scene2Target
  activeAmenityId: AmenityZoneId | null
  projectorLensType: ProjectorLensType
  activeProjectors: [boolean, boolean, boolean, boolean, boolean]
  maquetteFaceProjectors: [boolean, boolean, boolean, boolean]
  showBeams: boolean
  showFootprints: boolean
  edgeBlendActive: boolean
  showSensors: boolean
  showHotspots: boolean
  selectedHotspotId: string | null
  hoveredHotspotId: string | null

  lastSensorEvent: { type: SensorTriggerType; label: string; timestamp: number } | null
  lastTouchUV: [number, number]
  touchPulseId: number
  maquettePulseId: number
  sensorPulseId: number

  markBootCheckpoint: (key: keyof BootCheckpoints) => void
  setSceneReady: (ready: boolean) => void
  setCurrentWalkZone: (zone: RoomZone) => void
  setImmersiveSubView: (view: ImmersiveSubView) => void
  setImmersiveTheme: (theme: ImmersiveTheme) => void
  setImmersivePanoIndex: (idx: ImmersivePanoIndex) => void
  cycleImmersivePano: () => void
  toggleImmersiveProjector: (id: 1 | 2 | 3 | 4 | 5) => void
  toggleImmersiveBeams: () => void
  toggleImmersiveSensors: () => void
  triggerImmersiveFloorRipple: (nx: number, nz: number, label?: string) => void
  triggerImmersiveWallTouch: (u: number, v: number, wallLabel: string) => void
  setScrollScene: (progress: number, sceneIdx: number, projFocus: ProjectorFocusTarget) => void
  setMaquetteCamAngle: (angle: MaquetteCamAngle) => void
  setInteractiveCamAngle: (angle: InteractiveCamAngle) => void
  setFreeOrbit: (enabled: boolean) => void
  setPointerLocked: (locked: boolean) => void
  toggleStudioLight: () => void
  toggleGuideOpen: () => void
  setActiveGuideTab: (tab: GuideTab) => void
  setWorkstationZoom: (zoom: WorkstationZoom) => void
  setWallMode: (mode: WallContentMode) => void
  setMaquetteMode: (mode: MaquetteContentMode) => void
  setScene2Target: (target: Scene2Target) => void
  setActiveAmenity: (id: AmenityZoneId | null) => void
  selectKioskAction: (action: 'real_video' | 'art_2d' | 'amenities' | 'maquette') => void
  setProjectorLensType: (lens: ProjectorLensType) => void
  toggleProjector: (id: 1 | 2 | 3 | 4 | 5) => void
  toggleMaquetteFace: (faceIdx: 0 | 1 | 2 | 3) => void
  toggleBeams: () => void
  toggleFootprints: () => void
  toggleEdgeBlend: () => void
  toggleSensors: () => void
  toggleHotspots: () => void
  selectHotspot: (id: string | null) => void
  hoverHotspot: (id: string | null) => void
  triggerScreenTouch: (u: number, v: number) => void
  triggerSensorReaction: (type: SensorTriggerType) => void
  cycleMaquetteMode: () => void
}

export const useExhibitionStore = create<ExhibitionStore>((set) => ({
  bootCheckpoints: {
    roomAModel: false,
    roomBModel: false,
    videoReady: false,
    art2DReady: false,
    pano360Ready: false,
    shadersCompiled: false,
  },
  sceneReady: false,
  currentWalkZone: 'A',
  activeScene: 0,
  immersiveSubView: 'scroll',
  immersiveTheme: 'horizon360',
  immersivePanoIndex: 0,
  immersiveProjectors: [true, true, true, true, true],
  immersiveBeams: true,
  immersiveSensors: false,
  immersiveRipplePos: [0.0, 0.0],
  immersiveRippleId: 0,
  immersiveWallTouchUV: [0.5, 0.5],
  immersiveWallTouchId: 0,
  activeProjectorFocus: 'all',
  maquetteCamAngle: 'overhead_p5',
  interactiveCamAngle: 'gallery_seating',
  scrollProgress: 0,
  freeOrbit: false,
  pointerLocked: false,
  studioLight: true,
  guideOpen: false,
  activeGuideTab: 'overview',
  workstationZoom: 'dual',
  wallMode: 'real_video',
  maquetteMode: 'lit_city',
  scene2Target: 'wall',
  activeAmenityId: null,
  projectorLensType: 'short_throw',
  activeProjectors: [true, true, true, true, true],
  maquetteFaceProjectors: [true, true, true, true],
  showBeams: false,
  showFootprints: false,
  edgeBlendActive: true,
  showSensors: false,
  showHotspots: true,
  selectedHotspotId: null,
  hoveredHotspotId: null,

  lastSensorEvent: null,
  lastTouchUV: [0.5, 0.5],
  touchPulseId: 0,
  maquettePulseId: 0,
  sensorPulseId: 0,

  markBootCheckpoint: (key) =>
    set((state) => {
      if (state.bootCheckpoints[key]) return state
      return {
        bootCheckpoints: {
          ...state.bootCheckpoints,
          [key]: true,
        },
      }
    }),

  setSceneReady: (ready) =>
    set((state) => (state.sceneReady === ready ? state : { sceneReady: ready })),

  setCurrentWalkZone: (zone) =>
    set((state) => (state.currentWalkZone === zone ? state : { currentWalkZone: zone })),

  setImmersiveSubView: (view) =>
    set({
      immersiveSubView: view,
      immersiveBeams: view === 'rig' || view === 'cube' || view === 'scroll',
      immersiveSensors: view === 'floor',
      selectedHotspotId: null,
    }),

  setImmersiveTheme: (theme) => set({ immersiveTheme: theme }),

  setImmersivePanoIndex: (idx) =>
    set(() => {
      const spec = IMMERSIVE_PANO_SCENES[idx]
      return {
        immersiveTheme: 'panorama360',
        immersivePanoIndex: idx,
        lastSensorEvent: {
          type: 'touch',
          label: `Nhà mẫu 360° → Đang chiếu ${spec.label} (nhấp tường hoặc sàn để đổi góc)`,
          timestamp: Date.now(),
        },
      }
    }),

  cycleImmersivePano: () =>
    set((state) => {
      const nextIdx = ((state.immersivePanoIndex + 1) % IMMERSIVE_PANO_SCENES.length) as ImmersivePanoIndex
      const spec = IMMERSIVE_PANO_SCENES[nextIdx]
      return {
        immersiveTheme: 'panorama360',
        immersivePanoIndex: nextIdx,
        lastSensorEvent: {
          type: 'touch',
          label: `Tương tác 360° → Chuyển sang ${spec.label}`,
          timestamp: Date.now(),
        },
      }
    }),

  toggleImmersiveProjector: (id) =>
    set((state) => {
      const next = [...state.immersiveProjectors] as [boolean, boolean, boolean, boolean, boolean]
      next[id - 1] = !next[id - 1]
      return { immersiveProjectors: next }
    }),

  toggleImmersiveBeams: () => set((state) => ({ immersiveBeams: !state.immersiveBeams })),
  toggleImmersiveSensors: () => set((state) => ({ immersiveSensors: !state.immersiveSensors })),

  triggerImmersiveFloorRipple: (nx, nz, label) =>
    set((state) => ({
      immersiveRipplePos: [nx, nz],
      immersiveRippleId: state.immersiveRippleId + 1,
      lastSensorEvent: label
        ? { type: 'lidar', label, timestamp: Date.now() }
        : state.lastSensorEvent,
    })),

  triggerImmersiveWallTouch: (u, v, wallLabel) =>
    set((state) => ({
      immersiveWallTouchUV: [u, v],
      immersiveWallTouchId: state.immersiveWallTouchId + 1,
      lastSensorEvent: {
        type: 'touch',
        label: `LiDAR 2D (${wallLabel}) → Gửi tọa độ chạm OSC/TUIO tức thì`,
        timestamp: Date.now(),
      },
    })),

  setScrollScene: (progress, sceneIdx, projFocus) =>
    set((state) => {
      if (sceneIdx === state.activeScene) {
        if (projFocus === state.activeProjectorFocus) {
          return { scrollProgress: progress }
        }
        return { scrollProgress: progress, activeProjectorFocus: projFocus }
      }
      const ch = SCENE_CHAPTERS[sceneIdx]
      return {
        scrollProgress: progress,
        activeScene: sceneIdx,
        activeProjectorFocus: projFocus,
        currentWalkZone: sceneIdx === 5 ? 'B' : 'A',
        immersiveSubView: 'scroll',
        maquetteCamAngle: 'overhead_p5',
        interactiveCamAngle: 'gallery_seating',
        wallMode: ch.defaultWallMode,
        maquetteMode: ch.defaultMaquetteMode,
        showBeams: ch.defaultShowBeams,
        showFootprints: ch.defaultShowFootprints,
        edgeBlendActive: ch.defaultEdgeBlend,
        showSensors: ch.defaultShowSensors,
        workstationZoom: 'dual',
        scene2Target: 'wall',
        activeAmenityId: ch.defaultWallMode === 'amenities' ? 'plaza' : null,
        selectedHotspotId: null,
        lastSensorEvent: null,
        // Trigger a cinematic architectural light sweep across the 3 towers the moment Scene 03 (Sa bàn) arrives!
        maquettePulseId: sceneIdx === 2 ? state.maquettePulseId + 1 : state.maquettePulseId,
      }
    }),

  setMaquetteCamAngle: (angle) => set({ maquetteCamAngle: angle }),
  setInteractiveCamAngle: (angle) => set({ interactiveCamAngle: angle }),
  setFreeOrbit: (enabled) =>
    set((state) => ({
      freeOrbit: enabled,
      pointerLocked: enabled ? state.pointerLocked : false,
    })),
  setPointerLocked: (locked) => set({ pointerLocked: locked }),
  toggleStudioLight: () => set((state) => ({ studioLight: !state.studioLight })),
  toggleGuideOpen: () => set((state) => ({ guideOpen: !state.guideOpen })),
  setActiveGuideTab: (tab) => set({ activeGuideTab: tab }),
  setWorkstationZoom: (zoom) => set({ workstationZoom: zoom }),
  setWallMode: (mode) =>
    set((state) => ({
      wallMode: mode,
      activeAmenityId: mode === 'amenities' ? (state.activeAmenityId ?? 'plaza') : null,
    })),
  setScene2Target: (target) => set({ scene2Target: target }),
  setActiveAmenity: (id) =>
    set((state) => {
      if (!id) {
        return {
          activeAmenityId: null,
          wallMode: state.wallMode === 'amenities' ? 'panorama' : state.wallMode,
        }
      }
      const zone = AMENITY_ZONES.find((z) => z.id === id)
      return {
        activeAmenityId: id,
        wallMode: 'amenities',
        maquetteMode: 'lit_city',
        maquettePulseId: state.maquettePulseId + 1,
        lastSensorEvent: {
          type: 'touch',
          label: `Trạm GL → Khoanh sáng "${zone?.name ?? 'Tiện ích'}" trên sa bàn & mở ảnh trên vách 180°`,
          timestamp: Date.now(),
        },
      }
    }),
  selectKioskAction: (action) =>
    set((state) => {
      if (action === 'real_video') {
        return {
          wallMode: 'real_video',
          activeAmenityId: null,
          touchPulseId: state.touchPulseId + 1,
          lastSensorEvent: {
            type: 'touch',
            label: 'Trạm GL → Đang phát Video Thực tế 30s trên vách chiếu 180°',
            timestamp: Date.now(),
          },
        }
      }
      if (action === 'art_2d') {
        return {
          wallMode: 'art_2d',
          activeAmenityId: null,
          touchPulseId: state.touchPulseId + 1,
          lastSensorEvent: {
            type: 'touch',
            label: 'Trạm GL → Hiển thị Hình tĩnh 2D Nghệ thuật trên vách chiếu 180°',
            timestamp: Date.now(),
          },
        }
      }
      if (action === 'amenities') {
        const order: AmenityZoneId[] = ['plaza', 'park', 'clubhouse', 'promenade']
        const nextId = state.activeAmenityId
          ? order[(order.indexOf(state.activeAmenityId) + 1) % order.length]
          : 'plaza'
        const zone = AMENITY_ZONES.find((z) => z.id === nextId)
        return {
          wallMode: 'amenities',
          activeAmenityId: nextId,
          maquetteMode: 'lit_city',
          maquettePulseId: state.maquettePulseId + 1,
          lastSensorEvent: {
            type: 'touch',
            label: `Tiện ích xung quanh → Khoanh sáng "${zone?.name}" trên sa bàn & mở thư viện ảnh 180°`,
            timestamp: Date.now(),
          },
        }
      }
      const order: MaquetteContentMode[] = ['lit_city', 'laser_scan', 'smart_data']
      const nextMaq = order[(order.indexOf(state.maquetteMode) + 1) % order.length]
      const labels: Record<MaquetteContentMode, string> = {
        lit_city: 'Texture Kiến trúc 3D',
        laser_scan: 'Lưới Calib 4 Mặt',
        smart_data: 'Dữ liệu Phân khu',
      }
      return {
        maquetteMode: nextMaq,
        maquettePulseId: state.maquettePulseId + 1,
        lastSensorEvent: {
          type: 'touch',
          label: `Trạm GL → Chuyển Sa bàn 4 máy sang chế độ "${labels[nextMaq]}"`,
          timestamp: Date.now(),
        },
      }
    }),
  setProjectorLensType: (lens) => set({ projectorLensType: lens }),

  setMaquetteMode: (mode) =>
    set((state) => ({
      maquetteMode: mode,
      maquettePulseId: state.maquettePulseId + 1,
    })),

  toggleProjector: (id) =>
    set((state) => {
      const next = [...state.activeProjectors] as [boolean, boolean, boolean, boolean, boolean]
      next[id - 1] = !next[id - 1]
      if (id === 5) {
        const nextMaq = [...state.maquetteFaceProjectors] as [boolean, boolean, boolean, boolean]
        nextMaq[0] = next[4]
        return { activeProjectors: next, maquetteFaceProjectors: nextMaq }
      }
      return { activeProjectors: next }
    }),

  toggleMaquetteFace: (faceIdx) =>
    set((state) => {
      const nextMaq = [...state.maquetteFaceProjectors] as [boolean, boolean, boolean, boolean]
      nextMaq[faceIdx] = !nextMaq[faceIdx]
      const nextAct = [...state.activeProjectors] as [boolean, boolean, boolean, boolean, boolean]
      nextAct[4] = nextMaq.some(Boolean)
      return { maquetteFaceProjectors: nextMaq, activeProjectors: nextAct }
    }),

  toggleBeams: () => set((state) => ({ showBeams: !state.showBeams })),
  toggleFootprints: () => set((state) => ({ showFootprints: !state.showFootprints })),
  toggleEdgeBlend: () => set((state) => ({ edgeBlendActive: !state.edgeBlendActive })),
  toggleSensors: () => set((state) => ({ showSensors: !state.showSensors })),
  toggleHotspots: () => set((state) => ({ showHotspots: !state.showHotspots })),
  selectHotspot: (id) =>
    set((state) => ({
      selectedHotspotId: state.selectedHotspotId === id ? null : id,
    })),
  hoverHotspot: (id) => set({ hoveredHotspotId: id }),

  triggerScreenTouch: (u, v) =>
    set((state) => ({
      lastTouchUV: [u, v],
      touchPulseId: state.touchPulseId + 1,
      maquettePulseId: state.maquettePulseId + 1,
      sensorPulseId: state.sensorPulseId + 1,
      lastSensorEvent: {
        type: 'lidar',
        label:
          u < 0.5
            ? 'Cảm biến S1 (90° Trái) → Sóng chạm + Loa góc trái'
            : 'Cảm biến S2 (90° Phải) → Sóng chạm + Loa góc phải',
        timestamp: Date.now(),
      },
    })),

  triggerSensorReaction: (type) =>
    set((state) => {
      const labels: Record<SensorTriggerType, string> = {
        touch: 'Trạm Gallery (GL) → Đổi kịch bản đồng bộ Vách 180°, Sa bàn 3.9m & Âm thanh',
        lidar: '2× LiDAR 90°+90° → Gộp tọa độ TUIO/OSC phản hồi điểm chạm tức thì',
      }
      const nextWall: WallContentMode =
        type === 'touch'
          ? state.wallMode === 'panorama'
            ? 'sensor_fx'
            : 'panorama'
          : 'sensor_fx'
      const nextMaq: MaquetteContentMode =
        type === 'lidar'
          ? 'smart_data'
          : state.maquetteMode === 'lit_city'
            ? 'smart_data'
            : 'lit_city'

      return {
        wallMode: nextWall,
        maquetteMode: nextMaq,
        showSensors: true,
        lastTouchUV: [type === 'touch' ? 0.36 : 0.64, 0.52],
        touchPulseId: state.touchPulseId + 1,
        maquettePulseId: state.maquettePulseId + 1,
        sensorPulseId: state.sensorPulseId + 1,
        lastSensorEvent: {
          type,
          label: labels[type],
          timestamp: Date.now(),
        },
      }
    }),

  cycleMaquetteMode: () =>
    set((state) => {
      const order: MaquetteContentMode[] = ['lit_city', 'laser_scan', 'smart_data']
      const next = order[(order.indexOf(state.maquetteMode) + 1) % order.length]
      return {
        maquetteMode: next,
        maquettePulseId: state.maquettePulseId + 1,
      }
    }),
}))
