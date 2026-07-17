/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";

const OnboardingChecklist = ({
  title,
  description,
  steps,
  compact = false,
  onDismiss,
  dismissLabel = "Skip for now",
}) => {
  const completedCount = steps.filter((step) => step.done).length;

  return (
    <section
      className={`overflow-hidden rounded-2xl border border-[#d4e1e6] bg-[radial-gradient(circle_at_top_left,_rgba(255,227,121,0.32),_transparent_34%),linear-gradient(135deg,_#f8fbfc,_#ffffff_58%,_#f3f8f9)] shadow-sm ${
        compact ? "p-4" : "p-5 sm:p-6"
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#68838d]">
            First-Time Setup
          </p>
          <h2 className="mt-1 text-xl font-semibold text-[#003F51]">
            {title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
            {description}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <div className="rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-[#003F51] shadow-sm ring-1 ring-[#dce8ec]">
            {completedCount}/{steps.length} complete
          </div>
          {onDismiss ? (
            <button
              type="button"
              onClick={onDismiss}
              className="inline-flex items-center justify-center rounded-full bg-white/90 px-4 py-2 text-sm font-medium text-[#003F51] shadow-sm ring-1 ring-[#dce8ec] transition-colors duration-150 hover:bg-gray-100"
            >
              {dismissLabel}
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-5 grid gap-3">
        {steps.map((step) => (
          <div
            key={step.id}
            className="flex flex-col gap-3 rounded-xl bg-white/90 p-4 shadow-sm ring-1 ring-[#e5eef1] sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex gap-3">
              <div
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  step.done
                    ? "bg-[#003F51] text-white"
                    : "bg-[#FFE379] text-[#003F51]"
                }`}
              >
                {step.done ? "OK" : step.index}
              </div>
              <div>
                <p className="text-sm font-semibold text-[#003F51]">
                  {step.title}
                </p>
                <p className="mt-1 text-sm leading-6 text-gray-600">
                  {step.description}
                </p>
              </div>
            </div>
            {step.actionLabel && step.to ? (
              <Link
                to={step.to}
                className={`inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors duration-150 ${
                  step.done
                    ? "bg-gray-100 text-[#003F51] hover:bg-gray-200"
                    : "bg-[#003F51] text-white hover:bg-[#002F3D]"
                }`}
              >
                {step.done
                  ? step.completedActionLabel || "Review"
                  : step.actionLabel}
              </Link>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
};

export default OnboardingChecklist;
