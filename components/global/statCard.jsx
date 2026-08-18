"use client";

import React from "react";
import { ArrowDown, ArrowUp } from "lucide-react";

/* ------------------------------------------------------------------ *
 * Tones
 * ------------------------------------------------------------------ */

// Every tone resolves to CSS variables defined in globals.css, which flip
// under `.dark` — so the cards follow the theme instead of staying pastel on
// a dark page.
const TONES = ["blue", "green", "amber", "red", "violet", "orchid"];

// Call sites written before tones existed pass the raw palette hexes. Map
// those back to a tone so they get dark-mode support without being touched.
const LEGACY_HEX_TONE = {
	"#eef4fd": "blue",
	"#2f6fe0": "blue",
	"#eaf7f2": "green",
	"#0f6e56": "green",
	"#fdf1e7": "amber",
	"#d9822b": "amber",
	"#fdf0ef": "red",
	"#c0392b": "red",
	"#f3f1fe": "violet",
	"#5b4fcf": "violet",
	"#f6effc": "orchid",
	"#8e44ad": "orchid",
};

function resolveTone(tone, cardBg, iconColor) {
	if (TONES.includes(tone)) return tone;
	return (
		LEGACY_HEX_TONE[String(cardBg).toLowerCase()] ||
		LEGACY_HEX_TONE[String(iconColor).toLowerCase()] ||
		"blue"
	);
}

/* ------------------------------------------------------------------ *
 * Seeded geometry
 * ------------------------------------------------------------------ */

