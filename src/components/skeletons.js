'use client';

// Loading placeholders for every dashboard page. Each one repeats the containers,
// grids and breakpoints of the page it stands in for, so nothing jumps when the
// data arrives. If a page's layout changes, change its skeleton too.

import { useUser } from '@/app/dashboard/DashboardLayoutClient';

const times = (n, render) => Array.from({ length: n }, (_, i) => render(i));

function Bone({ className = '' }) {
  return <div className={`rounded bg-zinc-800 motion-safe:animate-pulse ${className}`} />;
}

// One line of text: takes the line height of the text size in `className`.
function Line({ className = 'text-sm', bar = 'w-24' }) {
  return (
    <div className={`flex h-[1lh] items-center ${className}`}>
      <Bone className={`h-[0.75em] max-w-full ${bar}`} />
    </div>
  );
}

function Screen({ className, children }) {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">লোড হচ্ছে...</span>
      <div aria-hidden="true" className={className}>{children}</div>
    </div>
  );
}

function Field({ label = 'w-32', input = 'h-[42px]', gap = 'space-y-1' }) {
  return (
    <div className={gap}>
      <Line className="text-xs" bar={label} />
      <Bone className={`w-full rounded-lg bg-zinc-800/60 ${input}`} />
    </div>
  );
}

function TableHead({ columns, cell }) {
  return (
    <thead className="bg-zinc-900/60 border-b border-zinc-800 text-xs">
      <tr>
        {columns.map((column, i) => (
          <th key={i} className={cell}>
            <Line className={`text-xs ${column.align || ''}`} bar={column.bar} />
          </th>
        ))}
      </tr>
    </thead>
  );
}

/* ---------- Dashboard ---------- */

export function KpiValueSkeleton() {
  return <Line className="text-2xl" bar="w-32" />;
}

const CHART_BARS = ['h-2/5', 'h-3/5', 'h-1/2', 'h-4/5', 'h-3/5', 'h-full', 'h-2/3', 'h-3/4', 'h-1/2', 'h-4/5', 'h-3/5', 'h-11/12'];

export function AreaChartSkeleton() {
  return (
    <div className="flex h-full w-full gap-3" aria-hidden="true">
      <div className="flex w-10 shrink-0 flex-col justify-between pb-6">
        {times(5, (i) => <Bone key={i} className="h-2 w-full" />)}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-1 items-end gap-1.5 border-b border-zinc-800 sm:gap-3">
          {CHART_BARS.map((height, i) => (
            <Bone key={i} className={`flex-1 rounded-b-none bg-zinc-800/60 ${height}`} />
          ))}
        </div>
        <div className="flex justify-between">
          {times(5, (i) => <Bone key={i} className="h-2 w-8 sm:w-10" />)}
        </div>
      </div>
    </div>
  );
}

export function PieChartSkeleton() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-between pt-9" aria-hidden="true">
      <div className="h-[150px] w-[150px] rounded-full border-[20px] border-zinc-800 motion-safe:animate-pulse" />
      <div className="flex gap-3">
        {times(3, (i) => <Bone key={i} className="h-2.5 w-16" />)}
      </div>
    </div>
  );
}

