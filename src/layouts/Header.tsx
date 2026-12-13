import { ArrowUpRight, ChevronRight, Menu, SquareTerminal, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePageContext } from "vike-react/usePageContext";

import { useTranslation } from "../i18n";
import { PERSONAL_INFO } from "../mydata/data";

type NavLink = {
  key: "home" | "articles" | "blog" | "projects" | "certs";
  href: string;
  external?: boolean;
};

const navLinks: readonly NavLink[] = [
  { key: "home", href: "/" },
  { key: "articles", href: "/articles" },
  { key: "blog", href: "https://fuji-blog.netlify.app/", external: true },
  { key: "projects", href: "/projects" },
  { key: "certs", href: "/certifications" },
] as const;

function CommandMenu() {
  const { t } = useTranslation();
  const dialog = useRef<HTMLDialogElement>(null);
  function openMenu() {
    dialog.current?.showModal();
    dialog.current?.querySelector("a")?.focus();
  }

  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k" || event.isComposing)
        return;
      if (document.querySelector("dialog[open]")) return;
      event.preventDefault();
      openMenu();
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  return (
    <>
      <button
        type="button"
        aria-label={t.menu.jump}
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Control+K"
        onClick={() => openMenu()}
        className="desktop-header-nav ml-5 cursor-pointer items-center gap-2 p-2 font-mono text-xs text-face/70 hover:text-blush focus-visible:outline-blush"
      >
        <SquareTerminal size={18} />
        <kbd className="hidden lg:inline">⌘K</kbd>
      </button>
      <dialog
        ref={dialog}
        aria-label={t.menu.jump}
        className="fixed inset-0 m-auto w-[min(90vw,26rem)] rounded-xl border border-face/20 bg-ink p-3 font-mono text-sm text-face backdrop:bg-black/70 backdrop:backdrop-blur-sm"
        onKeyDown={(event) => {
          if (event.ctrlKey || event.metaKey || event.altKey || event.nativeEvent.isComposing)
            return;
          if (!["ArrowDown", "ArrowUp", "j", "k"].includes(event.key)) return;
          event.preventDefault();
          const links = Array.from(event.currentTarget.querySelectorAll("a"));
          const current = links.findIndex((link) => link === event.target);
          const delta = event.key === "ArrowDown" || event.key === "j" ? 1 : -1;
          links[(current + delta + links.length) % links.length]?.focus();
        }}
      >
        <div className="mb-2 flex items-center justify-between border-b border-face/15 px-3 pb-2 text-blush">
          <span>~ $ {t.menu.jump}</span>
          <button
            type="button"
            aria-label={t.menu.close}
            className="cursor-pointer p-2"
            onClick={() => dialog.current?.close()}
          >
            esc ×
          </button>
        </div>
        {navLinks.map(({ key, href, external }) => (
          <a
            key={key}
            href={href}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
            onClick={() => dialog.current?.close()}
            className="flex justify-between rounded-md px-3 py-3 hover:bg-face/10 focus:bg-face focus:text-ink focus:outline-none"
          >
            <span>{t.nav[key]}</span>
            <span className="opacity-65">{external ? "↗" : "cd " + href}</span>
          </a>
        ))}
        <div
          aria-hidden="true"
          className="mt-2 flex gap-5 border-t border-face/15 px-3 pt-3 pb-1 text-xs text-face/60"
        >
          <span>j ↓</span>
          <span>k ↑</span>
          <span className="ml-auto">enter ↵</span>
        </div>
      </dialog>
    </>
  );
}

function LanguageToggle() {
  const { language, toggleLanguage, t } = useTranslation();
  const nextLanguage = language === "ja" ? "EN" : "JA";

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      data-language={language}
      aria-label={`${t.languageToggleLabel}: ${language.toUpperCase()}`}
      title={t.languageToggleLabel}
      className="language-toggle"
    >
      <span className="language-toggle__label">lang</span>
      <span className="language-toggle__value">{language.toUpperCase()}</span>
      <span aria-hidden="true" className="language-toggle__next">
        -&gt; {nextLanguage}
      </span>
    </button>
  );
}

