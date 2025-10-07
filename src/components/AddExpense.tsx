import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { createExpense, getGroupsByUser, getUserProfile, getExpensesByGroup, createChatMessage, createSettlement, incrementKarmaPoints } from '../services/firestoreService';
import { categorizeExpense } from '../services/openaiService';
import { ArrowLeft, Plus, Mic, MicOff, Receipt, IndianRupee } from 'lucide-react';
import { UPIPayment } from './UPIPayment';

interface AddExpenseProps {
  onBack: () => void;
}

export const AddExpense = ({ onBack }: AddExpenseProps) => {
  const { currentUser } = useAuth();
  const [groups, setGroups] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([]);
  const [splitType] = useState<'equal' | 'percentage' | 'custom'>('equal');
  const [customSplits, setCustomSplits] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState('');
  const [, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [groupMembers, setGroupMembers] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [showUPIModal, setShowUPIModal] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<any>(null);


  useEffect(() => {
    if (currentUser) {
      getGroupsByUser(currentUser.uid).then(setGroups);
      setPaidBy(currentUser.uid);
    }
  }, [currentUser]);

  useEffect(() => {
    if (selectedGroup) {
      const group = groups.find(g => g.id === selectedGroup);
      if (group) {
        Promise.all(group.members.map((uid: string) => getUserProfile(uid)))
          .then(profiles => setGroupMembers(profiles.filter(Boolean)));
      }
      loadExpenses();
    }
  }, [selectedGroup, groups]);

  const loadExpenses = async () => {
    if (selectedGroup) {
      const groupExpenses = await getExpensesByGroup(selectedGroup);
      setExpenses(groupExpenses);
    }
  };


  const calculateSplits = (): Record<string, number> => {
    const amountNum = parseFloat(amount);
    const splits: Record<string, number> = {};

    if (splitType === 'equal') {
      const splitAmount = amountNum / selectedParticipants.length;
      selectedParticipants.forEach(uid => {
        splits[uid] = parseFloat(splitAmount.toFixed(2));
      });
    } else if (splitType === 'percentage') {
      selectedParticipants.forEach(uid => {
        const percentage = parseFloat(customSplits[uid] || '0');
        splits[uid] = parseFloat(((amountNum * percentage) / 100).toFixed(2));
      });
    } else {
      selectedParticipants.forEach(uid => {
        splits[uid] = parseFloat(customSplits[uid] || '0');
      });
    }

    return splits;
  };

  const validateSplits = (): boolean => {
    const amountNum = parseFloat(amount);

    if (splitType === 'percentage') {
      const total = selectedParticipants.reduce((sum, uid) => {
        return sum + parseFloat(customSplits[uid] || '0');
      }, 0);
      return Math.abs(total - 100) < 0.01;
    } else if (splitType === 'custom') {
      const total = selectedParticipants.reduce((sum, uid) => {
        return sum + parseFloat(customSplits[uid] || '0');
      }, 0);
      return Math.abs(total - amountNum) < 0.01;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!currentUser) {
      setError('You must be logged in to create expenses');
      setLoading(false);
      return;
    }

    if (selectedParticipants.length === 0) {
      setError('Please select at least one participant');
      setLoading(false);
      return;
    }

    if (!validateSplits()) {
      setError(
        splitType === 'percentage'
          ? 'Percentages must add up to 100%'
          : 'Custom amounts must add up to total amount'
      );
      setLoading(false);
      return;
    }

    try {
      const category = await categorizeExpense(title, notes);
      const splits = calculateSplits();

      await createExpense({
        groupId: selectedGroup,
        title,
        amount: parseFloat(amount),
        paidBy,
        splits,
        splitType,
        category,
        notes
      });

      await incrementKarmaPoints(paidBy, 10);

      const payer = groupMembers.find(m => m.uid === paidBy);
      await createChatMessage({
        groupId: selectedGroup,
        userId: currentUser!.uid,
        userName: currentUser?.email || 'User',
        message: `${payer?.name} paid ₹${amount} for ${title}`,
        type: 'expense'
      });

      setSuccess(true);
      await loadExpenses();

      setTitle('');
      setAmount('');
      setSelectedParticipants([]);
      setCustomSplits({});
      setNotes('');

      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to create expense');
    } finally {
      setLoading(false);
    }
  };

  const handlePayExpense = (expense: any) => {
    setSelectedExpense(expense);
    setShowUPIModal(true);
  };

  const getMyShare = (expense: any): number => {
    if (!currentUser) return 0;
    return expense.splits[currentUser.uid] || 0;
  };

  const shouldShowPayButton = (expense: any): boolean => {
    if (!currentUser) return false;
    return expense.paidBy !== currentUser.uid && getMyShare(expense) > 0;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-6xl mx-auto">
        <button
          onClick={onBack}
          className="mb-6 flex items-center space-x-2 text-gray-700 dark:text-gray-300 hover:text-[#4FB7B3] transition"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Dashboard</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Add Expense Card */}
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Add Expense</h2>
              <button
                type="button"
                onClick={() => {}}
                className={`p-3 rounded-lg bg-[#4FB7B3] text-white transition hover:opacity-90`}
              >
                {false ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
            </div>

            {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">{error}</div>}
            {success && <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-lg">Expense created successfully!</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Title & Amount */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Expense Title" className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4FB7B3]" />
                <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount" className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4FB7B3]" />
              </div>

              {/* Group & Paid By */}
              <select value={selectedGroup} onChange={(e) => setSelectedGroup(e.target.value)} className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4FB7B3]">
                <option value="">Select Group</option>
                {groups.map(group => <option key={group.id} value={group.id}>{group.name}</option>)}
              </select>

              <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)} className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4FB7B3]">
                {groupMembers.map(member => <option key={member.uid} value={member.uid}>{member.name}</option>)}
              </select>

              <button type="submit" className="w-full bg-[#4FB7B3] text-white py-3 rounded-xl font-semibold hover:opacity-90 transition flex items-center justify-center space-x-2">
                <Plus className="w-5 h-5" />
                <span>Create Expense</span>
              </button>
            </form>
          </div>

          {/* Recent Expenses Card */}
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-lg p-6">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center">
              <Receipt className="w-6 h-6 mr-2 text-[#4FB7B3]" />
              Recent Expenses
            </h3>

            {!selectedGroup ? (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">Select a group to view expenses</div>
            ) : expenses.length === 0 ? (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">No expenses yet</div>
            ) : (
              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {expenses.map(expense => {
                  const payer = groupMembers.find(m => m.uid === expense.paidBy);
                  const myShare = getMyShare(expense);
                  return (
                    <div key={expense.id} className="p-4 bg-[#4FB7B3]/10 dark:bg-[#4FB7B3]/20 rounded-xl border border-[#4FB7B3]/30">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="text-base font-semibold text-gray-900 dark:text-white">{expense.title}</h4>
                          <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">Paid by {payer?.name}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-lg font-bold text-[#4FB7B3]">₹{expense.amount.toFixed(2)}</span>
                          {myShare > 0 && <p className="text-xs text-[#4FB7B3]/70 mt-1">Your share: ₹{myShare.toFixed(2)}</p>}
                        </div>
                      </div>
                      {shouldShowPayButton(expense) && (
                        <button onClick={() => handlePayExpense(expense)} className="w-full mt-2 bg-[#4FB7B3] text-white py-2 rounded-xl text-sm hover:opacity-90 transition flex items-center justify-center space-x-2">
                          <IndianRupee className="w-4 h-4" />
                          <span>Pay ₹{myShare.toFixed(2)}</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {showUPIModal && selectedExpense && (
        <UPIPayment
          debt={{
            from: currentUser!.uid,
            to: selectedExpense.paidBy,
            amount: getMyShare(selectedExpense),
            fromName: currentUser?.email || 'You',
            toName: groupMembers.find(m => m.uid === selectedExpense.paidBy)?.name || 'User'
          }}
          groupId={selectedGroup}
          expenseId={selectedExpense.id}
          onClose={async () => {
            setShowUPIModal(false);
            setSelectedExpense(null);
            await createSettlement({
              groupId: selectedGroup,
              from: currentUser!.uid,
              to: selectedExpense.paidBy,
              amount: getMyShare(selectedExpense),
              expenseId: selectedExpense.id
            });
            await loadExpenses();
          }}
        />
      )}
    </div>
  );
};
