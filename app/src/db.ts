import { Directory, File, Paths } from 'expo-file-system';
import * as SQLite from 'expo-sqlite';
import { normalizeTags, setTagList, TAGS_BUNDLED, UNKNOWN_TAG, type Tag } from './tags';

/**
 * On-device SQLite — the source of truth for Entries. Works with no network and no account.
 * The server only holds a copy (ADR 0004). Schema must match docs/db.md.
 */
const db = SQLite.openDatabaseSync('tearnote.db');

db.execSync(`pragma journal_mode = WAL; pragma foreign_keys = ON;`);

/**
 * Old installs keyed received_comforts by comfort_id only. When the device changes server identity
 * (log out, log in as someone else) the server can deliver a Comfort already clipped to another Entry;
 * `insert or ignore` then drops it: the quota is spent and nothing shows. Copy the old table to the
 * (entry_id, comfort_id) key.
 */
const legacyKey = db
  .getAllSync<{ name: string; pk: number }>(`pragma table_info(received_comforts)`)
  .some((c) => c.name === 'entry_id' && c.pk === 0);

db.withTransactionSync(() => {
  if (legacyKey) db.execSync(`alter table received_comforts rename to received_comforts_cu`);
  db.execSync(`
  create table if not exists entries (
    id           text primary key,
    occurred_at  integer not null,                                 -- epoch ms, lúc khóc
    duration_min integer check (duration_min is null or duration_min >= 0),
    intensity    integer not null check (intensity between 1 and 5),
    tags         text not null,                                    -- JSON array Tag id
    reflection   text,
    synced_at    integer,                                          -- null = chưa sao lưu
    deleted_at   integer                                           -- xoá mềm, để sync xoá bên kia
  );
  create index if not exists entries_occurred_idx on entries (occurred_at desc);

  create table if not exists attachments (
    id       text primary key,
    entry_id text not null references entries(id) on delete cascade,
    kind     text not null check (kind in ('image', 'audio')),
    path     text not null,
    remote   text
  );

  create table if not exists settings (
    key   text primary key,
    value text not null
  );

  create table if not exists received_comforts (
    comfort_id  text not null,
    entry_id    text not null references entries(id) on delete cascade,
    body        text not null,
    translated  integer not null default 0,
    received_at integer not null,
    thanked     integer not null default 0,
    primary key (entry_id, comfort_id)
  );

  create table if not exists tags (
    id     text primary key,
    kind   text not null,
    labels text not null,                                          -- JSON {"vi": …, "en": …, "ja": …}
    sort   integer not null,
    active integer not null
  );
  `);
  if (legacyKey) {
    db.execSync(`
      insert into received_comforts (comfort_id, entry_id, body, translated, received_at, thanked)
        select comfort_id, entry_id, body, translated, received_at, thanked from received_comforts_cu;
      drop table received_comforts_cu;
    `);
  }
  // Old installs stored Vietnamese settings: nhan_comfort = bat | tat, ngon_ngu, timeline_dung.
  // Move them to the English keys once. `or replace`: an old key still present was written by an older
  // bundle after the copy, so it is the latest choice.
  db.execSync(`
    insert or replace into settings (key, value)
      select case key when 'nhan_comfort' then 'receive_comforts'
                      when 'ngon_ngu' then 'language'
                      when 'timeline_dung' then 'timeline_last_opened' end,
             case when key = 'nhan_comfort' then (case value when 'tat' then 'off' else 'on' end)
                  else value end
      from settings where key in ('nhan_comfort', 'ngon_ngu', 'timeline_dung');
    delete from settings where key in ('nhan_comfort', 'ngon_ngu', 'timeline_dung');
  `);
});

type TagRow = { id: string; kind: Tag['kind']; labels: string; sort: number; active: number };

function writeTags(tags: Tag[], overwrite: boolean) {
  const sql = overwrite
    ? `insert into tags (id, kind, labels, sort, active) values (?, ?, ?, ?, ?)
       on conflict (id) do update set kind = excluded.kind, labels = excluded.labels,
       sort = excluded.sort, active = excluded.active`
    : `insert into tags (id, kind, labels, sort, active) values (?, ?, ?, ?, ?) on conflict (id) do nothing`;
  db.withTransactionSync(() => {
    for (const tag of tags) {
      db.runSync(
        sql,
        tag.id,
        tag.kind,
        JSON.stringify(tag.labels),
        tag.sort,
        tag.active ? 1 : 0,
      );
    }
  });
  setTagList(
    db
      .getAllSync<TagRow>(`select id, kind, labels, sort, active from tags`)
      .map((r) => ({ ...r, labels: JSON.parse(r.labels) as Tag['labels'], active: r.active === 1 })),
  );
}

