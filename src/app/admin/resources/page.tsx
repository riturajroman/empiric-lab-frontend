"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/admin/ui";

/** Resources hub — land on Reference Books (sidebar lists every resource type). */
export default function AdminResourcesRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/admin/resources/reference-books");
  }, [router]);

  return (
    <div className="flex justify-center py-16">
      <Spinner />
    </div>
  );
}
