"use client";

import React from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";

interface AppFooterProps {
  compact?: boolean;
}

function GithubMark({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

export function AppFooter({ compact = false }: AppFooterProps) {
  const { t } = useLocale();
  if (compact) {
    return (
      <footer className="flex h-9 shrink-0 items-center justify-between border-t border-slate-200 bg-white px-4 text-[11px] text-slate-500 transition-colors dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <a
            href="https://nchime.github.io"
            target="_blank"
            rel="noopener noreferrer"
            title={t.footerBlogTooltip}
            className="group inline-flex items-center gap-1.5 rounded-full pr-1.5 transition-colors hover:text-slate-900 dark:hover:text-slate-100"
          >
            <img
              src="/author-icon.jpg"
              alt="nchime author icon"
              className="h-6 w-6 rounded-full border border-slate-200 bg-white object-cover shadow-2xs transition-transform group-hover:scale-105 dark:border-slate-600"
            />
            <span className="font-semibold text-slate-700 group-hover:text-[#D97706] dark:text-slate-200 dark:group-hover:text-[#FF9900]">
              nchime
            </span>
          </a>
          <span className="text-slate-300 dark:text-slate-700">|</span>
          <span className="hidden sm:inline text-slate-400 dark:text-slate-500">
            ArchiPilot AWS Architecture Studio
          </span>
        </div>

        <a
          href="https://github.com/nchime/archipilot"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-medium text-slate-600 transition-colors hover:text-[#232F3E] dark:text-slate-300 dark:hover:text-[#FF9900]"
        >
          <GithubMark className="h-3.5 w-3.5" />
          <span>https://github.com/nchime/archipilot</span>
        </a>
      </footer>
    );
  }

  return (
    <footer className="mt-12 border-t border-slate-200/90 bg-white transition-colors dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 sm:flex-row sm:px-6">
        <div className="flex items-center gap-3">
          <a
            href="https://nchime.github.io"
            target="_blank"
            rel="noopener noreferrer"
            title={t.footerBlogTooltip}
            className="group inline-flex items-center gap-2.5 rounded-full pr-2 transition-colors"
          >
            <img
              src="/author-icon.jpg"
              alt="nchime author icon"
              className="h-9 w-9 rounded-full border border-slate-200 bg-white object-cover shadow-xs transition-transform group-hover:scale-105 group-hover:border-[#FF9900] dark:border-slate-600"
            />
            <div className="text-left">
              <div className="text-xs font-bold text-slate-800 group-hover:text-[#D97706] dark:text-slate-100 dark:group-hover:text-[#FF9900]">
                {t.footerCreatedBy}
              </div>
              <div className="text-[11px] text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300">
                https://nchime.github.io
              </div>
            </div>
          </a>
        </div>

        <a
          href="https://github.com/nchime/archipilot"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#FF9900] hover:bg-amber-50/60 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-[#FF9900] dark:hover:text-[#FF9900]"
        >
          <GithubMark className="h-4 w-4" />
          <span>https://github.com/nchime/archipilot</span>
        </a>
      </div>
    </footer>
  );
}
