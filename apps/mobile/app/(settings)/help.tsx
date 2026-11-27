import { useLingui } from "@lingui/react/macro";
import { setStringAsync } from "expo-clipboard";
import { Alert, Linking, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeSymbol } from "../../components/native/native-symbol";
import {
  SettingsGroup,
  SettingsRow,
  useStackedSettings,
} from "../../components/settings/settings-group";
import { AppMark } from "../../components/ui/app-mark";
import { useSideInsets } from "../../lib/layout/side-insets";
import { useMobileTokens, useThemedStyles } from "../../lib/native/native";
import { openExternalUrl } from "../../lib/platform/open-url";
import type { AjContactEmail } from "../../lib/settings/help-links";
import { AJ_CONTACT_EMAILS, AJ_CONTACT_LINKS } from "../../lib/settings/help-links";
import { createSettingsPageStyles } from "../../lib/settings/settings-page-styles";

export default function Help() {
  const { t } = useLingui();
  const sideInsets = useSideInsets();
  const styles = useThemedStyles(createHelpStyles);
  const stacked = useStackedSettings();
  const tokens = useMobileTokens();

  const contacts = [
    { label: t`Product support`, email: AJ_CONTACT_EMAILS.support },
    { label: t`General inquiries`, email: AJ_CONTACT_EMAILS.info },
    { label: t`Al jwharah inbox`, email: AJ_CONTACT_EMAILS.aljwharah },
    { label: t`Advertising`, email: AJ_CONTACT_EMAILS.ads },
    { label: t`Administration`, email: AJ_CONTACT_EMAILS.admin },
  ];

  async function openEmail(email: AjContactEmail) {
    try {
      await Linking.openURL(`mailto:${email}`);
    } catch {
      Alert.alert(t`Could not open your mail app`, email, [
        { text: t`Cancel`, style: "cancel" },
        {
          text: t`Copy email address`,
          onPress: () => {
            void setStringAsync(email).catch(() => Alert.alert(t`Could not copy email address`));
          },
        },
      ]);
    }
  }

  const mail = (
    <NativeSymbol ios="envelope" android="mail-outline" color={tokens.mutedForeground} />
  );
  const external = (
    <NativeSymbol
      ios="arrow.up.right"
      android="open-outline"
      color={tokens.mutedForeground}
      size={16}
    />
  );

  return (
    <SafeAreaView edges={["bottom"]} style={styles.screen}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[styles.content, stacked && styles.compactContent, sideInsets]}
      >
        <View style={styles.brand}>
          <AppMark />
          <Text
            accessibilityRole="header"
            style={[styles.brandTitle, { color: tokens.foreground }]}
          >
            Al jwharah
          </Text>
        </View>

        <SettingsGroup label={t`Getting started`}>
          <SettingsRow
            accessibilityRole="link"
            title={t`Quick start and tutorials`}
            detail="aljwharah.ai"
            leading={
              <NativeSymbol ios="book" android="book-outline" color={tokens.mutedForeground} />
            }
            trailing={external}
            onPress={() => void openExternalUrl(AJ_CONTACT_LINKS.guides)}
          />
        </SettingsGroup>

        <SettingsGroup label={t`Contact`}>
          {contacts.map(({ label, email }) => (
            <SettingsRow
              key={email}
              accessibilityRole="link"
              title={label}
              detail={email}
              leading={mail}
              trailing={external}
              onPress={() => void openEmail(email)}
            />
          ))}
          <SettingsRow
            accessibilityRole="link"
            title={t`WhatsApp`}
            detail="+966 58 008 0809"
            leading={
              <NativeSymbol ios="message" android="logo-whatsapp" color={tokens.mutedForeground} />
            }
            trailing={external}
            onPress={() => void openExternalUrl(AJ_CONTACT_LINKS.whatsapp)}
          />
        </SettingsGroup>

        <SettingsGroup
          label={t`Urgent product support`}
          footer={t`This inbox is not an emergency service. If someone is in immediate danger, contact your local emergency services.`}
        >
          <SettingsRow
            accessibilityRole="link"
            title="SOS"
            detail={AJ_CONTACT_EMAILS.sos}
            leading={mail}
            trailing={external}
            onPress={() => void openEmail(AJ_CONTACT_EMAILS.sos)}
          />
        </SettingsGroup>

        <SettingsGroup
          label={t`About`}
          footer={`© ${new Date().getUTCFullYear()} Abdulrhman-io LLC`}
        >
          <SettingsRow
            accessibilityRole="link"
            title={t`Open-source license`}
            trailing={external}
            onPress={() => void openExternalUrl(AJ_CONTACT_LINKS.license)}
          />
          <SettingsRow
            accessibilityRole="link"
            title={t`Attribution`}
            trailing={external}
            onPress={() => void openExternalUrl(AJ_CONTACT_LINKS.notice)}
          />
        </SettingsGroup>
      </ScrollView>
    </SafeAreaView>
  );
}

function createHelpStyles() {
  return StyleSheet.create({
    ...createSettingsPageStyles(),
    brand: {
      alignItems: "center",
      gap: 12,
      paddingVertical: 8,
    },
    brandTitle: {
      fontSize: 22,
      fontWeight: "600",
      textAlign: "center",
    },
  });
}
