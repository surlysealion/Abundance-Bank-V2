import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useScreenOptions } from "@/hooks/useScreenOptions";

import HomeScreen from "@/screens/HomeScreen";
import PurchaseScreen from "@/screens/PurchaseScreen";
import AllPurchasesScreen from "@/screens/AllPurchasesScreen";
import SendMoneyScreen from "@/screens/SendMoneyScreen";
import PayBillsScreen from "@/screens/PayBillsScreen";
import DepositScreen from "@/screens/DepositScreen";
import SettingsScreen from "@/screens/SettingsScreen";
import TransactionHistoryScreen from "@/screens/TransactionHistoryScreen";

export type RootStackParamList = {
  Home: undefined;
  Purchase: undefined;
  AllPurchases: undefined;
  SendMoney: undefined;
  PayBills: undefined;
  Deposit: undefined;
  Settings: undefined;
  TransactionHistory: { accountId: string; accountName: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Purchase"
        component={PurchaseScreen}
        options={{
          headerTitle: "Purchase",
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="AllPurchases"
        component={AllPurchasesScreen}
        options={{
          headerTitle: "Purchases",
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="SendMoney"
        component={SendMoneyScreen}
        options={{
          headerTitle: "Send Money",
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="PayBills"
        component={PayBillsScreen}
        options={{
          headerTitle: "Pay Bills",
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="Deposit"
        component={DepositScreen}
        options={{
          headerTitle: "Deposit Money",
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          headerTitle: "Settings",
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="TransactionHistory"
        component={TransactionHistoryScreen}
        options={({ route }) => ({
          headerTitle: route.params.accountName,
        })}
      />
    </Stack.Navigator>
  );
}
