import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { X, Send, MessageCircle } from 'lucide-react';
import {
  getFirestore,
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
  limit
} from 'firebase/firestore';

interface GroupChatProps {
  groupId: string;
  onClose: () => void;
}

type ChatMessage = {
  id?: string;
  groupId: string;
  userId: string;
  userName: string;
  message: string;
  type?: 'message' | 'payment' | 'expense';
  timestamp?: any; // Firestore Timestamp
};

export const GroupChat = ({ groupId, onClose }: GroupChatProps) => {
  const { currentUser } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [userName, setUserName] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const db = getFirestore();

  useEffect(() => {
    // If your AuthContext provides profile name, set it here.
    // Otherwise, fallback to currentUser.email or 'User'
    if (currentUser) {
      // If your AuthContext exposes displayName, use it
      const displayName = (currentUser as any).displayName || currentUser.email || 'User';
      setUserName(displayName);
    }
  }, [currentUser]);

  useEffect(() => {
    if (!groupId) {
      setMessages([]);
      return;
    }

    // real-time listener: messages for the group ordered by timestamp ascending
    const messagesCol = collection(db, 'groupMessages'); // adjust collection name if needed
    const q = query(messagesCol, where('groupId', '==', groupId), orderBy('timestamp', 'asc'), limit(1000));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs: ChatMessage[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as ChatMessage)
        }));
        setMessages(docs);
        // scroll after state updated
        setTimeout(() => scrollToBottom(), 50);
      },
      (err) => {
        console.error('Failed to listen to chat messages:', err);
      }
    );

    return () => {
      unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, groupId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newMessage.trim() || !currentUser) return;

    setSending(true);
    const payload: ChatMessage = {
      groupId,
      userId: currentUser.uid,
      userName: userName || (currentUser.email as string) || 'User',
      message: newMessage.trim(),
      type: 'message',
      // timestamp will be set server-side
    };

    try {
      // Optimistic UI append (optional) — will be replaced when snapshot fires
      const tempId = `temp-${Date.now()}`;
      setMessages((prev) => [...prev, { ...payload, id: tempId, timestamp: { toDate: () => new Date() } }]);
      setNewMessage('');

      // add to Firestore
      const colRef = collection(db, 'groupMessages'); // match your collection name
      await addDoc(colRef, {
        ...payload,
        timestamp: serverTimestamp()
      });

      // Real-time listener will update messages with the real doc
    } catch (err) {
      console.error('Failed to send message:', err);
      // Remove optimistic message or mark failed — here we keep it but you may add UI to show failure
    } finally {
      setSending(false);
    }
  };

  const getMessageIcon = (type?: string) => {
    if (type === 'payment') return '💰';
    if (type === 'expense') return '🧾';
    return '💬';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl h-[80vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
            <MessageCircle className="w-6 h-6 mr-2 text-[#257da7]" />
            Group Chat
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
            aria-label="Close chat"
          >
            <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">No messages yet. Start the conversation!</div>
          ) : (
            messages.map((msg, index) => (
              <div key={msg.id || index} className={`flex ${msg.userId === currentUser?.uid ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                    msg.userId === currentUser?.uid
                      ? 'bg-gradient-to-r from-[#2983bc] to-[#2e7276] text-white'
                      : msg.type === 'payment'
                      ? 'bg-[#FFC067]/20 text-gray-900 dark:text-white border-2 border-[#FFC067]/30'
                      : msg.type === 'expense'
                      ? 'bg-[#66F4FF]/20 text-gray-900 dark:text-white border-2 border-[#66F4FF]/30'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                  }`}
                >
                  {msg.userId !== currentUser?.uid && <p className="text-xs font-semibold mb-1 opacity-75">{msg.userName}</p>}

                  <div className="flex items-start space-x-2">
                    <span className="text-lg">{getMessageIcon(msg.type)}</span>
                    <p className="text-sm break-words flex-1">{msg.message}</p>
                  </div>

                  <p className="text-xs mt-1 opacity-60">
                    {msg.timestamp?.toDate
                      ? msg.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : 'Now'}
                  </p>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSendMessage} className="p-6 border-t border-gray-200 dark:border-gray-700">
          <div className="flex space-x-3">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#6ca8cd] focus:border-transparent dark:bg-gray-700 dark:text-white"
            />
            <button
              type="submit"
              disabled={sending || !newMessage.trim()}
              className="bg-gradient-to-r from-[#277fcc] to-[#3983e4] text-white px-6 py-3 rounded-lg font-semibold hover:from-[#66C4FF]/90 hover:to-[#239BA7]/90 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg flex items-center space-x-2"
            >
              <Send className="w-5 h-5" />
              <span>{sending ? 'Sending…' : 'Send'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
