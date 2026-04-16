"use client";
import { useParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { ServiceProvider, useService } from "@/contexts/ServiceContext";
import LoginPage from "@/components/LoginPage";
import TopNav from "@/components/TopNav";

function Inner({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const { loading: svcLoading } = useService();

  if (loading || svcLoading) {
    return (
      <div className="page-loader">
        <div className="page-loader__ring" />
        <span className="page-loader__text">読み込み中...</span>
      </div>
    );
  }

  if (!user) return <LoginPage />;

  return (
    <div className="app-shell">
      <TopNav />
      <main style={{ flex: 1 }}>{children}</main>
    </div>
  );
}

export default function ServiceLayout({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const serviceId = params.serviceId as string;
  return (
    <ServiceProvider serviceId={serviceId}>
      <Inner>{children}</Inner>
    </ServiceProvider>
  );
}
