import { useEffect, useRef } from "react";
import { X, ChevronDown } from "lucide-react";
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const d = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = d.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={d}
      onCancel={close}
      onClick={(e) => {
        if (e.target === d.current) close();
      }}
      aria-label={title}
    >
      <div className="dialogBody">
        <div className="row">
          <h2>{title}</h2>
          <button type="button" aria-label="Close" className="icon" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Choice({
  icon,
  value,
  options,
  onChange,
  label,
}: {
  icon?: React.ReactNode;
  value: number;
  options: string[];
  onChange: (n: number) => void;
  label: string;
}) {
  return (
    <label className="choice">
      {icon}
      <span>{options[value]}</span>
      <ChevronDown size={17} />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
      >
        {options.map((o, i) => (
          <option key={o} value={i}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}
