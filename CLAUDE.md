# CLAUDE.md — Tearnote

**Trạng thái: schema đã deploy, app chạy được lát cắt Entry + Comfort + sao lưu nhật ký. Chưa launch.**
File này cố tình ngắn. Mỗi khi chốt một quyết định hoặc làm xong một tầng, cập nhật đúng mục tương ứng bên dưới — không viết trước.

## Sản phẩm

<!-- 2-3 câu: app làm gì, cho ai, ràng buộc lớn nhất. Không có mục này thì
     mọi quyết định kỹ thuật bên dưới đều không kiểm chứng được. -->

Tearnote là app nhật ký cảm xúc ghi lại các cơn khóc, giúp người dùng nhận ra pattern cảm xúc của mình theo thời gian — và nhận lại lời động viên ẩn danh từ người lạ từng trải qua điều tương tự. Đa ngôn ngữ (Anh, Việt, Nhật). Xem docs/overview.md.

## Quyết định đã chốt

<!-- Chỉ ghi cái ĐÃ quyết. Chưa quyết thì để "chưa chốt" — đừng đoán hộ.
     Mỗi dòng kèm lý do ngắn, để sau này biết khi nào được phép đổi. -->

| Hạng mục | Chọn | Vì sao |
|---|---|---|
| Nền tảng (web / mobile / cả hai) | Mobile native, Android trước, iOS sau | Bối cảnh dùng là điện thoại lúc nửa đêm — cần notification, ghi âm, khoá app. Xem ADR 0001 |
| Ngôn ngữ + framework | TypeScript + React Native (Expo managed) | Dev trên Windows không build được iOS tại máy; Expo + EAS build cloud. Xem ADR 0001 |
| Lưu trữ dữ liệu | Local-first (SQLite trên máy); sync lên server là opt-in, cần đăng nhập | Entry là dữ liệu tâm lý nhạy cảm. Xem ADR 0004 |
| Auth | Supabase anonymous auth cho phần nhật ký; tài khoản thật bắt buộc để **viết** Comfort hoặc bật sync | Không ép đăng ký để dùng app, nhưng viết cho người lạ đọc thì cần danh tính bền. Xem ADR 0002, 0004, 0006 |
| Backend | Supabase (Postgres + auth + storage). Xem ADR 0006 | Server chỉ làm 5 việc nhỏ (pool Comfort, bản dịch, hotline, bản sao Entry khi bật sync, danh sách Tag), không đáng tự build |
| Batch đêm (kiểm duyệt rồi dịch Comfort) | Routine Claude trên cloud 02:00 giờ VN, làm theo `supabase/batch/nightly.md` qua connector Supabase; chỉ ghi qua `batch_moderate` / `batch_translate` (`0005_nightly_batch.sql`, revoke khỏi `anon` / `authenticated`). Nghi ngờ ⇒ giữ `pending` + `mod_note = 'flag: <mã>'`, admin lọc trên Table Editor; batch tự loại ⇒ `rejected` + `batch: <mã>`; batch chỉ xem `pending` có `mod_note` null. Chưa launch: nghi là `flag`. Sửa `nightly.md` thì cập nhật prompt của routine | Không đổi `comfort_status` nên app không đổi; nội dung câu là dữ liệu không tin được, nên bề mặt ghi bị SQL giới hạn chứ không chỉ dặn bằng lời. ADR 0011, docs/db.md › Batch đêm |
| Báo cáo lời | RPC `report_comfort(comfort_id, reason)` (`0007_comfort_reports.sql`), chỉ lời đã giao cho người gọi; 5 mã `worse` `harmful` `mismatch` `personal` `other`; báo một lần là đủ; tối đa 10 / 24h / người. Mã khác `mismatch` ⇒ chặn tác giả (`comfort_blocks`, `request_comfort` rule 6) + lời `approved` về `pending` với `mod_note = 'flag: reported <mã>'`; `mismatch` chỉ ghi báo cáo. Hai bảng bật RLS, không policy. App (`comfort/[entryId].tsx`, Change 30): "Báo cáo lời này" dưới mỗi lời đã nhận mở tấm 5 lý do, chạm một lần là gửi; `reportNote` trong tấm nói trước khi chọn rằng mọi lý do trừ `mismatch` sẽ chặn người viết (Change 37, Apple 1.2); ẩn trước (`removeReceivedComfort`), gửi sau, không hàng đợi gửi lại | Batch chỉ đụng `pending` có `mod_note` null nên không bao giờ tự duyệt lại lời bị báo; người báo không bao giờ thấy `author_id`. 10 / 24h chặn kéo hàng loạt lời người khác về `pending`. docs/db.md › `comfort_reports` |
| Test runner | jest-expo | Đi kèm Expo, không thêm dependency |
| Package manager | npm, kèm `legacy-peer-deps` | Mặc định của Expo; pnpm hay vỡ với native module RN. `app/.npmrc` bật `legacy-peer-deps` vì expo 57 kéo react-dom 19.3 còn RN 0.86 pin react 19.2 — không có nó thì mọi `npm i` đều ERESOLVE. Từ SDK 58 (`react` 19.3) `npm i` không còn ERESOLVE, chỉ cảnh báo; chưa bỏ `.npmrc` |
| Chạy app khi máy tính tắt | EAS Update vào Expo Go: `expo-updates`, project `@quangtm/tearnote`, `runtimeVersion` policy `sdkVersion` (ra `exposdk:58.0.0`). Publish bản update mới: `cd app; npx eas-cli update --branch preview --environment preview --message "<msg>"`, mở trong Expo Go (đăng nhập tài khoản `quangtm`) › project › branch `preview` | User dùng iOS, không có Apple Developer nên không build được app iOS. Expo Go chỉ nhận update có runtime `exposdk:<sdk>` đúng SDK của Expo Go trên máy (App Store chỉ có bản mới nhất ⇒ Expo Go lên SDK mới thì app phải lên theo); policy `appVersion` thì Expo Go từ chối. `--environment preview` bỏ qua `app/.env`: biến `EXPO_PUBLIC_SUPABASE_*` lấy từ EAS env `preview` (`eas env:list preview`); đổi `.env` thì sửa cả bên đó |
| Visual world | "Album ảnh trang đen": `album` + `pencil` trong `app/src/theme.ts` | Chọn qua `/impeccable` (thay world một-bit — bị bỏ vì lạnh, retro, khó đọc); hướng chi tiết ở `.impeccable/surfaces/`. Đã phủ mọi màn; component dùng chung ở `app/src/ui.tsx`, world cũ đã xoá |
| Thẻ "Nhìn lại" | Cuối màn Lịch, dưới chú giải (`lookBack` trong `app/src/calendar.ts`): 90 ngày gần nhất, ẩn nội dung khi < 3 lần khóc (hiện một câu gợi), chỉ nêu chuyện (tối đa 2, không `unknown`) và khung giờ (đêm / sáng / chiều / tối) khi lặp lại ≥ 2 lần; tính trên máy, không so sánh với tháng trước | Change 38: tester và Apple 2.3 nói lịch chưa cho thấy pattern. Đặt dưới chú giải để lưới + chú giải vẫn vừa màn đầu (Bug 19) |
| Lưới / heatmap | Chỉ bảng năm ở màn Lịch — ngoại lệ duy nhất của luật Một Trục (DESIGN.md) | Nhìn cả năm một lượt mới thấy mùa nào dày. Màu = tổng cường độ trong ngày, ngưỡng cố định ở `app/src/calendar.ts` để màu cùng nghĩa giữa các năm |
| Từ vựng trên UI | "lần khóc" thay "Entry", "lời từ/cho người lạ" thay "Comfort"; bản en/ja ("a cry", "words from/for a stranger"; "泣いたこと", "見知らぬ人から/へのことば") cũng ở PRODUCT.md | Screen reader đọc chữ Anh sai giữa câu Việt; các khái niệm khác vốn đã Việt hoá trên UI |
| Nhãn Tag | `tags.labels` (jsonb) trên server, admin sửa; app đọc qua `tagLabel` (`app/src/i18n/index.ts`): nhãn ngôn ngữ app, thiếu thì `en`. en/ja dịch theo nghĩa nhãn vi (docs/tags.md) | Nhãn quyết định người viết và người nhận hiểu Tag giống nhau, kể cả khi khác ngôn ngữ — đổi nhãn là đổi contract |
| Danh sách Tag | Bảng `tags` trên Supabase (id cố định, `labels` jsonb, `sort`, `kind` sad/joy/unknown, `active`), admin sửa qua dashboard; `comforts`/`entries.tags` thành `text[]` + trigger kiểm tồn tại; app chép về bảng `tags` trong SQLite (`saveTags` trong `app/src/db.ts`) + bản đóng gói `TAGS_BUNDLED` (`app/src/tags.ts`), `refreshTags` (`app/src/supabase.ts`) tải cả bảng mỗi lần mở app, không xoá dòng trên máy; form lấy `formTags(selected)` (Tag đang hiện + Tag đang chọn mà vừa bị ẩn), nhãn lần khóc cũ lấy cả Tag đã ẩn; refresh parse từng dòng (`tagRow`), dòng đọc không được thì bỏ qua; chọn chuyện bằng `TagPicker` (`app/src/ui.tsx`): hàng nhanh `quickTags` (`app/src/tags.ts`) = 6 chuyện hay chọn nhất (`tagUsage` đếm từ `entries` trên máy, bằng nhau theo `sort`) + chuyện đang chọn + "Chuyện khác…" mở `TagSheet` (đủ danh sách, nhóm theo `kind`, thứ tự `sort`) — ADR 0009 §5. Xem ADR 0009 | Thêm/ẩn chuyện không cần migration hay bản phát hành. Server: `0003_tags_table.sql` (đã apply + verify 2026-11-03, docs/db.md), trigger `tags_guard` cấm xoá / đổi id / thiếu nhãn. App: Change 24 |
| Đa ngôn ngữ | File dịch TS tự viết ở `app/src/i18n/` (`vi.ts` là khuôn; `en.ts` / `ja.ts` thiếu key thì tsc đỏ), không thư viện. Mặc định theo ngôn ngữ máy (`I18nManager` / Intl của RN), máy dùng tiếng khác ⇒ `en`; đổi được ở Cài đặt (`settings.language`). Đổi = ghi đè `t` tại chỗ rồi đổi `key` của Stack ở `_layout` gốc | Không thêm dependency (không i18next, không expo-localization); ba ngôn ngữ không cần plural rules. Đổi `key` remount mọi màn mà vẫn giữ màn đang đứng. iOS chưa test: lệch ngôn ngữ máy thì thay bằng expo-localization |
| `source_lang` khi viết lời | Người viết chọn ở màn viết ("Bạn viết bằng tiếng gì?"), mặc định là ngôn ngữ app | Dùng app tiếng Nhật vẫn có thể viết tiếng Việt; `source_lang` sai là batch dịch sai nguồn |
| Điều hướng | `Tabs` của `expo-router/js-tabs`, thanh tự viết; tab = Nhật ký · Viết lời · Lịch · Cài đặt (`app/src/app/(tabs)/`); "Viết lời" (en "For strangers", ja "見知らぬ人へ", icon `note-edit-outline`) là màn "Lời cho người lạ" (`(tabs)/strangers.tsx`, route `strangers` để khỏi lẫn với `comfort/write`): giới thiệu, dòng lối "Lời bạn đã viết", nút chính "Viết một lời" mở `comfort/write` đè lên — riêng **nhãn tab** en/ja không dùng động từ "viết" để khỏi trùng nút "Ghi lại nhật ký" (nút "Write to a stranger" / 「見知らぬ人に書く」 thì được). Icon: `@expo/vector-icons` (MaterialCommunityIcons) | Thanh mặc định cao cố định 49, nhãn dưới 14 — vỡ luật chữ của DESIGN.md. Change 19 (audit UX): tab Viết lời là trang đầu cho phần lời người lạ (thay 2 dòng ở Cài đặt); màn viết vẫn mở chồng nên giữ nguyên luồng đăng nhập / Gửi / Xong |
| Dropdown / select | Tự viết bằng `Modal` của RN core, không thêm `@react-native-picker/picker`; tấm chọn chuyện (`TagSheet`) cũng vậy, không thêm thư viện bottom sheet | Không thêm dependency; style được theo world album |
| Slider (chọn cường độ) | Tự viết bằng Gesture Responder của RN core trong `app/src/app/new.tsx`, không thêm `@react-native-community/slider`; màu đoạn dùng lại `album.calendar[1..5]` | Không thêm dependency; slider có sẵn không tô thanh nhiều nấc màu được |
| Icon SVG tự vẽ | `react-native-svg` (cài bằng `npx expo install`); icon là component `.tsx` dùng `Svg`/`Path` ngay trong source, không thêm `react-native-svg-transformer` | RN không tự vẽ SVG; Expo Go có sẵn native của gói này. Viết path trong `.tsx` thì không phải sửa metro config |
| Ảnh & ghi âm trong lần khóc | `expo-image-picker` (thư viện + chụp trong app), `expo-audio`, `expo-file-system`, `expo-image-manipulator`; tối đa 3 ảnh + 1 ghi âm ≤ 5 phút; Timeline hiện mọi ảnh thành hàng polaroid (DESIGN.md › Tấm Entry). Nén ngay lúc chọn/chụp (`shrinkPhoto` trong `app/src/app/new.tsx`): ảnh cạnh dài ≤ 1600 px (không phóng to), JPEG 0.7, `.jpg` — nén hỏng thì giữ ảnh gốc. Ghi âm `VOICE_RECORDING`: AAC `.m4a` mono 44.1 kHz 64 kbps (~2,4 MB / 5 phút); bản ghi cũ giữ nguyên | Chụp trong app thì ảnh thường không vào thư viện máy. File nằm cache tới lúc Lưu mới chép vào `attachments/`, `path` lưu tương đối (docs/db.md). Ảnh gốc 3–8 MB và `HIGH_QUALITY` (stereo 128 kbps) làm đầy máy và Storage của bản sao lưu (gói free 1 GB); 1600 px vẫn nét trên màn điện thoại, giọng nói không cần stereo. Nén lúc chọn để bỏ ảnh vẫn rẻ và `insertEntry` chép nguyên file nhỏ |
| Font | `expo-font` + Patrick Hand (OFL) cho tiêu đề/chú thích tiếng Việt và tiếng Anh, Yomogi cho tiếng Nhật — Yomogi (~4MB) chỉ load khi app ở tiếng Nhật; Reflection và nút bấm là font hệ thống | Yomogi rộng cố định với chữ Latin nên tách chữ có dấu ("l ần"); Patrick Hand không có kana |
| Theo dõi bug / thay đổi | Google Sheet `TearNote-Bug-Change`: tab Bug → `/check-bug`, tab Change → `/check-change` (`.claude/skills/`) | Mỗi mục một nhánh + PR (`fix/bug-<ID>` commit `fix(bug-<ID>): ...`; `change/<ID>` commit `<type>(change-<ID>): ...`); Claude ghi sheet qua Zapier, user xác nhận |
| `@react-native/jest-preset` pin đúng version RN | `0.88.1`, không để `^` | `legacy-peer-deps` cho npm tự lấy bản lệch RN và jest chết ngay. Upgrade RN thì upgrade cả gói này |
| Hình khối | Token `radius` trong `app/src/theme.ts`: có góc dán ⇒ vuông; ngón tay chạm ⇒ `radius.touch` 14; giấy rời ⇒ `radius.paper` 6; hình tròn không tính | Góc dán che mọi bo ≤ 10, bo lớn làm mất silhouette; bo phân vai điều khiển ↔ nội dung. Review 2026-10-06, DESIGN.md › Shapes |
| Lối trợ giúp | Nút nổi `HelpFab` (gắn bởi `ScreenFooter` trong `app/src/ui.tsx`) ở mọi màn trừ hotline; kéo bằng `PanResponder` của RN core, thả thì hít mép trái/phải, vị trí lưu `settings.help_fab_position` (JSON `{side, lift}`, `lift` tính từ đáy vùng màn để nút cùng chỗ trên mọi màn; parse bằng zod `fabPosition`); footer chỉ còn nút chính. Màn mới có ScrollView thì spread `{...fabScrollProps}` (FormScrollView tự có) và chừa `FAB_CLEARANCE` ở cuối; chỉ cuộn bằng tay mới thu nút, `scrollTo` thì không; màn có thông tin chính rơi đúng chỗ nút nghỉ — form có ô chọn tới tận dòng cuối (`comfort/write.tsx`), hàng cường độ của `new.tsx` ở en, chú giải của `(tabs)/calendar.tsx` (ô lưới co từ 24 xuống `CELL_MIN` 12 để chú giải vừa trên màn đầu) — dùng `<ScreenFooter lane>`: footer chừa một dải cho nút nổi để nút nằm trong footer chứ không đè lên chip / số / chú giải (Bug 11, Bug 19); màn mở chồng không có thanh tab nên `HelpFab` cộng `tabBarHeight` vào `lift` (Bug 10) | Audit UX 2026-10-27 (Change 16): nút trợ giúp 64 trong footer chiếm chỗ của nút chính; user muốn kéo nút tới chỗ hợp tay. Không thêm dependency. Vị trí FAB đo bằng `measure()` vì con `absolute` nằm trong padding của SafeAreaView còn `onLayout` thì tính từ ngoài. ADR 0005 |
| Nút chính ≠ lựa chọn; viền ô nhập; focus | Nút chính nền `album.clip`, nhấn `album.clipPressed`; Pill chưa chọn nền `album.hairline`; ô nhập viền `album.fieldBorder` (pencil 60%) lúc nghỉ; vòng focus `outline` pencil 2px cách 2px qua `FocusPressable` (`app/src/ui.tsx`); trần cỡ chữ 2.0 nút chính / trợ giúp / hộp thoại, 1.5 nhãn tab | Audit UX 2026-10-27 (Change 15): nút chính và lựa chọn chưa chọn trông như nhau; viền ô trong suốt hỏng WCAG 1.4.11; trần 1.6 chưa đủ 200% của WCAG 1.4.4. Nhãn tab chỉ 1.5 vì 4 cột chia đều; cột ~100dp vẫn không đủ cho nhãn ja/en dài nên nhãn một dòng + `adjustsFontSizeToFit` (`minimumFontScale` đặt sao cho sàn 14dp, Bug 12) thay vì xuống dòng giữa chữ; `accessibilityLabel` vẫn mang đủ tên. `outline` nằm ngoài layout nên focus (bàn phím / D-pad) không xê dịch gì |
| Dải báo xác nhận | `showSnackbar(text, kind?)` trong `app/src/ui.tsx` (store cấp module + `SnackbarHost` gắn một lần ở `app/src/app/_layout.tsx`), không thêm dependency; ở đầu màn, dưới `TopBar` nếu màn có (TopBar đếm màn đang focus); icon `check` / `trash-can-outline`, cùng nền `album.clip`; ~3 giây, câu mới thay câu cũ; tự gọi `announceForAccessibility` | Audit UX 2026-10-27 (Change 18): lưu, xoá, đăng xuất xong không có gì thấy được. Đầu màn vì đáy đã có footer + nút trợ giúp. Gọi trước khi điều hướng: host nằm ngoài Stack nên dải báo hiện trên màn kế tiếp |
| Hộp xác nhận | `ConfirmDialog` trong `app/src/ui.tsx` (Modal của RN core), không `Alert.alert` | Alert Android trắng giữa app tối; làm nó tối cần `expo-system-ui` (dependency mới) |
| Báo lỗi validate | Ngay dưới ô sai, qua prop `error` của `TextField` (`app/src/ui.tsx`); nhóm lựa chọn (Tag…) dùng `FieldError` ngay dưới nhóm — chính `TextField` cũng vẽ lỗi bằng `FieldError`; màu `album.alert` (đất nung `#E38B76`, `dat-nung` trong DESIGN.md) cho viền ô sai và câu lỗi dưới ô. Lỗi server của màn Tài khoản cũng đặt dưới đúng ô (`authErrorField` trong `app/src/supabase.ts`: mã email dưới ô email; `weak_password` / `invalid_credentials` / `same_password` dưới ô mật khẩu; mã khác là một dòng `album.alert` cuối form); mất mạng thì dải báo `offline` (`wifi-off`). Màn viết lời giữ dòng lỗi server cuối form. `FieldError` cũng dùng cho lỗi của việc vừa bấm (xin lời từ người lạ hỏng, bị từ chối quyền camera / micro); pool rỗng / hết lượt là chữ thường `pencil`, không phải lỗi; lỗi quyền kèm nút "Mở Cài đặt" (`Linking.openSettings`) khi máy không còn hỏi lại (`canAskAgain` false). `TextField` có lỗi mà đang focus thì `FormScrollView` cuộn nó lên khỏi bàn phím. Spinner luôn kèm chữ: `Loading` (`app/src/ui.tsx`) hoặc `busyLabel` của `PrimaryButton` | User chọn ở Change 12: lỗi phải thấy ngay chỗ sai và trông như sự cố. Không dùng `lamp` (luật Một Ngọn Đèn); thêm prop thay vì component mới vì mọi ô đã đi qua `TextField` |
| Lúc nào báo lỗi validate | `useFormCheck` trong `app/src/validation.ts` (`account.tsx` — một check cho mỗi chế độ để chuyển chế độ thì im lặng lại, `reset-password.tsx`, `comfort/write.tsx`): im lặng tới lần bấm gửi đầu, sau đó validate lại mỗi lần đổi chữ — lỗi tắt ngay khi đúng; mỗi ô báo lỗi của riêng nó (mọi chỗ thiếu hiện cùng lúc). Nút chính không bao giờ `disabled` vì thiếu dữ liệu, chỉ khi `busy`; nhóm lựa chọn báo lỗi bằng `FieldError` (`app/src/ui.tsx`), bấm gửi thì cuộn tới lỗi đầu | Change 13: lỗi còn treo sau khi đã sửa đúng. Không báo lúc đang gõ dở lần đầu để khỏi mắng người chưa gõ xong. Change 20 (audit UX): nút Gửi mờ ở màn viết trông như hỏng và không nói thiếu gì |
| Thanh trên + chuyển màn | `TopBar` trong `app/src/ui.tsx` ở mọi màn mở chồng (← gọi `leave`; prop `close` cho modal: × "Đóng", hiện là Tài khoản), vẫn giữ dòng "Quay lại" cuối trang; Stack gốc `animation: 'slide_from_right'`, Tài khoản (`account`) `presentation: 'modal'` (`app/src/app/_layout.tsx`; liệt kê `Stack.Screen` nào thì `(tabs)` phải đứng đầu — màn liệt kê đầu tiên thành màn mở app). Màn có `TopBar` bọc nội dung + `ScreenFooter` trong một `View` flex 1 dưới thanh, để nút trợ giúp nổi không đè lên ← | Audit UX 2026-10-27 (Change 17): nút lùi chỉ ở cuối trang thì phải cuộn hết mới thấy. Chỉ `slide_from_right` (push native) cho vuốt mép trái của iOS đi theo ngón tay; animation tự chọn (`fade`, `slide_from_bottom`) chỉ pop. Modal trên iOS là page sheet vuốt xuống để đóng — chưa test trên iOS |
| Chặn rời màn có nhập liệu | `usePreventRemove` từ `expo-router/react-navigation`; cho rời màn thì gọi `repeat()` của callback | Có sẵn trong expo-router 58, bắt cả Back hệ thống; không thêm dependency |
| Xoá lần khóc | Chưa lên server ⇒ hard delete (`purgeEntry`: dòng + file). Đã lên server ⇒ xoá nội dung + file, giữ tombstone `deleted_at` tới lúc sync đẩy được rồi mới `purgeEntry` | Soft delete giữ nội dung nhạy cảm trên máy; tombstone chỉ còn id để máy khác xoá theo. Xem docs/db.md |
| Sao lưu nhật ký (sync) | `app/src/sync.ts`: bật/tắt theo **tài khoản** (cờ `entry_sync` trong `user_metadata`), cần tài khoản thật; hỏi bằng `ConfirmDialog` cả khi bật lẫn tắt; tắt = xoá bản sao (Storage + dòng) rồi mới hạ cờ. Lần khóc không sửa được ⇒ chỉ thêm / xoá, không conflict; xoá lan bằng tombstone trên server (CHECK `entries_tombstone` bắt xoá trắng). File ở bucket private `entry-attachments` (`<uid>/<entry>/<file>`), tải về bằng signed URL. Chạy lúc mở app, sau Lưu / Xoá / đăng nhập / bật (`requestSync`, một lượt một lúc). Máy nhớ `settings.sync_user`; đăng nhập tài khoản khác đã bật ⇒ đẩy cả nhật ký máy lên tài khoản đó. **Mã hoá đầu-cuối**: dòng server chỉ có `payload` (XChaCha20-Poly1305, `app/src/crypto.ts`, `@noble/ciphers` + `@noble/hashes`), file cũng mã hoá; khoá sao lưu ngẫu nhiên bọc bằng scrypt(mật khẩu) ở `user_metadata.entry_key`, khoá trần ở SecureStore, xoá khi đăng xuất; mật khẩu chỉ dùng lúc vừa gõ (`unlockBackup` trong `account.tsx` / `reset-password.tsx`), không gõ trên máy này thì sao lưu bị khoá ở đây; quên mật khẩu mà không máy nào còn khoá = mất bản sao lưu (chưa có mã khôi phục). Không sync `received_comforts` | Mục tiêu duy nhất là đổi máy không mất nhật ký. Cờ theo tài khoản để máy mới đăng nhập là tự về. ADR 0010. Server: `0004_entry_sync.sql` + `0006_entry_payload.sql` (apply 2026-11-22). User chọn mã hoá bằng mật khẩu, mã khôi phục để sau |
| Tài khoản | Một modal `app/src/app/account.tsx` (Đăng nhập · Tạo tài khoản, param `reason` = `send` / `mine` / `settings` đổi câu giới thiệu), thay `login.tsx` + `register.tsx`; không "Để sau" (× là lối ra). Chỉ hỏi khi cần: `comfort/write.tsx` hết tự mở đăng nhập, bấm Gửi (nháp đã hợp lệ) mà chưa có tài khoản thật thì mở modal; quay lại với tài khoản thật thì gửi luôn (`sendAfterSignIn`). Tạo tài khoản khi đang anonymous vẫn là `updateUser` (giữ deliveries), xác minh bằng thư `email_change` — "Gửi lại thư" gọi lại `updateUser({ email })`; tài khoản mới thì `supabase.auth.resend({ type: 'signup' })`; khoá 60 giây. Đăng nhập (hay đặt lại mật khẩu) khi đang anonymous là **đổi danh tính**: deliveries của user anonymous ở lại user đó (docs/db.md › Về "tài khoản") — chấp nhận. Bỏ ô nhập lại mật khẩu: `TextField` có `password` (con mắt) và `hint`. Quên mật khẩu: `resetPasswordForEmail(email, { redirectTo: Linking.createURL('/reset-password') })` → `app/src/app/reset-password.tsx` đọc `?code=` bằng `useLocalSearchParams` (Expo Go: link mở lúc app đang chạy tới router nhưng `Linking.useLinkingURL` vẫn null) rồi `exchangeCodeForSession` + `updateUser({ password })`. Client `flowType: 'pkce'` (`app/src/supabase.ts`, `detectSessionInUrl` tắt): link chỉ dùng được trên máy đã xin thư, không bao giờ nhận token thô từ URL. Thư xác minh `signup` / `email_change` cũng mang `code` nhưng chỉ cần bấm để xác minh rồi đăng nhập bằng mật khẩu — app không cần màn xử lý. Supabase Auth › Redirect URLs phải có `exp://**` (Expo Go) và `tearnote://**` (bản build) | Audit UX 2026-10-27 / 2026-11-01 (Change 21): hai màn + tự đẩy sang đăng nhập khi mở màn viết là chặn cửa; user muốn viết trước, đăng nhập lúc gửi. Không thêm dependency (`expo-linking` có sẵn). Redirect URL do user thêm trên dashboard — MCP không cấu hình Auth được |
| Xoá tài khoản | Cài đặt › "Xoá tài khoản" (chỉ tài khoản thật), ConfirmDialog nói vĩnh viễn và nhật ký trong máy vẫn giữ. deleteAccount (pp/src/sync.ts): xoá dòng entries + file Storage bằng deleteServerCopy (dùng chung với tắt sao lưu) → RPC delete_my_account() ( 008_delete_account.sql, SECURITY DEFINER, chỉ uthenticated, từ chối tài khoản seed) → xoá khoá sao lưu + orget() → signOut({ scope: 'local' }). Bọc withTimeout 60 giây; lỗi ⇒ FieldError dưới dòng, bấm lại được vì mọi bước lặp được | Apple 5.1.1(v) + Google Play đòi xoá tài khoản ngay trong app. Cascade từ uth.users không tới Storage nên app phải xoá file trước, không thì file mồ côi; RPC gọi sau để lỗi giữa chừng không để lại tài khoản không còn bản sao nhưng cũng không mất đường thử lại. Change 31. docs/db.md › Về "tài khoản", docs/privacy/delete-account.md |
| Mã lỗi Supabase Auth | Một bảng `AUTH_ERROR_KEY` trong `app/src/supabase.ts` (mã → key `t.authError`), màn gọi `authErrorText(error, fallback)` | Supabase đổi tên mã thì chỉ sửa một chỗ; mã lạ fallback về câu chung của màn |
| Validation | zod (`app/src/validation.ts`) | Một chỗ giữ rule dùng chung cho form, và parse có kiểu dữ liệu server (`comfortRows`, "lời của tôi") thay cho `as`. Schema trả mã ổn định, chữ hiện qua `t.validation[code]` nên i18n vẫn nằm trong file dịch. Đăng nhập chỉ đòi mật khẩu không rỗng, email chỉ check lỏng — Supabase mới là nơi quyết định |
| Pháp lý | Hằng số ở `app/src/legal.ts`: `CONTACT_EMAIL` (rỗng ⇒ ẩn mọi dòng "Liên hệ"), `PRIVACY_URL` (trang GitHub của `docs/privacy/privacy-policy.md` trên `develop`), `POLICY_VERSION` (ngày hiệu lực). Màn "Dữ liệu của bạn" `app/src/app/privacy.tsx` (route `/privacy`) chỉ dùng chữ đóng gói (`t.privacy`) nên mở được khi mất mạng; mở từ nhóm "Về Tearnote" ở Cài đặt (sau Ngôn ngữ), cùng dòng mở chính sách đầy đủ. Chính sách + cách xoá: `docs/privacy/` (vi/en/ja, chỗ `[...]` chủ dự án điền). Tạo tài khoản: mật khẩu ≥ 10 (`MIN_PASSWORD`; đăng nhập vẫn nhận mật khẩu cũ ngắn hơn), ô tick "từ 16 tuổi + đã đọc chính sách" (`registerForm.adult`, chỉ trên máy), ghi `user_metadata.policy_version` (docs/db.md › Về "tài khoản") | Store đòi link chính sách mở được không cần đăng nhập; chưa có domain nên dùng repo public. Change 29: chữ sao lưu cũ hứa "kể cả Tearnote cũng không đọc được" — giờ nói đúng cái máy chủ thấy |
| Ảnh Trước / Sau trên PR | PR một commit, một vấn đề, thấy được trên màn hình ⇒ chụp emulator qua `adb`; ảnh push lên orphan branch `pr-screenshots`, link theo sha. Luật ở `.claude/rules/pull-requests.md` | User review bằng mắt nhanh hơn đọc diff; ảnh không vào nhánh code để PR giữ đúng một commit |
| Tên định danh | Tiếng Anh, kể cả key/value bảng `settings` (`receive_comforts` = `on`/`off`, `language`, `timeline_last_opened`, `help_fab_position`); comment cũng tiếng Anh (`.claude/rules/comments.md`). Tên bảng/cột SQL giữ nguyên. Đổi một chuỗi lưu bền thì kèm đoạn chuyển dữ liệu chạy một lần khi mở app (như key `settings` tiếng Việt cũ trong `app/src/db.ts`) | Change 22: key tiếng Việt lẫn trong code tiếng Anh; chuyển một lần trong `db.ts` nên không mất cài đặt trên máy cũ. Đổi tên SQL thì lệch schema với docs/db.md ⇄ migration |

