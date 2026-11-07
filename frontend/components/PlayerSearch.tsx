"use client";

import { useEffect, useState } from "react";
import { searchCountries, searchPlayers } from "@/lib/api";
import type { CountrySearchResult, Player } from "@/lib/types";

export default function PlayerSearch({
  label,
  onSelect,
  onCountrySelect,
}: {
  label: string;
  onSelect: (player: Player) => void;
  onCountrySelect?: (country: CountrySearchResult) => void;
}) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Player[]>([]);
  const [countries, setCountries] = useState<CountrySearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Player | null>(null);
  const countriesEnabled = Boolean(onCountrySelect);

  useEffect(() => {
    const query = q.trim();

    if (selected && query === selected.player_name) {
      return;
    }

    if (query.length < 2) {
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      const [playerData, countryData] = await Promise.all([
        searchPlayers(query),
        countriesEnabled ? searchCountries(query) : Promise.resolve([]),
      ]);
      if (!cancelled) {
        setResults(playerData);
        setCountries(countryData);
        setLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [q, selected, countriesEnabled]);

  function choosePlayer(player: Player) {
    setSelected(player);
    setQ(player.player_name);
    setResults([]);
    setCountries([]);
    onSelect(player);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && countries.length > 0 && onCountrySelect) {
      e.preventDefault();
      onCountrySelect(countries[0]);
    } else if (e.key === "Enter" && results.length > 0) {
      e.preventDefault();
      choosePlayer(results[0]);
    }
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <label className="mb-2 block text-sm font-semibold text-gray-800">
        {label}
      </label>

      <input
        value={q}
        onChange={(e) => {
          const value = e.target.value;
          setQ(value);
          setSelected(null);
          if (value.trim().length < 2) {
            setResults([]);
            setCountries([]);
            setLoading(false);
          }
        }}
        onKeyDown={handleKeyDown}
        placeholder={
          onCountrySelect ? "Search players or countries..." : "Search player..."
        }
        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-gray-950 placeholder:text-gray-400 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
      />

      {selected && (
        <div className="mt-4 rounded-xl border border-emerald-500 bg-emerald-50 p-3">
          <div className="font-semibold capitalize text-gray-950">
            {selected.player_name}
          </div>
          <div className="text-sm text-gray-600">
            {selected.country || "Unknown country"}
          </div>
        </div>
      )}

      {!selected && (
        <div className="mt-4 max-h-72 space-y-2 overflow-auto">
          {loading && <p className="text-sm text-gray-500">Searching...</p>}

          {countries.map((country) => (
            <button
              key={`country-${country.country_code}`}
              onClick={() => onCountrySelect?.(country)}
              className="flex w-full items-center justify-between rounded-xl border border-gray-200 bg-white p-3 text-left transition hover:border-emerald-400 hover:bg-gray-50"
            >
              <span>
                <span className="block font-semibold text-gray-950">
                  {country.country_name}
                </span>
                <span className="text-sm font-bold uppercase text-gray-500">
                  Country · {country.country_code}
                </span>
              </span>
              <span className="text-sm text-gray-500">
                {country.player_count} players
              </span>
            </button>
          ))}

          {results.map((player) => (
            <button
              key={player.player_key}
              onClick={() => choosePlayer(player)}
              className="w-full rounded-xl border border-gray-200 bg-white p-3 text-left transition hover:border-emerald-400 hover:bg-gray-50"
            >
              <div className="font-semibold capitalize text-gray-950">
                {player.player_name}
              </div>
              <div className="text-sm text-gray-600">
                {player.country || "Unknown country"}
              </div>
            </button>
          ))}

          {!loading &&
            q.trim().length >= 2 &&
            results.length === 0 &&
            countries.length === 0 && (
              <p className="text-sm text-gray-500">No results found.</p>
            )}
        </div>
      )}
    </div>
  );
}
