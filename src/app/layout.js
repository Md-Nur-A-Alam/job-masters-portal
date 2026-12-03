import "./globals.css";
import { LangProvider } from "@/components/LangProvider";
import Nav from "@/components/Nav";

export const metadata = {
  title: "CSE Teaching Career Hub",
  description: "Lecturer jobs at Bangladeshi private universities and M.Sc. admission at BUET, KUET, CUET and RUET",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-slate-50 text-slate-900">
        <LangProvider>
          <Nav />
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">{children}</main>
          <footer className="py-6 text-center text-xs text-slate-500">
            Data lives in src/data/*.json. Salaries without a source are estimates. Verify every deadline on the official portal.
          </footer>
        </LangProvider>
      </body>
    </html>
  );
}
