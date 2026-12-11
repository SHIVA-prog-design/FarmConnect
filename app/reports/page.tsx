
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Crop = {
  id: string | number;
  person_name: string;
  crop_name: string;
  district: string;
  area: string | number;
  planting_date: string;
  stage: string;
};

type FertilizerRecord = {
  id: string | number;
  person_name: string;
  crop_name: string;
  fertilizer_name: string;
  quantity: string | number;
  application_date: string;
  remarks: string | null;
  total_cost?: string | number;
};

type SprayingRecord = {
  id: string | number;
  person_name: string;
  crop_name: string;
  chemical_name: string;
  quantity: string | number;
  quantity_unit: string;
  spraying_date: string;
  purpose: string;
  remarks: string | null;
  total_cost?: string | number;
};

type Activity = {
  id: string | number;
  person_name: string;
  activity_name: string;
  crop_name: string;
  activity_type: string;
  activity_date: string;
  notes: string | null;
};

type Expense = {
  id: string | number;
  person_name: string;
  crop_name: string;
  expense_category: string;
  description: string | null;
  amount: string | number;
  paid_amount: string | number;
  expense_date: string;
};

type Income = {
  id: string | number;
  person_name: string;
  crop_name: string;
  income_source: string;
  description: string | null;
  amount: string | number;
  received_amount: string | number;
  income_date: string;
};

type RecordType =
  | "all"
  | "crops"
  | "fertilizers"
  | "spraying"
  | "calendar"
  | "expenses"
  | "income";

type ExpenseForm = {
  personName: string;
  cropName: string;
  expenseCategory: string;
  description: string;
  amount: string;
  paidAmount: string;
  date: string;
};

type IncomeForm = {
  personName: string;
  cropName: string;
  incomeSource: string;
  description: string;
  amount: string;
  receivedAmount: string;
  date: string;
};

const emptyExpenseForm: ExpenseForm = {
  personName: "",
  cropName: "",
  expenseCategory: "Seeds",
  description: "",
  amount: "",
  paidAmount: "0",
  date: new Date().toISOString().slice(0, 10),
};

const emptyIncomeForm: IncomeForm = {
  personName: "",
  cropName: "",
  incomeSource: "Crop Sale",
  description: "",
  amount: "",
  receivedAmount: "0",
  date: new Date().toISOString().slice(0, 10),
};

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100";

const selectClass =
  "w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100";

const labelClass = "mb-1 block font-semibold text-slate-700";

