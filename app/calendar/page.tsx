
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Crop = {
  id: string;
  crop_name: string;
};

type Activity = {
  id: string;
  person_name: string;
  activity_name: string;
  crop_name: string;
  activity_type: string;
  activity_date: string;
  notes: string | null;
};

export default function FarmCalendar() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);

  const [personName, setPersonName] = useState("");
  const [activityName, setActivityName] = useState("");
  const [cropName, setCropName] = useState("");
  const [activityType, setActivityType] = useState("");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Load crops and calendar activities from PostgreSQL
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const [cropResponse, calendarResponse] = await Promise.all([
          fetch("/api/crops", { cache: "no-store" }),
          fetch("/api/calendar", { cache: "no-store" }),
        ]);

        const cropData = await cropResponse.json();
        const calendarData = await calendarResponse.json();

        if (!cropResponse.ok || !cropData.success) {
          throw new Error("Unable to load crops");
        }

        if (!calendarResponse.ok || !calendarData.success) {
          throw new Error("Unable to load calendar activities");
        }

        setCrops(
          cropData.crops.map((crop: Crop) => ({
            id: String(crop.id),
            crop_name: crop.crop_name,
          }))
        );

        setActivities(calendarData.activities);
      } catch (err) {
        console.error(err);
        setError("Unable to load data. Please refresh the page.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  // Save activity to PostgreSQL
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      const response = await fetch("/api/calendar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          personName: personName.trim(),
          activityName,
          cropName,
          activityType,
          date,
          notes,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to save activity");
      }

      setActivities((previousActivities) =>
        [...previousActivities, data.activity].sort((a, b) =>
          String(a.activity_date).slice(0, 10).localeCompare(
            String(b.activity_date).slice(0, 10)
          )
        )
      );

      setPersonName("");
      setActivityName("");
      setCropName("");
      setActivityType("");
      setDate("");
      setNotes("");

      setMessage("Farm activity scheduled successfully!");
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to save activity. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  // Delete activity from PostgreSQL
  async function deleteActivity(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this activity?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");

      const response = await fetch("/api/calendar", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete activity");
      }

      setActivities((previousActivities) =>
        previousActivities.filter(
          (activity) => String(activity.id) !== id
        )
      );
    } catch (err) {
      console.error(err);
      setError("Failed to delete activity. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  const sortedActivities = [...activities].sort((a, b) =>
    String(a.activity_date).slice(0, 10).localeCompare(
      String(b.activity_date).slice(0, 10)
    )
  );

  return (
    <main className="min-h-screen bg-[#EDF2F7] p-5 md:p-10">
      <div className="mx-auto max-w-6xl">

        <Link
          href="/"
          className="mb-6 inline-block text-lg font-semibold text-[#2864B4] hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <div className="mb-8">
          <h1 className="text-4xl font-bold text-[#173B73]">
            Farm Calendar
          </h1>
          <p className="mt-2 text-lg text-slate-500">
            Schedule and manage your agricultural activities.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-red-50 p-4 text-base font-medium text-red-700">
            {error}
          </div>
        )}

        <div className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-2xl font-bold text-[#173B73]">
            Schedule New Activity
          </h2>

          {message && (
            <div className="mb-5 rounded-lg bg-green-50 p-4 text-base font-medium text-green-700">
              {message}
            </div>
          )}

          {loading ? (
            <p className="py-5 text-lg text-slate-500">
              Loading crops...
            </p>
          ) : crops.length === 0 ? (
            <div className="rounded-lg bg-amber-50 p-4 text-base text-amber-800">
              Please add a crop first before scheduling an activity.
              <Link href="/crops" className="ml-2 font-bold underline">
                Add Crop
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">

              <div>
                <label className="mb-2 block text-lg font-medium text-slate-700">
                  Person Name
                </label>
                <input
                  required
                  value={personName}
                  onChange={(e) => setPersonName(e.target.value)}
                  placeholder="Enter Name"
                  className="w-full rounded-lg border border-slate-300 p-3 text-lg text-slate-800 outline-none focus:border-[#2864B4]"
                />
              </div>

              <div>
                <label className="mb-2 block text-lg font-medium text-slate-700">
                  Activity Name
                </label>
                <input
                  required
                  value={activityName}
                  onChange={(e) => setActivityName(e.target.value)}
                  placeholder="Example: Apply fertilizer"
                  className="w-full rounded-lg border border-slate-300 p-3 text-lg text-slate-800 outline-none focus:border-[#2864B4]"
                />
              </div>

              <div>
                <label className="mb-2 block text-lg font-medium text-slate-700">
                  Select Crop
                </label>
                <select
                  required
                  value={cropName}
                  onChange={(e) => setCropName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white p-3 text-lg text-slate-800 outline-none focus:border-[#2864B4]"
                >
                  <option value="">Select your crop</option>
                  {crops.map((crop) => (
                    <option key={crop.id} value={crop.crop_name}>
                      {crop.crop_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-lg font-medium text-slate-700">
                  Activity Type
                </label>
                <select
                  required
                  value={activityType}
                  onChange={(e) => setActivityType(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white p-3 text-lg text-slate-800 outline-none focus:border-[#2864B4]"
                >
                  <option value="">Select activity type</option>
                  <option value="Fertilizer">Fertilizer</option>
                  <option value="Spraying">Spraying</option>
                  <option value="Irrigation">Irrigation</option>
                  <option value="Weeding">Weeding</option>
                  <option value="Harvesting">Harvesting</option>
                  <option value="Inspection">Crop Inspection</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-lg font-medium text-slate-700">
                  Activity Date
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
                  Notes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Enter activity details (optional)"
                  rows={3}
                  className="w-full rounded-lg border border-slate-300 p-3 text-lg text-slate-800 outline-none focus:border-[#2864B4]"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#173B73] px-7 py-3 text-lg font-semibold text-white hover:bg-[#2864B4] disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Activity"}
              </button>

            </form>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-2xl font-bold text-[#173B73]">
            Scheduled Farm Activities
          </h2>

          {loading ? (
            <p className="py-5 text-center text-lg text-slate-500">
              Loading activities...
            </p>
          ) : sortedActivities.length === 0 ? (
            <div className="py-10 text-center">
              <div className="mb-3 text-5xl">📅</div>
              <p className="text-lg font-semibold text-slate-700">
                No activities scheduled yet
              </p>
              <p className="mt-2 text-base text-slate-500">
                Your scheduled activities will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {sortedActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="rounded-xl border border-slate-200 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-xl font-bold text-[#173B73]">
                      {activity.activity_name}
                    </h3>

                    <span className="rounded-full bg-blue-50 px-4 py-2 text-base font-semibold text-[#173B73]">
                      {activity.activity_type}
                    </span>
                  </div>

                  <div className="mt-4 space-y-3 text-lg text-slate-600">
                    <p>
                      <strong>Person Name:</strong>{" "}
                      {activity.person_name || "Not available"}
                    </p>
                    <p>
                      <strong>Crop:</strong> {activity.crop_name}
                    </p>
                    <p>
                      <strong>Date:</strong>{" "}
                      {String(activity.activity_date).slice(0, 10)}
                    </p>
                    {activity.notes && (
                      <p>
                        <strong>Notes:</strong> {activity.notes}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => deleteActivity(String(activity.id))}
                    disabled={deletingId === String(activity.id)}
                    className="mt-5 rounded-lg border border-red-200 px-5 py-2.5 text-base font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    {deletingId === String(activity.id)
                      ? "Deleting..."
                      : "Delete Activity"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </main>
  );
}
