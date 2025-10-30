import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { AdminUser } from '@/services/adminApi';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (user: { name: string; email: string; role: AdminUser['role']; password?: string }) => void | Promise<void>;
  user?: AdminUser | null;
  loading?: boolean;
}

const UserModal: React.FC<UserModalProps> = ({ isOpen, onClose, onSubmit, user, loading = false }) => {
  const [formData, setFormData] = useState<{
    name: string;
    email: string;
    role: AdminUser['role'];
    password: string;
  }>({
    name: '',
    email: '',
    role: 'USER',
    password: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        email: user.email,
        role: user.role,
        password: ''
      });
    } else {
      setFormData({
        name: '',
        email: '',
        role: 'USER',
        password: ''
      });
    }
  }, [user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (user) {
      onSubmit({ name: formData.name, email: formData.email, role: formData.role });
    } else {
      onSubmit({ name: formData.name, email: formData.email, role: formData.role, password: formData.password });
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto shadow-2xl border border-blue-100">
        <div className="flex items-center justify-between p-8 border-b border-blue-100 bg-gradient-to-r from-blue-50 to-white">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-900 to-blue-700 bg-clip-text text-transparent">
            {user ? 'Edit User' : 'Add New User'}
          </h2>
          <button 
            onClick={onClose}
            className="p-3 hover:bg-blue-100 rounded-xl transition-all duration-300 hover:scale-110"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="user-name" className="text-sm font-semibold text-blue-900">
                Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="user-name"
                type="text"
                placeholder="Enter full name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="h-11"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="user-email" className="text-sm font-semibold text-blue-900">
                Email <span className="text-red-500">*</span>
              </Label>
              <Input
                id="user-email"
                type="email"
                placeholder="Enter email address"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="h-11"
                required
              />
            </div>

            {!user && (
              <div className="space-y-2">
                <Label htmlFor="user-password" className="text-sm font-semibold text-blue-900">
                  Password <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="user-password"
                  type="password"
                  placeholder="Enter password"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="h-11"
                  required
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="user-role" className="text-sm font-semibold text-blue-900">
                Role <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.role}
                onValueChange={(value) => setFormData({...formData, role: value as AdminUser['role']})}
              >
                <SelectTrigger id="user-role" className="h-11">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USER">User</SelectItem>
                  <SelectItem value="ORGANIZER">Organizer</SelectItem>
                  <SelectItem value="SPEAKER">Speaker</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-end space-x-6 pt-6 border-t border-blue-100">
            <button
              type="button"
              onClick={onClose}
              className="px-8 py-3 text-gray-600 hover:text-gray-800 font-semibold transition-all duration-300 hover:bg-gray-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {loading && (
                <div className="w-4 h-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
              )}
              <span>{user ? 'Update User' : 'Add User'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserModal;