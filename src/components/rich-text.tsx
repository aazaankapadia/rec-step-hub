// Plain text from the Editor, with email addresses and web links made clickable.

const PATTERN = /([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|https?:\/\/[^\s<>"]+)/g;

export function RichText({ text }: { text: string }) {
  const parts = text.split(PATTERN);
  return (
    <>
      {parts.map((part, index) => {
        if (index % 2 === 0) return part;
        const email = !part.startsWith("http");
        const clean = email ? part.replace(/\.+$/, "") : part.replace(/[.,;:!?)]+$/, "");
        const tail = part.slice(clean.length);
        return (
          <span key={index}>
            <a
              href={email ? `mailto:${clean}` : clean}
              className="text-ochre underline-offset-2 hover:underline"
              {...(email ? {} : { target: "_blank", rel: "noopener noreferrer" })}
            >
              {clean}
            </a>
            {tail}
          </span>
        );
      })}
    </>
  );
}
