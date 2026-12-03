import Settings from "@/components/Settings";
import AuthGate from "@/components/AuthGate";

export const metadata = { title: "Settings" };

export default function Page() {
  return (
    <AuthGate>
      <Settings />
    </AuthGate>
  );
}
