import { useState } from 'react';
import { incrementKarmaPoints, createSettlement, createChatMessage, getUserProfile } from '../services/firestoreService';
import { X, QrCode, CheckCircle } from 'lucide-react';

interface Debt {
  from: string;
  to: string;
  amount: number;
  fromName: string;
  toName: string;
}

interface UPIPaymentProps {
  debt: Debt;
  groupId: string;
  expenseId?: string;
  onClose: () => void;
}

export const UPIPayment = ({ debt, groupId, expenseId, onClose }: UPIPaymentProps) => {
  const [paid, setPaid] = useState(false);
  const [processing, setProcessing] = useState(false);

  const handleSimulatePayment = async () => {
    setProcessing(true);

    try {
      await incrementKarmaPoints(debt.from, 10);

      await createSettlement({
        groupId,
        from: debt.from,
        to: debt.to,
        amount: debt.amount,
        expenseId
      });

      const fromUser = await getUserProfile(debt.from);
      await createChatMessage({
        groupId,
        userId: debt.from,
        userName: fromUser?.name || debt.fromName,
        message: `${fromUser?.name || debt.fromName} paid ₹${debt.amount.toFixed(2)} to ${debt.toName}`,
        type: 'payment'
      });

      setPaid(true);
      setProcessing(false);

      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error) {
      console.error('Payment failed:', error);
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 max-w-md w-full">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">UPI Payment</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
          >
            <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        {!paid ? (
          <>
            <div className="mb-6 p-6 bg-gradient-to-br from-[#66F4FF]/20 to-[#66C4FF]/20 dark:from-gray-700 dark:to-gray-800 rounded-xl text-center border-2 border-[#66C4FF]/30">
              <p className="text-gray-600 dark:text-gray-400 mb-2">You are paying</p>
              <p className="text-4xl font-bold text-[#154D71] mb-2">
                ₹{debt.amount.toFixed(2)}
              </p>
              <p className="text-gray-600 dark:text-gray-400">to {debt.toName}</p>
            </div>

            <div className="mb-6 bg-gray-50 dark:bg-gray-700 p-6 rounded-xl flex justify-center border-2 border-dashed border-[#7D99AA]/30">
              <div className="w-48 h-48 bg-white dark:bg-gray-600 rounded-lg flex items-center justify-center">
                <QrCode className="w-32 h-32 text-[#7D99AA]" />
              </div>
            </div>

            <p className="text-center text-sm text-gray-600 dark:text-gray-400 mb-6">
              Scan this QR code with any UPI app to complete the payment
            </p>

            <button
              onClick={handleSimulatePayment}
              disabled={processing}
              className="w-full bg-gradient-to-r from-[#154D71] to-[#1e5f88] text-white py-4 rounded-lg font-bold hover:from-[#154D71]/90 hover:to-[#154D71]/90 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              {processing ? 'Processing Payment...' : 'Simulate Payment'}
            </button>

            <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-4">
              This is a mock payment interface for demonstration purposes
            </p>
          </>
        ) : (
          <div className="text-center py-8">
            <div className="w-24 h-24 bg-[#66F4FF]/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-16 h-16 text-[#154D71]" />
            </div>
            <h4 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Payment Successful!</h4>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              ₹{debt.amount.toFixed(2)} paid to {debt.toName}
            </p>
            <div className="inline-flex items-center px-4 py-2 bg-[#FFC067]/20 rounded-lg">
              <p className="text-[#FFC067] font-semibold">
                +10 Karma Points earned!
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
