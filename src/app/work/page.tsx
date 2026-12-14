"use client";

import React from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Hero } from "@/components/ui/animated-hero";
import WorkGallery from "@/components/work/WorkGallery";
import WorkTestimonials from "@/components/work/WorkTestimonials";
import Contact from "@/components/Contact";
import AboutBottomNav from "@/components/about/AboutBottomNav";

export default function WorkPage() {
  return (
    <div className="relative min-h-screen flex flex-col bg-paper text-ink selection:bg-ink-strong selection:text-paper antialiased">
      <Header />

      <main className="flex-grow">
        <Hero />

        <WorkGallery />

        <WorkTestimonials />

        <Contact />
      </main>

      <Footer />

      {/* Floating bottom nav pill */}
      <AboutBottomNav />
    </div>
  );
}
