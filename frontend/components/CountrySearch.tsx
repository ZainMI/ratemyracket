"use client";

import { useEffect, useState } from "react";
import { searchCountries } from "@/lib/api";
import type { CountrySearchResult } from "@/lib/types";

export default function CountrySearch({
  onSelect,
}: {
  onSelect: (country: CountrySearchResult) => void;
}) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<CountrySearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const query = q.trim();
    if (query.length < 2) {
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      const data = await searchCountries(query);
      if (!cancelled) {
        setResults(data);
        setLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [q]);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <label className="mb-2 block text-sm font-semibold text-gray-800">
        Find a country
      </label>
      <input
        value={q}
        onChange={(event) => {
          const value = event.target.value;
          setQ(value);
          if (value.trim().length < 2) {
            setResults([]);
            setLoading(false);
          }
        }}
        placeholder="Search country..."
        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-gray-950 placeholder:text-gray-400 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
      />

      <div className="mt-4 max-h-72 space-y-2 overflow-auto">
        {loading && <p className="text-sm text-gray-500">Searching...</p>}
        {results.map((country) => (
          <button
            key={country.country_code}
            onClick={() => onSelect(country)}
            className="flex w-full items-center justify-between rounded-xl border border-gray-200 bg-white p-3 text-left transition hover:border-emerald-400 hover:bg-gray-50"
          >
            <span>
              <span className="block font-semibold text-gray-950">
                {country.country_name}
              </span>
              <span className="text-sm font-bold uppercase text-gray-500">
                {country.country_code}
              </span>
            </span>
            <span className="text-sm text-gray-500">
              {country.player_count} players
            </span>
          </button>
        ))}
        {!loading && q.trim().length >= 2 && results.length === 0 && (
          <p className="text-sm text-gray-500">No countries found.</p>
        )}
      </div>
    </div>
  );
}
