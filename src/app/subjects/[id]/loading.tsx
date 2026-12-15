export default function SubjectLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading study board">
      <div className="pin-card space-y-4 p-6 sm:p-8">
        <div className="flex justify-between">
          <div className="h-7 w-32 rounded-full bg-[#EDE2D8]" />
          <div className="h-7 w-28 rounded-full bg-[#EDE2D8]" />
        </div>
        <div className="h-10 w-96 max-w-full rounded-2xl bg-[#E5D5C8]" />
        <div className="h-4 w-full max-w-xl rounded-full bg-[#EDE2D8]" />
      </div>
      <div className="pin-card h-20 p-4" />
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="pin-card space-y-4 p-6">
            <div className="h-5 w-32 rounded-full bg-[#EDE2D8]" />
            <div className="h-6 w-5/6 rounded-xl bg-[#E5D5C8]" />
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="h-12 rounded-2xl bg-[#FAF4EE]" />
              <div className="h-12 rounded-2xl bg-[#FAF4EE]" />
              <div className="h-12 rounded-2xl bg-[#FAF4EE]" />
              <div className="h-12 rounded-2xl bg-[#FAF4EE]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
