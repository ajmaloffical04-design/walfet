"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  MoveRight,
  PhoneCall,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { InquiryMode, ProjectInquiryModal } from "@/components/work/ProjectInquiryModal";

function Hero() {
  const [titleNumber, setTitleNumber] = useState(0);
  const [inquiryMode, setInquiryMode] = useState<InquiryMode>(null);

  const titles = useMemo(
    () => ["Web Apps", "Websites", "SaaS Platforms", "GIS Platforms", "AI Systems"],
    []
  );

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (titleNumber === titles.length - 1) {
        setTitleNumber(0);
      } else {
        setTitleNumber(titleNumber + 1);
      }
    }, 2000);
    return () => clearTimeout(timeoutId);
  }, [titleNumber, titles]);

  return (
    <section className="w-full bg-white text-ink-strong">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col items-center justify-center gap-6 sm:gap-8 pt-36 pb-12 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24">
          <div className="flex flex-col items-center gap-4 sm:gap-5 w-full">
            <h1 className="text-[32px] sm:text-5xl md:text-6xl lg:text-7xl max-w-3xl tracking-tight text-center font-normal leading-[1.15] text-ink-strong">
              <span className="block text-ink/75">Selected work across</span>
              <span className="relative flex w-full items-center justify-center overflow-hidden text-center h-[1.45em] mt-1 sm:mt-2">
                {titles.map((title, index) => (
                  <motion.span
                    key={title}
                    className="absolute font-semibold whitespace-nowrap text-ink-strong"
                    initial={{ opacity: 0, y: -100 }}
                    transition={{ type: "spring", stiffness: 55, damping: 16 }}
                    animate={
                      titleNumber === index
                        ? {
                            y: 0,
                            opacity: 1,
                          }
                        : {
                            y: titleNumber > index ? -120 : 120,
                            opacity: 0,
                          }
                    }
                  >
                    {title}
                  </motion.span>
                ))}
              </span>
            </h1>

            <p className="text-base sm:text-lg md:text-xl leading-relaxed tracking-tight text-muted-foreground max-w-2xl text-center px-1">
              Explore our portfolio of high-performance websites, custom web
              apps, multi-tenant SaaS, and GIS platforms engineered by Walfet for
              clarity, speed, and measurable growth.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full max-w-xs sm:max-w-none pt-1">
            <Button
              size="lg"
              variant="outline"
              className="w-full sm:w-auto gap-3 justify-center"
              onClick={() => setInquiryMode("call")}
            >
              Jump on a call <PhoneCall className="w-4 h-4 shrink-0" />
            </Button>
            <Button
              size="lg"
              className="w-full sm:w-auto gap-3 justify-center"
              onClick={() => setInquiryMode("project")}
            >
              Start a project <MoveRight className="w-4 h-4 shrink-0" />
            </Button>
          </div>
        </div>
      </div>

      {/* Call / Project Inquiry Popups */}
      <ProjectInquiryModal
        mode={inquiryMode}
        onClose={() => setInquiryMode(null)}
        onSwitchMode={(nextMode) => setInquiryMode(nextMode)}
      />
    </section>
  );
}

export { Hero };