// The bundle only fills gaps: once the server list has loaded, its labels and order win (ADR 0009 §4).
writeTags(TAGS_BUNDLED, false);

/**
 * Server Tag rows replace local ones by id. Local rows are never deleted (the server forbids it too),
 * so an Entry with a hidden Tag still shows its label.
 */
export const saveTags = (tags: Tag[]) => writeTags(tags, true);

export type Entry = {
  id: string;
  occurredAt: number;
  durationMin: number | null;
  intensity: number;
  tags: string[];
  reflection: string | null;
};

type EntryRow = {
  id: string;
  occurred_at: number;
  duration_min: number | null;
  intensity: number;
  tags: string;
  reflection: string | null;
};

const toEntry = (r: EntryRow): Entry => ({
  id: r.id,
  occurredAt: r.occurred_at,
  durationMin: r.duration_min,
  intensity: r.intensity,
  tags: JSON.parse(r.tags),
  reflection: r.reflection,
});

/**
 * UUID v4 generated by SQLite (randomblob uses SQLite's secure random source). Hermes has no
 * `crypto.randomUUID`, and the id must be a real uuid because the server reuses it on sync (docs/db.md).
 */
const UUID_V4 = `select lower(hex(randomblob(4))) || '-' || lower(hex(randomblob(2))) || '-4'
  || substr(lower(hex(randomblob(2))), 2) || '-' || substr('89ab', abs(random()) % 4 + 1, 1)
  || substr(lower(hex(randomblob(2))), 2) || '-' || lower(hex(randomblob(6))) as id`;

const newId = () => db.getFirstSync<{ id: string }>(UUID_V4)!.id;

/** Secure random bytes for keys and nonces (crypto.ts), from the same source as the ids. */
export const randomBytes = (n: number) =>
  db.getFirstSync<{ b: Uint8Array }>('select randomblob(?) as b', n)!.b;

/** Photo / recording of an Entry. `uri` is a file:// URI usable directly by Image and the audio player. */
export type Attachment = { kind: 'image' | 'audio'; uri: string };

/**
 * `attachments` come from the picker / recorder cache, which the OS can clear at any time, so copy them
 * to the document directory before writing the DB. A failed copy throws before any row is written.
 * `path` is stored relative: iOS changes the container path on every app update.
 */
export function insertEntry(e: Omit<Entry, 'id'>, attachments: Attachment[] = []): string {
  const id = newId();
  const dir = new Directory(Paths.document, 'attachments');
  if (attachments.length) dir.create({ idempotent: true });
  const copied = attachments.map((att) => {
    const source = new File(att.uri);
    const attachmentId = newId();
    const fileName = attachmentId + source.extension;
    source.copySync(new File(dir, fileName));
    return { attachmentId, kind: att.kind, path: `attachments/${fileName}` };
  });

  db.withTransactionSync(() => {
    db.runSync(
      `insert into entries (id, occurred_at, duration_min, intensity, tags, reflection)
       values (?, ?, ?, ?, ?, ?)`,
      id,
      e.occurredAt,
      e.durationMin,
      e.intensity,
      JSON.stringify(normalizeTags(e.tags)),
      e.reflection,
    );
    for (const a of copied) {
      db.runSync(
        `insert into attachments (id, entry_id, kind, path) values (?, ?, ?, ?)`,
        a.attachmentId,
        id,
        a.kind,
        a.path,
      );
    }
  });
  return id;
}

/** In insertion order — the first photo is the one shown on the Timeline card. */
export function listAttachments(entryId: string): Attachment[] {
  return db
    .getAllSync<{ kind: Attachment['kind']; path: string }>(
      `select kind, path from attachments where entry_id = ? order by rowid`,
      entryId,
    )
    .map((r) => ({ kind: r.kind, uri: new File(Paths.document, r.path).uri }));
}

export function listEntries(): Entry[] {
  return db
    .getAllSync<EntryRow>(
      `select id, occurred_at, duration_min, intensity, tags, reflection
       from entries where deleted_at is null order by occurred_at desc`,
    )
    .map(toEntry);
}

/**
 * How often this person picked each Tag, from their own Entries — orders TagPicker's row (ADR 0009 §5).
 * Not `unknown`: normalizeTags writes it for "no Tag", so it was never a choice.
 */
