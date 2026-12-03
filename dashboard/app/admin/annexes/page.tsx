"use client";

import { useState } from "react";
import Link from "next/link";
import { api } from "../../../lib/api";

export default function AnnexesPage() {
  const [budgetType, setBudgetType] = useState("MDD");
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!file) {
      setError("Veuillez sélectionner un fichier Excel.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("budget_type", budgetType);

    setLoading(true);

    try {
      const result = await api("/api/admin/annexes/import", {
        method: "POST",
        body: formData,
      });

      setMessage(
        `${result.message} Nombre d'enregistrements importés : ${result.imported}`
      );

      setFile(null);

      const input = document.getElementById(
        "annex-file"
      ) as HTMLInputElement | null;

      if (input) input.value = "";
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Erreur lors de l'importation."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-container">
      <h1>Importation des annexes budgétaires</h1>

      <p>
        Importez les annexes Excel pour actualiser les références et les
        créanciers utilisés lors de la saisie des paiements.
      </p>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="budget-type">Type de budget</label>

          <select
            id="budget-type"
            value={budgetType}
            onChange={(e) => setBudgetType(e.target.value)}
          >
            <option value="MDD">Exploitation (MDD)</option>
            <option value="INVESTISSEMENT">Investissement</option>
          </select>
        </div>

        <div>
          <label htmlFor="annex-file">Fichier Excel</label>

          <input
            id="annex-file"
            type="file"
            accept=".xlsx,.xls"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Importation en cours..." : "Importer l'annexe"}
        </button>
      </form>

      {message && <p style={{ color: "green" }}>{message}</p>}

      {error && <p style={{ color: "red" }}>{error}</p>}

      <p>
        <Link href="/">Retour à l'accueil</Link>
      </p>
    </main>
  );
}
