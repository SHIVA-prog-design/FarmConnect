
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type Crop = {
  id: string;
  crop_name: string;
  person_name: string;
};

type FertilizerRecord = {
  id: string;
  person_name: string;
  crop_name: string;
  fertilizer_name: string;
  quantity: string | number;
  total_cost: string | number;
  application_date: string;
  remarks: string | null;
};

export default function Fertilizers() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [records, setRecords] = useState<FertilizerRecord[]>([]);

  const [personName, setPersonName] = useState("");
  const [cropName, setCropName] = useState("");
  const [fertilizerName, setFertilizerName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [totalCost, setTotalCost] = useState("");
  const [date, setDate] = useState("");
  const [remarks, setRemarks] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [notification, setNotification] = useState<{
    text: string;
    type: "success" | "error" | "warning";
  } | null>(null);

  const notificationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function showNotification(
    text: string,
    type: "success" | "error" | "warning" = "success"
  ) {
    if (notificationTimer.current) {
      clearTimeout(notificationTimer.current);
    }

    setNotification({ text, type });

    notificationTimer.current = setTimeout(() => {
      setNotification(null);
    }, 4000);
  }

  useEffect(() => {
    return () => {
      if (notificationTimer.current) {
        clearTimeout(notificationTimer.current);
      }
    };
  }, []);

  function resetForm() {
    setPersonName("");
    setCropName("");
    setFertilizerName("");
    setQuantity("");
    setTotalCost("");
    setDate("");
    setRemarks("");
    setEditingId(null);
  }

  // Load crops and fertilizer records
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);

        const [cropResponse, fertilizerResponse] = await Promise.all([
          fetch("/api/crops", { cache: "no-store" }),
          fetch("/api/fertilizers", { cache: "no-store" }),
        ]);

        const cropData = await cropResponse.json();
        const fertilizerData = await fertilizerResponse.json();

        if (!cropResponse.ok || !cropData.success) {
          throw new Error("Unable to load crops");
        }

        if (!fertilizerResponse.ok || !fertilizerData.success) {
          throw new Error("Unable to load fertilizer records");
        }

        setCrops(
          cropData.crops.map((crop: any) => ({
            id: String(crop.id),
            crop_name: crop.crop_name,
            person_name: crop.person_name ?? "",
          }))
        );

        setRecords(
          fertilizerData.records.map((record: any) => ({
            id: String(record.id),
            person_name: record.person_name ?? "",
            crop_name: record.crop_name,
            fertilizer_name: record.fertilizer_name,
            quantity: record.quantity,
            total_cost: record.total_cost ?? 0,
            application_date: String(record.application_date).slice(0, 10),
            remarks: record.remarks,
          }))
        );
      } catch (err) {
        console.error("Loading fertilizer data error:", err);
        showNotification(
          "Unable to load data. Please refresh the page.",
          "error"
        );
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  // Get unique registered person names from crops
  const registeredPeople = Array.from(
    new Set(
      crops
        .map((crop) => crop.person_name?.trim())
        .filter((name): name is string => Boolean(name))
    )
  ).sort((a, b) => a.localeCompare(b));

  // Show only crops registered under the entered person's name
  const filteredCrops = crops.filter(
    (crop) =>
      crop.person_name.trim().toLowerCase() ===
      personName.trim().toLowerCase()
  );

  // Add or update fertilizer record
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (
      !personName.trim() ||
      !cropName ||
      !fertilizerName.trim() ||
      !quantity ||
      !date ||
      totalCost === ""
    ) {
      showNotification("Please fill in all required fields.", "warning");
      return;
    }

    if (Number(quantity) <= 0 || !Number.isFinite(Number(quantity))) {
      showNotification("Enter a valid fertilizer quantity.", "warning");
      return;
    }

    if (Number(totalCost) < 0 || !Number.isFinite(Number(totalCost))) {
      showNotification("Enter a valid total cost.", "warning");
      return;
    }

    if (!filteredCrops.some((crop) => crop.crop_name === cropName)) {
      showNotification(
        "This crop is not registered under the entered person's name.",
        "error"
      );
      return;
    }

    try {
      setSaving(true);

      const response = await fetch("/api/fertilizers", {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: editingId,
          personName: personName.trim(),
          cropName,
          fertilizerName: fertilizerName.trim(),
          quantity,
          totalCost,
          date,
          remarks,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to save record");
      }

      const savedRecord: FertilizerRecord = {
        id: String(data.record.id),
        person_name: data.record.person_name ?? personName.trim(),
        crop_name: data.record.crop_name,
        fertilizer_name: data.record.fertilizer_name,
        quantity: data.record.quantity,
        total_cost: data.record.total_cost ?? 0,
        application_date: String(data.record.application_date).slice(0, 10),
        remarks: data.record.remarks,
      };

      if (editingId) {
        setRecords((previous) =>
          previous.map((record) =>
            record.id === editingId ? savedRecord : record
          )
        );

        showNotification(
          "Fertilizer record updated successfully!",
          "success"
        );
      } else {
        setRecords((previous) => [savedRecord, ...previous]);
        showNotification(
          "Fertilizer record added successfully!",
          "success"
        );
      }

      resetForm();
    } catch (err) {
      console.error("Saving fertilizer error:", err);
      showNotification(
        err instanceof Error
          ? err.message
          : "Failed to save fertilizer record.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  // Start editing a fertilizer record
  function editRecord(record: FertilizerRecord) {
    setEditingId(record.id);
    setPersonName(record.person_name);
    setCropName(record.crop_name);
    setFertilizerName(record.fertilizer_name);
    setQuantity(String(record.quantity));
    setTotalCost(String(record.total_cost ?? 0));
    setDate(String(record.application_date).slice(0, 10));
    setRemarks(record.remarks ?? "");

    setConfirmDeleteId(null);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Delete fertilizer record
  async function deleteRecord(id: string) {
    try {
      setDeletingId(id);

      const response = await fetch("/api/fertilizers", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete record");
      }

      setRecords((previous) =>
        previous.filter((record) => record.id !== id)
      );

      setConfirmDeleteId(null);
      showNotification(
        "Fertilizer record deleted successfully!",
        "success"
      );
    } catch (err) {
      console.error("Deleting fertilizer error:", err);
      showNotification(
        err instanceof Error
          ? err.message
          : "Failed to delete fertilizer record.",
        "error"
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#EDF2F7] p-5 md:p-10">
      <div className="mx-auto max-w-6xl">

        {/* Notification */}
        {notification && (
          <div
            className={`fixed left-1/2 top-5 z-50 -translate-x-1/2 rounded-lg px-6 py-3 text-center font-semibold text-white shadow-lg ${
              notification.type === "success"
                ? "bg-green-600"
                : notification.type === "error"
                ? "bg-red-600"
                : "bg-orange-500"
            }`}
            role="status"
          >
            {notification.text}
          </div>
        )}

        <Link
          href="/"
          className="mb-6 inline-block text-lg font-semibold text-[#2864B4] hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <div className="mb-8">
          <h1 className="text-4xl font-bold text-[#173B73]">
            Fertilizer Management
          </h1>
          <p className="mt-2 text-lg text-slate-500">
            Record and manage fertilizer usage for your crops.
          </p>
        </div>

        {/* Add / Edit Form */}
        <div className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-2xl font-bold text-[#173B73]">
            {editingId ? "Edit Fertilizer Record" : "Add Fertilizer Record"}
          </h2>

          {loading ? (
            <p className="py-5 text-lg text-slate-500">Loading crops...</p>
          ) : crops.length === 0 ? (
            <div className="rounded-lg bg-amber-50 p-4 text-base text-amber-800">
              Please add a crop first before creating a fertilizer record.
              <Link href="/crops" className="ml-2 font-bold underline">
                Add Crop
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">

              <div>
                <label
                  htmlFor="person-name"
                  className="mb-2 block text-lg font-medium text-slate-700"
                >
                  Person Name
                </label>

                <input
                  id="person-name"
                  required
                  type="text"
                  list="registered-persons"
                  value={personName}
                  onChange={(e) => {
                    setPersonName(e.target.value);
                    setCropName("");
                  }}
                  placeholder="Select or enter person name"
                  autoComplete="off"
                  className="w-full rounded-lg border border-slate-300 p-3 text-lg text-slate-800 outline-none focus:border-[#2864B4]"
                />

                <datalist id="registered-persons">
                  {registeredPeople.map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>

                <p className="mt-2 text-sm text-slate-500">
                  Select a registered person or enter a new name manually.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-lg font-medium text-slate-700">
                  Select Crop
                </label>

                <select
                  required
                  value={cropName}
                  onChange={(e) => setCropName(e.target.value)}
                  disabled={!personName.trim() || filteredCrops.length === 0}
                  className="w-full rounded-lg border border-slate-300 bg-white p-3 text-lg text-slate-800 outline-none focus:border-[#2864B4] disabled:bg-slate-100"
                >
                  <option value="">
                    {personName.trim()
                      ? "Select your crop"
                      : "Enter Person Name first"}
                  </option>

                  {filteredCrops.map((crop) => (
                    <option key={crop.id} value={crop.crop_name}>
                      {crop.crop_name}
                    </option>
                  ))}
                </select>

                {personName.trim() && filteredCrops.length === 0 && (
                  <p className="mt-2 text-sm text-orange-600">
                    No crops registered under this person's name. Please
                    check the name or register a crop first.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-lg font-medium text-slate-700">
                  Fertilizer Name
                </label>
                <input
                  required
                  value={fertilizerName}
                  onChange={(e) => setFertilizerName(e.target.value)}
                  placeholder="Example: Urea, DAP, NPK"
                  className="w-full rounded-lg border border-slate-300 p-3 text-lg text-slate-800 outline-none focus:border-[#2864B4]"
                />
              </div>

              <div>
                <label className="mb-2 block text-lg font-medium text-slate-700">
                  Quantity Used (kg)
                </label>
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="Enter quantity in kg"
                  className="w-full rounded-lg border border-slate-300 p-3 text-lg text-slate-800 outline-none focus:border-[#2864B4]"
                />
              </div>

              <div>
                <label className="mb-2 block text-lg font-medium text-slate-700">
                  Total Cost (₹)
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={totalCost}
                  onChange={(e) => setTotalCost(e.target.value)}
                  placeholder="Enter total fertilizer cost"
                  className="w-full rounded-lg border border-slate-300 p-3 text-lg text-slate-800 outline-none focus:border-[#2864B4]"
                />
              </div>

              <div>
                <label className="mb-2 block text-lg font-medium text-slate-700">
                  Application Date
                </label>
                <input
                  required
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 p-3 text-lg text-slate-800 outline-none focus:border-[#2864B4]"
                />
              </div>

              <div>
                <label className="mb-2 block text-lg font-medium text-slate-700">
                  Remarks
                </label>
                <textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Enter additional details (optional)"
                  rows={3}
                  className="w-full rounded-lg border border-slate-300 p-3 text-lg text-slate-800 outline-none focus:border-[#2864B4]"
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#173B73] px-7 py-3 text-lg font-semibold text-white hover:bg-[#2864B4] disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Fertilizer Record"
                    : "Save Fertilizer Record"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={saving}
                    className="rounded-lg border border-slate-300 px-7 py-3 text-lg font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          )}
        </div>

        {/* Saved Records */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-2xl font-bold text-[#173B73]">
            Fertilizer Usage Records
          </h2>

          {loading ? (
            <p className="py-5 text-center text-lg text-slate-500">
              Loading records...
            </p>
          ) : records.length === 0 ? (
            <div className="py-10 text-center">
              <div className="mb-3 text-5xl">🧪</div>
              <p className="text-lg font-semibold text-slate-700">
                No fertilizer records available
              </p>
              <p className="mt-2 text-base text-slate-500">
                Your saved fertilizer records will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {records.map((record) => (
                <div
                  key={record.id}
                  className="rounded-xl border border-slate-200 p-5"
                >
                  <h3 className="text-xl font-bold text-[#173B73]">
                    {record.fertilizer_name}
                  </h3>

                  <div className="mt-4 space-y-3 text-lg text-slate-600">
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
                      <strong>Total Cost:</strong> ₹
                      {Number(record.total_cost || 0).toFixed(2)}
                    </p>

                    <p>
                      <strong>Date:</strong>{" "}
                      {String(record.application_date).slice(0, 10)}
                    </p>

                    {record.remarks && (
                      <p>
                        <strong>Remarks:</strong> {record.remarks}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      onClick={() => editRecord(record)}
                      className="rounded-lg bg-[#2864B4] px-5 py-2.5 text-base font-semibold text-white hover:bg-[#173B73]"
                    >
                      Edit Record
                    </button>

                    <button
                      onClick={() => {
                        setConfirmDeleteId(record.id);
                        setEditingId(null);
                      }}
                      disabled={deletingId === record.id}
                      className="rounded-lg border border-red-200 px-5 py-2.5 text-base font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      Delete Record
                    </button>
                  </div>

                  {confirmDeleteId === record.id && (
                    <div className="mt-4 rounded-lg border border-orange-200 bg-orange-50 p-4">
                      <p className="font-semibold text-orange-900">
                        Are you sure you want to delete this fertilizer record?
                      </p>

                      <div className="mt-3 flex gap-3">
                        <button
                          onClick={() => deleteRecord(record.id)}
                          disabled={deletingId === record.id}
                          className="rounded-lg bg-red-600 px-5 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          {deletingId === record.id ? "Deleting..." : "Delete"}
                        </button>

                        <button
                          onClick={() => setConfirmDeleteId(null)}
                          disabled={deletingId === record.id}
                          className="rounded-lg border border-slate-300 bg-white px-5 py-2 font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
