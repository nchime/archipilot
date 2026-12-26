"use client";

import React from "react";
import { useArchStore } from "@/store/useArchStore";
import { PresetGallery } from "@/components/gallery/PresetGallery";
import { StudioEditor } from "@/components/editor/StudioEditor";
import { HelpModal } from "@/components/common/HelpButton";
import { WelcomeModal } from "@/components/common/WelcomeModal";

export default function HomePage() {
  const view = useArchStore((s) => s.view);

  return (
    <>
      {view === "editor" ? <StudioEditor /> : <PresetGallery />}
      <WelcomeModal />
      <HelpModal />
    </>
  );
}
