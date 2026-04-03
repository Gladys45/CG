"use client";

import Image from "next/image";
import Link from "next/link";
import classNames from "classnames";
import { useEffect, useState, useCallback, useMemo } from "react";
import { useWindowScroll } from "react-use";
import { usePathname, useRouter } from "next/navigation";
import { CgMenu, CgChevronDown } from "react-icons/cg";
import { IoClose, IoSearch, IoPersonOutline } from "react-icons/io5";

import myImage from "/public/assets/NEWCUPITAL-02.png";
import { supabaseBrowser } from "@/lib/supabase-browser";

// Types
type NavNode = {
  name: string;
  link?: string;
  children?: NavNode[];
};

type AppUser = {
  id: string;
  authUserId: string;
  email: string;
  role: "USER" | "ADMIN" | "AGENT";
};

// Constants - Moved outside component so they're accessible to all functions
const MENULINKS: NavNode[] = [
  // {
  //   name: "AGENCY",
  //   children: [
  //     { name: "OUR STORY", link: "/#our_story" },
  //     { name: "OUR TEAM", link: "/#team" },
  //   ],
  // },
  { name: "SERVICES", link: "/services" },
  {
    name: "PROPERTIES",
    children: [
      { name: "OFF PLAN", link: "/categories" },
      { name: "NEW BUILDING", link: "/location" },
    ],
  },
  {
    name: "PROPERTY MANAGEMENT",
    children: [
      {
        name: "RENTAL",
        children: [
          { name: "SHORT STAY", link: "/categories" },
          { name: "LONG STAY", link: "/location" },
        ],
      },
      { name: "HOTEL MANAGEMENT", link: "/sales" },
    ],
  },
  { name: "INVEST IN RWANDA", link: "/invest-rwanda" },
];

const ACCOUNT_LINKS: NavNode = {
  name: "ACCOUNT",
  children: [
    { name: "LOGIN", link: "/account/login" },
    { name: "REGISTER", link: "/account/register" },
  ],
};

