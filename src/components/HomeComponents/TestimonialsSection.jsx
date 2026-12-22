import { useEffect, useRef } from "react";
import { IoChevronBack, IoChevronForward } from "react-icons/io5";
import Testimonial from "../HomeUI/Testimonial";
import testimonial1 from "../../assets/testimonial1.jpg";
import testimonial2 from "../../assets/testimonial2.jpg";
import testimonial3 from "../../assets/testimonial3.jpg";
import testimonial4 from "../../assets/testimonial4.jpg";

// Testimonials array
const testimonials = [
  {
    quote:
      "SpendXP has revolutionized how I manage my finances. It's simple, efficient, and effective.",
    author: "Jane Doe",
    image: testimonial1,
    star: "★★★★★",
  },
  {
    quote:
      "With SpendXP, I finally have control over my expenses. The insights are invaluable!",
    author: "John Smith",
    image: testimonial4,
    star: "★★★★★",
  },
  {
    quote:
      "SpendXP has completely changed how I handle my budget. It’s intuitive and empowering.",
    author: "Emily Williams",
    image: testimonial3,
    star: "★★★★★",
  },
  {
    quote:
      "Tracking expenses is a breeze with SpendXP. Budgeting feels effortless, and I’m saving more!",
    author: "Alex Brown",
    image: testimonial2,
    star: "★★★★★",
  },
];

const TestimonialsSection = () => {
  const viewportRef = useRef(null);
  const groupRef = useRef(null);
  const pauseUntilRef = useRef(0);
  const dragRef = useRef(null);
  const pause = () => { pauseUntilRef.current = Date.now() + 4000; };

  useEffect(() => {
    const viewport = viewportRef.current;
    const group = groupRef.current;
    if (!viewport || !group) return undefined;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame;
    let previousTime;
    let initialized = false;
    let fractionalScroll = 0;
    const move = (time) => {
      const width = group.getBoundingClientRect().width;
      if (width > 0 && !initialized) {
        viewport.scrollLeft = width;
        initialized = true;
      }
      if (width > 0 && initialized) {
        if (viewport.scrollLeft >= width * 2) viewport.scrollLeft -= width;
        if (viewport.scrollLeft < width * 0.5) viewport.scrollLeft += width;
        if (previousTime && !reducedMotion.matches && !dragRef.current && Date.now() >= pauseUntilRef.current && !viewport.matches(":focus-within")) {
          const duration = (window.innerWidth <= 768 ? 20 : 80) / 1.3;
          fractionalScroll += width * Math.min(time - previousTime, 50) / (duration * 1000);
          const wholePixels = Math.floor(fractionalScroll);
          if (wholePixels > 0) {
            viewport.scrollLeft += wholePixels;
            fractionalScroll -= wholePixels;
          }
        }
      }
      previousTime = time;
      frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <section className="py-16 px-4 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-[#003F51] text-center mb-12">
          What Our Users Say
        </h2>
        <div className="mb-4 flex items-center justify-end gap-2">
          <button type="button" aria-label="Previous testimonial" className="rounded-full border border-[#D9E5E9] p-2 text-[#003F51]" onClick={() => { pause(); viewportRef.current?.scrollBy({ left: -320, behavior: "smooth" }); }}><IoChevronBack size={18} /></button>
          <button type="button" aria-label="Next testimonial" className="rounded-full border border-[#D9E5E9] p-2 text-[#003F51]" onClick={() => { pause(); viewportRef.current?.scrollBy({ left: 320, behavior: "smooth" }); }}><IoChevronForward size={18} /></button>
        </div>
        <div ref={viewportRef} tabIndex={0} role="region" aria-label="Customer testimonials, scroll horizontally" onWheel={pause} onTouchStart={pause} onKeyDown={pause}
          onPointerDown={(event) => { if (event.pointerType !== "mouse" || event.button !== 0) return; pause(); dragRef.current = { x: event.clientX, scrollLeft: event.currentTarget.scrollLeft }; event.currentTarget.setPointerCapture(event.pointerId); }}
          onPointerMove={(event) => { if (dragRef.current) { event.currentTarget.scrollLeft = dragRef.current.scrollLeft - (event.clientX - dragRef.current.x); pause(); } }}
          onPointerUp={() => { dragRef.current = null; pause(); }} onPointerCancel={() => { dragRef.current = null; pause(); }} onLostPointerCapture={() => { dragRef.current = null; }}
          className="overflow-x-auto overscroll-x-contain pb-4 [scrollbar-width:thin] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#003F51] md:cursor-grab md:active:cursor-grabbing">
          <div className="flex w-max select-none">
            {[0, 1, 2].map((groupIndex) => <div key={groupIndex} ref={groupIndex === 0 ? groupRef : undefined} aria-hidden={groupIndex !== 1 ? true : undefined} className="flex shrink-0 gap-8 pr-8">
              {testimonials.map((testimonial) => <div key={testimonial.author} className="flex w-72 shrink-0 flex-col items-center justify-center md:w-80"><Testimonial {...testimonial} /></div>)}
            </div>)}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
