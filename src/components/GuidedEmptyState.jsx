/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";

const baseButtonClassName =
  "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors duration-150";

const variants = {
  primary: "bg-[#003F51] text-white hover:bg-[#002F3D]",
  secondary: "bg-[#FFE379] text-[#003F51] hover:bg-[#FFD94C]",
  ghost: "bg-gray-100 text-[#003F51] hover:bg-gray-200",
};

const GuidedEmptyState = ({
  eyebrow,
  title,
  description,
  tips = [],
  actions = [],
}) => {
  return (
    <div className="flex h-full min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-[#c6d5da] bg-gradient-to-br from-[#f8fbfc] via-white to-[#fff8dc] px-5 py-6 text-center">
      {eyebrow ? (
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#68838d]">
          {eyebrow}
        </p>
      ) : null}
      <h3 className="max-w-lg text-lg font-semibold text-[#003F51]">
        {title}
      </h3>
      <p className="mt-2 max-w-xl text-sm leading-6 text-gray-600">
        {description}
      </p>
      {tips.length > 0 ? (
        <div className="mt-4 flex max-w-xl flex-wrap justify-center gap-2">
          {tips.map((tip) => (
            <span
              key={tip}
              className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#003F51] shadow-sm ring-1 ring-[#dce8ec]"
            >
              {tip}
            </span>
          ))}
        </div>
      ) : null}
      {actions.length > 0 ? (
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          {actions.map((action) => {
            const className = `${baseButtonClassName} ${
              variants[action.variant || "primary"]
            }`;

            if (action.to) {
              return (
                <Link key={`${action.label}-${action.to}`} to={action.to} className={className}>
                  {action.label}
                </Link>
              );
            }

            return (
              <button
                key={action.label}
                type="button"
                onClick={action.onClick}
                className={className}
              >
                {action.label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};

export default GuidedEmptyState;
