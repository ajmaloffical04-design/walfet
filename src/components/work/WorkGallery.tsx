"use client";

import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, MoveRight, PhoneCall } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/dialog';
import { InquiryMode, ProjectInquiryModal } from '@/components/work/ProjectInquiryModal';

interface WorkProject {
  id: number;
  categoryId: string;
  title: string;
  description: string;
  image: string;
  video?: string;
  slides?: string[];
  logo: string;
  isLong: boolean;
}

const CATEGORY_LABELS: Record<string, string> = {
  'e-commerce': 'E-Commerce Website',
  hospitality: 'Web App & Booking',
  corporate: 'Corporate & SaaS Platform',
};

const PROJECTS: WorkProject[] = [
  {
    id: 22,
    categoryId: 'corporate',
    title: 'Hermes Production',
    description: 'Autonomous robotics, aerial systems & aerospace platform.',
    image: '/assets/work-hermes.jpg',
    logo: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=100',
    isLong: true,
  },
  {
    id: 19,
    categoryId: 'corporate',
    title: 'The Art of Documentary',
    description: 'Online filmmaking academy & documentary course platform.',
    image: '/assets/work-aod.jpg',
    logo: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=100',
    isLong: true,
  },
  {
    id: 21,
    categoryId: 'hospitality',
    title: 'zfit.',
    description: 'Athletic training, gear & AI biometrics platform.',
    image: '/assets/work-zfit.jpg',
    logo: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=100',
    isLong: true,
  },
  {
    id: 20,
    categoryId: 'hospitality',
    title: 'RISE Running',
    description: 'Performance tracking & running analytics web app.',
    image: '/assets/work-rise-app.jpg',
    logo: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=100',
    isLong: true,
  },
  {
    id: 7,
    categoryId: 'e-commerce',
    title: 'Thahani Organic',
    description: 'Pure Organic Henna Products E-commerce platform.',
    image: '/assets/1stwork.png',
    logo: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=100',
    isLong: true,
  },
  {
    id: 16,
    categoryId: 'hospitality',
    title: 'Cafe Grind',
    description: 'Healthy food ordering website & mobile app experience.',
    image: '/assets/work-cafegrind-1.jpg',
    slides: ['/assets/work-cafegrind-1.jpg', '/assets/work-cafegrind-2.jpg'],
    logo: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=100',
    isLong: false,
  },
  {
    id: 14,
    categoryId: 'corporate',
    title: 'Interactive Showcase',
    description: 'Motion-driven web & product experience.',
    image: '',
    video: '/assets/work-tientrung.mp4',
    logo: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=100',
    isLong: false,
  },
  {
    id: 15,
    categoryId: 'corporate',
    title: 'UI Aspect Studio',
    description: 'Modern SaaS & digital product interface.',
    image: '',
    video: '/assets/work-uiaspect.mp4',
    logo: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=100',
    isLong: false,
  },
  {
    id: 18,
    categoryId: 'corporate',
    title: 'Build World',
    description: 'Modern house construction & architecture platform.',
    image: '/assets/work-buildworld.jpg',
    logo: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=100',
    isLong: true,
  },
  {
    id: 17,
    categoryId: 'hospitality',
    title: 'Cosmetology Studio',
    description: 'Beauty, skincare & cosmetology booking platform.',
    image: '/assets/work-cosmetology.jpg',
    logo: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=100',
    isLong: true,
  },
  {
    id: 12,
    categoryId: 'corporate',
    title: 'Fund',
    description: 'Lightning-fast crowdfunding & donation platform.',
    image: '/assets/work-fund.jpg',
    logo: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=100',
    isLong: true,
  },
  {
    id: 13,
    categoryId: 'hospitality',
    title: 'Quickfix',
    description: 'On-demand home & plumbing service platform.',
    image: '/assets/work-quickfix.jpg',
    logo: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=100',
    isLong: false,
  },
  {
    id: 11,
    categoryId: 'corporate',
    title: 'Kultiva',
    description: 'Agri-Tech & sustainable farming web platform.',
    image: '/assets/work-kultiva.jpg',
    logo: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=100',
    isLong: true,
  },
  {
    id: 8,
    categoryId: 'hospitality',
    title: 'Health Care',
    description: 'Advanced healthcare solutions for every family.',
    image: '/assets/healthcare.png',
    logo: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=100',
    isLong: true,
  },
  {
    id: 9,
    categoryId: 'corporate',
    title: 'Veeserve',
    description: 'Your Visa Fear Ends Here. Global travel made simple.',
    image: '/assets/veeserve.png',
    logo: 'https://images.unsplash.com/photo-1515378960530-7c0da622941f?w=100',
    isLong: true,
  },
  {
    id: 10,
    categoryId: 'hospitality',
    title: 'Rise',
    description: 'Rise Fitness Center. Train smarter, get stronger and become your best self.',
    image: '/assets/rise.png',
    logo: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=100',
    isLong: true,
  },
  {
    id: 1,
    categoryId: 'e-commerce',
    title: 'Nashvogue',
    description: 'Modern, scalable e-commerce platform for fashion and lifestyle.',
    image: '/assets/nashvogue  e-commerce.png',
    logo: 'https://images.unsplash.com/photo-1614680376593-902f74a6cecb?w=100',
    isLong: true,
  },
  {
    id: 2,
    categoryId: 'corporate',
    title: 'Build Co',
    description: 'Build Co construction solutions that shape communities and create lasting impact.',
    image: '/assets/Build co.png',
    logo: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=100',
    isLong: true,
  },
  {
    id: 3,
    categoryId: 'e-commerce',
    title: 'Regal Avenue',
    description: 'Regal Avenue exquisite jewelry and engagement rings.',
    image: '/assets/regalavenue.png',
    logo: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=100',
    isLong: true,
  },
  {
    id: 4,
    categoryId: 'e-commerce',
    title: 'Zerci Wear',
    description: 'Zerci Wear elevated essentials for the modern lifestyle.',
    image: '/assets/zerci.png',
    logo: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=100',
    isLong: true,
  },
  {
    id: 5,
    categoryId: 'corporate',
    title: 'ZTK Tyres',
    description: 'ZTK Tyres high quality automotive products and services.',
    image: '/assets/ztktyers.png',
    logo: 'https://images.unsplash.com/photo-1531297172867-1111166db22c?w=100',
    isLong: true,
  },
  {
    id: 6,
    categoryId: 'corporate',
    title: 'Uventer Web',
    description: 'Your trusted platform for seamless corporate event booking.',
    image: '/assets/uventerweb.png',
    logo: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=100',
    isLong: true,
  },
];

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
          className={`${interactive ? 'w-full h-auto block' : 'absolute inset-0 w-full h-full object-contain bg-white'} transition-opacity duration-500 ${
            i === index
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
              className={`h-1.5 rounded-full transition-all ${
                i === index ? 'w-4 bg-white' : 'w-1.5 bg-white/50'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function WorkGallery() {
  const [selectedProject, setSelectedProject] = useState<WorkProject | null>(null);
  const [inquiryMode, setInquiryMode] = useState<InquiryMode>(null);
  const [inquiryType, setInquiryType] = useState<string>("Web App");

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
          {PROJECTS.map((project) => (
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
