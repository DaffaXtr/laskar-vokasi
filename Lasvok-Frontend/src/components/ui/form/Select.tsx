import React from "react";

interface SelectOption {
    label: string;
    value: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    options: SelectOption[];
    error?: string;
}

export const Select: React.FC<SelectProps> = ({ label, options, error, className = "", ...props }) => {
    return (
        <div className="space-y-1.5 w-full">
            {label && <label className="text-[10px] uppercase font-bold text-neutral-500 dark:text-neutral-400 block tracking-wider">{label}</label>}
            <select
                className={`w-full h-11 rounded-xl border border-neutral-200 dark:border-brand-sand/10 bg-white dark:bg-neutral-950/30 px-3 text-xs text-neutral-800 dark:text-neutral-300 focus:outline-none transition-all ${error ? "border-red-500/50" : ""
                    } ${className}`}
                {...props}
            >
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value} className="bg-white text-neutral-800 dark:bg-neutral-950 dark:text-neutral-200">
                        {opt.label}
                    </option>
                ))}
            </select>
            {error && <span className="text-[10px] text-red-500 font-bold block">{error}</span>}
        </div>
    );
};
