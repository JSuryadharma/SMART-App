"use client";

import { useState } from "react";
import { Icon, secondaryButton } from "../ui";

export type Field<K extends string> = {
  key: K;
  label: string;
  multiline?: boolean;
  optional?: boolean;
};

type Values<K extends string> = Record<K, string>;

const input =
  "w-full rounded-[10px] border border-field bg-card px-3 py-2.5 text-base";

/** A list whose entries can be added, edited, reordered and deleted in place. */
export function EditableList<K extends string>({
  entries,
  fields,
  noun,
  deleteNote,
  onAdd,
  onSave,
  onMove,
  onDelete,
}: {
  entries: (Values<K> & { id: string })[];
  /** The first field is the entry's title in the list. */
  fields: Field<K>[];
  noun: string;
  deleteNote: string;
  onAdd: (values: Values<K>) => void;
  onSave: (id: string, values: Values<K>) => void;
  onMove: (id: string, step: -1 | 1) => void;
  onDelete: (id: string) => void;
}) {
  /** Id of the entry being edited, or "new" while adding one. */
  const [editing, setEditing] = useState<string | null>(null);
  const close = () => setEditing(null);
  const blank = Object.fromEntries(
    fields.map((field) => [field.key, ""]),
  ) as Values<K>;

  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-col gap-2">
        {entries.map((entry, index) => {
          const [title, ...details] = fields.map((field) => entry[field.key]);
          return (
            <li
              key={entry.id}
              className="rounded-xl border border-line bg-card"
            >
              {editing === entry.id ? (
                <EntryForm
                  fields={fields}
                  initial={entry}
                  onCancel={close}
                  onSubmit={(values) => {
                    onSave(entry.id, values);
                    close();
                  }}
                  deleteNote={deleteNote}
                  onDelete={() => {
                    onDelete(entry.id);
                    close();
                  }}
                />
              ) : (
                <div className="flex items-center gap-0.5 py-1 pr-1 pl-3.5">
                  <button
                    type="button"
                    onClick={() => setEditing(entry.id)}
                    className="flex min-h-11 min-w-0 flex-1 flex-col justify-center gap-0.5 py-1.5 text-left"
                  >
                    <span className="text-sm break-words whitespace-pre-line">
                      {title}
                    </span>
                    {details.some(Boolean) && (
                      <span className="text-xs text-muted">
                        {details.filter(Boolean).join(" · ")}
                      </span>
                    )}
                    <span className="sr-only">Edit</span>
                  </button>
                  <MoveButton
                    icon="up"
                    label={`Move ${title} up`}
                    disabled={index === 0}
                    onClick={() => onMove(entry.id, -1)}
                  />
                  <MoveButton
                    icon="down"
                    label={`Move ${title} down`}
                    disabled={index === entries.length - 1}
                    onClick={() => onMove(entry.id, 1)}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {editing === "new" ? (
        <div className="rounded-xl border border-line bg-card">
          <EntryForm
            fields={fields}
            initial={blank}
            onCancel={close}
            onSubmit={(values) => {
              onAdd(values);
              close();
            }}
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setEditing("new")}
          className={`${secondaryButton} text-brand-ink`}
        >
          <Icon name="add" />
          Add {noun}
        </button>
      )}
    </div>
  );
}

function MoveButton({
  icon,
  label,
  disabled,
  onClick,
}: {
  icon: "up" | "down";
  label: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-11 shrink-0 items-center justify-center rounded-lg text-soft disabled:text-line"
    >
      <Icon name={icon} className="size-4.5" />
    </button>
  );
}

function EntryForm<K extends string>({
  fields,
  initial,
  onSubmit,
  onCancel,
  deleteNote,
  onDelete,
}: {
  fields: Field<K>[];
  initial: Values<K>;
  onSubmit: (values: Values<K>) => void;
  onCancel: () => void;
  deleteNote?: string;
  onDelete?: () => void;
}) {
  const [values, setValues] = useState<Values<K>>(initial);
  const [confirming, setConfirming] = useState(false);
  const complete = fields.every(
    (field) => field.optional || values[field.key].trim(),
  );

  return (
    <form
      className="flex flex-col gap-3 p-3.5"
      onSubmit={(event) => {
        event.preventDefault();
        const trimmed = Object.fromEntries(
          fields.map((field) => [field.key, values[field.key].trim()]),
        ) as Values<K>;
        onSubmit(trimmed);
      }}
    >
      {fields.map((field, index) => {
        const props = {
          value: values[field.key],
          autoFocus: index === 0,
          className: input,
          onChange: (
            event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
          ) => setValues({ ...values, [field.key]: event.target.value }),
        };
        return (
          <label key={field.key} className="flex flex-col gap-1 text-[13px]">
            <span className="text-muted">
              {field.label}
              {field.optional && " (optional)"}
            </span>
            {field.multiline ? (
              <textarea rows={4} {...props} />
            ) : (
              <input type="text" {...props} />
            )}
          </label>
        );
      })}
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={!complete}
          className="min-h-11 rounded-xl bg-brand px-5 text-sm font-semibold text-white disabled:bg-line disabled:text-muted"
        >
          Save
        </button>
        <button type="button" onClick={onCancel} className={secondaryButton}>
          Cancel
        </button>
        {onDelete && !confirming && (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="ml-auto min-h-11 rounded-xl px-3 text-sm font-semibold text-alert-ink"
          >
            Delete
          </button>
        )}
      </div>
      {onDelete && confirming && (
        <div className="flex flex-col items-start gap-2 rounded-[10px] bg-alert-tint p-3 text-[13px] text-alert-ink">
          {deleteNote}
          <button
            type="button"
            onClick={onDelete}
            className="min-h-11 rounded-xl bg-alert px-4 text-sm font-semibold text-white"
          >
            Yes, delete
          </button>
        </div>
      )}
    </form>
  );
}
