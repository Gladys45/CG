"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { FaFacebookF, FaInstagram } from "react-icons/fa";
import { FaXTwitter, FaArrowRightLong } from "react-icons/fa6";
import { FiYoutube } from "react-icons/fi";

type QuickLink = {
  name: string;
  href: string;
};

type HeroSectionProps = {
  videoSrc?: string;
  headline: string;
  ctaText?: string;
  ctaHref?: string;
  quickLinks?: QuickLink[];
  overlayClassName?: string;
  whiteLogo?: string; // Add white logo prop
};

const DEFAULT_QUICK_LINKS: QuickLink[] = [
  { name: "Properties", href: "/properties" },
  { name: "Team", href: "/team" },
  { name: "Services", href: "/services" },
  { name: "Contact", href: "/contact_us" },
];

const DEFAULT_SOCIALS = [
  { href: "https://x.com/cupitalgroup?s=11", label: "X", Icon: FaXTwitter },
  {
    href: "https://www.instagram.com/cupitalgroup?igsh=MThkOTk2enJ5OHdjbw%3D%3D",
    label: "Instagram",
    Icon: FaInstagram,
  },
  {
    href: "https://www.facebook.com/?_rdc=2&_rdr",
    label: "Facebook",
    Icon: FaFacebookF,
  },
  {
    href: "https://youtube.com/@cupitalgroup?si=YIam0uP25CYVhvtj",
    label: "YouTube",
    Icon: FiYoutube,
  },
];

export default function HeroSection({
  headline,
  videoSrc = "/assets/BOSCO.mp4",
  ctaText = "EXPLORE MORE",
  ctaHref = "/services",
  quickLinks = DEFAULT_QUICK_LINKS,
  overlayClassName = "bg-black/45",
  whiteLogo, // New prop for white logo
}: HeroSectionProps) {
  return (
    <section className="relative h-screen overflow-hidden bg-black">
      {/* Video Background */}
      <video
        src={videoSrc}
        loop
        preload="auto"
        autoPlay
        muted
        playsInline
        className="absolute inset-0 h-full w-full object-cover"
      />
      
      {/* Overlay */}
      <div className={`absolute inset-0 ${overlayClassName}`} />

      {/* White Logo - Positioned at top left */}
      {whiteLogo && (
        <div className="absolute top-6 left-6 z-[10001] md:top-8 md:left-8">
          <Image
            src={whiteLogo}
            alt="Logo"
            width={140}
            height={70}
            priority
            className="h-auto w-[120px] md:w-[140px]"
          />
        </div>
      )}

      {/* Hero Content */}
      <motion.div
        className="absolute inset-0 z-[10000] flex items-center justify-center px-4"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="flex flex-col items-center text-center gap-6 max-w-4xl">
          {/* Headline */}
          <h1 className="text-white text-3xl font-bold leading-tight sm:text-4xl md:text-5xl lg:text-6xl">
            {headline}
          </h1>

          {/* CTA Button */}
          <Link
            href={ctaHref}
            className="inline-flex items-center gap-3 rounded-sm bg-primary px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white transition-all duration-300 hover:bg-primary/90 hover:scale-105"
          >
            <span>{ctaText}</span>
            <FaArrowRightLong className="text-sm" />
          </Link>

          {/* Social Links - Hidden on mobile, visible on desktop */}
          <div className="hidden md:flex flex-row items-center gap-4 mt-8">
            {DEFAULT_SOCIALS.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="text-white/70 transition-all duration-300 hover:text-white hover:scale-110"
              >
                <Icon className="text-lg lg:text-xl" />
              </a>
            ))}
          </div>

          {/* Social Links - Visible on mobile */}
          <div className="flex md:hidden flex-row items-center gap-4 mt-4">
            {DEFAULT_SOCIALS.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="text-white/70 transition-all duration-300 hover:text-white"
              >
                <Icon className="text-base" />
              </a>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}