"use client";

import React, { useEffect, useState } from "react";
import { adminFetch } from "@/lib/adminApi";
import { button } from "@/components/admin/blog/ImageField";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

type Row = { name: string; path: string; form?: string | null; count: number };

const FORMS: Record<string, string> = { quote: "Product quote", bulk_gifting: "Gifting enquiry", checkout: "Checkout", contact: "Contact us" };

/** Adds up the matching rows, grouped by one field, biggest first. */
function top(rows: Row[], name: string, key: "path" | "form") {
  const totals = new Map<string, number>();
  rows.filter((r) => r.name === name && r[key]).forEach((r) => totals.set(r[key]!, (totals.get(r[key]!) ?? 0) + r.count));
  return [...totals].sort((a, b) => b[1] - a[1]).slice(0, 10);
}

const total = (rows: Row[], name: string, form?: string) =>
  rows.filter((r) => r.name === name && (!form || r.form === form)).reduce((sum, r) => sum + r.count, 0);

function Table({ title, head, rows }: { title: string; head: string[]; rows: (string | number)[][] }) {
  return (
    <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-4 overflow-x-auto">
      <h3 className="text-sm font-semibold text-amber-200 mb-3">{title}</h3>
      {rows.length ? (
        <table className="w-full text-sm text-neutral-200">
          <thead className="text-xs uppercase text-neutral-500">
            <tr>{head.map((h, i) => <th key={h} className={`pb-2 ${i ? "text-right pl-3" : "text-left"}`}>{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-neutral-800">
            {rows.map((row) => (
              <tr key={String(row[0])}>{row.map((cell, i) => <td key={i} className={`py-1.5 ${i ? "text-right pl-3" : "break-all"}`}>{cell}</td>)}</tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-sm text-neutral-500">Nothing yet.</p>
      )}
    </div>
  );
}

export default function ActivityTab() {
  const [days, setDays] = useState(7);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let current = true;
    adminFetch(`${BACKEND_URL}/api/admin/events?days=${days}`, { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (current) { setRows(data); setError(false); }
      })
      .catch(() => current && setError(true));
    return () => { current = false; };
  }, [days, reload]);

  const forms = Object.entries(FORMS)
    .map(([key, label]) => [label, total(rows ?? [], "form_begin", key), total(rows ?? [], "form_attempt", key)])
    .filter((r) => r[1] || r[2]);

  return (
    <div className="max-w-5xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-serif font-bold text-amber-100">Visitor Activity</h2>
          <p className="text-sm text-neutral-400">Page visits, WhatsApp and call clicks, and forms. No personal details are recorded.</p>
        </div>
        <div className="flex gap-2">
          {[1, 7, 30, 90].map((d) => (
            <button key={d} type="button" onClick={() => setDays(d)} className={`${button} ${d === days ? "border-amber-400" : ""}`}>{d === 1 ? "24 hours" : `${d} days`}</button>
          ))}
          <button type="button" onClick={() => setReload((n) => n + 1)} className={button}>Refresh</button>
        </div>
      </div>
      {error && <p role="alert" className="text-sm text-rose-400">Could not load visitor activity.</p>}
      {!rows ? (
        !error && <p className="text-sm text-neutral-400">Loading…</p>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[["Page visits", "page_view"], ["WhatsApp clicks", "whatsapp_click"], ["Call clicks", "call_click"], ["Forms submitted", "form_attempt"]].map(([label, name]) => (
              <div key={name} className="rounded-xl border border-neutral-800 bg-neutral-900 p-4">
                <p className="text-xs text-neutral-400">{label}</p>
                <p className="text-3xl font-bold text-amber-300">{total(rows, name)}</p>
              </div>
            ))}
          </div>
          <Table title="Forms" head={["Form", "Started", "Submitted"]} rows={forms} />
          <div className="grid md:grid-cols-2 gap-5">
            <Table title="Most visited pages" head={["Page", "Visits"]} rows={top(rows, "page_view", "path")} />
            <Table title="Where WhatsApp was clicked" head={["Page", "Clicks"]} rows={top(rows, "whatsapp_click", "path")} />
          </div>
        </>
      )}
    </div>
  );
}