export default function Reports() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [fertilizers, setFertilizers] = useState<FertilizerRecord[]>([]);
  const [spraying, setSpraying] = useState<SprayingRecord[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [incomes, setIncomes] = useState<Income[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedPerson, setSelectedPerson] = useState("all");
  const [selectedCrop, setSelectedCrop] = useState("all");
  const [selectedType, setSelectedType] = useState<RecordType>("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [expenseForm, setExpenseForm] =
    useState<ExpenseForm>(emptyExpenseForm);
  const [incomeForm, setIncomeForm] =
    useState<IncomeForm>(emptyIncomeForm);

  const [editingExpenseId, setEditingExpenseId] =
    useState<string | number | null>(null);
  const [editingIncomeId, setEditingIncomeId] =
    useState<string | number | null>(null);

  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [showIncomeForm, setShowIncomeForm] = useState(false);

  const [notification, setNotification] = useState<{
    message: string;
    type: "success" | "error" | "warning";
  } | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<{
    type: "expense" | "income";
    id: string | number;
  } | null>(null);

  function notify(
    message: string,
    type: "success" | "error" | "warning" = "success"
  ) {
    setNotification({ message, type });
    window.setTimeout(() => setNotification(null), 4000);
  }

  async function loadReports() {
    try {
      setLoading(true);
      setError("");

      const responses = await Promise.all([
        fetch("/api/crops", { cache: "no-store" }),
        fetch("/api/fertilizers", { cache: "no-store" }),
        fetch("/api/spraying", { cache: "no-store" }),
        fetch("/api/calendar", { cache: "no-store" }),
        fetch("/api/crop-expenses", { cache: "no-store" }),
        fetch("/api/crop-income", { cache: "no-store" }),
      ]);

      const data = await Promise.all(
        responses.map((response) => response.json())
      );

      const labels = [
        "crops",
        "fertilizers",
        "spraying",
        "calendar activities",
        "crop expenses",
        "crop income",
      ];

      responses.forEach((response, index) => {
        if (!response.ok || !data[index].success) {
          throw new Error(`Unable to load ${labels[index]}`);
        }
      });

      setCrops(data[0].crops || []);
      setFertilizers(data[1].records || []);
      setSpraying(data[2].records || []);
      setActivities(data[3].activities || []);
      setExpenses(data[4].records || []);
      setIncomes(data[5].records || []);
    } catch (err) {
      console.error("Reports loading error:", err);
      setError(
        "Unable to load reports. Please refresh the page and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReports();
  }, []);

  function formatDate(date: string) {
    return String(date || "").slice(0, 10);
  }

  function normalize(value: string) {
    return (value || "").trim().toLowerCase();
  }

  function money(value: string | number | null | undefined) {
    return Number(value || 0);
  }

  function formatMoney(value: number) {
    return `₹${value.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  // Opens the browser's print window so the report can be saved as a PDF.
  function downloadPDF() {
    window.print();
  }

  const personNames = Array.from(
    new Set(
      crops
        .map((record) => record.person_name)
        .filter((name) => name && name.trim())
        .map((name) => name.trim())
    )
  ).sort((a, b) => a.localeCompare(b));

  const availableCropNames = Array.from(
    new Set(
      crops
        .filter((record) =>
          selectedPerson === "all"
            ? true
            : normalize(record.person_name) === normalize(selectedPerson)
        )
        .map((record) => record.crop_name)
        .filter((name) => name && name.trim())
        .map((name) => name.trim())
    )
  ).sort((a, b) => a.localeCompare(b));

  function isRegisteredCropForPerson(person: string, crop: string) {
    return crops.some(
      (registeredCrop) =>
        normalize(registeredCrop.person_name) === normalize(person) &&
        normalize(registeredCrop.crop_name) === normalize(crop)
    );
  }

  function matchesFilters(person: string, crop: string, date: string) {
    const recordPerson = normalize(person);
    const recordCrop = normalize(crop);
    const recordDate = formatDate(date);

    if (
      selectedPerson !== "all" &&
      recordPerson !== normalize(selectedPerson)
    ) {
      return false;
    }

    if (
      selectedCrop !== "all" &&
      recordCrop !== normalize(selectedCrop)
    ) {
      return false;
    }

    if (fromDate && (!recordDate || recordDate < fromDate)) {
      return false;
    }

    if (toDate && (!recordDate || recordDate > toDate)) {
      return false;
    }

    return true;
  }

  const filteredCrops = crops.filter((record) =>
    matchesFilters(
      record.person_name,
      record.crop_name,
      record.planting_date
    )
  );

  const filteredFertilizers = fertilizers.filter(
    (record) =>
      isRegisteredCropForPerson(record.person_name, record.crop_name) &&
      matchesFilters(
        record.person_name,
        record.crop_name,
        record.application_date
      )
  );

  const filteredSpraying = spraying.filter(
    (record) =>
      isRegisteredCropForPerson(record.person_name, record.crop_name) &&
      matchesFilters(
        record.person_name,
        record.crop_name,
        record.spraying_date
      )
  );

  const filteredActivities = activities
    .filter(
      (record) =>
        isRegisteredCropForPerson(record.person_name, record.crop_name) &&
        matchesFilters(
          record.person_name,
          record.crop_name,
          record.activity_date
        )
    )
    .sort((a, b) =>
      formatDate(a.activity_date).localeCompare(formatDate(b.activity_date))
    );

  const filteredExpenses = expenses.filter(
    (record) =>
      isRegisteredCropForPerson(record.person_name, record.crop_name) &&
      matchesFilters(
        record.person_name,
        record.crop_name,
        record.expense_date
      )
  );

  const filteredIncomes = incomes.filter(
    (record) =>
      isRegisteredCropForPerson(record.person_name, record.crop_name) &&
      matchesFilters(
        record.person_name,
        record.crop_name,
        record.income_date
      )
  );

  const fertilizerCost = filteredFertilizers.reduce(
    (total, record) => total + money(record.total_cost),
    0
  );

  const sprayingCost = filteredSpraying.reduce(
    (total, record) => total + money(record.total_cost),
    0
  );

  const otherExpenseTotal = filteredExpenses.reduce(
    (total, record) => total + money(record.amount),
    0
  );

  const totalExpenses = fertilizerCost + sprayingCost + otherExpenseTotal;

  const totalIncome = filteredIncomes.reduce(
    (total, record) => total + money(record.amount),
    0
  );

  const totalReceived = filteredIncomes.reduce(
    (total, record) => total + money(record.received_amount),
    0
  );

  const totalPaidExpenses = filteredExpenses.reduce(
    (total, record) => total + money(record.paid_amount),
    0
  );

  const profitLoss = totalIncome - totalExpenses;

  function paymentStatus(amount: number, paid: number) {
    if (paid >= amount) return "Paid";
    if (paid <= 0) return "Pending";
    return "Partially Paid";
  }

  function clearFilters() {
    setSelectedPerson("all");
    setSelectedCrop("all");
    setSelectedType("all");
    setFromDate("");
    setToDate("");
  }

  function expenseCropsForPerson(person: string) {
    if (!person.trim()) return [];

    return Array.from(
      new Set(
        crops
          .filter(
            (crop) => normalize(crop.person_name) === normalize(person)
          )
          .map((crop) => crop.crop_name)
      )
    );
  }

  function incomeCropsForPerson(person: string) {
    return expenseCropsForPerson(person);
  }

  async function saveExpense(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      !isRegisteredCropForPerson(
        expenseForm.personName,
        expenseForm.cropName
      )
    ) {
      notify("Please select a registered crop for this person.", "error");
      return;
    }

    const amount = Number(expenseForm.amount);
    const paidAmount = Number(expenseForm.paidAmount);

    if (
      !Number.isFinite(amount) ||
      !Number.isFinite(paidAmount) ||
      amount <= 0 ||
      paidAmount < 0 ||
      paidAmount > amount
    ) {
      notify("Enter valid expense and paid amounts.", "error");
      return;
    }

    try {
      const response = await fetch("/api/crop-expenses", {
        method: editingExpenseId !== null ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editingExpenseId !== null ? { id: editingExpenseId } : {}),
          ...expenseForm,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to save expense");
      }

      notify(
        editingExpenseId !== null
          ? "Expense updated successfully."
          : "Expense added successfully."
      );

      setExpenseForm(emptyExpenseForm);
      setEditingExpenseId(null);
      setShowExpenseForm(false);
      await loadReports();
    } catch (err) {
      console.error(err);
      notify(
        err instanceof Error ? err.message : "Unable to save expense.",
        "error"
      );
    }
  }

  async function saveIncome(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      !isRegisteredCropForPerson(
        incomeForm.personName,
        incomeForm.cropName
      )
    ) {
      notify("Please select a registered crop for this person.", "error");
      return;
    }

    const amount = Number(incomeForm.amount);
    const receivedAmount = Number(incomeForm.receivedAmount);

    if (
      !Number.isFinite(amount) ||
      !Number.isFinite(receivedAmount) ||
      amount <= 0 ||
      receivedAmount < 0 ||
      receivedAmount > amount
    ) {
      notify("Enter valid income and received amounts.", "error");
      return;
    }

    try {
      const response = await fetch("/api/crop-income", {
        method: editingIncomeId !== null ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editingIncomeId !== null ? { id: editingIncomeId } : {}),
          ...incomeForm,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to save income");
      }

      notify(
        editingIncomeId !== null
          ? "Income updated successfully."
          : "Income added successfully."
      );

      setIncomeForm(emptyIncomeForm);
      setEditingIncomeId(null);
      setShowIncomeForm(false);
      await loadReports();
    } catch (err) {
      console.error(err);
      notify(
        err instanceof Error ? err.message : "Unable to save income.",
        "error"
      );
    }
  }

  function editExpense(record: Expense) {
    setExpenseForm({
      personName: record.person_name,
      cropName: record.crop_name,
      expenseCategory: record.expense_category,
      description: record.description || "",
      amount: String(record.amount),
      paidAmount: String(record.paid_amount),
      date: formatDate(record.expense_date),
    });

    setEditingExpenseId(record.id);
    setShowExpenseForm(true);
    setShowIncomeForm(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function editIncome(record: Income) {
    setIncomeForm({
      personName: record.person_name,
      cropName: record.crop_name,
      incomeSource: record.income_source,
      description: record.description || "",
      amount: String(record.amount),
      receivedAmount: String(record.received_amount),
      date: formatDate(record.income_date),
    });

    setEditingIncomeId(record.id);
    setShowIncomeForm(true);
    setShowExpenseForm(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelExpenseForm() {
    setExpenseForm(emptyExpenseForm);
    setEditingExpenseId(null);
    setShowExpenseForm(false);
  }

  function cancelIncomeForm() {
    setIncomeForm(emptyIncomeForm);
    setEditingIncomeId(null);
    setShowIncomeForm(false);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;

    const endpoint =
      deleteTarget.type === "expense"
        ? "/api/crop-expenses"
        : "/api/crop-income";

    try {
      const response = await fetch(
        `${endpoint}?id=${encodeURIComponent(String(deleteTarget.id))}`,
        { method: "DELETE" }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete record");
      }

      notify(
        deleteTarget.type === "expense"
          ? "Expense deleted successfully."
          : "Income deleted successfully."
      );

      setDeleteTarget(null);
      await loadReports();
    } catch (err) {
      console.error(err);
      notify(
        err instanceof Error ? err.message : "Unable to delete record.",
        "error"
      );
      setDeleteTarget(null);
    }
  }

  const stats = [
    {
      title: "Total Crops",
      value: filteredCrops.length,
      icon: "🌱",
      color: "bg-blue-50",
    },
    {
      title: "Fertilizer Records",
      value: filteredFertilizers.length,
      icon: "🧪",
      color: "bg-indigo-50",
    },
    {
      title: "Spraying Records",
      value: filteredSpraying.length,
      icon: "💨",
      color: "bg-sky-50",
    },
    {
      title: "Farm Activities",
      value: filteredActivities.length,
      icon: "📅",
      color: "bg-violet-50",
    },
  ];

  // Each row represents one registered person and crop combination.
  const financialCropRows = (() => {
    const registeredPairs = crops
      .filter((crop) =>
        selectedPerson === "all"
          ? true
          : normalize(crop.person_name) === normalize(selectedPerson)
      )
      .filter((crop) =>
        selectedCrop === "all"
          ? true
          : normalize(crop.crop_name) === normalize(selectedCrop)
      )
      .filter(
        (crop, index, self) =>
          self.findIndex(
            (item) =>
              normalize(item.person_name) === normalize(crop.person_name) &&
              normalize(item.crop_name) === normalize(crop.crop_name)
          ) === index
      );

    return registeredPairs.map((registeredCrop) => {
      const personName = registeredCrop.person_name;
      const cropName = registeredCrop.crop_name;

      const matchingExpenses = filteredExpenses.filter(
        (record) =>
          normalize(record.person_name) === normalize(personName) &&
          normalize(record.crop_name) === normalize(cropName)
      );

      const matchingIncomes = filteredIncomes.filter(
        (record) =>
          normalize(record.person_name) === normalize(personName) &&
          normalize(record.crop_name) === normalize(cropName)
      );

      const cropExpense = matchingExpenses.reduce(
        (sum, record) => sum + money(record.amount),
        0
      );

      const cropFertilizer = filteredFertilizers
        .filter(
          (record) =>
            normalize(record.person_name) === normalize(personName) &&
            normalize(record.crop_name) === normalize(cropName)
        )
        .reduce((sum, record) => sum + money(record.total_cost), 0);

      const cropSpraying = filteredSpraying
        .filter(
          (record) =>
            normalize(record.person_name) === normalize(personName) &&
            normalize(record.crop_name) === normalize(cropName)
        )
        .reduce((sum, record) => sum + money(record.total_cost), 0);

      const cropIncome = matchingIncomes.reduce(
        (sum, record) => sum + money(record.amount),
        0
      );

      const expensesTotal = cropExpense + cropFertilizer + cropSpraying;

      return {
        personName,
        cropName,
        expenses: expensesTotal,
        income: cropIncome,
        profit: cropIncome - expensesTotal,
        expenseRecords: matchingExpenses,
        incomeRecords: matchingIncomes,
      };
    });
  })();

  return (
    <main className="min-h-screen bg-[#EDF2F7] p-5 md:p-10">
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 12mm;
          }

          body {
            background: white !important;
            color: #111827 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }

          main {
            min-height: auto !important;
            padding: 0 !important;
            background: white !important;
          }

          .print-hidden {
            display: none !important;
          }

          button,
          a {
            display: none !important;
          }

          section {
            box-shadow: none !important;
            break-inside: auto;
          }

          table {
            width: 100% !important;
            border-collapse: collapse !important;
          }

          th,
          td {
            border: 1px solid #d1d5db !important;
            padding: 7px !important;
            color: #111827 !important;
            font-size: 10px !important;
          }

          h1,
          h2,
          h3 {
            color: #173B73 !important;
          }

          .print-card {
            break-inside: avoid;
            page-break-inside: avoid;
          }

          footer {
            margin-top: 20px;
            color: #64748b !important;
          }
        }
      `}</style>

      {notification && (
        <div
          className={`fixed left-1/2 top-5 z-50 -translate-x-1/2 rounded-lg px-6 py-3 text-center font-semibold text-white shadow-lg print-hidden ${
            notification.type === "success"
              ? "bg-green-600"
              : notification.type === "warning"
              ? "bg-orange-500"
              : "bg-red-600"
          }`}
        >
          {notification.message}
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 print-hidden">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-xl font-bold text-slate-800">
              Confirm Delete
            </h3>

            <p className="mt-3 text-slate-600">
              Are you sure you want to delete this{" "}
              {deleteTarget.type === "expense" ? "expense" : "income"} record?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-slate-300 px-5 py-2 font-semibold text-slate-700 hover:bg-slate-100"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-lg bg-red-600 px-5 py-2 font-semibold text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl">
        <Link
          href="/"
          className="mb-6 inline-block text-lg font-semibold text-[#2864B4] hover:underline print-hidden"
        >
          ← Back to Dashboard
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-[#173B73]">
              Farm Reports
            </h1>

            <p className="mt-2 text-lg text-slate-500">
              View your farm activities, expenses, income and profit or loss.
            </p>
          </div>

          <button
            type="button"
            onClick={downloadPDF}
            className="rounded-lg bg-green-700 px-6 py-3 font-semibold text-white shadow hover:bg-green-800 print-hidden"
          >
            📄 Download PDF
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 font-medium text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-lg text-slate-500">
              Loading farm reports from PostgreSQL...
            </p>
          </div>
        ) : (
          <>
            {/* Financial Entry Buttons and Forms - hidden in PDF */}
            <section className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm print-hidden">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-[#173B73]">
                    Crop Financial Management
                  </h2>

                  <p className="mt-1 text-slate-500">
                    Record additional crop expenses and crop sales here.
                    Fertilizer and spraying costs are collected automatically.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      cancelIncomeForm();
                      setShowExpenseForm(!showExpenseForm);
                    }}
                    className="rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"
                  >
                    + Add Crop Expense
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      cancelExpenseForm();
                      setShowIncomeForm(!showIncomeForm);
                    }}
                    className="rounded-lg bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
                  >
                    + Add Crop Income
                  </button>
                </div>
              </div>

              {showExpenseForm && (
                <form
                  onSubmit={saveExpense}
                  className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-5"
                >
                  <h3 className="mb-5 text-xl font-bold text-[#173B73]">
                    {editingExpenseId !== null
                      ? "Edit Crop Expense"
                      : "Add Crop Expense"}
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <label className={labelClass}>Person Name</label>
                      <input
                        required
                        list="expense-person-list"
                        value={expenseForm.personName}
                        onChange={(e) =>
                          setExpenseForm({
                            ...expenseForm,
                            personName: e.target.value,
                            cropName: "",
                          })
                        }
                        placeholder="Enter Person Name"
                        className={inputClass}
                      />
                      <datalist id="expense-person-list">
                        {personNames.map((person) => (
                          <option key={person} value={person} />
                        ))}
                      </datalist>
                    </div>

                    <div>
                      <label className={labelClass}>Registered Crop</label>
                      <select
                        required
                        value={expenseForm.cropName}
                        onChange={(e) =>
                          setExpenseForm({
                            ...expenseForm,
                            cropName: e.target.value,
                          })
                        }
                        className={selectClass}
                      >
                        <option value="">Select Crop</option>
                        {expenseCropsForPerson(expenseForm.personName).map(
                          (crop) => (
                            <option key={crop} value={crop}>
                              {crop}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>Expense Category</label>
                      <select
                        value={expenseForm.expenseCategory}
                        onChange={(e) =>
                          setExpenseForm({
                            ...expenseForm,
                            expenseCategory: e.target.value,
                          })
                        }
                        className={selectClass}
                      >
                        {[
                          "Seeds",
                          "Labour",
                          "Irrigation",
                          "Machinery",
                          "Transport",
                          "Other",
                        ].map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>Total Amount (₹)</label>
                      <input
                        required
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={expenseForm.amount}
                        onChange={(e) =>
                          setExpenseForm({
                            ...expenseForm,
                            amount: e.target.value,
                          })
                        }
                        placeholder="Enter total expense"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Paid Amount (₹)</label>
                      <input
                        required
                        type="number"
                        min="0"
                        step="0.01"
                        value={expenseForm.paidAmount}
                        onChange={(e) =>
                          setExpenseForm({
                            ...expenseForm,
                            paidAmount: e.target.value,
                          })
                        }
                        placeholder="Enter paid amount"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Expense Date</label>
                      <input
                        required
                        type="date"
                        value={expenseForm.date}
                        onChange={(e) =>
                          setExpenseForm({
                            ...expenseForm,
                            date: e.target.value,
                          })
                        }
                        className={inputClass}
                      />
                    </div>

                    <div className="sm:col-span-2 lg:col-span-3">
                      <label className={labelClass}>Description</label>
                      <textarea
                        value={expenseForm.description}
                        onChange={(e) =>
                          setExpenseForm({
                            ...expenseForm,
                            description: e.target.value,
                          })
                        }
                        placeholder="Optional details"
                        className={inputClass}
                        rows={2}
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="submit"
                      className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800"
                    >
                      {editingExpenseId !== null
                        ? "Update Expense"
                        : "Save Expense"}
                    </button>

                    <button
                      type="button"
                      onClick={cancelExpenseForm}
                      className="rounded-lg border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {showIncomeForm && (
                <form
                  onSubmit={saveIncome}
                  className="mt-6 rounded-xl border border-green-200 bg-green-50 p-5"
                >
                  <h3 className="mb-5 text-xl font-bold text-green-800">
                    {editingIncomeId !== null
                      ? "Edit Crop Income"
                      : "Add Crop Income"}
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <label className={labelClass}>Person Name</label>
                      <input
                        required
                        list="income-person-list"
                        value={incomeForm.personName}
                        onChange={(e) =>
                          setIncomeForm({
                            ...incomeForm,
                            personName: e.target.value,
                            cropName: "",
                          })
                        }
                        placeholder="Enter Person Name"
                        className={inputClass}
                      />
                      <datalist id="income-person-list">
                        {personNames.map((person) => (
                          <option key={person} value={person} />
                        ))}
                      </datalist>
                    </div>

                    <div>
                      <label className={labelClass}>Registered Crop</label>
                      <select
                        required
                        value={incomeForm.cropName}
                        onChange={(e) =>
                          setIncomeForm({
                            ...incomeForm,
                            cropName: e.target.value,
                          })
                        }
                        className={selectClass}
                      >
                        <option value="">Select Crop</option>
                        {incomeCropsForPerson(incomeForm.personName).map(
                          (crop) => (
                            <option key={crop} value={crop}>
                              {crop}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>Income Source</label>
                      <input
                        required
                        value={incomeForm.incomeSource}
                        onChange={(e) =>
                          setIncomeForm({
                            ...incomeForm,
                            incomeSource: e.target.value,
                          })
                        }
                        placeholder="e.g. Crop Sale"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Total Income (₹)</label>
                      <input
                        required
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={incomeForm.amount}
                        onChange={(e) =>
                          setIncomeForm({
                            ...incomeForm,
                            amount: e.target.value,
                          })
                        }
                        placeholder="Enter total income"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Received Amount (₹)</label>
                      <input
                        required
                        type="number"
                        min="0"
                        step="0.01"
                        value={incomeForm.receivedAmount}
                        onChange={(e) =>
                          setIncomeForm({
                            ...incomeForm,
                            receivedAmount: e.target.value,
                          })
                        }
                        placeholder="Enter received amount"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Income Date</label>
                      <input
                        required
                        type="date"
                        value={incomeForm.date}
                        onChange={(e) =>
                          setIncomeForm({
                            ...incomeForm,
                            date: e.target.value,
                          })
                        }
                        className={inputClass}
                      />
                    </div>

                    <div className="sm:col-span-2 lg:col-span-3">
                      <label className={labelClass}>Description</label>
                      <textarea
                        value={incomeForm.description}
                        onChange={(e) =>
                          setIncomeForm({
                            ...incomeForm,
                            description: e.target.value,
                          })
                        }
                        placeholder="Optional details"
                        className={inputClass}
                        rows={2}
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="submit"
                      className="rounded-lg bg-green-700 px-6 py-3 font-semibold text-white hover:bg-green-800"
                    >
                      {editingIncomeId !== null
                        ? "Update Income"
                        : "Save Income"}
                    </button>

                    <button
                      type="button"
                      onClick={cancelIncomeForm}
                      className="rounded-lg border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </section>

            {/* Advanced Filters - hidden in PDF */}
            <section className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm print-hidden">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-[#173B73]">
                    Report Filters
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Filter your farm records using the options below.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Clear Filters
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="mb-2 block font-semibold text-gray-700">
                    Person Name
                  </label>
                  <select
                    value={selectedPerson}
                    onChange={(e) => {
                      setSelectedPerson(e.target.value);
                      setSelectedCrop("all");
                    }}
                    className={selectClass}
                  >
                    <option value="all">All Persons</option>
                    {personNames.map((person) => (
                      <option key={person} value={person}>
                        {person}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block font-semibold text-gray-700">
                    Crop Name
                  </label>
                  <select
                    value={selectedCrop}
                    onChange={(e) => setSelectedCrop(e.target.value)}
                    className={selectClass}
                  >
                    <option value="all">All Registered Crops</option>
                    {availableCropNames.map((crop) => (
                      <option key={crop} value={crop}>
                        {crop}
                      </option>
                    ))}
                  </select>

                  {selectedPerson !== "all" &&
                    availableCropNames.length === 0 && (
                      <p className="mt-2 text-sm text-orange-600">
                        This person has no registered crops.
                      </p>
                    )}
                </div>

                <div>
                  <label className="mb-2 block font-semibold text-gray-700">
                    Record Type
                  </label>
                  <select
                    value={selectedType}
                    onChange={(e) =>
                      setSelectedType(e.target.value as RecordType)
                    }
                    className={selectClass}
                  >
                    <option value="all">All Records</option>
                    <option value="crops">Crops</option>
                    <option value="fertilizers">Fertilizers</option>
                    <option value="spraying">Spraying</option>
                    <option value="calendar">Calendar Activities</option>
                    <option value="expenses">Crop Expenses</option>
                    <option value="income">Crop Income</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block font-semibold text-gray-700">
                    From Date
                  </label>
                  <input
                    type="date"
                    value={fromDate}
                    max={toDate || undefined}
                    onChange={(e) => setFromDate(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block font-semibold text-gray-700">
                    To Date
                  </label>
                  <input
                    type="date"
                    value={toDate}
                    min={fromDate || undefined}
                    onChange={(e) => setToDate(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <p className="mt-5 text-sm text-slate-500">
                All selected filters work together. Crop options are taken
                only from registered crops belonging to the selected person.
              </p>
            </section>

            {/* Summary Cards */}
            <section className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => (
                <div
                  key={stat.title}
                  className="print-card rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-medium text-slate-600">
                      {stat.title}
                    </p>
                    <div className={`rounded-lg p-3 text-3xl ${stat.color}`}>
                      {stat.icon}
                    </div>
                  </div>
                  <p className="mt-4 text-4xl font-bold text-[#173B73]">
                    {stat.value}
                  </p>
                </div>
              ))}
            </section>

            {/* Financial Summary */}
            <section className="mb-8">
              <h2 className="mb-5 text-2xl font-bold text-[#173B73]">
                Crop Financial Summary
              </h2>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                <div className="print-card rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="font-semibold text-slate-500">
                    Fertilizer Cost
                  </p>
                  <p className="mt-3 text-3xl font-bold text-blue-700">
                    {formatMoney(fertilizerCost)}
                  </p>
                </div>

                <div className="print-card rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="font-semibold text-slate-500">
                    Spraying Cost
                  </p>
                  <p className="mt-3 text-3xl font-bold text-blue-700">
                    {formatMoney(sprayingCost)}
                  </p>
                </div>

                <div className="print-card rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="font-semibold text-slate-500">
                    Other Crop Expenses
                  </p>
                  <p className="mt-3 text-3xl font-bold text-blue-700">
                    {formatMoney(otherExpenseTotal)}
                  </p>
                </div>

                <div className="print-card rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="font-semibold text-slate-500">
                    Total Expenses
                  </p>
                  <p className="mt-3 text-3xl font-bold text-red-600">
                    {formatMoney(totalExpenses)}
                  </p>
                </div>

                <div className="print-card rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="font-semibold text-slate-500">
                    Total Crop Income
                  </p>
                  <p className="mt-3 text-3xl font-bold text-green-700">
                    {formatMoney(totalIncome)}
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    Received: {formatMoney(totalReceived)}
                  </p>
                </div>

                <div className="print-card rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="font-semibold text-slate-500">
                    Profit / Loss
                  </p>
                  <p
                    className={`mt-3 text-3xl font-bold ${
                      profitLoss >= 0 ? "text-green-700" : "text-red-600"
                    }`}
                  >
                    {formatMoney(profitLoss)}
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    Income minus total expenses
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-slate-600">
                  Additional expenses paid:{" "}
                  <strong>{formatMoney(totalPaidExpenses)}</strong>
                  {" | "}Outstanding additional expenses:{" "}
                  <strong>
                    {formatMoney(otherExpenseTotal - totalPaidExpenses)}
                  </strong>
                </p>
              </div>
            </section>

            {/* Crop-wise Financial Comparison */}
            <section className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-2 text-2xl font-bold text-[#173B73]">
                Crop-wise Profit / Loss
              </h2>

              <p className="mb-5 text-sm text-slate-500">
                Edit individual additional expense and income records directly
                from this comparison. Fertilizer and spraying costs can be
                edited in their respective modules.
              </p>

              {financialCropRows.length === 0 ? (
                <p className="py-6 text-center text-slate-500">
                  No registered crops available for comparison.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[950px] text-left text-slate-800">
                    <thead className="bg-blue-50 text-[#173B73]">
                      <tr>
                        <th className="p-4 font-bold">Person Name</th>
                        <th className="p-4 font-bold">Crop</th>
                        <th className="p-4 font-bold">Total Expenses</th>
                        <th className="p-4 font-bold">Total Income</th>
                        <th className="p-4 font-bold">Profit / Loss</th>
                        <th className="p-4 font-bold">Edit Records</th>
                      </tr>
                    </thead>

                    <tbody className="bg-white text-slate-800">
                      {financialCropRows.map((row) => (
                        <tr
                          key={`${row.personName}-${row.cropName}`}
                          className="border-b border-slate-100 hover:bg-slate-50"
                        >
                          <td className="p-4 font-semibold text-slate-800">
                            {row.personName}
                          </td>
                          <td className="p-4 font-semibold text-slate-800">
                            {row.cropName}
                          </td>
                          <td className="p-4 font-medium text-red-600">
                            {formatMoney(row.expenses)}
                          </td>
                          <td className="p-4 font-medium text-green-700">
                            {formatMoney(row.income)}
                          </td>
                          <td
                            className={`p-4 font-bold ${
                              row.profit >= 0
                                ? "text-green-700"
                                : "text-red-600"
                            }`}
                          >
                            {formatMoney(row.profit)}
                          </td>
                          <td className="p-4 print-hidden">
                            <div className="flex min-w-[190px] flex-col gap-2">
                              {row.expenseRecords.length > 0 ? (
                                row.expenseRecords.map((record) => (
                                  <button
                                    key={`expense-${record.id}`}
                                    type="button"
                                    onClick={() => editExpense(record)}
                                    className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                                  >
                                    Edit Expense: {record.expense_category}
                                  </button>
                                ))
                              ) : (
                                <span className="text-sm text-slate-400">
                                  No additional expenses
                                </span>
                              )}

                              {row.incomeRecords.length > 0 ? (
                                row.incomeRecords.map((record) => (
                                  <button
                                    key={`income-${record.id}`}
                                    type="button"
                                    onClick={() => editIncome(record)}
                                    className="rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white hover:bg-green-700"
                                  >
                                    Edit Income: {record.income_source}
                                  </button>
                                ))
                              ) : (
                                <span className="text-sm text-slate-400">
                                  No income records
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Crop Expenses Report */}
            {(selectedType === "all" || selectedType === "expenses") && (
              <section className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-5 text-2xl font-bold text-[#173B73]">
                  Additional Crop Expenses
                </h2>

                {filteredExpenses.length === 0 ? (
                  <p className="py-6 text-center text-slate-500">
                    No matching crop expenses available.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {filteredExpenses.map((record) => (
                      <div
                        key={record.id}
                        className="print-card rounded-lg border border-slate-200 p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="text-xl font-bold text-[#173B73]">
                              {record.expense_category}
                            </h3>
                            <p className="mt-1 text-slate-500">
                              {record.person_name} • {record.crop_name}
                            </p>
                          </div>

                          <span
                            className={`rounded-full px-3 py-1 text-sm font-semibold ${
                              paymentStatus(
                                money(record.amount),
                                money(record.paid_amount)
                              ) === "Paid"
                                ? "bg-green-100 text-green-700"
                                : paymentStatus(
                                    money(record.amount),
                                    money(record.paid_amount)
                                  ) === "Pending"
                                ? "bg-red-100 text-red-700"
                                : "bg-orange-100 text-orange-700"
                            }`}
                          >
                            {paymentStatus(
                              money(record.amount),
                              money(record.paid_amount)
                            )}
                          </span>
                        </div>

                        <div className="mt-4 space-y-2 text-slate-600">
                          <p>
                            <strong>Total Amount:</strong>{" "}
                            {formatMoney(money(record.amount))}
                          </p>
                          <p>
                            <strong>Paid Amount:</strong>{" "}
                            {formatMoney(money(record.paid_amount))}
                          </p>
                          <p>
                            <strong>Pending Amount:</strong>{" "}
                            {formatMoney(
                              money(record.amount) - money(record.paid_amount)
                            )}
                          </p>
                          <p>
                            <strong>Date:</strong>{" "}
                            {formatDate(record.expense_date)}
                          </p>
                          {record.description && (
                            <p>
                              <strong>Description:</strong>{" "}
                              {record.description}
                            </p>
                          )}
                        </div>

                        <div className="mt-4 flex gap-3 print-hidden">
                          <button
                            type="button"
                            onClick={() => editExpense(record)}
                            className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({
                                type: "expense",
                                id: record.id,
                              })
                            }
                            className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Crop Income Report */}
            {(selectedType === "all" || selectedType === "income") && (
              <section className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-5 text-2xl font-bold text-[#173B73]">
                  Crop Income / Sales Report
                </h2>

                {filteredIncomes.length === 0 ? (
                  <p className="py-6 text-center text-slate-500">
                    No matching crop income records available.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {filteredIncomes.map((record) => (
                      <div
                        key={record.id}
                        className="print-card rounded-lg border border-slate-200 p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="text-xl font-bold text-[#173B73]">
                              {record.income_source}
                            </h3>
                            <p className="mt-1 text-slate-500">
                              {record.person_name} • {record.crop_name}
                            </p>
                          </div>

                          <span
                            className={`rounded-full px-3 py-1 text-sm font-semibold ${
                              paymentStatus(
                                money(record.amount),
                                money(record.received_amount)
                              ) === "Paid"
                                ? "bg-green-100 text-green-700"
                                : paymentStatus(
                                    money(record.amount),
                                    money(record.received_amount)
                                  ) === "Pending"
                                ? "bg-red-100 text-red-700"
                                : "bg-orange-100 text-orange-700"
                            }`}
                          >
                            {paymentStatus(
                              money(record.amount),
                              money(record.received_amount)
                            )}
                          </span>
                        </div>

                        <div className="mt-4 space-y-2 text-slate-600">
                          <p>
                            <strong>Total Income:</strong>{" "}
                            {formatMoney(money(record.amount))}
                          </p>
                          <p>
                            <strong>Received Amount:</strong>{" "}
                            {formatMoney(money(record.received_amount))}
                          </p>
                          <p>
                            <strong>Pending Amount:</strong>{" "}
                            {formatMoney(
                              money(record.amount) -
                                money(record.received_amount)
                            )}
                          </p>
                          <p>
                            <strong>Date:</strong>{" "}
                            {formatDate(record.income_date)}
                          </p>
                          {record.description && (
                            <p>
                              <strong>Description:</strong>{" "}
                              {record.description}
                            </p>
                          )}
                        </div>

                        <div className="mt-4 flex gap-3 print-hidden">
                          <button
                            type="button"
                            onClick={() => editIncome(record)}
                            className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({
                                type: "income",
                                id: record.id,
                              })
                            }
                            className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Crop Details Report */}
            {(selectedType === "all" || selectedType === "crops") && (
              <section className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-5 text-2xl font-bold text-[#173B73]">
                  Crop Details Report
                </h2>

                {filteredCrops.length === 0 ? (
                  <p className="py-6 text-center text-lg text-slate-500">
                    No matching crop records available.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[750px] text-left text-base">
                      <thead className="bg-blue-50 text-[#173B73]">
                        <tr>
                          <th className="p-4">Person Name</th>
                          <th className="p-4">Crop</th>
                          <th className="p-4">District</th>
                          <th className="p-4">Area (Acres)</th>
                          <th className="p-4">Planting Date</th>
                          <th className="p-4">Stage</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredCrops.map((crop) => (
                          <tr
                            key={crop.id}
                            className="border-b border-slate-100"
                          >
                            <td className="p-4 font-semibold text-slate-700">
                              {crop.person_name || "Not available"}
                            </td>
                            <td className="p-4 font-semibold text-slate-700">
                              {crop.crop_name}
                            </td>
                            <td className="p-4 text-slate-600">
                              {crop.district}
                            </td>
                            <td className="p-4 text-slate-600">{crop.area}</td>
                            <td className="p-4 text-slate-600">
                              {formatDate(crop.planting_date)}
                            </td>
                            <td className="p-4 text-slate-600">
                              {crop.stage}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {/* Fertilizer Report */}
            {(selectedType === "all" || selectedType === "fertilizers") && (
              <section className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-5 text-2xl font-bold text-[#173B73]">
                  Fertilizer Usage Report
                </h2>

                {filteredFertilizers.length === 0 ? (
                  <p className="py-6 text-center text-lg text-slate-500">
                    No matching fertilizer records available.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {filteredFertilizers.map((record) => (
                      <div
                        key={record.id}
                        className="print-card rounded-lg border border-slate-200 p-5"
                      >
                        <h3 className="text-xl font-bold text-[#173B73]">
                          {record.fertilizer_name}
                        </h3>
                        <div className="mt-3 space-y-2 text-lg text-slate-600">
                          <p>
                            <strong>Person Name:</strong>{" "}
                            {record.person_name || "Not available"}
                          </p>
                          <p>
                            <strong>Crop:</strong> {record.crop_name}
                          </p>
                          <p>
                            <strong>Quantity:</strong> {record.quantity} kg
                          </p>
                          <p>
                            <strong>Total Cost:</strong>{" "}
                            {formatMoney(money(record.total_cost))}
                          </p>
                          <p>
                            <strong>Date:</strong>{" "}
                            {formatDate(record.application_date)}
                          </p>
                          {record.remarks && (
                            <p>
                              <strong>Remarks:</strong> {record.remarks}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Spraying Report */}
            {(selectedType === "all" || selectedType === "spraying") && (
              <section className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-5 text-2xl font-bold text-[#173B73]">
                  Spraying History Report
                </h2>

                {filteredSpraying.length === 0 ? (
                  <p className="py-6 text-center text-lg text-slate-500">
                    No matching spraying records available.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {filteredSpraying.map((record) => (
                      <div
                        key={record.id}
                        className="print-card rounded-lg border border-slate-200 p-5"
                      >
                        <h3 className="text-xl font-bold text-[#173B73]">
                          {record.chemical_name}
                        </h3>
                        <div className="mt-3 space-y-2 text-lg text-slate-600">
                          <p>
                            <strong>Person Name:</strong>{" "}
                            {record.person_name || "Not available"}
                          </p>
                          <p>
                            <strong>Crop:</strong> {record.crop_name}
                          </p>
                          <p>
                            <strong>Quantity:</strong> {record.quantity}{" "}
                            {record.quantity_unit}
                          </p>
                          <p>
                            <strong>Total Cost:</strong>{" "}
                            {formatMoney(money(record.total_cost))}
                          </p>
                          <p>
                            <strong>Date:</strong>{" "}
                            {formatDate(record.spraying_date)}
                          </p>
                          <p>
                            <strong>Purpose:</strong> {record.purpose}
                          </p>
                          {record.remarks && (
                            <p>
                              <strong>Remarks:</strong> {record.remarks}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Activity Report */}
            {(selectedType === "all" || selectedType === "calendar") && (
              <section className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-5 text-2xl font-bold text-[#173B73]">
                  Farm Activities Report
                </h2>

                {filteredActivities.length === 0 ? (
                  <p className="py-6 text-center text-lg text-slate-500">
                    No matching farm activities available.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {filteredActivities.map((activity) => (
                      <div
                        key={activity.id}
                        className="print-card rounded-lg border border-slate-200 p-5"
                      >
                        <h3 className="text-xl font-bold text-[#173B73]">
                          {activity.activity_name}
                        </h3>
                        <div className="mt-3 space-y-2 text-lg text-slate-600">
                          <p>
                            <strong>Person Name:</strong>{" "}
                            {activity.person_name || "Not available"}
                          </p>
                          <p>
                            <strong>Crop:</strong> {activity.crop_name}
                          </p>
                          <p>
                            <strong>Type:</strong> {activity.activity_type}
                          </p>
                          <p>
                            <strong>Date:</strong>{" "}
                            {formatDate(activity.activity_date)}
                          </p>
                          {activity.notes && (
                            <p>
                              <strong>Notes:</strong> {activity.notes}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            <footer className="pb-4 text-center text-base text-slate-500">
              © 2026 FarmConnect. Smart Agriculture Management System.
            </footer>
          </>
        )}
      </div>
    </main>
  );
}
