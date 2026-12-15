export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading page">
      <div className="pin-card space-y-4 p-6 sm:p-10">
        <div className="h-6 w-48 rounded-full bg-[#EDE2D8]" />
        <div className="h-10 w-3/4 max-w-xl rounded-2xl bg-[#E5D5C8]" />
        <div className="h-4 w-full max-w-2xl rounded-full bg-[#EDE2D8]" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="pin-card space-y-3 p-6">
            <div className="h-5 w-24 rounded-full bg-[#EDE2D8]" />
            <div className="h-7 w-4/5 rounded-xl bg-[#E5D5C8]" />
            <div className="h-14 w-full rounded-xl bg-[#FAF4EE]" />
          </div>
        ))}
      </div>
    </div>
  );
}
