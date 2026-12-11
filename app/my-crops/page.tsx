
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

type Notification = {
  type: "success" | "error" | "warning";
  message: string;
};

export default function MyCrops() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);
  const [notification, setNotification] = useState<Notification | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<
    string | number | null
  >(null);

  const [personName, setPersonName] = useState("");
  const [cropName, setCropName] = useState("");
  const [district, setDistrict] = useState("");
  const [area, setArea] = useState("");
  const [plantingDate, setPlantingDate] = useState("");
  const [stage, setStage] = useState("");

  // Search
  const [searchTerm, setSearchTerm] = useState("");

  function showMessage(type: Notification["type"], message: string) {
    setNotification({ type, message });

    window.setTimeout(() => {
      setNotification((current) =>
        current?.message === message && current?.type === type
          ? null
          : current
      );
    }, 4000);
  }

  // GET: Fetch all saved crops
  async function fetchCrops() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/crops", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success || !Array.isArray(data.crops)) {
        throw new Error(
          data.message || "Invalid crops response. Please try again."
        );
      }

      setCrops(data.crops);
    } catch (err) {
      console.error("Error fetching crops:", err);
      setCrops([]);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load crops. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCrops();
  }, []);

  // Filter crops by crop name or person name
  const filteredCrops = crops.filter((crop) => {
    const search = searchTerm.trim().toLowerCase();

    return (
      crop.crop_name?.toLowerCase().includes(search) ||
      crop.person_name?.toLowerCase().includes(search)
    );
  });

  // Edit: Load selected crop details
  function handleEdit(crop: Crop) {
    setEditingId(crop.id);
    setPersonName(crop.person_name || "");
    setCropName(crop.crop_name || "");
    setDistrict(crop.district || "");
    setArea(String(crop.area ?? ""));
    setPlantingDate(
      crop.planting_date ? String(crop.planting_date).slice(0, 10) : ""
    );
    setStage(crop.stage || "");
    setNotification(null);
  }

  // Cancel editing
  function cancelEdit() {
    setEditingId(null);
    setPersonName("");
    setCropName("");
    setDistrict("");
    setArea("");
    setPlantingDate("");
    setStage("");
  }

  // PUT: Update crop details
  async function handleUpdate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      !personName.trim() ||
      !cropName.trim() ||
      !district.trim() ||
      !area ||
      Number(area) <= 0 ||
      !plantingDate ||
      !stage.trim()
    ) {
      showMessage("warning", "Please fill in all fields correctly.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch("/api/crops", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: editingId,
          personName,
          cropName,
          district,
          area,
          plantingDate,
          stage,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success || !data.crop) {
        throw new Error(data.message || "Unable to update crop");
      }

      setCrops((previousCrops) =>
        previousCrops.map((crop) =>
          crop.id === editingId ? data.crop : crop
        )
      );

      cancelEdit();
      showMessage("success", "Crop updated successfully!");
    } catch (err) {
      showMessage(
        "error",
        err instanceof Error ? err.message : "Failed to update crop."
      );
    } finally {
      setSaving(false);
    }
  }

  // DELETE: Remove selected crop
  async function handleDelete(id: string | number) {
    try {
      setDeletingId(id);

      const response = await fetch("/api/crops", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete crop");
      }

      setCrops((previousCrops) =>
        previousCrops.filter((crop) => crop.id !== id)
      );

      setShowDeleteConfirm(null);
      showMessage("success", "Crop deleted successfully!");
    } catch (err) {
      setShowDeleteConfirm(null);
      showMessage(
        "error",
        err instanceof Error ? err.message : "Failed to delete crop."
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#EDF2F7] p-6 md:p-10">
      <div className="mx-auto max-w-6xl">
        {/* Notification */}
        {notification && (
          <div
            role="alert"
            className={`fixed left-1/2 top-5 z-50 -translate-x-1/2 rounded-lg px-6 py-3 font-semibold text-white shadow-lg ${
              notification.type === "success"
                ? "bg-green-600"
                : notification.type === "error"
                ? "bg-red-600"
                : "bg-orange-500"
            }`}
          >
            {notification.message}
          </div>
        )}

        {/* Page Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-[#173B73]">
              My Crops
            </h1>
            <p className="mt-2 text-lg text-gray-600">
              View and manage your saved crops
            </p>
          </div>

          <div className="flex gap-3">
            <Link
              href="/"
              className="rounded-lg border border-[#173B73] px-5 py-3 text-lg font-semibold text-[#173B73] hover:bg-blue-50"
            >
              Dashboard
            </Link>

            <Link
              href="/crops"
              className="rounded-lg bg-[#173B73] px-5 py-3 text-lg font-semibold text-white hover:bg-[#2864B4]"
            >
              + Add Crop
            </Link>
          </div>
        </div>

        {/* Total Crops */}
        <div className="mb-8 rounded-xl bg-white p-6 shadow-sm">
          <p className="text-lg text-gray-500">Total Saved Crops</p>
          <h2 className="mt-2 text-4xl font-bold text-[#173B73]">
            {crops.length}
          </h2>
        </div>

        {/* Search Crops */}
        {!loading && !error && crops.length > 0 && (
          <div className="mb-8 rounded-xl bg-white p-6 shadow-sm">
            <label className="mb-3 block text-lg font-semibold text-[#173B73]">
              Search Crops
            </label>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by crop name or person name..."
                className="w-full rounded-lg border border-gray-300 p-3 text-gray-800 outline-none focus:border-[#173B73] focus:ring-2 focus:ring-blue-100"
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="rounded-lg border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Clear Search
                </button>
              )}
            </div>

            <p className="mt-3 text-sm text-gray-500">
              Showing {filteredCrops.length} of {crops.length} crops
            </p>
          </div>
        )}

        {/* Edit Crop Form */}
        {editingId !== null && (
          <div className="mb-8 rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-6 text-2xl font-bold text-[#173B73]">
              Edit Crop Details
            </h2>

            <form
              onSubmit={handleUpdate}
              className="grid grid-cols-1 gap-5 md:grid-cols-2"
            >
              <div>
                <label className="mb-2 block font-semibold text-gray-700">
                  Person Name
                </label>
                <input
                  value={personName}
                  onChange={(e) => setPersonName(e.target.value)}
                  placeholder="Enter Name"
                  className="w-full rounded-lg border p-3 text-gray-800"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold text-gray-700">
                  Crop Name
                </label>
                <input
                  value={cropName}
                  onChange={(e) => setCropName(e.target.value)}
                  className="w-full rounded-lg border p-3 text-gray-800"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold text-gray-700">
                  District
                </label>
                <input
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full rounded-lg border p-3 text-gray-800"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold text-gray-700">
                  Area (acres)
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full rounded-lg border p-3 text-gray-800"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold text-gray-700">
                  Planting Date
                </label>
                <input
                  type="date"
                  value={plantingDate}
                  onChange={(e) => setPlantingDate(e.target.value)}
                  className="w-full rounded-lg border p-3 text-gray-800"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold text-gray-700">
                  Crop Stage
                </label>
                <input
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                  className="w-full rounded-lg border p-3 text-gray-800"
                  required
                />
              </div>

              <div className="flex flex-wrap gap-3 md:col-span-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#173B73] px-6 py-3 font-semibold text-white hover:bg-[#2864B4] disabled:opacity-50"
                >
                  {saving ? "Updating..." : "Update Crop"}
                </button>

                <button
                  type="button"
                  onClick={cancelEdit}
                  disabled={saving}
                  className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="rounded-xl bg-white p-10 text-center text-lg text-gray-600">
            Loading your crops...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl bg-white p-10 text-center">
            <p className="text-lg text-red-600">{error}</p>
            <button
              onClick={fetchCrops}
              className="mt-4 rounded-lg bg-[#173B73] px-5 py-3 text-white"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && crops.length === 0 && (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <h2 className="text-2xl font-bold text-[#173B73]">
              No Crops Added Yet
            </h2>
            <p className="mt-3 text-lg text-gray-600">
              Start by adding your first crop.
            </p>
            <Link
              href="/crops"
              className="mt-6 inline-block rounded-lg bg-[#173B73] px-6 py-3 text-lg font-semibold text-white hover:bg-[#2864B4]"
            >
              Add Your First Crop
            </Link>
          </div>
        )}

        {/* No Search Results */}
        {!loading &&
          !error &&
          crops.length > 0 &&
          filteredCrops.length === 0 && (
            <div className="rounded-xl bg-white p-10 text-center shadow-sm">
              <h2 className="text-2xl font-bold text-[#173B73]">
                No Matching Crops Found
              </h2>
              <p className="mt-3 text-lg text-gray-600">
                Try searching with a different crop name or person name.
              </p>
            </div>
          )}

        {/* Crop Cards */}
        {!loading && !error && filteredCrops.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredCrops.map((crop) => (
              <div
                key={crop.id}
                className="rounded-xl bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-[#173B73]">
                    {crop.stage}
                  </span>
                  <span className="text-sm text-gray-400">
                    ID: {crop.id}
                  </span>
                </div>

                <h2 className="text-2xl font-bold text-[#173B73]">
                  {crop.crop_name}
                </h2>

                <div className="mt-5 space-y-3 text-lg text-gray-600">
                  <p>
                    <span className="font-semibold text-gray-800">
                      Person Name:
                    </span>{" "}
                    {crop.person_name || "Not available"}
                  </p>

                  <p>
                    <span className="font-semibold text-gray-800">
                      District:
                    </span>{" "}
                    {crop.district}
                  </p>

                  <p>
                    <span className="font-semibold text-gray-800">
                      Area:
                    </span>{" "}
                    {crop.area} acres
                  </p>

                  <p>
                    <span className="font-semibold text-gray-800">
                      Planting Date:
                    </span>{" "}
                    {new Date(crop.planting_date).toLocaleDateString("en-IN")}
                  </p>
                </div>

                {/* Edit and Delete Buttons */}
                <div className="mt-6 flex gap-3">
                  <button
                    onClick={() => handleEdit(crop)}
                    className="flex-1 rounded-lg bg-blue-50 px-4 py-3 font-semibold text-[#173B73] hover:bg-blue-100"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => setShowDeleteConfirm(crop.id)}
                    disabled={deletingId === crop.id}
                    className="flex-1 rounded-lg bg-red-50 px-4 py-3 font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>

                {/* Delete Confirmation */}
                {showDeleteConfirm === crop.id && (
                  <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4">
                    <p className="font-semibold text-gray-800">
                      Are you sure you want to delete this crop?
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      This action cannot be undone.
                    </p>

                    <div className="mt-3 flex gap-3">
                      <button
                        onClick={() => handleDelete(crop.id)}
                        disabled={deletingId === crop.id}
                        className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        {deletingId === crop.id ? "Deleting..." : "Yes, Delete"}
                      </button>

                      <button
                        onClick={() => setShowDeleteConfirm(null)}
                        disabled={deletingId === crop.id}
                        className="rounded-lg border border-gray-300 bg-white px-4 py-2 font-semibold text-gray-700"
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
    </main>
  );
}
