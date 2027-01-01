'use client';

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { CSSProperties, FocusEvent, RefObject } from 'react';
import { createPortal } from 'react-dom';
import { StatusIcon } from '../Alert/StatusIcon.js';
import { Button } from '../Button/Button.js';
import {
  dismissToast,
  getServerToasts,
  getToasts,
  markAnnounced,
  removeToast,
  subscribe,
} from './toastStore.js';
import type { ToastData } from './toastStore.js';
import { useFollowDialogs } from './useFollowDialogs.js';
import '../../styles/raised.css';
import './Toast.css';

/** Cards in view in the closed stack: the newest one and the edges of the next ones. */
const STACK_SIZE = 3;
const DURATION = 6000;
/** Time for the screen reader to pick up the text before it leaves the announcement region. */
const ANNOUNCE_TIME = 1000;

export type ToastPosition = `${'top' | 'bottom'}-${'start' | 'center' | 'end'}`;

export interface ToasterProps {
  /** Name of the region for the screen reader, such as "Notifications". */
  label: string;
  /** Name of the close button, such as "Close". */
  closeLabel: string;
  /** Where the Toasts appear. At the top, make sure they do not cover the actions of the page. On narrow screens, it is always at the bottom, at full width. */
  position?: ToastPosition;
}

/**
 * Where the Toasts appear. Place only one, at the root of the application, and call `toast()` from
 * anywhere.
 *
 * They stack, with the newest in front; the pointer, a touch or the focus opens the stack. Each one
 * disappears in 6 seconds, unless it has an action, and the countdown stops while the stack is open or
 * the browser tab is not the current one.
 *
 * With a modal dialog open, such as a `Dialog` or a `Drawer`, they go into it: everything outside it is
 * out of reach.
 *
 * ```tsx
 * <Toaster label="Notifications" closeLabel="Close" />
 * ```
 */
