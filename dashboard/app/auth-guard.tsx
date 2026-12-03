"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

export default function AuthGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    if (pathname === "/login") {
      setAuthorized(true);
      return;
    }

    const token = localStorage.getItem("api_token");
    const storedUser = localStorage.getItem("user");

    if (!token || !storedUser) {
      setAuthorized(false);
      router.replace("/login");
      return;
    }

    try {
      JSON.parse(storedUser);
      setAuthorized(true);
    } catch {
      localStorage.removeItem("api_token");
      localStorage.removeItem("user");
      setAuthorized(false);
      router.replace("/login");
    }
  }, [pathname, router]);

  if (!authorized) {
    return <main style={{ padding: 40 }}>Vérification de la connexion...</main>;
  }

  return <>{children}</>;
}
