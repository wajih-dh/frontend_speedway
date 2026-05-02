import "./globals.css";
import type { Metadata } from "next";
import { ThemeProvider } from "@/app/components/ThemeProvider"; 
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "speedway",
  description: "OmniConnect Dashboard",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="antialiased bg-background text-foreground min-h-screen">
        <ThemeProvider 
          attribute="class" 
          defaultTheme="system" 
          enableSystem={true}
        >
          {children}
          
          {/* Toaster rigeltou bech dima el alwen mte3ou tkoun clear */}
          <Toaster 
            position="top-right" 
            toastOptions={{
              className: "dark:bg-[#111] dark:text-white dark:border-[#262626] bg-white text-[#0f172a] border border-slate-200 shadow-xl",
              style: {
                borderRadius: '12px',
                fontSize: '14px',
                fontWeight: '600',
              },
            }} 
          />
        </ThemeProvider>
      </body>
    </html>
  );
}