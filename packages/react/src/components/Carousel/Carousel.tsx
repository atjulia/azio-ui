'use client';

import { Children, useCallback, useEffect, useId, useRef, useState } from 'react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from '../../utils/cx.js';
import { IconButton } from '../IconButton/index.js';
import './Carousel.css';

export interface CarouselProps extends Omit<ComponentPropsWithRef<'section'>, 'title'> {
  /** Names the row, and stays over it. */
  title: ReactNode;
  /** Heading level of the title. Follow the outline of the page. */
  level?: 2 | 3 | 4 | 5 | 6;
  /** Names of the buttons, such as "Previous" and "Next". */
  previousLabel: string;
  nextLabel: string;
  /** One item for each child. */
  children: ReactNode;
}

/**
 * Row that goes past the edge and scrolls sideways: with the finger, or with the buttons where there
 * is a mouse. It never moves on its own. If everyone needs to see all the items, use a grid.
 *
 * `--azio-carousel-item-width` changes the width of the items.
 *
 * ```tsx
 * <Carousel title="Templates" previousLabel="Previous" nextLabel="Next">
 *   {templates.map((template) => <Card key={template.id}>{template.name}</Card>)}
 * </Carousel>
 * ```
 */
export function Carousel({
  title,
  level = 2,
  previousLabel,
  nextLabel,
  className,
  children,
  ...props
}: CarouselProps) {
  const Heading = `h${level}` as const;
  const titleId = `azio-carousel-${useId()}`;
  const scrollerRef = useRef<HTMLDivElement>(null);
  // Both at the edge: everything fits, and there is nothing to scroll.
  const [edges, setEdges] = useState({ start: true, end: true });

  const update = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    // From right to left, `scrollLeft` is negative.
    const position = Math.abs(scroller.scrollLeft);
    const start = position <= 1;
    const end = position + scroller.clientWidth >= scroller.scrollWidth - 1;
    setEdges((edges) => (edges.start === start && edges.end === end ? edges : { start, end }));
  }, []);

  // Also when items are added or change size.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(update);
    observer.observe(scroller);
    if (scroller.firstElementChild) observer.observe(scroller.firstElementChild);
    return () => observer.disconnect();
  }, [update]);

  const scroll = (direction: 1 | -1) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const rtl = getComputedStyle(scroller).direction === 'rtl';
    // Leaves a piece of what was on screen, so as not to lose the place.
    scroller.scrollBy({ left: scroller.clientWidth * 0.8 * direction * (rtl ? -1 : 1) });
  };

  return (
    <section
      {...props}
      aria-labelledby={titleId}
      className={cx('azio-carousel', className)}
      data-more-before={!edges.start || undefined}
      data-more-after={!edges.end || undefined}
    >
      <div className="azio-carousel__header">
        <Heading id={titleId} className="azio-carousel__title">
          {title}
        </Heading>
        {!(edges.start && edges.end) && (
          <div className="azio-carousel__buttons">
            <ScrollButton label={previousLabel} blocked={edges.start} onClick={() => scroll(-1)} />
            <ScrollButton
              label={nextLabel}
              blocked={edges.end}
              onClick={() => scroll(1)}
              className="azio-carousel__next"
            />
          </div>
        )}
      </div>
      {/* Focusable, for the arrow keys to scroll it even when the items are only text. */}
      <div
        ref={scrollerRef}
        role="group"
        aria-labelledby={titleId}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        onScroll={update}
        className="azio-carousel__scroller"
      >
        {/* Without the explicit role, Safari does not treat a list without markers as a list. */}
        {/* eslint-disable-next-line jsx-a11y/no-redundant-roles */}
        <ul role="list" className="azio-carousel__list">
          {/* A child that is `false` or `null` arrives here as `null`. */}
          {Children.map(
            children,
            (child) => child !== null && <li className="azio-carousel__item">{child}</li>,
          )}
        </ul>
      </div>
    </section>
  );
}

interface ScrollButtonProps {
  label: string;
  /** Nothing more on this side. Not `disabled`: the focus would be lost on reaching the edge. */
  blocked: boolean;
  onClick: () => void;
  className?: string;
}

function ScrollButton({ label, blocked, onClick, className }: ScrollButtonProps) {
  return (
    <IconButton
      size="sm"
      variant="secondary"
      label={label}
      aria-disabled={blocked || undefined}
      onClick={() => {
        if (!blocked) onClick();
      }}
      className={cx('azio-carousel__button', className)}
    >
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M10 4L6 8l4 4" />
      </svg>
    </IconButton>
  );
}
