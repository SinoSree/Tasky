// ---------------------------------------------------------------------------
// Dropdown.jsx — a select menu we draw ourselves.
//
// WHY NOT JUST USE <select>?
// Because the open menu of a native <select> is drawn by the operating
// system, not the page. On macOS it is an AppKit menu that follows the
// System Settings appearance, so it stays light while the app is dark and
// no CSS can reach it. Browsers expose no styling hook for it either.
//
// Drawing the menu in HTML is the only way to control how it looks. The
// cost is that everything a native select gave us free has to be rebuilt:
//
//   - keyboard: arrows, Enter, Escape, Home/End, type-ahead
//   - closing when you click elsewhere
//   - telling screen readers what this is (role, aria-expanded, aria-selected)
//
// That is the honest trade. The markup below is the price of the theme.
// ---------------------------------------------------------------------------
import React, { useState, useRef, useEffect, useCallback } from 'react';
import Icon from './Icon.jsx';

export default function Dropdown({
  value,
  onChange,
  options,              // [{ value, label }]
  size = 'md',          // 'md' | 'sm'
  ariaLabel,
  id,
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  // Which row the keyboard is on. Separate from `value`: moving the
  // highlight must not change the answer until you commit with Enter.
  const [activeIndex, setActiveIndex] = useState(-1);

  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const listRef = useRef(null);
  const typeAhead = useRef({ text: '', at: 0 });

  const selected = options.find((o) => o.value === value);
  const selectedIndex = options.findIndex((o) => o.value === value);

  const close = useCallback((refocus = true) => {
    setOpen(false);
    setActiveIndex(-1);
    if (refocus) buttonRef.current?.focus();
  }, []);

  const commit = useCallback((index) => {
    const option = options[index];
    if (option) onChange(option.value);
    close();
  }, [options, onChange, close]);

  // Close when a click lands outside. Listening on the document is the only
  // way to hear about clicks this component never receives.
  useEffect(() => {
    if (!open) return undefined;

    const onPointerDown = (e) => {
      if (!rootRef.current?.contains(e.target)) close(false);
    };
    // 'mousedown', not 'click': a click fires after the button's own
    // handler, which would reopen the menu we just closed.
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open, close]);

  // Keep the highlighted row in view when arrowing through a long list.
  useEffect(() => {
    if (!open || activeIndex < 0) return;
    const row = listRef.current?.children[activeIndex];
    row?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex]);

  const openMenu = (startAt = selectedIndex) => {
    setOpen(true);
    setActiveIndex(startAt >= 0 ? startAt : 0);
  };

  const handleKeyDown = (e) => {
    if (disabled) return;

    // Closed: these keys open it, the rest are left alone.
    if (!open) {
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        openMenu();
      }
      return;
    }

    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        close();
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        commit(activeIndex);
        break;
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex((i) => (i + 1) % options.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex((i) => (i - 1 + options.length) % options.length);
        break;
      case 'Home':
        e.preventDefault();
        setActiveIndex(0);
        break;
      case 'End':
        e.preventDefault();
        setActiveIndex(options.length - 1);
        break;
      case 'Tab':
        // Moving on means abandoning the menu, not choosing from it.
        close(false);
        break;
      default: {
        // Type-ahead: typing "de" jumps to Design. Letters typed within a
        // second of each other build up a search; after that it restarts.
        if (e.key.length !== 1) return;
        const now = Date.now();
        const text = (now - typeAhead.current.at < 1000 ? typeAhead.current.text : '') + e.key.toLowerCase();
        typeAhead.current = { text, at: now };

        const found = options.findIndex((o) => o.label.toLowerCase().startsWith(text));
        if (found >= 0) setActiveIndex(found);
      }
    }
  };

  const listId = id ? `${id}-list` : undefined;

  return (
    <div className={`dropdown ${size === 'sm' ? 'dropdown-sm' : ''}`} ref={rootRef}>
      <button
        type="button"
        id={id}
        ref={buttonRef}
        className={`dropdown-trigger ${open ? 'is-open' : ''}`}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={ariaLabel}
      >
        <span className="dropdown-value">{selected ? selected.label : '—'}</span>
        <Icon name="chevronDown" size={size === 'sm' ? 13 : 15} className="dropdown-caret" />
      </button>

      {open && (
        <ul
          id={listId}
          ref={listRef}
          className="dropdown-menu"
          role="listbox"
          aria-activedescendant={activeIndex >= 0 ? `${id || 'dd'}-opt-${activeIndex}` : undefined}
          tabIndex={-1}
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              id={`${id || 'dd'}-opt-${index}`}
              role="option"
              aria-selected={option.value === value}
              className={[
                'dropdown-option',
                index === activeIndex ? 'is-active' : '',
                option.value === value ? 'is-selected' : '',
              ].filter(Boolean).join(' ')}
              // onMouseDown, not onClick: the document listener above fires
              // on mousedown and would close the menu before a click landed.
              onMouseDown={(e) => { e.preventDefault(); commit(index); }}
              onMouseEnter={() => setActiveIndex(index)}
            >
              <span className="dropdown-option-label">{option.label}</span>
              {option.value === value && <Icon name="check" size={13} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