export function Toaster({ label, closeLabel, position = 'bottom-end' }: ToasterProps) {
  const toasts = useSyncExternalStore(subscribe, getToasts, getServerToasts);
  const newestFirst = toasts.toReversed();
  const staying = newestFirst.filter(({ leaving }) => !leaving);
  // The front one sets the height of the stack. If only one is left and it is leaving, it is that one.
  const front = staying[0] ?? newestFirst[0];

  const regionRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const pageHidden = usePageHidden();
  const expanded = hovered || focused;

  // The Toast under the pointer may leave the page, and then the browser does not report that the pointer left it.
  useEffect(() => {
    if (!hovered) return;
    const onPointer = ({ target }: PointerEvent) => {
      if (!regionRef.current?.contains(target as Node)) setHovered(false);
    };
    document.addEventListener('pointermove', onPointer);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('pointermove', onPointer);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [hovered]);

  const placeRef = useRef<HTMLDivElement>(null);
  const container = useFollowDialogs(placeRef);
  useSlide(regionRef);

  const close = (id: number) => {
    // The element leaves the page without reporting that it lost the focus.
    setFocused(false);
    if (staying.length === 1) setHovered(false);

    // People who closed it by keyboard go on to the next Toast or return to where they were.
    const item = document.activeElement?.closest('.azio-toast');
    if (item && regionRef.current?.contains(item)) {
      const byKeyboard = document.activeElement?.matches(':focus-visible');
      const other =
        byKeyboard &&
        Array.from(regionRef.current.querySelectorAll('.azio-toast:not([inert])')).find(
          (candidate) => candidate !== item,
        );
      ((other && other.querySelector('button')) || returnFocusRef.current)?.focus();
    }
    dismissToast(id);
  };

  const isOutside = ({ currentTarget, relatedTarget }: FocusEvent) =>
    !currentTarget.contains(relatedTarget as Node | null);

  const content = (
    <>
      {/* Only the text: in the visible list, the screen reader would also read the buttons. */}
      <div role="status" className="azio-toaster__announcer">
        {toasts
          .filter(({ announced, leaving }) => !announced && !leaving)
          .map(({ id, message, action }) => (
            <p key={id}>{action ? `${message} ${action.label}` : message}</p>
          ))}
      </div>
      <div
        ref={regionRef}
        popover="manual"
        role="region"
        aria-label={label}
        className="azio-toaster"
        data-position={position}
        data-expanded={expanded || undefined}
        onPointerMove={() => setHovered(true)}
        onPointerDown={() => setHovered(true)}
        onPointerLeave={(event) => {
          // On touch, the pointer "leaves" when the finger lifts: the stack closes with a touch outside.
          if (event.pointerType !== 'touch') setHovered(false);
        }}
        onFocus={(event) => {
          if (isOutside(event)) returnFocusRef.current = event.relatedTarget as HTMLElement | null;
          // Only by keyboard: a click on close must not hold the stack open.
          setFocused(event.target.matches(':focus-visible'));
        }}
        onBlur={(event) => {
          if (isOutside(event)) setFocused(false);
        }}
      >
        <ul className="azio-toaster__list">
          {newestFirst.map((item) => (
            <ToastItem
              key={item.id}
              toast={item}
              depth={Math.min(Math.max(staying.indexOf(item), 0), STACK_SIZE)}
              front={item === front}
              paused={expanded || pageHidden}
              closeLabel={closeLabel}
              onClose={close}
            />
          ))}
        </ul>
      </div>
    </>
  );

  return (
    <div ref={placeRef} className="azio-toaster__place">
      {container && createPortal(content, container)}
    </div>
  );
}

/** When the stack opens, closes or loses a Toast, the others slide to their new place instead of jumping. */
function useSlide(regionRef: RefObject<HTMLElement | null>) {
  const topsRef = useRef(new Map<Element, number>());

  useLayoutEffect(() => {
    const list = regionRef.current?.querySelector('ul');
    // A dialog that leaves the page takes the Toasts with it for a moment: there is nothing to measure.
    if (!list?.isConnected) return;
    const previous = topsRef.current;
    const tops = new Map<Element, number>();
    const listTop = list.getBoundingClientRect().top;

    for (const item of list.querySelectorAll<HTMLElement>('.azio-toast')) {
      // `offsetTop` ignores running animations.
      const top = listTop + item.offsetTop;
      tops.set(item, top);
      const distance = (previous.get(item) ?? top) - top;
      if (!distance) continue;
      // Comes from the CSS: it follows the tokens, and is zero with `prefers-reduced-motion`.
      const { transitionDuration, transitionTimingFunction } = getComputedStyle(item);
      const duration = parseFloat(transitionDuration) * 1000;
      if (!duration) continue;
      item.animate([{ translate: `0 ${distance}px` }, { translate: '0 0' }], {
        duration,
        easing: transitionTimingFunction,
      });
    }
    topsRef.current = tops;
  });
}

function usePageHidden() {
  return useSyncExternalStore(
    (listener) => {
      document.addEventListener('visibilitychange', listener);
      return () => document.removeEventListener('visibilitychange', listener);
    },
    () => document.hidden,
    () => false,
  );
}

interface ToastItemProps {
  toast: ToastData;
  /** Place in the stack, from the front. Beyond `STACK_SIZE`, it is hidden behind the others. */
  depth: number;
  front: boolean;
  paused: boolean;
  closeLabel: string;
  onClose: (id: number) => void;
}

function ToastItem({ toast, depth, front, paused, closeLabel, onClose }: ToastItemProps) {
  const { id, message, variant, action, leaving } = toast;
  const itemRef = useRef<HTMLLIElement>(null);
  const persistent = action !== undefined;

  useEffect(() => {
    const timer = setTimeout(() => markAnnounced(id), ANNOUNCE_TIME);
    return () => clearTimeout(timer);
  }, [id]);

  // In the second frame, it has already been painted once.
  useEffect(() => {
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        itemRef.current!.dataset['shown'] = '';
      });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  // Leaves the page when the animation ends, or right away if there is no animation (jsdom has none).
  useLayoutEffect(() => {
    if (!leaving) return;
    const animations = itemRef.current?.getAnimations?.() ?? [];
    if (animations.length === 0) removeToast(id);
    else
      void Promise.allSettled(animations.map(({ finished }) => finished)).then(() =>
        removeToast(id),
      );
  }, [id, leaving]);

  // After a pause, the time starts again from zero.
  useEffect(() => {
    if (paused || persistent) return;
    const timer = setTimeout(() => dismissToast(id), DURATION);
    return () => clearTimeout(timer);
  }, [id, paused, persistent]);

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Esc on its buttons
    <li
      ref={itemRef}
      inert={leaving}
      className="azio-raised azio-toast"
      data-variant={variant}
      data-front={front || undefined}
      data-buried={depth === STACK_SIZE || undefined}
      style={{ '--_depth': depth } as CSSProperties}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        // In a dialog, the same key would also close it.
        event.preventDefault();
        onClose(id);
      }}
    >
      {variant !== 'neutral' && <StatusIcon variant={variant} className="azio-toast__icon" />}
      <p className="azio-toast__message">{message}</p>
      {action && (
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            action.onClick();
            onClose(id);
          }}
        >
          {action.label}
        </Button>
      )}
      <Button
        variant="ghost"
        size="sm"
        aria-label={closeLabel}
        className="azio-toast__close"
        onClick={() => onClose(id)}
      >
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path
            d="M4 4l8 8M12 4l-8 8"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </Button>
    </li>
  );
}
