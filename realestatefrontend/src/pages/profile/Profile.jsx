import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { updateProfileApi, changePasswordApi } from '../../api/auth';
import { Input, Button, Alert, Badge } from '../../components/ui';
import { User, Lock, Camera } from 'lucide-react';
import { roleColors } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [avatar, setAvatar] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ text: '', type: 'error' });

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwLoading, setPwLoading] = useState(false);
  const [pwMsg, setPwMsg] = useState({ text: '', type: 'error' });

  const setP = (k) => (e) => setProfileForm(f => ({ ...f, [k]: e.target.value }));
  const setPw = (k) => (e) => setPwForm(f => ({ ...f, [k]: e.target.value }));

  const handleProfile = async (e) => {
    e.preventDefault();
    setProfileLoading(true); setProfileMsg({ text: '', type: 'error' });
    try {
      const fd = new FormData();
      fd.append('name', profileForm.name);
      fd.append('phone', profileForm.phone);
      if (avatar) fd.append('avatar', avatar);
      await updateProfileApi(fd);
      await refreshUser();
      toast.success('Profile updated!');
      setProfileMsg({ text: 'Profile updated successfully!', type: 'success' });
    } catch (err) {
      setProfileMsg({ text: err.response?.data?.message || 'Update failed', type: 'error' });
    }
    setProfileLoading(false);
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwMsg({ text: 'Passwords do not match', type: 'error' }); return;
    }
    if (pwForm.newPassword.length < 6) {
      setPwMsg({ text: 'Password must be at least 6 characters', type: 'error' }); return;
    }
    setPwLoading(true); setPwMsg({ text: '', type: 'error' });
    try {
      await changePasswordApi({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed!');
      setPwMsg({ text: 'Password changed successfully!', type: 'success' });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPwMsg({ text: err.response?.data?.message || 'Failed to change password', type: 'error' });
    }
    setPwLoading(false);
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Profile</h1>

      {/* Avatar card */}
      <div className="card p-5 mb-6 flex items-center gap-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-full bg-primary-600 flex items-center justify-center text-white text-2xl font-bold">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <label className="absolute -bottom-1 -right-1 w-6 h-6 bg-white border-2 border-gray-200 rounded-full flex items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors">
            <Camera className="w-3 h-3 text-gray-500" />
            <input type="file" accept="image/*" className="hidden" onChange={e => setAvatar(e.target.files[0])} />
          </label>
        </div>
        <div className="flex-1">
          <p className="text-lg font-bold text-gray-900">{user?.name}</p>
          <p className="text-sm text-gray-500">{user?.email}</p>
          <div className="flex items-center gap-2 mt-1.5">
            <Badge color={user?.role === 'admin' ? 'red' : user?.role === 'agent' ? 'purple' : 'blue'}>
              {user?.role}
            </Badge>
            <Badge color={user?.isActive ? 'green' : 'red'}>{user?.isActive ? 'Active' : 'Inactive'}</Badge>
          </div>
        </div>
        {avatar && (
          <div className="flex flex-col items-end gap-1">
            <p className="text-xs text-gray-400">New avatar selected:</p>
            <p className="text-xs font-medium text-primary-600">{avatar.name}</p>
            <button onClick={() => setAvatar(null)} className="text-xs text-red-400 hover:text-red-600">Remove</button>
          </div>
        )}
      </div>

      {/* Edit Profile */}
      <div className="card p-6 mb-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
            <User className="w-4 h-4 text-primary-600" />
          </div>
          <h2 className="text-base font-bold text-gray-900">Personal Information</h2>
        </div>
        <Alert message={profileMsg.text} type={profileMsg.type} onClose={() => setProfileMsg({ text: '', type: 'error' })} className="mb-4" />
        <form onSubmit={handleProfile}>
          <Input label="Full Name" value={profileForm.name} onChange={setP('name')} required placeholder="Your full name" />
          <div className="mb-4">
            <label className="label">Email</label>
            <input className="input bg-gray-50 cursor-not-allowed" value={user?.email} disabled />
            <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
          </div>
          <Input label="Phone" value={profileForm.phone} onChange={setP('phone')} placeholder="9876543210" />
          <Button type="submit" loading={profileLoading}>Save Changes</Button>
        </form>
      </div>

      {/* Change Password */}
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-8 h-8 bg-orange-50 rounded-lg flex items-center justify-center">
            <Lock className="w-4 h-4 text-orange-500" />
          </div>
          <h2 className="text-base font-bold text-gray-900">Change Password</h2>
        </div>
        <Alert message={pwMsg.text} type={pwMsg.type} onClose={() => setPwMsg({ text: '', type: 'error' })} className="mb-4" />
        <form onSubmit={handlePassword}>
          <Input label="Current Password" type="password" value={pwForm.currentPassword} onChange={setPw('currentPassword')} required placeholder="••••••••" />
          <Input label="New Password" type="password" value={pwForm.newPassword} onChange={setPw('newPassword')} required placeholder="Min 6 characters" />
          <Input label="Confirm New Password" type="password" value={pwForm.confirmPassword} onChange={setPw('confirmPassword')} required placeholder="Re-enter new password" />
          <Button type="submit" loading={pwLoading}>Change Password</Button>
        </form>
      </div>
    </div>
  );
}
