import React, { useState, useEffect } from "react";
import { StyleSheet, View, Switch, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useHeaderHeight } from "@react-navigation/elements";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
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
  updateAccount,
  addTransaction,
  addAutoDeposit,
  Account,
} from "@/lib/storage";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

type DepositMode = "amount" | "interest";
type Frequency = "daily" | "weekly" | "monthly" | "yearly" | "date";

const frequencyOptions = [
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
  { label: "Monthly", value: "monthly" },
  { label: "Yearly", value: "yearly" },
  { label: "Specific Date", value: "date" },
];

export default function DepositScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();

  const [accountId, setAccountId] = useState("");
  const [depositMode, setDepositMode] = useState<DepositMode>("amount");
  const [amount, setAmount] = useState("");
  const [interestPercent, setInterestPercent] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);
  const [frequency, setFrequency] = useState<Frequency>("monthly");
  const [specificDate, setSpecificDate] = useState("");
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

  const calculateInterestAmount = () => {
    const account = accounts.find((a) => a.id === accountId);
    if (!account || !interestPercent) return 0;
    const percent = parseFloat(interestPercent);
    return (account.balance * percent) / 100;
  };

  const handleDeposit = async () => {
    if (!accountId) return;

    const depositAmount =
      depositMode === "amount"
        ? parseFloat(amount)
        : calculateInterestAmount();

    if (!depositAmount || depositAmount <= 0) return;

    setLoading(true);
    try {
      const account = accounts.find((a) => a.id === accountId);

      if (account) {
        await updateAccount(accountId, {
          balance: account.balance + depositAmount,
        });
      }

      await addTransaction({
        type: "deposit",
        amount: depositAmount,
        description:
          depositMode === "interest"
            ? `Interest deposit (${interestPercent}%)`
            : "Deposit",
        accountId,
      });

      if (isRecurring) {
        await addAutoDeposit({
          accountId,
          amount: depositMode === "amount" ? depositAmount : undefined,
          interestPercentage:
            depositMode === "interest" ? parseFloat(interestPercent) : undefined,
          frequency,
          specificDate: frequency === "date" ? specificDate : undefined,
          isActive: true,
        });
      }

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

  const selectedAccount = accounts.find((a) => a.id === accountId);
  const calculatedAmount = calculateInterestAmount();

  const isValid =
    accountId &&
    ((depositMode === "amount" && amount && parseFloat(amount) > 0) ||
      (depositMode === "interest" && interestPercent && parseFloat(interestPercent) > 0));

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
        <Select
          label="Account"
          options={accountOptions}
          value={accountId}
          onValueChange={setAccountId}
          placeholder="Choose an account"
        />

        {selectedAccount ? (
          <View
            style={[
              styles.balanceCard,
              { backgroundColor: theme.backgroundDefault },
            ]}
          >
            <ThemedText style={{ color: theme.textSecondary }}>
              Current Balance
            </ThemedText>
            <ThemedText style={[styles.balanceAmount, { color: theme.primary }]}>
              {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
              }).format(selectedAccount.balance)}
            </ThemedText>
          </View>
        ) : null}

        <View style={styles.modeToggle}>
          <ThemedText type="small" style={styles.label}>
            Deposit Type
          </ThemedText>
          <View style={styles.modeButtons}>
            <Pressable
              onPress={() => setDepositMode("amount")}
              style={[
                styles.modeButton,
                {
                  backgroundColor:
                    depositMode === "amount" ? theme.primary : theme.backgroundDefault,
                  borderColor: theme.primary,
                },
              ]}
            >
              <ThemedText
                style={{
                  color: depositMode === "amount" ? "#FFFFFF" : theme.primary,
                  fontWeight: "600",
                }}
              >
                Amount
              </ThemedText>
            </Pressable>
            <Pressable
              onPress={() => setDepositMode("interest")}
              style={[
                styles.modeButton,
                {
                  backgroundColor:
                    depositMode === "interest" ? theme.primary : theme.backgroundDefault,
                  borderColor: theme.primary,
                },
              ]}
            >
              <ThemedText
                style={{
                  color: depositMode === "interest" ? "#FFFFFF" : theme.primary,
                  fontWeight: "600",
                }}
              >
                Interest %
              </ThemedText>
            </Pressable>
          </View>
        </View>

        {depositMode === "amount" ? (
          <Input
            label="Amount"
            placeholder="0.00"
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
          />
        ) : (
          <>
            <Input
              label="Interest Percentage"
              placeholder="e.g., 5"
              value={interestPercent}
              onChangeText={setInterestPercent}
              keyboardType="decimal-pad"
            />
            {calculatedAmount > 0 ? (
              <View
                style={[
                  styles.calculatedCard,
                  { backgroundColor: theme.success + "15" },
                ]}
              >
                <ThemedText style={{ color: theme.success }}>
                  Interest amount:{" "}
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "USD",
                  }).format(calculatedAmount)}
                </ThemedText>
              </View>
            ) : null}
          </>
        )}

        <View style={styles.recurringSection}>
          <View style={styles.recurringHeader}>
            <ThemedText style={styles.label}>Recurring Autodeposit</ThemedText>
            <Switch
              value={isRecurring}
              onValueChange={(value) => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setIsRecurring(value);
              }}
              trackColor={{ false: theme.border, true: theme.primary + "80" }}
              thumbColor={isRecurring ? theme.primary : theme.backgroundTertiary}
            />
          </View>
        </View>

        {isRecurring ? (
          <>
            <Select
              label="Frequency"
              options={frequencyOptions}
              value={frequency}
              onValueChange={(v) => setFrequency(v as Frequency)}
              placeholder="Select frequency"
            />
            {frequency === "date" ? (
              <Input
                label="Specific Date (MM/DD)"
                placeholder="e.g., 01/15"
                value={specificDate}
                onChangeText={setSpecificDate}
              />
            ) : null}
          </>
        ) : null}

        <PrimaryButton
          onPress={handleDeposit}
          disabled={!isValid || loading || showConfetti}
          loading={loading}
          testID="button-deposit"
        >
          Deposit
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
  balanceCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.lg,
  },
  balanceAmount: {
    fontSize: 24,
    fontWeight: "600",
    marginTop: Spacing.xs,
  },
  modeToggle: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontWeight: "500",
    marginBottom: Spacing.xs,
  },
  modeButtons: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  modeButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.xs,
    alignItems: "center",
    borderWidth: 1,
  },
  calculatedCard: {
    padding: Spacing.md,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.lg,
  },
  recurringSection: {
    marginBottom: Spacing.lg,
  },
  recurringHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});
