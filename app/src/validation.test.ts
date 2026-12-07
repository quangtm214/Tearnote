import { MAX_COMFORT_TAGS } from './tags';
import {
  check,
  comfortDraft,
  comfortRows,
  fabPosition,
  loginForm,
  myComfortRows,
  newPasswordForm,
  registerForm,
} from './validation';

// db.ts opens SQLite on import (through i18n), which Jest does not have.
jest.mock('./db', () => ({ getSetting: () => null, setSetting: () => {} }));

const ok = { email: 'a@b.com', password: '123456' };
const draft = { body: 'x'.repeat(20), tags: ['grief'], sourceLang: 'vi' };

describe('form đăng nhập', () => {
  it('email có khoảng trắng hai đầu thì được cắt sạch', () => {
    expect(check(loginForm, { ...ok, email: '  a@b.com ' })).toEqual({ data: ok });
  });

  it('email sai dạng báo emailInvalid', () => {
    for (const email of ['', 'abc', 'a@', '@b.com', 'a b@c.com']) {
      expect(check(loginForm, { ...ok, email })).toEqual({ field: 'email', code: 'emailInvalid' });
    }
  });

  it('mật khẩu 1 ký tự vẫn qua (tài khoản cũ), rỗng báo passwordRequired', () => {
    expect('data' in check(loginForm, { ...ok, password: '1' })).toBe(true);
    expect(check(loginForm, { ...ok, password: '' })).toEqual({ field: 'password', code: 'passwordRequired' });
  });

  it('email có hai dấu @ bị từ chối', () => {
    expect(check(loginForm, { ...ok, email: 'a@@b.com' })).toEqual({ field: 'email', code: 'emailInvalid' });
  });
});

describe('form tạo tài khoản', () => {
  const created = { email: 'a@b.com', password: '1234567890', adult: true };

  it('mật khẩu 9 ký tự báo passwordTooShort', () => {
    expect(check(registerForm, { ...created, password: '123456789' })).toEqual({
      field: 'password',
      code: 'passwordTooShort',
    });
  });

  it('đủ 10 ký tự và đã tick thì qua', () => {
    expect('data' in check(registerForm, created)).toBe(true);
  });

  it('chưa tick 16+ báo adultRequired', () => {
    expect(check(registerForm, { ...created, adult: false })).toEqual({ field: 'adult', code: 'adultRequired' });
  });
});

describe('form mật khẩu mới', () => {
  it('9 ký tự báo passwordTooShort', () => {
    expect(check(newPasswordForm, { password: '123456789' })).toEqual({ field: 'password', code: 'passwordTooShort' });
  });
});

describe('dòng RPC request_comfort', () => {
  const row = { comfort_id: 'c1', body: 'xin chào', translated: false };

  it('đúng hình dạng thì qua, thiếu translated thì hỏng', () => {
    expect(comfortRows.safeParse([row]).success).toBe(true);
    expect(comfortRows.safeParse([{ comfort_id: 'c1', body: 'xin chào' }]).success).toBe(false);
  });
});

describe('dòng comforts của mình', () => {
  const row = { id: 'c1', body: 'xin chào', tags: ['grief'], status: 'pending' };

  it('đúng hình dạng thì qua, status lạ hoặc tag không phải chuỗi thì hỏng', () => {
    expect(myComfortRows.safeParse([row]).success).toBe(true);
    expect(myComfortRows.safeParse([{ ...row, status: 'x' }]).success).toBe(false);
    expect(myComfortRows.safeParse([{ ...row, tags: [1] }]).success).toBe(false);
  });
});

describe('lời gửi người lạ', () => {
  it('đủ điều kiện thì qua', () => {
    expect('data' in check(comfortDraft, draft)).toBe(true);
  });

  it('độ dài tính theo code point sau trim: 19 ngắn, 20 và 500 qua, 501 dài', () => {
    const body = (n: number) => ` ${'x'.repeat(n)} `;
    expect(check(comfortDraft, { ...draft, body: body(19) })).toMatchObject({ code: 'bodyTooShort' });
    expect('data' in check(comfortDraft, { ...draft, body: body(20) })).toBe(true);
    expect('data' in check(comfortDraft, { ...draft, body: body(500) })).toBe(true);
    expect(check(comfortDraft, { ...draft, body: body(501) })).toMatchObject({ code: 'bodyTooLong' });
  });

  it('emoji tính là 1, không phải 2', () => {
    expect('data' in check(comfortDraft, { ...draft, body: '😢'.repeat(20) })).toBe(true);
    expect('data' in check(comfortDraft, { ...draft, body: '😢'.repeat(500) })).toBe(true);
    expect(check(comfortDraft, { ...draft, body: '😢'.repeat(19) })).toMatchObject({ code: 'bodyTooShort' });
  });

  it('tag: 0 báo tagsNone, 1 và mức tối đa qua, thêm một báo tagsTooMany', () => {
    const tags = ['grief', 'family', 'anxiety'];
    expect(check(comfortDraft, { ...draft, tags: [] })).toMatchObject({ code: 'tagsNone' });
    expect('data' in check(comfortDraft, { ...draft, tags: tags.slice(0, 1) })).toBe(true);
    expect('data' in check(comfortDraft, { ...draft, tags: tags.slice(0, MAX_COMFORT_TAGS) })).toBe(true);
    expect(check(comfortDraft, { ...draft, tags: tags.slice(0, MAX_COMFORT_TAGS + 1) })).toMatchObject({
      code: 'tagsTooMany',
    });
  });

  it('ngôn ngữ ngoài LANGS bị từ chối', () => {
    expect(check(comfortDraft, { ...draft, sourceLang: 'fr' })).toMatchObject({ code: 'langInvalid' });
  });
});

describe('vị trí nút trợ giúp đã lưu', () => {
  it('giá trị đọc không được thì về góc dưới phải, không làm sập màn', () => {
    for (const saved of [null, undefined, 'x', { side: 'top', lift: 10 }, { side: 'left', lift: -5 }]) {
      expect(fabPosition.parse(saved)).toEqual({ side: 'right', lift: 0 });
    }
  });

  it('giữ nguyên giá trị hợp lệ', () => {
    expect(fabPosition.parse({ side: 'left', lift: 120 })).toEqual({ side: 'left', lift: 120 });
  });
});

describe('mỗi ô có lỗi riêng (useFormCheck đánh dấu mọi chỗ thiếu cùng lúc)', () => {
  const fields = (r: { success: boolean; error?: { issues: { path: PropertyKey[] }[] } }) =>
    new Set(r.error?.issues.map((i) => i.path[0]));

  it('lời trống + không chọn chuyện: lỗi ở cả body lẫn tags', () => {
    expect(fields(comfortDraft.safeParse({ body: '', tags: [], sourceLang: 'vi' }))).toEqual(new Set(['body', 'tags']));
  });

  it('đăng ký: email sai + mật khẩu ngắn + chưa tick: lỗi ở cả ba ô', () => {
    const r = registerForm.safeParse({ email: 'abc', password: '123', adult: false });
    expect(fields(r)).toEqual(new Set(['email', 'password', 'adult']));
  });
});
