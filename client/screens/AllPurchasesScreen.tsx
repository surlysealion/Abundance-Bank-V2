import React, { useState, useCallback } from "react";
import { StyleSheet, View, FlatList, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useFocusEffect } from "@react-navigation/native";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { getPurchases, getAccounts, Purchase, Account } from "@/lib/storage";

export default function AllPurchasesScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();

  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const [loadedPurchases, loadedAccounts] = await Promise.all([
      getPurchases(),
      getAccounts(),
    ]);
    setPurchases(loadedPurchases);
    setAccounts(loadedAccounts);
  };

  const getAccountName = (accountId: string) => {
    const account = accounts.find((a) => a.id === accountId);
    return account ? account.name : "Unknown Account";
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const renderPurchase = ({ item }: { item: Purchase }) => (
    <View
      style={[
        styles.purchaseCard,
        {
          backgroundColor: theme.backgroundDefault,
          ...Shadows.card,
        },
      ]}
    >
      {item.imageUri ? (
        <Image source={{ uri: item.imageUri }} style={styles.purchaseImage} />
      ) : null}
      <View style={styles.purchaseContent}>
        <ThemedText type="h4" numberOfLines={1}>
          {item.description}
        </ThemedText>
        <ThemedText style={{ color: theme.textSecondary, marginTop: Spacing.xs }}>
          {getAccountName(item.accountId)}
        </ThemedText>
        <View style={styles.purchaseFooter}>
          <ThemedText style={[styles.purchaseAmount, { color: theme.primary }]}>
            {formatCurrency(item.amount)}
          </ThemedText>
          <ThemedText style={{ color: theme.textSecondary, fontSize: 13 }}>
            {formatDate(item.date)}
          </ThemedText>
        </View>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Image
        source={require("../../assets/images/empty-purchases.png")}
        style={styles.emptyImage}
        resizeMode="contain"
      />
      <ThemedText type="h3" style={styles.emptyTitle}>
        No purchases yet
      </ThemedText>
      <ThemedText style={[styles.emptyText, { color: theme.textSecondary }]}>
        Your purchase history will appear here
      </ThemedText>
    </View>
  );

  return (
    <FlatList
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: insets.bottom + Spacing.xl,
        },
        purchases.length === 0 && styles.emptyContent,
      ]}
      data={purchases}
      keyExtractor={(item) => item.id}
      renderItem={renderPurchase}
      ListEmptyComponent={renderEmpty}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  emptyContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  purchaseCard: {
    flexDirection: "row",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  purchaseImage: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.xs,
    marginRight: Spacing.md,
  },
  purchaseContent: {
    flex: 1,
  },
  purchaseFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: Spacing.sm,
  },
  purchaseAmount: {
    fontWeight: "600",
    fontSize: 17,
  },
  emptyContainer: {
    alignItems: "center",
    paddingHorizontal: Spacing["3xl"],
  },
  emptyImage: {
    width: 150,
    height: 150,
    marginBottom: Spacing.xl,
    opacity: 0.8,
  },
  emptyTitle: {
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  emptyText: {
    textAlign: "center",
  },
});