export function tagUsage(): Record<string, number> {
  const rows = db.getAllSync<{ id: string; n: number }>(
    `select j.value as id, count(*) as n from entries e, json_each(e.tags) j
     where e.deleted_at is null and j.value <> ? group by j.value`,
    UNKNOWN_TAG,
  );
  return Object.fromEntries(rows.map((r) => [r.id, r.n]));
}

export function getEntry(id: string): Entry | null {
  const r = db.getFirstSync<EntryRow>(
    `select id, occurred_at, duration_min, intensity, tags, reflection
     from entries where id = ? and deleted_at is null`,
    id,
  );
  return r ? toEntry(r) : null;
}

/**
 * The Entry row (attachments and received_comforts cascade — needs foreign_keys = ON), then its files in
 * attachments/. Leaving the files would make "delete" a lie.
 */
export function purgeEntry(id: string): void {
  const rows = db.getAllSync<{ path: string }>(`select path from attachments where entry_id = ?`, id);
  db.runSync(`delete from entries where id = ?`, id);
  for (const { path } of rows) {
    try {
      new File(Paths.document, path).delete();
    } catch {
      // File already gone is fine — the row is deleted.
    }
  }
}

/**
 * Nothing on the server ⇒ purge now. Otherwise wipe everything but a `deleted_at` tombstone, which sync sends
 * to the server so the account's other devices delete it too, then purges (docs/db.md, ADR 0010).
 * An uploaded file counts as "on the server" even if the row upload failed: it must be deleted there.
 */
export function deleteEntry(id: string): void {
  const onServer = db.getFirstSync<{ n: number }>(
    `select count(*) as n from entries e where e.id = ? and (e.synced_at is not null
       or exists (select 1 from attachments a where a.entry_id = e.id and a.remote is not null))`,
    id,
  )!.n > 0;
  if (!onServer) return purgeEntry(id);
  const rows = db.getAllSync<{ path: string }>(`select path from attachments where entry_id = ?`, id);
  db.withTransactionSync(() => {
    db.runSync(`delete from attachments where entry_id = ?`, id);
    db.runSync(`delete from received_comforts where entry_id = ?`, id);
    db.runSync(`update entries set reflection = null, duration_min = null, deleted_at = ? where id = ?`, Date.now(), id);
  });
  for (const { path } of rows) {
    try {
      new File(Paths.document, path).delete();
    } catch {
      // File already gone is fine.
    }
  }
}

// ── Sync (app/src/sync.ts) ────────────────────────────────────────────────────

export type LocalAttachment = { id: string; kind: Attachment['kind']; path: string; remote: string | null };

/** Every Entry on the device, tombstones included: sync must not re-insert what was deleted here. */
export const localEntryStates = () =>
  db
    .getAllSync<{ id: string; synced: number; deleted: number }>(
      `select id, synced_at is not null as synced, deleted_at is not null as deleted from entries`,
    )
    .map((r) => ({ id: r.id, synced: r.synced === 1, deleted: r.deleted === 1 }));

/** Entries not on the server yet, with their files in display order. */
export function entriesToUpload(): (Entry & { attachments: LocalAttachment[] })[] {
  return db
    .getAllSync<EntryRow>(
      `select id, occurred_at, duration_min, intensity, tags, reflection
       from entries where synced_at is null and deleted_at is null`,
    )
    .map((r) => ({
      ...toEntry(r),
      attachments: db.getAllSync<LocalAttachment>(
        `select id, kind, path, remote from attachments where entry_id = ? order by rowid`,
        r.id,
      ),
    }));
}

export const tombstoneIds = () =>
  db.getAllSync<{ id: string }>(`select id from entries where deleted_at is not null`).map((r) => r.id);

export const setAttachmentRemote = (id: string, remote: string) =>
  db.runSync(`update attachments set remote = ? where id = ?`, remote, id);

/** False when the Entry is gone (deleted during the upload). */
export const markSynced = (id: string) =>
  db.runSync(`update entries set synced_at = ? where id = ? and deleted_at is null`, Date.now(), id).changes > 0;

/** The server lost these (sync was turned off and on again): upload them again, files included. */
export function markUnsynced(id: string) {
  db.withTransactionSync(() => {
    db.runSync(`update entries set synced_at = null where id = ?`, id);
    db.runSync(`update attachments set remote = null where entry_id = ?`, id);
  });
}

export const deleteAttachmentRow = (id: string) => db.runSync(`delete from attachments where id = ?`, id);

export const hasAttachment = (path: string) =>
  db.getFirstSync(`select 1 from attachments where path = ?`, path) !== null;

