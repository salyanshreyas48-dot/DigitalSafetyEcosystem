import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function MarkdownMessage({ content }) {
  return (
    <div className="markdown-message min-w-0 space-y-3 break-words">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ ...props }) => (
            <h1
              className="text-xl font-bold leading-tight text-[#173F42]"
              {...props}
            />
          ),
          h2: ({ ...props }) => (
            <h2
              className="text-lg font-bold leading-snug text-[#173F42]"
              {...props}
            />
          ),
          h3: ({ ...props }) => (
            <h3 className="text-base font-semibold text-[#234E48]" {...props} />
          ),
          p: ({ ...props }) => <p className="leading-7" {...props} />,
          strong: ({ ...props }) => (
            <strong className="font-semibold text-[#173F42]" {...props} />
          ),
          ul: ({ ...props }) => (
            <ul className="list-disc space-y-1.5 pl-5" {...props} />
          ),
          ol: ({ ...props }) => (
            <ol className="list-decimal space-y-1.5 pl-5" {...props} />
          ),
          li: ({ ...props }) => <li className="pl-1 leading-7" {...props} />,
          blockquote: ({ ...props }) => (
            <blockquote
              className="border-l-4 border-[#8AB8A9] bg-[#F3F7F4] py-2 pl-4 pr-3 italic"
              {...props}
            />
          ),
          code: ({ className, children, ...props }) => (
            <code
              className={`rounded bg-[#EDF3EF] px-1.5 py-0.5 font-mono text-[0.85em] text-[#235B52] ${className || ""}`}
              {...props}
            >
              {children}
            </code>
          ),
          pre: ({ ...props }) => (
            <pre
              className="overflow-x-auto rounded-xl bg-[#173F42] p-4 text-xs leading-6 text-white"
              {...props}
            />
          ),
          table: ({ ...props }) => (
            <div className="my-3 overflow-x-auto rounded-lg border border-[#DCE5DF]">
              <table
                className="w-full border-collapse text-left text-xs sm:text-sm"
                {...props}
              />
            </div>
          ),
          th: ({ ...props }) => (
            <th
              className="border-b border-[#DCE5DF] bg-[#EDF3EF] px-3 py-2 font-semibold text-[#173F42]"
              {...props}
            />
          ),
          td: ({ ...props }) => (
            <td
              className="border-b border-[#E8EEEA] px-3 py-2 leading-6"
              {...props}
            />
          ),
          a: ({ ...props }) => (
            <a
              className="font-medium text-[#237D78] underline underline-offset-2 hover:text-[#123F46]"
              target="_blank"
              rel="noopener noreferrer"
              {...props}
            />
          ),
          hr: () => <hr className="border-[#E3EAE5]" />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
