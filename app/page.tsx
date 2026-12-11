
"use client";

import { useEffect, useState } from "react";

type Crop = {
  id: number | string;
  crop_name: string;
  district?: string;
  area?: number | string;
  stage?: string;
  planting_date?: string;
};

type Fertilizer = {
  id: number | string;
  crop_name: string;
  fertilizer_name: string;
  quantity: number | string;
  application_date: string;
  total_cost?: number | string;
};

type Spraying = {
  id: number | string;
  crop_name: string;
  chemical_name: string;
  quantity: number | string;
  quantity_unit?: string;
  spraying_date: string;
  purpose?: string;
  total_cost?: number | string;
};

type Activity = {
  id: number | string;
  activity_name: string;
  crop_name: string;
  activity_type?: string;
  activity_date: string;
  notes?: string;
};

type Expense = {
  id: number | string;
  crop_name: string;
  person_name?: string;
  amount: number | string;
  expense_date: string;
  expense_category?: string;
};

type Income = {
  id: number | string;
  crop_name: string;
  person_name?: string;
  amount: number | string;
  income_date: string;
  income_source?: string;
};

type MonthlyData = {
  label: string;
  income: number;
  expenses: number;
};

const menuItems = [
  { icon: "▦", name: "Dashboard", href: "/", active: true },
  { icon: "🌱", name: "My Crops", href: "/my-crops" },
  { icon: "🧪", name: "Fertilizer Management", href: "/fertilizers" },
  { icon: "💨", name: "Spraying Records", href: "/spraying" },
  { icon: "📅", name: "Farm Calendar", href: "/calendar" },
  { icon: "📊", name: "Reports", href: "/reports" },
];

function parseDate(date?: string) {
  if (!date) return new Date(0);

  const value = String(date).slice(0, 10);
  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) return new Date(date);

  return new Date(year, month - 1, day);
}

function formatDate(date?: string) {
  if (!date) return "Date unavailable";

  return parseDate(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function toNumber(value?: number | string) {
  const result = Number(value ?? 0);
  return Number.isFinite(result) ? result : 0;
}

function formatCurrency(value: number) {
  return value.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });
}

