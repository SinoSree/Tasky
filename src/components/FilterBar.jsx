// ---------------------------------------------------------------------------
// FilterBar.jsx — search box + the status / priority / category / sort menus.
//
// This component owns NO state. The parent page holds the `filters` object
// and passes it down; this component just reports changes back up with
// onChange. That pattern is called "lifting state up", and it means the page
// (not the filter bar) decides what to do with a filter change.
// ---------------------------------------------------------------------------
import React from 'react';
import Icon from './Icon.jsx';
import Dropdown from './Dropdown.jsx';
import { STATUSES, PRIORITIES } from '../lib/constants.js';

export default function FilterBar({ filters, onChange, categories, members = [], showStatus = true, showSort = true, resultCount }) {
  // Change one key of the filters object, keep the rest.
  const set = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <div className="filter-bar">
      <div className="search-box">
        <Icon name="search" size={16} className="search-icon" />
        <input
          className="search-input"
          type="search"
          placeholder="Search tasks…"
          value={filters.search}
          onChange={(e) => set('search', e.target.value)}
          aria-label="Search tasks"
        />
      </div>

      <div className="filter-selects">
        {showStatus && (
          <Dropdown
            size="sm" ariaLabel="Filter by status"
            value={filters.status} onChange={(v) => set('status', v)}
            options={[{ value: 'all', label: 'All statuses' },
                      ...STATUSES.map((s) => ({ value: s.id, label: s.label }))]}
          />
        )}

        <Dropdown
          size="sm" ariaLabel="Filter by priority"
          value={filters.priority} onChange={(v) => set('priority', v)}
          options={[{ value: 'all', label: 'All priorities' },
                    ...PRIORITIES.map((p) => ({ value: p.id, label: p.label }))]}
        />

        <Dropdown
          size="sm" ariaLabel="Filter by category"
          value={filters.category} onChange={(v) => set('category', v)}
          options={[{ value: 'all', label: 'All categories' },
                    ...categories.map((c) => ({ value: c.id, label: c.label }))]}
        />

        <Dropdown
          size="sm" ariaLabel="Filter by assignee"
          value={filters.assignee} onChange={(v) => set('assignee', v)}
          options={[{ value: 'all', label: 'All assignees' },
                    { value: 'none', label: 'Unassigned' },
                    ...members.map((m) => ({ value: m.id, label: m.name }))]}
        />

        {showSort && (
          <Dropdown
            size="sm" ariaLabel="Sort tasks"
            value={filters.sortBy} onChange={(v) => set('sortBy', v)}
            options={[{ value: 'newest',   label: 'Newest first' },
                      { value: 'oldest',   label: 'Oldest first' },
                      { value: 'dueDate',  label: 'Due date' },
                      { value: 'priority', label: 'Priority' },
                      { value: 'title',    label: 'Title A–Z' }]}
          />
        )}
      </div>

      {typeof resultCount === 'number' && (
        <span className="result-count">{resultCount} {resultCount === 1 ? 'task' : 'tasks'}</span>
      )}
    </div>
  );
}
