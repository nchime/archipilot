"use client";

import React from "react";
import { useArchStore } from "@/store/useArchStore";
import { PresetGallery } from "@/components/gallery/PresetGallery";
import { StudioEditor } from "@/components/editor/StudioEditor";

export default function HomePage() {
  const view = useArchStore((s) => s.view);

  if (view === "editor") {
    return <StudioEditor />;
  }

  return <PresetGallery />;
}
