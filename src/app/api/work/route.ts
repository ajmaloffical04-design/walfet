import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

export interface WorkProjectItem {
  id: number;
  categoryId: string;
  title: string;
  description: string;
  image: string;
  video?: string;
  slides?: string[];
  isLong: boolean;
}

const DATA_FILE = path.join(process.cwd(), "src", "data", "work-projects.json");
const ASSETS_DIR = path.join(process.cwd(), "public", "assets");

const GITHUB_REPO = "ajmaloffical04-design/walfet";
const GITHUB_BRANCH = "main";

async function readProjects(): Promise<WorkProjectItem[]> {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    try {
      const url = `https://api.github.com/repos/${GITHUB_REPO}/contents/src/data/work-projects.json?ref=${GITHUB_BRANCH}`;
      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "walfet-admin",
        },
        cache: "no-store",
      });
      if (res.ok) {
        const json = (await res.json()) as { content?: string };
        if (json.content) {
          const decoded = Buffer.from(json.content, "base64").toString("utf-8");
          return JSON.parse(decoded) as WorkProjectItem[];
        }
      }
    } catch {
      // Fallback to local file
    }
  }
  const raw = await fs.readFile(DATA_FILE, "utf-8");
  return JSON.parse(raw) as WorkProjectItem[];
}

