import Link from "next/link";

import type { NavigationNode } from "@/features/navigation/navigationTree";

export function FooterColumns({ tree }: { tree: NavigationNode[] }) {
  return (
    <>
      {tree.map((node) => (
        <div key={node.id} className="flex min-w-0 flex-col gap-5">
          <p
            lang={node.lang}
            className="text-[0.6875rem] font-medium tracking-[0.14em] text-shell-on-ink-muted uppercase"
          >
            {node.name}
          </p>
          {node.children.length > 0 ? (
            <ul className="flex list-none flex-col gap-3">
              {node.children.map((child) => (
                <li key={child.id}>
                  <Link
                    lang={child.lang}
                    href={child.href}
                    target={child.newTab ? "_blank" : undefined}
                    rel={child.newTab ? "noopener" : undefined}
                    className="rounded-sm text-sm text-shell-on-ink underline-offset-4 transition-colors hover:text-shell-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-shell-accent"
                  >
                    {child.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ))}
    </>
  );
}
