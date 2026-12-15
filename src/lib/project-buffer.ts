import type { ProjectPage } from "./projects";

const BATCH_SIZE = 3;
export type ProjectPageSize = 1 | 3;

// Store canonical three-project batches so desktop and mobile share every fetch.
// Only the visible page and two pages ahead are requested; visited batches remain
// available for back navigation for the lifetime of this carousel.
export function createProjectBuffer(
  initial: ProjectPage | null,
  request: typeof fetch = fetch,
) {
  const batches = new Map<number, ProjectPage>();
  const pending = new Map<
    number,
    { controller: AbortController; promise: Promise<ProjectPage> }
  >();
  if (initial?.pageSize === BATCH_SIZE) batches.set(initial.page, initial);

  function read(page: number, pageSize: ProjectPageSize): ProjectPage | null {
    const batch = batches.get(Math.floor((page * pageSize) / BATCH_SIZE));
    if (!batch) return null;
    const start = (page * pageSize) % BATCH_SIZE;
    return {
      ...batch,
      page,
      pageSize,
      items: batch.items.slice(start, start + pageSize),
    };
  }

  async function load(page: number, pageSize: ProjectPageSize) {
    const cached = read(page, pageSize);
    if (cached) return cached;
    const batchPage = Math.floor((page * pageSize) / BATCH_SIZE);
    let entry = pending.get(batchPage);
    if (!entry) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10_000);
      const promise = request(
        `/api/projects?page=${batchPage}&pageSize=${BATCH_SIZE}`,
        { signal: controller.signal },
      )
        .then(async (response) => {
          if (!response.ok) throw new Error("Projects unavailable");
          const result: ProjectPage = await response.json();
          if (
            result.page !== batchPage ||
            result.pageSize !== BATCH_SIZE ||
            !Array.isArray(result.items) ||
            result.items.length > BATCH_SIZE ||
            !Number.isInteger(result.total) ||
            result.total < 0
          )
            throw new Error("Invalid project page");
          controller.signal.throwIfAborted();
          batches.set(batchPage, result);
          return result;
        })
        .finally(() => {
          clearTimeout(timer);
          if (pending.get(batchPage)?.controller === controller)
            pending.delete(batchPage);
        });
      entry = { controller, promise };
      pending.set(batchPage, entry);
    }
    await entry.promise;
    return read(page, pageSize)!;
  }

  async function prefetch(page: number, pageSize: ProjectPageSize) {
    const current = read(page, pageSize);
    if (!current) return;
    const totalPages = Math.ceil(current.total / pageSize);
    const requests: Promise<ProjectPage>[] = [];
    for (let ahead = page + 1; ahead <= page + 2 && ahead < totalPages; ahead++)
      requests.push(load(ahead, pageSize));
    // Speculative errors must not replace usable cards with an error state.
    // Failed batches are not cached, so explicit navigation can retry them.
    await Promise.allSettled(requests);
  }

  return {
    read,
    load,
    prefetch,
    cancel() {
      for (const { controller } of pending.values()) controller.abort();
      pending.clear();
    },
  };
}
