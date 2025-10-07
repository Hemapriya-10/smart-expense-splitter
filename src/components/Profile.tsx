import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getUserProfile, updateUserProfile } from '../services/firestoreService';
import { uploadImage } from '../services/cloudinaryService';
import { ArrowLeft, User, Upload, Mail, Award } from 'lucide-react';

interface ProfileProps {
  onBack: () => void;
}

export const Profile = ({ onBack }: ProfileProps) => {
  const { currentUser } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (currentUser) loadProfile();
  }, [currentUser]);

  const loadProfile = async () => {
    if (currentUser) {
      const userProfile = await getUserProfile(currentUser.uid);
      setProfile(userProfile);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentUser) return;

    setError('');
    setSuccess('');
    setUploading(true);

    try {
      const photoURL = await uploadImage(file);
      await updateUserProfile(currentUser.uid, { photoURL });
      await loadProfile();
      setSuccess('Profile picture updated successfully!');
    } catch (err: any) {
      setError(err.message || 'Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-4xl mx-auto flex flex-col gap-6">

        {/* Back Button */}
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-[#4FB7B3] font-semibold hover:text-[#3a8d96] transition"
        >
          <ArrowLeft className="w-5 h-5" /> Back to Dashboard
        </button>

        {/* Profile Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 flex flex-col items-center">
          <div className="relative">
            {profile?.photoURL ? (
              <img
                src={profile.photoURL}
                alt="Profile"
                className="w-32 h-32 rounded-2xl object-cover border-4 border-[#4FB7B3] shadow-xl"
              />
            ) : (
              <div className="w-32 h-32 bg-[#4FB7B3]/20 rounded-2xl flex items-center justify-center border-4 border-[#4FB7B3] shadow-xl">
                <User className="w-16 h-16 text-[#4FB7B3]" />
              </div>
            )}
            <label className="absolute bottom-0 right-0 bg-[#4FB7B3] p-2 rounded-lg shadow-lg cursor-pointer hover:bg-[#3a8d96] transition">
              <Upload className="w-5 h-5 text-white" />
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>
          </div>
          <h2 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">{profile?.name || 'User'}</h2>
          <p className="text-gray-600 dark:text-gray-400 flex items-center gap-2 mt-1">
            <Mail className="w-4 h-4" />
            {profile?.email}
          </p>
        </div>

        {/* Karma Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 flex flex-col items-center">
          <Award className="w-8 h-8 text-[#4FB7B3]" />
          <h3 className="mt-2 text-lg font-bold text-gray-900 dark:text-white">Karma Points</h3>
          <p className="mt-1 text-gray-600 dark:text-gray-400">
            {profile?.karmaPoints || 0} Points
          </p>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 text-center">
            Earn karma points by paying your debts on time. The more reliable you are, the higher your karma score!
          </p>
        </div>

        {/* Profile Tips Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Profile Photo Tips</h3>
          <p className="text-gray-600 dark:text-gray-400">
            Click the upload icon on your profile picture to change it. Images are securely stored on Cloudinary.
          </p>
        </div>

        {/* Account Information Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Account Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700 dark:text-gray-300">
            <div className="flex justify-between">
              <span>Account ID</span>
              <span className="font-mono">{currentUser?.uid.slice(0, 12)}...</span>
            </div>
            <div className="flex justify-between">
              <span>Member Since</span>
              <span>{profile?.createdAt?.toDate?.()?.toLocaleDateString() || 'Recently'}</span>
            </div>
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div className="p-4 bg-red-100 dark:bg-red-900/20 text-red-700 rounded-lg text-center">
            {error}
          </div>
        )}
        {success && (
          <div className="p-4 bg-green-100 dark:bg-green-900/20 text-green-700 rounded-lg text-center">
            {success}
          </div>
        )}
        {uploading && (
          <div className="p-4 bg-blue-100 dark:bg-blue-900/20 text-blue-700 rounded-lg text-center">
            Uploading image...
          </div>
        )}

      </div>
    </div>
  );
};
