"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../../lib/api";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
};

export default function UsersPage() {
  const router = useRouter();

  const [users, setUsers] = useState<User[]>([]);
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPassword, setEditPassword] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("api_token");
    const storedUser = localStorage.getItem("user");

    if (!token || !storedUser) {
      router.replace("/login");
      return;
    }

    try {
      const user = JSON.parse(storedUser);

      if (user.role !== "admin") {
        router.replace("/");
        return;
      }

      setAuthorized(true);
    } catch {
      router.replace("/login");
    }
  }, [router]);

  useEffect(() => {
    if (authorized) {
      loadUsers();
    }
  }, [authorized]);

  async function loadUsers() {
    try {
      setLoading(true);
      const result = await api("/api/admin/users");
      setUsers(result.data ?? result.users ?? result);
    } catch {
      setError("Impossible de charger les utilisateurs.");
    } finally {
      setLoading(false);
    }
  }

  async function createUser(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      await api("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      setName("");
      setEmail("");
      setPassword("");
      setSuccess("Compte utilisateur créé avec succès.");
      await loadUsers();
    } catch {
      setError("Impossible de créer le compte. Vérifiez les informations.");
    }
  }

  async function toggleUserStatus(user: User) {
    setError("");
    setSuccess("");

    try {
      await api(`/api/admin/users/${user.id}/status`, {
        method: "PATCH",
      });

      setSuccess("Statut du compte modifié.");
      await loadUsers();
    } catch {
      setError("Impossible de modifier le statut.");
    }
  }

  async function deleteUser(user: User) {
    if (!window.confirm(`Supprimer le compte de ${user.name} ?`)) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await api(`/api/admin/users/${user.id}`, {
        method: "DELETE",
      });

      setSuccess("Utilisateur supprimé.");
      await loadUsers();
    } catch {
      setError("Impossible de supprimer cet utilisateur.");
    }
  }

  function openEdit(user: User) {
    setEditingUser(user);
    setEditName(user.name);
    setEditEmail(user.email);
    setEditPassword("");
    setError("");
    setSuccess("");
  }

  async function updateUser(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!editingUser) return;

    setError("");
    setSuccess("");

    const data: { name: string; email: string; password?: string } = {
      name: editName,
      email: editEmail,
    };

    if (editPassword.trim()) {
      data.password = editPassword;
    }

    try {
      await api(`/api/admin/users/${editingUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      setEditingUser(null);
      setSuccess("Informations mises à jour.");
      await loadUsers();
    } catch {
      setError("Impossible de modifier cet utilisateur.");
    }
  }

  if (!authorized) {
    return <main style={{ padding: 40 }}>Vérification des accès...</main>;
  }

  return (
    <main className="users-page">
      <header className="users-header">
        <div>
          <small>ADMINISTRATION</small>
          <h1>Gestion des utilisateurs</h1>
          <p>Créer et gérer les comptes de consultation de la plateforme.</p>
        </div>
        <Link href="/">Retour à l'accueil</Link>
      </header>

      {error && <p className="users-error">{error}</p>}
      {success && <p className="users-success">{success}</p>}

      <section className="users-create">
        <h2>Créer un utilisateur</h2>

        <form onSubmit={createUser}>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nom et prénom"
            required
          />

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="utilisateur@exemple.com"
            required
          />

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="8 caractères minimum"
            minLength={8}
            required
          />

          <button type="submit">Créer le compte</button>
        </form>
      </section>

      {editingUser && (
        <section className="users-create">
          <h2>Modifier l'utilisateur</h2>

          <form onSubmit={updateUser}>
            <input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Nom et prénom"
              required
            />

            <input
              type="email"
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
              placeholder="Adresse e-mail"
              required
            />

            <input
              type="password"
              value={editPassword}
              onChange={(e) => setEditPassword(e.target.value)}
              placeholder="Nouveau mot de passe (facultatif)"
            />

            <button type="submit">Enregistrer les modifications</button>
            <button
              type="button"
              className="cancel-edit"
              onClick={() => setEditingUser(null)}
            >
              Annuler
            </button>
          </form>
        </section>
      )}

      <section className="users-list">
        <h2>Liste des utilisateurs</h2>

        {loading ? (
          <p>Chargement des utilisateurs...</p>
        ) : (
          <div className="users-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>E-mail</th>
                  <th>Rôle</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      {user.role === "admin"
                        ? "Administrateur"
                        : "Consultation"}
                    </td>
                    <td>
                      {user.is_active ? "Actif" : "Désactivé"}
                    </td>
                    <td>
                      {user.role !== "admin" ? (
                        <div className="user-actions">
                          <button onClick={() => openEdit(user)}>
                            Modifier
                          </button>

                          <button
                            className="delete-user-button"
                            onClick={() => deleteUser(user)}
                          >
                            Supprimer
                          </button>

                          <button onClick={() => toggleUserStatus(user)}>
                            {user.is_active ? "Désactiver" : "Réactiver"}
                          </button>
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))}

                {users.length === 0 && (
                  <tr>
                    <td colSpan={5}>Aucun utilisateur trouvé.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