Chưa chốt ⇒ **hỏi trước khi code**, đừng tự chọn giúp rồi để cả repo bám theo.

## Luật không được vi phạm

* Không thêm dependency mới khi chưa hỏi. Stdlib / tính năng có sẵn của nền tảng trước đã.
* Không tạo abstraction cho thứ mới dùng một lần. Chờ đến chỗ dùng thứ hai.
* Không "cải thiện" code lân cận, comment, format ngoài phạm vi yêu cầu.
* Chỉ xoá import/biến mà **thay đổi của bạn** làm thừa. Dead code có sẵn thì báo, đừng xoá.
* Bug phát hiện ngoài scope → ghi nhận, không tự sửa.
* Mỗi dòng đổi phải truy được về yêu cầu của user.

## Luật comment

Ở [.claude/rules/comments.md](.claude/rules/comments.md) — Claude Code tự load khi làm việc với code. Tóm tắt: comment tiếng Anh, chỉ nói *vì sao* / *đừng làm gì*.

## Luật commit

Enforce bằng `.husky/commit-msg`, nhưng đừng để hook phải chặn — viết đúng ngay từ đầu.

* **Một dòng title, hết.** Không phần thân, không bullet, không giải thích bên dưới. Lý do của thay đổi nằm ở code, comment và `docs/`, không nằm ở commit message.
* **Tối đa 100 ký tự.**
* **Toàn bộ bằng tiếng Anh**, kể cả khi mọi thứ khác trong repo là tiếng Việt.
* **Không `Co-Authored-By`, không trailer nào cả.** Commit đứng tên chủ repo, không đứng tên Claude hay bất kỳ agent nào.
* Không `--no-verify`. Hook chặn thì sửa message, đừng đi vòng.
* **Mỗi PR một commit.** Nhiều commit chỉ khi mỗi commit là một ticket khác nhau (PR chồng lên nhánh của
  ticket khác). Sửa tiếp trong cùng ticket (review, validate đỏ) → `git commit --amend`, rồi
  `git push --force-with-lease`; không thêm commit "fix review", không merge nhánh khác vào nhánh PR —
  cần code của ticket khác thì rebase lên nhánh đó.

