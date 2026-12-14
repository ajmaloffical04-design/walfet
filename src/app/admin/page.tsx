"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  ImagePlus,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import type { WorkProjectItem } from "@/app/api/work/route";

export default function AdminPage() {
  const [projects, setProjects] = useState<WorkProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("corporate");
  const [position, setPosition] = useState<"top" | "bottom">("top");
  const [isLong, setIsLong] = useState(true);

  const fetchProjects = async () => {
    try {
      const res = await fetch("/api/work");
      const data = (await res.json()) as { projects?: WorkProjectItem[]; error?: string };
      if (data.projects) setProjects(data.projects);
    } catch {
      setMessage({ type: "err", text: "Failed to load work items." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleFileChange = (selected: File | null) => {
    setFile(selected);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (selected) {
      setPreviewUrl(URL.createObjectURL(selected));
    } else {
      setPreviewUrl(null);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setMessage({ type: "err", text: "Please choose an image or video first." });
      return;
    }

    setUploading(true);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", title.trim() || file.name.replace(/\.[^.]+$/, ""));
      formData.append("categoryId", categoryId);
      formData.append("position", position);
      formData.append("isLong", String(isLong));

      const res = await fetch("/api/work", { method: "POST", body: formData });
      const rawText = await res.text();
      let data: { projects?: WorkProjectItem[]; error?: string } = {};
      try {
        data = JSON.parse(rawText) as { projects?: WorkProjectItem[]; error?: string };
      } catch {
        // Non-JSON response (e.g. 413 Payload Too Large on Vercel)
      }

      if (!res.ok || !data.projects) {
        const errMsg =
          res.status === 413
            ? "File is too large (max 4.5 MB on Vercel). Please compress the image/video and try again."
            : data.error || `Upload failed (HTTP ${res.status}).`;
        setMessage({ type: "err", text: errMsg });
      } else {
        setProjects(data.projects);
        setFile(null);
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
        setTitle("");
        setMessage({ type: "ok", text: "Added to Work portfolio!" });
      }
    } catch {
      setMessage({ type: "err", text: "Network error while uploading." });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    setMessage(null);
    try {
      const res = await fetch(`/api/work?id=${id}`, { method: "DELETE" });
      const data = (await res.json()) as { projects?: WorkProjectItem[]; error?: string };
      if (res.ok && data.projects) {
        setProjects(data.projects);
        setMessage({ type: "ok", text: "Removed from Work portfolio." });
      } else {
        setMessage({ type: "err", text: data.error || "Delete failed." });
      }
    } catch {
      setMessage({ type: "err", text: "Failed to delete item." });
    }
  };

  const moveItem = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= projects.length) return;

    const reordered = [...projects];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    setProjects(reordered);

    try {
      const res = await fetch("/api/work", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projects: reordered }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setMessage({ type: "err", text: data.error || "Failed to save order." });
      }
    } catch {
      setMessage({ type: "err", text: "Failed to save order." });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 h-16">
          <div className="flex items-center gap-3">
            <Link href="/" className="hover:opacity-75 transition-opacity">
              <Logo className="h-6 w-auto text-gray-900" />
            </Link>
            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
              Admin
            </span>
          </div>

          <Link
            href="/work"
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-gray-800 hover:bg-gray-100 transition-colors"
          >
            View Work Page
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {message && (
          <div
            className={`rounded-xl border px-4 py-3 text-sm font-medium ${
              message.type === "ok"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Upload New Work */}
        <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7 shadow-xs">
          <div className="flex items-center gap-2.5 mb-5">
            <ImagePlus className="w-5 h-5 text-gray-900" />
            <h1 className="text-lg sm:text-xl font-semibold">Add Work Image / Video</h1>
          </div>

          <form onSubmit={handleUpload} className="grid gap-5 md:grid-cols-12">
            {/* File Drop / Picker */}
            <label className="md:col-span-5 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50/70 p-6 text-center cursor-pointer hover:border-gray-900 transition-colors min-h-[190px]">
              <input
                type="file"
                accept="image/*,video/mp4,video/webm"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
              />
              {previewUrl ? (
                file?.type.startsWith("video/") ? (
                  <video
                    src={previewUrl}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="max-h-44 w-full rounded-lg object-cover"
                  />
                ) : (
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="max-h-44 w-full rounded-lg object-contain"
                  />
                )
              ) : (
                <>
                  <Upload className="w-7 h-7 text-gray-400 mb-2" />
                  <span className="text-sm font-medium text-gray-700">
                    Click to select image or MP4
                  </span>
                  <span className="text-xs text-gray-400 mt-1">
                    PNG, JPG, WebP or MP4
                  </span>
                </>
              )}
            </label>

            {/* Fields */}
            <div className="md:col-span-7 grid gap-4 content-start">
              <div className="grid gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Project Name (optional)
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Sukun Oasis"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-gray-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="grid gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Category
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-gray-900 bg-white"
                  >
                    <option value="corporate">Corporate & SaaS</option>
                    <option value="hospitality">Web App & Booking</option>
                    <option value="e-commerce">E-Commerce</option>
                  </select>
                </div>

                <div className="grid gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Placement
                  </label>
                  <select
                    value={position}
                    onChange={(e) => setPosition(e.target.value as "top" | "bottom")}
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-gray-900 bg-white"
                  >
                    <option value="top">First (Top of Work)</option>
                    <option value="bottom">End of Work</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isLong}
                  onChange={(e) => setIsLong(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300"
                />
                Full-page scroll preview on hover (for tall website screenshots)
              </label>

              <div className="pt-1">
                <Button type="submit" disabled={uploading} className="w-full sm:w-auto gap-2">
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      Add to Work
                    </>
                  )}
                </Button>
              </div>
            </div>
          </form>
        </section>

        {/* Current Work Items */}
        <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7 shadow-xs">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold">
              Work Items ({projects.length})
            </h2>
            <span className="text-xs text-gray-500">Use arrows to reorder</span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-gray-500">Loading...</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-gray-200 bg-gray-50/50 overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
                    {item.video ? (
                      <video
                        src={item.video}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src={item.slides?.[0] || item.image}
                        alt={item.title}
                        className="w-full h-full object-cover object-top"
                      />
                    )}
                    <span className="absolute top-2 left-2 rounded-md bg-black/70 px-2 py-0.5 text-[11px] font-medium text-white">
                      #{idx + 1}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 p-3 bg-white border-t border-gray-100">
                    <span className="text-xs font-medium text-gray-800 truncate">
                      {item.title}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveItem(idx, -1)}
                        disabled={idx === 0}
                        title="Move up"
                        className="p-1.5 rounded-md border border-gray-200 text-gray-600 hover:bg-gray-100 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(idx, 1)}
                        disabled={idx === projects.length - 1}
                        title="Move down"
                        className="p-1.5 rounded-md border border-gray-200 text-gray-600 hover:bg-gray-100 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        title="Delete"
                        className="p-1.5 rounded-md border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
