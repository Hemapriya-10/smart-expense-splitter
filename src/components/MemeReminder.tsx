import { useState } from 'react';
import { createReminder } from '../services/firestoreService';
import { X, Send } from 'lucide-react';

interface Debt {
  from: string;
  to: string;
  amount: number;
  fromName: string;
  toName: string;
}

interface MemeReminderProps {
  debt: Debt;
  groupId: string;
  onClose: () => void;
}

const MEME_URLS = [
  'https://i.imgflip.com/2/30b1gx.jpg',
  'https://i.imgflip.com/2/1ihzfe.jpg',
  'https://i.imgflip.com/2/6eewtf.jpg',
  'https://i.imgflip.com/2/4t0m5.jpg',
  'https://i.imgflip.com/2/26am.jpg'
];

export const MemeReminder = ({ debt, groupId, onClose }: MemeReminderProps) => {
  const [selectedMeme, setSelectedMeme] = useState(MEME_URLS[0]);
  const [message, setMessage] = useState(`Hey ${debt.fromName}, friendly reminder about the ₹${debt.amount.toFixed(2)} you owe me!`);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSendReminder = async () => {
    setSending(true);

    try {
      await createReminder({
        from: debt.to,
        to: debt.from,
        amount: debt.amount,
        memeUrl: selectedMeme,
        groupId
      });

      setSent(true);
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error) {
      console.error('Failed to send reminder:', error);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 max-w-2xl w-full my-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Send Payment Reminder</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
          >
            <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        {!sent ? (
          <>
            <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
              <p className="text-gray-900 dark:text-white">
                Remind <span className="font-bold">{debt.fromName}</span> to pay{' '}
                <span className="font-bold text-blue-600 dark:text-blue-400">₹{debt.amount.toFixed(2)}</span>
              </p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Choose a Meme
              </label>
              <div className="grid grid-cols-3 gap-3">
                {MEME_URLS.map((url, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedMeme(url)}
                    className={`relative rounded-lg overflow-hidden border-4 transition ${
                      selectedMeme === url
                        ? 'border-blue-500 dark:border-blue-400'
                        : 'border-transparent hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <img
                      src={url}
                      alt={`Meme ${index + 1}`}
                      className="w-full h-24 object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Preview
              </label>
              <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                <img
                  src={selectedMeme}
                  alt="Selected meme"
                  className="w-full max-h-64 object-contain rounded-lg mb-4"
                />
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={2}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-600 dark:text-white"
                />
              </div>
            </div>

            <button
              onClick={handleSendReminder}
              disabled={sending}
              className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-4 rounded-lg font-bold hover:from-blue-600 hover:to-cyan-600 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg flex items-center justify-center space-x-2"
            >
              <Send className="w-5 h-5" />
              <span>{sending ? 'Sending...' : 'Send Reminder'}</span>
            </button>

            <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-4">
              This reminder will be saved and notify the user
            </p>
          </>
        ) : (
          <div className="text-center py-8">
            <div className="w-24 h-24 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <Send className="w-16 h-16 text-blue-600 dark:text-blue-400" />
            </div>
            <h4 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Reminder Sent!</h4>
            <p className="text-gray-600 dark:text-gray-400">
              {debt.fromName} will receive your payment reminder
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