```
feat(app): add settings screen with comfort opt-out switch
fix: reject anonymous accounts from writing comforts
docs: record pool rule verification results
```

## Trước khi code

1. **Tìm cái đã có trước khi viết mới.** Repo còn nhỏ nên đọc hết được — đọc, đừng đoán.
2. **Xác định phạm vi**: đụng mấy tầng, mấy file. Hơn 1 file hoặc nhiều tầng → viết plan.
3. Task nhỏ (đổi copy, sửa style, fix 1 hàm) → bỏ plan, nói rõ "task nhỏ, bỏ plan".

Plan format:

```
Goal:
Files:
Verify:
```

## Validate — chạy thật, không đoán

<!-- Điền ngay khi setup xong scaffold. Lệnh phải copy-paste chạy được.
     Kèm điều kiện bỏ qua, nếu không agent sẽ chạy full suite cho mọi sửa đổi nhỏ. -->

```powershell
cd app; npx tsc --noEmit    # typecheck
cd app; npm test            # jest-expo
cd app; npx expo start      # quét QR bằng Expo Go trên máy thật
cd app; npx eas-cli update --branch preview --environment preview --message "<msg>"  # chạy không cần máy tính
```

Phần server không có lệnh chạy được ở máy: check bằng MCP Supabase (`execute_sql` cho rule pool,
`get_advisors` cho RLS hở) rồi dán kết quả thật.

