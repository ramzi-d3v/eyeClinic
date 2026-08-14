"use client";

import * as React from "react";
import Link from "next/link";

import { useServices } from "@/lib/services-store";
import { Badge } from "@/components/ui/badge";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";

// Matches the routes under app/services/appointments/by-service/.
const SERVICE_SLUGS = {
	"Eye exam": "eye-exam",
	"Contact lens fitting": "contact-lens-fitting",
	"Frame fitting": "frame-fitting",
	"Follow-up": "follow-up",
	"LASIK consult": "lasik-consult",
	"Pediatric exam": "pediatric-exam",
};

/**
 * AppointmentsByServiceSummary
 * Appointment counts grouped by service. Shared between the Reports
 * dashboard and its own dedicated /shop/reports/appointments-by-service
 * page. Each row links through to that service's filtered appointments list.
 */
export function AppointmentsByServiceSummary() {
	const { appointments } = useServices();

	const serviceBreakdown = React.useMemo(() => {
		const counts = {};
		for (const a of appointments) counts[a.service] = (counts[a.service] || 0) + 1;
		return Object.entries(counts).sort((a, b) => b[1] - a[1]);
	}, [appointments]);

	return (
		<div className="overflow-hidden rounded-lg border">
			<div className="border-b bg-muted px-4 py-2 text-sm font-medium">Appointments by service</div>
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Service</TableHead>
						<TableHead className="text-right">Count</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{serviceBreakdown.length ? (
						serviceBreakdown.map(([service, count]) => {
							const slug = SERVICE_SLUGS[service];
							return (
								<TableRow key={service}>
									<TableCell className="font-medium">
										{slug ? (
											<Link
												href={`/services/appointments/by-service/${slug}`}
												className="hover:underline"
											>
												{service}
											</Link>
										) : (
											service
										)}
									</TableCell>
									<TableCell className="text-right">
										<Badge variant="outline" className="px-1.5 tabular-nums">
											{count}
										</Badge>
									</TableCell>
								</TableRow>
							);
						})
					) : (
						<TableRow>
							<TableCell colSpan={2} className="h-20 text-center text-muted-foreground">
								No appointments recorded yet.
							</TableCell>
						</TableRow>
					)}
				</TableBody>
			</Table>
		</div>
	);
}
