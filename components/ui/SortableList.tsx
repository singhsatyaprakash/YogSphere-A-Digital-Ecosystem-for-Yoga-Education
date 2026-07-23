"use client";

/**
 * SortableList — drag-to-reorder for any list or grid of items, built on pointer
 * events. Zero third-party dependencies, in keeping with the other UI primitives
 * here (VideoPlayer, Modal, Toast are all hand-built).
 *
 * How it works: on pointer-down over a *handle*, every item's bounding box is
 * measured once. Pointer moves then hit-test the cursor against those measured
 * rects — which is what makes this work in a multi-column grid, not just a
 * vertical list. The array reorders live underneath the dragged item, and the
 * final order is committed on pointer-up.
 *
 * Items must be reorderable by id. The parent owns the list and applies the new
 * order in `onReorder`; this component never mutates anything itself.
 *
 * Usage — render your item however you like and drop a <DragHandle /> in it:
 *
 *   <SortableList items={rows} getId={r => r.id} onReorder={save}
 *     className="grid gap-4 sm:grid-cols-2"
 *     renderItem={(row) => <Card><DragHandle />{row.title}</Card>} />
 *
 * The handle reaches its item through context rather than a render argument, so
 * no drag internals cross into `renderItem`.
 *
 * Accessibility: the handle is a real button, so the list is also reorderable
 * from the keyboard with ArrowUp/ArrowDown — the same affordance the Course
 * Builder gives modules and lessons.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";

/** Pure array move, mirroring the helper in components/admin/CourseBuilder.tsx. */
export function moveItem<T>(arr: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= arr.length || to >= arr.length) {
    return arr;
  }
  const next = arr.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item!);
  return next;
}

interface SortableItemContextValue {
  handleProps: {
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void;
    onKeyDown: (e: ReactKeyboardEvent<HTMLElement>) => void;
    role: "button";
    tabIndex: 0;
    "aria-label": string;
    className: string;
    style: React.CSSProperties;
  };
  isDragging: boolean;
}

const SortableItemContext = createContext<SortableItemContextValue | null>(null);

/**
 * The grab handle. Place it anywhere inside a SortableList item — a card is
 * dragged only by this, never by its whole surface, since cards typically
 * contain their own links and buttons.
 */
export function DragHandle({ className }: { className?: string }) {
  const ctx = useContext(SortableItemContext);
  if (!ctx) return null; // rendered outside a SortableList — nothing to drag
  return (
    <span
      {...ctx.handleProps}
      className={cn(ctx.handleProps.className, className)}
    >
      <GripVertical
        size={16}
        className={ctx.isDragging ? "text-plum" : undefined}
      />
    </span>
  );
}

