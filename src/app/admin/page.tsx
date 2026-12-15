"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ClipboardPaste,
  Download,
  ExternalLink,
  FolderOpen,
  ImagePlus,
  Loader2,
  Pencil,
  RefreshCw,
  Trash2,
  Upload,
  X,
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
  const [autoUploadOnPaste, setAutoUploadOnPaste] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  // Replace / Edit state
  const [editingItem, setEditingItem] = useState<WorkProjectItem | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCategoryId, setEditCategoryId] = useState("corporate");
  const [editIsLong, setEditIsLong] = useState(true);
  const [editFile, setEditFile] = useState<File | null>(null);
  const [editPreviewUrl, setEditPreviewUrl] = useState<string | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/work", { cache: "no-store" });
        const data = (await res.json()) as { projects?: WorkProjectItem[]; error?: string };
        if (!cancelled && data.projects) setProjects(data.projects);
      } catch {
        if (!cancelled) setMessage({ type: "err", text: "Failed to load work items." });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleFileChange = useCallback(
    (selected: File | null) => {
      setFile(selected);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (selected) {
        setPreviewUrl(URL.createObjectURL(selected));
      } else {
        setPreviewUrl(null);
      }
    },
    [previewUrl]
  );

  const uploadFileToWork = useCallback(
    async (targetFile: File, customTitle?: string) => {
      setUploading(true);
      setMessage(null);

      try {
        const formData = new FormData();
        formData.append("file", targetFile);
        formData.append(
          "title",
          (customTitle ?? title).trim() ||
            targetFile.name.replace(/\.[^.]+$/, "") ||
            `Work ${new Date().toLocaleTimeString()}`
        );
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
    },
    [categoryId, isLong, position, previewUrl, title]
  );

  // Global Ctrl+V paste support for instant upload or replace
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.startsWith("image/")) {
          const pastedFile = item.getAsFile();
          if (!pastedFile) continue;

          e.preventDefault();
          const ext = item.type.split("/")[1]?.replace("jpeg", "jpg") || "png";
          const namedFile = new File([pastedFile], `pasted-work-${Date.now()}.${ext}`, {
            type: pastedFile.type,
          });

          if (editingItem) {
            setEditFile(namedFile);
            if (editPreviewUrl) URL.revokeObjectURL(editPreviewUrl);
            setEditPreviewUrl(URL.createObjectURL(namedFile));
            setMessage({ type: "ok", text: "Pasted replacement image! Click Save Changes." });
          } else if (autoUploadOnPaste) {
            void uploadFileToWork(namedFile);
          } else {
            handleFileChange(namedFile);
            setMessage({ type: "ok", text: "Image pasted! Click Add to Work to upload." });
          }
          break;
        }
      }
    };

    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [autoUploadOnPaste, editPreviewUrl, editingItem, handleFileChange, uploadFileToWork]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setMessage({ type: "err", text: "Please choose or paste an image or video first." });
      return;
    }
    await uploadFileToWork(file);
  };

  const openEditModal = (item: WorkProjectItem) => {
    setEditingItem(item);
    setEditTitle(item.title);
    setEditDescription(item.description || "");
    setEditCategoryId(item.categoryId || "corporate");
    setEditIsLong(Boolean(item.isLong));
    setEditFile(null);
    if (editPreviewUrl) URL.revokeObjectURL(editPreviewUrl);
    setEditPreviewUrl(null);
  };

  const closeEditModal = () => {
    setEditingItem(null);
    setEditFile(null);
    if (editPreviewUrl) URL.revokeObjectURL(editPreviewUrl);
    setEditPreviewUrl(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    setSavingEdit(true);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append("id", String(editingItem.id));
      formData.append("title", editTitle.trim() || editingItem.title);
      formData.append("description", editDescription.trim() || editingItem.description);
      formData.append("categoryId", editCategoryId);
      formData.append("isLong", String(editIsLong));
      if (editFile) {
        formData.append("file", editFile);
      }

      const res = await fetch("/api/work", { method: "PUT", body: formData });
      const data = (await res.json()) as { projects?: WorkProjectItem[]; error?: string };

      if (!res.ok || !data.projects) {
        setMessage({ type: "err", text: data.error || `Replace failed (HTTP ${res.status}).` });
      } else {
        setProjects(data.projects);
        closeEditModal();
        setMessage({ type: "ok", text: "Work item updated!" });
      }
    } catch {
      setMessage({ type: "err", text: "Network error while updating item." });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(projects, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "work-projects.json";
    a.click();
    URL.revokeObjectURL(url);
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

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-gray-800 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Download JSON</span>
            </button>
            <Link
              href="/work"
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-gray-800 hover:bg-gray-100 transition-colors"
            >
              View Work Page
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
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

        {/* Upload / Quick Paste New Work */}
        <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-2.5">
              <ImagePlus className="w-5 h-5 text-gray-900" />
              <h1 className="text-lg sm:text-xl font-semibold">Add Work Image / Video</h1>
            </div>

            <label className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={autoUploadOnPaste}
                onChange={(e) => setAutoUploadOnPaste(e.target.checked)}
                className="rounded border-gray-300"
              />
              <ClipboardPaste className="w-3.5 h-3.5 text-gray-600" />
              Auto-upload on Paste (Ctrl+V)
            </label>
          </div>

          <form onSubmit={handleUpload} className="grid gap-5 md:grid-cols-12">
            {/* Folder Picker / Drag & Drop / Paste Zone */}
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const dropped = e.dataTransfer.files?.[0] || null;
                if (dropped) handleFileChange(dropped);
              }}
              className={`md:col-span-5 flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-colors min-h-[200px] ${
                isDragging
                  ? "border-gray-900 bg-gray-100"
                  : "border-gray-300 bg-gray-50/70 hover:border-gray-900"
              }`}
            >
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
                  <div className="flex items-center gap-2 text-gray-500 mb-2">
                    <FolderOpen className="w-6 h-6" />
                    <ClipboardPaste className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-medium text-gray-800">
                    Click to pick from folder, drop file, or press Ctrl+V
                  </span>
                  <span className="text-xs text-gray-400 mt-1">
                    PNG, JPG, WebP or MP4 · Pasted images upload{" "}
                    {autoUploadOnPaste ? "instantly" : "after preview"}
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
                    className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-gray-900"
                  >
                    <option value="corporate">Corporate &amp; SaaS Platform</option>
                    <option value="e-commerce">E-Commerce Website</option>
                    <option value="hospitality">Web App &amp; Booking</option>
                  </select>
                </div>

                <div className="grid gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Add Position
                  </label>
                  <select
                    value={position}
                    onChange={(e) => setPosition(e.target.value as "top" | "bottom")}
                    className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-gray-900"
                  >
                    <option value="top">Top (First in Work)</option>
                    <option value="bottom">Bottom (End of Work)</option>
                  </select>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isLong}
                  onChange={(e) => setIsLong(e.target.checked)}
                  className="rounded border-gray-300"
                />
                Scroll full-page screenshot on hover
              </label>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <Button
                  type="submit"
                  disabled={uploading || !file}
                  className="rounded-xl bg-gray-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-black cursor-pointer disabled:opacity-50"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Add to Work
                    </>
                  )}
                </Button>
                {uploading && !file && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Uploading pasted image...
                  </span>
                )}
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
            <span className="text-xs text-gray-500">Reorder, replace, download, or delete</span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-gray-500">Loading...</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((item, idx) => {
                const assetSrc = item.video || item.slides?.[0] || item.image;
                return (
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
                          src={assetSrc}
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
                          onClick={() => openEditModal(item)}
                          title="Replace / Edit"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-gray-200 text-xs font-medium text-gray-800 hover:bg-gray-100 cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                          Replace
                        </button>
                        {assetSrc && (
                          <a
                            href={assetSrc}
                            download
                            title="Download asset"
                            className="p-1.5 rounded-md border border-gray-200 text-gray-700 hover:bg-gray-100"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </a>
                        )}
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
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Replace / Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-gray-800" />
                <h3 className="text-base font-semibold">Replace / Edit Work</h3>
              </div>
              <button
                type="button"
                onClick={closeEditModal}
                className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-4 text-center cursor-pointer hover:border-gray-900 transition-colors">
                <input
                  type="file"
                  accept="image/*,video/mp4,video/webm"
                  className="hidden"
                  onChange={(e) => {
                    const selected = e.target.files?.[0] || null;
                    setEditFile(selected);
                    if (editPreviewUrl) URL.revokeObjectURL(editPreviewUrl);
                    setEditPreviewUrl(selected ? URL.createObjectURL(selected) : null);
                  }}
                />
                {editPreviewUrl ? (
                  <img
                    src={editPreviewUrl}
                    alt="Replacement preview"
                    className="max-h-36 w-full rounded-lg object-contain"
                  />
                ) : (
                  <span className="text-xs font-medium text-gray-700">
                    Click to pick replacement image/video from folder, or press Ctrl+V to paste
                  </span>
                )}
              </label>

              <div className="grid gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Title
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm outline-none focus:border-gray-900"
                />
              </div>

              <div className="grid gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm outline-none focus:border-gray-900 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 items-center">
                <select
                  value={editCategoryId}
                  onChange={(e) => setEditCategoryId(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-gray-900"
                >
                  <option value="corporate">Corporate &amp; SaaS</option>
                  <option value="e-commerce">E-Commerce</option>
                  <option value="hospitality">Web App &amp; Booking</option>
                </select>

                <label className="inline-flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editIsLong}
                    onChange={(e) => setEditIsLong(e.target.checked)}
                    className="rounded border-gray-300"
                  />
                  Scroll on hover
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <Button
                  type="submit"
                  disabled={savingEdit}
                  className="rounded-xl bg-gray-900 px-5 py-2 text-sm font-semibold text-white hover:bg-black cursor-pointer disabled:opacity-50"
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
