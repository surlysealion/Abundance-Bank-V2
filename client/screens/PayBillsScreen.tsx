import React, { useState, useEffect } from "react";
import { StyleSheet, View, Pressable, Modal } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useHeaderHeight } from "@react-navigation/elements";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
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
  getPayees,
  addPayee,
  updateAccount,
  addTransaction,
  Account,
  Payee,
} from "@/lib/storage";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function PayBillsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();

  const [payeeId, setPayeeId] = useState("");
  const [amount, setAmount] = useState("");
  const [accountId, setAccountId] = useState("");
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [payees, setPayees] = useState<Payee[]>([]);
  const [loading, setLoading] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showAddPayee, setShowAddPayee] = useState(false);
  const [newPayeeName, setNewPayeeName] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [loadedAccounts, loadedPayees] = await Promise.all([
      getAccounts(),
      getPayees(),
    ]);
    setAccounts(loadedAccounts);
    setPayees(loadedPayees);
    if (loadedAccounts.length > 0) {
      setAccountId(loadedAccounts[0].id);
    }
  };

  const handleAddPayee = async () => {
    if (!newPayeeName.trim()) return;

    const newPayee = await addPayee(newPayeeName.trim());
    setPayees([...payees, newPayee]);
    setPayeeId(newPayee.id);
    setNewPayeeName("");
    setShowAddPayee(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handlePayBill = async () => {
    if (!payeeId || !amount || !accountId) {
      return;
    }

    setLoading(true);
    try {
      const parsedAmount = parseFloat(amount);
      const account = accounts.find((a) => a.id === accountId);
      const payee = payees.find((p) => p.id === payeeId);

      if (account) {
        await updateAccount(accountId, {
          balance: account.balance - parsedAmount,
        });
      }

      await addTransaction({
        type: "bill",
        amount: parsedAmount,
        description: `Bill payment to ${payee?.name || "Unknown"}`,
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

  const payeeOptions = payees.map((p) => ({
    label: p.name,
    value: p.id,
  }));

  const isValid = payeeId && amount && parseFloat(amount) > 0 && accountId;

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
        <View style={styles.payeeSection}>
          <View style={styles.payeeHeader}>
            <ThemedText type="small" style={styles.label}>
              Select Payee
            </ThemedText>
            <Pressable
              onPress={() => setShowAddPayee(true)}
              style={styles.addPayeeButton}
            >
              <Feather name="plus" size={16} color={theme.primary} />
              <ThemedText style={{ color: theme.primary, marginLeft: Spacing.xs }}>
                Add Payee
              </ThemedText>
            </Pressable>
          </View>
          {payees.length > 0 ? (
            <Select
              options={payeeOptions}
              value={payeeId}
              onValueChange={setPayeeId}
              placeholder="Choose a payee"
            />
          ) : (
            <Pressable
              onPress={() => setShowAddPayee(true)}
              style={[
                styles.noPayeesButton,
                { backgroundColor: theme.backgroundDefault, borderColor: theme.border },
              ]}
            >
              <Feather name="user-plus" size={24} color={theme.textSecondary} />
              <ThemedText style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>
                Add your first payee
              </ThemedText>
            </Pressable>
          )}
        </View>

        <Input
          label="Amount Due"
          placeholder="0.00"
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
        />

        <Select
          label="Pay From"
          options={accountOptions}
          value={accountId}
          onValueChange={setAccountId}
          placeholder="Choose an account"
        />

        <PrimaryButton
          onPress={handlePayBill}
          disabled={!isValid || loading || showConfetti}
          loading={loading}
          testID="button-pay-bill"
        >
          Pay Bill
        </PrimaryButton>
      </KeyboardAwareScrollViewCompat>

      <Modal
        visible={showAddPayee}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAddPayee(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowAddPayee(false)}
        >
          <View
            style={[
              styles.modalContent,
              {
                backgroundColor: theme.backgroundDefault,
                marginTop: insets.top + Spacing.xl,
              },
            ]}
          >
            <ThemedText type="h4" style={styles.modalTitle}>
              Add New Payee
            </ThemedText>
            <View style={styles.modalBody}>
              <Input
                label="Payee Name"
                placeholder="e.g., Electric Company"
                value={newPayeeName}
                onChangeText={setNewPayeeName}
                autoFocus
              />
              <PrimaryButton
                onPress={handleAddPayee}
                disabled={!newPayeeName.trim()}
              >
                Add Payee
              </PrimaryButton>
            </View>
          </View>
        </Pressable>
      </Modal>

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
  payeeSection: {
    marginBottom: Spacing.lg,
  },
  payeeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.xs,
  },
  label: {
    fontWeight: "500",
  },
  addPayeeButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  noPayeesButton: {
    height: 100,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-start",
  },
  modalContent: {
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  modalTitle: {
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  modalBody: {
    padding: Spacing.lg,
  },
});
