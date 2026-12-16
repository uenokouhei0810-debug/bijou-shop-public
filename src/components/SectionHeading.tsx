/**
 * セクションの見出し
 * 手書き風の英字（あしらい）の下に、日本語の見出しを置く。
 * 画面より下にあるときは、画面に入ったときに英字が左から書かれ、日本語の見出しが少し遅れて
 * せり上がる（globals.css の data-reveal="heading"）。
 */
export function SectionHeading({
  eyebrow,
  title,
  id,
  align = "center",
}: {
  /** 英字のあしらい（読み上げでは飛ばす） */
  eyebrow?: string;
  title: string;
  /** aria-labelledby で参照するための ID */
  id?: string;
  align?: "center" | "left";
}) {
  return (
    <div
      data-reveal="heading"
      className={align === "center" ? "text-center" : "text-left"}
    >
      {eyebrow ? (
        <p
          aria-hidden="true"
          lang="en"
          className="font-script text-4xl leading-none text-clay"
        >
          {/* 書かれていく範囲を文字の幅に合わせるため、inline-block で囲む */}
          <span data-reveal-part="script" className="inline-block">
            {eyebrow}
          </span>
        </p>
      ) : null}
      <h2
        id={id}
        data-reveal-part="title"
        className="mt-3 text-lg font-medium tracking-widest"
      >
        {title}
      </h2>
    </div>
  );
}
