import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { PHRASEBOOK } from '../data/thaiFoodData';

export function PhrasebookSection() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1800);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <section
      id="phrasebook-section"
      className="border-t border-[#E2E5E0] bg-[#F5F6F4] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#14532D]">Ordering Made Simple</p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#141816] sm:text-4xl">
            Everyday Thai phrases for the street
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#525B56]">
            Tap any phrase to copy it, or simply hold your phone up to show the Thai script. Add{' '}
            <span className="font-medium text-[#141816]">“kráp”</span> (male) or{' '}
            <span className="font-medium text-[#141816]">“kâ”</span> (female) at the end to sound
            warm and polite.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-0 border-t border-[#DCE0D9] sm:grid-cols-2">
          {PHRASEBOOK.map((phrase) => {
            const isCopied = copiedId === phrase.id;
            return (
              <div
                key={phrase.id}
                className="flex items-start justify-between gap-4 border-b border-[#DCE0D9] py-5"
              >
                <div className="min-w-0">
                  <p className="text-base font-semibold text-[#141816]">{phrase.english}</p>
                  <p className="mt-1 text-lg font-medium text-[#14532D]">{phrase.thai}</p>
                  <p className="mt-0.5 text-sm text-[#525B56]">{phrase.phonetic}</p>
                  <p className="mt-1 text-xs text-[#6E7772]">{phrase.context}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(phrase.id, phrase.thai)}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border border-[#D4D9D2] bg-white px-3 py-2 text-xs font-medium text-[#141816] hover:bg-[#EBEDE9] transition-colors whitespace-nowrap cursor-pointer"
                  aria-label={`Copy Thai phrase for ${phrase.english}`}
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#14532D]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