Không có lệnh verify được thì **nói rõ đã verify bằng cách nào**, đừng báo xong suông.

## Contract — source of truth

<!-- Điền khi xuất hiện cặp file BẮT BUỘC khớp nhau: types ⇄ schema DB,
     model ⇄ migration, proto ⇄ client, API spec ⇄ client types.
     Chưa có cặp nào thì để nguyên dòng này. -->

* [docs/tags.md](docs/tags.md) — luật Tag (kind, match, fallback, luật cho admin). Danh sách nằm trong bảng `tags` trên Supabase, admin sửa qua dashboard; app chỉ có bản đóng gói `TAGS_BUNDLED` (= seed). Đừng seed hay sửa Tag bằng migration mà không hỏi.
* [docs/db.md](docs/db.md) ⇄ migration Supabase ⇄ schema SQLite trong app. Ba chỗ này phải khớp; sửa một thì sửa cả ba.
* [DESIGN.md](DESIGN.md) — source of truth cho giao diện. Mọi màn mới hoặc chỉnh UI dùng token
  `album` / `pencil` trong `app/src/theme.ts` và luật trong DESIGN.md; không dùng token `color` cũ
  (chỉ còn cho các màn chưa chuyển). Đổi world hay thêm token thì cập nhật DESIGN.md cùng lúc.

