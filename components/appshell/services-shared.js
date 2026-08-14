// Data for the Services (Business 1) dashboard only. Deliberately not shared
// with inventory-shared.js — the two dashboards are independent, they just
// render through the same UI components.
export const servicesVisits = [
	{ month: "January", patients: 268 },
	{ month: "February", patients: 302 },
	{ month: "March", patients: 341 },
	{ month: "April", patients: 318 },
	{ month: "May", patients: 396 },
	{ month: "June", patients: 421 },
	{ month: "July", patients: 372 },
	{ month: "August", patients: 448 },
	{ month: "September", patients: 430 },
	{ month: "October", patients: 476 },
	{ month: "November", patients: 512 },
	{ month: "December", patients: 358 },
];

export const inClinicNow = [
	{ label: "Waiting room", share: 48 },
	{ label: "In consultation", share: 39 },
	{ label: "Diagnostics", share: 13 },
];

export const topServices = [
	{ path: "Comprehensive eye exam", visits: 2840, delta: 6.2 },
	{ path: "Contact lens fitting", visits: 1120, delta: 14.1 },
	{ path: "Cataract assessment", visits: 860, delta: -3.4 },
	{ path: "Glaucoma screening", visits: 705, delta: 8.7 },
	{ path: "Paediatric vision test", visits: 430, delta: 2.9 },
];

export const topDiagnoses = [
	{ condition: "Myopia", cases: 1840, delta: 5.2 },
	{ condition: "Cataract", cases: 962, delta: 8.1 },
	{ condition: "Dry eye syndrome", cases: 745, delta: -1.4 },
	{ condition: "Astigmatism", cases: 690, delta: 3.6 },
	{ condition: "Glaucoma", cases: 418, delta: 0.9 },
	{ condition: "Conjunctivitis", cases: 276, delta: 12.2 },
];

export const bookingSources = [
	{ source: "Walk-in", bookings: 2410 },
	{ source: "Online booking", bookings: 1980 },
	{ source: "GP referral", bookings: 1240 },
	{ source: "Phone", bookings: 870 },
	{ source: "Follow-up recall", bookings: 640 },
];

export const patientMix = [
	{ label: "Returning patients", share: 58 },
	{ label: "New patients", share: 33 },
	{ label: "Referred in", share: 9 },
];

export const appointmentTypes = [
	{ label: "Routine eye exam", share: 46 },
	{ label: "Follow-up", share: 24 },
	{ label: "Contact lens", share: 14 },
	{ label: "Surgical consult", share: 11 },
	{ label: "Emergency", share: 5 },
];

export const referringPractices = [
	{ host: "St. Thomas Family Practice", referrals: 312 },
	{ host: "Riverside Medical Centre", referrals: 248 },
	{ host: "Grace Community Clinic", referrals: 176 },
	{ host: "Northgate Paediatrics", referrals: 121 },
	{ host: "Lakeside GP Surgery", referrals: 94 },
];

export const clinicPerformance = [
	{
		label: "Wait time",
		name: "Check-in to consultation",
		value: "14 min",
		delta: 3,
		deltaLabel: "shorter vs prior month",
		suffix: " min",
	},
	{
		label: "Consultation",
		name: "Average time with clinician",
		value: "22 min",
		delta: 2,
		deltaLabel: "longer vs prior month",
		suffix: " min",
	},
	{
		label: "No-show rate",
		name: "Booked appointments missed",
		value: "4.8%",
		delta: 1.2,
		deltaLabel: "lower vs prior month",
		suffix: "%",
	},
];
