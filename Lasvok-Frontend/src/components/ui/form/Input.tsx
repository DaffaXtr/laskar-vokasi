import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, className = "", ...props }) => {
    return (
        <div className="space-y-1.5 w-full">
            {label && <label className="text-[10px] uppercase font-bold text-neutral-400 block tracking-wider">{label}</label>}
            <input
                className={`w-full h-11 rounded-xl border border-brand-sand/10 bg-neutral-950/30 px-4 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand-gold transition-colors ${error ? "border-red-500/50 focus:ring-red-500" : ""
                    } ${className}`}
                {...props}
            />
            {error && <span className="text-[10px] text-red-500 font-bold block">{error}</span>}
        </div>
    );
};
