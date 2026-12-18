"use client";

import { useState } from "react";
import Link from "next/link";
import { LogoMark, Wordmark } from "./LogoMark";
import { MenuIcon } from "./Icons";
import { useAuth } from "@/lib/hooks/useAuth";
import { useProfileDisplayName } from "@/lib/hooks/useProfileDisplayName";
import { copy as UI_COPY } from "@/lib/uiResources";
import { HomeProfileModal } from "./HomeProfileCTA";

type NavItem = {
  label: string;
  href: string;
};

type LanguageItem = {
  code: "pt" | "en" | "uk";
  label: string;
  href: string;
};

type SiteHeaderProps = {
  brandHref: string;
  navItems: NavItem[];
  languages: LanguageItem[];
  activeLanguage: "pt" | "en" | "uk";
  menuOpenLabel: string;
  menuCloseLabel: string;
};

export function SiteHeader({
  brandHref,
  navItems,
  languages,
  activeLanguage,
  menuOpenLabel,
  menuCloseLabel,
}: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const { user } = useAuth();
  const displayName = useProfileDisplayName(user);
  const avatarInitial = Array.from(displayName.trim())[0]?.toUpperCase() || "U";

  return (
    <header className="site-header">
      <div className="header-inner container">
        <Link href={brandHref} className="brand" aria-label="troCASH">
          <span style={{ display: "inline-flex", transform: "translateY(1px)" }}>
            <LogoMark size={92} />
          </span>
          <Wordmark compact />
        </Link>

        <nav className={`main-nav ${open ? "main-nav--open" : ""}`}>
          {navItems.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </a>
          ))}
          <div className="mobile-language-list" aria-label={UI_COPY[activeLanguage].languageLabel}>
            {languages.map((lang) => (
              <Link
                href={lang.href}
                key={`mobile-${lang.code}`}
                className={`mobile-language-button ${lang.code === activeLanguage ? "active" : ""}`}
                aria-current={lang.code === activeLanguage ? "page" : undefined}
                onClick={() => {
                  setLanguageOpen(false);
                  setOpen(false);
                }}
              >
                {lang.code.toUpperCase()}
              </Link>
            ))}
          </div>
        </nav>

        <div className="header-actions">
          <div className="mobile-language-switch">
            <button
              type="button"
              className="mobile-language-trigger"
              aria-label={UI_COPY[activeLanguage].languageLabel}
              aria-expanded={languageOpen}
              onClick={() => setLanguageOpen((value) => !value)}
            >
              {activeLanguage.toUpperCase()}
            </button>
            {languageOpen && (
              <div className="mobile-language-popover" role="menu">
                {languages.map((lang) => (
                  <Link
                    href={lang.href}
                    key={`popover-${lang.code}`}
                    className={lang.code === activeLanguage ? "active" : ""}
                    aria-current={lang.code === activeLanguage ? "page" : undefined}
                    onClick={() => {
                      setLanguageOpen(false);
                      setOpen(false);
                    }}
                  >
                    {lang.code.toUpperCase()}
                  </Link>
                ))}
              </div>
            )}
          </div>
          <div className="language-list" aria-label={UI_COPY[activeLanguage].languageLabel}>
            {languages.map((lang) => (
              <Link
                href={lang.href}
                className={`lang ${lang.code === activeLanguage ? "lang--active" : ""}`}
                key={lang.code}
                aria-current={lang.code === activeLanguage ? "page" : undefined}
              >
                {lang.label}
              </Link>
            ))}
          </div>
          {user ? (
            <button type="button" onClick={() => setAccountOpen(true)} className="header-avatar" aria-label={displayName || user.email || "Profile"}>
              {avatarInitial}
            </button>
          ) : (
            <Link href={`/auth?lang=${activeLanguage}`} className="header-login">
              {UI_COPY[activeLanguage].login}
            </Link>
          )}
          <button
            className="menu-button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? menuCloseLabel : menuOpenLabel}
            aria-expanded={open}
          >
            <MenuIcon />
          </button>
        </div>
      </div>
      <HomeProfileModal
        copy={UI_COPY[activeLanguage]}
        lang={activeLanguage}
        user={user}
        accountOpen={accountOpen}
        setAccountOpen={setAccountOpen}
      />
    </header>
  );
}
