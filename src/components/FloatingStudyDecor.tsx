"use client";

export function FloatingStudyDecor() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 hidden overflow-hidden xl:block"
    >
      {/* Left floating study headphones — drifts downward & rotates gently on scroll */}
      <div className="scroll-float-left fixed left-3 top-28 w-36 opacity-30 mix-blend-multiply 2xl:left-8 2xl:w-44">
        <img
          src="/frames/headphones-float.jpg"
          alt=""
          className="animate-float-slow h-auto w-full select-none object-contain"
        />
      </div>

      {/* Right floating study headphones — counter-drifts upward & tilts on scroll */}
      <div className="scroll-float-right fixed bottom-24 right-3 w-36 opacity-30 mix-blend-multiply 2xl:right-8 2xl:w-44">
        <img
          src="/frames/headphones-float.jpg"
          alt=""
          className="h-auto w-full -scale-x-100 select-none object-contain"
        />
      </div>
    </div>
  );
}
