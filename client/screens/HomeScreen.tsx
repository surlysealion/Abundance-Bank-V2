import React, { useState, useCallback, useEffect } from "react";
import {
  StyleSheet,
  View,
  ScrollView,
  Image,
  Pressable,
  TextInput,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import {
  useFonts,
  Montserrat_600SemiBold,
} from "@expo-google-fonts/montserrat";
import * as SplashScreen from "expo-splash-screen";

import { ThemedText } from "@/components/ThemedText";
import { AccountCard } from "@/components/AccountCard";
import { ActionButton } from "@/components/ActionButton";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import {
  getAccounts,
  getSettings,
  updateSettings,
  Account,
  AppSettings,
} from "@/lib/storage";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

SplashScreen.preventAutoHideAsync();

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();

  const [fontsLoaded, fontError] = useFonts({
    Montserrat_600SemiBold,
  });

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [settings, setSettings] = useState<AppSettings>({ username: "Abundant One" });
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState("");

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const [loadedAccounts, loadedSettings] = await Promise.all([
      getAccounts(),
      getSettings(),
    ]);
    setAccounts(loadedAccounts);
    setSettings(loadedSettings);
    setEditedName(loadedSettings.username);
  };

  const formatDate = () => {
    return new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleLogoPress = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled && result.assets[0]) {
      const newSettings = await updateSettings({ logoUri: result.assets[0].uri });
      setSettings(newSettings);
    }
  };

  const handleNamePress = () => {
    setEditedName(settings.username);
    setIsEditingName(true);
  };

  const handleNameSubmit = async () => {
    if (editedName.trim()) {
      const newSettings = await updateSettings({ username: editedName.trim() });
      setSettings(newSettings);
    }
    setIsEditingName(false);
  };

  if (!fontsLoaded && !fontError) {
    return null;
  }

  const logoSource = settings.logoUri
    ? { uri: settings.logoUri }
    : require("../../assets/images/default-logo.png");

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + Spacing.xl,
          paddingBottom: insets.bottom + Spacing.xl,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Pressable
        onPress={() => navigation.navigate("Settings")}
        style={[styles.settingsButton, { top: insets.top + Spacing.md }]}
      >
        <Feather name="settings" size={24} color={theme.text} />
      </Pressable>

      <Pressable onPress={handleLogoPress} style={styles.logoContainer}>
        <Image source={logoSource} style={styles.logo} resizeMode="contain" />
        <View
          style={[
            styles.editBadge,
            { backgroundColor: theme.accent },
          ]}
        >
          <Feather name="camera" size={12} color="#FFFFFF" />
        </View>
      </Pressable>

      <ThemedText
        style={[
          styles.bankName,
          { fontFamily: "Montserrat_600SemiBold", color: theme.primary },
        ]}
      >
        The Bank
      </ThemedText>

      {isEditingName ? (
        <TextInput
          style={[
            styles.welcomeInput,
            {
              color: theme.text,
              borderColor: theme.primary,
            },
          ]}
          value={editedName}
          onChangeText={setEditedName}
          onBlur={handleNameSubmit}
          onSubmitEditing={handleNameSubmit}
          autoFocus
          selectTextOnFocus
        />
      ) : (
        <Pressable onPress={handleNamePress}>
          <ThemedText style={styles.welcome}>
            Welcome, {settings.username}
          </ThemedText>
        </Pressable>
      )}

      <ThemedText style={[styles.date, { color: theme.textSecondary }]}>
        {formatDate()}
      </ThemedText>

      <View style={styles.section}>
        <ThemedText
          type="h3"
          style={[styles.sectionTitle, { fontFamily: "Montserrat_600SemiBold" }]}
        >
          Your Accounts
        </ThemedText>
        {accounts.map((account) => (
          <AccountCard
            key={account.id}
            name={account.name}
            type={account.type}
            balance={account.balance}
          />
        ))}
      </View>

      <View style={styles.section}>
        <ThemedText
          type="h3"
          style={[styles.sectionTitle, { fontFamily: "Montserrat_600SemiBold" }]}
        >
          Quick Actions
        </ThemedText>
        <View style={styles.actionsGrid}>
          <View style={styles.actionRow}>
            <ActionButton
              icon="shopping-bag"
              label="Purchase"
              onPress={() => navigation.navigate("Purchase")}
              testID="button-purchase"
            />
            <View style={{ width: Spacing.md }} />
            <ActionButton
              icon="send"
              label="Send Money"
              onPress={() => navigation.navigate("SendMoney")}
              testID="button-send-money"
            />
          </View>
          <View style={styles.actionRow}>
            <ActionButton
              icon="file-text"
              label="Pay Bills"
              onPress={() => navigation.navigate("PayBills")}
              testID="button-pay-bills"
            />
            <View style={{ width: Spacing.md }} />
            <ActionButton
              icon="trending-up"
              label="Deposit"
              onPress={() => navigation.navigate("Deposit")}
              testID="button-deposit"
            />
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  settingsButton: {
    position: "absolute",
    right: Spacing.lg,
    zIndex: 10,
    padding: Spacing.sm,
  },
  logoContainer: {
    alignSelf: "center",
    marginTop: Spacing["2xl"],
    position: "relative",
  },
  logo: {
    width: 180,
    height: 120,
    borderRadius: BorderRadius.sm,
  },
  editBadge: {
    position: "absolute",
    bottom: -8,
    right: -8,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  bankName: {
    fontSize: 32,
    lineHeight: 40,
    textAlign: "center",
    marginTop: Spacing.xl,
  },
  welcome: {
    fontSize: 17,
    textAlign: "center",
    marginTop: Spacing.sm,
  },
  welcomeInput: {
    fontSize: 17,
    textAlign: "center",
    marginTop: Spacing.sm,
    borderBottomWidth: 2,
    paddingVertical: Spacing.xs,
    alignSelf: "center",
    minWidth: 150,
  },
  date: {
    fontSize: 13,
    textAlign: "center",
    marginTop: Spacing.xs,
  },
  section: {
    marginTop: Spacing["3xl"],
  },
  sectionTitle: {
    marginBottom: Spacing.lg,
  },
  actionsGrid: {
    gap: Spacing.md,
  },
  actionRow: {
    flexDirection: "row",
  },
});
