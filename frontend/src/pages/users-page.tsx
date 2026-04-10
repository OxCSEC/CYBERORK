import { useEffect, useMemo, useState } from "react";
import { ArrowUpAZ, ArrowDownAZ, Pencil, Search, Trash2, UserPlus, X, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type UserRole = "admin" | "analyst" | "viewer";

type ManagedUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

type SortField = "name" | "email" | "role";
type SortDirection = "asc" | "desc";

const API_BASE_URL = "/api";

export function UsersPage() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("viewer");

  // Update modal state
  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const [updateUser, setUpdateUser] = useState<ManagedUser | null>(null);
  const [updateFullName, setUpdateFullName] = useState("");
  const [updatePassword, setUpdatePassword] = useState("");
  const [updateRole, setUpdateRole] = useState<UserRole>("viewer");
  const [updateLoading, setUpdateLoading] = useState(false);

  // Delete confirmation modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteUser, setDeleteUser] = useState<ManagedUser | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Load users on mount
  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/auth/users`);
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
        setError("");
      } else {
        setError("Failed to load users");
      }
    } catch (err) {
      setError("Error loading users: " + String(err));
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFullName("");
    setEmail("");
    setPassword("");
    setRole("viewer");
    setError("");
  };

  const handleAddUser = async () => {
    const normalizedName = fullName.trim();
    const normalizedEmail = email.trim();
    const normalizedPassword = password.trim();
    
    if (!normalizedName || !normalizedEmail || !normalizedPassword) {
      setError("Please fill in all fields");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: normalizedName,
          email: normalizedEmail,
          password: normalizedPassword,
          role: role,
        }),
      });

      if (response.status === 201) {
        const newUser = await response.json();
        setUsers((current) => [newUser, ...current]);
        resetForm();
        setError("");
      } else if (response.status === 409) {
        setError("User with this email already exists");
      } else {
        setError("Failed to create user");
      }
    } catch (err) {
      setError("Error creating user: " + String(err));
    }
  };

  const handleOpenUpdateModal = (user: ManagedUser) => {
    setUpdateUser(user);
    setUpdateFullName(user.name);
    setUpdatePassword("");
    setUpdateRole(user.role);
    setUpdateModalOpen(true);
  };

  const handleCloseUpdateModal = () => {
    setUpdateModalOpen(false);
    setUpdateUser(null);
    setUpdatePassword("");
    setError("");
  };

  const handleSaveUpdate = async () => {
    if (!updateUser) return;

    const normalizedName = updateFullName.trim();
    if (!normalizedName) {
      setError("Name cannot be empty");
      return;
    }

    try {
      setUpdateLoading(true);
      const response = await fetch(`${API_BASE_URL}/auth/users/${updateUser.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: normalizedName,
          password: updatePassword || undefined,
          role: updateRole,
        }),
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setUsers((current) =>
          current.map((u) => (u.id === updateUser.id ? updatedUser : u))
        );
        handleCloseUpdateModal();
        setError("");
      } else {
        setError("Failed to update user");
      }
    } catch (err) {
      setError("Error updating user: " + String(err));
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleDeleteUser = async (id: string) => {
    // Find user and open delete confirmation modal
    const userToDelete = users.find(u => u.id === id);
    if (userToDelete) {
      setDeleteUser(userToDelete);
      setDeleteModalOpen(true);
    }
  };

  const confirmDeleteUser = async () => {
    if (!deleteUser) return;

    try {
      setDeleteLoading(true);
      const response = await fetch(`${API_BASE_URL}/auth/users/${deleteUser.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setUsers((current) => current.filter((user) => user.id !== deleteUser.id));
        setDeleteModalOpen(false);
        setDeleteUser(null);
        setError("");
      } else {
        setError("Failed to delete user");
      }
    } catch (err) {
      setError("Error deleting user: " + String(err));
    } finally {
      setDeleteLoading(false);
    }
  };

  const cancelDeleteUser = () => {
    setDeleteModalOpen(false);
    setDeleteUser(null);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }

    setSortField(field);
    setSortDirection("asc");
  };

  const visibleUsers = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return [...users]
      .filter((user) => {
        if (!normalizedSearch) {
          return true;
        }

        return [user.name, user.email, user.role].some((value) =>
          value.toLowerCase().includes(normalizedSearch),
        );
      })
      .sort((a, b) => {
        const left = a[sortField].toLowerCase();
        const right = b[sortField].toLowerCase();
        const comparison = left.localeCompare(right);

        return sortDirection === "asc" ? comparison : -comparison;
      });
  }, [users, searchTerm, sortDirection, sortField]);
 
  return (
    <div className="space-y-6">
      <Card>
        <p className="text-sm uppercase tracking-[0.3em] text-accent2">User Access Control</p>
        <h3 className="mt-3 text-2xl font-bold text-text sm:text-3xl">
          Users and Permission Management
        </h3>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-muted">
          Uygulamayı kullanacak kullanıcıları bu panelden ekleyebilir, rol bazlı yetki ataması
          yapabilir ve artık erişimi gerekmeyen kullanıcıları kaldırabilirsin.
        </p>
      </Card>

      {/* Error Alert */}
      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-900/20 border border-red-700/50 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
          <p className="text-sm text-red-200">{error}</p>
        </div>
      )}

      {/* Add User Form */}
      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          <div className="grid flex-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full name"
                className="w-full rounded-lg border border-line bg-shell px-3 py-2 text-xs text-text placeholder-slate-500 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@cyberork.io"
                className="w-full rounded-lg border border-line bg-shell px-3 py-2 text-xs text-text placeholder-slate-500 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-line bg-shell px-3 py-2 text-xs text-text placeholder-slate-500 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted">
                Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full rounded-lg border border-line bg-shell px-3 py-2 text-xs text-text focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
              >
                <option value="viewer">Viewer</option>
                <option value="analyst">Analyst</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          <Button
            onClick={handleAddUser}
            className="flex items-center gap-2 rounded-lg border border-success/30 bg-success/10 px-4 py-2 text-sm font-semibold text-success hover:bg-success/20 transition"
          >
            <UserPlus className="h-4 w-4" />
            Add User
          </Button>
        </div>
      </Card>

      {/* Users Table */}
      <Card>
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-lg font-semibold text-text">Authorized Users</p>
            <p className="mt-2 text-sm text-muted">Kullanıcıları isim, e-mail ve rol bazında listele ve yönet.</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto lg:items-center">
            <label className="relative block w-full lg:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, email or role"
                className="w-full rounded-lg border border-line bg-shell py-2 pl-9 pr-10 text-sm text-text placeholder-slate-500 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
              />
              {searchTerm ? (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md border border-line bg-panel2 text-muted transition hover:text-text"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </label>
            <div className="text-sm text-muted">{visibleUsers.length} users</div>
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-line">
          {loading ? (
            <div className="text-center py-8 text-muted">Loading users...</div>
          ) : visibleUsers.length === 0 ? (
            <div className="text-center py-8 text-muted">No users found</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-line bg-shell">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted">
                    <button
                      type="button"
                      onClick={() => handleSort("name")}
                      className="inline-flex items-center gap-2 rounded-md border border-line/60 bg-panel2 px-2.5 py-1.5 text-muted transition hover:border-accent2/50 hover:text-text"
                    >
                      Name
                      {sortField === "name" ? (
                        sortDirection === "asc" ? <ArrowUpAZ className="h-3.5 w-3.5 text-accent2" /> : <ArrowDownAZ className="h-3.5 w-3.5 text-accent2" />
                      ) : null}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted">
                    <button
                      type="button"
                      onClick={() => handleSort("email")}
                      className="inline-flex items-center gap-2 rounded-md border border-line/60 bg-panel2 px-2.5 py-1.5 text-muted transition hover:border-accent2/50 hover:text-text"
                    >
                      Email
                      {sortField === "email" ? (
                        sortDirection === "asc" ? <ArrowUpAZ className="h-3.5 w-3.5 text-accent2" /> : <ArrowDownAZ className="h-3.5 w-3.5 text-accent2" />
                      ) : null}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted">
                    <button
                      type="button"
                      onClick={() => handleSort("role")}
                      className="inline-flex items-center gap-2 rounded-md border border-line/60 bg-panel2 px-2.5 py-1.5 text-muted transition hover:border-accent2/50 hover:text-text"
                    >
                      Role
                      {sortField === "role" ? (
                        sortDirection === "asc" ? <ArrowUpAZ className="h-3.5 w-3.5 text-accent2" /> : <ArrowDownAZ className="h-3.5 w-3.5 text-accent2" />
                      ) : null}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleUsers.map((user) => (
                  <tr key={user.id} className="border-b border-line/40 hover:bg-shell/30 transition">
                    <td className="px-4 py-3 text-sm text-text font-medium">{user.name}</td>
                    <td className="px-4 py-3 text-sm text-muted">{user.email}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold uppercase capitalize ${
                        user.role === 'admin' ? 'bg-accent2/20 text-accent2' :
                        user.role === 'analyst' ? 'bg-success/20 text-success' :
                        'bg-muted/20 text-muted'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button
                        onClick={() => handleOpenUpdateModal(user)}
                        className="inline-flex items-center gap-1 rounded-lg border border-accent2/30 bg-accent2/10 px-3 py-1.5 text-xs font-semibold text-accent2 hover:bg-accent2/20 transition"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-700/30 bg-red-900/10 px-3 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-900/20 transition"
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Update Modal */}
      {updateModalOpen && updateUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={handleCloseUpdateModal}
          />
          {/* Modal Panel */}
          <div className="relative z-10 w-full max-w-lg rounded-[14px] border border-line bg-panel/95 p-6 shadow-panel backdrop-blur mx-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-accent2">Edit User</p>
                <h4 className="mt-1 text-lg font-bold text-text">Update User Information</h4>
              </div>
              <button
                onClick={handleCloseUpdateModal}
                className="rounded-[8px] border border-line bg-shell p-1.5 text-muted transition hover:text-text"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {/* Fields */}
            <div className="grid gap-4">
              <div className="rounded-[12px] border border-line bg-shell p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-muted">Name</p>
                <input
                  value={updateFullName}
                  onChange={(e) => setUpdateFullName(e.target.value)}
                  className="mt-3 w-full rounded-[10px] border border-line bg-panel2 px-3 py-2 text-sm text-text outline-none placeholder:text-muted/60"
                  placeholder="Full name"
                />
              </div>
              <div className="rounded-[12px] border border-line bg-shell p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-muted">Password</p>
                <input
                  type="password"
                  value={updatePassword}
                  onChange={(e) => setUpdatePassword(e.target.value)}
                  className="mt-3 w-full rounded-[10px] border border-line bg-panel2 px-3 py-2 text-sm text-text outline-none placeholder:text-muted/60"
                  placeholder="New password (leave empty to keep current)"
                />
              </div>
              <div className="rounded-[12px] border border-line bg-shell p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-muted">Role</p>
                <select
                  value={updateRole}
                  onChange={(e) => setUpdateRole(e.target.value as UserRole)}
                  className="mt-3 w-full rounded-[10px] border border-line bg-panel2 px-3 py-2 text-sm text-text outline-none"
                >
                  <option value="viewer">Viewer</option>
                  <option value="analyst">Analyst</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            {/* Footer */}
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="secondary" onClick={handleCloseUpdateModal}>
                Cancel
              </Button>
              <Button onClick={handleSaveUpdate} disabled={updateLoading}>
                <Pencil className="mr-2 h-4 w-4" />
                {updateLoading ? "Saving..." : "Save Update"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && deleteUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={cancelDeleteUser}
          />
          {/* Modal Panel */}
          <div className="relative z-10 w-full max-w-md rounded-[14px] border border-red-700/30 bg-red-900/10 p-6 shadow-panel backdrop-blur mx-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-red-400">Delete User</p>
                <h4 className="mt-1 text-lg font-bold text-text">Confirm Deletion</h4>
              </div>
              <button
                onClick={cancelDeleteUser}
                className="rounded-[8px] border border-line bg-shell p-1.5 text-muted transition hover:text-text"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Message */}
            <div className="mb-6">
              <p className="text-sm text-muted mb-2">
                Are you sure you want to delete this user?
              </p>
              <div className="p-3 bg-red-900/20 border border-red-700/30 rounded-lg">
                <p className="text-sm font-semibold text-text">{deleteUser.name}</p>
                <p className="text-xs text-muted">{deleteUser.email}</p>
              </div>
              <p className="text-xs text-red-300 mt-3">
                ⚠️ This action cannot be undone. The user account will be permanently deleted from the system.
              </p>
            </div>

            {/* Footer */}
            <div className="mt-6 flex justify-end gap-3">
              <Button 
                variant="secondary" 
                onClick={cancelDeleteUser}
                disabled={deleteLoading}
              >
                Cancel
              </Button>
              <button
                onClick={confirmDeleteUser}
                disabled={deleteLoading}
                className="inline-flex items-center gap-2 rounded-lg border border-red-700/50 bg-red-900/20 hover:bg-red-900/30 px-4 py-2 text-sm font-semibold text-red-400 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Trash2 className="h-4 w-4" />
                {deleteLoading ? "Deleting..." : "Delete User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
