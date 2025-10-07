import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getGroupsByUser, getExpensesByGroup, getUserProfile, getSettlementsByGroup } from '../services/firestoreService';
import { ArrowLeft, TrendingUp, AlertCircle, MessageCircle, Receipt, CheckCircle2 } from 'lucide-react';
import { UPIPayment } from './UPIPayment';
import { MemeReminder } from './MemeReminder';
import { GroupChat } from './GroupChat';

interface SummaryProps {
  onBack: () => void;
}

interface Balance {
  [uid: string]: number;
}

interface Debt {
  from: string;
  to: string;
  amount: number;
  fromName: string;
  toName: string;
}

export const Summary = ({ onBack }: SummaryProps) => {
  const { currentUser } = useAuth();
  const [groups, setGroups] = useState<any[]>([]);
  const [selectedGroup, setSelectedGroup] = useState('');
  const [balances, setBalances] = useState<Balance>({});
  const [debts, setDebts] = useState<Debt[]>([]);
  const [members, setMembers] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);
  const [showUPIModal, setShowUPIModal] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState<Debt | null>(null);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [settlements, setSettlements] = useState<any[]>([]);

  useEffect(() => {
    if (currentUser) {
      console.log('Loading groups for user:', currentUser.uid);
      getGroupsByUser(currentUser.uid).then(userGroups => {
        console.log('Loaded groups:', userGroups);
        setGroups(userGroups);
      });
    }
  }, [currentUser]);

  useEffect(() => {
    if (selectedGroup) {
      console.log('Selected group changed to:', selectedGroup);
      calculateBalances();
      loadSettlements();
    } else {
      console.log('No group selected');
      // Clear data when no group is selected
      setExpenses([]);
      setSettlements([]);
      setBalances({});
      setDebts([]);
      setMembers({});
    }
  }, [selectedGroup]);

  const loadSettlements = async () => {
    try {
      const groupSettlements = await getSettlementsByGroup(selectedGroup);
      console.log('Loaded settlements:', groupSettlements);
      setSettlements(groupSettlements);
    } catch (error) {
      console.error('Error loading settlements:', error);
      setSettlements([]);
    }
  };

  const calculateBalances = async () => {
    setLoading(true);
    try {
      console.log('Calculating balances for group:', selectedGroup);
      const groupExpenses = await getExpensesByGroup(selectedGroup);
      console.log('Loaded expenses:', groupExpenses);
      console.log('Number of expenses:', groupExpenses.length);
      setExpenses(groupExpenses);

      if (groupExpenses.length === 0) {
        console.log('No expenses found for this group');
        setBalances({});
        setMembers({});
        setDebts([]);
        setLoading(false);
        return;
      }

      const balance: Balance = {};
      const memberMap: Record<string, any> = {};

      // Initialize all members first
      const allMemberIds = new Set<string>();
      for (const expense of groupExpenses) {
        allMemberIds.add(expense.paidBy);
        Object.keys(expense.splits).forEach(uid => allMemberIds.add(uid));
      }

      // Initialize balances to 0 for all members
      for (const uid of allMemberIds) {
        balance[uid] = 0;
        if (!memberMap[uid]) {
          const profile = await getUserProfile(uid);
          if (profile) memberMap[uid] = profile;
        }
      }

      // Process each expense
      for (const expense of groupExpenses) {
        const paidBy = expense.paidBy;
        // console.log('Processing expense:', expense.title, 'paid by:', paidBy, 'amount:', expense.amount);

        // For each split, the participant owes that amount to the payer
        for (const [uid, amount] of Object.entries(expense.splits)) {
          const splitAmount = amount as number;
          
          if (uid !== paidBy) {
            // The participant owes money (negative balance)
            balance[uid] -= splitAmount;
            // The payer is owed money (positive balance)
            balance[paidBy] += splitAmount;
          }
          // If uid === paidBy, they paid for their own share, so no balance change
          
          // console.log(`After ${expense.title}: ${memberMap[uid]?.name || uid} balance: ${balance[uid]}`);
        }
      }

      const groupSettlements = await getSettlementsByGroup(selectedGroup);
      console.log('Processing settlements:', groupSettlements);
      for (const settlement of groupSettlements) {
        if (balance[settlement.from] !== undefined) {
          balance[settlement.from] += settlement.amount;
        }
        if (balance[settlement.to] !== undefined) {
          balance[settlement.to] -= settlement.amount;
        }
      }

      console.log('Final balances:', balance);
      console.log('Members:', memberMap);
      setBalances(balance);
      setMembers(memberMap);
      simplifyDebts(balance, memberMap);
    } catch (error) {
      console.error('Failed to calculate balances:', error);
    } finally {
      setLoading(false);
    }
  };

  const simplifyDebts = (balance: Balance, memberMap: Record<string, any>) => {
    console.log('Simplifying debts with balance:', balance);
    const debtList: Debt[] = [];
    const positiveBalances: Array<{ uid: string; amount: number }> = [];
    const negativeBalances: Array<{ uid: string; amount: number }> = [];

    for (const [uid, amount] of Object.entries(balance)) {
      if (amount > 0.01) {
        positiveBalances.push({ uid, amount });
      } else if (amount < -0.01) {
        negativeBalances.push({ uid, amount: -amount });
      }
    }

    // console.log('Positive balances:', positiveBalances);
    // console.log('Negative balances:', negativeBalances);

    positiveBalances.sort((a, b) => b.amount - a.amount);
    negativeBalances.sort((a, b) => b.amount - a.amount);

    let i = 0;
    let j = 0;

    while (i < positiveBalances.length && j < negativeBalances.length) {
      const creditor = positiveBalances[i];
      const debtor = negativeBalances[j];
      const amount = Math.min(creditor.amount, debtor.amount);

      debtList.push({
        from: debtor.uid,
        to: creditor.uid,
        amount: parseFloat(amount.toFixed(2)),
        fromName: memberMap[debtor.uid]?.name || 'Unknown',
        toName: memberMap[creditor.uid]?.name || 'Unknown'
      });

      creditor.amount -= amount;
      debtor.amount -= amount;

      if (creditor.amount < 0.01) i++;
      if (debtor.amount < 0.01) j++;
    }

    console.log('Final debt list:', debtList);
    setDebts(debtList);
  };

  const handlePayNow = (debt: Debt) => {
    setSelectedDebt(debt);
    setShowUPIModal(true);
  };

  const handleSendReminder = (debt: Debt) => {
    setSelectedDebt(debt);
    setShowReminderModal(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFC067]/20 via-[#66F4FF]/20 to-[#66C4FF]/20 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-gray-700 dark:text-gray-300 hover:text-[#239BA7] dark:hover:text-[#2d7c82] transition"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </button>

          {selectedGroup && (
            <button
              onClick={() => setShowChat(true)}
              className="flex items-center space-x-2 bg-gradient-to-r from-[#239BA7] to-[#55a6ac] text-white px-4 py-2 rounded-lg font-semibold hover:from-[#66C4FF]/90 hover:to-[#66F4FF]/90 transition shadow-lg"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Group Chat</span>
            </button>
          )}
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
            <TrendingUp className="w-7 h-7 mr-3 text-[#FFC067]" />
            Summary & Settlements
          </h2>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Select Group
            </label>
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#66C4FF] focus:border-transparent dark:bg-gray-700 dark:text-white"
            >
              <option value="">Choose a group</option>
              {groups.map(group => (
                <option key={group.id} value={group.id}>{group.name}</option>
              ))}
            </select>
          </div>

          {loading && (
            <div className="text-center py-12">
              <div className="text-gray-600 dark:text-gray-400">Calculating balances...</div>
            </div>
          )}

          {!loading && selectedGroup && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                    <Receipt className="w-5 h-5 mr-2 text-[#0d6196]" />
                    Recent Expenses ({expenses.length})
                  </h3>
                  {expenses.length === 0 ? (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      No expenses yet
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[400px] overflow-y-auto">
                      {expenses.slice(0, 10).map(expense => {
                        const payer = members[expense.paidBy];
                        return (
                          <div
                            key={expense.id}
                            className="p-4 bg-gradient-to-r from-gray-50 to-white dark:from-gray-700 dark:to-gray-800 rounded-lg border border-[#66C4FF]/20"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <h4 className="font-semibold text-gray-900 dark:text-white">{expense.title}</h4>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                  Paid by {payer?.name || 'Unknown'}
                                </p>
                              </div>
                              <span className="text-lg font-bold text-[#FFC067]">₹{expense.amount.toFixed(2)}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                    <AlertCircle className="w-5 h-5 mr-2 text-[#FFC067]" />
                    Pending Payments
                  </h3>
                  {debts.length === 0 ? (
                    <div className="text-center py-8 bg-gradient-to-r from-[#66F4FF]/10 to-[#66C4FF]/10 rounded-lg border-2 border-[#66C4FF]/30">
                      <CheckCircle2 className="w-12 h-12 text-[#3082b5] mx-auto mb-3" />
                      <p className="text-[#66C4FF] font-semibold">All settled up!</p>
                      <p className="text-gray-600 dark:text-gray-400 text-sm mt-2">No outstanding debts in this group</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {/* User's debts (what they owe) */}
                      {debts.filter(debt => debt.from === currentUser?.uid).map((debt, index) => (
                        <div
                          key={`owe-${index}`}
                          className="p-4 bg-gradient-to-r from-danger-50 to-orange-50 dark:from-danger-900/20 dark:to-orange-900/20 rounded-lg border-2 border-danger-200 dark:border-danger-800"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <p className="text-base text-gray-900 dark:text-white">
                              You owe <span className="font-bold">{debt.toName}</span>
                            </p>
                            <span className="text-xl font-bold text-danger-600 dark:text-danger-400">
                              ₹{debt.amount.toFixed(2)}
                            </span>
                          </div>
                          <button
                            onClick={() => handlePayNow(debt)}
                            className="w-full bg-gradient-to-r from-[#0c3a57] to-[#66F4FF] text-white px-4 py-2 rounded-lg font-semibold hover:from-[#66C4FF]/90 hover:to-[#66F4FF]/90 transition"
                          >
                            Pay Now
                          </button>
                        </div>
                      ))}
                      
                      {/* Debts owed to user */}
                      {debts.filter(debt => debt.to === currentUser?.uid).map((debt, index) => (
                        <div
                          key={`owed-${index}`}
                          className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg border-2 border-green-200 dark:border-green-800"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <p className="text-base text-gray-900 dark:text-white">
                              <span className="font-bold">{debt.fromName}</span> owes you
                            </p>
                            <span className="text-xl font-bold text-green-600 dark:text-green-400">
                              ₹{debt.amount.toFixed(2)}
                            </span>
                          </div>
                          <button
                            onClick={() => handleSendReminder(debt)}
                            className="w-full bg-[#3b9887] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#7D99AA]/90 transition"
                          >
                            Send Reminder
                          </button>
                        </div>
                      ))}
                      
                      {/* Other debts (not involving current user) */}
                      {debts.filter(debt => debt.from !== currentUser?.uid && debt.to !== currentUser?.uid).map((debt, index) => (
                        <div
                          key={`other-${index}`}
                          className="p-4 bg-gradient-to-r from-gray-50 to-white dark:from-gray-700 dark:to-gray-800 rounded-lg border border-gray-200 dark:border-gray-600"
                        >
                          <div className="flex items-center justify-between">
                            <p className="text-base text-gray-900 dark:text-white">
                              <span className="font-bold">{debt.fromName}</span>
                              {' owes '}
                              <span className="font-bold">{debt.toName}</span>
                            </p>
                            <span className="text-lg font-bold text-gray-600 dark:text-gray-400">
                              ₹{debt.amount.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Your Balance</h3>
                  <div className="grid gap-3">
                    {Object.entries(balances).length === 0 ? (
                      <div className="text-center py-6 text-gray-500 dark:text-gray-400 text-sm bg-gray-50 dark:bg-gray-700 rounded-lg">
                        No balance data available
                      </div>
                    ) : (
                      Object.entries(balances).map(([uid, amount]) => (
                        <div
                          key={uid}
                          className={`p-4 rounded-lg border-2 ${
                            amount > 0.01
                              ? 'bg-[#66F4FF]/10 border-[#66C4FF]/30'
                              : amount < -0.01
                              ? 'bg-[#FFC067]/10 border-[#FFC067]/30'
                              : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600'
                          }`}
                        >
                          <p className="font-semibold text-gray-900 dark:text-white text-sm mb-1">
                            {members[uid]?.name || `User ${uid.substring(0, 8)}`}
                          </p>
                          <p className={`text-lg font-bold ${
                            amount > 0.01
                              ? 'text-[#66C4FF]'
                              : amount < -0.01
                              ? 'text-[#FFC067]'
                              : 'text-gray-600 dark:text-gray-400'
                          }`}>
                            {amount > 0.01 ? '+' : ''}₹{Math.abs(amount).toFixed(2)}
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                            {amount > 0.01 ? 'to receive' : amount < -0.01 ? 'to pay' : 'settled'}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                    <CheckCircle2 className="w-5 h-5 mr-2 text-[#66C4FF]" />
                    Your Payment History
                  </h3>
                  {settlements.length === 0 ? (
                    <div className="text-center py-6 text-gray-500 dark:text-gray-400 text-sm bg-gray-50 dark:bg-gray-700 rounded-lg">
                      No completed payments yet
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[300px] overflow-y-auto">
                      {settlements
                        .filter(settlement => 
                          settlement.from === currentUser?.uid || settlement.to === currentUser?.uid
                        )
                        .map(settlement => {
                          const fromUser = members[settlement.from];
                          const toUser = members[settlement.to];
                          const isUserPayer = settlement.from === currentUser?.uid;
                          return (
                            <div
                              key={settlement.id}
                              className={`p-3 rounded-lg border ${
                                isUserPayer 
                                  ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
                                  : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex-1">
                                  <p className="text-sm text-gray-900 dark:text-white">
                                    {isUserPayer ? (
                                      <>You paid <span className="font-medium">{toUser?.name || 'User'}</span></>
                                    ) : (
                                      <><span className="font-medium">{fromUser?.name || 'User'}</span> paid you</>
                                    )}
                                  </p>
                                  <span className="text-xs text-gray-600 dark:text-gray-400">
                                    {settlement.completedAt?.toDate?.()?.toLocaleDateString() || 'Recently'}
                                  </span>
                                </div>
                                <div className="text-right">
                                  <span className={`text-sm font-bold ${
                                    isUserPayer ? 'text-green-600 dark:text-green-400' : 'text-blue-600 dark:text-blue-400'
                                  }`}>
                                    {isUserPayer ? '-' : '+'}₹{settlement.amount.toFixed(2)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      {settlements.filter(settlement => 
                        settlement.from === currentUser?.uid || settlement.to === currentUser?.uid
                      ).length === 0 && (
                        <div className="text-center py-6 text-gray-500 dark:text-gray-400 text-sm bg-gray-50 dark:bg-gray-700 rounded-lg">
                          No payments involving you yet
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {showUPIModal && selectedDebt && (
        <UPIPayment
          debt={selectedDebt}
          groupId={selectedGroup}
          onClose={async () => {
            setShowUPIModal(false);
            setSelectedDebt(null);
            // Refresh data after payment
            await calculateBalances();
            await loadSettlements();
          }}
        />
      )}

      {showReminderModal && selectedDebt && (
        <MemeReminder
          debt={selectedDebt}
          groupId={selectedGroup}
          onClose={() => {
            setShowReminderModal(false);
            setSelectedDebt(null);
          }}
        />
      )}

      {showChat && selectedGroup && (
        <GroupChat
          groupId={selectedGroup}
          onClose={() => setShowChat(false)}
        />
      )}
    </div>
  );
};
