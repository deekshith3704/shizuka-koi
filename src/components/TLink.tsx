"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useTransitionNav } from "./Providers";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

/** Link that plays the water transition before navigating. */
export default function TLink({ href, onClick, ...rest }: Props) {
  const { navigate } = useTransitionNav();
  return (
    <Link
      href={href}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        if (href.startsWith("http") || href.startsWith("mailto:")) return;
        e.preventDefault();
        navigate(href);
      }}
    />
  );
}