/** Stable hash so a given card always draws the same mark across renders. */
function hashSeed(value) {
	const str = String(value ?? "");
	let h = 2166136261;
	for (let i = 0; i < str.length; i += 1) {
		h ^= str.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return h >>> 0;
}

/** Deterministic PRNG (mulberry32) so params vary but never re-shuffle. */
function makeRng(seed) {
	let s = seed >>> 0;
	return () => {
		s = (s + 0x6d2b79f5) >>> 0;
		let t = s;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const polar = (cx, cy, r, deg) => {
	const rad = ((deg - 90) * Math.PI) / 180;
	return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
};

const arcPath = (cx, cy, r, start, end) => {
	const [x1, y1] = polar(cx, cy, r, start);
	const [x2, y2] = polar(cx, cy, r, end);
	return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${
		end - start > 180 ? 1 : 0
	} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
};

const polygonPoints = (cx, cy, r, sides, rotation) =>
	Array.from({ length: sides }, (_, i) => {
		const [x, y] = polar(cx, cy, r, rotation + (i * 360) / sides);
		return `${x.toFixed(1)},${y.toFixed(1)}`;
	}).join(" ");

/* ------------------------------------------------------------------ *
 * Motifs — six structurally different marks, not one shape re-tinted
 * ------------------------------------------------------------------ */

const CX = 196;
const CY = 80;

/** Concentric iris rings broken by arc sweeps. */
function ringsMotif(rng, color) {
	const count = 5 + Math.floor(rng() * 3);
	const gap = 12 + rng() * 6;
	return (
		<>
			{Array.from({ length: count }, (_, i) => (
				<circle
					key={`r${i}`}
					cx={CX}
					cy={CY}
					r={16 + i * gap}
					fill="none"
					stroke={color}
					strokeWidth="1"
					opacity="0.5"
				/>
			))}
			{[0, 1, 2].map((i) => {
				const start = rng() * 360;
				return (
					<path
						key={`s${i}`}
						d={arcPath(CX, CY, 26 + i * (gap + 9), start, start + 70 + rng() * 90)}
						fill="none"
						stroke={color}
						strokeWidth={2.6 - i * 0.5}
						strokeLinecap="round"
					/>
				);
			})}
			<circle cx={CX} cy={CY} r="7" fill={color} opacity="0.75" />
		</>
	);
}

/** Topographic contour lines. */
function contoursMotif(rng, color) {
	const count = 6 + Math.floor(rng() * 3);
	const freq = 26 + rng() * 20;
	const basePhase = rng() * Math.PI * 2;
	return (
		<>
			{Array.from({ length: count }, (_, i) => {
				const yBase = 18 + i * (124 / count);
				const amp = 6 + rng() * 12;
				const phase = basePhase + i * 0.55;
				let d = "";
				for (let x = -12; x <= 272; x += 8) {
					const y = yBase + Math.sin(x / freq + phase) * amp;
					d += `${d ? " L" : "M"} ${x} ${y.toFixed(1)}`;
				}
				return (
					<path
						key={`c${i}`}
						d={d}
						fill="none"
						stroke={color}
						strokeWidth={i % 3 === 0 ? 1.9 : 1}
						strokeLinecap="round"
						opacity={i % 3 === 0 ? 0.85 : 0.45}
					/>
				);
			})}
		</>
	);
}

/** Biconvex lens with parallel rays refracting to a focal point. */
function lensMotif(rng, color) {
	const halfH = 42 + rng() * 14;
	const bulge = 15 + rng() * 9;
	const focal = 52 + rng() * 26;
	const rayCount = 4 + Math.floor(rng() * 3);
	const fx = CX + focal;

	return (
		<>
			{Array.from({ length: rayCount }, (_, i) => {
				// Rays run in parallel, meet the lens, then bend to the focus.
				const t = (i + 1) / (rayCount + 1);
				const y = CY - halfH * 0.82 + t * halfH * 1.64;
				const hit = CX + bulge * (1 - Math.pow((y - CY) / halfH, 2));
				return (
					<g key={`ray${i}`} opacity="0.55">
						<line
							x1={CX - 104}
							y1={y.toFixed(1)}
							x2={hit.toFixed(1)}
							y2={y.toFixed(1)}
							stroke={color}
							strokeWidth="1.1"
							strokeLinecap="round"
						/>
						<line
							x1={hit.toFixed(1)}
							y1={y.toFixed(1)}
							x2={fx.toFixed(1)}
							y2={CY}
							stroke={color}
							strokeWidth="1.1"
							strokeLinecap="round"
						/>
					</g>
				);
			})}
			{/* Lens body */}
			<path
				d={`M ${CX} ${CY - halfH} Q ${CX + bulge} ${CY} ${CX} ${CY + halfH} Q ${CX - bulge} ${CY} ${CX} ${CY - halfH} Z`}
				fill={color}
				fillOpacity="0.12"
				stroke={color}
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			{/* Optical axis + focal point */}
			<line
				x1={CX - 104}
				y1={CY}
				x2={fx + 16}
				y2={CY}
				stroke={color}
				strokeWidth="0.9"
				strokeDasharray="4 5"
				opacity="0.5"
			/>
			<circle cx={fx.toFixed(1)} cy={CY} r="3" fill={color} opacity="0.85" />
		</>
	);
}

/** Dot lattice with a size falloff, cut by one long arc. */
function latticeMotif(rng, color) {
	const step = 15 + rng() * 5;
	const focusX = CX - 10 + rng() * 40;
	const focusY = CY - 20 + rng() * 40;
	const dots = [];
	for (let x = 96; x <= 264; x += step) {
		for (let y = 4; y <= 158; y += step) {
			const dist = Math.hypot(x - focusX, y - focusY);
			const r = Math.max(0.5, 3.4 - dist / 42);
			if (r > 0.6) dots.push({ x, y, r });
		}
	}
	const start = rng() * 360;
	return (
		<>
			{dots.map((d, i) => (
				<circle key={`d${i}`} cx={d.x} cy={d.y} r={d.r.toFixed(2)} fill={color} opacity="0.75" />
			))}
			<path
				d={arcPath(CX, CY, 58 + rng() * 16, start, start + 110 + rng() * 80)}
				fill="none"
				stroke={color}
				strokeWidth="2.4"
				strokeLinecap="round"
				opacity="0.8"
			/>
		</>
	);
}

/** Spectacle frames — the shop's actual product, nested at two scales. */
function framesMotif(rng, color) {
	const lensR = 24 + rng() * 7;
	const bridge = 11 + rng() * 5;
	const squash = 0.78 + rng() * 0.16;
	const layers = 2 + Math.floor(rng() * 2);

	return (
		<>
			{Array.from({ length: layers }, (_, i) => {
				const scale = 1 - i * 0.3;
				const r = lensR * scale;
				const gap = (lensR + bridge) * scale;
				const lx = CX - gap;
				const rx = CX + gap;
				const temple = r * 1.5;
				return (
					<g key={`f${i}`} opacity={i === 0 ? 0.9 : 0.45}>
						<ellipse
							cx={lx.toFixed(1)}
							cy={CY}
							rx={r.toFixed(1)}
							ry={(r * squash).toFixed(1)}
							fill="none"
							stroke={color}
							strokeWidth={i === 0 ? 2 : 1.2}
						/>
						<ellipse
							cx={rx.toFixed(1)}
							cy={CY}
							rx={r.toFixed(1)}
							ry={(r * squash).toFixed(1)}
							fill="none"
							stroke={color}
							strokeWidth={i === 0 ? 2 : 1.2}
						/>
						{/* Bridge over the nose */}
						<path
							d={`M ${(lx + r).toFixed(1)} ${CY - r * 0.2} Q ${CX} ${(CY - r * 0.62).toFixed(1)} ${(rx - r).toFixed(1)} ${CY - r * 0.2}`}
							fill="none"
							stroke={color}
							strokeWidth={i === 0 ? 2 : 1.2}
							strokeLinecap="round"
						/>
						{/* Temple arms */}
						<path
							d={`M ${(lx - r).toFixed(1)} ${(CY - r * 0.22).toFixed(1)} l ${-temple.toFixed(1)} ${(-r * 0.3).toFixed(1)}`}
							fill="none"
							stroke={color}
							strokeWidth={i === 0 ? 2 : 1.2}
							strokeLinecap="round"
						/>
						<path
							d={`M ${(rx + r).toFixed(1)} ${(CY - r * 0.22).toFixed(1)} l ${temple.toFixed(1)} ${(-r * 0.3).toFixed(1)}`}
							fill="none"
							stroke={color}
							strokeWidth={i === 0 ? 2 : 1.2}
							strokeLinecap="round"
						/>
					</g>
				);
			})}
		</>
	);
}

/** Nested polygons rotating as they shrink. */
function prismMotif(rng, color) {
	const sides = 5 + Math.floor(rng() * 3);
	const count = 5 + Math.floor(rng() * 3);
	const twist = 6 + rng() * 14;
	const start = rng() * 90;
	return (
		<>
			{Array.from({ length: count }, (_, i) => (
				<polygon
					key={`p${i}`}
					points={polygonPoints(CX, CY, 70 - i * (58 / count), sides, start + i * twist)}
					fill="none"
					stroke={color}
					strokeWidth={i === 0 ? 2.2 : 1.1}
					strokeLinejoin="round"
					opacity={i === 0 ? 0.9 : 0.5}
				/>
			))}
		</>
	);
}

// All six read as optics/eyewear — an iris, a wavefront, a refracting lens,
// an acuity grid, spectacle frames, a dispersion prism. Nothing here should
// resolve into an unrelated object (a sun, an atom) on a second look.
const MOTIFS = [
	ringsMotif,
	contoursMotif,
	lensMotif,
	latticeMotif,
	framesMotif,
	prismMotif,
];

/**
 * CardWatermark
 *
 * The generated mark behind the card content, in place of the old sparkline.
 * The card's label picks one of six structurally different motifs and seeds
 * its parameters, so no two cards in a deck look alike while any one card
 * stays identical across re-renders.
 */
function CardWatermark({ color, seed, motifIndex }) {
	const uid = React.useId().replace(/:/g, "");
	const h = hashSeed(seed);
	const rng = makeRng(h);
	// StatCardDeck hands down an index that's unique within the row; on its
	// own a card can't see its siblings, so it falls back to its own hash.
	const motif = MOTIFS[(typeof motifIndex === "number" ? motifIndex : h) % MOTIFS.length];
	const rotation = (h % 60) - 30;

	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 260 160"
			preserveAspectRatio="xMaxYMid slice"
			style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
		>
			<defs>
				{/* Fades the mark out toward its own edges so it never hits a hard
				    crop against the card border. */}
				<radialGradient id={`fade-${uid}`} cx="76%" cy="50%" r="72%">
					<stop offset="0%" stopColor="#fff" stopOpacity="1" />
					<stop offset="62%" stopColor="#fff" stopOpacity="0.6" />
					<stop offset="100%" stopColor="#fff" stopOpacity="0" />
				</radialGradient>
				<mask id={`mask-${uid}`}>
					<rect width="260" height="160" fill={`url(#fade-${uid})`} />
				</mask>
			</defs>
			<g mask={`url(#mask-${uid})`} transform={`rotate(${rotation} ${CX} ${CY})`}>
				{motif(rng, color)}
			</g>
		</svg>
	);
}

/* ------------------------------------------------------------------ *
 * Card
 * ------------------------------------------------------------------ */

/**
 * StatCard
 *
 * A summary card: label, value, optional percent change, and an optional
 * footer row of extra stats — over a generated watermark (see CardWatermark)
 * veiled by a top-left gradient in the card's own surface colour, so the mark
 * reads strongest at the bottom-right and never competes with the text.
 *
 * Usage:
 * <StatCard
 *   tone="blue"
 *   label="Catalog products"
 *   sublabel="Across all categories"
 *   value="1,204"
 *   change={4.5}
 *   footerStats={[{ direction: "up", label: "103,280 USD" }]}
 * />
 *
 * `cardBg` / `iconColor` are still accepted: call sites that pass the old
 * palette hexes are mapped onto the matching tone, so they pick up dark mode
 * without being rewritten. `icon`, `iconBg`, `trendColor` and `trendData` are
 * ignored — there is no icon badge and no sparkline.
 */
export default function StatCard({
	tone,
	cardBg,
	iconColor,
	label,
	sublabel,
	value,
	change,
	footerStats = [],
	motifIndex,
}) {
	const resolved = resolveTone(tone, cardBg, iconColor);
	const surface = `var(--stat-${resolved}-surface)`;
	const accent = `var(--stat-${resolved}-accent)`;
	const isPositive = change >= 0;

	return (
		<div
			style={{
				position: "relative",
				overflow: "hidden",
				isolation: "isolate",
				background: surface,
				borderRadius: 16,
				padding: "18px 20px",
				minWidth: 220,
				display: "flex",
				flexDirection: "column",
			}}
		>
			{/* Watermark, then the veil that fades it in from the top-left. */}
			<div style={{ position: "absolute", inset: 0, opacity: "var(--stat-mark-opacity)" }}>
				<CardWatermark color={accent} seed={label} motifIndex={motifIndex} />
			</div>
			<div
				style={{
					position: "absolute",
					inset: 0,
					background: `linear-gradient(135deg,
						${surface} 0%,
						color-mix(in oklab, ${surface} 90%, transparent) 34%,
						color-mix(in oklab, ${surface} 50%, transparent) 64%,
						transparent 100%)`,
				}}
			/>

			<div
				style={{
					position: "relative",
					display: "flex",
					flexDirection: "column",
					gap: 14,
				}}
			>
				{/* Label */}
				<div style={{ display: "flex", flexDirection: "column", lineHeight: 1.25 }}>
					<span style={{ fontSize: 13, fontWeight: 600, color: "var(--foreground)" }}>
						{label}
					</span>
					{sublabel && (
						<span style={{ fontSize: 11, color: "var(--muted-foreground)" }}>{sublabel}</span>
					)}
				</div>

				{/* Value + change */}
				<div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
					<span
						className="font-heading"
						style={{
							fontSize: 26,
							fontWeight: 700,
							letterSpacing: "-0.02em",
							color: "var(--foreground)",
						}}
					>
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
								<span style={{ fontSize: 11, color: "var(--muted-foreground)" }}>
									{stat.label}
								</span>
							</div>
						))}
					</div>
				)}
			</div>
		</div>
	);
}

/**
 * StatCardDeck
 *
 * The 4-up grid every KPI header renders, and the only place that can
 * guarantee motif uniqueness: a card on its own can't see its siblings, so
 * the deck assigns each child a distinct motif index. The starting offset is
 * derived from the deck's own labels, so two different pages don't open on
 * the same mark.
 */
export function StatCardDeck({ children, className = "" }) {
	const items = React.Children.toArray(children);
	const offset = hashSeed(
		items.map((child) => (React.isValidElement(child) ? child.props?.label ?? "" : "")).join("|")
	);

	return (
		<div
			className={`w-full grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4 ${className}`.trim()}
		>
			{items.map((child, i) =>
				React.isValidElement(child)
					? React.cloneElement(child, { motifIndex: (offset + i) % MOTIFS.length })
					: child
			)}
		</div>
	);
}
