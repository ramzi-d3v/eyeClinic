import { overviewStats } from "@/components/appshell/overview-shared";
import { cn } from "@/lib/utils";

// Decorative art tucked into the bottom-right of each stat card.
function StatArt({ kind }) {
	if (kind === "signatures") {
		return (
			<svg aria-hidden="true" className="stat-art" viewBox="0 0 120 96">
				{[0, 1, 2].map((i) => (
					<g key={i} transform={`translate(${i * 18} ${i * -14}) rotate(-8 44 60)`}>
						<rect
							className="fill-muted-foreground/25 stroke-foreground/15"
							height="34"
							rx="6"
							width="34"
							x="30"
							y="44"
						/>
						<path
							className="stroke-foreground/70"
							d="M38 61l5 5 9-11"
							fill="none"
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth="2.5"
						/>
					</g>
				))}
			</svg>
		);
	}

	if (kind === "contracts") {
		return (
			<svg aria-hidden="true" className="stat-art" viewBox="0 0 120 96">
				{[0, 1].map((i) => (
					<g key={i} transform={`translate(${i * 14} ${i * -12})`}>
						<path
							className="fill-muted-foreground/25 stroke-foreground/15"
							d="M28 42a5 5 0 0 1 5-5h16l5 6h30a5 5 0 0 1 5 5v30a5 5 0 0 1-5 5H33a5 5 0 0 1-5-5V42Z"
						/>
					</g>
				))}
				<rect className="fill-foreground/45" height="3" rx="1.5" width="26" x="50" y="66" />
				<rect className="fill-foreground/25" height="3" rx="1.5" width="18" x="50" y="74" />
			</svg>
		);
	}

	return (
		<svg aria-hidden="true" className="stat-art" viewBox="0 0 120 96">
			{[0, 1, 2].map((i) => (
				<g key={i} transform={`translate(${i * 16} ${i * -12}) rotate(-10 44 60)`}>
					<rect
						className="fill-muted-foreground/25 stroke-foreground/15"
						height="34"
						rx="6"
						width="34"
						x="30"
						y="44"
					/>
					<path
						className="stroke-foreground/60"
						d="M39 53l16 16M55 53l-16 16"
						fill="none"
						strokeLinecap="round"
						strokeWidth="2.5"
					/>
				</g>
			))}
		</svg>
	);
}

export function StatCards() {
	return (
		<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
			{overviewStats.map((stat) => (
				<div
					className="relative overflow-hidden rounded-xl bg-card p-4 ring-1 ring-foreground/10"
					key={stat.label}>
					<StatArt kind={stat.art} />
					<div className="relative flex flex-col gap-2">
						<span className="text-sm text-muted-foreground">{stat.label}</span>
						<span className="font-heading text-4xl leading-none font-semibold tabular-nums">
							{stat.value}
						</span>
						<span className="text-xs">
							<span
								className={cn(
									"font-medium tabular-nums",
									stat.trend === "up" ? "text-positive" : "text-destructive"
								)}>
								{stat.delta}
							</span>{" "}
							<span className="text-muted-foreground">vs last month</span>
						</span>
					</div>
				</div>
			))}
		</div>
	);
}
