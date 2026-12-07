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
| JP | Cấp cứu | 119 | — | [...] | `e4d7bab` (2026-09-26) | [...] | [...] | chưa xác minh |
| JP | こころの健康相談統一ダイヤル | 0570-064-556 | — | [...] | `0fb5772` (2026-09-21) | [...] | [...] | chưa xác minh |
| JP | TELL Lifeline (tiếng Anh) | 03-5774-0992 | — | [...] | `0fb5772` (2026-09-21) | [...] | [...] | **cần xác minh số + giờ (r2: 3 vai muốn bỏ)** |
| US | Cấp cứu | 911 | — | [...] | `e4d7bab` (2026-09-26) | [...] | [...] | chưa xác minh |
| US | 988 Suicide & Crisis Lifeline | 988 | 988 | [...] | gọi: `0fb5772` (2026-09-21); nhắn tin: ticket T7 (Change 34) | [...] | [...] | chưa xác minh — cả số nhắn tin |
| GB | Cấp cứu | 999 | — | [...] | `e4d7bab` (2026-09-26) | [...] | [...] | chưa xác minh |
| GB | Samaritans | 116 123 | — | [...] | `0fb5772` (2026-09-21) | [...] | [...] | chưa xác minh |

Trang web đi kèm trong app (telljp.com, 988lifeline.org, samaritans.org) có từ `0fb5772`, cũng chưa xác minh.

**Link ngoài danh sách:** `https://findahelpline.com` — dòng "Tìm đường dây ở nước bạn" luôn hiện dưới nước đầu; vào app từ ticket T7 (Change 34). Chưa xác minh.

**Cần chủ dự án xác minh trước launch** (theo thứ tự ưu tiên):
1. TELL Lifeline `03-5774-0992` — số và giờ.
2. Ngày Mai `096 306 1414` — số và giờ (giờ còn nằm trong câu `help.offHoursVN`).
3. 111 — số và việc dành cho người dưới 18.
4. 988 — số nhắn tin `988`.
5. Mọi số còn lại trong bảng, và findahelpline.com.

Không thêm số nào chưa có nguồn, kể cả số tester từng gợi ý (よりそいホットライン, いのちの電話, Crisis Text Line).
