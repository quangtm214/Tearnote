import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { t } from '@/i18n';
import { CONTACT_EMAIL, PRIVACY_URL } from '@/legal';
import { album, pencil, space, text } from '@/theme';
import { ScreenFooter, FAB_CLEARANCE, fabScrollProps, LinkRow, TopBar, leave } from '@/ui';

// A phone without a browser or mail app rejects openURL; nothing useful to show.
const openUrl = (url: string) => Linking.openURL(url).catch(() => {});

/** "Your data". Bundled text only, so it opens offline; the full policy is the web page. */
export default function Privacy() {
  const sections = [
    [t.privacy.deviceTitle, t.privacy.device],
    [t.privacy.serverTitle, t.privacy.server],
    [t.privacy.whoTitle, t.privacy.who],
    [t.privacy.deleteTitle, t.privacy.delete],
  ] as const;

  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
      <TopBar />
      {/* Own box under the TopBar: the help FAB is placed inside it, so it can never cover ←. */}
      <View style={s.screen}>
        <ScrollView contentContainerStyle={s.scroll} {...fabScrollProps}>
          <Text style={[pencil.title, s.title]} accessibilityRole="header">
            {t.privacy.title}
          </Text>
          <Text style={s.body}>{t.privacy.intro}</Text>

          {sections.map(([title, body]) => (
            <View key={title}>
              <Text style={[pencil.date, s.heading]} accessibilityRole="header">
                {title}
              </Text>
              {typeof body === 'string' ? (
                <Text style={s.body}>{body}</Text>
              ) : (
                body.map((line) => (
                  <Text key={line} style={[s.body, s.item]}>
                    {'– ' + line}
                  </Text>
                ))
              )}
            </View>
          ))}

          <Text style={[s.body, s.notCare]}>{t.privacy.notCare}</Text>

          <LinkRow icon="file-document-outline" label={t.privacy.readPolicy} onPress={() => openUrl(PRIVACY_URL)} />
          {CONTACT_EMAIL ? (
            <LinkRow
              icon="email-outline"
              label={t.settings.contact}
              detail={CONTACT_EMAIL}
              onPress={() => openUrl('mailto:' + CONTACT_EMAIL)}
            />
          ) : null}
          <LinkRow icon="arrow-left" label={t.common.back} onPress={leave} />
        </ScrollView>
        <ScreenFooter />
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: album.page },
  scroll: { paddingHorizontal: space.screen, paddingTop: space.lg, paddingBottom: FAB_CLEARANCE },
  title: { color: album.ink, marginBottom: space.lg },
  heading: { color: album.pencil, marginTop: space.lg, marginBottom: space.sm },
  body: { ...text.body, color: album.ink },
  item: { marginTop: space.xs },
  notCare: { marginTop: space.xl, marginBottom: space.md },
});
