import {
  Clock3,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Youtube,
} from "lucide-react";

import type { PageRoute } from "../data/templeData";
import { TEMPLE_IMAGES } from "../data/templeData";
import { SacredImage } from "./SacredImage";

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

const TEMPLE_LINKS: { label: string; route: PageRoute }[] = [
  { label: "Home", route: "home" },
  { label: "About Us", route: "about-us" },
  { label: "Temple Timings", route: "temple-timings" },
  { label: "Gallery", route: "gallery" },
];

const DEVOTEE_LINKS: { label: string; route: PageRoute }[] = [
  { label: "Online Booking", route: "online-booking" },
  { label: "Donations & Seva", route: "donations" },
  { label: "Administration", route: "administration" },
  { label: "Contact Us", route: "contact-us" },
];

const SOCIAL_LINKS = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61597156651114",
    icon: Facebook,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/sriayyappakshetram/",
    icon: Instagram,
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@SriayyappaKshetram",
    icon: Youtube,
  },
];

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="w-full border-t border-secondary-fixed-dim/30 bg-primary text-on-primary">
      <div className="mx-auto max-w-7xl px-4 pt-10 pb-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-8 border-b border-white/15 pb-8 sm:grid-cols-2 lg:grid-cols-12">
          {/* BRAND & CONTACT */}
          <div className="flex flex-col gap-3.5 lg:col-span-4">
            <button
              type="button"
              onClick={() => onNavigate("home")}
              className="group flex w-fit cursor-pointer items-center gap-3.5 text-left focus:outline-none"
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-secondary-fixed-dim/50 bg-white shadow-sm sm:h-16 sm:w-16">
                <SacredImage
                  src={TEMPLE_IMAGES.logo}
                  alt="Sri Ayyappa Kshetram Logo"
                  className="h-full w-full scale-[1.03] object-cover"
                  fallbackTitle="SAK"
                />
              </div>

              <div>
                <span className="block text-lg font-bold tracking-[-0.01em] text-white transition-colors group-hover:text-secondary-fixed-dim">
                  Sri Ayyappa Kshetram
                </span>
              </div>
            </button>

            <div className="flex flex-col gap-2 text-xs text-white/80 sm:text-sm">
              <div className="flex items-start gap-2">
                <MapPin
                  size={15}
                  className="mt-0.5 shrink-0 text-secondary-fixed-dim"
                />
                <span className="leading-6">
                  <strong className="font-semibold text-white">
                    C.P.W.D Quarters
                  </strong>
                  , Kamaraj Salai, K.K. Nagar, Chennai – 600078, Tamil Nadu,
                  India.
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <a
                  href="tel:+914423660000"
                  className="inline-flex cursor-pointer items-center gap-1.5 tabular-nums transition-colors hover:text-secondary-fixed-dim"
                >
                  <Phone size={14} className="text-secondary-fixed-dim" />
                  <span>+91 44 2366 0000</span>
                </a>

                <a
                  href="mailto:sriayyappakshetram1973@gmail.com"
                  className="inline-flex cursor-pointer items-center gap-1.5 transition-colors hover:text-secondary-fixed-dim"
                >
                  <Mail size={14} className="text-secondary-fixed-dim" />
                  <span>sriayyappakshetram1973@gmail.com</span>
                </a>
              </div>

              {/* SOCIAL LINKS */}
              <div className="mt-2 flex items-center gap-2.5">
                {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-secondary-fixed-dim transition-colors hover:border-secondary-fixed-dim hover:bg-secondary-fixed-dim hover:text-primary"
                  >
                    <Icon size={16} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* TEMPLE LINKS */}
          <div className="lg:col-span-2 lg:pl-4">
            <h3 className="font-label-md uppercase text-secondary-fixed-dim">
              Temple
            </h3>

            <ul className="mt-3 flex flex-col gap-2">
              {TEMPLE_LINKS.map((item) => (
                <li key={item.route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.route)}
                    className="cursor-pointer text-sm text-white/80 transition-colors hover:text-secondary-fixed-dim focus:outline-none"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* DEVOTEE SERVICES */}
          <div className="lg:col-span-3">
            <h3 className="font-label-md uppercase text-secondary-fixed-dim">
              Devotee Services
            </h3>

            <ul className="mt-3 flex flex-col gap-2">
              {DEVOTEE_LINKS.map((item) => (
                <li key={item.route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.route)}
                    className="cursor-pointer text-sm text-white/80 transition-colors hover:text-secondary-fixed-dim focus:outline-none"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* DARSHAN TIMINGS */}
          <div className="lg:col-span-3">
            <h3 className="font-label-md uppercase text-secondary-fixed-dim">
              Darshan Timings
            </h3>

            <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-white/10 bg-white/5 p-3.5 text-xs text-white/85">
              <Clock3
                size={15}
                className="mt-0.5 shrink-0 text-secondary-fixed-dim"
              />

              <div className="space-y-2">
                <p>
                  <span className="font-semibold text-white">Morning:</span>{" "}
                  05:30 AM – 10:30 AM
                </p>

                <p>
                  <span className="font-semibold text-white">Evening:</span>{" "}
                  05:30 PM – 08:30 PM
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* COPYRIGHT */}
        <div className="flex flex-col items-center justify-between gap-2 pt-5 text-center text-xs text-white/65 sm:flex-row sm:text-left">
          <span>
            &copy; 1973–2026 Sri Ayyappa Kshetram, Chennai. All rights reserved.
          </span>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 sm:justify-end">
            <span>
              Developed by{" "}
              <a
                href="https://www.jgntechnologies.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-secondary-fixed-dim underline-offset-4 transition-colors hover:text-white hover:underline"
              >
                JGN Technologies
              </a>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}