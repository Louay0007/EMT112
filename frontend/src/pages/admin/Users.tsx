import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Edit, Trash2, User2, Mail, Shield, Calendar, 
  Filter, Users as UsersIcon, UserCheck, UserCog, Briefcase, 
  CheckCircle2, XCircle, Crown, Award, Eye, MoreVertical
} from 'lucide-react';
import UserModal from '@/components/admin/UserModal';
import { adminApi, AdminUser } from '@/services/adminApi';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const Users = () => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  // Mobile detection
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);

    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  const roleOptions = [
    { value: 'all', label: 'All Roles' },
    { value: 'ADMIN', label: 'Admin' },
    { value: 'ORGANIZER', label: 'Organizer' },
    { value: 'SPEAKER', label: 'Speaker' },
    { value: 'USER', label: 'User' }
  ];

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError(null);
        const usersData = await adminApi.getUsers();
        setUsers(usersData);
      } catch (err) {
        console.error('Failed to fetch users:', err);
        setError(`Failed to load users: ${err instanceof Error ? err.message : 'Unknown error'}`);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const handleModalSubmit = async (data: { name: string; email: string; role: AdminUser['role']; password?: string }) => {
    if (editingUser) {
      await handleUpdateUser({ name: data.name, email: data.email, role: data.role });
    } else {
      await handleCreateUser({ name: data.name, email: data.email, password: data.password ?? '', role: data.role });
    }
  };

  const filteredUsers = users.filter(user =>
    ((user.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.email || '').toLowerCase().includes(searchTerm.toLowerCase())) &&
    (selectedRole === 'all' || user.role === selectedRole)
  );

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'destructive';
      case 'ORGANIZER': return 'default';
      case 'SPEAKER': return 'secondary';
      case 'USER': return 'outline';
      default: return 'outline';
    }
  };

  const openDialog = (user: AdminUser) => {
    setEditingUser(user);
    setIsModalOpen(true);
  };

  const handleCreateUser = async (userData: { name: string; email: string; password: string; role: AdminUser['role'] }) => {
    try {
      setActionLoading('create');
      const created = await adminApi.createUser(userData);
      setUsers(prev => [...prev, created]);
      setIsModalOpen(false);
      setEditingUser(null);
    } catch (err) {
      console.error('Failed to create user:', err);
      setError('Failed to create user. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleUpdateUser = async (userData: { name: string; email: string; role: AdminUser['role'] }) => {
    if (editingUser) {
      try {
        setActionLoading('update');
        const updated = await adminApi.updateUser(editingUser._id, userData);
        setUsers(prev => prev.map(u => u._id === updated._id ? updated : u));
        setIsModalOpen(false);
        setEditingUser(null);
      } catch (err) {
        console.error('Failed to update user:', err);
        setError('Failed to update user. Please try again.');
      } finally {
        setActionLoading(null);
      }
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }

    try {
      setActionLoading(id);
      await adminApi.deleteUser(id);
      setUsers(prev => prev.filter(u => u._id !== id));
    } catch (err) {
      console.error('Failed to delete user:', err);
      setError('Failed to delete user. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading users...</p>
          </div>
        </div>
      </div>
    );
  }

  // Mobile Layout Component
  const MobileUsers = () => (
    <div className="w-full min-h-screen bg-gray-50 p-4">
      <div className="max-w-full mx-0">
        {/* Mobile Header with Icon */}
        <div className="mb-6 bg-white rounded-xl p-4 shadow-sm border-2 border-blue-900">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-900 rounded-lg">
              <UsersIcon className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-blue-900">
              Users
            </h1>
          </div>
          <p className="text-gray-600 text-sm pl-14">
            Manage IEEE community & permissions
          </p>
          {error && (
            <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800 text-xs">{error}</p>
            </div>
          )}
        </div>

        {/* Add User Button - Mobile Optimized */}
        <button
          onClick={() => {
            setEditingUser(null);
            setIsModalOpen(true);
          }}
          className="w-full mb-6 bg-blue-900 hover:bg-blue-800 text-white px-4 py-3.5 rounded-xl font-bold transition-all duration-300 flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl active:scale-95"
        >
          <Plus className="w-5 h-5" />
          <span>Add New User</span>
        </button>

        {/* Mobile Search and Filters */}
        <div className="bg-white rounded-xl p-4 shadow-md border-2 border-gray-200 mb-6">
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-900" />
              <Input
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-3 text-sm border-2 border-gray-300 rounded-lg focus:border-blue-900 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger className="w-full text-sm">
                  <SelectValue placeholder="Role" />
                </SelectTrigger>
                <SelectContent>
                  {roleOptions.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Mobile Stats - Simplified */}
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="bg-white rounded-xl p-3 border-2 border-gray-200">
              <div className="flex items-center justify-between mb-1">
                <UsersIcon className="w-5 h-5 text-blue-900" />
                <div className="text-xl font-bold text-blue-900">{users.length}</div>
              </div>
              <div className="text-xs font-semibold text-blue-900">Total Users</div>
            </div>
            <div className="bg-white rounded-xl p-3 border-2 border-gray-200">
              <div className="flex items-center justify-between mb-1">
                <Crown className="w-5 h-5 text-blue-900" />
                <div className="text-xl font-bold text-blue-900">{users.filter(u => u.role === 'ADMIN').length}</div>
              </div>
              <div className="text-xs font-semibold text-blue-900">Admins</div>
            </div>
            <div className="bg-white rounded-xl p-3 border-2 border-gray-200">
              <div className="flex items-center justify-between mb-1">
                <UserCog className="w-5 h-5 text-blue-900" />
                <div className="text-xl font-bold text-blue-900">{users.filter(u => u.role === 'ORGANIZER').length}</div>
              </div>
              <div className="text-xs font-semibold text-blue-900">Organizers</div>
            </div>
            <div className="bg-white rounded-xl p-3 border-2 border-gray-200">
              <div className="flex items-center justify-between mb-1">
                <Award className="w-5 h-5 text-blue-900" />
                <div className="text-xl font-bold text-blue-900">{users.filter(u => u.role === 'SPEAKER').length}</div>
              </div>
              <div className="text-xs font-semibold text-blue-900">Speakers</div>
            </div>
          </div>
        </div>

        {/* Mobile User Cards - Enhanced */}
        <div className="space-y-3">
          {filteredUsers.map((user) => (
            <div key={user._id} className="bg-white rounded-xl p-4 shadow-md border-2 border-gray-200 hover:border-blue-900 transition-all duration-200">
              {/* Header with avatar and role */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-blue-900 rounded-full flex items-center justify-center shadow-sm">
                    <User2 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-base">{user.name}</h3>
                    <Badge variant={getRoleBadgeVariant(user.role)} className="text-xs">
                      {user.role}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => openDialog(user)}
                    disabled={actionLoading === 'update'}
                    className="p-2.5 text-blue-900 hover:bg-blue-100 rounded-lg transition-all disabled:opacity-50 active:scale-95"
                    title="Edit User"
                  >
                    {actionLoading === 'update' ? (
                      <div className="w-4 h-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent"></div>
                    ) : (
                      <Edit className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    onClick={() => handleDeleteUser(user._id)}
                    disabled={actionLoading === user._id}
                    className="p-2.5 text-red-600 hover:bg-red-100 rounded-lg transition-all disabled:opacity-50 active:scale-95"
                    title="Delete User"
                  >
                    {actionLoading === user._id ? (
                      <div className="w-4 h-4 animate-spin rounded-full border-2 border-red-500 border-t-transparent"></div>
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* User Details */}
              <div className="space-y-2.5">
                <div className="flex items-center space-x-2 text-sm text-gray-700">
                  <div className="p-1.5 bg-blue-100 rounded">
                    <Mail className="w-3.5 h-3.5 text-blue-900" />
                  </div>
                  <span className="truncate font-medium">{user.email}</span>
                </div>

                <div className="flex items-center space-x-2 text-sm text-gray-700">
                  <div className="p-1.5 bg-gray-100 rounded">
                    <Calendar className="w-3.5 h-3.5 text-gray-700" />
                  </div>
                  <span className="font-medium">Joined {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}</span>
                </div>

                {user.isEmailVerified && (
                  <div className="flex items-center space-x-2 text-sm text-green-700">
                    <div className="p-1.5 bg-green-100 rounded">
                      <CheckCircle2 className="w-3.5 h-3.5 text-green-700" />
                    </div>
                    <span className="font-semibold">Verified</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredUsers.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <User2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="text-base font-medium">No users found</p>
            <p className="text-sm">Try adjusting your search criteria</p>
          </div>
        )}
      </div>

      <UserModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingUser(null);
        }}
        onSubmit={handleModalSubmit}
        user={editingUser}
        loading={actionLoading === 'create' || actionLoading === 'update'}
      />
    </div>
  );

  // Desktop Layout
  if (isMobile) {
    return <MobileUsers />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-blue-900 rounded-xl shadow-lg">
              <UsersIcon className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-blue-900">Users Management</h1>
          </div>
          <p className="text-gray-600 mt-2 text-lg pl-14">Manage IEEE community members and their permissions</p>
          {error && (
            <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800 text-sm">{error}</p>
              <button 
                onClick={() => setError(null)}
                className="text-red-600 hover:text-red-800 text-xs mt-1"
              >
                Dismiss
              </button>
            </div>
          )}
          
        </div>
        <button
          onClick={() => {
            setEditingUser(null);
            setIsModalOpen(true);
          }}
          className="bg-blue-900 hover:bg-blue-800 text-white px-8 py-4 rounded-xl font-bold transition-all duration-300 flex items-center space-x-2 shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          <span>Add New User</span>
        </button>
      </div>

      {/* Search and Filters - Enhanced */}
      <div className="bg-white rounded-2xl p-8 shadow-lg border-2 border-gray-200">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-4 top-1/2 transform -translate-y-1/2 text-blue-900" />
            <Input
              placeholder="Search users by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-900 shadow-sm text-base"
            />
          </div>
          <Select value={selectedRole} onValueChange={setSelectedRole}>
            <SelectTrigger className="w-48 border-2 border-gray-300 rounded-xl py-3">
              <Filter className="w-4 h-4 mr-2 text-blue-900" />
              <SelectValue placeholder="Filter by Role" />
            </SelectTrigger>
            <SelectContent>
              {roleOptions.map(opt => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        {/* Stats - Enhanced with Icons */}
        <div className="grid grid-cols-4 gap-4 mt-6">
          <div className="flex items-center gap-3 p-3 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border-2 border-blue-200">
            <UsersIcon className="w-8 h-8 text-blue-900" />
            <div>
              <div className="text-2xl font-bold text-blue-900">{users.length}</div>
              <div className="text-xs font-semibold text-blue-700">Total Users</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-gradient-to-br from-red-50 to-red-100 rounded-xl border-2 border-red-200">
            <Crown className="w-8 h-8 text-red-700" />
            <div>
              <div className="text-2xl font-bold text-red-700">{users.filter(u => u.role === 'ADMIN').length}</div>
              <div className="text-xs font-semibold text-red-600">Admins</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-xl border-2 border-blue-300">
            <UserCog className="w-8 h-8 text-blue-800" />
            <div>
              <div className="text-2xl font-bold text-blue-800">{users.filter(u => u.role === 'ORGANIZER').length}</div>
              <div className="text-xs font-semibold text-blue-700">Organizers</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border-2 border-purple-200">
            <Award className="w-8 h-8 text-purple-700" />
            <div>
              <div className="text-2xl font-bold text-purple-700">{users.filter(u => u.role === 'SPEAKER').length}</div>
              <div className="text-xs font-semibold text-purple-600">Speakers</div>
            </div>
          </div>
        </div>
      </div>

      {/* Users Table - Enhanced */}
      <Card className="bg-white rounded-2xl shadow-lg border-2 border-gray-200">
        <CardHeader className="border-b-2 border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-900 rounded-lg">
              <UsersIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-blue-900 text-xl">All Users</CardTitle>
              <CardDescription className="text-gray-600">Manage user accounts and permissions</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-blue-900">
                <tr>
                  <th className="text-left py-4 px-6 font-bold text-white">
                    <div className="flex items-center gap-2">
                      <User2 className="w-4 h-4" />
                      Name
                    </div>
                  </th>
                  <th className="text-left py-4 px-6 font-bold text-white">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      Email
                    </div>
                  </th>
                  <th className="text-left py-4 px-6 font-bold text-white">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4" />
                      Role
                    </div>
                  </th>
                  <th className="text-left py-4 px-6 font-bold text-white">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Joined
                    </div>
                  </th>
                  <th className="text-left py-4 px-6 font-bold text-white">
                    <div className="flex items-center gap-2">
                      <MoreVertical className="w-4 h-4" />
                      Actions
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user, index) => (
                  <tr key={user._id} className={`border-b-2 border-gray-100 hover:bg-blue-50 transition-all duration-200 ${
                    index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                  }`}>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-900 rounded-full flex items-center justify-center">
                          <User2 className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-bold text-gray-900">{user.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2 text-gray-700">
                        <Mail className="w-4 h-4 text-blue-900" />
                        <span className="font-medium">{user.email}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <Badge variant={getRoleBadgeVariant(user.role)}>
                        {user.role}
                      </Badge>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2 text-gray-700">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        <span className="font-medium">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openDialog(user)}
                          disabled={actionLoading === 'update'}
                          className="p-2.5 text-blue-900 hover:bg-blue-100 rounded-lg transition-all disabled:opacity-50 active:scale-95"
                          title="Edit User"
                        >
                          {actionLoading === 'update' ? (
                            <div className="w-4 h-4 animate-spin rounded-full border-2 border-blue-900 border-t-transparent"></div>
                          ) : (
                            <Edit className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user._id)}
                          disabled={actionLoading === user._id}
                          className="p-2.5 text-red-600 hover:bg-red-100 rounded-lg transition-all disabled:opacity-50 active:scale-95"
                          title="Delete User"
                        >
                          {actionLoading === user._id ? (
                            <div className="w-4 h-4 animate-spin rounded-full border-2 border-red-600 border-t-transparent"></div>
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <UserModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingUser(null);
        }}
        onSubmit={handleModalSubmit}
        user={editingUser}
        loading={actionLoading === 'create' || actionLoading === 'update'}
      />
    </div>
  );
};

export default Users;
