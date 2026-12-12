"use client";

import React, { useState } from "react";

interface Testimonial {
  name: string;
  username: string;
  location: string;
  body: string;
  img: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    name: "Arjun Menon",
    username: "@arjun.kochi",
    location: "Kochi, Kerala",
    body: "Walfet rebuilt our e-commerce storefront from scratch. Checkout speed doubled and mobile orders surged in the first month.",
    img: "https://plus.unsplash.com/premium_photo-1682092603230-1ce7cf8ca451?w=150&h=150&fit=crop&crop=faces",
  },
  {
    name: "Fathima Al Mansoori",
    username: "@fathima.dxb",
    location: "Dubai, UAE",
    body: "From domain setup to AI workflow integration, Walfet delivered our corporate portal ahead of schedule with zero friction.",
    img: "https://plus.unsplash.com/premium_photo-1699534957001-dfd975896b2f?w=150&h=150&fit=crop&crop=faces",
  },
  {
    name: "Karthik Nair",
    username: "@karthik.blr",
    location: "Bengaluru, India",
    body: "Our custom booking platform and CRM automation saved our operations team over 15 hours every single week.",
    img: "https://plus.unsplash.com/premium_photo-1691030256264-59cdf9414ed1?w=150&h=150&fit=crop&crop=faces",
  },
  {
    name: "Rashid Al Hashimi",
    username: "@rashid.auh",
    location: "Abu Dhabi, UAE",
    body: "Clean engineering, fast load times, and a sharp modern interface that elevated our entire digital presence in the UAE.",
    img: "https://plus.unsplash.com/premium_photo-1661962428918-6a57ab674e23?w=150&h=150&fit=crop&crop=faces",
  },
  {
    name: "Meera Krishnan",
    username: "@meera.chennai",
    location: "Chennai, India",
    body: "Their UI/UX and branding work gave our storefront a refined identity. Customers immediately notice the speed and polish.",
    img: "https://plus.unsplash.com/premium_photo-1682089810582-f7b200217b67?w=150&h=150&fit=crop&crop=faces",
  },
  {
    name: "Tariq Al Suwaidi",
    username: "@tariq.shj",
    location: "Sharjah, UAE",
    body: "Walfet handled our multi-vendor marketplace end to end—vendor payouts, order tracking, and analytics in one seamless build.",
    img: "https://plus.unsplash.com/premium_photo-1661964252605-8ba0cd83b056?w=150&h=150&fit=crop&crop=faces",
  },
  {
    name: "Nikhil Raj",
    username: "@nikhil.tvm",
    location: "Trivandrum, Kerala",
    body: "SEO setup, mobile responsiveness, and hosting migration went live smoothly without a single minute of downtime.",
    img: "https://plus.unsplash.com/premium_photo-1689747698547-271d2d553cee?w=150&h=150&fit=crop&crop=faces",
  },
  {
    name: "Noura Al Kaabi",
    username: "@noura.dxb",
    location: "Dubai, UAE",
    body: "The custom SaaS dashboard Walfet engineered feels effortless for our enterprise teams to manage daily workflows.",
    img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=faces",
  },
  {
    name: "Divya Subramanian",
    username: "@divya.cbe",
    location: "Coimbatore, India",
    body: "Working with Walfet felt like having an in-house product studio—clear communication, rapid sprints, and reliable delivery.",
    img: "https://plus.unsplash.com/premium_photo-1682089787056-9ac0c78a2ac2?w=150&h=150&fit=crop&crop=faces",
  },
  {
    name: "Omar Al Mazrouei",
    username: "@omar.dxb",
    location: "Dubai, UAE",
    body: "They turned a complex automotive & service booking requirement into a fast, intuitive web app our customers love.",
    img: "https://plus.unsplash.com/premium_photo-1723773707047-de0dbf24ca78?w=150&h=150&fit=crop&crop=faces",
  },
];

function Marquee({
  children,
  reverse = false,
  pauseOnHover = false,
  repeat = 4,
  duration = "22s",
  className = "",
}: {
  children: React.ReactNode;
  reverse?: boolean;
  pauseOnHover?: boolean;
  repeat?: number;
  duration?: string;
  className?: string;
}) {
  return (
    <div
      className={`group flex overflow-hidden p-2 [--gap:1rem] flex-col gap-[var(--gap)] ${className}`}
      style={{ ["--duration" as string]: duration }}
    >
      {Array.from({ length: repeat }).map((_, i) => (
        <div
          key={i}
          className={`flex shrink-0 flex-col justify-around gap-[var(--gap)] ${
            pauseOnHover ? "group-hover:[animation-play-state:paused]" : ""
          }`}
          style={{
            animation: `walfet-marquee-vertical var(--duration) linear infinite`,
            animationDirection: reverse ? "reverse" : "normal",
          }}
        >
          {children}
        </div>
      ))}
    </div>
  );
}

