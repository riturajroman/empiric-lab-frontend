import type { Metadata } from "next";
import AssurtivImplementationPage, {
  metadata as pageMetadata,
} from "@/app/services/implementation/assurtiv/page";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  ...pageMetadata,
};

export default AssurtivImplementationPage;
