import React, { useState, useCallback } from "react";
import { StyleSheet, View, FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useRoute, useFocusEffect, RouteProp } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { getTransactions, getAccounts, Transaction, Account } from "@/lib/storage";

type TransactionHistoryRouteProp = RouteProp<RootStackParamList, "TransactionHistory">;

export default function TransactionHistoryScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const route = useRoute<TransactionHistoryRouteProp>();
  const { accountId } = route.params;

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [account, setAccount] = useState<Account | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [accountId])
  );

  const loadData = async () => {
    const [allTransactions, accounts] = await Promise.all([
      getTransactions(),
      getAccounts(),
    ]);
    const filtered = allTransactions.filter((t) => t.accountId === accountId);
    setTransactions(filtered);
    const foundAccount = accounts.find((a) => a.id === accountId);
    setAccount(foundAccount || null);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getTransactionIcon = (type: Transaction["type"]) => {
    switch (type) {
      case "purchase":
        return "shopping-bag";
      case "send":
        return "send";
      case "bill":
        return "file-text";
      case "deposit":
        return "download";
      default:
        return "dollar-sign";
    }
  };

  const getTransactionColor = (type: Transaction["type"]) => {
    switch (type) {
      case "deposit":
        return theme.success;
      default:
        return theme.error;
    }
  };

  const renderTransaction = ({ item }: { item: Transaction }) => {
    const isDeposit = item.type === "deposit";
    const amountPrefix = isDeposit ? "+" : "-";

    return (
      <View
        style={[
          styles.transactionCard,
          { backgroundColor: theme.backgroundDefault, ...Shadows.card },
        ]}
      >
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: getTransactionColor(item.type) + "15" },
          ]}
        >
          <Feather
            name={getTransactionIcon(item.type)}
            size={20}
            color={getTransactionColor(item.type)}
          />
        </View>
        <View style={styles.transactionDetails}>
          <ThemedText style={styles.transactionDescription}>
            {item.description}
          </ThemedText>
          <ThemedText style={[styles.transactionDate, { color: theme.textSecondary }]}>
            {formatDate(item.date)}
          </ThemedText>
        </View>
        <ThemedText
          style={[
            styles.transactionAmount,
            { color: getTransactionColor(item.type) },
          ]}
        >
          {amountPrefix}{formatCurrency(item.amount)}
        </ThemedText>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Feather name="inbox" size={48} color={theme.textSecondary} />
      <ThemedText style={[styles.emptyText, { color: theme.textSecondary }]}>
        No transactions yet
      </ThemedText>
      <ThemedText style={[styles.emptySubtext, { color: theme.textSecondary }]}>
        Start making transactions to see your history here
      </ThemedText>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      {account ? (
        <View
          style={[
            styles.balanceCard,
            {
              backgroundColor: theme.primary,
              marginTop: headerHeight + Spacing.md,
            },
          ]}
        >
          <ThemedText style={styles.balanceLabel}>Current Balance</ThemedText>
          <ThemedText style={styles.balanceAmount}>
            {formatCurrency(account.balance)}
          </ThemedText>
        </View>
      ) : null}

      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        renderItem={renderTransaction}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + Spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  balanceCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    padding: Spacing.xl,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  balanceLabel: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.8)",
    marginBottom: Spacing.xs,
  },
  balanceAmount: {
    fontSize: 32,
    fontWeight: "700",
    color: "#FFFFFF",
    lineHeight: 64,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    flexGrow: 1,
  },
  transactionCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 2,
  },
  transactionDate: {
    fontSize: 13,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: "600",
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: Spacing["3xl"],
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: Spacing.lg,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: "center",
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.xl,
  },
});
