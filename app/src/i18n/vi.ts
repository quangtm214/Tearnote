import type { Lang } from './index';

/**
 * Vietnamese dictionary — the template for all others. Voice: PRODUCT.md (gentle, few words, no advice,
 * address the user as "bạn"; "lần khóc" and "lời từ / cho người lạ" instead of Entry and Comfort).
 */
const LANG_NAMES: Record<Lang, string> = { vi: 'tiếng Việt', en: 'tiếng Anh', ja: 'tiếng Nhật' };
const joinList = (names: string[]) =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} và ${names[names.length - 1]}`;

const vi = {
  /** Intl locale for dates and times. */
  locale: 'vi-VN',
  /** Joins several Tags — some labels contain commas. */
  tagSeparator: '; ',

  common: {
    back: 'Quay lại',
    close: 'Đóng',
    networkError: 'Không kết nối được. Kiểm tra mạng rồi thử lại.',
    loading: 'Đang tải…',
    keep: 'Giữ lại',
    needHelp: 'Cần trợ giúp ngay',
    // Short label on the floating help button; screen readers still read needHelp.
    help: 'Trợ giúp',
    needHelpHint: 'Số đường dây nóng, mở được cả khi không có mạng',
    thanked: 'đã cảm ơn',
    autoTranslated: 'đã dịch tự động',
    intensity: (n: number) => `cường độ ${n} trên 5`,
    signIn: 'Đăng nhập',
    wordsYouWrote: 'Lời bạn đã viết',
    email: 'Email',
    emailPlaceholder: 'ban@vidu.com',
    password: 'Mật khẩu',
    passwordHint: 'Ít nhất 10 ký tự.',
    showPassword: 'Hiện mật khẩu',
    hidePassword: 'Ẩn mật khẩu',
    leave: 'Thoát',
    openSettings: 'Mở Cài đặt',
    remove: 'Xoá',
  },

  tab: { index: 'Nhật ký', strangers: 'Viết lời', calendar: 'Lịch', settings: 'Cài đặt' },

  /** "For strangers" tab ((tabs)/strangers.tsx). */
  strangers: {
    title: 'Lời cho người lạ',
    intro: 'Lời bạn viết sẽ tới một người lạ vừa khóc vì chuyện tương tự. Hai bên không biết nhau.',
    rules:
      'Cần tài khoản để gửi. Tối đa 5 lời trong 24 giờ. AI kiểm tra từng lời trước khi gửi đi; lời đáng ngờ hoặc bị báo cáo thì người vận hành xem lại.',
    wordsYouWroteDetail: 'Xem lại, hoặc thu hồi lời đã viết.',
    writeOne: 'Viết một lời',
  },

  /** EntryCard and VoicePlayer (ui.tsx). */
  card: {
    photos: (n: number) => `${n} ảnh`,
    recording: 'ghi âm',
    clipped: 'có một lời kẹp ở đây',
    hasComfort: 'có lời từ người lạ',
    hasComfortThanked: 'có lời từ người lạ, đã cảm ơn',
    listen: 'Nghe lại',
    pause: 'Tạm dừng',
    listenA11y: (label: string, seconds: number) =>
      `${label} đoạn ghi âm, dài ${seconds >= 60 ? `${Math.floor(seconds / 60)} phút ` : ''}${seconds % 60} giây`,
    openPhotoHint: 'Mở ảnh lớn',
    closePhoto: 'Đóng ảnh',
  },

  /** Label of the chosen duration; values not in DURATION_OPTIONS fall back to minutes. */
  duration: (minutes: number | null) =>
    minutes === null
      ? 'Không nhớ'
      : minutes === 5
        ? 'Vài phút'
        : minutes === 30
          ? 'Nửa tiếng'
          : minutes === 60
            ? 'Hơn nửa tiếng'
            : `${minutes} phút`,

  timeline: {
    title: 'Những lần đã khóc',
    introWrite: 'Ghi lại những lần bạn khóc, khi nào thấy cần. Nhật ký nằm trong máy bạn, không cần tài khoản.',
    introStrangers:
      'Khi muốn, mở một lần khóc đã ghi để nhận một lời ẩn danh từ người lạ từng trải qua chuyện tương tự.',
    introHelp: (help: string) => `Thấy không an toàn thì bấm “${help}”: có số gọi được ngay, cả khi không có mạng.`,
    newEntry: 'Ghi lại nhật ký',
  },

  // TagPicker / TagSheet (ui.tsx). "chuyện" is the UI word for a Tag.
  tagPicker: {
    more: 'Chuyện khác…',
    count: (max: number, n: number) => `Chọn tối đa ${max} · đã chọn ${n}`,
    groups: { sad: 'Chuyện buồn', joy: 'Chuyện vui', unknown: 'Chưa rõ' },
    done: 'Xong',
  },

  newEntry: {
    ago: (minutes: number) =>
      minutes === 0 ? 'Vừa xong' : minutes === 60 * 24 ? 'Hôm qua' : `${minutes / 60} giờ trước`,
    recordingInterrupted: 'Ghi âm bị ngắt giữa chừng. Thử ghi lại.',
    discard: 'Bỏ',
    noCameraPermission: 'Tearnote chưa được dùng camera. Có thể cho phép trong Cài đặt của máy.',
    cameraError: 'Chưa mở được camera. Thử lại.',
    libraryError: 'Chưa mở được thư viện ảnh. Thử lại.',
    noMicPermission: 'Tearnote chưa được dùng micro. Có thể cho phép trong Cài đặt của máy.',
    recordingStarted: 'Đang ghi âm',
    recordingError: 'Chưa ghi âm được. Thử lại.',
    saveError: 'Chưa lưu được ảnh hoặc ghi âm. Bấm Lưu lại lần nữa, hoặc bỏ bớt rồi lưu.',
    title: 'Lúc nãy thế nào?',
    intro: 'Không cần điền hết. Bấm Lưu lại lúc nào cũng được.',
    whenLabel: 'Lúc nào?',
    howLongLabel: 'Kéo dài bao lâu?',
    howHeavyLabel: 'Nặng đến đâu?',
    /** Intensity slider: label and value for screen readers. */
    intensityLabel: 'Cường độ',
    intensityValue: (n: number) => `${n} trên 5`,
    whyLabel: 'Vì chuyện gì?',
    maxTags: (n: number) => `Tối đa ${n}. Không chọn cũng được.`,
    notesLabel: 'Muốn ghi thêm gì không?',
    heavyNote: 'Nếu lúc này bạn thấy không an toàn, bạn không phải chịu một mình.',
    notesPlaceholder: 'Muốn viết gì thì viết.',
    attachLabel: 'Kèm ảnh hay ghi âm?',
    attachLimit: (photos: number, minutes: number) =>
      `Tối đa ${photos} ảnh và một đoạn ghi âm ${minutes} phút.`,
    removePhotoQuestion: 'Bỏ ảnh này?',
    photoN: (index: number) => `Ảnh ${index}`,
    removePhotoHint: 'Bấm để bỏ ảnh này',
    recordingProgress: (elapsed: string, limit: string) => `Đang ghi âm · ${elapsed} / ${limit}`,
    stopRecording: 'Dừng ghi',
    stopError: 'Chưa dừng được. Thử lại.',
    removeRecording: 'Bỏ ghi âm',
    removeRecordingQuestion: 'Bỏ đoạn ghi âm này?',
    takePhoto: 'Chụp ảnh',
    pickPhoto: 'Chọn ảnh',
    recordButton: 'Ghi âm',
    save: 'Lưu lại',
    cancel: 'Thôi, không ghi nữa',
    leaveQuestion: 'Thoát mà chưa lưu?',
    leaveDetail: 'Chữ, ảnh và ghi âm chưa lưu sẽ mất.',
    keepWriting: 'Ghi tiếp',
    saved: 'Đã lưu.',
  },

  calendar: {
    title: 'Lịch',
    /** Month column labels: cells are ~22 wide, so at most 3 narrow characters. */
    monthLabel: (month: number) => `T${month}`,
    monthSummary: (month: number, days: number) => `Tháng ${month}: có ${days} ngày khóc.`,
    monthEmpty: (month: number) => `Tháng ${month}: không có ngày nào khóc.`,
    levelRange: (from: number, to?: number) => (to === undefined ? `từ ${from} trở lên` : `${from} đến ${to}`),
    legendA11y: (levels: string[]) => `Ô càng sáng, ngày đó càng nặng. Số là mức nặng cộng lại trong ngày: ${levels.join(', ')}`,
    prevYear: 'Năm trước',
    emptyYear: (year: number) => `Năm ${year} chưa có lần khóc nào.`,
    nextYear: 'Năm sau',
    legendTitle: 'Ô càng sáng, ngày đó càng nặng. Số là mức nặng cộng lại trong ngày',
    lookBackTitle: '90 ngày qua',
    lookBackTooFew: 'Khi có thêm vài lần khóc, nơi này sẽ giúp bạn nhìn lại.',
    lookBackCount: (n: number) => `${n} lần khóc.`,
    lookBackTopics: (labels: string) => `Chuyện hay gặp: ${labels}.`,
    lookBackPeriod: { night: 'đêm khuya', morning: 'buổi sáng', afternoon: 'buổi chiều', evening: 'buổi tối' },
    lookBackHours: (period: string) => `Hay khóc nhất vào ${period}.`,
  },

  settings: {
    title: 'Cài đặt',
    signedOut: 'Đã đăng xuất.',
    receiveComforts: 'Nhận lời từ người lạ',
    receiveComfortsDetail: 'Tắt thì không nhận thêm lời nào từ người lạ. Việc ghi lại vẫn như cũ.',
    account: 'Tài khoản',
    signOut: 'Đăng xuất',
    signOutDetail: 'Những lần khóc vẫn nằm nguyên trên máy.',
    deleteAccount: 'Xoá tài khoản',
    deleteAccountDetail: 'Xoá vĩnh viễn tài khoản và mọi thứ của bạn trên máy chủ.',
    deleteAccountQuestion: 'Xoá tài khoản?',
    deleteAccountConfirmDetail: 'Tài khoản, bản sao lưu đã mã hoá và mọi câu động viên bạn đã viết cho người lạ sẽ bị xoá khỏi máy chủ, không lấy lại được. Những lần khóc trên máy này vẫn còn nguyên; câu động viên người lạ đã nhận thì nằm trong máy họ.',
    deleteAccountConfirm: 'Xoá tài khoản vĩnh viễn',
    deletingAccount: 'Đang xoá tài khoản…',
    accountDeleted: 'Đã xoá tài khoản.',
    deleteAccountFailed: 'Chưa xoá được tài khoản. Kiểm tra mạng rồi thử lại.',
    signInDetail: 'Chưa đăng nhập. Chỉ cần khi viết lời cho người lạ hoặc sao lưu nhật ký.',
    language: 'Ngôn ngữ',
    sync: 'Sao lưu nhật ký',
    syncDetail:
      'Chép những lần khóc, ảnh và ghi âm lên máy chủ, đã mã hoá bằng mật khẩu của bạn, để lấy lại khi đổi máy. Cần tài khoản.',
    syncing: 'Đang sao lưu…',
    syncWaiting: 'Chưa sao lưu được. Sẽ thử lại khi có mạng.',
    syncedAt: (date: string, time: string) => `Đã sao lưu lúc ${time}, ${date}.`,
    syncOnQuestion: 'Bật sao lưu?',
    syncOnDetail:
      'Những lần khóc trên máy này, cả chữ, ảnh và ghi âm, sẽ được mã hoá bằng mật khẩu của bạn trước khi chép lên máy chủ Tearnote; chỉ ai có mật khẩu mới mở được. Máy chủ vẫn thấy có bao nhiêu bản ghi, kích thước và thời điểm sao lưu. Lần đầu có thể mất khoảng nửa phút để chuẩn bị khoá. Quên mật khẩu thì bản sao lưu không mở lại được. Tắt lúc nào cũng được.',
    syncOnKeep: 'Không bật',
    syncOn: 'Bật sao lưu',
    syncOffQuestion: 'Tắt sao lưu?',
    syncOffDetail: 'Bản sao trên máy chủ sẽ bị xoá. Những lần khóc trên máy này vẫn còn nguyên.',
    syncOff: 'Tắt và xoá bản sao',
    syncCancel: 'Thôi',
    syncTurnedOn: 'Đã bật sao lưu.',
    syncTurnedOff: 'Đã tắt sao lưu và xoá bản sao.',
    syncLocked: 'Bản sao lưu đang khoá trên máy này. Nhập mật khẩu để tiếp tục sao lưu.',
    syncLockedDetail:
      'Bản sao lưu được khoá bằng một mật khẩu cũ nên không mở được. Đăng nhập trên máy cũ để mở, hoặc tắt rồi bật lại sao lưu để bắt đầu bản mới (bản cũ sẽ bị xoá).',
    syncUnlock: 'Nhập mật khẩu',
    syncBlocked: 'Máy này đang sao lưu cho một tài khoản khác nên không sao lưu cho tài khoản này.',
    about: 'Về Tearnote',
    dataDetail: 'Cái gì nằm trong máy, cái gì lên máy chủ, ai đọc được.',
    policy: 'Chính sách quyền riêng tư',
    contact: 'Liên hệ',
  },

  /** "Your data" (privacy.tsx). Must match what the app and server really do: change both together. */
  privacy: {
    title: 'Dữ liệu của bạn',
    intro:
      'Ghi nhật ký trong Tearnote không cần tài khoản. Dưới đây là những gì nằm trong máy, những gì lên máy chủ, và ai đọc được.',
    deviceTitle: 'Trong máy bạn',
    device:
      'Những lần khóc, ghi chú, ảnh, ghi âm và lời từ người lạ bạn đã nhận. Gỡ app là mất hết, trừ phần đã sao lưu.',
    serverTitle: 'Lên máy chủ, chỉ khi bạn dùng tới',
    server: [
      'Nhận một lời: chuyện bạn đã chọn, ngôn ngữ của app, và một mã ẩn danh cho máy này (tạo lần đầu bạn nhận). Ghi chú, ảnh và ghi âm không được gửi.',
      'Viết lời: lời bạn viết, ngôn ngữ và chuyện bạn chọn. AI của Anthropic (Mỹ) đọc lời này để kiểm tra và dịch.',
      'Tài khoản: email, và mật khẩu ở dạng không đọc ngược được.',
      'Sao lưu (nếu bật): những lần khóc, ảnh và ghi âm, mã hoá bằng mật khẩu của bạn trước khi rời máy. Máy chủ chỉ thấy số bản ghi, kích thước và thời điểm.',
      'Báo cáo: lời nào bị báo cáo và lý do.',
    ],
    whoTitle: 'Ai đọc được',
    who: 'Người lạ đọc lời bạn viết nhưng không biết bạn là ai. Người vận hành Tearnote đọc được lời đã viết và lời bị báo cáo để kiểm duyệt. Bản sao lưu được mã hoá bằng mật khẩu của bạn; mật khẩu càng dài càng khó dò.',
    deleteTitle: 'Xoá',
    delete:
      'Xoá một lần khóc thì bản sao lưu của nó cũng bị xoá. Tắt sao lưu thì cả bản sao lưu trên máy chủ bị xoá; nhật ký trong máy vẫn giữ. Đăng xuất không xoá gì trên máy chủ. Muốn xoá hết, vào Cài đặt › Xoá tài khoản: email, bản sao lưu và mọi câu động viên bạn đã viết, kể cả câu đã thu hồi, bị xoá khỏi máy chủ; nhật ký trong máy vẫn giữ.',
    notCare:
      'Tearnote là chỗ để ghi lại và nhận lời động viên. Tearnote không phải dịch vụ khẩn cấp và không thay thế chăm sóc của chuyên gia.',
    readPolicy: 'Đọc chính sách quyền riêng tư đầy đủ',
  },

  /** Single Entry screen (comfort/[entryId].tsx). */
  entry: {
    receiveError: 'Chưa nhận được. Thử lại sau một lát.',
    poolEmpty: (joyOnly: boolean) =>
      `Lúc này chưa có lời nào cho ${joyOnly ? 'niềm vui' : 'chuyện'} này. Lần này không tính vào lượt của bạn.`,
    limitReached: 'Bạn đã nhận đủ 3 lời trong 24 giờ qua. Chưa nhận thêm được.',
    notFound: 'Không tìm thấy',
    notFoundDetail: 'Lần khóc này không còn trong máy.',
    wordsFromStranger: 'Lời từ người lạ',
    noneYet: 'Chưa có lời nào kẹp ở đây.',
    thank: 'Cảm ơn',
    request: 'Nhận một lời từ người lạ',
    receivingOff: 'Bạn đã tắt nhận lời từ người lạ. Có thể đổi trong Cài đặt.',
    searching: 'Đang tìm một lời…',
    remove: 'Xoá lần khóc này',
    removeQuestion: 'Xoá lần khóc này?',
    removeDetail: (hasComfort: boolean) =>
      `Chữ, ảnh và ghi âm sẽ bị xoá, không lấy lại được.${hasComfort ? ' Lời từ người lạ kẹp ở đây cũng mất theo.' : ''}`,
    removed: 'Đã xoá.',
    requestNote:
      'Bấm nhận thì chuyện bạn đã chọn được gửi lên máy chủ để tìm lời hợp; ghi chú, ảnh và ghi âm thì không.',
    report: 'Báo cáo lời này',
    reportTitle: 'Lời này có vấn đề gì?',
    reportNote: 'Người viết không biết ai đã báo cáo. Lời này sẽ biến khỏi máy bạn. Chọn lý do nào khác ngoài "Không hợp với chuyện của mình" thì bạn sẽ không nhận lời nào của người viết này nữa.',
    reportReasons: {
      worse: 'Đọc xong thấy tệ hơn',
      harmful: 'Làm tổn thương, xúc phạm, hoặc nhắc tới chuyện tự hại',
      mismatch: 'Không hợp với chuyện của mình',
      personal: 'Có tên, số điện thoại hay thông tin cá nhân',
      other: 'Lý do khác',
    },
    reportCancel: 'Thôi, không báo cáo',
    reportedBlocked: 'Đã báo cáo. Bạn sẽ không nhận lời nào của người viết này nữa.',
    reportedHidden: 'Đã ẩn lời này.',
    reportNotSent: 'Đã ẩn lời này, nhưng chưa gửi được báo cáo. Kiểm tra mạng.',
  },

  write: {
    sessionExpired: 'Phiên đăng nhập đã hết hạn. Đăng nhập lại rồi gửi — chữ bạn gõ vẫn còn đây.',
    limitReached: 'Bạn đã gửi đủ 5 lời trong 24 giờ qua. Chưa gửi thêm được.',
    sendError: 'Chưa gửi được. Lời vẫn còn đây — thử gửi lại sau một lát.',
    title: 'Viết một lời cho người lạ',
    doneTitle: 'Đã nhận lời của bạn',
    doneDetail:
      'Lời này sẽ được AI kiểm tra, thường trong vòng một ngày, rồi mới tới tay một người lạ. Muốn thu hồi thì vào Viết lời → Lời bạn đã viết.',
    done: 'Xong',
    intro: 'Lời này sẽ tới một người lạ vừa khóc vì chuyện tương tự. Hai bên không biết nhau.',
    writingRulesTitle: 'Quy tắc khi viết',
    writingRules: [
      'Kể điều từng giúp bạn; không cần khuyên, không phán xét.',
      'Không viết về cách làm hại bản thân; tránh “rồi sẽ ổn thôi” hay “đừng khóc nữa”.',
      'Không xúc phạm, không nội dung tình dục, không quảng cáo.',
      'Không để lại tên, số điện thoại, địa chỉ hay tài khoản mạng xã hội.',
    ],
    inputLabel: 'Lời cho người lạ',
    inputPlaceholder: 'Viết điều bạn từng muốn nghe.',
    counterA11y: (n: number, max: number) => `${n} trên ${max} ký tự`,
    shortBy: (n: number) => `Còn thiếu ${n} ký tự.`,
    languageLabel: 'Bạn viết bằng tiếng gì?',
    topicLabel: 'Lời này dành cho chuyện gì?',
    pickTags: (max: number, unknownLabel: string) =>
      `Chọn 1 hoặc ${max}. Lời hợp với bất kỳ ai đang buồn thì chọn “${unknownLabel}”.`,
    /** `others`: languages the Comfort will be translated into — every language except the one the writer chose. */
    consent: (others: Lang[]) =>
      `Bấm Gửi là bạn đồng ý: AI kiểm tra lời này và dịch sang ${joinList(others.map((lang) => LANG_NAMES[lang]))}, rồi gửi ẩn danh tới người lạ. Thu hồi được trong Viết lời → Lời bạn đã viết; ai đã nhận thì vẫn giữ bản của họ.`,
    signInAgain: 'Đăng nhập lại',
    send: 'Gửi',
    sending: 'Đang gửi…',
    leaveQuestion: 'Thoát mà chưa gửi?',
    leaveDetail: 'Lời bạn đang viết sẽ mất.',
    keepWriting: 'Viết tiếp',
  },

  /** Comforts the user wrote (comfort/mine.tsx). */
  myComforts: {
    status: {
      pending: 'Đang chờ duyệt',
      approved: 'Đã duyệt',
      rejected: 'Không được gửi đi',
      retracted: 'Đã thu hồi',
    },
    loadError: 'Chưa lấy được danh sách. Kiểm tra mạng rồi thử lại.',
    retractQuestion: 'Thu hồi lời này?',
    retractDetail:
      'Lời này sẽ không tới tay thêm ai nữa. Ai đã nhận thì vẫn giữ được. Thu hồi rồi không mở lại được.',
    retract: 'Thu hồi',
    retractError: 'Chưa thu hồi được. Kiểm tra mạng rồi thử lại.',
    keptByAccount: 'Lời bạn viết được giữ theo tài khoản.',
    signInToView: 'Đăng nhập để xem',
    empty: 'Chưa có lời nào.',
    retractA11y: (excerpt: string) => `Thu hồi lời: ${excerpt}`,
    irreversible: 'Không hoàn tác được',
    retracting: 'Đang thu hồi…',
    retry: 'Thử lại',
    retracted: 'Đã thu hồi.',
  },

  /** Account modal (account.tsx): sign in and create account on one screen. */
  account: {
    title: 'Tài khoản',
    // Depends on where the modal was opened from.
    intro: {
      send: 'Đăng nhập để gửi lời này. Lời bạn viết vẫn còn đây cho tới khi đóng app.',
      mine: 'Lời bạn viết được giữ theo tài khoản.',
      settings: 'Chỉ cần khi viết lời cho người lạ hoặc sao lưu nhật ký. Người đọc không thấy email của bạn.',
      sync: 'Đăng nhập để sao lưu nhật ký. Đổi máy thì đăng nhập lại là có lại những lần khóc.',
    },
    modeLabel: 'Đăng nhập hay tạo tài khoản',
    create: 'Tạo tài khoản',
    signedIn: 'Đã đăng nhập.',
    unlocking: 'Đang chuẩn bị khoá mã hoá nhật ký…',
    signingIn: 'Đang đăng nhập…',
    creating: 'Đang tạo tài khoản…',
    signInError: 'Không đăng nhập được. Kiểm tra lại email, mật khẩu và kết nối mạng.',
    createError: 'Không tạo được tài khoản. Thử lại sau một lát.',
    signInWithEmail: 'Đăng nhập bằng email này',
    forgot: 'Quên mật khẩu?',
    resetError: 'Chưa gửi được thư đặt lại mật khẩu. Thử lại sau một lát.',
    forgotNeedsEmail: 'Nhập email ở trên để nhận thư đặt lại mật khẩu.',
    resetSent: 'Đã gửi thư đặt lại mật khẩu.',
    checkInbox: 'Kiểm tra hộp thư',
    verifySent: 'Đã gửi thư xác minh tới',
    verifyNext: 'Mở thư, bấm vào liên kết trong đó rồi quay lại đây.',
    spamHint: 'Không thấy thư thì xem cả mục Spam hoặc Quảng cáo.',
    resend: 'Gửi lại thư',
    resendIn: (seconds: number) => `Gửi lại sau ${seconds} giây`,
    resent: 'Đã gửi lại thư.',
    otherEmail: 'Dùng email khác',
    verified: 'Tôi đã xác minh, đăng nhập',
    adult: 'Tôi từ 16 tuổi trở lên và đã đọc Chính sách quyền riêng tư.',
    readPolicy: 'Đọc Chính sách quyền riêng tư',
  },

  /** "Set a new password" (reset-password.tsx), opened from the link in the reset email. */
  reset: {
    title: 'Đặt mật khẩu mới',
    newPassword: 'Mật khẩu mới',
    save: 'Lưu mật khẩu',
    saved: 'Đã đổi mật khẩu.',
    error: 'Chưa đổi được mật khẩu. Thử lại sau một lát.',
    invalidLink: 'Liên kết này đã hết hạn, đã dùng rồi, hoặc không mở trên máy đã xin đặt lại. Gửi lại thư từ màn Tài khoản trên máy này.',
    retry: 'Thử lại',
    openAccount: 'Mở Tài khoản',
  },

  /** Supabase Auth errors; which code shows which text is AUTH_ERROR_KEY in supabase.ts. */
  authError: {
    emailRejected: 'Email này không dùng được. Kiểm tra lại địa chỉ, hoặc dùng email khác.',
    emailExists: 'Email này đã có tài khoản.',
    weakPassword: 'Mật khẩu này quá dễ đoán. Thử mật khẩu dài hơn, trộn chữ và số.',
    emailNotSent: 'Chưa gửi được thư xác minh, có thể vì đã gửi quá nhiều lần. Đợi một lúc rồi thử lại.',
    wrongCredentials: 'Email hoặc mật khẩu chưa đúng. Kiểm tra lại rồi thử lần nữa.',
    emailNotConfirmed: 'Email này chưa được xác minh. Mở thư xác minh trong hộp thư của bạn, bấm vào liên kết trong đó rồi đăng nhập lại.',
    samePassword: 'Mật khẩu mới phải khác mật khẩu cũ.',
  },

  /** Hotline screen (help.tsx). Line names and hours are in hotlines.ts. */
  help: {
    intro:
      'Nếu bạn đang nghĩ tới chuyện làm hại bản thân, hoặc thấy mình không an toàn, bạn không phải chịu một mình. Gọi một số dưới đây, hoặc nhắn cho một người bạn tin. Đang gặp nguy hiểm ngay lúc này thì gọi cấp cứu.',
    disclaimer: 'Tearnote không phải dịch vụ khẩn cấp và không thay thế chăm sóc của chuyên gia.',
    callNote: 'Nút Gọi mở màn quay số với số đã điền sẵn; bạn bấm gọi ở đó.',
    call: (phone: string) => `Gọi ${phone}`,
    callA11y: (name: string, phone: string) => `Gọi ${name}, số ${phone}`,
    text: (phone: string) => `Nhắn tin ${phone}`,
    textA11y: (name: string, phone: string) => `Nhắn tin cho ${name}, số ${phone}`,
    minorGroup: 'Dưới 18 tuổi',
    offHoursVN: 'Ngoài giờ trực của Ngày Mai, nếu đang nguy hiểm thì gọi 115.',
    findHelpline: 'Tìm đường dây ở nước bạn (findahelpline.com)',
    otherCountries: 'Nước khác',
    openWebsite: (name: string) => `Mở trang web ${name}`,
    footer: 'Danh sách có sẵn trong máy, mở được cả khi không có mạng. Số nào không gọi được thì thử số khác.',
    reviewed: (date: string) => `Danh sách được soát lần cuối ngày ${date}.`,
  },
  validation: {
    emailInvalid: 'Email chưa đúng dạng.',
    passwordRequired: 'Nhập mật khẩu.',
    passwordTooShort: 'Mật khẩu cần ít nhất 10 ký tự.',
    bodyTooShort: 'Lời còn ngắn quá.',
    bodyTooLong: 'Lời dài quá giới hạn.',
    tagsNone: 'Chọn ít nhất một chuyện ở trên.',
    tagsTooMany: 'Chỉ chọn được tối đa 2 chuyện.',
    langInvalid: 'Chọn ngôn ngữ bạn viết.',
    adultRequired: 'Cần xác nhận bạn từ 16 tuổi và đã đọc chính sách.',
  },
};

export default vi;
export type Dictionary = typeof vi;
