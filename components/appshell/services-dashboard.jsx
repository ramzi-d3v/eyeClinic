import Header from "../services/header";
import { AppointmentsTable } from "@/components/services/appointments-table";

export function ServicesDashboard() {
  return (
    <div className="w-full">
      <Header />
      <div className="mt-8">
        <AppointmentsTable />
      </div>
    </div>
  )
}
