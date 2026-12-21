import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Home, Sparkles } from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { cn } from "@/lib/utils";

// Hosting answers this path with HTTP 404 while still serving the app.
const NOT_FOUND_PATH = "/404";

// Render for unknown routes and for items the server confirmed missing (e.g. `/page/:id`).
// The redirect is irreversible: never render while loading, on other errors, or before auth resolves.
export default function NotFound() {
  const [, setLocation] = useLocation();
  const { theme } = useTheme();
  const isLight = theme === "light";

  useEffect(() => {
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);

    // Full-page navigation: a client-side route change sends no request, so no 404 status.
    if (window.location.pathname.replace(/\/$/, "") !== NOT_FOUND_PATH) {
      window.location.replace(NOT_FOUND_PATH);
    }

    return () => robots.remove();
  }, []);

  const handleGoHome = () => {
    setLocation("/");
  };

  return (
    <div className="dreams-cosmic-bg min-h-screen w-full flex items-center justify-center p-4">
      <Card
        className={cn(
          "w-full max-w-lg mx-4 shadow-2xl border backdrop-blur-md",
          isLight
            ? "border-[#14532d]/20 bg-white/95 text-[#081f14]"
            : "border-[#ef4444]/25 bg-[#0a2417]/95 text-white",
        )}
      >
        <CardContent className="pt-8 pb-8 text-center">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-[#dc2626]/20 rounded-full animate-pulse" />
              <AlertCircle className="relative h-16 w-16 text-[#ef4444]" />
            </div>
          </div>

          <h1
            className={cn(
              "font-display text-5xl font-bold mb-2",
              isLight ? "text-[#b91c1c]" : "text-[#ffdd76]",
            )}
          >
            404
          </h1>

          <h2
            className={cn(
              "text-xl font-semibold mb-4",
              isLight ? "text-[#081f14]" : "text-white",
            )}
          >
            Page Not Found
          </h2>

          <p
            className={cn(
              "mb-8 leading-relaxed",
              isLight ? "text-[#2b4236]" : "text-emerald-100/80",
            )}
          >
            Sorry, the page you are looking for doesn&apos;t exist.
            <br />
            It may have been moved or deleted.
          </p>

          <div
            id="not-found-button-group"
            className="flex flex-col sm:flex-row gap-3 justify-center"
          >
            <Button
              onClick={handleGoHome}
              className="bg-gradient-to-r from-[#dc2626] to-[#b91c1c] hover:brightness-110 text-white px-6 py-2.5 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg"
            >
              <Sparkles className="w-4 h-4 mr-2 text-[#ffdd76]" />
              Send a Free Card
            </Button>
            <Button
              variant="outline"
              onClick={handleGoHome}
              className={cn(
                "px-6 py-2.5 rounded-xl",
                isLight
                  ? "border-[#14532d]/25 text-[#14532d]"
                  : "border-white/20 text-white hover:bg-white/10",
              )}
            >
              <Home className="w-4 h-4 mr-2" />
              Go Home
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