// Main Header Component
export default function Header() {
  const [mounted, setMounted] = useState(false);
  const { y } = useWindowScroll();
  const showHeader = mounted ? y >= 100 : false;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [user, setUser] = useState<AppUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  const fetchProfile = useCallback(async (accessToken?: string | null) => {
    if (!accessToken) {
      setUser(null);
      setAuthLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/auth/me", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      });

      if (!response.ok) {
        setUser(null);
        setAuthLoading(false);
        return;
      }

      const result = await response.json();
      setUser(result?.user ?? null);
    } catch (error: any) {
      if (error?.name !== "AbortError") {
        console.error("Failed to load current user:", error);
      }
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const init = async () => {
      try {
        const {
          data: { session },
        } = await supabaseBrowser.auth.getSession();

        if (!active) return;
        await fetchProfile(session?.access_token ?? null);
      } catch (error: any) {
        if (!active) return;

        if (error?.name !== "AbortError") {
          console.error("Initial session load failed:", error);
        }

        setUser(null);
        setAuthLoading(false);
      }
    };

    init();

    const {
      data: { subscription },
    } = supabaseBrowser.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      void fetchProfile(session?.access_token ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [fetchProfile]);

  const handleLogout = async () => {
    try {
      await supabaseBrowser.auth.signOut();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setUser(null);
      setDrawerOpen(false);
      router.refresh();
    }
  };

  const isLoggedIn = !!user;
  const isNormalUser = user?.role === "USER";

  // Placeholder during SSR
  if (!mounted) {
    return (
      <header className="fixed top-0 left-0 w-full z-[10000] bg-white py-2">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center">
              <Image
                src={myImage}
                width={140}
                height={70}
                alt="Logo Cupital"
                priority
              />
            </div>
            <div className="w-10 h-10" />
          </div>
        </div>
      </header>
    );
  }

  return (
    <>
      <header
        className={classNames(
          "fixed top-0 left-0 w-full z-[10000] transition-all duration-300 backdrop-blur-md",
          showHeader
            ? "translate-y-0 opacity-100 bg-white shadow-md py-2"
            : "-translate-y-full opacity-0 py-0"
        )}
      >
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between py-3">
            <Link href="/" className="flex items-center">
              <Image
                src={myImage}
                width={140}
                height={70}
                alt="Logo Cupital"
                priority
                className={classNames(
                  "transition-all duration-300",
                  showHeader ? "invert-0" : "invert"
                )}
              />
            </Link>

            {/* Desktop Menu */}
            <div className="hidden lg:flex items-center gap-6">
              <MenuNav
                variant="desktop"
                isSticky={showHeader}
                onNavigate={() => {}}
              />
              
              <AccountMenu
                variant="desktop"
                user={user}
                authLoading={authLoading}
                onLogout={handleLogout}
              />

              {!authLoading && !isLoggedIn && (
                <Link
                  href={`/account/register?next=${encodeURIComponent(pathname || "/")}`}
                  className="inline-flex items-center justify-center rounded-full bg-black text-white px-5 py-2.5 text-sm font-semibold transition-all duration-300 hover:scale-[1.03] hover:shadow-lg"
                >
                  REGISTER
                </Link>
              )}

              {!authLoading && isLoggedIn && isNormalUser && (
                <Link
                  href="/account"
                  className="inline-flex items-center justify-center rounded-full bg-black text-white px-5 py-2.5 text-sm font-semibold transition-all duration-300 hover:scale-[1.03] hover:shadow-lg"
                >
                  MY ACCOUNT
                </Link>
              )}

              <Link
                href="/contact_us"
                className="inline-flex items-center justify-center rounded-full border border-black px-5 py-2.5 text-sm font-semibold text-black transition-all duration-300 hover:bg-black hover:text-white"
              >
                CONTACT
              </Link>

              <SearchButton />
            </div>

            {/* Mobile Menu Button */}
            <button
              className="lg:hidden inline-flex items-center"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
            >
              <CgMenu className="text-3xl text-black cursor-pointer" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[20000]">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="absolute right-0 top-0 flex h-full w-full max-w-[420px] flex-col bg-[#232A33] px-8 pb-8 pt-6 shadow-2xl">
            <div className="mb-10 flex items-start justify-between">
              <Link href="/" onClick={() => setDrawerOpen(false)}>
                <Image
                  src={myImage}
                  alt="Logo"
                  width={140}
                  height={70}
                  className="h-auto w-[120px] sm:w-[150px]"
                />
              </Link>

              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full text-white"
              >
                <IoClose className="text-[34px]" />
              </button>
            </div>

            <nav className="flex flex-1 flex-col gap-5">
              <MenuNav
                variant="mobile"
                isSticky={false}
                onNavigate={() => setDrawerOpen(false)}
              />

              <div className="mt-6 border-t border-white/20 pt-6">
                <h3 className="text-white text-base font-semibold mb-3">Account</h3>
                <div className="grid grid-cols-1 gap-3">
                  {!authLoading && !isLoggedIn && (
                    <>
                      <Link
                        href={`/account/login?next=${encodeURIComponent(pathname || "/")}`}
                        onClick={() => setDrawerOpen(false)}
                        className="inline-flex w-full justify-center rounded-full border border-white bg-transparent py-3 px-4 text-white font-semibold transition-all duration-300 hover:bg-white hover:text-primary"
                      >
                        Login
                      </Link>

                      <Link
                        href={`/account/register?next=${encodeURIComponent(pathname || "/")}`}
                        onClick={() => setDrawerOpen(false)}
                        className="inline-flex w-full justify-center rounded-full bg-white py-3 px-4 text-primary font-semibold transition-all duration-300 hover:opacity-90"
                      >
                        Create Account
                      </Link>
                    </>
                  )}

                  {!authLoading && isLoggedIn && isNormalUser && (
                    <>
                      <Link
                        href="/account"
                        onClick={() => setDrawerOpen(false)}
                        className="inline-flex w-full justify-center rounded-full border border-white bg-transparent py-3 px-4 text-white font-semibold transition-all duration-300 hover:bg-white hover:text-primary"
                      >
                        My Account
                      </Link>

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="inline-flex w-full justify-center rounded-full bg-white py-3 px-4 text-primary font-semibold transition-all duration-300 hover:opacity-90"
                      >
                        Logout
                      </button>
                    </>
                  )}

                  <Link
                    href="/contact_us"
                    onClick={() => setDrawerOpen(false)}
                    className="inline-flex w-full justify-center rounded-full bg-black py-3 px-4 text-white font-semibold transition-all duration-300 hover:opacity-90"
                  >
                    Contact
                  </Link>
                </div>
              </div>
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}

// MenuNav Component
function MenuNav({
  variant,
  isSticky,
  onNavigate,
}: {
  variant: "desktop" | "mobile";
  isSticky: boolean;
  onNavigate: () => void;
}) {
  const pathname = usePathname() || "";

  return (
    <nav
      className={classNames(
        "flex",
        variant === "mobile" ? "flex-col gap-2" : "flex-row gap-6 items-center"
      )}
    >
      {MENULINKS.map((item, idx) => (
        <MenuItem
          key={`${item.name}-${idx}`}
          item={item}
          variant={variant}
          isSticky={isSticky}
          pathname={pathname}
          onNavigate={onNavigate}
        />
      ))}
    </nav>
  );
}

// MenuItem Component
function MenuItem({
  item,
  variant,
  isSticky,
  pathname,
  onNavigate,
}: {
  item: NavNode;
  variant: "desktop" | "mobile";
  isSticky: boolean;
  pathname: string;
  onNavigate: () => void;
}) {
  const isMobile = variant === "mobile";
  const hasChildren = Array.isArray(item.children) && item.children.length > 0;
  const [open, setOpen] = useState(false);

  const linkTextColor = classNames({
    "text-white": isMobile || !isSticky,
    "text-black": !isMobile && isSticky,
  });

  const underlineColor = classNames({
    "bg-white": isMobile || !isSticky,
    "bg-black": !isMobile && isSticky,
  });

  const wrapperClass = classNames({
    "relative group": true,
    "py-6": !isMobile,
    "py-2": isMobile,
  });

  if (!hasChildren && item.link) {
    const isActive =
      pathname === item.link || (item.link.startsWith("/#") ? pathname === "/" : false);

    return (
      <div className={wrapperClass}>
        <Link
          href={item.link}
          onClick={onNavigate}
          className={classNames("relative !capitalize text-sm font-medium", linkTextColor)}
        >
          {item.name}
          <span
            className={classNames(
              "absolute -bottom-1 left-0 h-0.5 transition-all duration-300",
              underlineColor,
              isActive ? "w-full" : "w-0 group-hover:w-full"
            )}
          />
        </Link>
      </div>
    );
  }

  return (
    <div className={wrapperClass}>
      <button
        type="button"
        onClick={() => {
          if (isMobile) setOpen((p) => !p);
        }}
        className={classNames(
          "relative flex items-center justify-between gap-3 w-full text-sm font-medium",
          linkTextColor
        )}
      >
        <span className="!capitalize">{item.name}</span>
        <span
          className={classNames("transition-all duration-300 text-[19px]", {
            "rotate-180": isMobile && open,
          })}
        >
          <CgChevronDown />
        </span>
        {!isMobile && (
          <span
            className={classNames(
              "absolute -bottom-1 left-0 h-0.5 w-0 group-hover:w-full transition-all duration-300",
              underlineColor
            )}
          />
        )}
      </button>

      <div
        className={classNames(
          "bg-[#1F1F1F] py-3 px-3 text-white flex-col gap-2 z-50 shadow-xl",
          isMobile ? "mt-2 rounded-md" : "absolute mt-6 min-w-[220px] rounded-md",
          isMobile ? (open ? "flex" : "hidden") : "hidden group-hover:flex"
        )}
      >
        {item.children!.map((child, idx) => (
          <DropdownNode
            key={`${child.name}-${idx}`}
            node={child}
            variant={variant}
            onNavigate={onNavigate}
          />
        ))}
      </div>
    </div>
  );
}

// DropdownNode Component
function DropdownNode({
  node,
  variant,
  onNavigate,
}: {
  node: NavNode;
  variant: "desktop" | "mobile";
  onNavigate: () => void;
}) {
  const isMobile = variant === "mobile";
  const hasChildren = Array.isArray(node.children) && node.children.length > 0;
  const [open, setOpen] = useState(false);

  if (!hasChildren && node.link) {
    return (
      <Link
        href={node.link}
        onClick={onNavigate}
        className="py-2 px-3 text-[13px] w-full text-start hover:bg-[#2F2F30] hover:text-primary rounded"
      >
        {node.name}
      </Link>
    );
  }

  return (
    <div className="w-full flex flex-col">
      <button
        type="button"
        onClick={() => {
          if (isMobile) setOpen((p) => !p);
        }}
        className="py-2 px-3 text-[13px] w-full text-start hover:bg-[#2F2F30] hover:text-primary flex items-center justify-between rounded"
      >
        <span>{node.name}</span>
        <span
          className={classNames("transition-all duration-300 text-[19px]", {
            "rotate-180": isMobile && open,
          })}
        >
          <CgChevronDown />
        </span>
      </button>

      <div
        className={classNames(
          "pl-3 mt-1 flex-col gap-1",
          isMobile ? (open ? "flex" : "hidden") : "flex"
        )}
      >
        {node.children!.map((c, idx) => (
          <DropdownNode
            key={`${c.name}-${idx}`}
            node={c}
            variant={variant}
            onNavigate={onNavigate}
          />
        ))}
      </div>
    </div>
  );
}

// AccountMenu Component
function AccountMenu({
  variant,
  user,
  authLoading,
  onLogout,
}: {
  variant: "desktop" | "mobile";
  user: AppUser | null;
  authLoading: boolean;
  onLogout: () => void | Promise<void>;
}) {
  const pathname = usePathname() || "";
  const isMobile = variant === "mobile";

  const accountLinks = useMemo<NavNode>(() => {
    if (!user) {
      return {
        name: "ACCOUNT",
        children: [
          { name: "LOGIN", link: "/account/login" },
          { name: "REGISTER", link: "/account/register" },
        ],
      };
    }

    return {
      name: "ACCOUNT",
      children: [{ name: "MY ACCOUNT", link: "/account" }],
    };
  }, [user]);

  if (isMobile || authLoading) return null;

  const isAccountActive =
    pathname.startsWith("/account") || pathname.startsWith("/admin");

  return (
    <div className="relative group py-6">
      <button type="button" className="relative flex items-center gap-2 text-black">
        <IoPersonOutline className="text-lg" />
        <span className="!capitalize">
          {user ? user.email.split("@")[0] : "ACCOUNT"}
        </span>
        <span className="transition-all duration-300 text-[19px]">
          <CgChevronDown />
        </span>
        <span
          className={classNames(
            "absolute -bottom-1 left-0 h-0.5 bg-black transition-all duration-300",
            isAccountActive ? "w-full" : "w-0 group-hover:w-full"
          )}
        />
      </button>

      <div className="hidden group-hover:flex absolute mt-6 min-w-[220px] rounded-md bg-[#1F1F1F] py-3 px-3 text-white flex-col gap-2 z-50 shadow-xl">
        {accountLinks.children?.map((child, idx) => (
          <Link
            key={`${child.name}-${idx}`}
            href={child.link!}
            className="py-2 px-3 text-[13px] w-full text-start hover:bg-[#2F2F30] hover:text-primary rounded"
          >
            {child.name}
          </Link>
        ))}
        {user && (
          <button
            type="button"
            onClick={onLogout}
            className="py-2 px-3 text-[13px] w-full text-start hover:bg-[#2F2F30] hover:text-primary rounded"
          >
            LOGOUT
          </button>
        )}
      </div>
    </div>
  );
}

// SearchButton Component
function SearchButton() {
  const [isSearching, setIsSearching] = useState(false);

  return (
    <>
      <button onClick={() => setIsSearching(true)} aria-label="Search">
        <IoSearch className="text-2xl cursor-pointer text-black" />
      </button>

      <div
        className={classNames(
          "fixed w-full left-0 top-0 flex flex-col transition-all duration-500 z-[30000]",
          isSearching ? "h-screen" : "h-0"
        )}
      >
        <div
          className={classNames(
            "w-full bg-white overflow-hidden transition-all duration-300",
            isSearching ? "min-h-[23vh]" : "min-h-[0vh]"
          )}
        >
          <div className="max-w-7xl mx-auto px-4 pb-10 pt-16">
            <div className="relative border-b-2 border-black flex items-center">
              <input
                className="w-full bg-transparent outline-none text-2xl sm:text-5xl placeholder:text-black"
                placeholder="Search"
              />
              <button
                onClick={() => setIsSearching(false)}
                className="w-10 h-10 sm:bg-[#F2F2F2] flex items-center justify-center rounded-full hover:w-[45px] hover:h-[45px] duration-300 transition-all"
                aria-label="Close search"
              >
                <IoClose className="text-2xl" />
              </button>
            </div>
            <p className="text-xl mt-2 text-[#4C4C4C]">
              Here you can search anything you need!
            </p>
          </div>
        </div>
        <div className="flex-1 bg-black/70" onClick={() => setIsSearching(false)} />
      </div>
    </>
  );
}