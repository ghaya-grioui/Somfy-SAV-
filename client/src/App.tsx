import { Switch, Route, Router } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import Home from "@/pages/Home";
import Success from "@/pages/Success";
import Tickets from "@/pages/Tickets";

const queryClient = new QueryClient({ defaultOptions: { queries: { refetchOnWindowFocus: false, retry: 1 } } });

function Header() {
  return (
    <header style={{ backgroundColor: "white", borderBottom: "1px solid #e5e7eb", position: "sticky", top: 0, zIndex: 50, boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 1rem", height: "64px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "2.5rem" }}>
          <a href="#/" style={{ textDecoration: "none" }}>
            <div style={{ color: "#003B5C", fontWeight: 900, fontSize: "1.875rem", letterSpacing: "-0.05em", textTransform: "uppercase" }}>
              Somfy<span style={{ color: "#F9B800" }}>.</span>
            </div>
          </a>
          <nav style={{ display: "flex", gap: "2rem", fontSize: "0.875rem", fontWeight: 700, color: "#003B5C" }}>
            <a href="#/" style={{ color: "#F9B800", textDecoration: "none" }}>SAV</a>
            <a href="#/tickets" style={{ color: "#003B5C", textDecoration: "none" }}>ADMIN</a>
          </nav>
        </div>
      </div>
    </header>
  );
}

function NotFound() {
  return <div style={{ textAlign: "center", padding: "5rem" }}><h1 style={{ color: "#003B5C" }}>Page non trouvée</h1><a href="#/">Retour à l'accueil</a></div>;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router hook={useHashLocation}>
        <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", fontFamily: "Inter, system-ui, sans-serif", backgroundColor: "#f8fafc" }}>
          <Header />
          <main style={{ flex: 1, display: "flex", flexDirection: "column" }}>
            <Switch>
              <Route path="/" component={Home} />
              <Route path="/success" component={Success} />
              <Route path="/tickets" component={Tickets} />
              <Route component={NotFound} />
            </Switch>
          </main>
        </div>
      </Router>
      <Toaster />
    </QueryClientProvider>
  );
}
