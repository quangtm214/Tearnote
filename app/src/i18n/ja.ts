import type { Lang } from './index';
import type { Dictionary } from './vi';

/**
 * Light です・ます, avoid あなた where possible. "泣いたこと" instead of Entry, "見知らぬ人からの / へのことば"
 * instead of Comfort (PRODUCT.md). Not yet reviewed by a native speaker — must be before Japanese users arrive.
 */
const LANG_NAMES: Record<Lang, string> = { vi: 'ベトナム語', en: '英語', ja: '日本語' };
const joinList = (names: string[]) =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join('、')}と${names[names.length - 1]}`;

const ja: Dictionary = {
  locale: 'ja-JP',
  // Some labels contain "、".
  tagSeparator: '／',

  common: {
    back: '戻る',
    close: '閉じる',
    networkError: '接続できませんでした。ネットワークを確認して、もう一度お試しください。',
    loading: '読み込み中…',
    keep: '残す',
    needHelp: '助けが必要なとき',
    help: '相談先',
    needHelpHint: '相談窓口の電話番号。オフラインでも開けます',
    thanked: 'お礼済み',
    autoTranslated: '自動翻訳済み',
    intensity: (n) => `強さは5段階中${n}`,
    signIn: 'ログイン',
    wordsYouWrote: '書いたことば',
    email: 'メールアドレス',
    emailPlaceholder: 'you@example.com',
    password: 'パスワード',
    passwordHint: '10文字以上。',
    showPassword: 'パスワードを表示',
    hidePassword: 'パスワードを隠す',
    leave: '戻る',
    openSettings: '設定を開く',
    remove: '削除する',
  },

  tab: { index: '日記', strangers: '見知らぬ人へ', calendar: 'カレンダー', settings: '設定' },

  /** "For strangers" tab ((tabs)/strangers.tsx). */
  strangers: {
    title: '見知らぬ人へのことば',
    intro: '書いたことばは、似たようなことで泣いたばかりの見知らぬ人に届きます。お互いに相手が誰かはわかりません。',
    rules: '送るにはアカウントが必要です。24時間に5件まで。送る前にAIが確認し、疑わしいことばや報告されたことばは運営者が見直します。',
    wordsYouWroteDetail: '読み返したり、取り下げたりできます。',
    writeOne: '見知らぬ人に書く',
  },

  card: {
    photos: (n) => `写真${n}枚`,
    recording: '録音',
    clipped: 'ことばがはさんであります',
    hasComfort: '見知らぬ人からのことばあり',
    hasComfortThanked: '見知らぬ人からのことばあり、お礼済み',
    listen: '聞く',
    pause: '一時停止',
    listenA11y: (label, seconds) =>
      `${label}、録音、${seconds >= 60 ? `${Math.floor(seconds / 60)}分` : ''}${seconds % 60}秒`,
    openPhotoHint: '写真を大きく表示します',
    closePhoto: '写真を閉じる',
  },

  duration: (minutes) =>
    minutes === null
      ? '覚えていない'
      : minutes === 5
        ? '数分'
        : minutes === 30
          ? '30分ほど'
          : minutes === 60
            ? '30分以上'
            : `${minutes}分`,

  timeline: {
    title: '泣いた日のこと',
    introWrite: '泣いたときのことを、書きたいときに記録できます。日記はこの端末に保存され、アカウントは要りません。',
    introStrangers: '受け取りたいときは、記録を開くと、似た経験をした見知らぬ人から匿名のことばが届きます。',
    introHelp: (help) => `安全だと感じられないときは「${help}」を。オフラインでも、すぐ電話できる番号が出ます。`,
    newEntry: '書きとめる',
  },

  tagPicker: {
    more: 'ほかのこと…',
    count: (max: number, n: number) => `${max}つまで · ${n}つ選択中`,
    groups: { sad: 'つらいこと', joy: 'うれしいこと', unknown: 'わからない' },
    done: '完了',
  },

  newEntry: {
    ago: (minutes) => (minutes === 0 ? 'さっき' : minutes === 60 * 24 ? '昨日' : `${minutes / 60}時間前`),
    recordingInterrupted: '録音が途中で止まりました。もう一度録音してください。',
    discard: '削除',
    noCameraPermission: 'カメラへのアクセスが許可されていません。端末の設定から許可できます。',
    cameraError: 'カメラを開けませんでした。もう一度お試しください。',
    libraryError: '写真を開けませんでした。もう一度お試しください。',
    noMicPermission: 'マイクへのアクセスが許可されていません。端末の設定から許可できます。',
    recordingStarted: '録音中',
    recordingError: '録音できませんでした。もう一度お試しください。',
    saveError: '写真か録音を保存できませんでした。もう一度「保存する」を押すか、減らしてから保存してください。',
    title: 'さっきは、\nどうでしたか？',
    intro: '全部書かなくても大丈夫です。いつでも保存できます。',
    whenLabel: 'いつ？',
    howLongLabel: 'どのくらい続いた？',
    howHeavyLabel: 'どのくらい強かった？',
    intensityLabel: '強さ',
    intensityValue: (n) => `5段階中${n}`,
    whyLabel: 'どんなことで？',
    maxTags: (n) => `${n}つまで。選ばなくても大丈夫です。`,
    notesLabel: 'ほかに書きたいことは？',
    heavyNote: '今、安全だと感じられないなら、ひとりで抱えなくて大丈夫です。',
    notesPlaceholder: '何を書いてもかまいません。',
    attachLabel: '写真や録音も残す？',
    attachLimit: (photos, minutes) =>
      `写真は${photos}枚まで、録音は1つ（${minutes}分まで）。`,
    removePhotoQuestion: 'この写真を削除しますか？',
    photoN: (index) => `写真${index}`,
    removePhotoHint: 'タップするとこの写真を削除します',
    recordingProgress: (elapsed, limit) => `録音中 · ${elapsed} / ${limit}`,
    stopRecording: '録音を止める',
    stopError: '止められませんでした。もう一度お試しください。',
    removeRecording: '録音を削除',
    removeRecordingQuestion: 'この録音を削除しますか？',
    takePhoto: '写真を撮る',
    pickPhoto: '写真を選ぶ',
    recordButton: '録音する',
    save: '保存する',
    cancel: 'やっぱり書かない',
    leaveQuestion: '保存せずに戻りますか？',
    leaveDetail: '保存していない文章、写真、録音は消えます。',
    keepWriting: '続ける',
    saved: '保存しました。',
  },

  calendar: {
    title: 'カレンダー',
    // "10月" does not fit a 22-wide cell at size 14; numbers alone are clear, and the spoken labels keep "月".
    monthLabel: (month) => String(month),
    monthSummary: (month, days) => `${month}月：泣いた日は${days}日。`,
    monthEmpty: (month) => `${month}月：泣いた日はありません。`,
    levelRange: (from, to) => (to === undefined ? `${from}以上` : `${from}から${to}`),
    legendA11y: (levels) => `色が明るいほど、重い日。数字はその日の重さの合計：${levels.join('、')}`,
    prevYear: '前の年',
    emptyYear: (year: number) => `${year}年はまだ泣いたことの記録がありません。`,
    nextYear: '次の年',
    legendTitle: '色が明るいほど、重い日。数字はその日の重さの合計',
    lookBackTitle: 'この90日',
    lookBackTooFew: 'もう少し記録がたまると、ここで振り返れます。',
    lookBackCount: (n: number) => `泣いたのは${n}回。`,
    lookBackTopics: (labels: string) => `多かったこと：${labels}。`,
    lookBackPeriod: { night: '深夜', morning: '朝', afternoon: '午後', evening: '夜' },
    lookBackHours: (period: string) => `いちばん多いのは${period}。`,
  },

  settings: {
    title: '設定',
    signedOut: 'ログアウトしました。',
    receiveComforts: '見知らぬ人からのことばを受け取る',
    receiveComfortsDetail: 'オフにすると、見知らぬ人からのことばは届かなくなります。記録はこれまでどおりです。',
    account: 'アカウント',
    signOut: 'ログアウト',
    signOutDetail: '泣いた記録はこの端末に残ります。',
    deleteAccount: 'アカウントを削除',
    deleteAccountDetail: 'アカウントと、サーバー上のあなたのデータをすべて完全に削除します。',
    deleteAccountQuestion: 'アカウントを削除しますか？',
    deleteAccountConfirmDetail: 'アカウント、暗号化されたバックアップ、見知らぬ人へ書いたことばはすべてサーバーから削除され、元に戻せません。この端末の泣いた記録はそのまま残ります。すでに相手が受け取ったことばは、相手の端末に残ります。',
    deleteAccountConfirm: 'アカウントを完全に削除',
    deletingAccount: 'アカウントを削除しています…',
    accountDeleted: 'アカウントを削除しました。',
    deleteAccountFailed: 'アカウントを削除できませんでした。接続を確認して、もう一度お試しください。',
    signInDetail: 'ログインしていません。見知らぬ人へのことばを書くときと、日記をバックアップするときだけ必要です。',
    language: '言語',
    sync: '日記をバックアップ',
    syncDetail:
      '泣いた記録、写真、録音を、あなたのパスワードで暗号化してサーバーにコピーし、機種変更のときに戻せるようにします。アカウントが必要です。',
    syncing: 'バックアップしています…',
    syncWaiting: 'まだバックアップできていません。ネットにつながったらもう一度試します。',
    syncedAt: (date: string, time: string) => `${date} ${time}にバックアップしました。`,
    syncOnQuestion: 'バックアップをオンにしますか？',
    syncOnDetail:
      'この端末の泣いた記録は、文章・写真・録音ごと、あなたのパスワードで暗号化してからTearnoteのサーバーにコピーされます。開けるのはパスワードを知っている人だけです。件数、サイズ、バックアップの日時はサーバーにもわかります。初回は鍵の準備に30秒ほどかかることがあります。パスワードを忘れるとバックアップは開けなくなります。いつでもオフにできます。',
    syncOnKeep: 'オンにしない',
    syncOn: 'オンにする',
    syncOffQuestion: 'バックアップをオフにしますか？',
    syncOffDetail: 'サーバー上のコピーは削除されます。この端末の泣いた記録はそのまま残ります。',
    syncOff: 'オフにしてコピーを削除',
    syncCancel: 'やめる',
    syncTurnedOn: 'バックアップをオンにしました。',
    syncTurnedOff: 'バックアップをオフにして、コピーを削除しました。',
    syncLocked: 'この端末ではバックアップがロックされています。続けるにはパスワードを入力してください。',
    syncLockedDetail:
      'バックアップは以前のパスワードでロックされているため開けません。前の端末でログインして開くか、バックアップをオフにしてからオンにし直してください（古いバックアップは削除されます）。',
    syncUnlock: 'パスワードを入力',
    syncBlocked: 'この端末は別のアカウントにバックアップしているため、このアカウントにはバックアップしません。',
    about: 'Tearnoteについて',
    dataDetail: '端末に残るもの、サーバーに送られるもの、読める人。',
    policy: 'プライバシーポリシー',
    contact: 'お問い合わせ',
  },

  privacy: {
    title: 'あなたのデータ',
    intro:
      'Tearnoteで日記をつけるのに、アカウントは要りません。端末に残るもの、サーバーに送られるもの、読める人をまとめました。',
    deviceTitle: '端末の中',
    device:
      '泣いた記録、メモ、写真、録音、受け取った見知らぬ人からのことば。アプリを削除すると消えます（バックアップした分を除く）。',
    serverTitle: '使ったときだけサーバーへ',
    server: [
      'ことばを受け取るとき：選んだできごとの種類、アプリの言語、この端末の匿名ID（初めて受け取るときに作成）。メモ・写真・録音は送られません。',
      'ことばを書くとき：書いたことば、言語、選んだ種類。確認と翻訳のため、Anthropic（米国）のAIが読みます。',
      'アカウント：メールアドレスと、元に戻せない形にしたパスワード。',
      'バックアップ（オンのとき）：泣いた記録・写真・録音を、端末を出る前にあなたのパスワードで暗号化します。サーバーにわかるのは件数、サイズ、日時だけです。',
      '報告：どのことばが、どんな理由で報告されたか。',
    ],
    whoTitle: '誰が読めるか',
    who: '見知らぬ人はあなたのことばを読みますが、あなたが誰かはわかりません。Tearnoteの運営者は、確認のために書かれたことばと報告されたことばを読めます。バックアップはあなたのパスワードで暗号化されます。パスワードは長いほど推測されにくくなります。',
    deleteTitle: '削除',
    delete:
      '記録を削除すると、そのバックアップも削除されます。バックアップをオフにすると、サーバー上のバックアップがすべて削除されます。この端末の日記は残ります。ログアウトしても、サーバーからは何も削除されません。すべて削除するには、設定 › アカウントを削除：メールアドレス、バックアップ、書いたことば（取り下げたものも含む）がサーバーから削除されます。この端末の日記は残ります。',
    notCare:
      'Tearnoteは、記録して、励ましのことばを受け取る場所です。緊急サービスではなく、専門家によるケアの代わりにはなりません。',
    readPolicy: 'プライバシーポリシーを読む',
  },

  entry: {
    receiveError: '受け取れませんでした。少ししてから、もう一度お試しください。',
    poolEmpty: (joyOnly) =>
      `${joyOnly ? 'この喜び' : 'このこと'}に寄せられたことばは、まだありません。今回は回数に数えません。`,
    limitReached: 'この24時間で3件受け取りました。今はこれ以上受け取れません。',
    notFound: '見つかりません',
    notFoundDetail: 'この記録は、もう端末にありません。',
    wordsFromStranger: '見知らぬ人からのことば',
    noneYet: 'まだことばは届いていません。',
    thank: 'ありがとう',
    request: '見知らぬ人からことばを受け取る',
    receivingOff: '見知らぬ人からのことばをオフにしています。設定で変更できます。',
    searching: 'ことばを探しています…',
    remove: 'この記録を削除する',
    removeQuestion: 'この記録を削除しますか？',
    removeDetail: (hasComfort: boolean) =>
      `文章、写真、録音が削除されます。元に戻せません。${hasComfort ? 'はさまれていた見知らぬ人からのことばも消えます。' : ''}`,
    removed: '削除しました。',
    requestNote:
      '押すと、選んだできごとの種類をサーバーに送って、合うことばを探します。メモ・写真・録音は送られません。',
    report: 'このことばを報告する',
    reportTitle: 'このことばの何が問題ですか？',
    reportNote: '誰が報告したかは、書いた人にはわかりません。このことばは端末から消えます。「自分のことと合っていない」以外を選ぶと、この人のことばは、もう届きません。',
    reportReasons: {
      worse: '読んで、つらくなった',
      harmful: '傷つける・侮辱する内容、または自傷に触れている',
      mismatch: '自分のことと合っていない',
      personal: '名前や電話番号など、個人の情報が入っている',
      other: 'その他',
    },
    reportCancel: 'やめる',
    reportedBlocked: '報告しました。この人のことばは、もう届きません。',
    reportedHidden: 'このことばを非表示にしました。',
    reportNotSent: 'このことばは非表示にしましたが、報告は送れませんでした。通信を確認してください。',
  },

  write: {
    sessionExpired:
      'ログインの有効期限が切れました。もう一度ログインしてから送ってください。書いた文章は残っています。',
    limitReached: 'この24時間で5件送りました。今はこれ以上送れません。',
    sendError: '送れませんでした。文章は残っています。少ししてから、もう一度お試しください。',
    title: '見知らぬ人への\nことばを書く',
    doneTitle: 'ことばを\n預かりました',
    doneDetail: 'AIの確認（通常1日以内）を経てから、見知らぬ人に届きます。取り下げるときは「見知らぬ人へ → 書いたことば」から。',
    done: '完了',
    intro:
      'このことばは、似たようなことで泣いたばかりの見知らぬ人に届きます。お互いに相手が誰かはわかりません。',
    writingRulesTitle: '書くときのルール',
    writingRules: [
      '自分の助けになったことを。アドバイスや評価はいりません。',
      '自分を傷つける方法には触れない。「きっと大丈夫」「泣かないで」も避けてください。',
      '悪口、性的な内容、宣伝は書かない。',
      '名前、電話番号、住所、SNSのアカウントは書かない。',
    ],
    inputLabel: '見知らぬ人へのことば',
    inputPlaceholder: 'あのとき聞きたかったことばを。',
    counterA11y: (n, max) => `${max}文字中${n}文字`,
    shortBy: (n) => `あと${n}文字必要です。`,
    languageLabel: '何語で書きますか？',
    topicLabel: 'どんなことへのことば？',
    pickTags: (max, unknownLabel) => `1つか${max}つ選んでください。誰にでも合うことばなら「${unknownLabel}」を。`,
    consent: (others) =>
      `「送る」を押すと、AIがこのことばを確認して${joinList(others.map((lang) => LANG_NAMES[lang]))}に翻訳し、匿名で見知らぬ人に届けることに同意します。取り下げは「見知らぬ人へ → 書いたことば」から。すでに受け取った人の手元には残ります。`,
    signInAgain: 'もう一度ログイン',
    send: '送る',
    sending: '送っています…',
    leaveQuestion: '送らずに戻りますか？',
    leaveDetail: 'いま書いていることばは消えます。',
    keepWriting: '書き続ける',
  },

  myComforts: {
    status: {
      pending: '確認待ち',
      approved: '承認済み',
      rejected: '送られませんでした',
      retracted: '取り下げ済み',
    },
    loadError: '一覧を読み込めませんでした。ネットワークを確認して、もう一度お試しください。',
    retractQuestion: 'このことばを取り下げますか？',
    retractDetail:
      'これ以上、誰にも届かなくなります。すでに受け取った人の手元には残ります。取り下げたら元に戻せません。',
    retract: '取り下げる',
    retractError: '取り下げられませんでした。ネットワークを確認して、もう一度お試しください。',
    keptByAccount: '書いたことばはアカウントに保存されます。',
    signInToView: 'ログインして見る',
    empty: 'まだありません。',
    retractA11y: (excerpt) => `取り下げる：${excerpt}`,
    irreversible: '元に戻せません',
    retracting: '取り下げ中…',
    retry: 'もう一度試す',
    retracted: '取り下げました。',
  },

  account: {
    title: 'アカウント',
    intro: {
      send: 'ログインすると、このことばを送れます。アプリを閉じるまでは、書いたことばは残っています。',
      mine: '書いたことばはアカウントに保存されます。',
      settings: '見知らぬ人へのことばを書くときと、日記をバックアップするときだけ必要です。読む人にメールアドレスが見えることはありません。',
      sync: 'ログインすると日記をバックアップできます。新しい端末でもう一度ログインすれば、泣いた記録が戻ります。',
    },
    modeLabel: 'ログインかアカウント作成か',
    create: 'アカウントを作る',
    signedIn: 'ログインしました。',
    unlocking: '日記の暗号化キーを準備しています…',
    signingIn: 'ログインしています…',
    creating: 'アカウントを作成しています…',
    signInError: 'ログインできませんでした。メールアドレス、パスワード、ネットワークを確認してください。',
    createError: 'アカウントを作れませんでした。少し待ってから試してください。',
    signInWithEmail: 'このメールアドレスでログイン',
    forgot: 'パスワードを忘れた場合',
    resetError: '再設定のメールを送れませんでした。少し待ってから試してください。',
    forgotNeedsEmail: '上にメールアドレスを入れると、再設定のメールが届きます。',
    resetSent: 'パスワード再設定のメールを送りました。',
    checkInbox: '受信箱を確認してください',
    verifySent: '確認メールを送った先：',
    verifyNext: 'メールを開いてリンクを押してから、ここに戻ってください。',
    spamHint: '見つからないときは、迷惑メールやプロモーションのフォルダも見てください。',
    resend: 'もう一度送る',
    resendIn: (seconds: number) => `${seconds}秒後にもう一度送れます`,
    resent: 'もう一度送りました。',
    otherEmail: '別のメールアドレスを使う',
    verified: '確認したのでログインする',
    adult: '16歳以上で、プライバシーポリシーを読みました。',
    readPolicy: 'プライバシーポリシーを読む',
  },

  reset: {
    title: '新しいパスワード',
    newPassword: '新しいパスワード',
    save: 'パスワードを保存',
    saved: 'パスワードを変更しました。',
    error: 'パスワードを変更できませんでした。少し待ってから試してください。',
    invalidLink: 'このリンクは期限切れか、すでに使われたか、再設定を申し込んだ端末とは別の端末で開かれています。この端末のアカウント画面からもう一度送ってください。',
    retry: 'もう一度試す',
    openAccount: 'アカウントを開く',
  },

  /** Supabase Auth errors; which code shows which text is AUTH_ERROR_KEY in supabase.ts. */
  authError: {
    emailRejected: 'このメールアドレスは使えません。アドレスを確認するか、別のメールアドレスを使ってください。',
    emailExists: 'このメールアドレスはすでに登録されています。',
    weakPassword: 'このパスワードは推測されやすいです。文字と数字をまぜて、もっと長くしてください。',
    emailNotSent: '確認メールを送れませんでした。送信回数が多すぎたのかもしれません。少し待ってから試してください。',
    wrongCredentials: 'メールアドレスかパスワードが違います。確認してもう一度試してください。',
    emailNotConfirmed: 'このメールアドレスはまだ確認されていません。受信箱の確認メールを開き、リンクを押してから、もう一度ログインしてください。',
    samePassword: '新しいパスワードは前のものと違うものにしてください。',
  },

  help: {
    intro:
      '自分を傷つけたい気持ちがあるとき、安全だと感じられないとき、ひとりで抱えなくて大丈夫です。下の番号に電話するか、信頼できる人に連絡してください。今まさに危険なら、救急に電話してください。',
    disclaimer: 'Tearnoteは緊急サービスではなく、専門家によるケアの代わりにはなりません。',
    callNote: '電話のボタンを押すと、番号が入った状態で電話アプリが開きます。発信はそこから行います。',
    call: (phone) => `${phone} に電話`,
    callA11y: (name, phone) => `${name}に電話、番号 ${phone}`,
    text: (phone) => `${phone} にメッセージ`,
    textA11y: (name, phone) => `${name}にメッセージ、番号 ${phone}`,
    minorGroup: '18歳未満の方',
    offHoursVN: 'Ngày Maiの受付時間外で危険なときは、115に電話してください。',
    findHelpline: 'お住まいの国の相談先を探す（findahelpline.com）',
    otherCountries: 'ほかの国',
    openWebsite: (name) => `${name}のウェブサイトを開く`,
    footer: 'この一覧は端末に保存されていて、オフラインでも開けます。つながらない番号があれば、別の番号を試してください。',
    reviewed: (date) => `一覧の最終確認日：${date}`,
  },
  validation: {
    emailInvalid: 'メールアドレスの形式が正しくありません。',
    passwordRequired: 'パスワードを入力してください。',
    passwordTooShort: 'パスワードは10文字以上にしてください。',
    bodyTooShort: 'ことばが短すぎます。',
    bodyTooLong: 'ことばが長すぎます。',
    tagsNone: '上から1つ以上選んでください。',
    tagsTooMany: '選べるのは2つまでです。',
    langInvalid: '書いた言語を選んでください。',
    adultRequired: '16歳以上であること、ポリシーを読んだことを確認してください。',
  },
};

export default ja;
