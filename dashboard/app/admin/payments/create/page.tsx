"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "../../../../lib/api";

type Line = {
  id: number;
  budget_code: string;
  article: number;
  paragraph: number;
  line_number: number;
  title: string;
};

export default function CreatePaymentPage() {
  const router = useRouter();

  const [authorized, setAuthorized] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  type AnnexReference = {
  id: number;
  reference: string | null;
  creditor: string | null;
};

const [availableReferences, setAvailableReferences] = useState<AnnexReference[]>([]);
  const [budgetType, setBudgetType] = useState<"MDD" | "INVESTISSEMENT">("MDD");
  const [paymentType, setPaymentType] = useState<"RAM" | "EXE">("RAM");

  const [engagementYear, setEngagementYear] = useState("");
  const [lineId, setLineId] = useState("");
  const [nature, setNature] = useState("");
  const [reference, setReference] = useState("");
  const [paymentObject, setPaymentObject] = useState("");
  const [paymentOrderNumber, setPaymentOrderNumber] = useState("");
  const [transferOrderNumber, setTransferOrderNumber] = useState("");
  const [paymentDate, setPaymentDate] = useState("");
  const [creditor, setCreditor] = useState("");
  const [amount, setAmount] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("api_token");
    const userData = localStorage.getItem("user");

    if (!token || !userData) {
      router.replace("/login");
      return;
    }

    try {
      const user = JSON.parse(userData);

      if (user.role !== "admin") {
        router.replace("/");
        return;
      }

      setAuthorized(true);

      api("/api/budget-lines")
        .then((result) => setLines(result.data ?? []))
        .catch(() => setError("Impossible de charger les lignes budgétaires."));
    } catch {
      router.replace("/login");
    }
  }, [router]);

  const filteredLines = lines.filter(
    (line) => line.budget_code === budgetType
  );
  const selectedLine = lines.find(
  (line) => line.id === Number(lineId)
);

