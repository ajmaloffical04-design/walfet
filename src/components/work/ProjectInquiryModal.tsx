"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail, MessageCircle, PhoneCall, Send } from "lucide-react";
import { Modal } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export type InquiryMode = "project" | "call" | null;

interface ProjectInquiryModalProps {
  mode: InquiryMode;
  defaultProjectType?: string;
  onClose: () => void;
  onSwitchMode?: (mode: InquiryMode) => void;
}

const PROJECT_TYPES = [
  "Web App",
  "Business Website",
  "SaaS Platform",
  "GIS Platform",
  "AI & Automation",
  "E-Commerce / Custom CRM",
];

function ProjectBriefForm({
  defaultProjectType,
  onClose,
}: {
  defaultProjectType: string;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    type: defaultProjectType,
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");

    try {
      const response = await fetch("https://formsubmit.co/ajax/ajmaloffical04@gmail.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.contact,
          type: formData.type,
          message: formData.message,
          source: "Work Portfolio Popup",
        }),
      });

      if (response.ok) {
        setStatus("success");
        setFormData({
          name: "",
          contact: "",
          type: defaultProjectType,
          message: "",
        });
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="flex flex-col items-center justify-center text-center py-8 px-2">
        <CheckCircle2 className="w-12 h-12 text-emerald-600 mb-3" />
        <h4 className="text-lg font-semibold text-gray-900">Inquiry received!</h4>
        <p className="mt-1.5 text-sm text-gray-500 max-w-sm">
          Thank you for reaching out. We will review your brief and get back within one business day.
        </p>
        <Button className="mt-6 w-full sm:w-auto" onClick={onClose}>
          Done
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div className="grid gap-1.5">
        <label htmlFor="popup-name" className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Your Name
        </label>
        <input
          id="popup-name"
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Ajmal Ameen"
          className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-gray-900 focus:bg-white transition-colors"
        />
      </div>

      <div className="grid gap-1.5">
        <label htmlFor="popup-contact" className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Email or WhatsApp Number
        </label>
        <input
          id="popup-contact"
          type="text"
          required
          value={formData.contact}
          onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
          placeholder="you@company.com or +91 ..."
          className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-gray-900 focus:bg-white transition-colors"
        />
      </div>

      <div className="grid gap-1.5">
        <label htmlFor="popup-type" className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Platform Type
        </label>
        <select
          id="popup-type"
          value={formData.type}
          onChange={(e) => setFormData({ ...formData, type: e.target.value })}
          className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-gray-900 focus:bg-white transition-colors"
        >
          {PROJECT_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-1.5">
        <label htmlFor="popup-message" className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Project Details
        </label>
        <textarea
          id="popup-message"
          rows={3}
          required
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          placeholder="Briefly describe your goals, timeline, or features..."
          className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-gray-900 focus:bg-white transition-colors resize-none"
        />
      </div>

      {status === "error" && (
        <p className="text-xs text-red-600">
          Could not send right now. Please try WhatsApp or email hello@walfet.com.
        </p>
      )}

      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-1">
        <Button type="button" variant="outline" onClick={onClose} className="w-full sm:w-auto">
          Cancel
        </Button>
        <Button type="submit" disabled={status === "submitting"} className="w-full sm:w-auto gap-2">
          <Send className="w-4 h-4" />
          {status === "submitting" ? "Sending..." : "Send Brief"}
        </Button>
      </div>
    </form>
  );
}

export function ProjectInquiryModal({
  mode,
  defaultProjectType = "Web App",
  onClose,
  onSwitchMode,
}: ProjectInquiryModalProps) {
  if (mode === "call") {
    return (
      <Modal
        open={true}
        onClose={onClose}
        title="Jump on a quick call"
        description="Connect directly with the Walfet team to discuss your website, web app, SaaS, or GIS platform."
      >
        <div className="grid gap-3 mt-2">
          <a
            href="https://wa.me/917012535190"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50/70 px-4 py-3.5 transition-colors hover:border-gray-900 hover:bg-gray-100"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <MessageCircle className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-gray-900">WhatsApp Chat</div>
                <div className="text-xs text-gray-500 truncate">Instant reply · +91 70125 35190</div>
              </div>
            </div>
            <span className="text-xs font-medium text-gray-700 shrink-0">Chat →</span>
          </a>

          <a
            href="tel:+917012535190"
            className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50/70 px-4 py-3.5 transition-colors hover:border-gray-900 hover:bg-gray-100"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-900 text-white">
                <PhoneCall className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-gray-900">Direct Phone Call</div>
                <div className="text-xs text-gray-500 truncate">+91 70125 35190</div>
              </div>
            </div>
            <span className="text-xs font-medium text-gray-700 shrink-0">Call →</span>
          </a>

          <a
            href="mailto:hello@walfet.com"
            className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50/70 px-4 py-3.5 transition-colors hover:border-gray-900 hover:bg-gray-100"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
                <Mail className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-gray-900">Email Brief</div>
                <div className="text-xs text-gray-500 truncate">hello@walfet.com</div>
              </div>
            </div>
            <span className="text-xs font-medium text-gray-700 shrink-0">Email →</span>
          </a>
        </div>

        {onSwitchMode && (
          <div className="mt-5 pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs text-gray-500">Prefer sending project details right here?</span>
            <Button
              size="sm"
              variant="default"
              className="w-full sm:w-auto"
              onClick={() => onSwitchMode("project")}
            >
              Send Project Brief
            </Button>
          </div>
        )}
      </Modal>
    );
  }

  return (
    <Modal
      open={mode === "project"}
      onClose={onClose}
      title="Start a project"
      description="Tell us what you want to build — Web App, Website, SaaS, or GIS Platform."
    >
      <ProjectBriefForm
        key={`${mode}-${defaultProjectType}`}
        defaultProjectType={defaultProjectType}
        onClose={onClose}
      />
    </Modal>
  );
}
