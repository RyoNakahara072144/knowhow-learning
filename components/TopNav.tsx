"use client";
import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useService } from "@/contexts/ServiceContext";

export default function TopNav() {
  const pathname = usePathname();
  const params = useParams();
  const serviceId = params.serviceId as string;
  const { signOut } = useAuth();
  const { service, themeColor } = useService();

  const tabs = [
    { label: "コース一覧", href: `/${serviceId}/courses` },
    { label: "マイ講座", href: `/${serviceId}/my-courses` },
    { label: "マイページ", href: `/${serviceId}/mypage` },
  ];

  return (
    <nav className="top-nav">
      <div className="top-nav__inner">
        <div className="nav-brand">
          <div
            className="nav-brand__icon"
            style={{ background: themeColor, boxShadow: `0 0 16px ${themeColor}55` }}
          >
            {service?.name?.[0] ?? "U"}
          </div>
          <span className="nav-brand__name">{service?.name}</span>
        </div>

        <div className="nav-tabs">
          {tabs.map((tab) => {
            const active = pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`nav-tab ${active ? "nav-tab--active" : ""}`}
                style={active ? { color: themeColor } : {}}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>

        <button onClick={signOut} className="nav-signout">
          ログアウト
        </button>
      </div>
    </nav>
  );
}
