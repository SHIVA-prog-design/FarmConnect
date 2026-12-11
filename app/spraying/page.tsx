
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type Crop = {
  id: string | number;
  crop_name: string;
  person_name: string;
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
  total_cost: string | number;
};

export default function Spraying() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [records, setRecords] = useState<SprayingRecord[]>([]);

  const [personName, setPersonName] = useState("");
  const [cropName, setCropName] = useState("");
  const [chemicalName, setChemicalName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [quantityUnit, setQuantityUnit] = useState("ml");
  const [date, setDate] = useState("");
  const [purpose, setPurpose] = useState("");
  const [remarks, setRemarks] = useState("");
  const [totalCost, setTotalCost] = useState("");

  const [editingId, setEditingId] = useState<string | number | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | number | null>(null);

  const [notification, setNotification] = useState<{
    text: string;
    type: "success" | "error" | "warning";
  } | null>(null);

  const notificationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  // Reset form and exit edit mode
  function resetForm() {
    setPersonName("");
    setCropName("");
    setChemicalName("");
    setQuantity("");
    setQuantityUnit("ml");
    setDate("");
    setPurpose("");
    setRemarks("");
    setTotalCost("");
    setEditingId(null);
  }

  // Load crops and spraying records
  async function loadData() {
    try {
      setLoading(true);

      const [cropResponse, sprayingResponse] = await Promise.all([
        fetch("/api/crops", { cache: "no-store" }),
        fetch("/api/spraying", { cache: "no-store" }),
      ]);

      const [cropData, sprayingData] = await Promise.all([
        cropResponse.json(),
        sprayingResponse.json(),
      ]);

      if (!cropResponse.ok || !cropData.success) {
        throw new Error("Unable to load crops");
      }

      if (!sprayingResponse.ok || !sprayingData.success) {
        throw new Error("Unable to load spraying records");
      }

      setCrops(
        (cropData.crops || []).map((crop: any) => ({
          id: crop.id,
          crop_name: crop.crop_name,
          person_name: crop.person_name ?? "",
        }))
      );

      setRecords(
        (sprayingData.records || []).map((record: any) => ({
          ...record,
          person_name: record.person_name ?? "",
          total_cost: record.total_cost ?? 0,
        }))
      );
    } catch (err) {
      console.error("Loading spraying data error:", err);
      showNotification(
        "Unable to load data. Please refresh the page.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // Get unique registered person names
  const registeredPeople = Array.from(
    new Set(
      crops
        .map((crop) => crop.person_name?.trim())
        .filter((name): name is string => Boolean(name))
    )
  ).sort((a, b) => a.localeCompare(b));

  // Filter crops according to entered person's name
  const filteredCrops = crops.filter(
    (crop) =>
      crop.person_name.trim().toLowerCase() ===
      personName.trim().toLowerCase()
  );

  // Edit spraying record
  function editRecord(record: SprayingRecord) {
    setEditingId(record.id);

    setPersonName(record.person_name || "");
    setCropName(record.crop_name || "");
    setChemicalName(record.chemical_name || "");
    setQuantity(String(record.quantity ?? ""));
    setQuantityUnit(record.quantity_unit || "ml");
    setDate(String(record.spraying_date).slice(0, 10));
    setPurpose(record.purpose || "");
    setRemarks(record.remarks || "");
    setTotalCost(String(record.total_cost ?? 0));

    setConfirmDeleteId(null);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });

    showNotification("You can now edit this spraying record.", "warning");
  }

  // Add or update spraying record
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (
      !personName.trim() ||
      !cropName ||
      !chemicalName.trim() ||
      !quantity ||
      !quantityUnit ||
      !date ||
      !purpose ||
      totalCost === ""
    ) {
      showNotification("Please fill in all required fields.", "warning");
      return;
    }

    if (!Number.isFinite(Number(quantity)) || Number(quantity) <= 0) {
      showNotification("Enter a valid spraying quantity.", "warning");
      return;
    }

    if (
      !Number.isFinite(Number(totalCost)) ||
      Number(totalCost) < 0
    ) {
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

      const isEditing = editingId !== null;

      const response = await fetch("/api/spraying", {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...(isEditing ? { id: editingId } : {}),
          personName: personName.trim(),
          cropName,
          chemicalName: chemicalName.trim(),
          quantity: Number(quantity),
          quantityUnit,
          date,
          purpose,
          remarks,
          totalCost: Number(totalCost),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            (isEditing
              ? "Unable to update spraying record"
              : "Unable to save spraying record")
        );
      }

      resetForm();

      showNotification(
        isEditing
          ? "Spraying record updated successfully!"
          : "Spraying record saved successfully!",
        "success"
      );

      await loadData();
    } catch (err) {
      console.error("Saving spraying record error:", err);

      showNotification(
        err instanceof Error
          ? err.message
          : "Unable to save spraying record.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  // Delete spraying record
  async function deleteRecord(id: string | number) {
    try {
      setDeletingId(id);

      const response = await fetch("/api/spraying", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete record");
      }

      setRecords((previous) =>
        previous.filter((record) => record.id !== id)
      );

      if (editingId === id) {
        resetForm();
      }

      setConfirmDeleteId(null);

      showNotification(
        "Spraying record deleted successfully!",
        "success"
      );
    } catch (err) {
      console.error("Deleting spraying record error:", err);

      showNotification(
        err instanceof Error
          ? err.message
          : "Unable to delete record.",
        "error"
      );
    } finally {
      setDeletingId(null);
    }
  }

  function formatDate(dateValue: string) {
    return String(dateValue).slice(0, 10);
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
            Spraying Records
          </h1>
          <p className="mt-2 text-lg text-slate-500">
            Record and manage pesticide and crop spraying activities.
          </p>
        </div>

        {/* Add / Edit Spraying Record */}
        <div className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-2xl font-bold text-[#173B73]">
            {editingId !== null
              ? "Edit Spraying Record"
              : "Add Spraying Record"}
          </h2>

          {loading ? (
            <p className="text-lg text-slate-500">Loading crops...</p>
          ) : crops.length === 0 ? (
            <div className="rounded-lg bg-amber-50 p-4 text-base text-amber-800">
              Please add a crop first before creating a spraying record.
              <Link href="/crops" className="ml-2 font-bold underline">
                Add Crop
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Person Name */}
              <div>
                <label
                  htmlFor="spraying-person-name"
                  className="mb-2 block text-lg font-medium text-slate-700"
                >
                  Person Name
                </label>

                <input
                  id="spraying-person-name"
                  required
                  type="text"
                  list="spraying-registered-persons"
                  value={personName}
                  onChange={(e) => {
                    setPersonName(e.target.value);
                    setCropName("");
                  }}
                  placeholder="Select or enter person name"
                  autoComplete="off"
                  className="w-full rounded-lg border border-slate-300 p-3 text-lg text-slate-800 outline-none focus:border-[#2864B4]"
                />

                <datalist id="spraying-registered-persons">
                  {registeredPeople.map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>

                <p className="mt-2 text-sm text-slate-500">
                  Select a registered person or enter a new name manually.
                </p>
              </div>

              {/* Person-wise Crop Selection */}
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

              {/* Chemical Name */}
              <div>
                <label className="mb-2 block text-lg font-medium text-slate-700">
                  Pesticide / Chemical Name
                </label>

                <input
                  required
                  value={chemicalName}
                  onChange={(e) => setChemicalName(e.target.value)}
                  placeholder="Enter pesticide or chemical name"
                  className="w-full rounded-lg border border-slate-300 p-3 text-lg text-slate-800 outline-none focus:border-[#2864B4]"
                />
              </div>

              {/* Quantity */}
              <div>
                <label className="mb-2 block text-lg font-medium text-slate-700">
                  Quantity Used
                </label>

                <div className="flex gap-3">
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="Enter quantity"
                    className="w-full rounded-lg border border-slate-300 p-3 text-lg text-slate-800 outline-none focus:border-[#2864B4]"
                  />

                  <select
                    value={quantityUnit}
                    onChange={(e) => setQuantityUnit(e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white p-3 text-lg text-slate-800"
                  >
                    <option value="ml">ml</option>
                    <option value="L">L</option>
                    <option value="g">g</option>
                    <option value="kg">kg</option>
                  </select>
                </div>

                <p className="mt-1 text-base text-slate-500">
                  Enter the quantity and unit as specified on the product label.
                </p>
              </div>

              {/* Total Cost */}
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
                  placeholder="Enter total spraying cost"
                  className="w-full rounded-lg border border-slate-300 p-3 text-lg text-slate-800 outline-none focus:border-[#2864B4]"
                />

                <p className="mt-1 text-sm text-slate-500">
                  Enter the total amount spent on this spraying activity.
                </p>
              </div>

              {/* Date */}
              <div>
                <label className="mb-2 block text-lg font-medium text-slate-700">
                  Spraying Date
                </label>

                <input
                  required
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 p-3 text-lg text-slate-800 outline-none focus:border-[#2864B4]"
                />
              </div>

              {/* Purpose */}
              <div>
                <label className="mb-2 block text-lg font-medium text-slate-700">
                  Purpose of Spraying
                </label>

                <select
                  required
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white p-3 text-lg text-slate-800 outline-none focus:border-[#2864B4]"
                >
                  <option value="">Select purpose</option>
                  <option value="Pest Control">Pest Control</option>
                  <option value="Disease Control">Disease Control</option>
                  <option value="Weed Control">Weed Control</option>
                  <option value="Preventive Spraying">Preventive Spraying</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Remarks */}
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

              {/* Submit and Cancel Buttons */}
              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#173B73] px-7 py-3 text-lg font-semibold text-white hover:bg-[#2864B4] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? editingId !== null
                      ? "Updating..."
                      : "Saving..."
                    : editingId !== null
                    ? "Update Spraying Record"
                    : "Save Spraying Record"}
                </button>

                {editingId !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      showNotification(
                        "Editing cancelled.",
                        "warning"
                      );
                    }}
                    disabled={saving}
                    className="rounded-lg border border-slate-300 bg-white px-7 py-3 text-lg font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          )}
        </div>

        {/* Spraying History */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-2xl font-bold text-[#173B73]">
            Spraying History
          </h2>

          {loading ? (
            <p className="py-8 text-center text-lg text-slate-500">
              Loading spraying records...
            </p>
          ) : records.length === 0 ? (
            <div className="py-10 text-center">
              <div className="mb-3 text-5xl">💨</div>

              <p className="text-lg font-semibold text-slate-700">
                No spraying records available
              </p>

              <p className="mt-2 text-base text-slate-500">
                Your saved spraying records will appear here.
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
                    {record.chemical_name}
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
                      <strong>Quantity:</strong> {record.quantity}{" "}
                      {record.quantity_unit}
                    </p>

                    <p>
                      <strong>Total Cost:</strong> ₹
                      {Number(record.total_cost || 0).toFixed(2)}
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

                  {/* Edit and Delete Buttons */}
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => editRecord(record)}
                      disabled={saving || deletingId !== null}
                      className="rounded-lg bg-blue-600 px-5 py-2.5 text-base font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Edit Record
                    </button>

                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(record.id)}
                      disabled={deletingId === record.id || saving}
                      className="rounded-lg border border-red-200 px-5 py-2.5 text-base font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      Delete Record
                    </button>
                  </div>

                  {/* Delete Confirmation */}
                  {confirmDeleteId === record.id && (
                    <div className="mt-4 rounded-lg border border-orange-200 bg-orange-50 p-4">
                      <p className="font-semibold text-orange-900">
                        Are you sure you want to delete this spraying record?
                      </p>

                      <div className="mt-3 flex gap-3">
                        <button
                          type="button"
                          onClick={() => deleteRecord(record.id)}
                          disabled={deletingId === record.id}
                          className="rounded-lg bg-red-600 px-5 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          {deletingId === record.id ? "Deleting..." : "Delete"}
                        </button>

                        <button
                          type="button"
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
