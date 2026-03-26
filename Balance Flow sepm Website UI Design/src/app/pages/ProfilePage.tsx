import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Switch } from '../components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/dialog';
import { User, Mail, Lock, Moon, Sun, LogOut, Edit } from 'lucide-react';
import { toast } from 'sonner';

interface ProfilePageProps {
  onLogout: () => void;
}

export function ProfilePage({ onLogout }: ProfilePageProps) {
  const { user } = useAuth();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  
  const [editForm, setEditForm] = useState({
    name: user?.name || '',
    email: user?.email || ''
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handleEditProfile = () => {
    // In production, this would update the user profile via API
    localStorage.setItem('balanceflow_user', JSON.stringify({
      ...user,
      ...editForm
    }));
    toast.success('Profile updated successfully!');
    setIsEditModalOpen(false);
  };

  const handleChangePassword = () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    // In production, this would update the password via API
    toast.success('Password changed successfully!');
    setIsPasswordModalOpen(false);
    setPasswordForm({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl text-[#111827] dark:text-[#F9FAFB] mb-2">Profile Settings</h1>
        <p className="text-[#6B7280]">Manage your account and preferences</p>
      </div>

      {/* Profile Information */}
      <Card className="p-8 bg-white dark:bg-[#1F2937] border-[#E5E7EB] dark:border-[#374151]">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-[#4F46E5] rounded-full flex items-center justify-center">
              <User className="w-10 h-10 text-white" />
            </div>
            <div>
              <h2 className="text-2xl text-[#111827] dark:text-[#F9FAFB]">{user?.name}</h2>
              <p className="text-[#6B7280]">{user?.role}</p>
            </div>
          </div>
          <Button
            onClick={() => setIsEditModalOpen(true)}
            variant="outline"
            className="border-[#E5E7EB] dark:border-[#374151]"
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit Profile
          </Button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-4 p-4 bg-[#F9FAFB] dark:bg-[#111827] rounded-lg">
            <Mail className="w-5 h-5 text-[#6B7280]" />
            <div>
              <p className="text-sm text-[#6B7280]">Email Address</p>
              <p className="text-[#111827] dark:text-[#F9FAFB]">{user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 bg-[#F9FAFB] dark:bg-[#111827] rounded-lg">
            <User className="w-5 h-5 text-[#6B7280]" />
            <div>
              <p className="text-sm text-[#6B7280]">Account Type</p>
              <p className="text-[#111827] dark:text-[#F9FAFB]">{user?.role}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Security */}
      <Card className="p-8 bg-white dark:bg-[#1F2937] border-[#E5E7EB] dark:border-[#374151]">
        <h2 className="text-xl text-[#111827] dark:text-[#F9FAFB] mb-6">Security</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-[#F9FAFB] dark:bg-[#111827] rounded-lg">
            <div className="flex items-center gap-4">
              <Lock className="w-5 h-5 text-[#6B7280]" />
              <div>
                <p className="text-[#111827] dark:text-[#F9FAFB]">Password</p>
                <p className="text-sm text-[#6B7280]">Last changed 30 days ago</p>
              </div>
            </div>
            <Button
              onClick={() => setIsPasswordModalOpen(true)}
              variant="outline"
              className="border-[#E5E7EB] dark:border-[#374151]"
            >
              Change Password
            </Button>
          </div>
        </div>
      </Card>

      {/* Preferences */}
      <Card className="p-8 bg-white dark:bg-[#1F2937] border-[#E5E7EB] dark:border-[#374151]">
        <h2 className="text-xl text-[#111827] dark:text-[#F9FAFB] mb-6">Preferences</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-[#F9FAFB] dark:bg-[#111827] rounded-lg">
            <div className="flex items-center gap-4">
              {isDarkMode ? (
                <Moon className="w-5 h-5 text-[#6B7280]" />
              ) : (
                <Sun className="w-5 h-5 text-[#6B7280]" />
              )}
              <div>
                <p className="text-[#111827] dark:text-[#F9FAFB]">Dark Mode</p>
                <p className="text-sm text-[#6B7280]">
                  {isDarkMode ? 'Dark theme enabled' : 'Light theme enabled'}
                </p>
              </div>
            </div>
            <Switch
              checked={isDarkMode}
              onCheckedChange={toggleDarkMode}
            />
          </div>
        </div>
      </Card>

      {/* Danger Zone */}
      <Card className="p-8 bg-white dark:bg-[#1F2937] border-[#E5E7EB] dark:border-[#374151]">
        <h2 className="text-xl text-[#EF4444] mb-6">Danger Zone</h2>
        <div className="flex items-center justify-between p-4 bg-[#FEF2F2] dark:bg-[#7F1D1D] border border-[#FCA5A5] dark:border-[#991B1B] rounded-lg">
          <div className="flex items-center gap-4">
            <LogOut className="w-5 h-5 text-[#EF4444]" />
            <div>
              <p className="text-[#111827] dark:text-[#F9FAFB]">Logout</p>
              <p className="text-sm text-[#6B7280]">Sign out of your account</p>
            </div>
          </div>
          <Button
            onClick={onLogout}
            variant="destructive"
            className="bg-[#EF4444] hover:bg-[#DC2626]"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </Card>

      {/* Edit Profile Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="bg-white dark:bg-[#1F2937]">
          <DialogHeader>
            <DialogTitle className="text-[#111827] dark:text-[#F9FAFB]">Edit Profile</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="edit-name" className="text-[#111827] dark:text-[#F9FAFB]">Full Name</Label>
              <Input
                id="edit-name"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className="mt-2 bg-[#F9FAFB] dark:bg-[#111827] border-[#E5E7EB] dark:border-[#374151]"
              />
            </div>
            <div>
              <Label htmlFor="edit-email" className="text-[#111827] dark:text-[#F9FAFB]">Email</Label>
              <Input
                id="edit-email"
                type="email"
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                className="mt-2 bg-[#F9FAFB] dark:bg-[#111827] border-[#E5E7EB] dark:border-[#374151]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsEditModalOpen(false)}
              className="border-[#E5E7EB] dark:border-[#374151]"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleEditProfile}
              className="bg-[#4F46E5] hover:bg-[#4338CA] text-white"
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change Password Modal */}
      <Dialog open={isPasswordModalOpen} onOpenChange={setIsPasswordModalOpen}>
        <DialogContent className="bg-white dark:bg-[#1F2937]">
          <DialogHeader>
            <DialogTitle className="text-[#111827] dark:text-[#F9FAFB]">Change Password</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="current-password" className="text-[#111827] dark:text-[#F9FAFB]">Current Password</Label>
              <Input
                id="current-password"
                type="password"
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                className="mt-2 bg-[#F9FAFB] dark:bg-[#111827] border-[#E5E7EB] dark:border-[#374151]"
              />
            </div>
            <div>
              <Label htmlFor="new-password" className="text-[#111827] dark:text-[#F9FAFB]">New Password</Label>
              <Input
                id="new-password"
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                className="mt-2 bg-[#F9FAFB] dark:bg-[#111827] border-[#E5E7EB] dark:border-[#374151]"
              />
            </div>
            <div>
              <Label htmlFor="confirm-password" className="text-[#111827] dark:text-[#F9FAFB]">Confirm New Password</Label>
              <Input
                id="confirm-password"
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                className="mt-2 bg-[#F9FAFB] dark:bg-[#111827] border-[#E5E7EB] dark:border-[#374151]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsPasswordModalOpen(false)}
              className="border-[#E5E7EB] dark:border-[#374151]"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleChangePassword}
              className="bg-[#4F46E5] hover:bg-[#4338CA] text-white"
            >
              Change Password
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
