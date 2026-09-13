import LoginForm from "@/components/login/LoginForm";

type Page = "home" | "login";

export default function LoginPage({ onNavigate }: { onNavigate: (p: Page) => void }) {
  return <LoginForm onNavigate={onNavigate} />;
}