async function commitToGitHub(filePathInRepo: string, base64Content: string, message: string) {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) return { ok: false, error: "Missing GITHUB_TOKEN" };

  const url = `https://api.github.com/repos/${GITHUB_REPO}/contents/${filePathInRepo}`;
  let sha: string | undefined;

  const existing = await fetch(`${url}?ref=${GITHUB_BRANCH}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "walfet-admin",
    },
    cache: "no-store",
  });

  if (existing.ok) {
    const json = (await existing.json()) as { sha?: string };
    sha = json.sha;
  }

  const res = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "User-Agent": "walfet-admin",
    },
    body: JSON.stringify({
      message,
      content: base64Content,
      branch: GITHUB_BRANCH,
      ...(sha ? { sha } : {}),
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    return { ok: false, error: `GitHub ${res.status}: ${errBody}` };
  }

  return { ok: true };
}

async function saveProjects(projects: WorkProjectItem[], commitMessage: string) {
  const jsonText = JSON.stringify(projects, null, 2) + "\n";

  if (process.env.GITHUB_TOKEN) {
    const result = await commitToGitHub(
      "src/data/work-projects.json",
      Buffer.from(jsonText, "utf-8").toString("base64"),
      commitMessage
    );
    if (!result.ok) {
      throw new Error(result.error || "Failed to save projects to GitHub.");
    }
  }

  // Also write locally when filesystem is writable
  try {
    await fs.writeFile(DATA_FILE, jsonText, "utf-8");
  } catch {
    if (!process.env.GITHUB_TOKEN) {
      throw new Error(
        "Read-only filesystem on production. Add GITHUB_TOKEN in Vercel Environment Variables to save changes."
      );
    }
  }
}

export async function GET() {
  try {
    const projects = await readProjects();
    return NextResponse.json({ projects });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load projects" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const title = ((formData.get("title") as string) || "New Project").trim();
    const description = ((formData.get("description") as string) || "Custom digital product by Walfet.").trim();
    const categoryId = ((formData.get("categoryId") as string) || "corporate").trim();
    const isLong = formData.get("isLong") === "true";
    const position = (formData.get("position") as string) || "top";

    if (!file) {
      return NextResponse.json({ error: "Please select an image or video file." }, { status: 400 });
    }

    const extFromType = file.type.split("/")[1]?.replace("jpeg", "jpg").replace("svg+xml", "svg");
    const ext = path.extname(file.name) || (extFromType ? `.${extFromType}` : ".jpg");
    const safeName = file.name
      .replace(ext, "")
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .slice(0, 40);
    const filename = `work-${safeName || "item"}-${Date.now()}${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    const isVideo = file.type.startsWith("video/") || /\.(mp4|webm|mov)$/i.test(ext);

    if (process.env.GITHUB_TOKEN) {
      const result = await commitToGitHub(
        `public/assets/${filename}`,
        buffer.toString("base64"),
        `admin: add ${filename}`
      );
      if (!result.ok) {
        return NextResponse.json(
          { error: result.error || "Failed to upload asset to GitHub." },
          { status: 500 }
        );
      }
    }

    try {
      await fs.mkdir(ASSETS_DIR, { recursive: true });
      await fs.writeFile(path.join(ASSETS_DIR, filename), buffer);
    } catch {
      if (!process.env.GITHUB_TOKEN) {
        return NextResponse.json(
          { error: "Read-only filesystem on production. Add GITHUB_TOKEN in Vercel Environment Variables." },
          { status: 500 }
        );
      }
    }

    const assetUrl = process.env.GITHUB_TOKEN
      ? `https://raw.githubusercontent.com/${GITHUB_REPO}/${GITHUB_BRANCH}/public/assets/${filename}`
      : `/assets/${filename}`;

    const projects = await readProjects();
    const newItem: WorkProjectItem = {
      id: Date.now(),
      categoryId,
      title,
      description,
      image: isVideo ? "" : assetUrl,
      ...(isVideo ? { video: assetUrl } : {}),
      isLong: isVideo ? false : isLong,
    };

    const updated = position === "bottom" ? [...projects, newItem] : [newItem, ...projects];
    await saveProjects(updated, `admin: add work item ${title}`);

    return NextResponse.json({ projects: updated, added: newItem });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const formData = await req.formData();
    const id = Number(formData.get("id"));
    if (!id) {
      return NextResponse.json({ error: "Missing project id" }, { status: 400 });
    }

    const projects = await readProjects();
    const index = projects.findIndex((p) => p.id === id);
    if (index === -1) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const existing = projects[index];
    const file = formData.get("file") as File | null;
    const title = ((formData.get("title") as string) ?? existing.title).trim() || existing.title;
    const description =
      ((formData.get("description") as string) ?? existing.description).trim() || existing.description;
    const categoryId =
      ((formData.get("categoryId") as string) ?? existing.categoryId).trim() || existing.categoryId;
    const isLongRaw = formData.get("isLong");
    const isLong = isLongRaw !== null ? isLongRaw === "true" : existing.isLong;

    let image = existing.image;
    let video = existing.video;

    if (file && file.size > 0) {
      const extFromType = file.type.split("/")[1]?.replace("jpeg", "jpg").replace("svg+xml", "svg");
      const ext = path.extname(file.name) || (extFromType ? `.${extFromType}` : ".jpg");
      const safeName = file.name
        .replace(ext, "")
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, "-")
        .slice(0, 40);
      const filename = `work-${safeName || "item"}-${Date.now()}${ext}`;
      const buffer = Buffer.from(await file.arrayBuffer());
      const isVideo = file.type.startsWith("video/") || /\.(mp4|webm|mov)$/i.test(ext);

      if (process.env.GITHUB_TOKEN) {
        const result = await commitToGitHub(
          `public/assets/${filename}`,
          buffer.toString("base64"),
          `admin: replace asset ${filename}`
        );
        if (!result.ok) {
          return NextResponse.json(
            { error: result.error || "Failed to upload replacement asset to GitHub." },
            { status: 500 }
          );
        }
      }

      try {
        await fs.mkdir(ASSETS_DIR, { recursive: true });
        await fs.writeFile(path.join(ASSETS_DIR, filename), buffer);
      } catch {
        if (!process.env.GITHUB_TOKEN) {
          return NextResponse.json(
            { error: "Read-only filesystem on production. Add GITHUB_TOKEN in Vercel Environment Variables." },
            { status: 500 }
          );
        }
      }

      const assetUrl = process.env.GITHUB_TOKEN
        ? `https://raw.githubusercontent.com/${GITHUB_REPO}/${GITHUB_BRANCH}/public/assets/${filename}`
        : `/assets/${filename}`;

      image = isVideo ? "" : assetUrl;
      video = isVideo ? assetUrl : undefined;
    }

    const updatedItem: WorkProjectItem = {
      ...existing,
      title,
      description,
      categoryId,
      image,
      ...(video ? { video } : {}),
      isLong: video ? false : isLong,
    };
    if (!video) delete updatedItem.video;

    const updated = [...projects];
    updated[index] = updatedItem;
    await saveProjects(updated, `admin: update work item ${title}`);

    return NextResponse.json({ projects: updated, updated: updatedItem });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Update failed" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = (await req.json()) as { projects?: WorkProjectItem[] };
    if (!Array.isArray(body.projects)) {
      return NextResponse.json({ error: "Invalid projects array" }, { status: 400 });
    }
    await saveProjects(body.projects, "admin: reorder work items");
    return NextResponse.json({ projects: body.projects });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update order" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));
    if (!id) {
      return NextResponse.json({ error: "Missing project id" }, { status: 400 });
    }

    const projects = await readProjects();
    const updated = projects.filter((p) => p.id !== id);
    await saveProjects(updated, `admin: remove work item ${id}`);

    return NextResponse.json({ projects: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete item" },
      { status: 500 }
    );
  }
}
