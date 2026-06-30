"use client";

import { useState, useTransition } from "react";
import { requestPortalToken } from "@/actions/portal";

export default function PortalLoginPage() {
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<{ message?: string; devLink?: string; error?: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await requestPortalToken(phone);
      setResult(res.success ? { message: res.message, devLink: res.devLink } : { error: res.error });
    });
  }

  return (
    <div className="rounded-xl bg-white shadow-md p-8 dark:bg-gray-800">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Parent Portal</h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
        Enter your registered phone number to receive an access link via SMS.
      </p>

      {!result ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 0712345678"
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />
          </div>
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-blue-700 text-white py-2 text-sm font-semibold hover:bg-blue-800 disabled:opacity-60 transition"
          >
            {pending ? "Sending…" : "Send Access Link"}
          </button>
        </form>
      ) : result.error ? (
        <div className="space-y-4">
          <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700 text-sm dark:bg-red-900/20 dark:border-red-800 dark:text-red-400">
            {result.error}
          </div>
          <button
            onClick={() => setResult(null)}
            className="text-sm text-blue-600 hover:underline"
          >
            Try again
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-green-700 text-sm dark:bg-green-900/20 dark:border-green-800 dark:text-green-400">
            {result.message}
          </div>
          {result.devLink && (
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 text-xs dark:bg-amber-900/20 dark:border-amber-800">
              <p className="font-semibold text-amber-700 dark:text-amber-400 mb-1">Dev mode link:</p>
              <a href={result.devLink} className="text-blue-600 break-all hover:underline">
                {result.devLink}
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
