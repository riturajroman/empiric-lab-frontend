import type { Metadata } from "next";
import ImplementationPage, {
  metadata as pageMetadata,
} from "@/app/services/implementation/page";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  ...pageMetadata,
};

export default ImplementationPage;
