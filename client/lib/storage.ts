import AsyncStorage from "@react-native-async-storage/async-storage";

export interface Account {
  id: string;
  name: string;
  type: "chequing" | "savings";
  balance: number;
}

export interface Purchase {
  id: string;
  description: string;
  amount: number;
  accountId: string;
  imageUri?: string;
  date: string;
}

export interface Payee {
  id: string;
  name: string;
}

export interface Transaction {
  id: string;
  type: "purchase" | "send" | "bill" | "deposit";
  amount: number;
  description: string;
  accountId: string;
  date: string;
}

export interface AutoDeposit {
  id: string;
  accountId: string;
  amount?: number;
  interestPercentage?: number;
  frequency: "daily" | "weekly" | "monthly" | "yearly" | "date";
  specificDate?: string;
  isActive: boolean;
}

export interface AppSettings {
  username: string;
  logoUri?: string;
  avatarUri?: string;
  bankName?: string;
}

const KEYS = {
  ACCOUNTS: "abundance_accounts",
  PURCHASES: "abundance_purchases",
  PAYEES: "abundance_payees",
  TRANSACTIONS: "abundance_transactions",
  AUTODEPOSITS: "abundance_autodeposits",
  SETTINGS: "abundance_settings",
};

const DEFAULT_ACCOUNTS: Account[] = [
  { id: "chequing", name: "Chequing Account", type: "chequing", balance: 10000.00 },
  { id: "savings", name: "Savings Account", type: "savings", balance: 25000.00 },
];

const DEFAULT_SETTINGS: AppSettings = {
  username: "Abundant One",
};

export async function getAccounts(): Promise<Account[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.ACCOUNTS);
    if (data) {
      return JSON.parse(data);
    }
    await AsyncStorage.setItem(KEYS.ACCOUNTS, JSON.stringify(DEFAULT_ACCOUNTS));
    return DEFAULT_ACCOUNTS;
  } catch {
    return DEFAULT_ACCOUNTS;
  }
}

export async function updateAccount(accountId: string, updates: Partial<Account>): Promise<void> {
  const accounts = await getAccounts();
  const index = accounts.findIndex((a) => a.id === accountId);
  if (index !== -1) {
    accounts[index] = { ...accounts[index], ...updates };
    await AsyncStorage.setItem(KEYS.ACCOUNTS, JSON.stringify(accounts));
  }
}

export async function getPurchases(): Promise<Purchase[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.PURCHASES);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function addPurchase(purchase: Omit<Purchase, "id" | "date">): Promise<Purchase> {
  const purchases = await getPurchases();
  const newPurchase: Purchase = {
    ...purchase,
    id: Date.now().toString(),
    date: new Date().toISOString(),
  };
  purchases.unshift(newPurchase);
  await AsyncStorage.setItem(KEYS.PURCHASES, JSON.stringify(purchases));
  return newPurchase;
}

export async function getPayees(): Promise<Payee[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.PAYEES);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function addPayee(name: string): Promise<Payee> {
  const payees = await getPayees();
  const newPayee: Payee = {
    id: Date.now().toString(),
    name,
  };
  payees.push(newPayee);
  await AsyncStorage.setItem(KEYS.PAYEES, JSON.stringify(payees));
  return newPayee;
}

export async function getTransactions(): Promise<Transaction[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function addTransaction(transaction: Omit<Transaction, "id" | "date">): Promise<Transaction> {
  const transactions = await getTransactions();
  const newTransaction: Transaction = {
    ...transaction,
    id: Date.now().toString(),
    date: new Date().toISOString(),
  };
  transactions.unshift(newTransaction);
  await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(transactions));
  return newTransaction;
}

export async function getAutoDeposits(): Promise<AutoDeposit[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.AUTODEPOSITS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function addAutoDeposit(autoDeposit: Omit<AutoDeposit, "id">): Promise<AutoDeposit> {
  const autoDeposits = await getAutoDeposits();
  const newAutoDeposit: AutoDeposit = {
    ...autoDeposit,
    id: Date.now().toString(),
  };
  autoDeposits.push(newAutoDeposit);
  await AsyncStorage.setItem(KEYS.AUTODEPOSITS, JSON.stringify(autoDeposits));
  return newAutoDeposit;
}

export async function getSettings(): Promise<AppSettings> {
  try {
    const data = await AsyncStorage.getItem(KEYS.SETTINGS);
    if (data) {
      return JSON.parse(data);
    }
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    return DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function updateSettings(updates: Partial<AppSettings>): Promise<AppSettings> {
  const settings = await getSettings();
  const newSettings = { ...settings, ...updates };
  await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(newSettings));
  return newSettings;
}
