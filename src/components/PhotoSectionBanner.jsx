export default function PhotoSectionBanner({
  image,
  eyebrow,
  title,
  description,
}) {
  return (
    <section
      aria-label={title}
      className="relative isolate flex min-h-[185px] items-center overflow-hidden rounded-2xl bg-[#123F46] bg-cover bg-center px-6 py-8 text-white sm:min-h-[210px] sm:px-9"
      style={{
        backgroundImage: `linear-gradient(90deg, rgba(18,63,70,0.96) 0%, rgba(18,63,70,0.84) 58%, rgba(18,63,70,0.38) 100%), url(${image})`,
      }}
    >
      <div className="relative max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.16em] text-white/70">
          {eyebrow}
        </p>
        <h2 className="mt-3 text-xl font-semibold leading-snug sm:text-2xl">
          {title}
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">
          {description}
        </p>
      </div>
    </section>
  );
}