function Avatar({ src, name }: { src: string; name: string }) {
  const [failed, setFailed] = useState(false);
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  if (failed) {
    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-900 text-[11px] font-semibold text-white">
        {initials}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={name}
      width={36}
      height={36}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-9 w-9 shrink-0 rounded-full object-cover border border-gray-200"
    />
  );
}

function TestimonialCard({ item }: { item: Testimonial }) {
  return (
    <figure className="relative w-64 cursor-pointer overflow-hidden rounded-xl border border-gray-200/80 bg-white p-4 shadow-sm transition-colors hover:bg-gray-50">
      <div className="flex flex-row items-center gap-2.5">
        <Avatar src={item.img} name={item.name} />
        <div className="flex flex-col min-w-0">
          <figcaption className="text-sm font-medium text-gray-900 truncate">
            {item.name}
          </figcaption>
          <p className="text-xs font-medium text-gray-500 truncate">
            {item.username} · {item.location}
          </p>
        </div>
      </div>
      <blockquote className="mt-3 text-sm leading-relaxed text-gray-600">
        {item.body}
      </blockquote>
    </figure>
  );
}

export default function WorkTestimonials() {
  const col1 = TESTIMONIALS.slice(0, 5);
  const col2 = TESTIMONIALS.slice(5, 10);
  const col3 = [...TESTIMONIALS.slice(2, 7)];
  const col4 = [...TESTIMONIALS.slice(7, 10), ...TESTIMONIALS.slice(0, 2)];

  return (
    <section className="bg-white text-gray-900 py-16 md:py-24 px-4 sm:px-6 border-t border-gray-100">
      <style>{`
        @keyframes walfet-marquee-vertical {
          from {
            transform: translateY(0);
          }
          to {
            transform: translateY(calc(-100% - var(--gap)));
          }
        }
      `}</style>

      <div className="max-w-[1400px] mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10 md:mb-14">
          <span className="inline-block px-4 py-1.5 rounded-full border border-gray-200 text-xs font-medium uppercase tracking-wider text-gray-600 mb-4">
            Client Voices
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-gray-900">
            Trusted across India &amp; the UAE
          </h2>
          <p className="mt-3 text-base md:text-lg text-gray-500 font-light">
            Founders and product leaders shipping web, e-commerce, and AI platforms with Walfet.
          </p>
        </div>

        <div className="relative flex h-[440px] md:h-[520px] w-full flex-row items-center justify-center overflow-hidden rounded-2xl border border-gray-200/80 bg-white [perspective:300px]">
          <div
            className="flex flex-row items-center gap-4"
            style={{
              transform:
                "translateX(-60px) translateY(0px) translateZ(-100px) rotateX(20deg) rotateY(-10deg) rotateZ(20deg)",
            }}
          >
            <Marquee pauseOnHover repeat={3} duration="26s" className="h-[720px]">
              {col1.map((item) => (
                <TestimonialCard key={item.username} item={item} />
              ))}
            </Marquee>

            <Marquee reverse pauseOnHover repeat={3} duration="28s" className="h-[720px]">
              {col2.map((item) => (
                <TestimonialCard key={item.username} item={item} />
              ))}
            </Marquee>

            <Marquee pauseOnHover repeat={3} duration="25s" className="hidden sm:flex h-[720px]">
              {col3.map((item) => (
                <TestimonialCard key={`${item.username}-3`} item={item} />
              ))}
            </Marquee>

            <Marquee reverse pauseOnHover repeat={3} duration="27s" className="hidden lg:flex h-[720px]">
              {col4.map((item) => (
                <TestimonialCard key={`${item.username}-4`} item={item} />
              ))}
            </Marquee>
          </div>

          <div className="pointer-events-none absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-white" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-white" />
          <div className="pointer-events-none absolute inset-y-0 left-0 w-1/5 bg-gradient-to-r from-white" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-1/5 bg-gradient-to-l from-white" />
        </div>
      </div>
    </section>
  );
}
