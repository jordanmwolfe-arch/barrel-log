import { useEffect, useRef, useState } from 'react';

export function EditableTitle({
  value,
  onChange,
  placeholder = 'Untitled rifle',
  className = '',
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const commit = () => {
    const trimmed = draft.trim();
    onChange(trimmed.length > 0 ? trimmed : value);
    setEditing(false);
  };

  if (editing) {
    return (
      <input
        ref={inputRef}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit();
          if (e.key === 'Escape') {
            setDraft(value);
            setEditing(false);
          }
        }}
        placeholder={placeholder}
        className={`w-full rounded-lg border border-amber-600 bg-slate-950 px-2 py-1 outline-none ring-1 ring-amber-600 ${className}`}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        setDraft(value);
        setEditing(true);
      }}
      className={`w-full truncate rounded-lg px-2 py-1 text-left hover:bg-slate-800/60 ${className}`}
      title="Tap to edit"
    >
      {value || <span className="text-slate-500">{placeholder}</span>}
    </button>
  );
}
