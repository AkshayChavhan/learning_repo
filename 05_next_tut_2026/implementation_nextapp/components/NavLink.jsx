"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Active link: highlights the current page
export default function NavLink({ href, children }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(href + "/");

  return (
    <Link
      href={href}
      style={{
        fontWeight: active ? "bold" : "normal",
        textDecoration: active ? "underline" : "none",
        color: active ? "blue" : "inherit",
      }}
      aria-current={active ? "page" : undefined}
    >
      {children}
    </Link>
  );
}