## Edge case bắt buộc xét

<!-- Chỉ thêm case dự án này GẶP THẬT. Danh sách generic sẽ bị lướt qua.
     Với app ghi chú, các case thường xuất hiện sớm: -->

* Pool rỗng, và "hết lượt 3 Comfort / 24h" — hai chuyện khác nhau, phải là hai thông báo khác nhau.
* Mất mạng ở màn hotline: vẫn phải hiện được danh sách đóng gói sẵn (ADR 0005).
* Entry không chọn tag nào → `unknown`, không phải mảng rỗng.
* Entry có Tag `kind = 'joy'` (hiện là `moved`) không bao giờ fallback về `unknown` khi tìm Comfort; câu "pool rỗng" dùng `isJoyOnly` (`app/src/tags.ts`).

## Chỗ dễ vỡ

<!-- Điền khi có file được import từ nhiều nơi. -->

* **Tag trong code chỉ còn bản đóng gói**: `TAGS_BUNDLED` (`app/src/tags.ts`) ⇄ seed trong
  `supabase/migrations/0003_tags_table.sql`. Lệch thì `app/src/tags.test.ts` đỏ. Admin sửa bảng `tags` sau đó thì
  bản đóng gói được phép cũ hơn — nó chỉ là dự phòng cho lần mở đầu không mạng. `'unknown'` là id dành riêng
  (`UNKNOWN_TAG`); đừng viết id Tag nào khác thẳng vào code.
