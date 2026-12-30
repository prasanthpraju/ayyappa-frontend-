import { useState } from "react";
import { Menu, X, UserRound, ShoppingCart, ChevronRight } from "lucide-react";

import type { PageRoute } from "../data/templeData";
import { TEMPLE_IMAGES } from "../data/templeData";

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
  { label: "Community", route: "community" },
  { label: "Timings", route: "temple-timings" },
  { label: "Gallery", route: "gallery" },
  { label: "Donations", route: "donations" },
  { label: "Contact", route: "contact-us" },
  { label: "Administration", route: "administration" },
];

const ALL_NAV_ITEMS: { label: string; route: PageRoute }[] = [
  { label: "Home", route: "home" },
  { label: "About Us", route: "about-us" },
  { label: "Community", route: "community" },
  { label: "Online Booking", route: "online-booking" },
  { label: "Temple Timings", route: "temple-timings" },
  { label: "Gallery", route: "gallery" },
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
      aria-label={`Open Booking Cart${hasItems ? `, ${bookingCount} items` : ""}`}
      title="Booking Cart"
      className={`
        relative flex shrink-0 cursor-pointer items-center justify-center
        rounded-full border transition-colors duration-200
        focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C99A36]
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
          className={`
            absolute -right-1 -top-1 flex items-center justify-center
            rounded-full border-2 border-white bg-[#E9B949]
            font-bold text-[#39080D]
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

  const handleNavClick = (route: PageRoute) => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  const handleOpenCart = () => {
    setMobileMenuOpen(false);
    onOpenCart();
  };

  const isActive = (route: PageRoute) => currentPage === route;
  const isProfileActive = currentPage === "profile";
  const isCartActive = currentPage === "booking-cart";

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[#E5DAC6] bg-white/95 shadow-[0_2px_16px_rgba(57,8,13,0.05)] backdrop-blur-md">
      {/* MAIN HEADER */}
      <div
        className="
          mx-auto flex h-[64px] w-full max-w-[1440px]
          items-center justify-between gap-2 px-3
          sm:h-[72px] sm:gap-4 sm:px-6
          lg:h-[76px] lg:px-8
          lg:grid lg:grid-cols-[auto_1fr_auto]
        "
      >
        {/* LOGO AND TEMPLE NAME */}
        <button
          type="button"
          onClick={() => handleNavClick("home")}
          aria-label="Sri Ayyappa Kshetram - Home"
          className="
            flex min-w-0 flex-1 cursor-pointer items-center gap-2
            text-left focus:outline-none
            sm:gap-3 lg:flex-none
          "
        >
          <div
            className="
              flex h-10 w-10 shrink-0 items-center justify-center
              overflow-hidden rounded-full border border-[#E5DAC6] bg-white
              sm:h-12 sm:w-12 lg:h-14 lg:w-14
            "
          >
            <img
              src={TEMPLE_IMAGES.logo}
              alt="Sri Ayyappa Kshetram Logo"
              className="h-full w-full object-contain p-0.5"
              loading="eager"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          </div>

          <span
            className="
              min-w-0 truncate whitespace-nowrap
              text-[12px] font-bold leading-tight tracking-tight
              text-[#4A0D12]
              sm:text-[15px]
              md:text-[17px]
              lg:text-[19px]
            "
          >
            Sri Ayyappa Kshetram
          </span>
        </button>

        {/* DESKTOP NAVIGATION */}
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
                  cursor-pointer whitespace-nowrap rounded-lg
                  px-3 py-2 text-[13px] transition-colors
                  focus:outline-none xl:px-3.5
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
              flex h-10 w-10 shrink-0 cursor-pointer items-center
              justify-center rounded-full transition-colors
              focus:outline-none focus-visible:ring-2
              focus-visible:ring-[#C99A36]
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
        <div className="flex shrink-0 items-center gap-1.5 lg:hidden sm:gap-2">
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
              flex h-9 w-9 shrink-0 cursor-pointer items-center
              justify-center rounded-full transition-colors
              focus:outline-none focus-visible:ring-2
              focus-visible:ring-[#C99A36]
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
            className="
              flex h-9 w-9 shrink-0 cursor-pointer items-center
              justify-center rounded-lg text-[#4A0D12]
              transition-colors hover:bg-[#F5ECD9]
              focus:outline-none focus-visible:ring-2
              focus-visible:ring-[#C99A36]
            "
          >
            {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      {/* MOBILE NAVIGATION DRAWER */}
      {mobileMenuOpen && (
        <>
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 top-[64px] z-[-1] bg-black/30 lg:hidden"
          />

          <div
            id="mobile-navigation"
            className="
              max-h-[calc(100dvh-64px)] overflow-y-auto
              border-t border-[#E5DAC6] bg-white shadow-xl
              lg:hidden
            "
          >
            <nav
              aria-label="Mobile Navigation"
              className="
                mx-auto flex w-full max-w-7xl flex-col
                gap-1 px-3 py-3 sm:px-6 sm:py-4
              "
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
                      flex w-full cursor-pointer items-center
                      justify-between rounded-lg px-4 py-3
                      text-left text-sm transition-colors
                      focus:outline-none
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

              {/* MOBILE BOOKING ACTIONS */}
              <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-[#EFE6D5] pt-4">
                <button
                  type="button"
                  onClick={() => handleNavClick("online-booking")}
                  className="
                    cursor-pointer rounded-lg bg-[#E9B949]
                    px-3 py-3 text-xs font-semibold text-[#39080D]
                    transition-colors hover:bg-[#D9A736]
                  "
                >
                  Book Pooja
                </button>

                <button
                  type="button"
                  onClick={handleOpenCart}
                  className="
                    flex cursor-pointer items-center justify-center
                    gap-2 rounded-lg bg-[#681018] px-3 py-3
                    text-xs font-semibold text-white
                    transition-colors hover:bg-[#4A0D12]
                  "
                >
                  <ShoppingCart size={15} />
                  Booking Cart
                  {bookingCount > 0 && (
                    <span
                      className="
                        flex h-[18px] min-w-[18px] items-center
                        justify-center rounded-full bg-[#E9B949]
                        px-1 text-[10px] font-bold text-[#39080D]
                      "
                    >
                      {bookingCount > 99 ? "99+" : bookingCount}
                    </span>
                  )}
                </button>
              </div>

              {/* PROFILE */}
              <button
                type="button"
                onClick={() => handleNavClick("profile")}
                className={`
                  mt-2 flex cursor-pointer items-center
                  justify-center gap-2 rounded-lg border
                  px-4 py-3 text-xs font-semibold transition-colors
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
        </>
      )}
    </header>
  );
}
