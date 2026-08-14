"use client";

import React from "react";
import { LineChart, Line, ResponsiveContainer } from "recharts";
import { ArrowDown, ArrowUp, Circle, Key, Wallet } from "lucide-react";

/**
 * StatCard
 *
 * A reusable "start" summary card: icon badge, label, value, percent
 * change, a small sparkline, and an optional footer row of extra stats.
 *
 * Usage:
 * <StatCard
 *   icon={Circle}
 *   iconBg="#DCE9FB"
 *   iconColor="#2F6FE0"
 *   cardBg="#EEF4FD"
 *   label="Software checking"
 *   sublabel="2,241 assistance"
 *   value="$215,890"
 *   change={4.5}
 *   trendColor="#2F6FE0"
 *   trendData={[12, 18, 14, 22, 19, 28, 24, 30]}
 *   footerStats={[
 *     { direction: "down", label: "45,930 USD" },
 *     { direction: "up", label: "103,280 USD" },
 *     { direction: "up", label: "34 TOP" },
 *   ]}
 * />
 */
export default function StatCard({
  icon: Icon = Circle,
  iconBg = "#DCE9FB",
  iconColor = "#2F6FE0",
  cardBg = "#FFFFFF",
  dark = false,
  label,
  sublabel,
  value,
  change,
  trendColor = "#2F6FE0",
  trendData = [],
  footerStats = [],
}) {
  const isPositive = change >= 0;
  const textColor = dark ? "#FFFFFF" : "#1A1A1A";
  const subTextColor = dark ? "rgba(255,255,255,0.6)" : "#8A8A8A";

  return (
    <div
      style={{
        background: cardBg,
        borderRadius: 16,
        padding: "16px 18px",
        minWidth: 220,
        fontFamily:
          "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      {/* Header: icon + label */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            background: iconBg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Icon size={16} color={iconColor} strokeWidth={2.2} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.2 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: textColor }}>
            {label}
          </span>
          {sublabel && (
            <span style={{ fontSize: 11, color: subTextColor }}>{sublabel}</span>
          )}
        </div>
      </div>

      {/* Value + change + sparkline */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          <span style={{ fontSize: 22, fontWeight: 700, color: textColor }}>
            {value}
          </span>
          {change !== undefined && (
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: isPositive ? "#3AA76D" : "#E0554F",
              }}
            >
              {isPositive ? "+" : ""}
              {change}%
            </span>
          )}
        </div>

        {trendData.length > 0 && (
          <div style={{ width: 70, height: 30 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData.map((v) => ({ v }))}>
                <Line
                  type="monotone"
                  dataKey="v"
                  stroke={trendColor}
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Footer stats row */}
      {footerStats.length > 0 && (
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
          {footerStats.map((stat, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 3 }}>
              {stat.direction === "up" ? (
                <ArrowUp size={11} color="#3AA76D" strokeWidth={2.5} />
              ) : (
                <ArrowDown size={11} color="#E0554F" strokeWidth={2.5} />
              )}
              <span style={{ fontSize: 11, color: subTextColor }}>{stat.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Dummy data — swap for real API data later. Each entry maps 1:1 to
 * StatCard props (minus the icon, which is resolved via iconKey below
 * since components can't be stored in plain JSON).
 */
export const dummyStatCards = [
  {
    id: "software-checking",
    iconKey: "circle",
    iconBg: "#DCE9FB",
    iconColor: "#2F6FE0",
    cardBg: "#EEF4FD",
    label: "Software checking",
    sublabel: "2,241 assistance",
    value: "$215,890",
    change: 4.5,
    trendColor: "#2F6FE0",
    trendData: [12, 18, 14, 22, 19, 28, 24, 30],
    footerStats: [
      { direction: "down", label: "45,930 USD" },
      { direction: "up", label: "103,280 USD" },
      { direction: "up", label: "34 TOP" },
    ],
  },
  {
    id: "providing-keys",
    iconKey: "key",
    iconBg: "#FBDFC9",
    iconColor: "#D9822B",
    cardBg: "#FDF1E7",
    label: "Providing keys",
    sublabel: "135 keys provided",
    value: "$132,611",
    change: 1.33,
    trendColor: "#D9822B",
    trendData: [20, 14, 18, 12, 22, 16, 24, 18],
    footerStats: [
      { direction: "down", label: "12,748 USD" },
      { direction: "up", label: "94,255 USD" },
      { direction: "up", label: "34 TOP" },
    ],
  },
  {
    id: "total-income",
    iconKey: "wallet",
    iconBg: "rgba(255,255,255,0.15)",
    iconColor: "#FFFFFF",
    cardBg: "#1A1A1A",
    dark: true,
    label: "Total income",
    value: "$348,501",
    change: 2.91,
    trendColor: "#FFFFFF",
    trendData: [10, 14, 12, 20, 16, 24, 20, 26],
    footerStats: [
      { direction: "up", label: "Profit is Taken · $278,001 (+20% fixed)" },
    ],
  },
  {
    id: "new-signups",
    iconKey: "users",
    iconBg: "#E1F5EE",
    iconColor: "#0F6E56",
    cardBg: "#F1FAF6",
    label: "New signups",
    sublabel: "412 this week",
    value: "$54,230",
    change: -2.1,
    trendColor: "#0F6E56",
    trendData: [22, 20, 24, 18, 16, 14, 15, 12],
    footerStats: [
      { direction: "down", label: "3,120 USD" },
      { direction: "up", label: "8,940 USD" },
      { direction: "up", label: "9 TOP" },
    ],
  },
];

const ICONS = {
  circle: Circle,
  key: Key,
  wallet: Wallet,
  users: Circle, // swap for a Users icon import if you add more variety
};

/**
 * Example: renders a row of cards from dummyStatCards. Pass your own
 * `data` array (same shape) once real numbers are wired up.
 */
export function StatCardRow({ data = dummyStatCards }) {
  return (
    <div style={{ display: "flex", gap: 14, flexWrap: "wrap", padding: 16 }}>
      {data.map(({ id, iconKey, ...card }) => (
        <StatCard key={id} icon={ICONS[iconKey] || Circle} {...card} />
      ))}
    </div>
  );
}