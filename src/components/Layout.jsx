import { NavLink, useLocation } from 'react-router-dom';
import ConnectionStatus from './ConnectionStatus';
import { useBench } from '../hooks/useBench';
import { useTheme } from '../hooks/useTheme';
import { useLanguage } from '../hooks/useLanguage';

function NavItem({ to, step, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
          isActive
            ? 'bg-brand-blue/15 text-brand-blue border border-brand-blue/30'
            : 'text-tx-muted hover:text-tx-primary hover:bg-surface-1 border border-transparent'
        }`
      }
    >
      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-surface-1 text-xs font-bold shrink-0">
        {step}
      </span>
      <span className="leading-tight">{label}</span>
    </NavLink>
  );
}

export default function Layout({ children }) {
  const { simEnabled } = useBench();
  const { theme, toggleTheme } = useTheme();
  const { language, switchLanguage, languages, t } = useLanguage();

  const navItems = [
    { to: '/status',    step: 1, label: t.nav.systemStatus },
    { to: '/motors',    step: 2, label: t.nav.motorProfiles },
    { to: '/recipes',   step: 3, label: t.nav.testRecipes },
    { to: '/telemetry', step: 4, label: t.nav.telemetry },
  ];

  return (
    <div className="min-h-screen flex bg-surface-0 text-tx-primary">
      {/* Sidebar */}
      <aside className="w-60 bg-surface-0 border-r border-border/50 flex flex-col shrink-0 fixed inset-y-0 left-0 z-10">
        {/* Brand */}
        <div className="px-5 py-5 border-b border-border-subtle flex items-center justify-between">
          <div>
            <h1 className="text-base font-bold text-tx-primary leading-tight tracking-tight">
              {t.layout.brand}
            </h1>
            <span className="text-xs font-semibold text-brand-blue tracking-wider">
              {t.layout.supervisor}
            </span>
          </div>
          <div className="flex items-center gap-1">
            {/* Language Toggle */}
            <div className="flex rounded overflow-hidden border border-border text-[10px] font-semibold mr-1">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => switchLanguage(lang.code)}
                  className={`px-1.5 py-1 transition-colors ${
                    language === lang.code
                      ? 'bg-brand-blue text-white'
                      : 'bg-surface-1 text-tx-muted hover:text-tx-primary'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-1.5 rounded-lg text-tx-muted hover:text-tx-primary hover:bg-surface-2 transition-colors"
              title={theme === 'dark' ? t.layout.switchToLight : t.layout.switchToDark}
            >
              {theme === 'dark' ? (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path d="M10 2a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 2zM10 15a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 15zM10 7a3 3 0 100 6 3 3 0 000-6zM15.657 5.404a.75.75 0 10-1.06-1.06l-1.061 1.06a.75.75 0 001.06 1.06l1.06-1.06zM6.464 14.596a.75.75 0 10-1.06-1.06l-1.06 1.06a.75.75 0 001.06 1.06l1.06-1.06zM18 10a.75.75 0 01-.75.75h-1.5a.75.75 0 010-1.5h1.5A.75.75 0 0118 10zM5 10a.75.75 0 01-.75.75h-1.5a.75.75 0 010-1.5h1.5A.75.75 0 015 10zM14.596 15.657a.75.75 0 001.06-1.06l-1.06-1.061a.75.75 0 10-1.06 1.06l1.06 1.06zM5.404 6.464a.75.75 0 001.06-1.06l-1.06-1.06a.75.75 0 10-1.06 1.06l1.06 1.06z" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path fillRule="evenodd" d="M7.455 2.004a.75.75 0 01.26.77 7 7 0 009.958 7.967.75.75 0 011.067.853A8.5 8.5 0 116.647 1.921a.75.75 0 01.808.083z" clipRule="evenodd" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Connection */}
        <div className="px-5 py-3 border-b border-border-subtle">
          <ConnectionStatus />
        </div>

        {/* Simulation banner */}
        {simEnabled && (
          <div className="px-4 py-2 bg-brand-yellow/10 border-b border-brand-yellow/20">
            <span className="text-[10px] font-semibold text-brand-yellow tracking-wider leading-none">
              {t.layout.simMode}
            </span>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavItem key={item.to} {...item} />
          ))}
        </nav>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-border-subtle text-[10px] text-tx-faintest">
          {t.layout.footer}
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-60 p-6">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
