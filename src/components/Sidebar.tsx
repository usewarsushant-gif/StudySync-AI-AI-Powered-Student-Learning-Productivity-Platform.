import { useState } from 'react';
import { ELENA_AVATAR_URL } from '../data/initialData';
import type { NavSection } from '../types';

interface SidebarProps {
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
}

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: string }> = [
  { id: 'dashboard', label: 'Study dashboard', icon: 'today' },
  { id: 'notes', label: 'AI notes & readings', icon: 'description' },
  { id: 'flashcards', label: 'Flashcards & prep', icon: 'style' },
  { id: 'focus', label: 'Focus & tasks', icon: 'timer' },
  { id: 'courses', label: 'Courses', icon: 'school' },
];

export function Sidebar({ activeNav, onSelectNav }: SidebarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const handleNavClick = (id: NavSection) => {
    onSelectNav(id);
    setMobileMenuOpen(false);
  };

  return (
    <aside className="w-full lg:w-64 shrink-0 bg-light-surface-container-low p-gutter-lg flex flex-col justify-between lg:min-h-screen">
      <div className="flex flex-col gap-gutter-xl">
        {/* Brand Mark */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="flex items-center gap-gutter-sm text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded-DEFAULT"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-DEFAULT bg-light-primary text-light-on-primary shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                menu_book
              </span>
            </span>
            <div className="flex items-baseline gap-gutter-xs whitespace-nowrap shrink-0">
              <span className="font-headline text-title-lg text-light-on-surface">StudySync</span>
              <span className="font-mono text-mono-sm text-light-secondary">AI</span>
            </div>
          </button>
          <button
            type="button"
            aria-label="Toggle navigation"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-DEFAULT bg-light-surface-container text-light-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>

        {/* Primary Navigation */}
        <nav
          aria-label="Primary"
          className={`${mobileMenuOpen ? 'flex' : 'hidden'} lg:flex flex-col gap-gutter-xs`}
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[40px] rounded-DEFAULT font-label text-label-lg text-left transition-colors duration-state-change ease-out whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                  isActive
                    ? 'bg-light-surface-container-lowest text-light-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container'
                }`}
              >
                <span
                  className="material-symbols-outlined text-[20px] shrink-0"
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Student Profile */}
      <div className="hidden lg:flex items-center gap-gutter-sm pt-gutter-lg border-t border-light-outline-variant">
        {avatarFailed ? (
          <div
            aria-label="Elena Vance"
            className="w-10 h-10 rounded-full shrink-0 bg-light-primary text-light-on-primary flex items-center justify-center font-title text-title-sm"
          >
            EV
          </div>
        ) : (
          <img
            src={ELENA_AVATAR_URL}
            alt="Elena Vance"
            referrerPolicy="no-referrer"
            onError={() => setAvatarFailed(true)}
            className="w-10 h-10 rounded-full object-cover shrink-0 bg-light-surface-container"
          />
        )}
        <div className="min-w-0 flex flex-col">
          <span className="font-title text-title-sm text-light-on-surface truncate">Elena Vance</span>
          <span className="font-body text-body-sm text-light-on-surface-variant truncate">
            M.A. Philosophy &amp; CogSci
          </span>
        </div>
      </div>
    </aside>
  );
}
