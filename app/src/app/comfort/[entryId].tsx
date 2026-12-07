import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  deleteEntry,
  getEntry,
  listAttachments,
  listReceivedComforts,
  markThanked,
  isComfortReceivingEnabled,
  removeReceivedComfort,
  saveReceivedComfort,
  type Attachment,
  type Entry,
  type ReceivedComfort,
} from '@/db';
import { currentLang, t } from '@/i18n';
import { ensureSession, supabase, withTimeout } from '@/supabase';
import { requestSync } from '@/sync';
import { isJoyOnly } from '@/tags';
import { album, pencil, radius, space, text, touch } from '@/theme';
import {
  FocusPressable,
  shadow,
  ScreenFooter,
  FAB_CLEARANCE,
  fabScrollProps,
  LinkRow,
  ConfirmDialog,
  VoicePlayer,
  formatDate,
  PrimaryButton,
  SecondaryButton,
  EntryCard,
  ComfortCard,
  FieldError,
  leave,
  TopBar,
  showSnackbar,
  type ConfirmRequest,
} from '@/ui';
import { comfortRows } from '@/validation';

// Must match the CHECK and report_comfort() in supabase/migrations/0007_comfort_reports.sql.
const REASONS = ['worse', 'harmful', 'mismatch', 'personal', 'other'] as const;

