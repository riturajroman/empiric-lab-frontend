"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import ConsultingWorkshopModal from "./ConsultingWorkshopModal";

type ConsultingEnquiryContextValue = {
  openWorkshopModal: (interest?: string) => void;
};

const ConsultingEnquiryContext = createContext<ConsultingEnquiryContextValue | null>(null);

export function useConsultingEnquiry() {
  const ctx = useContext(ConsultingEnquiryContext);
  if (!ctx) throw new Error("useConsultingEnquiry must be used within ConsultingEnquiryProvider");
  return ctx;
}

export function ConsultingEnquiryProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [interest, setInterest] = useState("");
  const [session, setSession] = useState(0);

  const openWorkshopModal = useCallback((nextInterest?: string) => {
    setInterest(nextInterest?.trim() || "");
    setSession((n) => n + 1);
    setOpen(true);
  }, []);

  const value = useMemo(() => ({ openWorkshopModal }), [openWorkshopModal]);

  return (
    <ConsultingEnquiryContext.Provider value={value}>
      {children}
      <ConsultingWorkshopModal
        key={session}
        open={open}
        interest={interest}
        onClose={() => {
          setOpen(false);
          setInterest("");
        }}
      />
    </ConsultingEnquiryContext.Provider>
  );
}
