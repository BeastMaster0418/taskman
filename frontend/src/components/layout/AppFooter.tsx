const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? "0.1.0";

export default function AppFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="app-footer">
      <p className="app-footer-text">© {year} Task Management</p>
      <p className="app-footer-version">v{APP_VERSION}</p>
    </footer>
  );
}