function MobileMenu({ pathname }: { pathname: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { t } = useTranslation();
  const close = () => dialog.current?.close();

  useEffect(() => {
    dialog.current?.setAttribute("closedby", "any");
    const desktop = window.matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)");
    const onChange = () => {
      if (desktop.matches) close();
    };
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    close();
  }, [pathname]);

  return (
    <>
      <button
        type="button"
        aria-label={t.menu.open}
        aria-haspopup="dialog"
        aria-controls="mobile-navigation"
        className="mobile-trigger h-11 w-11 cursor-pointer items-center justify-center text-face focus-visible:outline-blush"
        onClick={() => dialog.current?.showModal()}
      >
        <ChevronRight size={16} strokeWidth={2.5} className="-mr-1 text-blush" />
        <Menu size={23} />
      </button>
      <dialog
        id="mobile-navigation"
        ref={dialog}
        aria-label={t.menu.jump}
        className="mobile-terminal fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md overflow-y-auto overscroll-contain bg-ink text-face backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      >
        <div className="flex min-h-full flex-col px-6">
          <div className="flex items-center justify-between py-4">
            <a href="/" onClick={close} className="font-geist text-xl font-semibold">
              {PERSONAL_INFO.url}
            </a>
            <button
              type="button"
              aria-label={t.menu.close}
              onClick={close}
              className="-mr-2 grid size-11 cursor-pointer place-items-center focus-visible:outline-blush"
            >
              <X size={23} />
            </button>
          </div>

          <nav aria-label={t.menu.jump} className="my-auto px-1 py-5">
            <div
              aria-hidden="true"
              className="relative flex h-[clamp(4rem,13dvh,8rem)] items-end pb-4 font-mono text-base"
            >
              <span className="text-blush">~ $</span>&nbsp;tree
              <svg
                viewBox="0 0 144 104"
                className="absolute right-0 bottom-1 h-full text-blush"
                fill="currentColor"
              >
                <g transform="rotate(-23 72 52)">
                  <ellipse
                    cx="72"
                    cy="52"
                    rx="73"
                    ry="19"
                    stroke="currentColor"
                    fill="none"
                    opacity=".65"
                  />
                  <circle cx="130" cy="41" r="3" />
                </g>
                <circle
                  cx="72"
                  cy="52"
                  r="42"
                  stroke="currentColor"
                  strokeDasharray="1 4"
                  fill="none"
                  opacity=".65"
                />
                <g transform="rotate(16 72 52)">
                  <path
                    className="fill-face"
                    d="M60 18h24v4h8v5h6v9h4v18h4v12h-8v8h-7v6H80v4H64v-4H53v-6h-7v-8h-8V54h4V36h4v-9h6v-5h8Z"
                  />
                  <path className="fill-ink" d="M56 48h5v13h-5zM83 48h5v13h-5z" />
                  <path d="M49 62h9v5h-9zM86 62h9v5h-9z" />
                </g>
                <path
                  transform="rotate(-23 72 52)"
                  d="M-1 52A73 19 0 0 0 145 52"
                  className="stroke-ink"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  transform="rotate(-23 72 52)"
                  d="M-1 52A73 19 0 0 0 145 52"
                  stroke="currentColor"
                  fill="none"
                />
                <path d="M22 16v6h-6v2h6v6h2v-6h6v-2h-6v-6ZM122 78v4h-4v2h4v4h2v-4h4v-2h-4v-4Z" />
              </svg>
            </div>
            {navLinks.map(({ key, href, external }, index) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
              return (
                <a
                  key={key}
                  href={href}
                  onClick={close}
                  aria-current={active ? "page" : undefined}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  style={{ animationDelay: `${index * 38}ms` }}
                  className="terminal-entry relative flex min-h-14 items-center gap-3 pl-11 font-display text-[clamp(1.45rem,7.5vw,2.1rem)] leading-tight text-face/70 focus-visible:outline-blush active:text-blush aria-[current]:text-face"
                >
                  {t.nav[key]}
                  {external && <ArrowUpRight aria-hidden="true" size={20} />}
                  {active && <span aria-hidden="true" className="h-[.9em] w-[.34em] bg-blush" />}
                </a>
              );
            })}
          </nav>
          <div className="flex items-center justify-between border-t border-face/15 py-4 font-mono text-sm text-face/65">
            <span>{t.languageLabel}</span>
            <LanguageToggle />
          </div>
        </div>
      </dialog>
    </>
  );
}

export default function Header() {
  const pageContext = usePageContext();
  const { urlPathname } = pageContext;
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsScrolled(currentScrollY > 30);
      if (currentScrollY > lastScrollY && currentScrollY > 80) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
      setLastScrollY(currentScrollY);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [lastScrollY]);

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-50 py-4 transition-all duration-500 ease-out md:py-6 ${isVisible ? "translate-y-0" : "-translate-y-full"} ${
        isScrolled
          ? "border-face/8 border-b bg-ink/70 shadow-2xl backdrop-blur-2xl"
          : "border-transparent border-b bg-transparent"
      }`}
    >
      <div className="container mx-auto flex items-center justify-between px-4 md:px-6 lg:px-12">
        <a
          href="/"
          className="relative z-50 flex items-center gap-2 text-xl font-semibold text-face md:text-2xl"
        >
          <svg
            aria-hidden="true"
            className="size-7 -rotate-12 text-blush"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M7 2h10v2h3v4h2v8h-2v3h-4v2H8v-2H4v-3H2V8h2V4h3z" />
            <path className="fill-ink" d="M7 10h2v5H7zM15 10h2v5h-2z" />
            <path fill="#c07b69" d="M4 15h3v2H4zM17 15h3v2h-3z" />
          </svg>
          {PERSONAL_INFO.url}
        </a>

        <div className="desktop-header-nav ml-auto items-center gap-5">
          <nav className="flex items-center gap-5 lg:gap-7">
            {navLinks.map(({ key, href, external }) => {
              const isActive = href === "/" ? urlPathname === "/" : urlPathname.startsWith(href);
              return (
                <a
                  key={key}
                  href={href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  className={`group inline-flex items-center gap-1 font-mono text-[0.78rem] tracking-[0.08em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blush ${
                    isActive ? "text-face hover:text-face" : "text-face/55 hover:text-face"
                  }`}
                >
                  {isActive && (
                    <span className="text-blush" aria-hidden="true">
                      &gt;
                    </span>
                  )}
                  {t.nav[key]}
                  {external && (
                    <span
                      className="text-[0.7rem] text-current opacity-65 transition-opacity group-hover:opacity-100"
                      aria-hidden="true"
                    >
                      ↗
                    </span>
                  )}
                  {isActive && (
                    <span className="h-3 w-px animate-pulse bg-face" aria-hidden="true" />
                  )}
                </a>
              );
            })}
          </nav>
          <div className="border-face/10 border-l pl-4">
            <LanguageToggle />
          </div>
        </div>
        <CommandMenu />
        <MobileMenu pathname={urlPathname} />
      </div>
    </header>
  );
}
