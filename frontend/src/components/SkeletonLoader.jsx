export function StatCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm animate-pulse">
      <div className="flex items-start justify-between mb-4">
        <div className="w-11 h-11 rounded-xl bg-slate-200" />
      </div>
      <div className="space-y-2">
        <div className="h-8 bg-slate-200 rounded-lg w-20" />
        <div className="h-4 bg-slate-200 rounded-lg w-32" />
      </div>
    </div>
  )
}

export function TableRowSkeleton({ columns = 6 }) {
  return (
    <tr className="border-b border-slate-100">
      {Array(columns).fill(0).map((_, i) => (
        <td key={i} className="px-6 py-4">
          <div className="h-4 bg-slate-200 rounded animate-pulse" />
        </td>
      ))}
    </tr>
  )
}

export function TableSkeleton({ rows = 5, columns = 6 }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="border-b border-slate-200 bg-slate-50">
          <tr>
            {Array(columns).fill(0).map((_, i) => (
              <th key={i} className="px-6 py-3">
                <div className="h-4 bg-slate-200 rounded w-20 animate-pulse" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array(rows).fill(0).map((_, i) => (
            <TableRowSkeleton key={i} columns={columns} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function CardGridSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array(count).fill(0).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm animate-pulse">
          <div className="h-10 bg-slate-200 rounded-lg mb-4" />
          <div className="h-4 bg-slate-200 rounded mb-2" />
          <div className="h-4 bg-slate-200 rounded w-3/4" />
        </div>
      ))}
    </div>
  )
}

export function SubjectCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow animate-pulse">
      <div className="flex items-start justify-between mb-4">
        <div className="space-y-2 flex-1">
          <div className="h-5 bg-slate-200 rounded w-3/4" />
          <div className="h-4 bg-slate-200 rounded w-1/2" />
        </div>
        <div className="w-10 h-10 bg-slate-200 rounded-lg" />
      </div>
      <div className="space-y-3 mt-4">
        <div className="h-4 bg-slate-200 rounded w-full" />
        <div className="h-4 bg-slate-200 rounded w-5/6" />
      </div>
      <div className="flex gap-2 mt-4">
        <div className="flex-1 h-8 bg-slate-200 rounded-lg" />
        <div className="flex-1 h-8 bg-slate-200 rounded-lg" />
      </div>
    </div>
  )
}

export function ProfileSkeleton() {
  return (
    <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-sm">
      <div className="flex flex-col sm:flex-row items-start gap-6 mb-8">
        <div className="w-20 h-20 bg-slate-200 rounded-full animate-pulse" />
        <div className="space-y-3 flex-1">
          <div className="h-6 bg-slate-200 rounded w-48 animate-pulse" />
          <div className="h-4 bg-slate-200 rounded w-32 animate-pulse" />
          <div className="h-4 bg-slate-200 rounded w-40 animate-pulse" />
        </div>
      </div>
      <div className="space-y-4">
        {Array(4).fill(0).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="h-4 bg-slate-200 rounded w-24 animate-pulse" />
            <div className="h-10 bg-slate-200 rounded-lg animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  )
}