export function PieLegendSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-2 border-t border-zinc-900 pt-4 text-[10px]" aria-hidden="true">
      {times(4, (i) => <Line key={i} className="text-[10px]" bar="w-24" />)}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <Screen className="space-y-6 pb-12">
      <div className="space-y-2 rounded-2xl border border-zinc-800 bg-gradient-to-r from-zinc-900 to-indigo-950/40 p-6 md:p-8">
        <Line className="text-2xl md:text-3xl" bar="w-56 md:w-72" />
        <div>
          <Line className="text-sm" bar="w-full sm:w-[32rem]" />
          <Line className="text-sm sm:hidden" bar="w-3/5" />
        </div>
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-950/40 p-4 xl:flex-row xl:items-center">
        <div className="flex items-center gap-3">
          <Bone className="h-5 w-5 shrink-0" />
          <div>
            <Line className="text-sm" bar="w-28" />
            <Line className="text-[10px]" bar="w-44" />
          </div>
        </div>
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center xl:w-auto">
          <Bone className="h-[34px] w-full rounded-lg sm:w-44" />
          <Bone className="h-[34px] w-[34px] shrink-0 self-end rounded-lg sm:self-auto" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {times(4, (i) => (
          <div key={i} className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/20 p-5">
            <div className="min-w-0 flex-1 space-y-1">
              <Line className="text-[10px]" bar="w-36" />
              <KpiValueSkeleton />
              <Line className="text-[10px]" bar="w-40" />
            </div>
            <Bone className="h-12 w-12 shrink-0 rounded-xl" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 rounded-2xl border border-zinc-800 bg-zinc-950/30 p-4 sm:p-6 lg:col-span-2">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <Line className="text-base" bar="w-56" />
              <Line className="text-[10px]" bar="w-44" />
            </div>
            <Bone className="h-[33px] w-44 rounded-lg" />
          </div>
          <div className="h-[300px] w-full"><AreaChartSkeleton /></div>
        </div>

        <div className="min-w-0 space-y-6 rounded-2xl border border-zinc-800 bg-zinc-950/30 p-4 sm:p-6">
          <div>
            <Line className="text-base" bar="w-56" />
            <Line className="text-[10px]" bar="w-40" />
          </div>
          <div className="h-[250px] w-full"><PieChartSkeleton /></div>
          <PieLegendSkeleton />
        </div>
      </div>

      <div className="max-w-3xl rounded-xl border border-zinc-800 bg-zinc-900/10 p-6">
        <Line className="mb-1 text-sm" bar="w-56" />
        <Line className="text-xs leading-relaxed" bar="w-full" />
        <Line className="text-xs leading-relaxed" bar="w-full" />
        <Line className="text-xs leading-relaxed" bar="w-2/3" />
      </div>
    </Screen>
  );
}

/* ---------- Inventory ---------- */

export function ProductsTableSkeleton() {
  const isStaff = useUser()?.role === 'sales-staff';
  const columns = [
    { bar: 'w-24' },
    { bar: 'w-36' },
    { bar: 'w-20' },
    ...(isStaff ? [] : [{ bar: 'w-20' }]),
    { bar: 'w-24' },
    { bar: 'w-14' },
    { bar: 'w-16', align: 'justify-end' },
  ];

  return (
    <div aria-hidden="true">
      <div className="hidden overflow-hidden xl:block">
        <table className="w-full border-collapse text-sm">
          <TableHead columns={columns} cell="px-6 py-4" />
          <tbody className="divide-y divide-zinc-800">
            {times(6, (i) => (
              <tr key={i}>
                <td className="px-6 py-4">
                  <Line className="text-sm" bar="w-20" />
                  <Line className="text-xs" bar="w-28" />
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-3">
                    <Bone className="h-[22px] w-11" />
                    <Bone className="h-[22px] w-14" />
                  </div>
                  <Line className="mt-1 text-xs" bar="w-20" />
                </td>
                <td className="px-6 py-4">
                  <Line className="text-xs" bar="w-40" />
                  <Line className="text-xs" bar="w-40" />
                </td>
                {!isStaff && <td className="px-6 py-4"><Line bar="w-16" /></td>}
                <td className="px-6 py-4"><Line bar="w-16" /></td>
                <td className="px-6 py-4"><Bone className="h-[26px] w-20 rounded-full" /></td>
                <td className="px-6 py-4"><Bone className="ml-auto h-[30px] w-20 rounded-lg" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 gap-4 p-3 sm:p-4 md:grid-cols-2 xl:hidden">
        {times(4, (i) => (
          <div key={i} className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/20 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Line className="text-base" bar="w-24" />
                <Line className="text-xs" bar="w-32" />
              </div>
              <Bone className="h-[22px] w-16 rounded-full" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {times(isStaff ? 3 : 4, (j) => (
                <div key={j}>
                  <Line className="text-xs" bar="w-14" />
                  <Line className="text-xs" bar="w-24" />
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-zinc-800/80 pt-3">
              <div className="space-y-0.5">
                <Line className="text-[10px]" bar="w-32" />
                <Line className="text-[10px]" bar="w-32" />
              </div>
              <Bone className="h-[30px] w-20 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProductsSkeleton() {
  return (
    <Screen className="space-y-6 pb-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Line className="text-2xl" bar="w-72" />
          <Line className="text-xs" bar="w-60" />
        </div>
        <Bone className="h-10 w-full rounded-lg sm:w-48" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {times(3, (i) => (
          <div key={i} className="flex items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-950/30 p-4">
            <Bone className="h-11 w-11 shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1">
              <Line className="text-xs" bar="w-24" />
              <Line className="text-lg" bar="w-10" />
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-xl border border-zinc-800/80 bg-zinc-950/40 p-4 md:flex-row md:items-center">
        <Bone className="h-[42px] w-full max-w-md rounded-lg bg-zinc-800/60" />
        <Bone className="h-[38px] w-full shrink-0 rounded-lg bg-zinc-800/60 md:w-60" />
      </div>

      <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950/20">
        <ProductsTableSkeleton />
      </div>
    </Screen>
  );
}

function CardHeading() {
  return (
    <div className="flex items-center gap-3 border-b border-zinc-900 pb-4">
      <Bone className="h-10 w-10 shrink-0 rounded-lg" />
      <div>
        <Line className="text-base" bar="w-40" />
        <Line className="text-[10px]" bar="w-48" />
      </div>
    </div>
  );
}

function Detail({ className = '', value = 'text-sm', bar = 'w-24' }) {
  return (
    <div className={className}>
      <Line className="mb-1 text-xs" bar="w-20" />
      <Line className={value} bar={bar} />
    </div>
  );
}

export function ProductDetailSkeleton() {
  const isStaff = useUser()?.role === 'sales-staff';
  const card = 'space-y-6 rounded-2xl border border-zinc-800 bg-zinc-950/40 p-4 sm:p-6';

  return (
    <Screen className="mx-auto max-w-5xl space-y-8 pb-12">
      <div className="flex items-center gap-3">
        <Bone className="h-10 w-10 shrink-0 rounded-lg" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Line className="text-2xl" bar="w-48" />
            <Bone className="h-[22px] w-20 rounded-full" />
          </div>
          <Line className="mt-1 text-xs" bar="w-56" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className={card}>
          <CardHeading />
          <div className="grid grid-cols-2 gap-x-6 gap-y-4">
            <Detail />
            <Detail bar="w-28" />
            <Detail value="text-base" bar="w-12" />
            <Detail value="text-base" bar="w-14" />
            <Detail className="col-span-2" />
            <div className="col-span-2 space-y-3 border-t border-zinc-900 pt-4">
              {times(2, (i) => (
                <div key={i} className="flex items-center justify-between">
                  <Line className="text-xs" bar="w-14" />
                  <Bone className="h-[26px] w-36" />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={card}>
          <CardHeading />
          <div className="grid grid-cols-2 gap-x-6 gap-y-4">
            <Detail className="col-span-2" bar="w-40" />
            <Detail bar="w-28" />
            <Detail bar="w-20" />
            <div className="col-span-2 grid grid-cols-2 gap-4 border-t border-zinc-900 pt-4">
              {!isStaff && <Detail value="text-lg" />}
              <Detail value="text-lg" />
            </div>
          </div>
        </div>
      </div>
    </Screen>
  );
}

export function AddProductSkeleton() {
  const field = (key) => <Field key={key} gap="space-y-2" input="h-[50px]" />;
  const heading = <Line className="mb-4 box-content border-b border-zinc-800/50 pb-2 text-sm" bar="w-44" />;

  return (
    <Screen className="mx-auto max-w-4xl space-y-6 pb-12">
      <div className="flex items-center gap-2">
        <Bone className="h-[38px] w-[38px] shrink-0 rounded-lg" />
        <div>
          <Line className="text-2xl" bar="w-52" />
          <Line className="text-xs" bar="w-56" />
        </div>
      </div>

      <div className="space-y-8 rounded-2xl border border-zinc-800/80 bg-zinc-950/40 p-4 sm:p-6 md:p-8">
        <div>
          {heading}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">{times(5, field)}</div>
        </div>
        <div>
          {heading}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {times(2, (i) => (
              <div key={i} className="space-y-2">
                {field()}
                <Line className="text-[10px]" bar="w-48" />
              </div>
            ))}
          </div>
        </div>
        <div>
          {heading}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">{times(3, field)}</div>
          <div className="mt-6">{field()}</div>
        </div>
        <div className="flex flex-col items-center justify-end gap-4 border-t border-zinc-800/50 pt-6 sm:flex-row">
          <Bone className="h-[46px] w-full rounded-lg sm:w-28" />
          <Bone className="h-[46px] w-full rounded-lg sm:w-44" />
        </div>
      </div>
    </Screen>
  );
}

/* ---------- Sales ---------- */

const SALES_COLUMNS = [
  { bar: 'w-28' },
  { bar: 'w-36' },
  { bar: 'w-28', align: 'justify-center' },
  { bar: 'w-20' },
  { bar: 'w-20' },
  { bar: 'w-32', align: 'justify-end' },
  { bar: 'w-12', align: 'justify-end' },
];

export function SalesTableSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="hidden overflow-hidden xl:block">
        <table className="w-full border-collapse text-sm">
          <TableHead columns={SALES_COLUMNS} cell="px-5 py-3" />
          <tbody className="divide-y divide-zinc-800">
            {times(6, (i) => (
              <tr key={i}>
                <td className="px-5 py-4"><Line bar="w-28" /></td>
                <td className="px-5 py-4">
                  <Line bar="w-32" />
                  <Line className="text-[10px]" bar="w-28" />
                  <Line className="text-[10px]" bar="w-24" />
                </td>
                <td className="px-5 py-4"><Line className="justify-center text-sm" bar="w-14" /></td>
                <td className="px-5 py-4"><Bone className="h-[22px] w-16 rounded-full" /></td>
                <td className="px-5 py-4"><Line className="text-xs" bar="w-24" /></td>
                <td className="px-5 py-4"><Line className="justify-end text-base" bar="w-20" /></td>
                <td className="px-5 py-4"><Bone className="ml-auto h-[30px] w-[72px] rounded-lg" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-zinc-800 xl:hidden">
        {times(4, (i) => (
          <div key={i} className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Line className="text-xs" bar="w-28" />
                <Line className="mt-0.5 text-sm" bar="w-36" />
                <Line className="text-[10px]" bar="w-24" />
              </div>
              <Bone className="h-[21px] w-14" />
            </div>
            <div className="flex items-center justify-between rounded-lg bg-zinc-900/20 p-2">
              <Line className="text-xs" bar="w-24" />
              <Line className="text-xs" bar="w-16" />
            </div>
            <div className="flex items-center justify-between border-t border-zinc-900/60 pt-1">
              <Line className="text-[10px]" bar="w-20" />
              <Bone className="h-[25px] w-20 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SalesSkeleton() {
  return (
    <Screen className="space-y-6 pb-12">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <Line className="text-2xl" bar="w-80" />
          <Line className="text-2xl sm:hidden" bar="w-32" />
          <Line className="text-xs" bar="w-72" />
        </div>
        <Bone className="h-10 w-full shrink-0 rounded-xl md:w-48" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {times(3, (i) => (
          <div key={i} className="flex items-center gap-4 rounded-2xl border border-zinc-800 bg-zinc-950/40 p-5">
            <Bone className="h-12 w-12 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1">
              <Line className="text-[10px]" bar="w-40" />
              <Line className="text-xl" bar="w-24" />
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-950/40 p-4">
        <Bone className="h-[38px] w-full rounded-lg bg-zinc-800/60 sm:max-w-md" />
        <Bone className="h-[38px] w-[38px] shrink-0 rounded-lg" />
      </div>

      <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950/20">
        <SalesTableSkeleton />
      </div>
    </Screen>
  );
}

export function NewSaleSkeleton() {
  const card = 'rounded-2xl border border-zinc-800 bg-zinc-950/40 p-4 sm:p-6';
  const heading = 'box-content border-b border-zinc-900 pb-3 text-sm';

  return (
    <Screen className="space-y-6 pb-12">
      <div className="flex items-center gap-3">
        <Bone className="h-[38px] w-[38px] shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <Line className="text-2xl" bar="w-96" />
          <Line className="text-xs" bar="w-80" />
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <div className={`space-y-5 ${card}`}>
          <Line className={heading} bar="w-44" />
          <div className="space-y-4">
            <Field label="w-44" />
            <Field label="w-48" />
            <Field label="w-44" />
            <Field label="w-40" input="h-[82px]" />
            <Field label="w-48" />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <div className={card}>
            <Line className={`mb-4 ${heading}`} bar="w-64" />
            <Bone className="h-[46px] w-full rounded-xl bg-zinc-800/60" />
          </div>
          <div className={card}>
            <Line className={`mb-4 ${heading}`} bar="w-56" />
            <div className="flex flex-col items-center py-12">
              <Bone className="mb-3 h-10 w-10" />
              <Line className="w-full justify-center text-xs" bar="w-80" />
            </div>
          </div>
        </div>
      </div>
    </Screen>
  );
}

/* ---------- Expenses ---------- */

const EXPENSE_COLUMNS = [
  { bar: 'w-24' },
  { bar: 'w-28' },
  { bar: 'w-20' },
  { bar: 'w-24', align: 'justify-end' },
  { bar: 'w-12', align: 'justify-end' },
];

export function ExpensesTableSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="hidden overflow-hidden xl:block">
        <table className="w-full border-collapse text-sm">
          <TableHead columns={EXPENSE_COLUMNS} cell="px-5 py-3" />
          <tbody className="divide-y divide-zinc-800">
            {times(7, (i) => (
              <tr key={i}>
                <td className="px-5 py-3">
                  <Line bar="w-36" />
                  <Line className="text-[10px]" bar="w-24" />
                </td>
                <td className="px-5 py-3"><Bone className="h-[21px] w-14" /></td>
                <td className="px-5 py-3"><Line className="text-xs" bar="w-20" /></td>
                <td className="px-5 py-3"><Line className="justify-end text-sm" bar="w-16" /></td>
                <td className="px-5 py-3"><Bone className="ml-auto h-[30px] w-[30px] rounded-lg" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-zinc-800 xl:hidden">
        {times(5, (i) => (
          <div key={i} className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-0.5">
                <Line bar="w-40" />
                <Line className="text-[10px]" bar="w-28" />
              </div>
              <Bone className="h-5 w-12" />
            </div>
            <div className="flex items-center justify-between border-t border-zinc-900/60 pt-1">
              <Line className="text-[10px]" bar="w-20" />
              <div className="flex items-center gap-3">
                <Line bar="w-16" />
                <Bone className="h-7 w-7 rounded-lg" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ExpensesSkeleton() {
  return (
    <Screen className="space-y-6 pb-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Line className="text-2xl" bar="w-80" />
          <Line className="text-2xl sm:hidden" bar="w-32" />
          <Line className="text-xs" bar="w-80" />
          <Line className="text-xs sm:hidden" bar="w-24" />
        </div>
        <div className="flex shrink-0 items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950/40 px-5 py-3">
          <Bone className="h-9 w-9 shrink-0 rounded-lg" />
          <div>
            <Line className="text-[10px]" bar="w-36" />
            <Line className="text-lg" bar="w-24" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <div className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-950/40 p-4 sm:p-6">
          <Line className="box-content border-b border-zinc-900 pb-3 text-base" bar="w-44" />
          <div className="space-y-4">
            <Field label="w-44" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <Field />
              <Field />
            </div>
            <Field label="w-20" />
            <Field label="w-32" input="h-[82px]" />
            <Bone className="h-10 w-full rounded-lg" />
          </div>
        </div>

        <div className="space-y-4 lg:col-span-2">
          <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950/40 p-4 sm:flex-row">
            <Bone className="h-[34px] w-full rounded-lg bg-zinc-800/60 sm:max-w-xs" />
            <Bone className="h-[34px] w-52 shrink-0 self-end rounded-lg bg-zinc-800/60 sm:self-auto" />
          </div>
          <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950/20">
            <ExpensesTableSkeleton />
          </div>
        </div>
      </div>
    </Screen>
  );
}

/* ---------- Change password ---------- */

export function ChangePasswordSkeleton() {
  return (
    <Screen className="max-w-md space-y-6 pb-12">
      <div>
        <Line className="text-2xl" bar="w-64" />
        <Line className="mt-1 text-xs" bar="w-56" />
      </div>
      <div className="space-y-5 rounded-xl border border-zinc-800 bg-zinc-900/40 p-6">
        {times(3, (i) => <Field key={i} label="w-40" gap="space-y-2" input="h-[50px]" />)}
        <Line className="text-xs" bar="w-28" />
        <Bone className="h-12 w-full rounded-lg" />
      </div>
    </Screen>
  );
}
