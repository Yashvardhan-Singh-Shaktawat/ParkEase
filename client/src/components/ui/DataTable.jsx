import React from 'react';

export function DataTable({ columns, rows, keyField = 'id', emptyMessage = 'No records found.' }) {
  return (
    <div className="w-full overflow-x-auto rounded-sm border-2 border-moss bg-paper shadow-hard-sm">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b-2 border-moss bg-vanilla">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-3 font-mono text-xs font-medium uppercase tracking-wider text-moss ${col.className || ''}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-moss/75">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, idx) => (
              <tr
                key={row[keyField] || idx}
                className="border-b border-moss/25 last:border-b-0 hover:bg-vanilla/60"
              >
                {columns.map((col) => (
                  <td key={col.key} className={`px-4 py-3 align-middle text-moss ${col.cellClass || ''}`}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

