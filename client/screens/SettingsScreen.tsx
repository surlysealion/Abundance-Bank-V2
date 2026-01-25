import React, { useState, useCallback } from "react";
import { StyleSheet, View, Image, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useFocusEffect } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Input } from "@/components/Input";
import { PrimaryButton } from "@/components/PrimaryButton";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { getSettings, updateSettings, AppSettings } from "@/lib/storage";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();

  const [settings, setSettings] = useState<AppSettings>({ username: "" });
  const [username, setUsername] = useState("");
  const [saved, setSaved] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadSettings();
    }, [])
  );

  const loadSettings = async () => {
    const loadedSettings = await getSettings();
    setSettings(loadedSettings);
    setUsername(loadedSettings.username);
  };

  const handleAvatarChange = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled && result.assets[0]) {
      const newSettings = await updateSettings({ avatarUri: result.assets[0].uri });
      setSettings(newSettings);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleLogoChange = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled && result.assets[0]) {
      const newSettings = await updateSettings({ logoUri: result.assets[0].uri });
      setSettings(newSettings);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleResetLogo = async () => {
    const newSettings = await updateSettings({ logoUri: undefined });
    setSettings(newSettings);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleSave = async () => {
    if (username.trim()) {
      await updateSettings({ username: username.trim() });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const logoSource = settings.logoUri
    ? { uri: settings.logoUri }
    : require("../../assets/images/default-logo.png");

  return (
    <KeyboardAwareScrollViewCompat
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: insets.bottom + Spacing.xl,
        },
      ]}
    >
      <View
        style={[
          styles.section,
          { backgroundColor: theme.backgroundDefault, ...Shadows.card },
        ]}
      >
        <ThemedText type="h4" style={styles.sectionTitle}>
          User Profile
        </ThemedText>

        <View style={styles.avatarRow}>
          <Pressable onPress={handleAvatarChange} style={styles.avatarContainer}>
            <Image
              source={
                settings.avatarUri
                  ? { uri: settings.avatarUri }
                  : require("../../assets/images/avatar-default.png")
              }
              style={styles.avatar}
            />
            <View style={[styles.avatarEditBadge, { backgroundColor: theme.primary }]}>
              <Feather name="camera" size={12} color="#FFFFFF" />
            </View>
          </Pressable>
          <View style={styles.avatarInfo}>
            <ThemedText type="h4">{settings.username}</ThemedText>
            <ThemedText style={{ color: theme.textSecondary }}>
              Abundance Student
            </ThemedText>
          </View>
        </View>

        <Input
          label="Display Name"
          placeholder="Enter your name"
          value={username}
          onChangeText={setUsername}
        />
      </View>

      <View
        style={[
          styles.section,
          { backgroundColor: theme.backgroundDefault, ...Shadows.card },
        ]}
      >
        <ThemedText type="h4" style={styles.sectionTitle}>
          Bank Customization
        </ThemedText>

        <ThemedText type="small" style={styles.label}>
          Bank Logo
        </ThemedText>

        <Pressable onPress={handleLogoChange} style={styles.logoContainer}>
          <Image source={logoSource} style={styles.logo} resizeMode="contain" />
          <View
            style={[styles.editOverlay, { backgroundColor: "rgba(0,0,0,0.4)" }]}
          >
            <Feather name="camera" size={24} color="#FFFFFF" />
            <ThemedText style={{ color: "#FFFFFF", marginTop: Spacing.xs }}>
              Change Logo
            </ThemedText>
          </View>
        </Pressable>

        {settings.logoUri ? (
          <Pressable onPress={handleResetLogo} style={styles.resetButton}>
            <Feather name="refresh-cw" size={16} color={theme.textSecondary} />
            <ThemedText
              style={{ color: theme.textSecondary, marginLeft: Spacing.xs }}
            >
              Reset to default
            </ThemedText>
          </Pressable>
        ) : null}
      </View>

      <PrimaryButton onPress={handleSave} testID="button-save-settings">
        {saved ? "Saved!" : "Save Changes"}
      </PrimaryButton>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  section: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    marginBottom: Spacing.lg,
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  avatarContainer: {
    position: "relative",
    marginRight: Spacing.lg,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  avatarEditBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInfo: {
    flex: 1,
  },
  label: {
    fontWeight: "500",
    marginBottom: Spacing.xs,
  },
  logoContainer: {
    position: "relative",
    alignSelf: "center",
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
  },
  logo: {
    width: 200,
    height: 133,
  },
  editOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    opacity: 0,
  },
  resetButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.md,
    paddingVertical: Spacing.sm,
  },
});
