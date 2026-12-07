import { HOTLINES_FALLBACK, HOTLINES_REVIEWED, topCountry } from './hotlines';

describe('nước lên đầu màn hotline', () => {
  it('vùng của máy có trong danh sách thì lên đầu, bất kể ngôn ngữ app', () => {
    expect(topCountry('GB', 'vi')).toBe('GB');
    expect(topCountry('JP', 'en')).toBe('JP');
  });

  it('máy không có vùng, hoặc vùng không có trong danh sách, thì theo ngôn ngữ app', () => {
    expect(topCountry(undefined, 'ja')).toBe('JP');
    expect(topCountry('FR', 'en')).toBe('US');
    expect(topCountry(undefined, 'vi')).toBe('VN');
  });
});

describe('danh sách đóng gói', () => {
  it('VN: cấp cứu, Ngày Mai, rồi 111 — chỉ 111 là đường dây dưới 18', () => {
    const vn = HOTLINES_FALLBACK.filter((h) => h.country === 'VN');
    expect(vn.map((h) => h.phone)).toEqual(['115', '096 306 1414', '111']);
    expect(vn.filter((h) => h.minor).map((h) => h.phone)).toEqual(['111']);
  });

  it('dòng có số nhắn tin thì cũng có số gọi', () => {
    for (const h of HOTLINES_FALLBACK.filter((x) => x.sms)) expect(h.phone).toBeTruthy();
  });

  it('ngày soát là ngày thật, không ở tương lai', () => {
    expect(HOTLINES_REVIEWED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(new Date(HOTLINES_REVIEWED).getTime()).toBeLessThanOrEqual(Date.now());
  });
});
