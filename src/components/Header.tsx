import { useEffect, useRef, useState } from "react";
import {
  Menu,
  X,
  UserRound,
  ShoppingCart,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

import type { PageRoute } from "../data/templeData";
import { TEMPLE_IMAGES } from "../data/templeData";
import { SacredImage } from "./SacredImage";

interface HeaderProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  onOpenCart: () => void;
  bookingCount: number;
}

const PRIMARY_NAV: { label: string; route: PageRoute }[] = [
  { label: "Home", route: "home" },
  { label: "About Us", route: "about-us" },
  { label: "Online Booking", route: "online-booking" },
  { label: "Timings", route: "temple-timings" },
  { label: "Gallery", route: "gallery" },
  { label: "Donations", route: "donations" },
  { label: "Contact", route: "contact-us" },
];

const MORE_NAV: { label: string; route: PageRoute }[] = [
  { label: "Festivals", route: "festivals" },
  { label: "Services", route: "services" },
  { label: "Administration", route: "administration" },
];

const ALL_NAV_ITEMS: { label: string; route: PageRoute }[] = [
  { label: "Home", route: "home" },
  { label: "About Us", route: "about-us" },
  { label: "Online Booking", route: "online-booking" },
  { label: "Temple Timings", route: "temple-timings" },
  { label: "Gallery", route: "gallery" },
  { label: "Festivals", route: "festivals" },
  { label: "Services", route: "services" },
  { label: "Administration", route: "administration" },
  { label: "Donations & Seva", route: "donations" },
  { label: "Contact Us", route: "contact-us" },
];

interface CartButtonProps {
  bookingCount: number;
  active: boolean;
  onClick: () => void;
  mobile?: boolean;
}

