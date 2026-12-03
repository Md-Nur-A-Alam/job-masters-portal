import Assistant from "@/components/Assistant";
import AuthGate from "@/components/AuthGate";

export const metadata = { title: "AI Assistant" };

export default function Page() {
  return (
    <AuthGate>
      <Assistant />
    </AuthGate>
  );
}
