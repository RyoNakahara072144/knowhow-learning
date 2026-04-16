"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { ServiceConfig } from "@/lib/types";
import { fetchService } from "@/lib/firestore";

interface ServiceContextType {
  serviceId: string;
  service: ServiceConfig | null;
  loading: boolean;
  themeColor: string;
}

const ServiceContext = createContext<ServiceContextType>({
  serviceId: "",
  service: null,
  loading: true,
  themeColor: "#6c63ff",
});

export function ServiceProvider({
  serviceId,
  children,
}: {
  serviceId: string;
  children: React.ReactNode;
}) {
  const [service, setService] = useState<ServiceConfig | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!serviceId) return;
    fetchService(serviceId)
      .then(setService)
      .finally(() => setLoading(false));
  }, [serviceId]);

  // Inject CSS variable for theme color
  useEffect(() => {
    if (service?.color) {
      document.documentElement.style.setProperty(
        "--theme-color",
        service.color
      );
      document.documentElement.style.setProperty(
        "--theme-color-light",
        service.color + "22"
      );
    }
  }, [service?.color]);

  return (
    <ServiceContext.Provider
      value={{
        serviceId,
        service,
        loading,
        themeColor: service?.color ?? "#6c63ff",
      }}
    >
      {children}
    </ServiceContext.Provider>
  );
}

export const useService = () => useContext(ServiceContext);
