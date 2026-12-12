import type { Lang } from './index';
import type { Dictionary } from './vi';

/** "a cry" instead of Entry, "words from / for a stranger" instead of Comfort (PRODUCT.md). */
const LANG_NAMES: Record<Lang, string> = { vi: 'Vietnamese', en: 'English', ja: 'Japanese' };
const joinList = (names: string[]) =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const en: Dictionary = {
  locale: 'en-US',
  tagSeparator: '; ',

  common: {
    back: 'Back',
    close: 'Close',
    networkError: "Couldn't connect. Check your connection and try again.",
    loading: 'Loading…',
    keep: 'Keep',
    needHelp: 'Need help now',
    help: 'Help',
    needHelpHint: 'Hotline numbers, available even offline',
    thanked: 'thanked',
    autoTranslated: 'translated automatically',
    intensity: (n) => `intensity ${n} of 5`,
    signIn: 'Sign in',
    wordsYouWrote: 'Words you wrote',
    email: 'Email',
    emailPlaceholder: 'you@example.com',
    password: 'Password',
    passwordHint: 'At least 10 characters.',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    leave: 'Leave',
    openSettings: 'Open Settings',
    remove: 'Delete',
  },

  tab: { index: 'Journal', strangers: 'For strangers', calendar: 'Calendar', settings: 'Settings' },

  /** "For strangers" tab ((tabs)/strangers.tsx). */
  strangers: {
    title: 'Words for a stranger',
    intro: 'Your words will reach a stranger who just cried over something similar. Neither of you knows who the other is.',
    rules:
      "You need an account to send. Up to 5 in 24 hours. AI checks each one before it's sent; anything doubtful or reported is reviewed by a person.",
    wordsYouWroteDetail: 'Read them again, or withdraw them.',
    writeOne: 'Write to a stranger',
  },

  card: {
    photos: (n) => count(n, 'photo', 'photos'),
    recording: 'voice note',
    clipped: 'words tucked in here',
    hasComfort: 'has words from a stranger',
    hasComfortThanked: 'has words from a stranger, thanked',
    listen: 'Listen',
    pause: 'Pause',
    listenA11y: (label, seconds) =>
      `${label}, voice note, ${seconds >= 60 ? `${count(Math.floor(seconds / 60), 'minute', 'minutes')} ` : ''}${count(seconds % 60, 'second', 'seconds')}`,
    openPhotoHint: 'Opens the photo full size',
    closePhoto: 'Close photo',
  },

  duration: (minutes) =>
    minutes === null
      ? "Can't remember"
      : minutes === 5
        ? 'A few minutes'
        : minutes === 30
          ? 'Half an hour'
          : minutes === 60
            ? 'Over half an hour'
            : count(minutes, 'minute', 'minutes'),

  timeline: {
    title: 'Times I cried',
    introWrite: 'Write down the times you cry, whenever you need to. Your journal stays on your phone; no account needed.',
    introStrangers:
      'When you want, open a saved cry to receive anonymous words from a stranger who went through something similar.',
    introHelp: (help) => `If you don't feel safe, tap “${help}” for numbers you can call right away, even offline.`,
    newEntry: 'Write it down',
  },

  tagPicker: {
    more: 'Something else…',
    count: (max: number, n: number) => `Up to ${max} · ${n} picked`,
    groups: { sad: 'Sad things', joy: 'Happy things', unknown: 'Not sure' },
    done: 'Done',
  },

  newEntry: {
    ago: (minutes) =>
      minutes === 0 ? 'Just now' : minutes === 60 * 24 ? 'Yesterday' : `${count(minutes / 60, 'hour', 'hours')} ago`,
    recordingInterrupted: 'The recording stopped partway. Try again.',
    discard: 'Remove',
    noCameraPermission: "Tearnote can't use the camera yet. You can allow it in your phone's Settings.",
    cameraError: "Couldn't open the camera. Try again.",
    libraryError: "Couldn't open your photos. Try again.",
    noMicPermission: "Tearnote can't use the microphone yet. You can allow it in your phone's Settings.",
    recordingStarted: 'Recording',
    recordingError: "Couldn't record. Try again.",
    saveError: "Couldn't save the photos or voice note. Tap Save again, or remove some and save.",
    title: 'How was it?',
    intro: 'No need to fill in everything. Tap Save whenever you like.',
    whenLabel: 'When?',
    howLongLabel: 'How long did it last?',
    howHeavyLabel: 'How intense was it?',
    intensityLabel: 'Intensity',
    intensityValue: (n) => `${n} of 5`,
    whyLabel: 'What was it about?',
    maxTags: (n) => `Up to ${n}. Choosing none is fine too.`,
    notesLabel: 'Anything else to write?',
    heavyNote: "If you don't feel safe right now, you don't have to face it alone.",
    notesPlaceholder: 'Write anything.',
    attachLabel: 'Add a photo or voice note?',
    attachLimit: (photos, minutes) =>
      `Up to ${photos} photos and one ${minutes}-minute voice note.`,
    removePhotoQuestion: 'Remove this photo?',
    photoN: (index) => `Photo ${index}`,
    removePhotoHint: 'Tap to remove this photo',
    recordingProgress: (elapsed, limit) => `Recording · ${elapsed} / ${limit}`,
    stopRecording: 'Stop recording',
    stopError: "Couldn't stop. Try again.",
    removeRecording: 'Remove voice note',
    removeRecordingQuestion: 'Remove this voice note?',
    takePhoto: 'Take a photo',
    pickPhoto: 'Pick photos',
    recordButton: 'Record',
    save: 'Save',
    cancel: "Never mind, don't save",
    leaveQuestion: 'Leave without saving?',
    leaveDetail: 'Unsaved words, photos and voice notes will be lost.',
    keepWriting: 'Keep writing',
    saved: 'Saved.',
  },

  calendar: {
    title: 'Calendar',
    // "Jan"… does not fit a 22-wide cell on narrow phones; single letters are the usual year-grid labels.
    monthLabel: (month) => 'JFMAMJJASOND'[month - 1],
    monthSummary: (month, days) => `${MONTHS[month - 1]}: cried on ${count(days, 'day', 'days')}.`,
    monthEmpty: (month) => `${MONTHS[month - 1]}: no days with crying.`,
    levelRange: (from, to) => (to === undefined ? `${from} or more` : `${from} to ${to}`),
    legendA11y: (levels) => `Lighter means a heavier day. Numbers add up that day's intensity: ${levels.join(', ')}`,
    prevYear: 'Previous year',
    emptyYear: (year: number) => `No cries logged in ${year}.`,
    nextYear: 'Next year',
    legendTitle: 'Lighter means a heavier day. Numbers add up that day\'s intensity',
    lookBackTitle: 'Last 90 days',
    lookBackTooFew: 'Once you have a few more cries logged, this will help you look back.',
    lookBackCount: (n: number) => `${count(n, 'cry', 'cries')}.`,
    lookBackTopics: (labels: string) => `Most often about: ${labels}.`,
    lookBackPeriod: { night: 'late at night', morning: 'in the morning', afternoon: 'in the afternoon', evening: 'in the evening' },
    lookBackHours: (period: string) => `You cry most ${period}.`,
  },

  settings: {
    title: 'Settings',
    signedOut: 'Signed out.',
    receiveComforts: 'Receive words from strangers',
    receiveComfortsDetail:
      "When off, you won't receive any more words from strangers. Your journal stays the same.",
    account: 'Account',
    signOut: 'Sign out',
    signOutDetail: 'Your journal stays on this phone.',
    deleteAccount: 'Delete account',
    deleteAccountDetail: 'Permanently deletes your account and everything of yours on the server.',
    deleteAccountQuestion: 'Delete your account?',
    deleteAccountConfirmDetail: 'Your account, your encrypted backup and all the words you wrote for strangers will be deleted from the server and cannot be recovered. The cries on this phone stay as they are; words a stranger already received stay on their phone.',
    deleteAccountConfirm: 'Delete account permanently',
    deletingAccount: 'Deleting your account…',
    accountDeleted: 'Account deleted.',
    deleteAccountFailed: 'Could not delete your account. Check your connection and try again.',
    signInDetail: 'Not signed in. Only needed to write words for strangers or back up your journal.',
    language: 'Language',
    sync: 'Back up journal',
    syncDetail:
      'Copies your cries, photos and voice notes to the server, encrypted with your password, so you get them back on a new phone. Needs an account.',
    syncing: 'Backing up…',
    syncWaiting: "Not backed up yet. It will try again when you're online.",
    syncedAt: (date: string, time: string) => `Backed up at ${time}, ${date}.`,
    syncOnQuestion: 'Turn on backup?',
    syncOnDetail:
      "The cries on this phone, with their words, photos and voice notes, will be encrypted with your password before they are copied to Tearnote's server; only someone with the password can open them. The server can still see how many there are, their size and when they were backed up. The first time can take about half a minute to prepare the key. If you forget your password, the backup can't be opened again. You can turn it off anytime.",
    syncOnKeep: 'Not now',
    syncOn: 'Turn on backup',
    syncOffQuestion: 'Turn off backup?',
    syncOffDetail: 'The copy on the server will be deleted. The cries on this phone stay as they are.',
    syncOff: 'Turn off and delete copy',
    syncCancel: 'Never mind',
    syncTurnedOn: 'Backup is on.',
    syncTurnedOff: 'Backup is off and the copy is deleted.',
    syncLocked: 'The backup is locked on this phone. Enter your password to keep backing up.',
    syncLockedDetail:
      "The backup is locked with an older password, so it can't be opened. Sign in on your old phone to open it, or turn backup off and on to start a new one (the old one will be deleted).",
    syncUnlock: 'Enter password',
    syncBlocked: 'This phone backs up to another account, so it is not backing up to this one.',
    about: 'About Tearnote',
    dataDetail: 'What stays on your phone, what goes to the server, who can read it.',
    policy: 'Privacy policy',
    contact: 'Contact',
  },

  privacy: {
    title: 'Your data',
    intro:
      "You don't need an account to keep a journal in Tearnote. Here is what stays on your phone, what goes to the server, and who can read it.",
    deviceTitle: 'On your phone',
    device:
      'Your cries, notes, photos, voice notes and the words from strangers you received. Deleting the app deletes them, except what you backed up.',
    serverTitle: 'Sent to the server only when you use it',
    server: [
      'Receiving words: the topics you picked, the app language, and an anonymous ID for this phone (created the first time you receive). Notes, photos and voice notes are not sent.',
      "Writing words: what you wrote, its language and topics. Anthropic's AI (US) reads it to check and translate it.",
      "Account: your email, and your password in a form that can't be read back.",
      'Backup (if on): your cries, photos and voice notes, encrypted with your password before they leave the phone. The server only sees how many there are, their size and when.',
      'Reports: which words were reported and why.',
    ],
    whoTitle: 'Who can read it',
    who: 'Strangers read the words you write but never learn who you are. The people running Tearnote can read written and reported words to moderate them. Your backup is encrypted with your password; a longer password is harder to guess.',
    deleteTitle: 'Deleting',
    delete:
      'Deleting a cry deletes its backup too. Turning off backup deletes the whole backup from the server; the journal on this phone stays. Signing out deletes nothing from the server. To delete everything, go to Settings › Delete account: your email, backup and all the words you wrote, including withdrawn ones, are deleted from the server; the journal on this phone stays.',
    notCare:
      'Tearnote is a place to write things down and receive kind words. It is not an emergency service and does not replace professional care.',
    readPolicy: 'Read the full privacy policy',
  },

  entry: {
    receiveError: "Couldn't get any words just now. Try again in a little while.",
    poolEmpty: (joyOnly) =>
      `No one has written words for this${joyOnly ? ' joy' : ''} yet. This one doesn't count toward your limit.`,
    limitReached: "You've received words 3 times in the last 24 hours. You can't receive more yet.",
    notFound: 'Not found',
    notFoundDetail: 'This cry is no longer on this phone.',
    wordsFromStranger: 'Words from a stranger',
    noneYet: 'Nothing tucked in here yet.',
    thank: 'Thank you',
    request: 'Receive words from a stranger',
    receivingOff: "You've turned off words from strangers. You can change this in Settings.",
    searching: 'Looking for words…',
    remove: 'Delete this cry',
    removeQuestion: 'Delete this cry?',
    removeDetail: (hasComfort: boolean) =>
      `Its words, photos and voice note will be deleted. This can't be undone.${hasComfort ? ' The words from a stranger tucked in here will go too.' : ''}`,
    removed: 'Deleted.',
    requestNote:
      'Tapping sends the topics you picked to the server to find fitting words; your notes, photos and voice notes are not sent.',
    report: 'Report these words',
    reportTitle: "What's wrong with these words?",
    reportNote: "The writer won't know who reported it. These words will disappear from your phone. If you pick any reason other than \"Doesn't fit what I went through\", you won't receive words from this writer again.",
    reportReasons: {
      worse: 'It made me feel worse',
      harmful: 'Hurtful, insulting, or mentions self-harm',
      mismatch: "Doesn't fit what I went through",
      personal: 'Has a name, phone number or other personal details',
      other: 'Something else',
    },
    reportCancel: 'Cancel',
    reportedBlocked: "Reported. You won't receive words from this writer again.",
    reportedHidden: 'These words are hidden.',
    reportNotSent: "These words are hidden, but the report couldn't be sent. Check your connection.",
  },

  write: {
    sessionExpired: 'Your sign-in has expired. Sign in again and send — what you typed is still here.',
    limitReached: "You've sent 5 in the last 24 hours. You can't send more yet.",
    sendError: "Couldn't send. Your words are still here — try again in a little while.",
    title: 'Write words for a stranger',
    doneTitle: 'Your words were received',
    doneDetail:
      'AI will check these words, usually within a day, before they reach a stranger. To withdraw them, go to For strangers → Words you wrote.',
    done: 'Done',
    intro:
      'Your words will reach a stranger who just cried over something similar. Neither of you knows who the other is.',
    writingRulesTitle: 'Rules for writing',
    writingRules: [
      'Share what once helped you; no advice, no judgment.',
      'Nothing about ways to self-harm; avoid “it’ll be fine” or “stop crying”.',
      'No insults, sexual content or ads.',
      'No names, phone numbers, addresses or social media handles.',
    ],
    inputLabel: 'Words for a stranger',
    inputPlaceholder: 'Write what you once needed to hear.',
    counterA11y: (n, max) => `${n} of ${max} characters`,
    shortBy: (n) => `${count(n, 'more character', 'more characters')} needed.`,
    languageLabel: 'What language are you writing in?',
    topicLabel: 'What situation is it for?',
    pickTags: (max, unknownLabel) =>
      `Pick 1 or ${max}. If it fits anyone who is sad, pick “${unknownLabel}”.`,
    consent: (others) =>
      `By tapping Send, you agree that AI checks these words and translates them into ${joinList(others.map((lang) => LANG_NAMES[lang]))}, then they are sent anonymously to strangers. You can withdraw them in For strangers → Words you wrote; anyone who already received them keeps their copy.`,
    signInAgain: 'Sign in again',
    send: 'Send',
    sending: 'Sending…',
    leaveQuestion: 'Leave without sending?',
    leaveDetail: "The words you're writing will be lost.",
    keepWriting: 'Keep writing',
  },

  myComforts: {
    status: {
      pending: 'Waiting for review',
      approved: 'Approved',
      rejected: 'Not sent',
      retracted: 'Withdrawn',
    },
    loadError: "Couldn't load the list. Check your connection and try again.",
    retractQuestion: 'Withdraw these words?',
    retractDetail:
      "They won't reach anyone else. Anyone who already received them keeps them. This can't be undone.",
    retract: 'Withdraw',
    retractError: "Couldn't withdraw. Check your connection and try again.",
    keptByAccount: 'Words you write are kept with your account.',
    signInToView: 'Sign in to see them',
    empty: 'Nothing yet.',
    retractA11y: (excerpt) => `Withdraw: ${excerpt}`,
    irreversible: "Can't be undone",
    retracting: 'Withdrawing…',
    retry: 'Try again',
    retracted: 'Withdrawn.',
  },

  account: {
    title: 'Account',
    intro: {
      send: 'Sign in to send these words. What you wrote stays here until you close the app.',
      mine: 'Words you write are kept with your account.',
      settings: 'Only needed to write words for strangers or back up your journal. Readers never see your email.',
      sync: 'Sign in to back up your journal. On a new phone, sign in again to get your cries back.',
    },
    modeLabel: 'Sign in or create an account',
    create: 'Create account',
    signedIn: 'Signed in.',
    unlocking: 'Preparing your journal encryption key…',
    signingIn: 'Signing in…',
    creating: 'Creating account…',
    signInError: "Couldn't sign in. Check your email, password and connection.",
    createError: "Couldn't create the account. Try again in a moment.",
    signInWithEmail: 'Sign in with this email',
    forgot: 'Forgot password?',
    resetError: "Couldn't send the reset email. Try again in a moment.",
    forgotNeedsEmail: 'Enter your email above to get a reset link.',
    resetSent: 'Password reset email sent.',
    checkInbox: 'Check your inbox',
    verifySent: 'We sent a verification email to',
    verifyNext: 'Open it, tap the link inside, then come back here.',
    spamHint: "Can't find it? Look in Spam or Promotions too.",
    resend: 'Send again',
    resendIn: (seconds: number) => `Send again in ${seconds} s`,
    resent: 'Sent again.',
    otherEmail: 'Use another email',
    verified: "I've verified, sign in",
    adult: "I'm 16 or older and have read the Privacy Policy.",
    readPolicy: 'Read the Privacy Policy',
  },

  reset: {
    title: 'Set a new password',
    newPassword: 'New password',
    save: 'Save password',
    saved: 'Password changed.',
    error: "Couldn't change the password. Try again in a moment.",
    invalidLink: 'This link has expired, was already used, or was opened on a different phone from the one that asked. Send a new one from the Account screen on this phone.',
    retry: 'Try again',
    openAccount: 'Open Account',
  },

  /** Supabase Auth errors; which code shows which text is AUTH_ERROR_KEY in supabase.ts. */
  authError: {
    emailRejected: "This email can't be used. Check the address, or use another email.",
    emailExists: 'This email already has an account.',
    weakPassword: 'This password is too easy to guess. Try a longer one that mixes letters and numbers.',
    emailNotSent: "Couldn't send the verification email, maybe because of too many tries. Wait a while and try again.",
    wrongCredentials: "The email or password isn't right. Check them and try again.",
    emailNotConfirmed: "This email isn't verified yet. Open the verification email in your inbox, tap the link in it, then sign in again.",
    samePassword: 'The new password must be different from the old one.',
  },

  help: {
    intro:
      "If you're thinking about hurting yourself, or you don't feel safe, you don't have to go through it alone. Call one of the numbers below, or message someone you trust. If you're in danger right now, call emergency services.",
    disclaimer: 'Tearnote is not an emergency service and does not replace professional care.',
    callNote: 'The Call button opens your dialer with the number filled in; you place the call from there.',
    call: (phone) => `Call ${phone}`,
    callA11y: (name, phone) => `Call ${name}, number ${phone}`,
    text: (phone) => `Text ${phone}`,
    textA11y: (name, phone) => `Text ${name}, number ${phone}`,
    minorGroup: 'Under 18',
    offHoursVN: "Outside Ngày Mai's hours, call 115 if you're in danger.",
    findHelpline: 'Find a helpline in your country (findahelpline.com)',
    otherCountries: 'Other countries',
    openWebsite: (name) => `Open the ${name} website`,
    footer: "This list is stored on your phone and opens even offline. If a number doesn't go through, try another.",
    reviewed: (date) => `List last checked on ${date}.`,
  },
  validation: {
    emailInvalid: "That email doesn't look right.",
    passwordRequired: 'Enter your password.',
    passwordTooShort: 'Your password needs at least 10 characters.',
    bodyTooShort: 'Your words are too short.',
    bodyTooLong: 'Your words are over the limit.',
    tagsNone: 'Pick at least one situation above.',
    tagsTooMany: 'You can pick up to 2 situations.',
    langInvalid: 'Pick the language you wrote in.',
    adultRequired: "Please confirm you're 16 or older and have read the policy.",
  },
};

export default en;
