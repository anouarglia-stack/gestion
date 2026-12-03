"use client";

import { useEffect, useState } from "react";
import { api } from "../lib/api";

type Payment = {
  id: number;
  budget_line_id: number;
  payment_type: string;
  budget_type?: string;
  exercise: number;
  engagement_year?: number | null;
  nature?: string;
  reference?: string;
  payment_object?: string;
  payment_order_number?: string;
  transfer_order_number?: string;
  amount: string | number;
  creditor?: string;
  payment_date?: string;
};

type Line = {
  id: number;
  budget_code: string;
  article: number;
  paragraph: number;
  line_number: number;
  title: string;
  payments?: Payment[];
};

type PaymentFilter = "ALL" | "RAM" | "EXE";

const money = (value: number) =>
  new Intl.NumberFormat("fr-MA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value) + " DH";

export default function BudgetPage({ budgetType }: { budgetType: "MDD" | "INVESTISSEMENT" }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<{
    article: number;
    paragraph: number;
  } | null>(null);
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
const [isAdmin, setIsAdmin] = useState(false);

useEffect(() => {
  const storedUser = localStorage.getItem("user");

  if (storedUser) {
    try {
      const user = JSON.parse(storedUser);
      setIsAdmin(user.role === "admin");
    } catch {
      setIsAdmin(false);
    }
  }
}, []);
  const loadBudgetLines = async () => {
  try {
    const budget = await api("/api/budget-lines");

    setLines(
      (budget.data ?? []).filter(
        (line: Line) => line.budget_code === budgetType
      )
    );

    setError("");
  } catch {
    setError(
      "Impossible de charger les données. Vérifiez que Laravel est démarré."
    );
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  loadBudgetLines();
}, [budgetType]);
useEffect(() => {
  const refreshBudget = () => {
    loadBudgetLines();
  };

  window.addEventListener("focus", refreshBudget);

  return () => {
    window.removeEventListener("focus", refreshBudget);
  };
}, [budgetType]);
const handleUpdatePayment = async () => {
  if (!editingPayment) return;

  try {
    const result = await api(`/api/admin/payments/${editingPayment.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(editingPayment),
    });

    setLines((prev) =>
      prev.map((line) => ({
        ...line,
        payments: (line.payments ?? []).map((payment) =>
          payment.id === editingPayment.id ? result.payment : payment
        ),
      }))
    );

    setEditingPayment(null);
    setError("");
  } catch {
    setError("Impossible de modifier le paiement.");
  }
};

const handleDeletePayment = async (paymentId: number) => {
  if (!window.confirm("Voulez-vous vraiment supprimer ce paiement ?")) {
    return;
  }

  try {
    await api(`/api/admin/payments/${paymentId}`, {
      method: "DELETE",
    });

    setLines((prev) =>
      prev.map((line) => ({
        ...line,
        payments: (line.payments ?? []).filter(
          (payment) => payment.id !== paymentId
        ),
      }))
    );

    setError("");
  } catch {
    setError("Impossible de supprimer le paiement.");
  }
};

  const allPayments = lines.flatMap((line) => line.payments ?? []);
  const ramPayments = allPayments.filter((p) => p.payment_type === "RAM");
  const exePayments = allPayments.filter((p) => p.payment_type === "EXE");

  const ramTotal = ramPayments.reduce((sum, p) => sum + Number(p.amount), 0);
  const exeTotal = exePayments.reduce((sum, p) => sum + Number(p.amount), 0);

  const filteredLines = lines.filter((line) => {
    const term = search.toLowerCase();

    const matchesSearch =
      line.title?.toLowerCase().includes(term) ||
      String(line.budget_code).toLowerCase().includes(term) ||
      String(line.article).includes(term) ||
      String(line.paragraph).includes(term);

    const matchesGroup =
      !selectedGroup ||
      (line.article === selectedGroup.article &&
        line.paragraph === selectedGroup.paragraph);

    return matchesSearch && matchesGroup;
  });

  const summaryRows = Object.values(
    lines.reduce<Record<string, {
      article: number;
      paragraph: number;
      ram: number;
      exe: number;
      ramCount: number;
      exeCount: number;
    }>>((groups, line) => {
      const key = `${line.article}-${line.paragraph}`;

      if (!groups[key]) {
        groups[key] = {
          article: line.article,
          paragraph: line.paragraph,
          ram: 0,
          exe: 0,
          ramCount: 0,
          exeCount: 0,
        };
      }

      (line.payments ?? []).forEach((payment) => {
        if (payment.payment_type === "RAM") {
          groups[key].ram += Number(payment.amount);
          groups[key].ramCount += 1;
        } else if (payment.payment_type === "EXE") {
          groups[key].exe += Number(payment.amount);
          groups[key].exeCount += 1;
        }
      });

      return groups;
    }, {})
  ).sort((a, b) =>
    a.article - b.article || a.paragraph - b.paragraph
  );

  return (
    <main>
      {editingPayment && (
  <div className="details">
    <h3>Modifier le paiement</h3>

    <label>Type de paiement</label>
    <select
      value={editingPayment.payment_type}
      onChange={(e) =>
        setEditingPayment({
          ...editingPayment,
          payment_type: e.target.value,
        })
      }
    >
      <option value="RAM">RAM</option>
      <option value="EXE">EXE</option>
    </select>

    <label>Exercice</label>
    <input value="2026" readOnly />

    {editingPayment.payment_type === "RAM" && (
      <>
        <label>Année d'engagement</label>
        <input
          type="number"
          value={editingPayment.engagement_year ?? ""}
          onChange={(e) =>
            setEditingPayment({
              ...editingPayment,
              engagement_year: e.target.value
                ? Number(e.target.value)
                : null,
            })
          }
        />
      </>
    )}

    <label>Nature</label>
    <input
      value={editingPayment.nature ?? ""}
      onChange={(e) =>
        setEditingPayment({ ...editingPayment, nature: e.target.value })
      }
    />

    <label>Référence</label>
    <input
      value={editingPayment.reference ?? ""}
      onChange={(e) =>
        setEditingPayment({ ...editingPayment, reference: e.target.value })
      }
    />

    <label>Objet du paiement</label>
    <input
      value={editingPayment.payment_object ?? ""}
      onChange={(e) =>
        setEditingPayment({
          ...editingPayment,
          payment_object: e.target.value,
        })
      }
    />

    <label>Numéro d'ordre de paiement</label>
    <input
      value={editingPayment.payment_order_number ?? ""}
      onChange={(e) =>
        setEditingPayment({
          ...editingPayment,
          payment_order_number: e.target.value,
        })
      }
    />

    <label>Numéro d'ordre de virement</label>
    <input
      value={editingPayment.transfer_order_number ?? ""}
      onChange={(e) =>
        setEditingPayment({
          ...editingPayment,
          transfer_order_number: e.target.value,
        })
      }
    />

    <label>Date de paiement</label>
    <input
      type="date"
      value={editingPayment.payment_date?.slice(0, 10) ?? ""}
      onChange={(e) =>
        setEditingPayment({
          ...editingPayment,
          payment_date: e.target.value,
        })
      }
    />

    <label>Créancier</label>
    <input
      value={editingPayment.creditor ?? ""}
      onChange={(e) =>
        setEditingPayment({ ...editingPayment, creditor: e.target.value })
      }
    />

    <label>Montant</label>
    <input
      type="number"
      step="0.01"
      value={editingPayment.amount}
      onChange={(e) =>
        setEditingPayment({ ...editingPayment, amount: e.target.value })
      }
    />

    <button type="button" onClick={handleUpdatePayment}>
      Enregistrer les modifications
    </button>

    <button type="button" onClick={() => setEditingPayment(null)}>
      Annuler
    </button>
  </div>
)}
      <header>
        <div>
          <small>DIRECTION PROVINCIALE D’EL HAJEB</small>
          <h1>Suivi budgétaire 2026</h1>
          <p>Tableau de bord – Consultation des crédits et des paiements</p>
        </div>
        <span className="role">Consultation</span>
      </header>

      {error && <p className="error">{error}</p>}

      <section className="stats">
        <article>
          <b>{loading ? "—" : lines.length}</b>
          <span>Lignes budgétaires</span>
        </article>
        <article>
          <b>{loading ? "—" : allPayments.length}</b>
          <span>Opérations enregistrées</span>
        </article>
        <article>
          <b>{loading ? "—" : money(ramTotal)}</b>
          <span>Montant total RAM</span>
        </article>
      </section>

      <section className="stats">
        <article>
          <b>{loading ? "—" : money(exeTotal)}</b>
          <span>Montant total EXE</span>
        </article>
        <article>
          <b>{loading ? "—" : ramPayments.length}</b>
          <span>Opérations RAM</span>
        </article>
        <article>
          <b>{loading ? "—" : exePayments.length}</b>
          <span>Opérations EXE</span>
        </article>
      </section>

      <section className="panel">
        <h2>Synthèse par article et paragraphe</h2>
        {loading ? (
          <p>Chargement de la synthèse...</p>
        ) : (
          <div className="summary-table-wrapper">
            <table className="summary-table">
              <thead>
                <tr>
                  <th>Article</th>
                  <th>Paragraphe</th>
                  <th>Montant RAM</th>
                  <th>Montant EXE</th>
                  <th>Opérations RAM</th>
                  <th>Opérations EXE</th>
                </tr>
              </thead>
              <tbody>
                {summaryRows.map((row) => (
                  <tr
                    key={`${row.article}-${row.paragraph}`}
                    className="summary-clickable"
                    onClick={() => {
                      setSelectedGroup({
                        article: row.article,
                        paragraph: row.paragraph,
                      });
                      setSelected(null);
                    }}
                  >
                    <td>{row.article}</td>
                    <td>{row.paragraph}</td>
                    <td>{money(row.ram)}</td>
                    <td>{money(row.exe)}</td>
                    <td>{row.ramCount}</td>
                    <td>{row.exeCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panel">
        <h2>Recherche budgétaire</h2>
        {selectedGroup && (
          <div className="selected-group">
            <span>
              Filtre actif : Article {selectedGroup.article} – Paragraphe {selectedGroup.paragraph}
            </span>
            <button
              type="button"
              onClick={() => setSelectedGroup(null)}
            >
              Afficher toutes les rubriques
            </button>
          </div>
        )}
        <label htmlFor="search">
          Rechercher une rubrique, un code ou un article
        </label>
        <input
          id="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setSelected(null);
          }}
          placeholder="Saisir un mot ou un numéro..."
        />

        <div className="table">
          <div className="thead">
            <span>Code</span>
            <span>Article / paragraphe / ligne</span>
            <span>Rubrique budgétaire</span>
            <span>Opérations</span>
          </div>

          {loading ? (
            <p>Chargement des données...</p>
          ) : filteredLines.length === 0 ? (
            <p>Aucune ligne budgétaire trouvée.</p>
          ) : (
            filteredLines.map((line) => {
              const payments = line.payments ?? [];
              const ram = payments
                .filter((p) => p.payment_type === "RAM")
                .reduce((sum, p) => sum + Number(p.amount), 0);
              const exe = payments
                .filter((p) => p.payment_type === "EXE")
                .reduce((sum, p) => sum + Number(p.amount), 0);

              const visiblePayments = payments.filter(
                (p) => paymentFilter === "ALL" || p.payment_type === paymentFilter
              );

              return (
                <div key={line.id}>
                  <button
                    type="button"
                    className="budget-row"
                    onClick={() => {
                      setSelected(selected === line.id ? null : line.id);
                      setPaymentFilter("ALL");
                    }}
                  >
                    <span>{line.budget_code}</span>
                    <span>
                      {line.article} / {line.paragraph} / {line.line_number}
                    </span>
                    <span>{line.title}</span>
                    <span>{payments.length} opérations</span>
                  </button>

                  {selected === line.id && (
                    <div className="details">
                      <h3>Récapitulatif financier</h3>

                      <div className="summary-cards">
                        <article>
                          <b>{money(ram)}</b>
                          <span>Total RAM</span>
                        </article>
                        <article>
                          <b>{money(exe)}</b>
                          <span>Total EXE</span>
                        </article>
                        <article>
                          <b>{money(ram + exe)}</b>
                          <span>Total cumulé</span>
                        </article>
                        <article>
                          <b>{payments.length}</b>
                          <span>Nombre d'opérations</span>
                        </article>
                      </div>

                      <h3>Liste des opérations</h3>

                      <div className="payment-filters">
                        <button
                          className={paymentFilter === "ALL" ? "active" : ""}
                          onClick={() => setPaymentFilter("ALL")}
                        >
                          Toutes
                        </button>
                        <button
                          className={paymentFilter === "RAM" ? "active" : ""}
                          onClick={() => setPaymentFilter("RAM")}
                        >
                          RAM
                        </button>
                        <button
                          className={paymentFilter === "EXE" ? "active" : ""}
                          onClick={() => setPaymentFilter("EXE")}
                        >
                          EXE
                        </button>
                      </div>

                      {visiblePayments.length > 0 ? (
                        <div className="payment-list">
                          {visiblePayments.map((payment) => (
                            <div className="payment-row" key={payment.id}>
                              <span>
                                <b>{payment.payment_type}</b>
                              </span>
                              <span>
                                Référence : {payment.reference || "Non renseignée"}
                              </span>
                              <span>
                                Créancier : {payment.creditor || "Non renseigné"}
                              </span>
                              <span>
                                Date : {payment.payment_date ? payment.payment_date.slice(0, 10).split("-").reverse().join("/") : "Non renseignée"}
                              </span>
                              <span>
                                Montant : <b>{money(Number(payment.amount))}</b>
                              </span>
                              {isAdmin && (
  <>
    <button
      type="button"
      onClick={() =>
        setEditingPayment({
          ...payment,
          budget_line_id: line.id,
          exercise: payment.exercise ?? 2026,
        })
      }
    >
      Modifier
    </button>

    <button
      type="button"
      onClick={() => handleDeletePayment(payment.id)}
    >
      Supprimer
    </button>
  </>
)}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p>Aucune opération pour ce filtre.</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
          
        </div>

        <p className="results">
          {filteredLines.length} ligne(s) affichée(s) sur {lines.length}
        </p>
        <p className="hint">
          Clique sur une ligne budgétaire pour consulter son récapitulatif financier.
        </p>
      </section>
    </main>
  );
}
