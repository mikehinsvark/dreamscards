import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { normalizeRepCode } from "@shared/catalog";
import { useEffect } from "react";
import { toast } from "sonner";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { loginErrorMessage } from "./const";
import { RepHubGateModal } from "./components/RepHubGateModal";
import { RepHubGateProvider } from "./contexts/RepHubGateContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import CardViewer from "./pages/CardViewer";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import RepHub from "./pages/RepHub";

function ReplicatedRepRoute({ params }: { params: { repId: string } }) {
  const validRep = normalizeRepCode(params.repId);
  if (!validRep) {
    return <NotFound />;
  }
  return <Home routeRepCode={validRep} />;
}

function QueryCardRoute() {
  const params =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search)
      : null;
  const slug = (params?.get("s") || params?.get("card") || "").trim();
  const rep = normalizeRepCode(params?.get("rep"));
  if (!slug) {
    return <Home routeRepCode={rep} />;
  }
  return <CardViewer slug={slug} routeRepCode={rep} />;
}

function Router() {
  return (
    <Switch>
      <Route path="/">{() => <Home />}</Route>
      <Route path="/card" component={QueryCardRoute} />
      <Route path="/card/" component={QueryCardRoute} />
      <Route path="/reps" component={RepHub} />
      <Route path="/reps/" component={RepHub} />
      <Route path="/c/:slug">
        {(params) => <CardViewer slug={params.slug} />}
      </Route>
      <Route path="/:repId/c/:slug">
        {(params) => (
          <CardViewer
            slug={params.slug}
            routeRepCode={normalizeRepCode(params.repId)}
          />
        )}
      </Route>
      <Route path="/404" component={NotFound} />
      <Route path="/:repId/" component={ReplicatedRepRoute} />
      <Route path="/:repId" component={ReplicatedRepRoute} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    const message = loginErrorMessage();
    if (message) toast.error(message);
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark" switchable>
        <TooltipProvider>
          <RepHubGateProvider>
            <Toaster position="bottom-right" />
            <Router />
            <RepHubGateModal />
          </RepHubGateProvider>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