* **Danh sách ngôn ngữ nằm ở ba chỗ**: enum `lang` trong migration ⇄ `LANGS` trong
  `app/src/i18n/index.ts` ⇄ một file dịch mỗi ngôn ngữ. Lệch enum ⇄ `LANGS` thì
  `app/src/i18n/i18n.test.ts` đỏ; thiếu key trong file dịch hay thiếu `Record<Lang, …>` thì tsc đỏ.
* **Đừng chép `t.…` hay spread `...pencil.x` ra hằng số cấp module.** Đổi ngôn ngữ là ghi đè `t` /
  `pencil` tại chỗ rồi remount cây — bản đã chép kẹt ở ngôn ngữ cũ. Và thay object, đừng sửa bên
  trong: RN freeze style đã truyền qua prop (bản dev throw lỗi).
* **Chữ UI mới vào cả ba file dịch, không hardcode vào JSX.** Nhánh tách từ trước khi có i18n hay
  mang chữ Việt hardcode vào — `i18n.test.ts` quét `app/src/app/` và `ui.tsx` rồi đỏ. Chữ Anh hardcode thì
  test không bắt được: tự soát khi merge.
* **Mã lý do kiểm duyệt nằm ở ba chỗ**: mảng trong `batch_moderate` (`0005_nightly_batch.sql`) ⇄ bảng lý do
  trong `supabase/batch/nightly.md` ⇄ docs/db.md › Batch đêm. Thêm mã mà quên hàm thì batch lỗi ở dòng đó.
