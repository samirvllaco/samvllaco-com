// One read phase, then one write phase, per frame (speed pass, 11 Dec 2026). On load every component used to measure
// in its own effect, right after another component had written a class or a style, and each of those reads made the
// browser restyle the whole page again (measured on the home page: about seven full restyles before it settled).
// measure(fn) queues a layout read, mutate(fn) a DOM write; all reads of a frame run first, then all writes, so the
// page is restyled once. A write queued from inside a read runs in the same frame.
let reads = [], writes = [], raf = 0;
const run = (list) => { for (const f of list) { try { f(); } catch (e) { setTimeout(() => { throw e; }); } } };
const flush = () => { raf = 0; const r = reads; reads = []; run(r); const w = writes; writes = []; run(w); if (reads.length || writes.length) plan(); };
const plan = () => { if (!raf) raf = requestAnimationFrame(flush); };
export const measure = (fn) => { reads.push(fn); plan(); };
export const mutate = (fn) => { writes.push(fn); plan(); };
