"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { getCountryLeaderboard } from "@/lib/api";
import type { LeaderboardPlayer } from "@/lib/types";

const GENDERS = [
  { key: "male", label: "Men" },
  { key: "female", label: "Women" },
];
const SPORTS = [
  { key: "overall", label: "Overall" },
  { key: "TT", label: "Table Tennis" },
  { key: "BD", label: "Badminton" },
  { key: "SQ", label: "Squash" },
  { key: "TN", label: "Tennis" },
];

export default function CountryPage({
  params,
}: {
  params: Promise<{ countryCode: string }>;
}) {
  const { countryCode: rawCode } = use(params);
  const countryCode = decodeURIComponent(rawCode).toUpperCase();
  const [gender, setGender] = useState("male");
  const [sport, setSport] = useState("overall");
  const [countryName, setCountryName] = useState(countryCode);
  const [players, setPlayers] = useState<LeaderboardPlayer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getCountryLeaderboard(countryCode, sport, gender)
      .then((data) => {
        if (!cancelled) {
          setCountryName(data.country_name || countryCode);
          setPlayers(Array.isArray(data.players) ? data.players : []);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [countryCode, gender, sport]);

  function changeGender(value: string) {
    setLoading(true);
    setGender(value);
  }

  function changeSport(value: string) {
    setLoading(true);
    setSport(value);
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-black uppercase tracking-wide text-emerald-700">
          {countryCode}
        </p>
        <h1 className="page-title">{countryName} rankings</h1>
        <p className="page-subtitle">
          Players are ordered by their global ranking. Select a player to view
          ratings and match history.
        </p>
      </header>

      <FilterTabs options={GENDERS} value={gender} onChange={changeGender} />
      <FilterTabs options={SPORTS} value={sport} onChange={changeSport} />

      <section className="glass-card rounded-3xl p-4 sm:p-6">
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-16 animate-pulse rounded-2xl bg-gray-100" />
            ))}
          </div>
        ) : players.length ? (
          <div className="space-y-2">
            {players.map((player) => (
              <Link
                key={player.player_key}
                href={`/players/${encodeURIComponent(player.player_key)}`}
                prefetch={false}
                className="grid grid-cols-[70px_minmax(0,1fr)_80px] items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 transition hover:border-emerald-300 hover:bg-emerald-50/40 sm:grid-cols-[80px_minmax(0,1fr)_110px_90px]"
              >
                <span className="font-black text-gray-500">Rank {player.rank}</span>
                <span className="truncate font-black capitalize text-gray-950">
                  {player.player_name}
                </span>
                <span className="text-right text-xl font-black text-gray-950">
                  {player.rating}
                </span>
                <span className="hidden text-right text-sm text-gray-500 sm:block">
                  {player.games} games
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="py-8 text-center text-gray-500">
            No ranked players found for this selection.
          </p>
        )}
      </section>
    </div>
  );
}

function FilterTabs({
  options,
  value,
  onChange,
}: {
  options: { key: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white/80 p-1.5 shadow-sm">
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.key}
            onClick={() => onChange(option.key)}
            className={`rounded-xl px-3 py-2 text-sm font-bold transition ${
              value === option.key
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
