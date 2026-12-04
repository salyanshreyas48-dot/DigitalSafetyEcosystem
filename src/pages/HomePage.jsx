import { Link } from "react-router-dom";
import { images } from "../assets/images";

const PLATFORM_AREAS = [
  {
    title: "Learning Centre",
    description: "Build practical knowledge through structured lessons on scams, privacy and account security.",
    to: "/learning-centre",
    image: images.studentLearning,
    label: "LEARN",
  },
  {
    title: "Challenges & Assessments",
    description: "Practise your decision-making with interactive digital safety scenarios.",
    to: "/challenges",
    image: images.seniorCouple,
    label: "PRACTISE",
  },
  {
    title: "Message Analyzer",
    description: "Explore how machine learning can help identify suspicious SMS messages.",
    to: "/message-analyzer",
    image: images.digitalPayments,
    label: "ANALYZE",
  },
  {
    title: "Digital Safety Assistant",
    description: "Explore guided support for understanding everyday online safety topics.",
    to: "/ai-assistant",
    image: images.cybersecurityLock,
    label: "EXPLORE",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-12 pb-8">
      <section className="relative isolate min-h-[420px] overflow-hidden rounded-[28px] bg-[#123F46] sm:min-h-[470px]">
        <img
          src={images.studentLearning}
          alt="A student learning with a laptop"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#123F46]/95 via-[#123F46]/80 to-[#123F46]/30" />

        <div className="relative z-10 flex min-h-[420px] items-center px-6 py-12 sm:min-h-[470px] sm:px-10 lg:px-14">
          <div className="max-w-2xl text-white">
            <p className="text-xs font-bold tracking-[0.2em] text-[#E6AD58] sm:text-sm">
              DIGITAL SAFETY, EVERY DAY
            </p>
            <h1 className="mt-5 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Confidence starts with knowing what to look for.
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-white/80 sm:text-base">
              Learn to recognize online risks, make informed decisions and
              develop safer digital habits through practical learning and tools.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/learning-centre"
                className="rounded-xl bg-[#F5F5EF] px-5 py-3.5 text-sm font-bold text-[#123F46] transition hover:bg-white"
              >
                Start learning <span aria-hidden="true">→</span>
              </Link>
              <Link
                to="/message-analyzer"
                className="rounded-xl border border-white/40 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                Explore message analyzer
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="platform-areas-heading">
        <div className="mb-6">
          <p className="text-xs font-bold tracking-[0.17em] text-[#237D78]">
            YOUR DIGITAL SAFETY TOOLKIT
          </p>
          <h2
            id="platform-areas-heading"
            className="mt-2 text-2xl font-semibold tracking-tight text-[#26383A] sm:text-3xl"
          >
            Learn, practise and stay aware.
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#71817C]">
            Explore the learning experiences and tools available across the platform.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {PLATFORM_AREAS.map((area) => (
            <Link
              key={area.to}
              to={area.to}
              className="group overflow-hidden rounded-2xl border border-[#E3E9E5] bg-white transition duration-200 hover:-translate-y-1 hover:border-[#A8C8BC] hover:shadow-lg hover:shadow-[#123F46]/[0.06]"
            >
              <div className="relative h-48 overflow-hidden bg-[#EAF1EC] sm:h-52">
                <img
                  src={area.image}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#123F46]/65 to-transparent" />
                <span className="absolute bottom-4 left-5 rounded-full border border-white/30 bg-[#123F46]/55 px-3 py-1.5 text-[10px] font-bold tracking-[0.16em] text-white backdrop-blur-sm">
                  {area.label}
                </span>
              </div>
              <div className="p-5 sm:p-6">
                <h3 className="text-lg font-semibold text-[#26383A] group-hover:text-[#237D78]">
                  {area.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#71817C]">
                  {area.description}
                </p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#237D78]">
                  Explore <span aria-hidden="true" className="transition group-hover:translate-x-1">→</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="relative isolate overflow-hidden rounded-2xl bg-[#EDF4F0] p-6 sm:p-8 lg:flex lg:items-center lg:justify-between lg:gap-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-[0.17em] text-[#237D78]">
            MAKE EVERY CLICK COUNT
          </p>
          <h2 className="mt-2 text-2xl font-semibold leading-tight text-[#123F46]">
            A safer digital world begins with informed choices.
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#657A73]">
            Take a small step today: explore a lesson, complete a challenge or
            learn how to evaluate an unexpected message.
          </p>
        </div>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#123F46] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#237D78] lg:mt-0"
        >
          Go to dashboard <span aria-hidden="true">→</span>
        </Link>
      </section>
    </div>
  );
}
