"use client";

import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, MoveRight, PhoneCall } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/dialog';
import { InquiryMode, ProjectInquiryModal } from '@/components/work/ProjectInquiryModal';
import initialProjects from '@/data/work-projects.json';

interface WorkProject {
  id: number;
  categoryId: string;
  title: string;
  description: string;
  image: string;
  video?: string;
  slides?: string[];
  logo?: string;
  isLong: boolean;
}

const CATEGORY_LABELS: Record<string, string> = {
  'e-commerce': 'E-Commerce Website',
  hospitality: 'Web App & Booking',
  corporate: 'Corporate & SaaS Platform',
};

const PROJECTS: WorkProject[] = initialProjects as WorkProject[];

function SlideMedia({
  slides,
  alt,
  interactive = false,
}: {
  slides: string[];
  alt: string;
  interactive?: boolean;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="relative w-full h-full">
      {slides.map((src, i) => (
        <img
          key={src}
          src={src}
          alt={`${alt} ${i + 1}`}
          className={`${interactive ? 'w-full h-auto block' : 'absolute inset-0 w-full h-full object-contain bg-white'} transition-opacity duration-500 ${i === index
            ? 'opacity-100 relative'
            : 'opacity-0 pointer-events-none absolute inset-0'
            }`}
        />
      ))}

      {interactive && slides.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous slide"
            onClick={(e) => {
              e.stopPropagation();
              setIndex((prev) => (prev - 1 + slides.length) % slides.length);
            }}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-black/55 text-white flex items-center justify-center hover:bg-black/80 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={(e) => {
              e.stopPropagation();
              setIndex((prev) => (prev + 1) % slides.length);
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-black/55 text-white flex items-center justify-center hover:bg-black/80 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}

      {slides.length > 1 && (
        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-black/40 px-2 py-1 backdrop-blur-xs">
          {slides.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${i === index ? 'w-4 bg-white' : 'w-1.5 bg-white/50'
                }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function WorkGallery() {
  const [projects, setProjects] = useState<WorkProject[]>(PROJECTS);
  const [selectedProject, setSelectedProject] = useState<WorkProject | null>(null);
  const [inquiryMode, setInquiryMode] = useState<InquiryMode>(null);
  const [inquiryType, setInquiryType] = useState<string>("Web App");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/work", { cache: "no-store" });
        const data = (await res.json()) as { projects?: WorkProject[] };
        if (!cancelled && Array.isArray(data.projects)) {
          setProjects(data.projects);
        }
      } catch {
        // Keep initialProjects fallback
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const openProjectInquiry = (type: string) => {
    setSelectedProject(null);
    setInquiryType(type);
    setInquiryMode("project");
  };

  return (
    <section id="work-gallery" className="bg-white text-gray-900 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:p-12 lg:p-16">
        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10 sm:gap-y-12">
          {projects.map((project) => (
            <button
              type="button"
              key={project.id}
              onClick={() => setSelectedProject(project)}
              className="group cursor-pointer text-left w-full focus:outline-none"
            >
              {/* Image / Video / Slide Container */}
              <div className={`relative aspect-[4/3] w-full rounded-xl bg-gray-100 border border-gray-100/50 shadow-sm transition-transform duration-300 group-hover:scale-[1.01] [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] ${project.isLong ? 'overflow-y-auto md:overflow-hidden' : 'overflow-hidden'}`}>
                {project.video ? (
                  <video
                    src={project.video}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : project.slides ? (
                  <SlideMedia slides={project.slides} alt={project.title} />
                ) : (
                  <img
                    src={project.image}
                    alt={project.title}
                    className={`w-full ${project.isLong ? 'h-auto block md:absolute md:inset-0 md:h-full md:object-cover md:object-top md:hover:object-bottom transition-all duration-[6000ms] ease-linear' : 'absolute inset-0 h-full object-cover transition-opacity duration-300 group-hover:opacity-90'}`}
                  />
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Project Preview Popup */}
      <Modal
        open={selectedProject !== null}
        onClose={() => setSelectedProject(null)}
        title={selectedProject?.title}
        description={
          selectedProject
            ? CATEGORY_LABELS[selectedProject.categoryId] ?? "Digital Product"
            : undefined
        }
        className="sm:max-w-2xl"
      >
        {selectedProject && (
          <div className="flex flex-col gap-4">
            <div className="relative w-full max-h-[50dvh] overflow-y-auto rounded-xl border border-gray-200 bg-gray-100">
              {selectedProject.video ? (
                <video
                  src={selectedProject.video}
                  autoPlay
                  loop
                  muted
                  playsInline
                  controls
                  className="w-full h-auto block"
                />
              ) : selectedProject.slides ? (
                <SlideMedia
                  slides={selectedProject.slides}
                  alt={selectedProject.title}
                  interactive
                />
              ) : (
                <img
                  src={selectedProject.image}
                  alt={selectedProject.title}
                  className="w-full h-auto block"
                />
              )}
            </div>

            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              {selectedProject.description}
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2 border-t border-gray-100">
              <Button
                variant="outline"
                className="w-full sm:w-auto gap-2"
                onClick={() => {
                  setSelectedProject(null);
                  setInquiryMode("call");
                }}
              >
                <PhoneCall className="w-4 h-4" />
                Jump on a call
              </Button>
              <Button
                className="w-full sm:flex-1 gap-2"
                onClick={() =>
                  openProjectInquiry(
                    CATEGORY_LABELS[selectedProject.categoryId] ?? "Web App"
                  )
                }
              >
                Build a similar project
                <MoveRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Inquiry / Call Popup */}
      <ProjectInquiryModal
        mode={inquiryMode}
        defaultProjectType={inquiryType}
        onClose={() => setInquiryMode(null)}
        onSwitchMode={(nextMode) => setInquiryMode(nextMode)}
      />
    </section>
  );
}
