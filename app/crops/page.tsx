
"use client";

import { useState } from "react";
import Link from "next/link";

export default function AddCrop() {
  const [personName, setPersonName] = useState("");
  const [cropName, setCropName] = useState("");
  const [district, setDistrict] = useState("");
  const [area, setArea] = useState("");
  const [plantingDate, setPlantingDate] = useState("");
  const [stage, setStage] = useState("Seedling");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [loading, setLoading] = useState(false);

  function showNotification(text: string, type: "success" | "error") {
    setMessage(text);
    setMessageType(type);

    window.setTimeout(() => {
      setMessage("");
    }, 4000);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/crops", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          personName,
          cropName,
          district,
          area,
          plantingDate,
          stage,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to save crop");
      }

      showNotification("Crop added successfully!", "success");

      setPersonName("");
      setCropName("");
      setDistrict("");
      setArea("");
      setPlantingDate("");
      setStage("Seedling");
    } catch (error) {
      console.error("Error adding crop:", error);

      showNotification(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#EDF2F7] p-5 md:p-10">
      <div className="mx-auto max-w-3xl">

        {message && (
          <div
            role="alert"
            className={`fixed left-1/2 top-5 z-50 -translate-x-1/2 rounded-lg px-6 py-3 font-semibold text-white shadow-lg ${
              messageType === "success"
                ? "bg-green-600"
                : "bg-red-600"
            }`}
          >
            {message}
          </div>
        )}

        <Link
          href="/"
          className="mb-6 inline-block text-sm font-semibold text-[#2864B4] hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <h1 className="text-2xl font-bold text-[#173B73]">
            Add New Crop
          </h1>

          <p className="mb-7 mt-2 text-sm text-slate-500">
            Enter your crop details below.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Person Name
              </label>
              <input
                required
                type="text"
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
                placeholder="Enter Name"
                className="w-full rounded-lg border border-slate-300 p-3 text-slate-800 outline-none focus:border-[#2864B4]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Crop Name
              </label>
              <select
                required
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-800 outline-none focus:border-[#2864B4]"
              >
                <option value="">Select Crop</option>
                <option value="Paddy">Paddy</option>
                <option value="Maize">Maize</option>
                <option value="Cotton">Cotton</option>
                <option value="Chilli">Chilli</option>
                <option value="Tomato">Tomato</option>
                <option value="Turmeric">Turmeric</option>
                <option value="Groundnut">Groundnut</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                District
              </label>
              <input
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="Enter district name"
                className="w-full rounded-lg border border-slate-300 p-3 text-slate-800 outline-none focus:border-[#2864B4]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Land Area (Acres)
              </label>
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="Example: 2.5"
                className="w-full rounded-lg border border-slate-300 p-3 text-slate-800 outline-none focus:border-[#2864B4]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Planting Date
              </label>
              <input
                required
                type="date"
                value={plantingDate}
                onChange={(e) => setPlantingDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 p-3 text-slate-800 outline-none focus:border-[#2864B4]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Crop Stage
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-800 outline-none focus:border-[#2864B4]"
              >
                <option value="Seedling">Seedling</option>
                <option value="Vegetative">Vegetative</option>
                <option value="Flowering">Flowering</option>
                <option value="Harvesting">Harvesting</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-3 pt-3">
              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-[#173B73] px-6 py-3 font-semibold text-white hover:bg-[#2864B4] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Saving..." : "Save Crop"}
              </button>

              <Link
                href="/"
                className="rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
