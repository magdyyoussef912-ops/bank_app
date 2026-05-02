export interface IUser {
  _id: string;
  fullName: string;
  email: string;
  role: 'user' | 'admin';
  status: 'Active' | 'Block';
  createdAt: string;
  updatedAt: string;
}

export interface IAccount {
  _id: string;
  userId: string;
  accountNumber: string;
  balance: number;
  currency: 'EGP' | 'USD';
  status: 'active' | 'blocked';
  default: boolean;
  cards?: ICard[];
  createdAt: string;
}

export interface ICard {
  _id: string;
  accountId: string;
  userId: string;
  bankName: string;
  cardType: 'visa' | 'mastercard';
  cardNumber: string;
  status: 'active' | 'blocked';
  default: boolean;
  createdAt: string;
}

export interface ITransaction {
  _id: string;
  userId: string;
  accountId: string;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  type: 'deposit' | 'withdrawal' | 'transfer';
  status: 'success' | 'pending' | 'failed';
  createdAt: string;
}

export interface IBeneficiary {
  _id: string;
  accountNumber: string;
  bankName: string;
  nickName: string;
  ownerUserId: string;
}

export interface ApiResponse<T> {
  message: string;
  data?: T;
}

export interface TransactionSummary {
  _id: 'deposit' | 'withdrawal' | 'transfer';
  count: number;
  totalAmount: number;
}

export interface AccountStatement {
  transaction: ITransaction[];
  totalDeposit: number;
  totalWithdraw: number;
  totalTransfer: number;
}

export interface AdminDashboard {
  totalUsers: number;
  totalAccounts: number;
  totalCards: number;
  totalTransactions: number;
  totalVolume: number;
}