/** One Entry: the full Reflection (Timeline cuts at 6 lines), then its Comforts or a request button. */
export default function EntryComfortScreen() {
  const { entryId } = useLocalSearchParams<{ entryId: string }>();
  const insets = useSafeAreaInsets();
  const [entry, setEntry] = useState<Entry | null>(null);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [comforts, setComforts] = useState<ReceivedComfort[]>([]);
  const [requesting, setRequesting] = useState(false);
  const [receivingOn, setReceivingOn] = useState(true);
  // `error`: the request failed (alert + icon). An empty pool or a used-up quota is information, not an error.
  const [notice, setNotice] = useState<{ message: string; error: boolean } | null>(null);
  const [dialog, setDialog] = useState<ConfirmRequest | null>(null);
  // comfortId whose reason sheet is open.
  const [reporting, setReporting] = useState<string | null>(null);

  const reload = useCallback(() => {
    if (!entryId) return;
    setEntry(getEntry(entryId));
    setAttachments(listAttachments(entryId));
    setComforts(listReceivedComforts(entryId));
    setReceivingOn(isComfortReceivingEnabled());
  }, [entryId]);

  useEffect(reload, [reload]);

  // TalkBack may skip a message that just mounted — announce it explicitly.
  const notify = (msg: string, error = false) => {
    setNotice({ message: msg, error });
    AccessibilityInfo.announceForAccessibility(msg);
  };

  async function requestComfort() {
    if (!entry || requesting) return;
    setNotice(null);
    setRequesting(true);
    AccessibilityInfo.announceForAccessibility(t.entry.searching);
    try {
      // 8s for session + request together: fetchWithTimeout's 20s is per request, so an offline user waited 20s+.
      const { data, error } = await withTimeout(
        (async () => {
          await ensureSession();
          // Returned in the app language; the pool only includes Comforts that have that translation (docs/db.md).
          return supabase.rpc('request_comfort', { p_tags: entry.tags, p_lang: currentLang() });
        })(),
        8_000,
      );

      if (error) {
        // supabase-js reports network errors in `error` with an empty code; a code means the server refused.
        notify(error.code ? t.entry.receiveError : t.common.networkError, true);
        return;
      }

      const parsed = comfortRows.safeParse(data ?? []);
      if (!parsed.success) return notify(t.entry.receiveError, true);
      const row = parsed.data[0];
      if (!row) {
        // Two different reasons, two different messages (required edge case, CLAUDE.md).
        notify((await hitDailyLimit()) ? t.entry.limitReached : t.entry.poolEmpty(isJoyOnly(entry.tags)));
        return;
      }

      saveReceivedComfort({
        comfortId: row.comfort_id,
        entryId: entry.id,
        body: row.body,
        translated: row.translated,
      });
      reload();
      AccessibilityInfo.announceForAccessibility(row.body);
    } catch {
      notify(t.common.networkError, true);
    } finally {
      setRequesting(false);
    }
  }

  async function thank(comfortId: string) {
    // Mark locally first: a failed thank-you on the server is not worth blocking the user,
    // and supabase-js returns { error } instead of throwing, so no try/catch.
    markThanked(entryId, comfortId);
    reload();
    AccessibilityInfo.announceForAccessibility(t.common.thanked);
    await supabase.from('deliveries').update({ thanked: true }).eq('comfort_id', comfortId);
  }

  // Hide first, send after, so the words leave the screen even offline.
  // ponytail: no retry queue, a report sent offline is lost; add one if admins see reports missing.
  async function report(comfortId: string, reason: (typeof REASONS)[number]) {
    setReporting(null);
    removeReceivedComfort(entryId, comfortId);
    reload();
    try {
      await ensureSession();
      const { data, error } = await supabase.rpc('report_comfort', { p_comfort_id: comfortId, p_reason: reason });
      if (error) throw error;
      // false: delivered to an older identity of this phone, so nothing was reported or blocked.
      showSnackbar(data === true && reason !== 'mismatch' ? t.entry.reportedBlocked : t.entry.reportedHidden, 'deleted');
    } catch {
      showSnackbar(t.entry.reportNotSent, 'offline');
    }
  }

  const recording = attachments.find((att) => att.kind === 'audio');

  // Hard delete, no trash, no undo: the detail line says exactly what is lost.
  const askRemove = () =>
    entry &&
    setDialog({
      question: t.entry.removeQuestion,
      detail: t.entry.removeDetail(comforts.length > 0),
      confirmLabel: t.common.remove,
      onConfirm: () => {
        deleteEntry(entry.id);
        void requestSync();
        showSnackbar(t.entry.removed, 'deleted');
        leave();
      },
    });

  if (!entryId || !entry) {
    return (
      <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
        <TopBar />
        {/* Own box under the TopBar: the help FAB is placed inside it, so it can never cover ←. */}
        <View style={s.screen}>
          <View style={[s.screen, s.scroll]}>
            <Text style={[pencil.title, s.title]} accessibilityRole="header">
              {t.entry.notFound}
            </Text>
            <Text style={s.explanation}>{t.entry.notFoundDetail}</Text>
            <LinkRow icon="arrow-left" label={t.common.back} onPress={leave} />
          </View>
          <ScreenFooter />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
      <TopBar />
      <View style={s.screen}>
        <ScrollView contentContainerStyle={s.scroll} {...fabScrollProps}>
          <Text style={[pencil.title, s.title]} accessibilityRole="header">
            {formatDate(entry.occurredAt)}
          </Text>
          <EntryCard entry={entry} attachments={attachments} />
          {/* Outside the card: the card is one merged screen-reader item and would swallow a button inside it. */}
          {recording ? <VoicePlayer uri={recording.uri} /> : null}

          <Text style={[pencil.date, s.section]} accessibilityRole="header">
            {t.entry.wordsFromStranger}
          </Text>

          {comforts.length === 0 ? (
            <Text style={s.explanation}>{t.entry.noneYet}</Text>
          ) : (
            comforts.map((comfort) => (
              <View key={comfort.comfortId}>
                {/* Same `album.clip` tone as the small clip on the Timeline card. */}
                <ComfortCard>
                  <Text style={s.body}>{comfort.body}</Text>
                  {comfort.translated ? <Text style={[pencil.note, s.muted]}>{t.common.autoTranslated}</Text> : null}
                  {comfort.thanked ? (
                    <Text style={[pencil.note, s.muted]}>{t.common.thanked}</Text>
                  ) : (
                    <SecondaryButton label={t.entry.thank} onPress={() => void thank(comfort.comfortId)} />
                  )}
                </ComfortCard>
                {/* Outside the card so it does not compete with "Cảm ơn". */}
                <LinkRow icon="flag-outline" label={t.entry.report} onPress={() => setReporting(comfort.comfortId)} />
              </View>
            ))
          )}

          {notice?.error ? (
            <View style={s.notice}>
              <FieldError message={notice.message} />
            </View>
          ) : notice ? (
            <Text style={[s.explanation, s.notice]}>{notice.message}</Text>
          ) : null}

          {/* One Comfort per Entry (ADR 0007); with receiving turned off there is no request button anywhere. */}
          {comforts.length === 0 && receivingOn ? (
            <View style={s.requestButton}>
              <PrimaryButton label={t.entry.request} onPress={requestComfort} busy={requesting} busyLabel={t.entry.searching} />
              <Text style={[pencil.note, s.muted, s.requestNote]}>{t.entry.requestNote}</Text>
              <LinkRow chevron label={t.privacy.title} onPress={() => router.push('/privacy')} />
            </View>
          ) : null}

          {comforts.length === 0 && !receivingOn ? (
            <Text style={[s.explanation, s.requestButton]}>{t.entry.receivingOff}</Text>
          ) : null}

          {/* Far from "Quay lại" below: a destructive row must not sit where Back is expected. DESIGN.md › "Xoá một lần khóc". */}
          <View style={s.removeRow}>
            <LinkRow icon="trash-can-outline" label={t.entry.remove} onPress={askRemove} />
          </View>
          <LinkRow icon="arrow-left" label={t.common.back} onPress={leave} />
        </ScrollView>
        <ScreenFooter />
      </View>
      <ConfirmDialog request={dialog} onClose={() => setDialog(null)} />
      {/* Same paper as TagSheet (DESIGN.md › "Chọn chuyện"); one tap on a reason sends at once. */}
      <Modal
        visible={!!reporting}
        transparent
        animationType="fade"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={() => setReporting(null)}
      >
        <View style={s.backdrop}>
          {/* Sibling, not a wrapper, for the same reason as in ConfirmDialog. */}
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setReporting(null)} accessible={false} focusable={false} />
          <View style={[s.sheet, { paddingBottom: space.md + insets.bottom }]} accessibilityViewIsModal>
            <ScrollView style={s.sheetScroll}>
              <Text style={[pencil.date, s.sheetTitle]} accessibilityRole="header">
                {t.entry.reportTitle}
              </Text>
              <Text style={[pencil.note, s.muted]}>{t.entry.reportNote}</Text>
              {REASONS.map((reason) => (
                <FocusPressable
                  key={reason}
                  onPress={() => reporting && void report(reporting, reason)}
                  accessibilityRole="button"
                  style={({ pressed }) => [s.reason, pressed && s.dim]}
                >
                  <Text style={s.body}>{t.entry.reportReasons[reason]}</Text>
                </FocusPressable>
              ))}
            </ScrollView>
            {/* The safe button of ConfirmDialog: a clip primary would vanish on the clip sheet. */}
            <FocusPressable
              onPress={() => setReporting(null)}
              accessibilityRole="button"
              style={({ pressed }) => [s.cancel, pressed && s.dim]}
            >
              <Text style={s.cancelText} maxFontSizeMultiplier={2}>
                {t.entry.reportCancel}
              </Text>
            </FocusPressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

/**
 * request_comfort returns nothing for two different reasons: the 3/24h quota is used up, or the pool
 * has no match. This is a CLIENT-SIDE GUESS only to pick the message — the DB enforces the rule
 * (request_comfort in docs/db.md). Getting it wrong only shows the wrong message.
 *
 * Counts `deliveries`, not SQLite: `listReceivedComforts` filters by Entry and has no `received_at`,
 * so "3 in the last 24h" cannot be counted locally. RLS allows reading the user's own rows, and we are
 * already online from the previous call.
 */
async function hitDailyLimit(): Promise<boolean> {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count, error } = await supabase
    .from('deliveries')
    .select('comfort_id', { count: 'exact', head: true })
    .gt('delivered_at', since);
  return !error && (count ?? 0) >= 3;
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: album.page },
  scroll: { paddingHorizontal: space.screen, paddingTop: space.lg, paddingBottom: FAB_CLEARANCE },
  title: { color: album.ink, marginBottom: space.lg },
  // Bottom `lg` so the paperclip (16 above the note) does not touch the section label.
  section: { color: album.pencil, marginTop: space.lg, marginBottom: space.lg },
  explanation: { ...text.body, color: album.pencil },
  body: { ...text.body, color: album.ink },
  muted: { color: album.pencil },
  notice: { marginTop: space.md },
  requestButton: { marginTop: space.lg },
  requestNote: { marginTop: space.md },
  removeRow: { marginTop: space.lg, marginBottom: space.xl },
  dim: { opacity: 0.6 },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: album.scrim },
  sheet: {
    ...shadow,
    elevation: 6,
    maxHeight: '80%',
    backgroundColor: album.clip,
    borderTopLeftRadius: radius.paper,
    borderTopRightRadius: radius.paper,
    paddingTop: space.lg,
    paddingHorizontal: space.screen,
  },
  sheetScroll: { flexGrow: 0, marginBottom: space.md },
  sheetTitle: { color: album.ink, marginBottom: space.xs },
  reason: { minHeight: touch.min, justifyContent: 'center', paddingVertical: space.sm },
  cancel: {
    minHeight: touch.primary,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: space.lg,
    borderRadius: radius.touch,
    backgroundColor: album.ink,
  },
  cancelText: { ...text.button, color: album.page, textAlign: 'center' },
});
