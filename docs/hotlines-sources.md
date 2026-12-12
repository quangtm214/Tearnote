# Nguồn các số đường dây nóng

Danh sách đóng gói trong app: `HOTLINES_FALLBACK` ở `app/src/hotlines.ts` (ADR 0005). File này ghi mỗi số lấy từ đâu và đã được xác minh chưa.

**Quy trình soát:**
- **Ai:** chủ dự án. Không agent nào được thêm hay đổi số, số nhắn tin hay URL nếu chưa có nguồn chính thức trong bảng dưới.
- **Bao lâu:** 3 tháng một lần, và trước mỗi lần launch ở nước mới.
- **Soát gì:** gọi được từ máy trong nước đó; giờ trực khớp trang chính thức; đúng đối tượng (người lớn, dưới 18, ngôn ngữ).
- **Xong thì:** điền cột Nguồn, Giờ theo nguồn, Ngày xác minh, đổi Trạng thái thành `đã xác minh`; sửa `HOTLINES_FALLBACK` nếu số hay giờ khác; đặt `HOTLINES_REVIEWED` (`app/src/hotlines.ts`) bằng ngày soát — màn Trợ giúp hiện ngày này.

**`HOTLINES_REVIEWED` hiện là `2026-12-07`:** ngày code Change 34, theo phán quyết của điều phối (merge không chờ N-09). Đây **chưa** phải ngày chủ dự án xác minh.

Cột "Vào app từ": commit đầu tiên có số đó trong `hotlines.ts` (`git log -S`). Không commit nào ghi số lấy từ trang nào.

| Nước | Tên | Số | Nhắn tin | Nguồn (URL chính thức) | Vào app từ | Giờ theo nguồn | Ngày xác minh | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| VN | Cấp cứu | 115 | — | [...] | `e4d7bab` (2026-09-26) | [...] | [...] | chưa xác minh |
| VN | Đường dây nóng Ngày Mai (sức khoẻ tâm thần) | 096 306 1414 | — | [...] | `0fb5772` (2026-09-21) | [...] | [...] | chưa xác minh — giờ "Thứ Tư đến Chủ nhật, 13:00–20:30" còn nằm trong câu `help.offHoursVN` |
| VN | Tổng đài Quốc gia Bảo vệ Trẻ em (dưới 18) | 111 | — | [...] | `0fb5772` (2026-09-21) | [...] | [...] | chưa xác minh — cả đối tượng dưới 18 |
| JP | Cấp cứu | 119 | — | https://www.fdma.go.jp/publication/materials/post11.html | `e4d7bab` (2026-09-26) | trang chỉ cho thấy gián tiếp (câu tổng đài "火事ですか、救急ですか"), không ghi giờ | 2026-12-13 (agent) | xác minh gián tiếp, chưa có trang nói thẳng |
| JP | こころの健康相談統一ダイヤル | 0570-064-556 | — | https://www.mhlw.go.jp/mamorouyokokoro/ | `0fb5772` (2026-09-21) | "相談対応の曜日・時間は都道府県によって異なります。" | 2026-12-13 (agent) | đã xác minh |
| JP | よりそいホットライン | 0120-279-338 | — | https://www.mhlw.go.jp/mamorouyokokoro/ ; số: https://www.since2011.net/yorisoi/ | fix/jp-hotlines (2026-12-13) | "24時間対応しています。" (mhlw; trang since2011.net không ghi giờ) | 2026-12-13 (agent, chủ dự án chưa soát) | đã xác minh số + giờ qua nguồn chính thức |
| JP | いのちの電話 (フリーダイヤル) | 0120-783-556 | — | https://www.inochinodenwa.org/ ; https://www.mhlw.go.jp/mamorouyokokoro/ | fix/jp-hotlines (2026-12-13) | "毎日16:00〜21:00", "毎月10日は朝8:00〜翌11日朝8:00" (ナビダイヤル 0570-783-556: 10:00〜22:00 年中無休, tính cước, không vào app) | 2026-12-13 (agent) | đã xác minh |
| JP | TELL Lifeline (tiếng Anh) | 0800-300-8355 (số cũ 03-5774-0992 không còn trên trang chính thức, đã thay) | — | https://telljp.com/lifeline/ ; https://telljp.com/tell-hours/ | `0fb5772` (2026-09-21); số mới 2026-12-13 | giờ gọi khác nhau từng ngày, có nghỉ giữa ngày (T3–T6: 9:00–16:00 và 19:30–23:00); trang /lifeline/ ghi "Saturday 09:00 – Monday 23:00 …" mâu thuẫn ⇒ app chỉ ghi "xem telljp.com" | 2026-12-13 (agent) | số đã xác minh; giờ chưa thống nhất giữa hai trang |
| US | Cấp cứu | 911 | — | [...] | `e4d7bab` (2026-09-26) | [...] | [...] | chưa xác minh |
| US | 988 Suicide & Crisis Lifeline | 988 | 988 | [...] | gọi: `0fb5772` (2026-09-21); nhắn tin: ticket T7 (Change 34) | [...] | [...] | chưa xác minh — cả số nhắn tin |
| GB | Cấp cứu | 999 | — | [...] | `e4d7bab` (2026-09-26) | [...] | [...] | chưa xác minh |
| GB | Samaritans | 116 123 | — | [...] | `0fb5772` (2026-09-21) | [...] | [...] | chưa xác minh |

Trang web đi kèm trong app (telljp.com, 988lifeline.org, samaritans.org) có từ `0fb5772`, cũng chưa xác minh.

**Link ngoài danh sách:** `https://findahelpline.com` — dòng "Tìm đường dây ở nước bạn" luôn hiện dưới nước đầu; vào app từ ticket T7 (Change 34). Chưa xác minh.

**Cần chủ dự án xác minh trước launch** (theo thứ tự ưu tiên):
1. TELL Lifeline `0800-300-8355` — giờ (hai trang của TELL không khớp).
2. Ngày Mai `096 306 1414` — số và giờ (giờ còn nằm trong câu `help.offHoursVN`).
3. 111 — số và việc dành cho người dưới 18.
4. 988 — số nhắn tin `988`.
5. Mọi số còn lại trong bảng, và findahelpline.com.

Không thêm số nào chưa có nguồn, kể cả số tester từng gợi ý (Crisis Text Line). よりそいホットライン và いのちの電話 đã có nguồn chính thức từ 2026-12-13 (bảng trên). `HOTLINES_REVIEWED` chưa đổi: ngày 2026-12-13 chỉ soát các số JP, chưa soát VN / US / GB.
