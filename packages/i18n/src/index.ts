import type { Locale } from '@eyeposture/shared-types';

export interface Dictionary {
  nav: {
    features: string;
    pricing: string;
    download: string;
    admin: string;
    login: string;
    logout: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    downloadExe: string;
    downloadMeta: string;
    exploreFeatures: string;
    privacyNote: string;
  };
  features: {
    heading: string;
    subheading: string;
    items: Array<{
      code: string;
      title: string;
      description: string;
      metric: string;
    }>;
  };
  architecture: {
    heading: string;
    subheading: string;
    points: Array<{
      label: string;
      detail: string;
    }>;
  };
  pricing: {
    heading: string;
    subheading: string;
    perMonth: string;
    perYear: string;
    oneTime: string;
    freeLabel: string;
    devices: string;
    ctaDownload: string;
  };
  login: {
    title: string;
    subtitle: string;
    googleButton: string;
    googleOnlyNote: string;
    backHome: string;
    errorGeneric: string;
    errorSuspended: string;
  };
  admin: {
    title: string;
    subtitle: string;
    statsTotal: string;
    statsActive: string;
    statsSuspended: string;
    statsPaid: string;
    searchPlaceholder: string;
    filterAllRoles: string;
    filterAllStatus: string;
    statusActive: string;
    statusSuspended: string;
    colUser: string;
    colRole: string;
    colStatus: string;
    colLicense: string;
    colDevices: string;
    colActions: string;
    actionSuspend: string;
    actionActivate: string;
    actionMakeAdmin: string;
    actionMakeUser: string;
    actionGrantPro: string;
    actionRevokeLicense: string;
    emptyState: string;
    unauthorizedTitle: string;
    unauthorizedBody: string;
  };
  footer: {
    rights: string;
    localPrivacy: string;
  };
}

export const en: Dictionary = {
  nav: {
    features: 'Capabilities',
    pricing: 'Plans',
    download: 'Download .exe',
    admin: 'Admin',
    login: 'Sign in',
    logout: 'Sign out',
  },
  hero: {
    eyebrow: 'Windows Desktop • Rust + On-Device AI',
    title: 'Protect your eyes and spine without sending a single frame to the cloud.',
    subtitle:
      'EyePosture monitors eye-to-screen distance, 3D head posture, and blink rate locally on your machine, orchestrating 20-20-20 breaks and hydration habits in a lightweight Rust desktop app.',
    downloadExe: 'Download for Windows (.exe)',
    downloadMeta: 'v2.0 • Windows 10/11 (x64) • 100% On-Device Processing',
    exploreFeatures: 'Inspect Architecture',
    privacyNote: 'Zero video upload. Facial landmarks stay in RAM and are discarded immediately.',
  },
  features: {
    heading: 'Four clinical-grade signals, zero cloud surveillance',
    subheading: 'Every calculation runs inside your local workspace at 2–8 FPS governed by CPU and battery state.',
    items: [
      {
        code: '01 / DISTANCE',
        title: 'Eye-to-Screen Distance Calibration',
        description: 'Measures inter-pupillary facial scale against your calibrated 60 cm baseline and alerts only after sustained proximity.',
        metric: 'Baseline 60 cm • Hysteresis 5s',
      },
      {
        code: '02 / POSTURE',
        title: '3D Pitch, Roll & Slouch Drift',
        description: 'Tracks forward head tilt, lateral neck lean, and vertical chair slump to compute a live 0–100 ergonomic posture score.',
        metric: 'EMA α = 0.25 Smoothing',
      },
      {
        code: '03 / ERGOBLINK',
        title: 'Eye Aspect Ratio (EAR) Fatigue Guard',
        description: 'Detects reduced blinking during deep focus and triggers non-intrusive micro-prompts after 7 seconds of prolonged staring.',
        metric: 'Target 15–20 BPM',
      },
      {
        code: '04 / HABITS',
        title: 'Fullscreen-Aware 20-20-20 & Hydration',
        description: 'Automatically suppresses popups during games or presentations and backs off if notifications are dismissed.',
        metric: 'Anti-Fatigue Backoff',
      },
    ],
  },
  architecture: {
    heading: 'Built to stay out of your way',
    subheading: 'Native Rust core with offline cryptographic licensing.',
    points: [
      { label: 'Resource Governor', detail: 'Scales between 8 FPS (AC), 2 FPS (Battery), and 0 FPS (Idle > 3 min).' },
      { label: 'Ed25519 Offline License', detail: '14-day offline grace window with hardware binding and clock-rollback guard.' },
      { label: 'Local SQLite Sovereignty', detail: 'Aggregated daily summaries stay on disk with automatic 30-day incident purge.' },
    ],
  },
  pricing: {
    heading: 'Simple plans for individuals and families',
    subheading: 'Start free on Windows. Upgrade inside the app via VietQR (SePay) or Stripe.',
    perMonth: '/ month',
    perYear: '/ year',
    oneTime: 'one-time',
    freeLabel: 'Free',
    devices: 'devices',
    ctaDownload: 'Get Desktop App',
  },
  login: {
    title: 'Sign in to EyePosture',
    subtitle: 'Web portal authentication uses Google OAuth exclusively for administrator and account access.',
    googleButton: 'Continue with Google',
    googleOnlyNote: 'Single sign-on via Google. No separate password required.',
    backHome: 'Back to home',
    errorGeneric: 'Google authentication failed. Please try again.',
    errorSuspended: 'This account has been suspended by an administrator.',
  },
  admin: {
    title: 'User & License Administration',
    subtitle: 'Manage Google-authenticated accounts, access status, roles, and active subscription tiers.',
    statsTotal: 'Total Accounts',
    statsActive: 'Active',
    statsSuspended: 'Suspended',
    statsPaid: 'Paid Licenses',
    searchPlaceholder: 'Search by email or name...',
    filterAllRoles: 'All Roles',
    filterAllStatus: 'All Statuses',
    statusActive: 'Active',
    statusSuspended: 'Suspended',
    colUser: 'Account',
    colRole: 'Role',
    colStatus: 'Status',
    colLicense: 'Active Tier',
    colDevices: 'Devices',
    colActions: 'Actions',
    actionSuspend: 'Suspend',
    actionActivate: 'Activate',
    actionMakeAdmin: 'Set Admin',
    actionMakeUser: 'Set User',
    actionGrantPro: 'Grant Pro (30d)',
    actionRevokeLicense: 'Revoke License',
    emptyState: 'No matching user accounts found.',
    unauthorizedTitle: 'Administrator access required',
    unauthorizedBody: 'Your Google account does not hold the ADMIN role.',
  },
  footer: {
    rights: 'EyePosture v2.0 — Smart Screen Wellness Assistant.',
    localPrivacy: '100% On-Device Computer Vision.',
  },
};

