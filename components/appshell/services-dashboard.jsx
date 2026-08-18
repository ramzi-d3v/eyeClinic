"use client";

import * as React from "react";
import Link from "next/link";
import {
	Calendar,
	Clock,
	CheckCircle,
	XCircle,
	AlertCircle,
	Plus,
	Stethoscope,
	Sparkles,
	ArrowRight,
	UserCheck,
	FolderPlus,
} from "lucide-react";
import { toast } from "sonner";

import { useServices, APPOINTMENT_SERVICES } from "@/lib/services-store";
import ServicesHeader from "@/components/services/header";
import { AppointmentsTable } from "@/components/services/appointments-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const todayStr = () => new Date().toISOString().slice(0, 10);

export function ServicesDashboard() {
	const { appointments, updateAppointment } = useServices();

	const today = todayStr();
	const todayAppointments = React.useMemo(() => {
		return appointments
			.filter((a) => a.date === today)
			.sort((a, b) => (a.time || "").localeCompare(b.time || ""));
	}, [appointments, today]);

	const serviceDistribution = React.useMemo(() => {
		const counts = {};
		APPOINTMENT_SERVICES.forEach((s) => {
			counts[s] = 0;
		});
		appointments.forEach((a) => {
			if (counts[a.service] !== undefined) {
				counts[a.service] += 1;
			}
		});
		return Object.entries(counts).map(([name, count]) => ({
			name,
			count,
			percentage: appointments.length ? Math.round((count / appointments.length) * 100) : 0,
		}));
	}, [appointments]);

	const handleStatusChange = async (appt, status) => {
		const { didSucceed } = await updateAppointment(appt.id, { status });
		if (didSucceed) {
			if (status === "Completed") toast.success(`${appt.patientName} marked completed`);
			else if (status === "Cancelled") toast.info(`${appt.patientName} appointment cancelled`);
			else if (status === "No-show") toast.warning(`${appt.patientName} marked no-show`);
			else toast.success(`Appointment status updated to ${status}`);
		} else {
			toast.error("Failed to update status. Please try again.");
		}
	};

	return (
		<div className="flex w-full flex-col gap-6">
			{/* Top Clinical Hub Banner — bleeds to the page edges, no card border */}
			<div className="relative -mx-4 -mt-4 overflow-hidden md:-mx-6 md:-mt-6">
				<div className="absolute inset-0 bg-gradient-to-br from-blue-500/6 via-transparent to-transparent" />
				<div className="pointer-events-none absolute -top-20 -right-20 size-72 rounded-full bg-blue-500/8 blur-3xl" />
				<div className="relative flex flex-col gap-4 px-4 pt-6 pb-8 sm:flex-row sm:items-center sm:justify-between md:px-6">
					<div className="flex flex-col gap-1">
						{/* <div className="flex items-center gap-2">
							<span className="flex size-2 rounded-full bg-blue-500 animate-pulse" />
							<span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
								Clinical Services Hub
							</span>
						</div> */}
						<h2 className="text-4xl font-bold tracking-tight sm:text-3xl title-gradient">Clinic Schedule & Patient Care</h2>
						<p className="max-w-xl text-sm text-muted-foreground">
							Patient consultations, optometrist exams, lens fittings, and schedule management.
						</p>
					</div>
					<div className="flex flex-wrap items-center gap-2.5">
						<Link href="/services/doctors">
							<Button variant="outline" size="sm" className="h-9 gap-1.5 rounded-xl border-border/80 bg-background/80 hover:bg-muted">
								<Stethoscope className="size-3.5" />
								<span>Doctors & Staff</span>
							</Button>
						</Link>
						<Link href="/services/records">
							<Button variant="outline" size="sm" className="h-9 gap-1.5 rounded-xl border-border/80 bg-background/80 hover:bg-muted">
								<FolderPlus className="size-3.5" />
								<span>Patient Records</span>
							</Button>
						</Link>
					</div>
				</div>
			</div>

			{/* KPI Deck */}
			<ServicesHeader />

			{/* Middle Row: Today's Queue & Services Breakdown */}
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
				{/* Today's Live Queue */}
				<Card className="lg:col-span-2 rounded-2xl border-border/70 shadow-xs">
					<CardHeader className="flex flex-row items-center justify-between pb-3">
						<div className="flex items-center gap-2">
							<Clock className="size-4 text-amber-500" />
							<CardTitle className="text-base font-semibold">Today's Appointment Schedule</CardTitle>
						</div>
						<Badge variant="outline" className="text-xs font-medium px-2.5 py-0.5">
							{todayAppointments.length} on schedule
						</Badge>
					</CardHeader>
					<CardContent className="flex flex-col gap-3">
						{todayAppointments.length ? (
							<div className="flex flex-col divide-y divide-border/60">
								{todayAppointments.map((appt) => {
									const isScheduled = appt.status === "Scheduled";
									const isCompleted = appt.status === "Completed";
									const isCancelled = appt.status === "Cancelled";
									const isNoShow = appt.status === "No-show";

									return (
										<div
											key={appt.id}
											className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between hover:bg-muted/30 px-2 rounded-lg transition-colors"
										>
											<div className="flex items-start gap-3">
												<div className="flex size-10 shrink-0 flex-col items-center justify-center rounded-xl bg-muted/60 font-mono text-xs font-semibold">
													<span>{appt.time || "09:00"}</span>
												</div>
												<div className="flex flex-col">
													<div className="flex items-center gap-2">
														<span className="font-semibold text-sm">{appt.patientName}</span>
														<Badge
															variant="outline"
															className={cn(
																"px-1.5 py-0 text-[11px] font-normal",
																isScheduled && "border-blue-500/30 text-blue-600 dark:text-blue-400 bg-blue-500/10",
																isCompleted && "border-green-500/30 text-green-600 dark:text-green-400 bg-green-500/10",
																isCancelled && "border-red-500/30 text-red-600 dark:text-red-400 bg-red-500/10",
																isNoShow && "border-amber-500/30 text-amber-600 dark:text-amber-400 bg-amber-500/10"
															)}
														>
															{appt.status}
														</Badge>
													</div>
													<div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mt-0.5">
														<span>{appt.service}</span>
														<span>·</span>
														<span>{appt.optometrist || "General Optometrist"}</span>
														{appt.phone && (
															<>
																<span>·</span>
																<span>{appt.phone}</span>
															</>
														)}
													</div>
												</div>
											</div>

											{/* Action Buttons for Today's Queue */}
											{isScheduled && (
												<div className="flex items-center gap-1.5 self-end sm:self-center">
													<Button
														size="sm"
														variant="outline"
														className="h-8 gap-1 px-2.5 text-xs text-green-600 border-green-500/30 hover:bg-green-500/10"
														onClick={() => handleStatusChange(appt, "Completed")}
													>
														<CheckCircle className="size-3.5" />
														<span>Complete</span>
													</Button>
													<Button
														size="sm"
														variant="ghost"
														className="h-8 px-2 text-xs text-muted-foreground hover:text-red-600"
														onClick={() => handleStatusChange(appt, "Cancelled")}
													>
														<XCircle className="size-3.5" />
														<span className="sr-only">Cancel</span>
													</Button>
												</div>
											)}
										</div>
									);
								})}
							</div>
						) : (
							<div className="flex h-32 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border/70 p-4 text-center">
								<Calendar className="size-6 text-muted-foreground" />
								<p className="text-sm font-medium">No appointments scheduled for today</p>
								<p className="text-xs text-muted-foreground">
									Book a new consultation or view upcoming appointments below.
								</p>
							</div>
						)}
					</CardContent>
				</Card>

				{/* Service Distribution Summary */}
				<Card className="rounded-2xl border-border/70 shadow-xs flex flex-col justify-between">
					<CardHeader className="pb-3">
						<div className="flex items-center gap-2">
							<Stethoscope className="size-4 text-blue-500" />
							<CardTitle className="text-base font-semibold">Service Breakdown</CardTitle>
						</div>
					</CardHeader>
					<CardContent className="flex flex-col gap-3">
						{serviceDistribution.map((item) => (
							<div key={item.name} className="flex flex-col gap-1">
								<div className="flex items-center justify-between text-xs">
									<span className="font-medium">{item.name}</span>
									<span className="text-muted-foreground tabular-nums">
										{item.count} ({item.percentage}%)
									</span>
								</div>
								<div className="h-2 w-full overflow-hidden rounded-full bg-muted">
									<div
										className="h-full rounded-full bg-primary transition-all"
										style={{ width: `${Math.max(item.percentage, 4)}%` }}
									/>
								</div>
							</div>
						))}
					</CardContent>
				</Card>
			</div>

			{/* Master Appointments Table */}
			<div className="rounded-2xl border border-border/70 bg-card p-4 shadow-xs">
				<div className="mb-4 flex items-center justify-between">
					<div>
						<h3 className="text-lg font-bold">All Clinical Appointments</h3>
						<p className="text-xs text-muted-foreground">
							Filter by status, service category, date range, or doctor.
						</p>
					</div>
				</div>
				<AppointmentsTable />
			</div>
		</div>
	);
}
