// ---------------------------------------------------------------------------
// TaskForm.jsx — the create AND edit form.
//
// It is a "controlled form": React state holds every field value, and each
// input shows `value={...}` + `onChange={...}`. React is the single source of
// truth, so validation and resetting are trivial.
// ---------------------------------------------------------------------------
import React, { useState } from 'react';
import Button from './Button.jsx';
import Dropdown from './Dropdown.jsx';
import { STATUSES, PRIORITIES } from '../lib/constants.js';

// A blank task, used when creating rather than editing.
const BLANK = { title: '', description: '', status: 'todo', priority: 'medium', category: 'work', dueDate: '', assigneeId: '' };

export default function TaskForm({ initialTask, categories, members = [], onSubmit, onCancel }) {
  // `initialTask ?? BLANK` → edit mode fills the fields, create mode is blank.
  const [form, setForm] = useState(() => ({ ...BLANK, ...(initialTask || {}) }));
  const [error, setError] = useState('');

  // One handler for every field: it uses the input's `name` attribute.
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (name === 'title' && value.trim()) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();                  // stop the browser reloading the page
    if (!form.title.trim()) {
      setError('Please give the task a title.');
      return;
    }
    onSubmit(form);
  };

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label className="field-label" htmlFor="title">Title</label>
        <input
          id="title" name="title" className={`input ${error ? 'input-error' : ''}`}
          placeholder="e.g. Prepare the client presentation"
          value={form.title} onChange={handleChange} autoFocus
        />
        {error && <p className="field-error">{error}</p>}
      </div>

      <div className="field">
        <label className="field-label" htmlFor="description">Description <span className="field-hint">optional</span></label>
        <textarea
          id="description" name="description" className="input textarea" rows={3}
          placeholder="Add any extra detail…"
          value={form.description} onChange={handleChange}
        />
      </div>

      <div className="field-row">
        <div className="field">
          <label className="field-label" htmlFor="status">Status</label>
          <Dropdown
            id="status" ariaLabel="Status"
            value={form.status}
            onChange={(v) => handleChange({ target: { name: 'status', value: v } })}
            options={STATUSES.map((s) => ({ value: s.id, label: s.label }))}
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="priority">Priority</label>
          <Dropdown
            id="priority" ariaLabel="Priority"
            value={form.priority}
            onChange={(v) => handleChange({ target: { name: 'priority', value: v } })}
            options={PRIORITIES.map((p) => ({ value: p.id, label: p.label }))}
          />
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label className="field-label" htmlFor="category">Category</label>
          <Dropdown
            id="category" ariaLabel="Category"
            value={form.category}
            onChange={(v) => handleChange({ target: { name: 'category', value: v } })}
            options={categories.map((c) => ({ value: c.id, label: c.label }))}
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="dueDate">Due date</label>
          <input id="dueDate" name="dueDate" type="date" className="input" value={form.dueDate} onChange={handleChange} />
        </div>
      </div>

      <div className="field">
        <label className="field-label" htmlFor="assigneeId">Assigned to</label>
        <Dropdown
          id="assigneeId" ariaLabel="Assigned to"
          value={form.assigneeId}
          onChange={(v) => handleChange({ target: { name: 'assigneeId', value: v } })}
          options={[{ value: '', label: 'Unassigned' },
                    ...members.map((m) => ({ value: m.id, label: m.name }))]}
        />
      </div>

      <div className="form-actions">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="primary">{initialTask ? 'Save changes' : 'Create task'}</Button>
      </div>
    </form>
  );
}
