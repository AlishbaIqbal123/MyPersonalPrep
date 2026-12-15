export default function InterviewsLoading() {
  return (
    <div className="space-y-7 animate-pulse" aria-busy="true" aria-label="Loading interview questions">
      <div className="pin-card space-y-4 p-6 sm:p-8">
        <div className="h-6 w-52 rounded-full bg-[#FCEEEB]" />
        <div className="h-10 w-80 max-w-full rounded-2xl bg-[#E5D5C8]" />
        <div className="h-4 w-full max-w-2xl rounded-full bg-[#EDE2D8]" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="pin-card h-28 p-4" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="pin-card space-y-4 p-6">
            <div className="flex gap-2">
              <div className="h-5 w-20 rounded-full bg-[#EDE2D8]" />
              <div className="h-5 w-24 rounded-full bg-[#FAF4EE]" />
            </div>
            <div className="h-7 w-11/12 rounded-xl bg-[#E5D5C8]" />
            <div className="h-24 w-full rounded-2xl bg-[#FAF4EE]" />
          </div>
        ))}
      </div>
    </div>
  );
}
