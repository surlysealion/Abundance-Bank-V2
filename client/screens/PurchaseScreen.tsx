import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Image,
  Pressable,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useHeaderHeight } from "@react-navigation/elements";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Input } from "@/components/Input";
import { Select } from "@/components/Select";
import { PrimaryButton } from "@/components/PrimaryButton";
import { ConfettiOverlay } from "@/components/ConfettiOverlay";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import {
  getAccounts,
  addPurchase,
  addTransaction,
  updateAccount,
  Account,
} from "@/lib/storage";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function PurchaseScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [accountId, setAccountId] = useState("");
  const [imageUri, setImageUri] = useState<string | undefined>();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    const loadedAccounts = await getAccounts();
    setAccounts(loadedAccounts);
    if (loadedAccounts.length > 0) {
      setAccountId(loadedAccounts[0].id);
    }
  };

  const handleAddImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handlePay = async () => {
    if (!description.trim() || !amount || !accountId) {
      return;
    }

    setLoading(true);
    try {
      const parsedAmount = parseFloat(amount);
      const account = accounts.find((a) => a.id === accountId);
      
      if (account) {
        await updateAccount(accountId, {
          balance: account.balance - parsedAmount,
        });
      }

      await addPurchase({
        description: description.trim(),
        amount: parsedAmount,
        accountId,
        imageUri,
      });

      await addTransaction({
        type: "purchase",
        description: description.trim(),
        amount: parsedAmount,
        accountId,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowConfetti(true);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleConfettiComplete = () => {
    setShowConfetti(false);
    navigation.goBack();
  };

  const accountOptions = accounts.map((a) => ({
    label: a.name,
    value: a.id,
  }));

  const isValid = description.trim() && amount && parseFloat(amount) > 0 && accountId;

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <KeyboardAwareScrollViewCompat
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: headerHeight + Spacing.xl,
            paddingBottom: insets.bottom + Spacing.xl,
          },
        ]}
      >
        <Input
          label="Item Description"
          placeholder="What did you purchase?"
          value={description}
          onChangeText={setDescription}
        />

        <Input
          label="Total Amount"
          placeholder="0.00"
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
        />

        <Select
          label="Select Account"
          options={accountOptions}
          value={accountId}
          onValueChange={setAccountId}
          placeholder="Choose an account"
        />

        <View style={styles.imageSection}>
          <ThemedText type="small" style={styles.label}>
            Add Image (Optional)
          </ThemedText>
          {imageUri ? (
            <Pressable onPress={handleAddImage} style={styles.imagePreview}>
              <Image source={{ uri: imageUri }} style={styles.image} />
              <View
                style={[
                  styles.imageEditBadge,
                  { backgroundColor: theme.primary },
                ]}
              >
                <Feather name="edit-2" size={14} color="#FFFFFF" />
              </View>
            </Pressable>
          ) : (
            <Pressable
              onPress={handleAddImage}
              style={[
                styles.addImageButton,
                { backgroundColor: theme.backgroundDefault, borderColor: theme.border },
              ]}
            >
              <Feather name="image" size={32} color={theme.textSecondary} />
              <ThemedText style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>
                Tap to add image
              </ThemedText>
            </Pressable>
          )}
        </View>

        <PrimaryButton
          onPress={handlePay}
          disabled={!isValid || loading || showConfetti}
          loading={loading}
          testID="button-pay"
        >
          Pay
        </PrimaryButton>

        <Pressable
          onPress={() => navigation.navigate("AllPurchases")}
          style={styles.viewAllButton}
        >
          <ThemedText style={{ color: theme.primary, fontWeight: "600" }}>
            View All Purchases
          </ThemedText>
          <Feather name="chevron-right" size={20} color={theme.primary} />
        </Pressable>
      </KeyboardAwareScrollViewCompat>

      <ConfettiOverlay visible={showConfetti} onComplete={handleConfettiComplete} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  imageSection: {
    marginBottom: Spacing.lg,
  },
  label: {
    marginBottom: Spacing.xs,
    fontWeight: "500",
  },
  addImageButton: {
    height: 120,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
  },
  imagePreview: {
    position: "relative",
    alignSelf: "flex-start",
  },
  image: {
    width: 120,
    height: 120,
    borderRadius: BorderRadius.sm,
  },
  imageEditBadge: {
    position: "absolute",
    bottom: -8,
    right: -8,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  viewAllButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.xl,
    paddingVertical: Spacing.md,
  },
});
