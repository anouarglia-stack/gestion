"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("api_token");
    const storedUser = localStorage.getItem("user");

    if (!token || !storedUser) {
      router.replace("/login");
      return;
    }

    try {
      const user = JSON.parse(storedUser);
      setIsAdmin(user.role === "admin");
      setChecking(false);
    } catch {
      localStorage.removeItem("api_token");
      localStorage.removeItem("user");
      router.replace("/login");
    }
  }, [router]);

  if (checking) {
    return <main style={{ padding: 40 }}>Vérification de la connexion...</main>;
  }

  return (
    <main className="home-page">
      <header>
        <div>
          <small>DIRECTION PROVINCIALE D’EL HAJEB</small>
          <h1>Suivi budgétaire 2026</h1>
          <p>Plateforme de consultation et de suivi des budgets</p>
        </div>
        <span className="role">
          {isAdmin ? "Administrateur" : "Consultation"}
        </span>
      </header>

      {isAdmin && (
        <section className="budget-choice">
          <h2>Administration</h2>
          <div className="budget-cards">
            <Link href="/admin/payments/create" className="choice-card">
              <h3>+ Nouveau paiement</h3>
              <p>Enregistrer un nouveau paiement dans la base de données.</p>
              <span className="choice-action">Accéder au formulaire →</span>
            </Link>

            <Link href="/admin/users" className="choice-card">
              <h3>Gestion des utilisateurs</h3>
              <p>Créer et gérer les comptes utilisateurs.</p>
              <span className="choice-action">Gérer les utilisateurs →</span>
            </Link>
            <Link href="/admin/annexes" className="choice-card">
  <h3>Importation des annexes</h3>
  <p>Importer les annexes Excel Exploitation et Investissement.</p>
  <span className="choice-action">Gérer les annexes →</span>
</Link>
          </div>
        </section>
      )}

      <section className="budget-choice">
        <h2>Choisissez un budget</h2>
        <p>Sélectionnez le budget dont vous souhaitez consulter les détails.</p>
        <div className="budget-cards">
          <Link href="/mdd" className="choice-card">
            <span className="choice-label">BUDGET 2026</span>
            <h3>MDD</h3>
            <p>Matériel et dépenses diverses</p>
            <strong>329 lignes budgétaires</strong>
            <span className="choice-action">Consulter le budget →</span>
          </Link>

          <Link href="/investissement" className="choice-card">
            <span className="choice-label">BUDGET 2026</span>
            <h3>INVESTISSEMENT</h3>
            <p>Suivi des crédits d’investissement</p>
            <strong>176 lignes budgétaires</strong>
            <span className="choice-action">Consulter le budget →</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
