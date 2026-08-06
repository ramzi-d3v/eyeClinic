import { AudienceMix } from "@/components/audience-mix";
import { BrowserShare } from "@/components/browser-share";
import { OnlineNow } from "@/components/online-now";
import { TopCountries } from "@/components/top-countries";
import { TopPages } from "@/components/top-pages";
import { TopReferrers } from "@/components/top-referrers";
import { TrafficSourcesChart } from "@/components/traffic-sources-chart";
import { VisitorsChart } from "@/components/visitors-chart";
import { WebVitals } from "@/components/web-vitals";
import {
	appointmentTypes,
	bookingSources,
	clinicPerformance,
	inClinicNow,
	patientMix,
	referringPractices,
	servicesVisits,
	topDiagnoses,
	topServices,
} from "@/components/services-shared";

// Business 1 — Clinic / Optical Services. Same UI components as the Inventory
// dashboard, but every figure comes from services-shared.js, so the two are
// fully independent of each other.
export function ServicesDashboard() {
	return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* <VisitorsChart
                data={servicesVisits}
                delta={9.4}
                description="Patients seen in the last 12 months."
                label="Patients" />
            <OnlineNow
                areas={inClinicNow}
                delta={11.5}
                label="patients in clinic"
                tooltip="Checked in and not yet departed."
                value="23" />
            <TopPages
                columnLabel="Service"
                description="Most booked services in the last 12 months."
                rows={topServices}
                title="Top services"
                valueLabel="Bookings" />
            <TopCountries
                columnLabel="Condition"
                description="Most recorded diagnoses in the last 12 months."
                rows={topDiagnoses}
                title="Top diagnoses"
                valueLabel="Cases" />
            <TrafficSourcesChart
                description="How appointments were booked in the last 12 months."
                rows={bookingSources}
                title="Bookings by source" />
            <AudienceMix
                description="Visit split by patient type in the last 12 months."
                segments={patientMix}
                title="Patient mix" />
            <BrowserShare
                description="Share of appointments by visit reason."
                items={appointmentTypes}
                title="Appointment types" />
            <TopReferrers
                columnLabel="Practice"
                description="Practices sending the most patient referrals."
                rows={referringPractices}
                title="Referring practices"
                valueLabel="Referrals" />
            <WebVitals
                description="Operational averages across all completed visits."
                title="Clinic performance"
                vitals={clinicPerformance} /> */}
        </div>
    );
}