/** An Entry from the server. Files are fetched later (filesToDownload), so a failed download is retried. */
export function insertSyncedEntry(e: Entry, attachments: { id: string; kind: Attachment['kind']; remote: string }[]) {
  db.withTransactionSync(() => {
    db.runSync(
      `insert into entries (id, occurred_at, duration_min, intensity, tags, reflection, synced_at)
       values (?, ?, ?, ?, ?, ?, ?)`,
      e.id,
      e.occurredAt,
      e.durationMin,
      e.intensity,
      JSON.stringify(normalizeTags(e.tags)),
      e.reflection,
      Date.now(),
    );
    for (const a of attachments) {
      db.runSync(
        `insert into attachments (id, entry_id, kind, path, remote) values (?, ?, ?, ?, ?)`,
        a.id,
        e.id,
        a.kind,
        `attachments/${a.remote.split('/').pop()}`,
        a.remote,
      );
    }
  });
}

/** Uploaded files whose local copy is missing — a restore that has not finished downloading. */
export const filesToDownload = () =>
  db
    .getAllSync<{ path: string; remote: string }>(`select path, remote from attachments where remote is not null`)
    .filter((r) => !new File(Paths.document, r.path).exists);

/**
 * Forget what was uploaded, for an account whose server copy is gone (sync turned off) or that is not the
 * one this device synced with: everything uploads again if sync is turned on. Tombstones are purged.
 */
// ponytail: a tombstone left by another account is purged without reaching that account's server copy;
// it deletes there only if that account signs in here again before. Rare: needs two accounts on one device.
export function forgetSync(): void {
  db.withTransactionSync(() => {
    db.runSync(`update entries set synced_at = null`);
    db.runSync(`update attachments set remote = null`);
  });
  for (const id of tombstoneIds()) purgeEntry(id);
}

export type ReceivedComfort = {
  comfortId: string;
  entryId: string;
  body: string;
  translated: boolean;
  thanked: boolean;
};

/** entry_id exists only here — the server must not know which Comfort belongs to which Entry (ADR 0004). */
export function saveReceivedComfort(c: Omit<ReceivedComfort, 'thanked'>): void {
  db.runSync(
    `insert or ignore into received_comforts
       (comfort_id, entry_id, body, translated, received_at)
     values (?, ?, ?, ?, ?)`,
    c.comfortId,
    c.entryId,
    c.body,
    c.translated ? 1 : 0,
    Date.now(),
  );
}

export function listReceivedComforts(entryId: string): ReceivedComfort[] {
  return db
    .getAllSync<{
      comfort_id: string;
      entry_id: string;
      body: string;
      translated: number;
      thanked: number;
    }>(
      `select comfort_id, entry_id, body, translated, thanked
       from received_comforts where entry_id = ? order by received_at desc`,
      entryId,
    )
    .map((r) => ({
      comfortId: r.comfort_id,
      entryId: r.entry_id,
      body: r.body,
      translated: r.translated === 1,
      thanked: r.thanked === 1,
    }));
}

// Match (entry_id, comfort_id): one Comfort can reach two Entries; thank only the one being viewed.
export function markThanked(entryId: string, comfortId: string): void {
  db.runSync(`update received_comforts set thanked = 1 where entry_id = ? and comfort_id = ?`, entryId, comfortId);
}

/** After a report: the Entry has no Comfort again, so its request button comes back (docs/db.md › received_comforts). */
export function removeReceivedComfort(entryId: string, comfortId: string): void {
  db.runSync(`delete from received_comforts where entry_id = ? and comfort_id = ?`, entryId, comfortId);
}

/**
 * User settings as key–value pairs. Device only, never synced.
 * Defaults live at the call site, not here.
 */
export function getSetting(key: string): string | null {
  return db.getFirstSync<{ value: string }>(`select value from settings where key = ?`, key)?.value
    ?? null;
}

export function setSetting(key: string, value: string): void {
  db.runSync(
    `insert into settings (key, value) values (?, ?)
     on conflict (key) do update set value = excluded.value`,
    key,
    value,
  );
}

/**
 * Switch that fully turns off receiving Comforts — one of the two safety nets in overview.md §6,
 * because the system cannot detect a crisis. Default ON: the pool is why Tearnote exists.
 * When off, no request button appears anywhere.
 */
export const isComfortReceivingEnabled = () => getSetting('receive_comforts') !== 'off';
export const setComfortReceivingEnabled = (enabled: boolean) => setSetting('receive_comforts', enabled ? 'on' : 'off');
