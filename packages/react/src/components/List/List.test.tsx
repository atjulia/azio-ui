import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import {
  List,
  ListRow,
  ListRowButton,
  ListRowDescription,
  ListRowLink,
  ListRowTitle,
} from './List.js';

describe('List', () => {
  it('is a named list with one item per row, in reading order', () => {
    render(
      <List aria-label="Tasks">
        <ListRow start="start" meta="meta" end="end">
          <ListRowTitle>Contract</ListRowTitle>
          <ListRowDescription>Website</ListRowDescription>
        </ListRow>
      </List>,
    );
    expect(screen.getByRole('list', { name: 'Tasks' })).toBeInTheDocument();
    expect(screen.getByRole('listitem')).toHaveTextContent('startContractWebsitemetaend');
  });

  it('the row opens with a button or a link', async () => {
    const onClick = vi.fn();
    render(
      <List>
        <ListRow>
          <ListRowButton onClick={onClick}>Open</ListRowButton>
        </ListRow>
        <ListRow>
          <ListRowLink
            render={(props) => (
              <a {...props} data-router="" href="/b">
                {props.children}
              </a>
            )}
          >
            Go
          </ListRowLink>
        </ListRow>
      </List>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByRole('link', { name: 'Go' })).toHaveAttribute('data-router');
  });

  it('forwards ref, className and attributes', () => {
    const list = createRef<HTMLUListElement>();
    const row = createRef<HTMLLIElement>();
    render(
      <List ref={list} className="mine" id="l">
        <ListRow ref={row} className="yours" id="r">
          A
        </ListRow>
      </List>,
    );
    expect(list.current).toHaveClass('azio-list', 'mine');
    expect(list.current).toHaveAttribute('id', 'l');
    expect(row.current).toHaveClass('azio-list-row', 'yours');
    expect(row.current).toHaveAttribute('id', 'r');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <List aria-label="Tasks">
        <ListRow end={<button>Options</button>}>
          <ListRowTitle>
            <ListRowButton>Open</ListRowButton>
          </ListRowTitle>
        </ListRow>
      </List>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
