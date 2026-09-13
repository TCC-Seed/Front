import { useState, useEffect } from "react";
import LandingPage from "@/pages/LandingPage";
import LoginPage from "@/pages/LoginPage";

type Page = "home" | "login";

function getPage(): Page {
  return window.location.hash === "#/login" ? "login" : "home";
}

export default function App() {
  const [page, setPage] = useState<Page>(getPage);

  useEffect(() => {
    const handler = () => setPage(getPage());
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);

  const navigate = (p: Page) => {
    window.location.hash = p === "login" ? "#/login" : "#/";
  };

  return (
    <div style={{ background: "#0d1117", minHeight: "100vh", color: "#e8f0ea" }}>
      {page === "home" ? (
        <LandingPage onNavigate={navigate} />
      ) : (
        <LoginPage onNavigate={navigate} />
      )}
    </div>
  );
}