export const vi: Dictionary = {
  nav: {
    features: 'Tính năng',
    pricing: 'Bảng giá',
    download: 'Tải .exe',
    admin: 'Quản trị',
    login: 'Đăng nhập',
    logout: 'Đăng xuất',
  },
  hero: {
    eyebrow: 'Windows Desktop • Rust + AI Cục Bộ',
    title: 'Bảo vệ mắt và cột sống mà không gửi bất kỳ khung hình nào lên mạng.',
    subtitle:
      'EyePosture đo khoảng cách mắt tới màn hình, tư thế ngồi 3D và tần suất chớp mắt ngay trên máy bạn, kết hợp nhắc nghỉ 20-20-20 và uống nước trong một ứng dụng Rust gọn nhẹ.',
    downloadExe: 'Tải bản Windows (.exe)',
    downloadMeta: 'v2.0 • Windows 10/11 (x64) • Xử lý 100% trên thiết bị',
    exploreFeatures: 'Xem kiến trúc',
    privacyNote: 'Không tải video lên cloud. Tọa độ khuôn mặt chỉ nằm trên RAM và hủy ngay lập tức.',
  },
  features: {
    heading: 'Bốn chỉ số sức khỏe cốt lõi, không giám sát đám mây',
    subheading: 'Mọi phép tính chạy cục bộ ở mức 2–8 FPS, tự điều chỉnh theo pin và tải CPU.',
    items: [
      {
        code: '01 / KHOẢNG CÁCH',
        title: 'Đo khoảng cách mắt tới màn hình',
        description: 'Tính tỷ lệ khuôn mặt so với mốc chuẩn 60 cm đã hiệu chỉnh và chỉ cảnh báo khi ngồi quá gần liên tục.',
        metric: 'Mốc chuẩn 60 cm • Trễ chống nhiễu 5s',
      },
      {
        code: '02 / TƯ THẾ 3D',
        title: 'Phát hiện cúi cổ, nghiêng đầu & trượt lưng',
        description: 'Theo dõi góc Pitch, Roll và độ trượt dọc để chấm điểm tư thế theo thời gian thực trên thang 0–100.',
        metric: 'Bộ lọc EMA α = 0.25',
      },
      {
        code: '03 / ERGOBLINK',
        title: 'Đo tỷ lệ nhắm mở mắt (EAR)',
        description: 'Nhận diện tình trạng giảm chớp mắt khi tập trung cao độ và nhắc nhẹ nếu nhìn chằm chằm quá 7 giây.',
        metric: 'Mục tiêu 15–20 lần/phút',
      },
      {
        code: '04 / THÓI QUEN',
        title: 'Nhắc 20-20-20 & Uống nước thông minh',
        description: 'Tự động ẩn thông báo khi đang toàn màn hình (game, thuyết trình) và tự giãn nhịp nếu bạn bỏ qua.',
        metric: 'Chống làm phiền thông minh',
      },
    ],
  },
  architecture: {
    heading: 'Thiết kế gọn nhẹ, tôn trọng sự tập trung',
    subheading: 'Nhân Rust bản địa với cơ chế bản quyền mật mã ngoại tuyến.',
    points: [
      { label: 'Resource Governor', detail: 'Tự động chuyển 8 FPS (cắm sạc), 2 FPS (dùng pin) và 0 FPS (nghỉ > 3 phút).' },
      { label: 'Bản quyền Ed25519 Offline', detail: 'Dùng ngoại tuyến tối đa 14 ngày, gắn mã phần cứng và chống tua đồng hồ.' },
      { label: 'SQLite cục bộ', detail: 'Lưu thống kê tổng hợp trên máy và tự động dọn sự kiện cũ sau 30 ngày.' },
    ],
  },
  pricing: {
    heading: 'Bảng giá rõ ràng cho cá nhân và gia đình',
    subheading: 'Bắt đầu miễn phí trên Windows. Nâng cấp trực tiếp qua VietQR (SePay) hoặc Stripe.',
    perMonth: '/ tháng',
    perYear: '/ năm',
    oneTime: 'trọn đời',
    freeLabel: 'Miễn phí',
    devices: 'thiết bị',
    ctaDownload: 'Tải bản Desktop',
  },
  login: {
    title: 'Đăng nhập EyePosture',
    subtitle: 'Cổng web chỉ sử dụng duy nhất tài khoản Google để xác thực và quản trị hệ thống.',
    googleButton: 'Tiếp tục với Google',
    googleOnlyNote: 'Xác thực một chạm qua Google. Không cần mật khẩu riêng.',
    backHome: 'Quay về trang chủ',
    errorGeneric: 'Đăng nhập Google thất bại. Vui lòng thử lại.',
    errorSuspended: 'Tài khoản của bạn đã bị quản trị viên tạm khóa.',
  },
  admin: {
    title: 'Quản lý Tài khoản & Bản quyền',
    subtitle: 'Theo dõi tài khoản đăng nhập Google, trạng thái hoạt động, phân quyền và gói sử dụng.',
    statsTotal: 'Tổng tài khoản',
    statsActive: 'Đang hoạt động',
    statsSuspended: 'Đã tạm khóa',
    statsPaid: 'Gói trả phí',
    searchPlaceholder: 'Tìm theo email hoặc tên...',
    filterAllRoles: 'Tất cả vai trò',
    filterAllStatus: 'Tất cả trạng thái',
    statusActive: 'Hoạt động',
    statusSuspended: 'Tạm khóa',
    colUser: 'Tài khoản',
    colRole: 'Vai trò',
    colStatus: 'Trạng thái',
    colLicense: 'Gói hiện tại',
    colDevices: 'Thiết bị',
    colActions: 'Thao tác',
    actionSuspend: 'Khóa',
    actionActivate: 'Mở khóa',
    actionMakeAdmin: 'Đặt Admin',
    actionMakeUser: 'Đặt User',
    actionGrantPro: 'Cấp Pro (30 ngày)',
    actionRevokeLicense: 'Thu hồi gói',
    emptyState: 'Không tìm thấy tài khoản phù hợp.',
    unauthorizedTitle: 'Yêu cầu quyền Quản trị viên',
    unauthorizedBody: 'Tài khoản Google hiện tại không có quyền ADMIN.',
  },
  footer: {
    rights: 'EyePosture v2.0 — Trợ lý sức khỏe màn hình thông minh.',
    localPrivacy: '100% AI thị giác xử lý trên thiết bị.',
  },
};

export function getDictionary(locale: Locale): Dictionary {
  return locale === 'en' ? en : vi;
}
