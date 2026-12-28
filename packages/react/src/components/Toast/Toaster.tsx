'use client';

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { CSSProperties, FocusEvent, RefObject } from 'react';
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
import '../../styles/raised.css';
import './Toast.css';

/** Cartões à vista na pilha fechada: o mais novo e as bordas dos seguintes. */
const STACK_SIZE = 3;
const DURATION = 6000;
/** Tempo para o leitor de tela captar o texto antes de ele sair da região de anúncio. */
const ANNOUNCE_TIME = 1000;

export type ToastPosition = `${'top' | 'bottom'}-${'start' | 'center' | 'end'}`;

export interface ToasterProps {
  /** Nome da região para o leitor de tela, como "Notificações". */
  label: string;
  /** Nome do botão de fechar, como "Fechar". */
  closeLabel: string;
  /** Onde os Toasts aparecem. No alto, cuide para não cobrirem as ações da página. Em telas estreitas, é sempre embaixo, na largura toda. */
  position?: ToastPosition;
}

/**
 * Onde os Toasts aparecem. Coloque um só, na raiz da aplicação, e chame `toast()` de qualquer lugar.
 *
 * Eles se empilham, com o mais novo na frente; o ponteiro, o toque ou o foco abre a pilha. Cada um some
 * em 6 segundos, salvo se tiver uma ação, e a contagem para enquanto a pilha estiver aberta ou a aba do
 * navegador não for a atual.
 *
 * ```tsx
 * <Toaster label="Notificações" closeLabel="Fechar" />
 * ```
 */
export function Toaster({ label, closeLabel, position = 'bottom-end' }: ToasterProps) {
  const toasts = useSyncExternalStore(subscribe, getToasts, getServerToasts);
  const newestFirst = toasts.toReversed();
  const newestId = newestFirst[0]?.id;
  const staying = newestFirst.filter(({ leaving }) => !leaving);
  // O da frente define a altura da pilha. Se só resta um saindo, é ele.
  const front = staying[0] ?? newestFirst[0];

  const regionRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const pageHidden = usePageHidden();
  const expanded = hovered || focused;

  // O Toast sob o ponteiro pode sair da página, e aí o navegador não avisa que o ponteiro saiu dele.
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

  useSlide(regionRef);

  // Camada superior: acima de tudo, sem `z-index`. Reabrir põe os Toasts à frente de um diálogo
  // modal aberto depois. O jsdom não tem popover.
  useEffect(() => {
    const region = regionRef.current;
    if (!region?.showPopover) return;
    const isOpen = region.matches(':popover-open');
    if (isOpen && !document.querySelector('dialog:modal')) return;
    if (isOpen) region.hidePopover();
    region.showPopover();
  }, [newestId]);

  const close = (id: number) => {
    // O elemento sai da página sem avisar que perdeu o foco.
    setFocused(false);
    if (staying.length === 1) setHovered(false);

    // Quem fechou pelo teclado continua no próximo Toast ou volta para onde estava.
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

  return (
    <>
      {/* Só o texto: na lista visível, o leitor de tela leria também os botões. */}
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
          // No toque, o ponteiro "sai" ao levantar o dedo: a pilha fecha com um toque fora.
          if (event.pointerType !== 'touch') setHovered(false);
        }}
        onFocus={(event) => {
          if (isOutside(event)) returnFocusRef.current = event.relatedTarget as HTMLElement | null;
          // Só pelo teclado: um clique em fechar não deve prender a pilha aberta.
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
}

/** Quando a pilha abre, fecha ou perde um Toast, os outros deslizam até o novo lugar em vez de saltar. */
function useSlide(regionRef: RefObject<HTMLElement | null>) {
  const topsRef = useRef(new Map<Element, number>());

  useLayoutEffect(() => {
    const list = regionRef.current?.querySelector('ul');
    if (!list) return;
    const previous = topsRef.current;
    const tops = new Map<Element, number>();
    const listTop = list.getBoundingClientRect().top;

    for (const item of list.querySelectorAll<HTMLElement>('.azio-toast')) {
      // `offsetTop` ignora as animações em curso.
      const top = listTop + item.offsetTop;
      tops.set(item, top);
      const distance = (previous.get(item) ?? top) - top;
      if (!distance) continue;
      // Vem do CSS: segue os tokens, e é zero com `prefers-reduced-motion`.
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
  /** Lugar na pilha, a partir da frente. Além de `STACK_SIZE`, fica oculto atrás dos outros. */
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

  // Sai da página quando a animação termina, ou já, se não houver animação (o jsdom não tem).
  useLayoutEffect(() => {
    if (!leaving) return;
    const animations = itemRef.current?.getAnimations?.() ?? [];
    if (animations.length === 0) removeToast(id);
    else
      void Promise.allSettled(animations.map(({ finished }) => finished)).then(() =>
        removeToast(id),
      );
  }, [id, leaving]);

  // Depois de uma pausa, o tempo recomeça do zero.
  useEffect(() => {
    if (paused || persistent) return;
    const timer = setTimeout(() => dismissToast(id), DURATION);
    return () => clearTimeout(timer);
  }, [id, paused, persistent]);

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Esc nos botões dele
    <li
      ref={itemRef}
      inert={leaving}
      className="azio-raised azio-toast"
      data-variant={variant}
      data-front={front || undefined}
      data-buried={depth === STACK_SIZE || undefined}
      style={{ '--_depth': depth } as CSSProperties}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose(id);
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
