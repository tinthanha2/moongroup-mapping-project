export interface SetupStepItem {
  step: string
  title: string
  detail: string
  param: string
}

export interface FunctionBlock {
  role: string
  summary: string
}

export interface HardwareSpecRow {
  device: string
  model: string
  keySpec: string
}

export interface TechnicalTable {
  title: string
  subtitle?: string
  columns: string[]
  rows: string[][]
  placement: 'setup' | 'specs'
}

export interface ErrorCallout {
  code: string
  title: string
  cause: string
  fix: string
}

export interface SceneTechnicalGuide {
  sceneId: number
  diagramTitle: string
  diagramCaption: string
  functions: FunctionBlock[]
  setupSteps: SetupStepItem[]
  hardwareSpecs: HardwareSpecRow[]
  tables?: TechnicalTable[]
  errorCallouts?: ErrorCallout[]
}

export const SCENE_TECHNICAL_GUIDES: SceneTechnicalGuide[] = [
  {
    sceneId: 0,
    diagramTitle: 'Tổng Thể Giải Pháp Liên Thông: Phòng Panorama 180° & Sa Bàn 3D Mapping → Phòng Immersive 360°',
    diagramCaption:
      'Phòng Panorama 180° (17.0m × 16.0m × 5.25m) bố trí vách chiếu cong dài 14.1m liền mạch (4 máy P1–P4), sa bàn 3D Mapping trắng nhám 3.76m × 2.21m chiếu đủ 4 mặt đứng (4 máy P5–P8), bục ghế xem phim 3 bậc (42 ghế), Trạm Gallery sát tường trái, Phòng Điều Khiển Trung Tâm liền kề ngay sau cửa tường phải và Phòng Immersive 360° (5 máy UST).',
    functions: [
      {
        role: 'Vách Chiếu Toàn Cảnh 180° Liền Mạch (P1–P4)',
        summary:
          'Bốn máy chiếu Laser ghép nối bằng kỹ thuật Soft-Edge Blending phủ trọn góc nhìn 180° dài 14.1m, không để lộ đường cắt tối giữa các vùng chiếu.',
      },
      {
        role: 'Sa Bàn Vật Lý Trắng Nhám Chiếu 4 Hướng (P5–P8) & Trạm Gallery',
        summary:
          'Sa bàn sơn trắng nhám đặt ngay trung tâm sân khấu tiếp nhận ánh xạ 3D từ bốn máy chiếu đặt nghiêng P5–P8 để phủ rõ cả bốn mặt đứng tòa tháp. Trạm Gallery cảm ứng bên tường trái cho phép khách chọn chủ đề và chuyển cảnh đồng bộ toàn phòng.',
      },
      {
        role: 'Cảm Biến Kép 180°, Âm Thanh Vòm 5.1 & Kết Nối Sang Phòng Immersive 360°',
        summary:
          'Hai cảm biến chia đôi vách 180° (mỗi bộ 90°) ghi nhận thao tác chạm và chuyển động, phối hợp dàn loa vòm 5.1/7.1 phát âm thanh theo hướng tương tác. Cửa đôi gỗ óc chó bên tường phải mở vào hành lang chắn sáng 3.0m dẫn trực tiếp sang Phòng Immersive 360°.',
      },
    ],
    setupSteps: [
      {
        step: '01',
        title: 'Chốt cấu trúc máy chiếu toàn hệ thống (8 máy Panorama + 5 máy Immersive)',
        detail:
          'Phòng Panorama 180° gồm 4 máy chiếu vách cong (P1–P4) và 4 máy chiếu sa bàn 3D Mapping bốn hướng (P5–P8); nếu chỉ cần chiếu mặt bằng phẳng trên sa bàn thấp, chủ đầu tư có thể chọn phương án rút gọn 1 máy chiếu trần. Phòng Immersive 360° sử dụng 5 máy chiếu siêu gần UST (4 tường + 1 sàn), nâng tổng cấu hình đầy đủ lên 13 máy chiếu.',
        param: 'Panorama: 8 Máy • Immersive: 5 Máy',
      },
      {
        step: '02',
        title: 'Thi công vách chiếu 180° liền khối không khe nối',
        detail:
          'Vách chiếu có bề rộng phủ bì 13.02m (độ dài triển khai cung cong 14.1m, cao 3.92m), giữ phẳng hai vùng trung tâm để chống méo hình kiến trúc và bo cong mượt sang hai cánh bên. Toàn bộ bề mặt được bả phẳng và sơn màn chiếu nhám đồng nhất.',
        param: 'Khung 13.02m × 3.92m • Cung 14.1m',
      },
      {
        step: '03',
        title: 'Bố trí trục nhìn đối xứng và Phòng Điều Khiển Trung Tâm ngay cửa tường phải',
        detail:
          'Sa bàn 3D Mapping 3.76m × 2.21m (cao độ mặt bàn 0.56m) đặt thẳng trục giữa phòng để khán giả trên bục ghế 3 bậc quan sát rõ cả sa bàn lẫn màn chiếu. Phòng Điều Khiển Trung Tâm cách âm nằm liền kề ngay sau cửa kỹ thuật bên tường phải để kỹ thuật viên bước thẳng vào vận hành mà không qua hành lang dài.',
        param: 'Sảnh 17.0m × 16.0m × 5.25m',
      },
      {
        step: '04',
        title: 'Bố trí loa vòm 5.1 và hành lang chắn sáng sang Phòng Immersive 360°',
        detail:
          'Loa chính, Subwoofer trung tâm và hai loa mini treo góc trần phía sau tạo trường âm thanh bao phủ cả 42 vị trí ngồi. Hành lang chắn sáng dài 3.0m giữa Phòng Panorama 180° và Phòng Immersive 360° ngăn ánh sáng hắt chéo khi khách di chuyển giữa hai không gian.',
        param: 'Loa 5.1 • Hành lang 3.0m',
      },
    ],
    hardwareSpecs: [
      { device: 'Vách chiếu Panorama 180°', model: '4× Máy chiếu Laser chiếu gần (P1–P4)', keySpec: 'Mỗi máy 45°–55° • Chồng mí 15% • WUXGA' },
      { device: 'Sa bàn 3D Mapping 4 mặt', model: '4× Máy chiếu Laser xoay 360° (P5–P8)', keySpec: 'Đặt nghiêng 4 hướng • Phủ kín mặt đứng tháp' },
      { device: 'Trạm điều khiển Gallery', model: '1× Màn hình cảm ứng 32" sát tường', keySpec: 'Chọn chủ đề / Mốc thời gian / Tiện ích' },
      { device: 'Cảm biến tương tác vách', model: '2× Bộ cảm biến LiDAR 2D / Depth IR', keySpec: 'Chia đôi 180° (90° Trái + 90° Phải)' },
      { device: 'Phòng Immersive 360°', model: '5× Máy chiếu Laser UST + 2 ToF + 4 LiDAR', keySpec: 'Khối 8.0m × 8.0m × 4.22m • 4 Tường + 1 Sàn' },
    ],
    tables: [
      {
        title: 'Bảng Cơ Cấu Thiết Bị Toàn Hệ Thống (Panorama 180° & Immersive 360°)',
        subtitle: 'Cấu hình đầy đủ gồm 13 máy chiếu Laser điều phối từ một Phòng Điều Khiển Trung Tâm.',
        columns: ['Hạng mục', 'Số lượng', 'Vai trò kỹ thuật'],
        rows: [
          ['Vách chiếu Panorama 180°', '4 máy chiếu (P1–P4)', 'Mỗi máy phủ 45°–55° kèm biên chồng lấn 15% cho Edge Blending'],
          ['Sa bàn 3D Mapping 4 mặt', '4 máy chiếu (P5–P8)', 'Đặt nghiêng 4 hướng phủ rõ mặt đứng và đỉnh 3 tòa tháp'],
          ['Trạm Gallery & Bục ghế', '1 màn cảm ứng + 3 bậc ghế', 'Khách chọn kịch bản đồng bộ; 42 ghế công thái học có bậc để chân'],
          ['Cảm biến vách Panorama 180°', '2 bộ cảm biến (S1, S2)', 'Mỗi bộ quét 90° dọc vách 180° để bắt chạm không nhiễu sáng'],
          ['Phòng Immersive 360°', '5 máy UST + 2 ToF + 4 LiDAR', 'Phủ kín 4 mặt tường 8×8m và 1 mặt sàn tương tác theo bước chân'],
        ],
        placement: 'specs',
      },
    ],
  },
  {
    sceneId: 1,
    diagramTitle: 'Hệ 13 Máy Chiếu Laser: 4 Vách 180° (P1–P4) · 4 Sa Bàn 3D (P5–P8) · 5 Immersive 360°',
    diagramCaption:
      'Toàn bộ tổ hợp sử dụng 13 máy chiếu Laser đồng bộ (4 máy chiếu vách 180° P1–P4, 4 máy chiếu sa bàn 3D P5–P8 và 5 máy UST Phòng Immersive 360°). Riêng cụm 4 máy chiếu vách P1–P4 treo trần ở cao độ 4.52m phủ bốn khung chữ nhật 16:10 chồng lấn 15% sang máy kế bên.',
    functions: [
      {
        role: 'Máy Chiếu Gần Laser (Short-Throw TR 0.4–0.8)',
        summary:
          'Bốn máy chiếu đặt sát vách giúp hạn chế tối đa bóng người khi khách đứng chạm tay vào tường. Nguồn sáng Laser đạt tuổi thọ khoảng 20.000 giờ, bật tắt nhanh và giữ màu ổn định khi vận hành cả ngày.',
      },
      {
        role: 'Vùng Chồng Lấn Chữ Nhật 10%–20% (Overlap & Soft-Edge)',
        summary:
          'Các khung hình chữ nhật không đặt chạm mép nhau vì sẽ lộ đường cắt tối. Thay vào đó, hai khung kề nhau phải chồng biên từ 10% đến 20% (15%–20% tại góc bo cong) rồi làm mờ dần theo đường cong Gamma 2.2.',
      },
      {
        role: 'Cân Chỉnh Màu Đồng Nhất & Bù Mức Đen (Black Level)',
        summary:
          'Kỹ thuật viên tắt toàn bộ chế độ tự động (Dynamic Contrast, Auto Iris, Eco mode lệch nhau), lấy máy yếu nhất làm mốc độ sáng, khóa 6500K, Gamma 2.2, RGB Gain/Offset và bật Black Level Compensation để xóa dải xám dọc trong cảnh tối.',
      },
    ],
    setupSteps: [
      {
        step: '01',
        title: 'Lắp 4 máy chiếu Laser chiếu gần (TR 0.4–0.8) trên khung treo cứng vững',
        detail:
          'Kỹ thuật viên sử dụng giá treo trần chống rung ở cao độ 4.52m, đặt máy sát vách để giảm bóng người khi chạm tường và tắt toàn bộ Auto-Keystone hoặc Auto-Focus sẵn trên máy chiếu trước khi warp bằng phần mềm.',
        param: 'Laser 4.000–6.000+ lm • WUXGA',
      },
      {
        step: '02',
        title: 'Chồng mí khung chữ nhật 10%–20% và xuất lưới Test Card',
        detail:
          'Mỗi máy chiếu phủ khung hình chữ nhật đè sang máy kế bên khoảng 15% (15%–20% tại hai góc bo cong để đủ dư địa nắn thẳng mà không vỡ điểm ảnh). Kỹ thuật viên bật lưới Test Card để căn khớp từng giao điểm đường thẳng trên cả bốn máy.',
        param: 'Overlap 15% (10–20%) • Test Card',
      },
      {
        step: '03',
        title: 'Đồng bộ 5 thông số màu trước khi bật Edge Blending',
        detail:
          'Toàn bộ chế độ tương phản động và tự động điều sáng phải được tắt. Kỹ thuật viên hạ độ sáng ba máy mạnh về bằng máy yếu nhất, chốt nhiệt độ màu 6500K, Gamma 2.2 và cân chỉnh RGB Gain/Offset theo bảng trắng xám chuẩn.',
        param: '6500K • Gamma 2.2 • Uniform Lumen',
      },
      {
        step: '04',
        title: 'Kích hoạt Soft-Edge Blending và Black Level Compensation',
        detail:
          'Phần mềm tính toán đường cong suy giảm độ sáng tại ba dải chồng lấn, sau đó nâng nhẹ nền đen ở các vùng không chồng lấn bằng Black Level Compensation để xóa vệt xám dọc khi video chuyển sang cảnh tối.',
        param: 'Soft-Edge Gamma • Black Comp.',
      },
    ],
    hardwareSpecs: [
      { device: 'Nguồn sáng đề xuất', model: 'Laser Phosphor 360° Installation', keySpec: 'Tuổi thọ ~20.000h • Bật/tắt nhanh • Ít trôi màu' },
      { device: 'Ống kính vách tương tác', model: 'Short-Throw Lens (TR 0.4–0.8)', keySpec: 'Đặt sát vách • Chống bóng người khi chạm tường' },
      { device: 'Độ sáng & Phân giải', model: '4.000 – 6.000+ ANSI Lumens', keySpec: 'WUXGA (1920×1200) trở lên • Chữ sắc nét cự ly gần' },
      { device: 'Vùng ghép nối', model: '3 dải Overlap chữ nhật 15%', keySpec: '15%–20% ở góc cong • Soft-Edge + Black Comp' },
    ],
    errorCallouts: [
      {
        code: 'LỖI 01',
        title: 'Lộ vạch sáng hoặc vạch tối ngay mối ghép',
        cause: 'Đường cong suy giảm sáng (Gamma/Power của Soft Edge) chưa khớp với độ phản xạ thực tế của mặt tường.',
        fix: 'Kỹ thuật viên tinh chỉnh Gamma Soft-Edge quanh mức 2.2 và kiểm tra lại độ chuyển mượt trên nền thang xám 50%.',
      },
      {
        code: 'LỖI 02',
        title: 'Dải xám dọc sáng lên trong cảnh tối (Black Level Elevation)',
        cause: 'Máy chiếu vẫn phát một lượng ánh sáng nền mờ khi chiếu màu đen; tại vùng chồng lấn, hai lớp nền cộng lại tạo thành dải xám rõ.',
        fix: 'Hệ thống cần bật Black Level Compensation để nâng nhẹ vùng không chồng lấn ngang bằng vùng giao và dùng sơn màn tương phản cao.',
      },
      {
        code: 'LỖI 03',
        title: 'Bóng đôi hoặc mờ nét tại vùng chồng lấn (Ghosting)',
        cause: 'Khung treo trần bị rung theo thời gian hoặc lưới warp bị lệch dù chỉ vài điểm ảnh.',
        fix: 'Đội thi công gia cố giá treo cứng vững và tắt hoàn toàn tính năng Auto-Focus hoặc Keystone kỹ thuật số trên máy chiếu.',
      },
    ],
    tables: [
      {
        title: '5 Thông Số Cân Chỉnh Màu Sắc Đồng Bộ 4 Máy Chiếu',
        subtitle: 'Tắt toàn bộ Dynamic Contrast, Auto Iris và Eco mode lệch nhau trước khi thực hiện.',
        columns: ['Thông số', 'Cách thiết lập', 'Mục tiêu'],
        rows: [
          ['Độ sáng (Lumen)', 'Lấy máy yếu nhất làm mốc, hạ các máy còn lại xuống bằng', 'Tránh một góc phòng sáng gắt, góc khác bị tối'],
          ['Nhiệt độ màu', 'Chốt chung mức 6500K (cùng chế độ User/Standard)', 'Tránh hiện tượng một máy ám xanh, máy kế ám vàng'],
          ['Gamma', 'Đưa máy về cùng chuẩn 2.2 rồi tinh chỉnh Gamma Soft-Edge', 'Giữ độ chuyển sáng tại vùng overlap đều, không gắt'],
          ['RGB Gain/Offset', 'Chỉnh Gain (vùng sáng) và Offset (vùng tối) trên bảng xám', 'Đồng nhất sắc trắng và xám trung tính toàn dải 180°'],
          ['Đen nền (Black)', 'Bù Black Level ở vùng không chồng lấn bằng phần mềm', 'Xóa vệt xám dọc mối ghép khi video chiếu cảnh tối'],
        ],
        placement: 'setup',
      },
      {
        title: 'So Sánh Máy Chiếu Gần (Short-Throw) và Chiếu Xa Tiêu Chuẩn',
        columns: ['Tiêu chí', 'Chiếu gần / UST (TR 0.4–0.8)', 'Chiếu xa chuẩn (TR ≥ 1.2)'],
        rows: [
          ['Ưu điểm', 'Đặt sát tường, hạn chế tối đa bóng người khi chạm vách', 'Ít méo quang học ở rìa, dễ căn Edge-Blend phẳng và nét đều'],
          ['Hạn chế', 'Nhạy với tường gồ ghề; chi phí cao hơn ở cùng độ sáng', 'Dễ dính bóng khách tham quan nếu trần thấp hoặc đứng chắn tia'],
          ['Phù hợp với', 'Vách 180° có tương tác chạm tay trực tiếp hoặc phòng hẹp', 'Phòng rộng trần cao, chiếu góc xiên hoặc chiếu xuống sa bàn'],
        ],
        placement: 'specs',
      },
    ],
  },
  {
    sceneId: 2,
    diagramTitle: 'Kỹ Thuật Chiếu 4 Mặt Đứng Sa Bàn Trắng Nhám (P5–P8) & MadMapper 3D Calibration',
    diagramCaption:
      'Bốn máy chiếu Laser xoay 360° (P5 Trước, P6 Trái, P7 Phải, P8 Sau) treo trần ở cao độ 4.32m chiếu góc nghiêng xuống sa bàn trắng nhám 3.76m × 2.21m. Cách bố trí bốn hướng giúp ánh sáng bám sắc nét mọi mặt đứng của ba tòa tháp mà không bị bóng đổ khuất góc.',
    functions: [
      {
        role: 'Bề Mặt Sa Bàn Sơn Trắng Nhám (Matte White)',
        summary:
          'Toàn bộ mô hình sa bàn được sơn trắng nhám hoặc xám cực nhạt không bóng. Vật liệu nhám giúp ánh sáng tán xạ đều, tránh hiện tượng đốm lóa (hotspot) thường gặp trên bề mặt mica bóng hoặc sơn bóng.',
      },
      {
        role: 'Cụm 4 Máy Chiếu Đặt Nghiêng 4 Hướng (P5–P8)',
        summary:
          'Một máy chiếu dọi thẳng từ đỉnh xuống chỉ phù hợp cho bản đồ mặt bằng và dễ tạo bóng khuất ở các khối tháp cao tầng. Vì vậy, hệ thống bố trí bốn máy chiếu nghiêng từ bốn phía (Trước, Trái, Phải, Sau) để chiếu rõ cửa sổ và mặt đứng trên cả ba tòa tháp.',
      },
      {
        role: 'Căn Chỉnh 3D Surface Calibration Trên MadMapper',
        summary:
          'Kỹ thuật viên nạp trực tiếp file 3D đúng tỷ lệ (.obj hoặc .fbx) của sa bàn vào MadMapper, khớp ít nhất sáu điểm góc thực tế cho từng máy P5–P8 để ánh xạ UV chính xác từng khối nhà và tuyến giao thông.',
      },
    ],
    setupSteps: [
      {
        step: '01',
        title: 'Xử lý bề mặt sa bàn trắng nhám (Matte White) chống lóa',
        detail:
          'Đội thi công phun sơn lót trắng mờ có độ phản xạ khuếch tán đồng đều trên mặt bàn 3.76m × 2.21m, ba tòa tháp (đỉnh cao 1.90m) và các khối đế, sau đó kiểm tra dưới đèn chiếu để loại trừ hoàn toàn điểm chói gương.',
        param: 'Matte White • 3.76m × 2.21m',
      },
      {
        step: '02',
        title: 'Lắp 4 máy chiếu Laser xoay 360° đặt nghiêng 4 phía (P5–P8)',
        detail:
          'Bốn máy chiếu Laser hỗ trợ vận hành nghiêng 360° được treo đối xứng quanh sa bàn ở cao độ 4.32m (P5 Trước, P6 Trái, P7 Phải, P8 Sau) nhằm bao phủ trọn vẹn bốn mặt đứng và mái của cả ba tòa tháp.',
        param: '4× Laser 360° • Cao độ 4.32m',
      },
      {
        step: '03',
        title: 'Nạp file 3D (.obj/.fbx) và giải 3D Calibration trên MadMapper',
        detail:
          'Kỹ thuật viên đưa mô hình 3D gốc đúng tỷ lệ vào MadMapper và khớp các đỉnh góc thực tế cho từng máy chiếu P5–P8. Phần mềm tự tính góc đặt máy chiếu ảo để texture cửa sổ và ánh sáng bám chính xác từng cạnh nhà.',
        param: 'MadMapper 3D Calibration • UV',
      },
      {
        step: '04',
        title: 'Tạo mặt nạ (Masking) và ghép góc giao nhau giữa 4 máy',
        detail:
          'Các vùng chiếu giao nhau tại bốn góc tháp và mặt đường quảng trường được che mặt nạ mềm (Soft Mask) để tránh chồng sáng gấp đôi khi cả bốn máy P5–P8 cùng bật.',
        param: 'Soft Mask • Không chồng sáng góc',
      },
    ],
    hardwareSpecs: [
      { device: 'Cụm 4 máy chiếu sa bàn', model: '4× Laser Projector 360° Free-Mount (P5–P8)', keySpec: '4.000–6.000+ lm • WUXGA • Phủ đủ 4 mặt đứng' },
      { device: 'Bề mặt mô hình sa bàn', model: 'Sơn trắng nhám (Matte White)', keySpec: '3.76m × 2.21m • Cao bàn 0.56m • Đỉnh tháp 1.90m' },
      { device: 'Phần mềm căn chỉnh 3D', model: 'MadMapper 3D Surface Calibration', keySpec: 'Khớp file .OBJ/.FBX UV và tạo Soft Mask 4 hướng' },
      { device: 'Phương án mặt bằng gọn', model: 'Tùy chọn 1 máy chiếu trần (nếu không có tháp cao)', keySpec: 'Phù hợp sa bàn địa hình phẳng, bản đồ giao thông' },
    ],
  },
  {
    sceneId: 3,
    diagramTitle: 'Trạm Gallery (GL), Bục Ghế 3 Bậc (42 Ghế), 2 Loa Góc Trần & 2 Cảm Biến Vách (90°+90°)',
    diagramCaption:
      'Khu khán giả bố trí bục ghế xem phim 3 bậc công thái học có bậc để chân, hai loa mini treo cao tại hai góc trần sau, Trạm Gallery cảm ứng đặt sát mép tường trái, hai cảm biến vách S1/S2 và cửa đôi gỗ óc chó dẫn sang Phòng Immersive 360°.',
    functions: [
      {
        role: '2 Bộ Cảm Biến Vách Chia Đôi Dải 180° (S1 & S2)',
        summary:
          'Cảm biến S1 quét nửa trái 90° và S2 quét nửa phải 90°. Cảm biến LiDAR 2D tạo mặt phẳng laser vô hình cách tường vài cm không bị nhiễu ánh sáng chiếu, còn Camera chiều sâu (Depth/ToF/IR) nhận diện dáng người và cử chỉ vẫy tay từ xa trong không gian 3D.',
      },
      {
        role: 'Phần Mềm Trung Gian Gộp Trục & Giao Thức OSC / TUIO',
        summary:
          'TouchDesigner hoặc Unity gộp tọa độ (X, Y) từ cả hai cảm biến thành một hệ trục 180° liên tục rồi truyền sang Resolume Arena, MadMapper và DSP âm thanh qua giao thức OSC/TUIO.',
      },
      {
        role: 'Trạm Gallery Sát Tường, Bục Ghế 3 Bậc & Cửa Nối Phòng Immersive 360°',
        summary:
          'Khách thao tác chọn chủ đề tại Trạm Gallery mà vẫn giữ tầm nhìn trực diện ra sa bàn 3D Mapping và vách chiếu. Phía sau là bục ghế 3 bậc (42 ghế) có khoảng để chân rộng rãi, còn tường phải mở cửa đôi vào hành lang chắn sáng sang Phòng Immersive 360°.',
      },
    ],
    setupSteps: [
      {
        step: '01',
        title: 'Lắp 2 cảm biến vách S1 (90° Trái) và S2 (90° Phải)',
        detail:
          'Đội kỹ thuật gắn hai cụm LiDAR 2D sát mặt vách (cách bề mặt tường 2–5cm) để bắt chạm điểm chính xác, hoặc treo Camera chiều sâu Depth/ToF/IR từ trần chếch xuống vùng đứng trước vách để nhận diện chuyển động 3D.',
        param: '2× Sensors (90° Trái + 90° Phải)',
      },
      {
        step: '02',
        title: 'Hiệu chuẩn gộp tọa độ thành 1 hệ trục 180° thống nhất',
        detail:
          'Phần mềm trung gian (TouchDesigner hoặc Unity) căn chỉnh điểm tiếp giáp giữa S1 và S2 rồi chuẩn hóa tọa độ thành một dải 0.0 → 1.0 mượt mà khi khách vuốt tay ngang qua giữa phòng.',
        param: 'Unified 180° Axis • Calibration',
      },
      {
        step: '03',
        title: 'Truyền dữ liệu tọa độ qua giao thức OSC / TUIO',
        detail:
          'Hệ thống tracking gửi liên tục gói tin OSC/TUIO qua mạng LAN nội bộ tới Resolume Arena, MadMapper và bàn trộn DSP với độ trễ dưới 12ms.',
        param: 'OSC / TUIO UDP • < 12ms',
      },
      {
        step: '04',
        title: 'Đồng bộ phản hồi Hình ảnh, Sa bàn và Loa vòm định hướng',
        detail:
          'Khi khách chạm góc trái tường 180°, hiệu ứng sóng sáng bung đúng vị trí tay và loa phía trái phát âm thanh phản hồi; khi khách chọn chủ đề trên Trạm Gallery, cả vách chiếu, cụm sa bàn P5–P8 và âm thanh chuyển cảnh đồng bộ.',
        param: 'Visual + Maquette + Spatial SFX',
      },
    ],
    hardwareSpecs: [
      { device: 'Cảm biến chạm sát vách', model: '2× LiDAR 2D (mỗi bộ quét 90°–180°)', keySpec: 'Lưới laser sát tường vài cm • Không nhiễu ánh sáng chiếu' },
      { device: 'Cảm biến không gian 3D', model: 'Depth / ToF / IR Camera treo trần', keySpec: 'Nhận diện dáng người, bước chân và cử chỉ từ xa' },
      { device: 'Middleware gộp tọa độ', model: 'TouchDesigner / Unity Tracking', keySpec: 'Gộp 2 cảm biến thành 1 trục 180° • Xuất OSC/TUIO' },
      { device: 'Khu khán giả & điều khiển', model: 'Trạm Gallery 32" + Bục ghế 3 bậc (42 ghế)', keySpec: '2 loa góc trần sau (RL/RR) + Cửa đôi nối Immersive 360°' },
    ],
    tables: [
      {
        title: 'So Sánh 2 Công Nghệ Cảm Biến Cho Vách Tương Tác 180°',
        columns: ['Loại cảm biến', 'Vị trí lắp đặt', 'Ưu điểm và ứng dụng'],
        rows: [
          ['LiDAR 2D (Tia laser phẳng)', 'Gắn sát vách (mỗi bên 1 bộ quét 90°–180°)', 'Tạo mặt phẳng cảm ứng cách tường vài cm; đọc (X, Y) chính xác và không bị nhiễu ánh sáng chiếu'],
          ['Depth / ToF / IR Camera', 'Gắn từ trần chếch xuống vùng đứng trước vách', 'Nhận diện dáng người, bước chân và động tác vẫy tay từ xa trong không gian 3D'],
        ],
        placement: 'specs',
      },
    ],
  },
  {
    sceneId: 4,
    diagramTitle: 'Phòng Điều Khiển Trung Tâm: Resolume Arena + MadMapper (Spout/NDI) & DSP 5.1',
    diagramCaption:
      'Phòng Điều Khiển Trung Tâm cách âm đặt liền kề ngay sau cửa kỹ thuật bên tường phải (bước vào cửa là tới bàn vận hành ngay, không qua hành lang dài), chứa máy chủ Media Server, hai màn hình Resolume/MadMapper, bàn trộn DSP 5.1 và tủ AV Rack điều phối đủ 13 máy chiếu Laser.',
    functions: [
      {
        role: 'Resolume Arena — Bộ Phát Trung Tâm (Media Server 180°)',
        summary:
          'Resolume Arena phát video nhiều lớp theo thời gian thực, ghép bốn máy chiếu vách 180° qua Advanced Output, thiết lập Soft-Edge Blending, đồng bộ âm thanh timeline và nhận tín hiệu điều khiển OSC/MIDI/DMX.',
      },
      {
        role: 'MadMapper — Warping & 3D Surface Calibration Sa Bàn',
        summary:
          'MadMapper đảm nhiệm căn chỉnh hình học chính xác (Mesh Warp, Quad Warp và 3D Surface Calibration) để phủ texture khớp từng mặt đứng của sa bàn vật lý qua cụm bốn máy chiếu P5–P8.',
      },
      {
        role: 'Hệ Thống Âm Thanh Vòm 5.1 / 7.1 Tách 2 Lớp',
        summary:
          'Bàn trộn DSP tách riêng hai lớp âm thanh: lớp nền (Ambient/Narrative) chạy nhạc và thuyết minh theo kịch bản, còn lớp phản hồi tương tác (Spatial SFX) phát đúng hướng loa khi khách chạm vách 180° hoặc chọn mục trên Trạm Gallery.',
      },
    ],
    setupSteps: [
      {
        step: '01',
        title: 'Chọn kiến trúc 1 PC (Spout/Syphon) hoặc 2 PC (NDI ổn định)',
        detail:
          'Với mô hình 1 máy chủ mạnh, Resolume Arena dựng nội dung đồng bộ rồi chia sẻ luồng hình ảnh thời gian thực sang MadMapper qua Spout (Windows) hoặc Syphon (macOS). Với triển lãm chạy liên tục dài ngày, đội kỹ thuật tách riêng hai máy tính nối mạng LAN qua NDI cho vách 180° và cụm sa bàn để tăng độ ổn định.',
        param: 'Spout / Syphon / NDI LAN',
      },
      {
        step: '02',
        title: 'Thiết lập Advanced Output và Soft Edge trên Resolume Arena',
        detail:
          'Kỹ thuật viên chia bốn Slice đầu ra cho P1–P4, cài biên chồng lấn 15%, bật Soft Edge Gamma 2.2 kèm Black Level Compensation và khóa đồng bộ tần số quét 60Hz.',
        param: '4× Advanced Output Slices',
      },
      {
        step: '03',
        title: 'Nhận luồng Spout/NDI vào MadMapper để xuất 4 kênh sa bàn',
        detail:
          'MadMapper nhận trực tiếp nguồn hình từ Resolume rồi gán lên mô hình 3D Calibration của sa bàn và xuất ra bốn máy P5–P8, giữ cho vách 180° và sa bàn luôn chạy đồng bộ từng khung hình.',
        param: '4× Maquette Outputs • Synced',
      },
      {
        step: '04',
        title: 'Cấu hình 2 lớp âm thanh 5.1 / 7.1 qua DSP Mixer',
        detail:
          'Kênh Ambient/Narrative chạy đồng bộ theo timeline từ Trạm Gallery, trong khi kênh Spatial SFX nhận gói tin OSC từ hai cảm biến vách để phát âm thanh phản hồi đúng vị trí loa trái, phải hoặc trung tâm.',
        param: '5.1 / 7.1 • Ambient + Spatial SFX',
      },
    ],
    hardwareSpecs: [
      { device: 'Media Server Vách 180°', model: 'Resolume Arena 7', keySpec: 'Multi-Layer • Advanced Output • Soft Edge • OSC/DMX' },
      { device: 'Mapping & 3D Calibration', model: 'MadMapper 5.6', keySpec: 'Mesh/Quad Warp • 3D Obj Calibration • 4-Face Masking' },
      { device: 'Giao thức truyền hình ảnh', model: 'Spout (Win) / Syphon (Mac) / NDI', keySpec: 'Độ trễ thấp • Tùy chọn tách 2 PC vận hành 24/7' },
      { device: 'Âm thanh vòm không gian', model: '5.1 / 7.1 Surround + Center Sub', keySpec: 'Tách lớp Ambient/Narrative và Spatial SFX' },
    ],
  },
  {
    sceneId: 5,
    diagramTitle: 'Phòng Immersive 360° — 5 Máy Chiếu UST (4 Tường & 1 Sàn Tương Tác 8.0m × 8.0m)',
    diagramCaption:
      'Phòng Immersive 360° liên thông trực tiếp với Phòng Panorama 180° qua hành lang chắn sáng dài 3.0m và cánh cửa âm phẳng trên tường Tây. Bốn máy chiếu tường siêu gần (B-P1..B-P4, TR 0.34) và một máy chiếu sàn chính tâm (B-P5) phủ kín năm bề mặt, đồng bộ cùng 2 Camera ToF sàn và 4 LiDAR tường.',
    functions: [
      {
        role: 'Hệ 4 Máy Chiếu Tường Siêu Gần UST (B-P1 đến B-P4)',
        summary:
          'Bốn máy chiếu Laser tỷ lệ phóng TR 0.38 gắn hướng tâm trên khung truss trần phủ trọn bốn mặt tường 8.0m × 3.8m. Nhờ khoảng cách chiếu cực gần, khách tham quan đứng sát tường chạm tương tác vẫn không đổ bóng lên hình.',
      },
      {
        role: 'Máy Chiếu Sàn Chính Tâm (B-P5) & Sàn Vinyl Trắng Nhám',
        summary:
          'Máy chiếu B-P5 công suất 8.500 ANSI Lumens gắn chính tâm trần dọi thẳng đứng xuống mặt sàn 8.0m × 8.0m phủ vinyl trắng nhám (matte) chống trơn và chống lóa, khớp liền chân tường với cả bốn vách xung quanh.',
      },
      {
        role: 'Hệ Cảm Biến Kép (2× ToF Sàn + 4× LiDAR Tường) & Cửa Âm Phẳng',
        summary:
          'Hai Camera chiều sâu IR/ToF trên trần theo dõi bước chân trên sàn, còn bốn bộ LiDAR 2D dọc viền tường bắt điểm chạm tay 360°. Toàn bộ 5 máy chiếu và hệ cảm biến kết nối cáp quang trực tiếp về Phòng Điều Khiển Trung Tâm (05) dùng chung cho cả hai phòng.',
      },
    ],
    setupSteps: [
      {
        step: '01',
        title: 'Hoàn thiện 4 vách tường phẳng, 1 cửa âm tường Tây và sàn vinyl trắng nhám',
        detail:
          'Bốn mặt tường 8.0m × 8.0m (cao trần 4.22m) cùng cánh cửa âm phẳng nối từ hành lang Phòng Panorama 180° được xử lý phẳng tuyệt đối và sơn trắng nhám đồng nhất. Mặt sàn trải vinyl mờ chống trượt để hấp thụ ánh sáng đều từ máy chiếu B-P5.',
        param: 'Khối 8.0m × 8.0m × 4.22m',
      },
      {
        step: '02',
        title: 'Treo khung truss trần cho 4 máy tường UST và 1 máy sàn chính tâm',
        detail:
          'Bốn máy chiếu tường B-P1..B-P4 (TR 0.38) gắn bốn cạnh khung truss hướng ra bốn vách Bắc–Đông–Nam–Tây, còn máy B-P5 (8.500 lm, xoay 360°) lắp ngay tâm khung dọi thẳng xuống sàn.',
        param: '4× UST TR 0.38 + 1× 8.500 lm',
      },
      {
        step: '03',
        title: 'Kéo cáp quang về Phòng Điều Khiển Trung Tâm (05) & căn góc 90° trên MadMapper',
        detail:
          'Phòng Điều Khiển Trung Tâm đặt sau vách chiếu 180° (dùng chung cho cả Phòng Panorama 180° và Phòng Immersive 360°) xuất năm luồng hình ảnh đồng bộ 60Hz qua cáp quang DisplayPort/HDBaseT, cân chỉnh nhiệt độ màu 6500K và khóa khớp bốn góc đứng cùng cạnh tiếp giáp sàn.',
        param: 'Phòng Điều Khiển chung • 6500K',
      },
      {
        step: '04',
        title: 'Hiệu chuẩn 2× Camera ToF sàn và 4× LiDAR tường qua OSC/TUIO',
        detail:
          'Hai cảm biến IR/ToF định vị chính xác từng bước chân trên mặt sàn 8×8m để tạo gợn sóng dưới chân, đồng thời bốn bộ LiDAR 2D trên bốn vách bắt chạm tay gửi tín hiệu OSC/TUIO đồng bộ âm thanh vòm bốn góc.',
        param: '2× ToF + 4× LiDAR • 60 FPS',
      },
    ],
    hardwareSpecs: [
      { device: '4× Máy chiếu tường 360°', model: 'Laser UST Projector (B-P1..B-P4)', keySpec: '6.500 lm • TR 0.38 chống bóng • WUXGA' },
      { device: '1× Máy chiếu sàn chính tâm', model: 'Laser 360° Mount UST (B-P5)', keySpec: '8.500 lm • TR 0.48 • Phủ sàn 8.0m × 8.0m' },
      { device: 'Cảm biến tương tác sàn', model: '2× IR / ToF Depth Camera treo trần', keySpec: 'Quét toàn sàn 8×8m • 60 FPS • OSC/TUIO' },
      { device: 'Cảm biến chạm 4 vách', model: '4× LiDAR 2D gắn viền 4 tường', keySpec: 'Bắt điểm chạm tay 360° không nhiễu ánh sáng chiếu' },
      { device: 'Điều khiển trung tâm', model: 'Dùng chung Phòng Điều Khiển Trung Tâm (05)', keySpec: 'Kết nối cáp quang DisplayPort / HDBaseT • Đồng bộ 13 máy toàn hệ thống' },
    ],
    tables: [
      {
        title: 'Phân Bổ 5 Máy Chiếu UST Trong Phòng Immersive 360° (8.0m × 8.0m)',
        columns: ['Mã máy', 'Bề mặt phụ trách', 'Yêu cầu quang học chính'],
        rows: [
          ['B-P1', 'Tường Bắc (8.0m × 3.8m)', 'TR 0.34 siêu gần, khớp góc 90° sang Tường Đông và Tây'],
          ['B-P2', 'Tường Đông (8.0m × 3.8m)', 'Đồng bộ 6500K và độ sáng, khóa cạnh đáy với sàn B-P5'],
          ['B-P3', 'Tường Nam liền khối (8.0m × 3.8m)', 'Phủ liền mạch toàn bộ vách Nam không cửa cắt, khớp góc 90°'],
          ['B-P4', 'Tường Tây (có cửa âm nối Panorama 180°)', 'Phủ kín cửa vào khi đóng để khép vòng 360° liên tục'],
          ['B-P5', 'Sàn tương tác (8.0m × 8.0m)', '8.500 ANSI Lumens, vận hành dọi thẳng 360° trên vinyl nhám'],
        ],
        placement: 'specs',
      },
    ],
  },
]
