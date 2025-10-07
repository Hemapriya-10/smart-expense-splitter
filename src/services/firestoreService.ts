import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
  updateDoc,
  
} from 'firebase/firestore';
import { db } from '../config/firebase';

export interface Group {
  id: string;
  name: string;
  members: string[];
  createdBy: string;
  createdAt: any;
}

export interface Expense {
  id: string;
  groupId: string;
  title: string;
  amount: number;
  paidBy: string;
  splits: Record<string, number>;
  splitType: 'equal' | 'percentage' | 'custom';
  createdAt: any;
  category?: string;
  notes?: string;
}

export interface Reminder {
  id: string;
  from: string;
  to: string;
  amount: number;
  memeUrl: string;
  timestamp: any;
  groupId: string;
}

export interface Settlement {
  id: string;
  groupId: string;
  from: string;
  to: string;
  amount: number;
  expenseId?: string;
  completedAt: any;
}

export interface ChatMessage {
  id: string;
  groupId: string;
  userId: string;
  userName: string;
  message: string;
  type: 'message' | 'payment' | 'expense';
  timestamp: any;
}

export const createGroup = async (name: string, members: string[], createdBy: string): Promise<string> => {
  const groupRef = doc(collection(db, 'groups'));
  await setDoc(groupRef, {
    id: groupRef.id,
    name,
    members,
    createdBy,
    createdAt: serverTimestamp()
  });
  return groupRef.id;
};

export const getGroupsByUser = async (uid: string): Promise<Group[]> => {
  const q = query(collection(db, 'groups'), where('members', 'array-contains', uid));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data() as Group);
};

export const getGroup = async (groupId: string): Promise<Group | null> => {
  const docRef = doc(db, 'groups', groupId);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? (docSnap.data() as Group) : null;
};

export const createExpense = async (expense: Omit<Expense, 'id' | 'createdAt'>): Promise<string> => {
  const expenseRef = doc(collection(db, 'expenses'));
  await setDoc(expenseRef, {
    ...expense,
    id: expenseRef.id,
    createdAt: serverTimestamp()
  });
  return expenseRef.id;
};

export const getExpensesByGroup = async (groupId: string): Promise<Expense[]> => {
  const q = query(
    collection(db, 'expenses'),
    where('groupId', '==', groupId)
  );
  const snapshot = await getDocs(q);
  const expenses = snapshot.docs.map(doc => doc.data() as Expense);
  // Sort in JavaScript instead of Firestore
  return expenses.sort((a, b) => {
    const aTime = a.createdAt?.toMillis?.() || 0;
    const bTime = b.createdAt?.toMillis?.() || 0;
    return bTime - aTime; // desc order
  });
};

export const getUserProfile = async (uid: string) => {
  const docRef = doc(db, 'users', uid);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? docSnap.data() : null;
};

export const updateUserProfile = async (uid: string, data: Partial<any>): Promise<void> => {
  const docRef = doc(db, 'users', uid);
  await updateDoc(docRef, data);
};

export const getUsersByEmails = async (emails: string[]) => {
  const usersRef = collection(db, 'users');
  const q = query(usersRef, where('email', 'in', emails));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data());
};

export const createReminder = async (reminder: Omit<Reminder, 'id' | 'timestamp'>): Promise<string> => {
  const reminderRef = doc(collection(db, 'reminders'));
  await setDoc(reminderRef, {
    ...reminder,
    id: reminderRef.id,
    timestamp: serverTimestamp()
  });
  return reminderRef.id;
};

export const incrementKarmaPoints = async (uid: string, points: number): Promise<void> => {
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);
  if (userSnap.exists()) {
    const currentKarma = userSnap.data().karmaPoints || 0;
    await updateDoc(userRef, {
      karmaPoints: currentKarma + points
    });
  }
};

export const createSettlement = async (settlement: Omit<Settlement, 'id' | 'completedAt'>): Promise<string> => {
  const settlementRef = doc(collection(db, 'settlements'));
  await setDoc(settlementRef, {
    ...settlement,
    id: settlementRef.id,
    completedAt: serverTimestamp()
  });
  return settlementRef.id;
};

export const getSettlementsByGroup = async (groupId: string): Promise<Settlement[]> => {
  const q = query(
    collection(db, 'settlements'),
    where('groupId', '==', groupId)
  );
  const snapshot = await getDocs(q);
  const settlements = snapshot.docs.map(doc => doc.data() as Settlement);
  // Sort in JavaScript instead of Firestore
  return settlements.sort((a, b) => {
    const aTime = a.completedAt?.toMillis?.() || 0;
    const bTime = b.completedAt?.toMillis?.() || 0;
    return bTime - aTime; // desc order
  });
};

export const createChatMessage = async (message: Omit<ChatMessage, 'id' | 'timestamp'>): Promise<string> => {
  const messageRef = doc(collection(db, 'messages'));
  await setDoc(messageRef, {
    ...message,
    id: messageRef.id,
    timestamp: serverTimestamp()
  });
  return messageRef.id;
};

export const getChatMessagesByGroup = async (groupId: string): Promise<ChatMessage[]> => {
  const q = query(
    collection(db, 'messages'),
    where('groupId', '==', groupId),
    orderBy('timestamp', 'asc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data() as ChatMessage);
};