export default function Dashboard() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [fertilizers, setFertilizers] = useState<Fertilizer[]>([]);
  const [spraying, setSpraying] = useState<Spraying[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [incomes, setIncomes] = useState<Income[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [today, setToday] = useState<Date | null>(null);
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);

  // Set today's date after the component mounts
  useEffect(() => {
    const currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);
    setToday(currentDate);
  }, []);

  // Load dashboard data
  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const [
          cropRes,
          fertilizerRes,
          sprayingRes,
          calendarRes,
          expenseRes,
          incomeRes,
        ] = await Promise.all([
          fetch("/api/crops"),
          fetch("/api/fertilizers"),
          fetch("/api/spraying"),
          fetch("/api/calendar"),
          fetch("/api/crop-expenses"),
          fetch("/api/crop-income"),
        ]);

        if (
          !cropRes.ok ||
          !fertilizerRes.ok ||
          !sprayingRes.ok ||
          !calendarRes.ok ||
          !expenseRes.ok ||
          !incomeRes.ok
        ) {
          throw new Error("Unable to load dashboard data.");
        }

        const [
          cropData,
          fertilizerData,
          sprayingData,
          calendarData,
          expenseData,
          incomeData,
        ] = await Promise.all([
          cropRes.json(),
          fertilizerRes.json(),
          sprayingRes.json(),
          calendarRes.json(),
          expenseRes.json(),
          incomeRes.json(),
        ]);

        setCrops(Array.isArray(cropData.crops) ? cropData.crops : []);

        setFertilizers(
          Array.isArray(fertilizerData.records)
            ? fertilizerData.records
            : []
        );

        setSpraying(
          Array.isArray(sprayingData.records)
            ? sprayingData.records
            : []
        );

        setActivities(
          Array.isArray(calendarData.activities)
            ? calendarData.activities
            : []
        );

        setExpenses(
          Array.isArray(expenseData.records)
            ? expenseData.records
            : []
        );

        setIncomes(
          Array.isArray(incomeData.records)
            ? incomeData.records
            : []
        );
      } catch (err) {
        console.error("Dashboard loading error:", err);

        setError(
          "Unable to load some dashboard data. Please refresh the page."
        );
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  // Calculate monthly financial data after mounting and whenever records change
  useEffect(() => {
    const data = Array.from({ length: 6 }, (_, index) => {
      const date = new Date();

      date.setDate(1);
      date.setMonth(date.getMonth() - (5 - index));

      const year = date.getFullYear();
      const month = date.getMonth();

      const monthLabel = date.toLocaleDateString("en-IN", {
        month: "short",
        year: "2-digit",
      });

      const isSameMonth = (value?: string) => {
        const recordDate = parseDate(value);

        return (
          recordDate.getFullYear() === year &&
          recordDate.getMonth() === month
        );
      };

      const incomeTotal = incomes
        .filter((item) => isSameMonth(item.income_date))
        .reduce((sum, item) => sum + toNumber(item.amount), 0);

      const fertilizerTotal = fertilizers
        .filter((item) => isSameMonth(item.application_date))
        .reduce((sum, item) => sum + toNumber(item.total_cost), 0);

      const sprayingTotal = spraying
        .filter((item) => isSameMonth(item.spraying_date))
        .reduce((sum, item) => sum + toNumber(item.total_cost), 0);

      const otherExpenseTotal = expenses
        .filter((item) => isSameMonth(item.expense_date))
        .reduce((sum, item) => sum + toNumber(item.amount), 0);

      return {
        label: monthLabel,
        income: incomeTotal,
        expenses:
          fertilizerTotal + sprayingTotal + otherExpenseTotal,
      };
    });

    setMonthlyData(data);
  }, [incomes, fertilizers, spraying, expenses]);

  // Upcoming activities
  const upcomingActivities = today
    ? activities
        .filter(
          (activity) =>
            parseDate(activity.activity_date) >= today
        )
        .sort(
          (a, b) =>
            parseDate(a.activity_date).getTime() -
            parseDate(b.activity_date).getTime()
        )
    : [];

  // Recent records
  const recentRecords = [
    ...fertilizers.map((item) => ({
      id: `f-${item.id}`,
      name: item.fertilizer_name,
      crop: item.crop_name,
      type: "Fertilizer",
      date: item.application_date,
      icon: "🧪",
    })),

    ...spraying.map((item) => ({
      id: `s-${item.id}`,
      name: item.chemical_name,
      crop: item.crop_name,
      type: "Spraying",
      date: item.spraying_date,
      icon: "💨",
    })),

    ...activities.map((item) => ({
      id: `a-${item.id}`,
      name: item.activity_name,
      crop: item.crop_name,
      type: "Farm Activity",
      date: item.activity_date,
      icon: "📅",
    })),
  ]
    .sort(
      (a, b) =>
        parseDate(b.date).getTime() -
        parseDate(a.date).getTime()
    )
    .slice(0, 5);

  // Farm overview statistics
  const stats = [
    {
      title: "Total Crops",
      value: crops.length,
      icon: "🌱",
      color: "bg-blue-50",
    },
    {
      title: "Fertilizer Records",
      value: fertilizers.length,
      icon: "🧪",
      color: "bg-indigo-50",
    },
    {
      title: "Spraying Records",
      value: spraying.length,
      icon: "💨",
      color: "bg-sky-50",
    },
    {
      title: "Upcoming Activities",
      value: upcomingActivities.length,
      icon: "📅",
      color: "bg-violet-50",
    },
  ];

  // Crop distribution chart data
  const cropCounts = crops.reduce((result, crop) => {
    const name = crop.crop_name?.trim() || "Other";

    result[name] = (result[name] || 0) + 1;

    return result;
  }, {} as Record<string, number>);

  const cropChartData = Object.entries(cropCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const maxCropCount = Math.max(
    1,
    ...cropChartData.map((item) => item.count)
  );

  // Financial totals
  const totalIncome = incomes.reduce(
    (sum, item) => sum + toNumber(item.amount),
    0
  );

  const totalFertilizerCost = fertilizers.reduce(
    (sum, item) => sum + toNumber(item.total_cost),
    0
  );

  const totalSprayingCost = spraying.reduce(
    (sum, item) => sum + toNumber(item.total_cost),
    0
  );

  const totalOtherExpenses = expenses.reduce(
    (sum, item) => sum + toNumber(item.amount),
    0
  );

  const totalExpenses =
    totalFertilizerCost +
    totalSprayingCost +
    totalOtherExpenses;

  const totalProfit = totalIncome - totalExpenses;

  // Pie chart totals for the last six months
  const monthlyIncome = monthlyData.reduce(
    (sum, item) => sum + item.income,
    0
  );

  const monthlyExpenses = monthlyData.reduce(
    (sum, item) => sum + item.expenses,
    0
  );

  const monthlyTotal = monthlyIncome + monthlyExpenses;

  const incomePercentage =
    monthlyTotal > 0
      ? (monthlyIncome / monthlyTotal) * 100
      : 0;

  const expensePercentage =
    monthlyTotal > 0
      ? (monthlyExpenses / monthlyTotal) * 100
      : 0;

  return (
    <div className="min-h-screen bg-[#EDF2F7] text-slate-800 md:flex">
      {/* Sidebar */}
      <aside className="w-full bg-[#173B73] text-white md:fixed md:inset-y-0 md:left-0 md:flex md:w-64 md:flex-col">
        <div className="border-b border-white/15 px-6 py-6">
          <h1 className="text-3xl font-bold">🌾 FarmConnect</h1>

          <p className="mt-2 text-lg text-blue-200">
            Smart Agriculture Management
          </p>
        </div>

        <nav className="flex flex-wrap gap-2 p-4 md:flex-col">
          {menuItems.map((item) => (
            <a
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-lg font-medium transition ${
                item.active
                  ? "bg-white text-[#173B73]"
                  : "text-blue-100 hover:bg-white/10"
              }`}
            >
              <span className="text-2xl">{item.icon}</span>
              {item.name}
            </a>
          ))}
        </nav>

        <div className="mt-auto hidden border-t border-white/15 p-5 text-base text-blue-200 md:block">
          FarmConnect © 2026
          <br />
          Smart Farming, Better Future
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-5 md:ml-64 md:p-8">
        {/* Header */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-4xl font-bold text-[#173B73]">
              FarmConnect Dashboard
            </h2>

            <p className="mt-2 text-lg text-slate-500">
              Overview of your agriculture activities
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-lg shadow-sm">
            👤 Farmer
          </div>
        </header>

        {/* Welcome Banner */}
        <section className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-[#173B73] to-[#2864B4] p-6 text-white shadow-md md:p-8">
          <p className="mb-2 text-lg font-medium text-blue-100">
            WELCOME TO FARMCONNECT
          </p>

          <p className="mt-3 max-w-xl text-lg leading-8 text-blue-100">
            Manage your crops, fertilizer usage, spraying records and farm
            activities from one simple dashboard.
          </p>

          <a
            href="/crops"
            className="mt-5 inline-block rounded-lg bg-white px-6 py-3 text-lg font-semibold text-[#173B73] shadow hover:bg-blue-50"
          >
            + Add New Crop
          </a>
        </section>

        {/* Farm Overview */}
        <section className="mb-8">
          <h3 className="mb-5 text-2xl font-bold text-[#173B73]">
            Farm Overview
          </h3>

          {error && (
            <p className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.title}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-lg font-medium text-slate-600">
                    {stat.title}
                  </p>

                  <div className={`rounded-lg p-3 text-3xl ${stat.color}`}>
                    {stat.icon}
                  </div>
                </div>

                <p className="mt-4 text-4xl font-bold text-[#173B73]">
                  {loading ? "..." : stat.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Financial Overview */}
        <section className="mb-8">
          <h3 className="mb-5 text-2xl font-bold text-[#173B73]">
            Financial Overview
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-base font-medium text-slate-500">
                Total Income
              </p>

              <p className="mt-3 text-3xl font-bold text-green-700">
                {loading ? "..." : formatCurrency(totalIncome)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-base font-medium text-slate-500">
                Total Expenses
              </p>

              <p className="mt-3 text-3xl font-bold text-red-600">
                {loading ? "..." : formatCurrency(totalExpenses)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-base font-medium text-slate-500">
                Overall Profit / Loss
              </p>

              <p
                className={`mt-3 text-3xl font-bold ${
                  totalProfit >= 0
                    ? "text-green-700"
                    : "text-red-600"
                }`}
              >
                {loading ? "..." : formatCurrency(totalProfit)}
              </p>
            </div>
          </div>
        </section>

        {/* Farm Analytics */}
        <section className="mb-8">
          <h3 className="mb-5 text-2xl font-bold text-[#173B73]">
            Farm Analytics
          </h3>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* Crop Distribution */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h4 className="mb-2 text-xl font-bold text-[#173B73]">
                🌱 Crop Distribution
              </h4>

              <p className="mb-6 text-sm text-slate-500">
                Number of registered crops by crop name
              </p>

              {loading ? (
                <p className="py-8 text-center text-slate-500">
                  Loading chart...
                </p>
              ) : cropChartData.length === 0 ? (
                <p className="py-8 text-center text-slate-500">
                  No crop data available yet.
                </p>
              ) : (
                <div className="space-y-5">
                  {cropChartData.map((item) => (
                    <div key={item.name}>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span className="font-semibold text-slate-700">
                          {item.name}
                        </span>

                        <span className="font-bold text-[#173B73]">
                          {item.count}
                        </span>
                      </div>

                      <div className="h-4 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-[#2864B4] transition-all"
                          style={{
                            width: `${(item.count / maxCropCount) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Monthly Income vs Expenses */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h4 className="mb-2 text-xl font-bold text-[#173B73]">
                💰 Monthly Income vs Expenses
              </h4>

              <p className="mb-6 text-sm text-slate-500">
                Financial comparison for the last six months
              </p>

              {loading || monthlyData.length === 0 ? (
                <p className="py-8 text-center text-slate-500">
                  Loading chart...
                </p>
              ) : monthlyTotal === 0 ? (
                <p className="py-8 text-center text-slate-500">
                  No financial data available yet.
                </p>
              ) : (
                <div className="flex flex-col items-center gap-8 py-4 sm:flex-row sm:justify-around">
                  {/* Pie Chart */}
                  <div
                    className="relative h-56 w-56 shrink-0 rounded-full"
                    style={{
                      background: `conic-gradient(#22c55e 0% ${incomePercentage}%, #ef4444 ${incomePercentage}% 100%)`,
                    }}
                  >
                    <div className="absolute inset-10 flex flex-col items-center justify-center rounded-full bg-white">
                      <span className="text-sm text-slate-500">
                        Total
                      </span>

                      <span className="text-center text-xl font-bold text-[#173B73]">
                        {formatCurrency(monthlyTotal)}
                      </span>
                    </div>
                  </div>

                  {/* Pie Chart Details */}
                  <div className="w-full space-y-5 sm:w-auto">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="h-4 w-4 rounded-sm bg-green-500" />

                        <span className="font-semibold text-slate-700">
                          Income
                        </span>
                      </div>

                      <p className="mt-1 text-2xl font-bold text-green-700">
                        {formatCurrency(monthlyIncome)}
                      </p>

                      <p className="text-sm text-slate-500">
                        {incomePercentage.toFixed(1)}% of total
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="h-4 w-4 rounded-sm bg-red-500" />

                        <span className="font-semibold text-slate-700">
                          Expenses
                        </span>
                      </div>

                      <p className="mt-1 text-2xl font-bold text-red-600">
                        {formatCurrency(monthlyExpenses)}
                      </p>

                      <p className="text-sm text-slate-500">
                        {expensePercentage.toFixed(1)}% of total
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* My Crops and Upcoming Activities */}
        <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {/* My Crops */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h3 className="text-2xl font-bold text-[#173B73]">
                My Crops
              </h3>

              <a
                href="/my-crops"
                className="text-lg font-semibold text-[#2864B4] hover:underline"
              >
                View All
              </a>
            </div>

            {loading ? (
              <p className="py-8 text-center text-lg text-slate-500">
                Loading crops...
              </p>
            ) : crops.length === 0 ? (
              <div className="py-8 text-center">
                <div className="mb-3 text-5xl">🌱</div>

                <p className="text-lg font-semibold text-slate-700">
                  No crops added yet
                </p>

                <p className="mt-2 text-base text-slate-500">
                  Start by adding your first crop.
                </p>

                <a
                  href="/crops"
                  className="mt-4 inline-block rounded-lg bg-[#173B73] px-6 py-3 text-lg font-medium text-white hover:bg-[#2864B4]"
                >
                  Add Crop
                </a>
              </div>
            ) : (
              <div className="space-y-3">
                {crops.slice(0, 5).map((crop) => (
                  <div
                    key={crop.id}
                    className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 p-4"
                  >
                    <div>
                      <p className="text-lg font-semibold text-slate-800">
                        🌱 {crop.crop_name}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {crop.district || "District not available"}
                        {crop.area ? ` • ${crop.area} acres` : ""}
                      </p>
                    </div>

                    <span className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-800">
                      {crop.stage || "Growing"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Activities */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h3 className="text-2xl font-bold text-[#173B73]">
                Upcoming Farm Activities
              </h3>

              <a
                href="/calendar"
                className="text-lg font-semibold text-[#2864B4] hover:underline"
              >
                View Calendar
              </a>
            </div>

            {loading || !today ? (
              <p className="py-8 text-center text-lg text-slate-500">
                Loading activities...
              </p>
            ) : upcomingActivities.length === 0 ? (
              <div className="py-8 text-center">
                <div className="mb-3 text-5xl">📅</div>

                <p className="text-lg font-semibold text-slate-700">
                  No upcoming activities
                </p>

                <p className="mt-2 text-base text-slate-500">
                  Your scheduled farm activities will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingActivities.slice(0, 5).map((activity) => (
                  <div
                    key={activity.id}
                    className="rounded-lg bg-slate-50 p-4"
                  >
                    <p className="text-lg font-semibold text-slate-800">
                      📅 {activity.activity_name}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      {activity.crop_name} •{" "}
                      {formatDate(activity.activity_date)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Recent Farm Records */}
        <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-2xl font-bold text-[#173B73]">
            Recent Farm Records
          </h3>

          {loading ? (
            <p className="py-6 text-center text-lg text-slate-500">
              Loading records...
            </p>
          ) : recentRecords.length === 0 ? (
            <div className="py-6 text-center text-lg text-slate-500">
              No recent records available.
            </div>
          ) : (
            <div className="space-y-3">
              {recentRecords.map((record) => (
                <div
                  key={record.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 p-4"
                >
                  <div>
                    <p className="text-lg font-semibold text-slate-800">
                      {record.icon} {record.name}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      {record.crop} • {record.type}
                    </p>
                  </div>

                  <span className="text-sm font-medium text-slate-600">
                    {formatDate(record.date)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="mt-8 pb-4 text-center text-base text-slate-500">
          © 2026 FarmConnect. Smart Agriculture Management System.
        </footer>
      </main>
    </div>
  );
}