* **Mã lý do báo cáo lời nằm ở ba chỗ**: CHECK + `report_comfort()` trong `0007_comfort_reports.sql` ⇄ `REASONS` trong
  `app/src/app/comfort/[entryId].tsx` ⇄ `entry.reportReasons` trong ba file dịch. Mã app gửi mà server không có thì RPC lỗi.
* **Rule pool nằm trong `request_comfort()`, không nằm trong app.** Đổi cách chọn Comfort thì viết
  migration, đừng sửa client. Luật "chuyện vui không fallback" đọc `tags.kind = 'joy'`, không còn chữ `'moved'`.
* **`received_comforts.entry_id` chỉ tồn tại trên máy.** Server không biết Comfort nào thuộc Entry
  nào, và cố ý như vậy.
* **Typed routes của Expo sinh sai trên Windows**: `(tabs)/index.tsx` thành `/index` thay vì `/`
  (generator cắt `/index` trước khi đổi `\` sang `/`). Runtime vẫn đúng; chỗ nào `router.replace('/')`
  thì viết `'/' as Href`, đừng đổi sang `'/index'` — máy không phải Windows sẽ đỏ.
* **Giới hạn độ dài Comfort có ở hai nơi**: CHECK `char_length(body) between 20 and 500` và
  `array_length(tags,1) between 1 and 2` trong migration, lặp lại thành hằng số trong
  `app/src/validation.ts` (`MIN_COMFORT_LENGTH`, `MAX_COMFORT_LENGTH`, `MAX_COMFORT_TAGS` từ `tags.ts`) để hiện counter ký tự. Sửa CHECK mà quên sửa hằng số thì người dùng
  gõ xong mới bị server từ chối.
* **Chữ quyền riêng tư phải đúng với code + server**: `privacy.*` + `settings.sync*` (ba file dịch) ⇄ `docs/privacy/*.md`. Đổi dữ liệu gửi lên, nhà cung cấp AI (đang ghi "Anthropic (Mỹ)"), hay thêm xoá tài khoản thì sửa cả hai, đổi chính sách thì đổi `POLICY_VERSION`. `PRIVACY_URL` trỏ nhánh `develop` của repo public: đổi tên nhánh / repo sang private là link chết.
* **Hạn 5 lời / 24 giờ khi viết có số 5 hardcode** trong `strangers.rules` + `write.limitReached` (cả ba file dịch) và DESIGN.md; nó phải theo policy `comfort_insert` trong migration. Đổi hạn thì sửa cả bốn chỗ.
* **Số đường dây nóng chỉ đổi khi có nguồn**: mỗi số / số nhắn tin / URL trong `HOTLINES_FALLBACK` (`app/src/hotlines.ts`) có một dòng ở `docs/hotlines-sources.md`; đừng thêm hay đổi số chưa có nguồn chính thức. Soát xong thì đổi `HOTLINES_REVIEWED` (màn Trợ giúp hiện ngày này; test đỏ nếu sai dạng hay ở tương lai). Câu `help.offHoursVN` (ba file dịch) có tên Ngày Mai và số 115 hardcode.
* **Chữ `validation.passwordTooShort` / `common.passwordHint` / `validation.tagsTooMany` trong file dịch có số 10 / 10 / 2 hardcode.** Đổi `MIN_PASSWORD` / `MAX_COMFORT_TAGS` thì sửa cả ba file dịch cùng lúc.
* **Màn có nhập liệu chặn rời bằng `usePreventRemove`** (`new.tsx`, `comfort/write.tsx`). Lưu / Gửi xong phải đi qua `saved.current` / `done`, không thì hộp "Thoát mà chưa lưu?" hiện ngay sau khi lưu. Cho rời màn (đã lưu, "Rời đi") thì gọi `repeat()` của callback, **đừng** `navigation.dispatch(data.action)`: expo-router 58 chặn lại action đó và gọi lại callback ⇒ "Maximum update depth exceeded" lúc Lưu, "Rời đi" mở lại hộp mãi.
* **`maxFontSizeMultiplier` chỉ ở chrome** (`PrimaryButton`, `HelpFab`, `HelpButton` của nút Gọi, `ConfirmDialog`, nút "Xong" của `TagSheet`, nút "Thôi" của tấm báo cáo lời, nhãn tab). Đừng lan sang nội dung hay `LinkRow` — DESIGN.md › Typography.
* **Redirect URLs của Supabase Auth có `exp://**` chỉ để test bằng Expo Go.** Trước khi launch bỏ nó khỏi project thật, chỉ giữ scheme của bản build (`tearnote://**`) — wildcard `exp://` cho mọi app Expo Go nhận link đặt lại mật khẩu (PKCE vẫn chặn đổi code ở máy khác, nhưng đừng để cửa mở).
* **Xoá lần khóc phải xoá cả file** trong `attachments/` (`deleteEntry`). Ba key ja có `\n` (`newEntry.title`, `write.title`, `write.doneTitle`) chỉ dùng một chỗ — dùng lại ở chỗ khác là xuống dòng sai.
* **fetch của RN không có timeout.** Mọi request Supabase đi qua `fetchWithTimeout` (20 giây) trong `app/src/supabase.ts`;
  bỏ nó là nút "Nhận một lời" quay mãi khi mất mạng giữa chừng. 20 giây là mỗi request; màn gọi nhiều bước (`getSession` + request) bọc thêm `withTimeout` (`app/src/supabase.ts`): nhận lời 8 giây, "Lời bạn đã viết" 15 giây, đăng nhập / tạo tài khoản / quên mật khẩu 8 giây (`NETWORK_TIMEOUT_MS` trong `account.tsx`; không bọc `unlockBackup` vì scrypt chạy CPU). Kết nối chết vẫn nằm trong pool OkHttp tới khi mở
  lại app — chỉ sửa dứt điểm được ở native (dev client), không phải trong JS.
* **Sync không bao giờ xoá lần khóc trên máy vì server thiếu dòng** — chỉ vì tombstone (`planPull` trong
  `app/src/sync.ts`, có test). Server trống (tắt rồi bật lại, lỗi) thì đẩy lại. Đổi luật này là có thể xoá sạch nhật ký.
* **Thêm cột cho lần khóc thì sửa ba chỗ**: SQLite (`app/src/db.ts`), `entryPayload` (`app/src/validation.ts`, giữ đọc được
  payload cũ — trường mới phải optional), và JSON đẩy lên trong `pushNew` (`app/src/sync.ts`). Server không cần migration: nội dung nằm trong `payload` mã hoá.
  Thiếu chỗ cuối thì máy mới khôi phục thiếu cột đó.
* **`received_comforts` khoá chính `(entry_id, comfort_id)`**, không phải `comfort_id`: máy đổi danh tính trên server thì
  cùng một lời có thể tới hai lần khóc (docs/db.md). Đổi bảng này thì nhớ đoạn chép bảng cũ ở đầu `app/src/db.ts`.

## Trước khi báo DONE

* [ ] Đủ yêu cầu, không dư.
* [ ] Lệnh validate pass, **có output thật** dán kèm — hoặc nói rõ đã test thủ công thế nào.
* [ ] Không sửa file ngoài scope.
* [ ] Quyết định kỹ thuật mới phát sinh đã ghi vào bảng "Quyết định đã chốt".
* [ ] Nói rõ cái gì đã bỏ qua và vì sao.
