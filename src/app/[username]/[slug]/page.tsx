"use client";

import React, { use } from "react";
import { notFound } from "next/navigation";
import { RESERVED_HANDLES } from "@/lib/slugs";
import ClientGalleryView from "@/components/gallery/ClientGalleryView";

export default function PhotographerGallerySlugPage({
  params,
}: {
  params: Promise<{ username: string; slug: string }>;
}) {
  const { username, slug } = use(params);

  // Guard against system routes matching reserved handles
  if (RESERVED_HANDLES.has(username.toLowerCase())) {
    notFound();
  }

  return <ClientGalleryView handle={username} slug={slug} />;
}
