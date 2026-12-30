'use client';

import { Children, useCallback, useEffect, useId, useRef, useState } from 'react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { Arrow } from '../../utils/Arrow.js';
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
  const [edges, setEdges] = useState({ start: true, end: true, rtl: false });

  const update = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    // From right to left, `scrollLeft` is negative.
    const position = Math.abs(scroller.scrollLeft);
    const start = position <= 1;
    const end = position + scroller.clientWidth >= scroller.scrollWidth - 1;
    const rtl = getComputedStyle(scroller).direction === 'rtl';
    setEdges((edges) =>
      edges.start === start && edges.end === end && edges.rtl === rtl ? edges : { start, end, rtl },
    );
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
      // By side of the screen: a CSS gradient does not follow the direction of the text.
      data-more-left={!(edges.rtl ? edges.end : edges.start) || undefined}
      data-more-right={!(edges.rtl ? edges.start : edges.end) || undefined}
    >
      <div className="azio-carousel__header">
        <Heading id={titleId} className="azio-carousel__title">
          {title}
        </Heading>
        {!(edges.start && edges.end) && (
          <div className="azio-carousel__buttons">
            <ScrollButton
              to="previous"
              label={previousLabel}
              blocked={edges.start}
              onClick={() => scroll(-1)}
            />
            <ScrollButton
              to="next"
              label={nextLabel}
              blocked={edges.end}
              onClick={() => scroll(1)}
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
  to: 'previous' | 'next';
  label: string;
  /** Nothing more on this side. Not `disabled`: the focus would be lost on reaching the edge. */
  blocked: boolean;
  onClick: () => void;
}

function ScrollButton({ to, label, blocked, onClick }: ScrollButtonProps) {
  return (
    <IconButton
      size="sm"
      variant="secondary"
      label={label}
      aria-disabled={blocked || undefined}
      onClick={() => {
        if (!blocked) onClick();
      }}
      className="azio-carousel__button"
    >
      <Arrow to={to} />
    </IconButton>
  );
}
