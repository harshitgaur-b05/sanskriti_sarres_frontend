"use client";

import React, { useCallback, useEffect, useState } from "react";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

interface Quote {
  _id: string;
  productName: string;
  name: string;
  phone: string;
  quantity?: number;
  message?: string;
  status: "new" | "contacted";
  createdAt: string;
}

export default function QuotesTab({ adminKey, showToast }: { adminKey: string; showToast: (msg: string, type?: "success" | "error") => void }) {
  const [quotes, setQuotes] = useState<Quote[] | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/quotes`, { headers: { "x-admin-key": adminKey } });
      if (!res.ok) throw new Error();
      setQuotes(await res.json());
    } catch {
      showToast("Could not load quote requests", "error");
    }
  }, [adminKey, showToast]);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  const toggle = async (q: Quote) => {
    const res = await fetch(`${BACKEND_URL}/api/quotes/${q._id}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "x-admin-key": adminKey },
      body: JSON.stringify({ status: q.status === "new" ? "contacted" : "new" }),
    }).catch(() => null);
    if (res?.ok) load();
    else showToast("Could not update the request", "error");
  };

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-serif font-bold text-amber-100">Quote Requests</h2>
        <button onClick={load} className="px-3 py-2 text-xs rounded-xl bg-neutral-800 border border-neutral-700">Refresh</button>
      </div>
      {!quotes ? (
        <p className="text-neutral-400 text-sm">Loading…</p>
      ) : !quotes.length ? (
        <p className="text-neutral-400 text-sm">No quote requests yet.</p>
      ) : (
        <ul className="space-y-3">
          {quotes.map((q) => (
            <li key={q._id} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-neutral-100">{q.name} · <a href={`tel:${q.phone}`} className="text-amber-400 underline">{q.phone}</a></p>
                <p className="text-sm text-neutral-300">{q.productName}{q.quantity ? ` · ${q.quantity} pieces` : ""}</p>
                {q.message && <p className="text-xs text-neutral-400 mt-1">{q.message}</p>}
                <p className="text-[11px] text-neutral-500 mt-1">{new Date(q.createdAt).toLocaleString("en-IN")}</p>
              </div>
              <button onClick={() => toggle(q)} className={`px-3 py-2 text-xs rounded-lg border ${q.status === "new" ? "bg-amber-600 border-amber-500 text-white" : "border-neutral-700 text-neutral-400"}`}>
                {q.status === "new" ? "Mark contacted" : "Contacted ✓"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