export function SortableList<T>({
  items,
  getId,
  onReorder,
  renderItem,
  className,
  itemClassName,
  disabled = false,
  label = "item",
}: {
  items: T[];
  getId: (item: T) => string;
  /** Called with the reordered array once a drag or key-move settles. */
  onReorder: (next: T[]) => void;
  renderItem: (item: T, index: number) => React.ReactNode;
  /** Classes for the container — pass the grid/flex layout here. */
  className?: string;
  /** Classes for each item wrapper. */
  itemClassName?: string;
  disabled?: boolean;
  /** Noun used in the handle's accessible label, e.g. "course". */
  label?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  /** Item boxes as measured at drag start, in viewport coordinates. */
  const rectsRef = useRef<DOMRect[]>([]);
  /** Where the pointer sat inside the dragged item, so it doesn't jump. */
  const grabOffsetRef = useRef({ x: 0, y: 0 });
  /** Live working copy during a drag; committed on pointer-up. */
  const draftRef = useRef<T[]>(items);

  const [dragId, setDragId] = useState<string | null>(null);
  const [draft, setDraft] = useState<T[] | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const list = draft ?? items;

  // A drag holds its own copy of the list; resync when the parent's list changes
  // underneath (e.g. a failed save reverting the order).
  useEffect(() => {
    if (!dragId) draftRef.current = items;
  }, [items, dragId]);

  const endDrag = useCallback(() => {
    setDragId(null);
    setDraft(null);
    setOffset({ x: 0, y: 0 });
    rectsRef.current = [];
  }, []);

  const handlePointerDown = useCallback(
    (index: number, e: ReactPointerEvent<HTMLElement>) => {
      if (disabled || e.button !== 0) return;
      const container = containerRef.current;
      if (!container) return;

      // Measure every item once — hit-testing against these rects is what lets a
      // grid work, since "the row above" has no meaning in a multi-column layout.
      const children = Array.from(container.children) as HTMLElement[];
      rectsRef.current = children.map((c) => c.getBoundingClientRect());
      const own = rectsRef.current[index];
      const item = items[index];
      if (!own || item === undefined) return;

      grabOffsetRef.current = { x: e.clientX - own.left, y: e.clientY - own.top };
      draftRef.current = items;
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragId(getId(item));
      setDraft(items);
      setOffset({ x: 0, y: 0 });
      e.preventDefault();
    },
    [disabled, getId, items]
  );

  const handlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (!dragId) return;
      const current = draftRef.current;
      const from = current.findIndex((i) => getId(i) === dragId);
      if (from === -1) return;

      const anchorTo = (slot: number) => {
        const rect = rectsRef.current[slot];
        if (!rect) return;
        setOffset({
          x: e.clientX - grabOffsetRef.current.x - rect.left,
          y: e.clientY - grabOffsetRef.current.y - rect.top,
        });
      };

      anchorTo(from);

      // Which slot is the cursor over? Rects are in original order, so the rect
      // at position i is the slot an item would occupy if it landed at index i.
      const to = rectsRef.current.findIndex(
        (r) =>
          e.clientX >= r.left &&
          e.clientX <= r.right &&
          e.clientY >= r.top &&
          e.clientY <= r.bottom
      );
      if (to !== -1 && to !== from) {
        const next = moveItem(current, from, to);
        draftRef.current = next;
        setDraft(next);
        // The dragged item now occupies a different slot, so re-anchor to that
        // slot's box or the visual would jump by one slot's width.
        anchorTo(to);
      }
    },
    [dragId, getId]
  );

  const handlePointerUp = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (!dragId) return;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      const next = draftRef.current;
      endDrag();
      const changed = next.some((item, i) => {
        const original = items[i];
        return original === undefined || getId(item) !== getId(original);
      });
      if (changed) onReorder(next);
    },
    [dragId, endDrag, getId, items, onReorder]
  );

  const handleKeyDown = useCallback(
    (index: number, e: ReactKeyboardEvent<HTMLElement>) => {
      if (disabled) return;
      const delta = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
      if (!delta) return;
      e.preventDefault();
      const to = index + delta;
      if (to < 0 || to >= items.length) return;
      onReorder(moveItem(items, index, to));
    },
    [disabled, items, onReorder]
  );

  const handleClassName = cn(
    "inline-flex shrink-0 items-center justify-center rounded-[7px] p-1 text-ink-muted transition-colors hover:bg-cream hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum",
    disabled ? "cursor-not-allowed opacity-40" : "cursor-grab active:cursor-grabbing"
  );

  return (
    <div ref={containerRef} className={className}>
      {list.map((item, index) => {
        const id = getId(item);
        const isDragging = id === dragId;
        return (
          <div
            key={id}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={cn(
              itemClassName,
              // Non-dragged items slide to their new slot; the dragged one must
              // not animate or it would lag behind the cursor.
              isDragging
                ? "relative z-20 scale-[1.02] opacity-90 shadow-card-lg"
                : dragId
                  ? "transition-transform duration-200"
                  : undefined
            )}
            style={
              isDragging
                ? { transform: `translate(${offset.x}px, ${offset.y}px)` }
                : undefined
            }
          >
            <SortableItemContext.Provider
              value={{
                isDragging,
                handleProps: {
                  onPointerDown: (e) => handlePointerDown(index, e),
                  onKeyDown: (e) => handleKeyDown(index, e),
                  role: "button",
                  tabIndex: 0,
                  "aria-label": `Reorder ${label} — drag, or use the up and down arrow keys`,
                  className: handleClassName,
                  // touch-action:none is required, or a touch drag scrolls the
                  // page instead of moving the item.
                  style: { touchAction: "none" },
                },
              }}
            >
              {renderItem(item, index)}
            </SortableItemContext.Provider>
          </div>
        );
      })}
    </div>
  );
}
