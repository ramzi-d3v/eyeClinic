import { StethoscopeIcon, PackageIcon } from "lucide-react";

// Each business carries its own watermark, drawn the same way StatCard's
// marks are: a wide SVG anchored to the card's right edge and faded out at
// its own boundary, so it reads as texture behind the copy rather than an
// illustration sitting next to it.
//
// Unlike StatCard's generative motifs (seeded, so a deck never repeats),
// these two are fixed — there are only ever two businesses, and each should
// look the same every time so the card becomes recognisable as "the Shop
// one" / "the Services one" rather than reshuffling on each visit.

// Art is kept to the right of x≈126 and above y≈130: the copy occupies the
// card's left half and the highlight chips sit along its bottom, so anything
// drawn outside that band ends up behind text instead of beside it.
const VIEW = { cx: 200, cy: 66 };

/** Concentric iris rings — eyes and examinations. */
function ServicesArt({ color }) {
	const { cx, cy } = VIEW;
	return (
		<>
			{[24, 42, 60].map((r, i) => (
				<circle
					key={r}
					cx={cx}
					cy={cy}
					r={r}
					fill="none"
					stroke={color}
					strokeWidth={i === 0 ? 1.6 : 1.1}
					opacity={i === 0 ? 0.6 : 0.36}
				/>
			))}
			{/* Broken sweeps, so the rings read as an iris rather than a target */}
			<path
				d="M200 6 A60 60 0 0 1 256 46"
				fill="none"
				stroke={color}
				strokeWidth="2.6"
				strokeLinecap="round"
				opacity="0.85"
			/>
			<path
				d="M164 108 A42 42 0 0 1 166 34"
				fill="none"
				stroke={color}
				strokeWidth="2.2"
				strokeLinecap="round"
				opacity="0.7"
			/>
			<circle cx={cx} cy={cy} r="10" fill={color} opacity="0.75" />
		</>
	);
}

/** Spectacle frames over stacked cartons — product and stock on hand. */
function ShopArt({ color }) {
	return (
		<>
			{/* Cartons behind, staggered so they read as depth not a grid */}
			{[
				{ x: 132, y: 94, w: 40, h: 30 },
				{ x: 178, y: 102, w: 40, h: 30 },
				{ x: 224, y: 96, w: 40, h: 30 },
			].map((b) => (
				<g key={`${b.x}-${b.y}`} opacity="0.3">
					<rect
						x={b.x}
						y={b.y}
						width={b.w}
						height={b.h}
						rx="3"
						fill="none"
						stroke={color}
						strokeWidth="1.3"
					/>
					{/* Tape seam down the middle of each carton lid */}
					<line
						x1={b.x + b.w / 2}
						y1={b.y}
						x2={b.x + b.w / 2}
						y2={b.y + 9}
						stroke={color}
						strokeWidth="1.3"
					/>
				</g>
			))}

			{/* Frames — the product itself, sitting in front of the stock */}
			<circle
				cx="172"
				cy="52"
				r="26"
				fill={color}
				fillOpacity="0.12"
				stroke={color}
				strokeWidth="2.6"
			/>
			<circle
				cx="230"
				cy="52"
				r="26"
				fill={color}
				fillOpacity="0.12"
				stroke={color}
				strokeWidth="2.6"
			/>
			<path
				d="M198 46 Q201 40 204 46"
				fill="none"
				stroke={color}
				strokeWidth="2.6"
				strokeLinecap="round"
			/>
			<path
				d="M147 44 L127 36"
				stroke={color}
				strokeWidth="2.6"
				strokeLinecap="round"
				opacity="0.85"
			/>
			<path
				d="M255 44 L272 37"
				stroke={color}
				strokeWidth="2.6"
				strokeLinecap="round"
				opacity="0.85"
			/>
		</>
	);
}

// The two independent business dashboards, offered as a choice on the
// full-screen picker (business-picker.jsx) right after an admin signs in.
export const businesses = [
	{
		title: "Services",
		description: "Appointments, exams, and procedures across the clinic.",
		href: "/services",
		icon: <StethoscopeIcon />,
		// Tones resolve to the same --stat-* variables StatCard uses, so these
		// cards flip with the theme instead of staying pastel on a dark page.
		tone: "blue",
		art: ServicesArt,
		highlights: ["Appointments", "Patient records", "Doctors"],
	},
	{
		title: "Shop",
		description: "Frames, lenses, and contact stock across locations.",
		href: "/shop",
		icon: <PackageIcon />,
		tone: "green",
		art: ShopArt,
		highlights: ["Inventory", "Batches", "Sales"],
	},
];
