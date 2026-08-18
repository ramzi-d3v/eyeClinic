"use client";

import * as React from "react";
import Link from "next/link";
import {
	Stethoscope,
	Package,
	Calendar,
	Users,
	Boxes,
	ArrowRight,
	Sparkles,
	Clock,
	Layers,
	ShieldCheck,
	Activity,
} from "lucide-react";

import { useServices } from "@/lib/services-store";
import { useInventory } from "@/lib/inventory-store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatMoney } from "@/lib/utils";

export function Dashboard() {
	const { appointments, patients } = useServices();
	const { items, batches } = useInventory();

	const today = new Date().toISOString().slice(0, 10);
	const todayAppts = appointments.filter((a) => a.date === today);
	const totalStockUnits = items.reduce((sum, i) => sum + (Number(i.stock) || 0), 0);
	const totalInventoryValue = items.reduce(
		(sum, i) => sum + (Number(i.stock) || 0) * (Number(i.price) || 0),
		0
	);

	return (
		<div className="flex w-full flex-col gap-6">
			{/* Welcome Banner */}
			<div className="relative overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-r from-blue-600/10 via-primary/5 to-amber-500/10 p-6 md:p-8 shadow-xs">
				<div className="flex flex-col gap-2 max-w-2xl">
					<div className="flex items-center gap-2">
						<Badge className="bg-primary text-primary-foreground font-semibold px-2.5 py-0.5 text-xs rounded-full">
							St. Thomas UHC Eye Clinic
						</Badge>
						<span className="text-xs text-muted-foreground">Unified Portal</span>
					</div>
					<h1 className="text-3xl md:text-4xl font-extrabold tracking-tight title-gradient">
						Welcome to Clinic Operations
					</h1>
					<p className="text-sm md:text-base text-muted-foreground">
						Select a department to manage patient care, optometrist appointments, optical frame inventory, batches, and master data.
					</p>
				</div>
			</div>

			{/* Department Portals */}
			<div className="grid grid-cols-1 gap-6 md:grid-cols-2">
				{/* Services / Clinic Card */}
				<Card className="group relative overflow-hidden rounded-3xl border-border/70 bg-card p-6 shadow-xs transition-all hover:border-blue-500/50 hover:shadow-lg">
					<div className="flex items-start justify-between">
						<div className="flex size-12 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
							<Stethoscope className="size-6" />
						</div>
						<Badge variant="outline" className="border-blue-500/30 text-blue-600 text-xs px-2.5 py-0.5 rounded-full">
							Clinic & Exams
						</Badge>
					</div>
					<div className="mt-4 flex flex-col gap-1">
						<h3 className="text-xl font-bold">Services & Clinical Care</h3>
						<p className="text-xs text-muted-foreground">
							Appointments, patient clinical prescriptions, exams, and consultation reports.
						</p>
					</div>

					<div className="my-5 grid grid-cols-2 gap-3 rounded-2xl bg-muted/40 p-3 text-xs">
						<div className="flex flex-col gap-0.5">
							<span className="text-muted-foreground">Today's Queue</span>
							<span className="text-lg font-bold tabular-nums">{todayAppts.length} appointments</span>
						</div>
						<div className="flex flex-col gap-0.5">
							<span className="text-muted-foreground">Patient Records</span>
							<span className="text-lg font-bold tabular-nums">{patients.length} registered</span>
						</div>
					</div>

					<div className="flex items-center gap-2">
						<Link href="/services" className="w-full">
							<Button className="w-full gap-2 rounded-xl">
								<span>Open Clinic Dashboard</span>
								<ArrowRight className="size-4" />
							</Button>
						</Link>
					</div>
				</Card>

				{/* Shop / Inventory Card */}
				<Card className="group relative overflow-hidden rounded-3xl border-border/70 bg-card p-6 shadow-xs transition-all hover:border-emerald-500/50 hover:shadow-lg">
					<div className="flex items-start justify-between">
						<div className="flex size-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
							<Package className="size-6" />
						</div>
						<Badge variant="outline" className="border-emerald-500/30 text-emerald-600 text-xs px-2.5 py-0.5 rounded-full">
							Optical & Inventory
						</Badge>
					</div>
					<div className="mt-4 flex flex-col gap-1">
						<h3 className="text-xl font-bold">Shop & Optical Inventory</h3>
						<p className="text-xs text-muted-foreground">
							Frames, lenses, sunglasses, spectacles, stock batches, and defects tracking.
						</p>
					</div>

					<div className="my-5 grid grid-cols-2 gap-3 rounded-2xl bg-muted/40 p-3 text-xs">
						<div className="flex flex-col gap-0.5">
							<span className="text-muted-foreground">Stock Valuation</span>
							<span className="text-lg font-bold tabular-nums">{formatMoney(totalInventoryValue)}</span>
						</div>
						<div className="flex flex-col gap-0.5">
							<span className="text-muted-foreground">Catalog products</span>
							<span className="text-lg font-bold tabular-nums">{items.length} products</span>
						</div>
					</div>

					<div className="flex items-center gap-2">
						<Link href="/shop" className="w-full">
							<Button className="w-full gap-2 rounded-xl" variant="secondary">
								<span>Open Shop Dashboard</span>
								<ArrowRight className="size-4" />
							</Button>
						</Link>
					</div>
				</Card>
			</div>

			{/* Quick Shortcuts */}
			<div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
				<Link href="/services/appointments" className="block">
					<Card className="p-4 hover:bg-muted/40 transition-colors rounded-2xl border-border/70 flex flex-col gap-2">
						<Calendar className="size-5 text-blue-500" />
						<span className="text-sm font-semibold">Appointments</span>
						<span className="text-xs text-muted-foreground">View & filter schedule</span>
					</Card>
				</Link>
				<Link href="/services/records" className="block">
					<Card className="p-4 hover:bg-muted/40 transition-colors rounded-2xl border-border/70 flex flex-col gap-2">
						<Users className="size-5 text-indigo-500" />
						<span className="text-sm font-semibold">Patient Records</span>
						<span className="text-xs text-muted-foreground">Prescriptions & details</span>
					</Card>
				</Link>
				<Link href="/shop/glasses" className="block">
					<Card className="p-4 hover:bg-muted/40 transition-colors rounded-2xl border-border/70 flex flex-col gap-2">
						<Boxes className="size-5 text-emerald-500" />
						<span className="text-sm font-semibold">Product Catalog</span>
						<span className="text-xs text-muted-foreground">Glasses, frames, specs</span>
					</Card>
				</Link>
				<Link href="/shop/batches/inventory" className="block">
					<Card className="p-4 hover:bg-muted/40 transition-colors rounded-2xl border-border/70 flex flex-col gap-2">
						<Layers className="size-5 text-amber-500" />
						<span className="text-sm font-semibold">Batch Receiving</span>
						<span className="text-xs text-muted-foreground">In-transit & received</span>
					</Card>
				</Link>
			</div>
		</div>
	);
}
