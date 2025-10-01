// src/components/InstructorData.jsx
import React from "react";

/**
 * Simple, reusable instructor list.
 *
 * Props:
 *  - data: array of instructor objects { name, email, location, avatar }
 *  - title: heading text
 *  - onSelect: function(instructor) called when a row is clicked (optional)
 *
 * Usage:
 *  <InstructorData data={instructors} onSelect={(inst)=>console.log(inst)} />
 */

const DEFAULT_AVATAR = "https://via.placeholder.com/100?text=User";

const sampleInstructors = [
  { name: "Dianne Russell", email: "dianne.russell@example.com", location: "Abu Dhabi", avatar: "https://i.pravatar.cc/100?img=1" },
  { name: "Jenny Wilson",   email: "jenny.wilson@example.com",  location: "Sharjah",   avatar: "https://i.pravatar.cc/100?img=2" },
];

export default function InstructorData({ data = sampleInstructors, title = "Instructors", onSelect = null, className = "" }) {
  const list = Array.isArray(data) && data.length ? data : [];

  return (
    <section className={`bg-white rounded-lg p-6 ${className}`} aria-label={title}>
      <h2 className="text-lg font-semibold mb-4">{title}</h2>

      {list.length === 0 ? (
        <div className="text-sm text-gray-500">No instructors to show.</div>
      ) : (
        <ul className="space-y-4" role="list">
          {list.map((inst, index) => {
            const key = inst.email || `${inst.name}-${index}`;
            const avatar = inst.avatar || DEFAULT_AVATAR;
            const location = inst.location || "—";

            // If parent provided onSelect, make row clickable
            const Row = onSelect ? "button" : "div";
            const rowProps = onSelect
              ? {
                  type: "button",
                  onClick: () => onSelect(inst),
                  className: "w-full text-left",
                }
              : { role: "listitem" };

            return (
              <li key={key} className="flex items-center justify-between">
                <Row {...rowProps} className={`${rowProps.className || ""} flex items-center gap-3 px-2 py-1 rounded hover:bg-gray-50 focus:outline-none`}>
                  <div className="flex items-center gap-3">
                    <img src={avatar} alt={`${inst.name} avatar`} className="w-10 h-10 rounded-full object-cover" />
                    <div>
                      <p className="font-medium text-sm leading-tight">{inst.name}</p>
                      <p className="text-gray-500 text-sm leading-tight">{inst.email}</p>
                    </div>
                  </div>
                </Row>

                <div className="ml-4">
                  <p className="text-sm text-gray-700">{location}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
