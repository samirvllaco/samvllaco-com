"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function HeaderNavLink({ href, children }) {
  const path = (usePathname() || "/").replace(/\/?$/, "/");
  const current = path === href ? "page" : path.startsWith(href) ? "true" : undefined;
  return <Link prefetch={false} href={href} aria-current={current}>{children}</Link>;
}
