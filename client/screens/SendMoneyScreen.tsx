import React, { useState, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useHeaderHeight } from "@react-navigation/elements";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { Input } from "@/components/Input";
import { Select } from "@/components/Select";
import { PrimaryButton } from "@/components/PrimaryButton";
import { ConfettiOverlay } from "@/components/ConfettiOverlay";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import {
  getAccounts,
  updateAccount,
  addTransaction,
  Account,
} from "@/lib/storage";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function SendMoneyScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();

  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [accountId, setAccountId] = useState("");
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

  const handleSend = async () => {
    if (!recipient.trim() || !amount || !accountId) {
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

      await addTransaction({
        type: "send",
        amount: parsedAmount,
        description: `Sent to ${recipient.trim()}`,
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

  const isValid = recipient.trim() && amount && parseFloat(amount) > 0 && accountId;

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
          label="To"
          placeholder="Recipient name or email"
          value={recipient}
          onChangeText={setRecipient}
          autoCapitalize="words"
        />

        <Input
          label="Amount"
          placeholder="0.00"
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
        />

        <Select
          label="From Account"
          options={accountOptions}
          value={accountId}
          onValueChange={setAccountId}
          placeholder="Choose an account"
        />

        <PrimaryButton
          onPress={handleSend}
          disabled={!isValid || loading || showConfetti}
          loading={loading}
          testID="button-send"
        >
          Send
        </PrimaryButton>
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
});
