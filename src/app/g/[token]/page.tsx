"use client";

import { useParams } from "next/navigation";
import ClientGalleryView from "@/components/gallery/ClientGalleryView";

export default function ClientGalleryPage() {
  const params = useParams();
  const token = params?.token as string;

  return <ClientGalleryView token={token} />;
}
