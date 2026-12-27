"use client";

import { Check, Copy } from "lucide-react";
import { type ReactNode, useState } from "react";

type BlogCodeBlockProps = {
  children: ReactNode;
  code: string;
};

export const BlogCodeBlock = ({ children, code }: BlogCodeBlockProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);

    window.setTimeout(() => {
      setCopied(false);
    }, 1500);
  };

  return (
    <div className="highlight">
      {children}
      <div className="zeroclipboard-container">
        <button
          type="button"
          aria-label={copied ? "Copied" : "Copy code"}
          data-copied={copied || undefined}
          onClick={handleCopy}
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
        </button>
      </div>
    </div>
  );
};