function CartButton({
  bookingCount,
  active,
  onClick,
  mobile = false,
}: CartButtonProps) {
  const hasItems = bookingCount > 0;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Open Booking Cart${
        hasItems ? `, ${bookingCount} items` : ""
      }`}
      title="Booking Cart"
      className={`
        relative flex shrink-0 cursor-pointer items-center justify-center rounded-full
        border transition-colors duration-200 focus:outline-none
        ${mobile ? "h-9 w-9" : "h-10 w-10"}
        ${
          active
            ? "border-[#A77A23] bg-[#E9B949] text-[#39080D]"
            : "border-[#E5DAC6] bg-[#FBF8F1] text-[#681018] hover:border-[#C99A36] hover:bg-[#F5ECD9]"
        }
      `}
    >
      <ShoppingCart size={mobile ? 17 : 18} strokeWidth={1.9} />

      {hasItems && (
        <span
          aria-label={`${bookingCount} items in cart`}
          className={`
            absolute -right-1 -top-1 flex items-center justify-center
            rounded-full border-2 border-white bg-[#E9B949] font-bold text-[#39080D]
            ${
              mobile
                ? "h-[18px] min-w-[18px] px-1 text-[9px]"
                : "h-5 min-w-5 px-1 text-[10px]"
            }
          `}
        >
          {bookingCount > 99 ? "99+" : bookingCount}
        </span>
      )}
    </button>
  );
}

export function Header({
  currentPage,
  onNavigate,
  onOpenCart,
  bookingCount,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(event.target as Node)) {
        setMoreOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleNavClick = (route: PageRoute) => {
    setMobileMenuOpen(false);
    setMoreOpen(false);
    onNavigate(route);
  };

  const handleOpenCart = () => {
    setMobileMenuOpen(false);
    setMoreOpen(false);
    onOpenCart();
  };

  const isActive = (route: PageRoute) => currentPage === route;
  const isMoreActive = MORE_NAV.some((item) => item.route === currentPage);
  const isProfileActive = currentPage === "profile";
  const isCartActive = currentPage === "booking-cart";

  return (
    <header className="fixed left-0 top-0 z-50 w-full border-b border-[#E5DAC6] bg-white/95 shadow-[0_2px_16px_rgba(57,8,13,0.05)] backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:grid lg:grid-cols-[auto_1fr_auto] lg:px-8">
        {/* LOGO & TITLE */}
        <button
          type="button"
          onClick={() => handleNavClick("home")}
          aria-label="Sri Ayyappa Kshetram - Home"
          className="group flex min-w-0 shrink-0 cursor-pointer items-center gap-3 text-left focus:outline-none"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E5DAC6] bg-white sm:h-12 sm:w-12">
            <SacredImage
              src={TEMPLE_IMAGES.logo}
              alt="Sri Ayyappa Kshetram Logo"
              className="h-full w-full scale-[1.03] object-cover"
              fallbackTitle="SAK"
            />
          </div>

          <span className="truncate whitespace-nowrap text-[15px] font-bold leading-tight tracking-[-0.015em] text-[#4A0D12] transition-colors group-hover:text-[#681018] sm:text-[18px] xl:text-[19px]">
            Sri Ayyappa Kshetram
          </span>
        </button>

        {/* SINGLE-ROW DESKTOP NAVIGATION */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center justify-center gap-1 lg:flex xl:gap-1.5"
        >
          {PRIMARY_NAV.map((item) => {
            const active = isActive(item.route);

            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNavClick(item.route)}
                aria-current={active ? "page" : undefined}
                className={`
                  cursor-pointer whitespace-nowrap rounded-lg px-3 py-2
                  text-[13px] transition-colors duration-150 focus:outline-none xl:px-3.5
                  ${
                    active
                      ? "bg-[#681018] font-semibold text-white"
                      : "font-medium text-[#564940] hover:bg-[#F8F3E9] hover:text-[#4A0D12]"
                  }
                `}
              >
                {item.label}
              </button>
            );
          })}

          {/* MORE DROPDOWN */}
          <div ref={moreRef} className="relative">
            <button
              type="button"
              onClick={() => setMoreOpen((prev) => !prev)}
              aria-expanded={moreOpen}
              className={`
                inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg
                px-3 py-2 text-[13px] transition-colors duration-150 focus:outline-none xl:px-3.5
                ${
                  isMoreActive
                    ? "bg-[#681018] font-semibold text-white"
                    : "font-medium text-[#564940] hover:bg-[#F8F3E9] hover:text-[#4A0D12]"
                }
              `}
            >
              More
              <ChevronDown
                size={15}
                className={`transition-transform duration-150 ${
                  moreOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {moreOpen && (
              <div className="absolute right-0 top-full mt-2 w-48 overflow-hidden rounded-xl border border-[#E5DAC6] bg-white p-1.5 shadow-lg">
                {MORE_NAV.map((item) => {
                  const active = isActive(item.route);
                  return (
                    <button
                      key={item.route}
                      type="button"
                      onClick={() => handleNavClick(item.route)}
                      aria-current={active ? "page" : undefined}
                      className={`
                        flex w-full cursor-pointer items-center justify-between rounded-lg
                        px-3 py-2 text-left text-[13px] transition-colors focus:outline-none
                        ${
                          active
                            ? "bg-[#681018] font-semibold text-white"
                            : "font-medium text-[#564940] hover:bg-[#F8F3E9] hover:text-[#4A0D12]"
                        }
                      `}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        {/* DESKTOP ACTIONS */}
        <div className="hidden shrink-0 items-center justify-end gap-2.5 lg:flex">
          <CartButton
            bookingCount={bookingCount}
            active={isCartActive}
            onClick={handleOpenCart}
          />

          <button
            type="button"
            onClick={() => handleNavClick("profile")}
            aria-label="My Profile"
            title="My Profile"
            aria-current={isProfileActive ? "page" : undefined}
            className={`
              flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center
              rounded-full transition-colors duration-200 focus:outline-none
              ${
                isProfileActive
                  ? "bg-[#E9B949] text-[#39080D]"
                  : "bg-[#681018] text-white hover:bg-[#4A0D12]"
              }
            `}
          >
            <UserRound size={18} strokeWidth={1.9} />
          </button>
        </div>

        {/* MOBILE ACTIONS */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => handleNavClick("online-booking")}
            className="cursor-pointer rounded-lg bg-[#E9B949] px-3 py-2 text-xs font-semibold text-[#39080D] transition-colors hover:bg-[#D9A736] focus:outline-none sm:px-4"
          >
            Book Pooja
          </button>

          <CartButton
            bookingCount={bookingCount}
            active={isCartActive}
            onClick={handleOpenCart}
            mobile
          />

          <button
            type="button"
            onClick={() => handleNavClick("profile")}
            aria-label="My Profile"
            title="My Profile"
            aria-current={isProfileActive ? "page" : undefined}
            className={`
              flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center
              rounded-full transition-colors focus:outline-none
              ${
                isProfileActive
                  ? "bg-[#E9B949] text-[#39080D]"
                  : "bg-[#681018] text-white hover:bg-[#4A0D12]"
              }
            `}
          >
            <UserRound size={17} />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close Menu" : "Open Menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#4A0D12] transition-colors hover:bg-[#F5ECD9] focus:outline-none"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* MOBILE NAVIGATION DRAWER */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="max-h-[calc(100dvh-76px)] overflow-y-auto border-t border-[#E5DAC6] bg-white shadow-xl lg:hidden"
        >
          <nav
            aria-label="Mobile Navigation"
            className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
          >
            {ALL_NAV_ITEMS.map((item) => {
              const active = isActive(item.route);

              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNavClick(item.route)}
                  aria-current={active ? "page" : undefined}
                  className={`
                    flex w-full cursor-pointer items-center justify-between
                    rounded-lg px-4 py-3 text-left text-sm
                    transition-colors focus:outline-none
                    ${
                      active
                        ? "bg-[#681018] font-semibold text-white"
                        : "font-medium text-[#564940] hover:bg-[#F8F3E9] hover:text-[#4A0D12]"
                    }
                  `}
                >
                  {item.label}
                  {active && <ChevronRight size={16} />}
                </button>
              );
            })}

            <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-[#EFE6D5] pt-4">
              <button
                type="button"
                onClick={() => handleNavClick("online-booking")}
                className="cursor-pointer rounded-lg bg-[#E9B949] px-3 py-2.5 text-xs font-semibold text-[#39080D] transition-colors hover:bg-[#D9A736] focus:outline-none"
              >
                Book Pooja
              </button>

              <button
                type="button"
                onClick={handleOpenCart}
                className="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#681018] px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#4A0D12] focus:outline-none"
              >
                <ShoppingCart size={15} />
                Booking Cart
                {bookingCount > 0 && (
                  <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#E9B949] px-1 text-[10px] font-bold text-[#39080D]">
                    {bookingCount > 99 ? "99+" : bookingCount}
                  </span>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleNavClick("profile")}
              className={`
                mt-2 flex cursor-pointer items-center justify-center gap-2
                rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors focus:outline-none
                ${
                  isProfileActive
                    ? "border-[#681018] bg-[#681018] text-white"
                    : "border-[#E5DAC6] text-[#681018] hover:bg-[#F8F3E9]"
                }
              `}
            >
              <UserRound size={15} />
              My Profile
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}