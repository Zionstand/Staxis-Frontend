import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

/**
 * Renders ticket description / message bodies written in Markdown.
 * react-markdown does not render raw HTML by default, so user input is safe.
 */
export function TicketMarkdown({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  return (
    <div className={cn("text-sm leading-relaxed break-words", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ node, ...props }) => (
            <p {...props} className="my-1 whitespace-pre-wrap first:mt-0 last:mb-0" />
          ),
          a: ({ node, ...props }) => (
            <a
              {...props}
              target="_blank"
              rel="noreferrer"
              className="text-primary underline underline-offset-2"
            />
          ),
          strong: ({ node, ...props }) => <strong {...props} className="font-semibold" />,
          ul: ({ node, ...props }) => (
            <ul {...props} className="my-1 list-disc space-y-0.5 pl-5" />
          ),
          ol: ({ node, ...props }) => (
            <ol {...props} className="my-1 list-decimal space-y-0.5 pl-5" />
          ),
          h1: ({ node, ...props }) => <h1 {...props} className="my-1 text-base font-bold" />,
          h2: ({ node, ...props }) => <h2 {...props} className="my-1 text-sm font-bold" />,
          h3: ({ node, ...props }) => <h3 {...props} className="my-1 text-sm font-semibold" />,
          blockquote: ({ node, ...props }) => (
            <blockquote
              {...props}
              className="my-1 border-l-2 border-muted-foreground/30 pl-3 text-muted-foreground"
            />
          ),
          code: ({ node, ...props }) => (
            <code
              {...props}
              className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]"
            />
          ),
          // Fenced blocks: pre owns the box; neutralize the inner code styling.
          pre: ({ node, ...props }) => (
            <pre
              {...props}
              className="my-1 overflow-x-auto rounded bg-muted p-2 font-mono text-[0.85em] [&>code]:bg-transparent [&>code]:p-0"
            />
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