useEffect(() => {
  if (!selectedLine) {
    setAvailableReferences([]);
    setReference("");
    setCreditor("");
    return;
  }

  const params = new URLSearchParams({
    budget_type: budgetType,
    payment_type: paymentType,
    article: String(selectedLine.article),
    paragraph: String(selectedLine.paragraph),
    line_number: String(selectedLine.line_number),
  });

  api(`/api/admin/annex-references?${params.toString()}`)
    .then((result) => {
      setAvailableReferences(result.data ?? []);
    })
    .catch(() => {
      setAvailableReferences([]);
    });
}, [lineId, budgetType, paymentType]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!lineId) {
      setError("Veuillez sélectionner une ligne budgétaire.");
      return;
    }

    if (paymentType === "RAM" && !engagementYear) {
      setError("Veuillez saisir l'année d'engagement pour le paiement RAM.");
      return;
    }

    setSaving(true);

    try {
      const result = await api("/api/admin/payments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          exercise: 2026,
          budget_line_id: Number(lineId),
          payment_type: paymentType,
          engagement_year:
            paymentType === "RAM" ? Number(engagementYear) : null,
          nature: nature || null,
          reference: reference || null,
          payment_object: paymentObject || null,
          payment_order_number: paymentOrderNumber || null,
          transfer_order_number: transferOrderNumber || null,
          payment_date: paymentDate || null,
          creditor: creditor || null,
          amount: Number(amount),
        }),
      });

      setMessage(result.message || "Paiement enregistré avec succès.");

      setEngagementYear("");
      setLineId("");
      setNature("");
      setReference("");
      setPaymentObject("");
      setPaymentOrderNumber("");
      setTransferOrderNumber("");
      setPaymentDate("");
      setCreditor("");
      setAmount("");
    } catch {
      setError(
        "Erreur lors de l'enregistrement. Vérifiez les informations saisies."
      );
    } finally {
      setSaving(false);
    }
  }

  if (!authorized) {
    return <main style={{ padding: 40 }}>Vérification des accès...</main>;
  }

  const fieldStyle = {
    width: "100%",
    padding: "11px",
    border: "1px solid #ccd3df",
    borderRadius: "7px",
    fontSize: "15px",
    marginTop: "6px",
  };

  const labelStyle = {
    display: "block",
    fontWeight: 600 as const,
    marginBottom: "16px",
  };

  return (
    <main style={{ maxWidth: 850, margin: "35px auto", padding: "0 20px" }}>
      <header style={{ marginBottom: 25 }}>
        <h1 style={{ fontSize: 28, color: "#17365d" }}>
          Saisie d'un nouveau paiement
        </h1>
        <p>Réservé à l'administrateur</p>
      </header>

      <form
        onSubmit={handleSubmit}
        style={{
          background: "white",
          padding: 25,
          borderRadius: 12,
          boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
        }}
      >
        <label style={labelStyle}>
          Exercice
          <input
            type="number"
            value="2026"
            readOnly
            style={{ ...fieldStyle, background: "#f0f2f5" }}
          />
        </label>

        <label style={labelStyle}>
          Budget
          <select
            value={budgetType}
            onChange={(e) => {
              setBudgetType(e.target.value as "MDD" | "INVESTISSEMENT");
              setLineId("");
            }}
            style={fieldStyle}
          >
            <option value="MDD">MDD</option>
            <option value="INVESTISSEMENT">INVESTISSEMENT</option>
          </select>
        </label>

        <label style={labelStyle}>
          Type de paiement
          <select
            value={paymentType}
            onChange={(e) => {
              const type = e.target.value as "RAM" | "EXE";
              setPaymentType(type);
              if (type === "EXE") setEngagementYear("");
            }}
            style={fieldStyle}
          >
            <option value="RAM">RAM</option>
            <option value="EXE">EXE</option>
          </select>
        </label>

        {paymentType === "RAM" && (
          <label style={labelStyle}>
            Année d'engagement
            <input
              type="number"
              min="1900"
              max="2025"
              step="1"
              required
              value={engagementYear}
              onChange={(e) => setEngagementYear(e.target.value)}
              placeholder="Exemple : 2025"
              style={fieldStyle}
            />
            <small>Année 2025 ou antérieure</small>
          </label>
        )}

        <label style={labelStyle}>
          Ligne budgétaire
          <select
            required
            value={lineId}
            onChange={(e) => setLineId(e.target.value)}
            style={fieldStyle}
          >
            <option value="">-- Sélectionner une ligne budgétaire --</option>
            {filteredLines.map((line) => (
              <option key={line.id} value={line.id}>
                {line.article} / {line.paragraph} / {line.line_number} — {line.title}
              </option>
            ))}
          </select>
          <small>{filteredLines.length} ligne(s) disponible(s)</small>
        </label>

        <label style={labelStyle}>
          Nature
          <input
            value={nature}
            onChange={(e) => setNature(e.target.value)}
            style={fieldStyle}
          />
        </label>

        <label style={labelStyle}>
  Référence
  <input
    list="annex-references-list"
    value={reference}
    onChange={(e) => {
      const value = e.target.value;
      setReference(value);

      const selected = availableReferences.find(
        (item) => item.reference === value
      );

      if (selected?.creditor) {
        setCreditor(selected.creditor);
      }
    }}
    style={fieldStyle}
  />

  <datalist id="annex-references-list">
    {availableReferences
      .filter((item) => item.reference)
      .map((item) => (
        <option key={item.id} value={item.reference!} />
      ))}
  </datalist>

  <small>
    {availableReferences.length} référence(s) disponible(s).
    Vous pouvez également saisir une référence manuellement.
  </small>
</label>

        <label style={labelStyle}>
          Objet du paiement
          <input
            value={paymentObject}
            onChange={(e) => setPaymentObject(e.target.value)}
            style={fieldStyle}
          />
        </label>

        <label style={labelStyle}>
          Numéro d'ordre de paiement
          <input
            value={paymentOrderNumber}
            onChange={(e) => setPaymentOrderNumber(e.target.value)}
            style={fieldStyle}
          />
        </label>

        <label style={labelStyle}>
          Numéro d'ordre de virement
          <input
            value={transferOrderNumber}
            onChange={(e) => setTransferOrderNumber(e.target.value)}
            style={fieldStyle}
          />
        </label>

        <label style={labelStyle}>
          Date du paiement
          <input
            type="date"
            value={paymentDate}
            onChange={(e) => setPaymentDate(e.target.value)}
            style={fieldStyle}
          />
        </label>

        <label style={labelStyle}>
          Créancier
          <input
            value={creditor}
            onChange={(e) => setCreditor(e.target.value)}
            style={fieldStyle}
          />
        </label>

        <label style={labelStyle}>
          Montant (DH)
          <input
            type="number"
            min="0.01"
            step="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            style={fieldStyle}
          />
        </label>

        {message && (
          <p style={{ color: "green", fontWeight: 600 }}>{message}</p>
        )}

        {error && (
          <p style={{ color: "red", fontWeight: 600 }}>{error}</p>
        )}

        <button
          type="submit"
          disabled={saving}
          style={{
            background: "#17365d",
            color: "white",
            border: 0,
            padding: "13px 22px",
            borderRadius: 7,
            cursor: "pointer",
            fontSize: 15,
          }}
        >
          {saving ? "Enregistrement..." : "Enregistrer le paiement"}
        </button>

        <div style={{ marginTop: 22 }}>
          <Link href="/">← Retour à l'accueil</Link>
        </div>
      </form>
    </main>
  );
}
