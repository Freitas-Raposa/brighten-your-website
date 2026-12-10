import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});

describe("Páginas de entrevista do Seguro-Defeso", () => {
  it("tem a página geral e a página de cada cidade", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/entrevista-seguro-defeso").at(-1)?.routeId).toBe("/entrevista-seguro-defeso/");
    expect(router.matchRoutes("/entrevista-seguro-defeso/raposa").at(-1)?.routeId).toBe("/entrevista-seguro-defeso/$cidade");
  });
});
