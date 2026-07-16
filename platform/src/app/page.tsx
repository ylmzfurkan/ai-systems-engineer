import { getModules, toSummary } from "@/lib/content";
import { DashboardClient } from "@/components/DashboardClient";

export default function Dashboard() {
  const modules = getModules().map(toSummary);   // build sırasında dosyadan okunur
  return <DashboardClient modules={modules} />;
}
