'use client'

import React from 'react'

export function DataTable({
  columns,
  data,
  onRowClick,
}: {
  columns: { key: string; label: string; render?: (item: any) => React.ReactNode }[]
  data: any[]
  onRowClick?: (item: any) => void
}) {
  return (
    <div style={{
      background: '#0a1628',
      borderRadius: 16,
      border: '1px solid rgba(255,255,255,0.06)',
      overflowX: 'auto',
    }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            {columns.map(col => (
              <th key={col.key} style={{
                padding: '16px 20px',
                fontSize: 12,
                fontWeight: 700,
                color: '#6a8aaa',
                letterSpacing: 1,
              }}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={{ padding: '40px 20px', textAlign: 'center', color: '#4a6a8a' }}>
                No items found.
              </td>
            </tr>
          ) : (
            data.map((row, idx) => (
              <tr
                key={row.id || idx}
                onClick={() => onRowClick && onRowClick(row)}
                style={{
                  borderBottom: '1px solid rgba(255,255,255,0.03)',
                  cursor: onRowClick ? 'pointer' : 'default',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => {
                  if (onRowClick) e.currentTarget.style.background = 'rgba(255,255,255,0.02)'
                }}
                onMouseLeave={e => {
                  if (onRowClick) e.currentTarget.style.background = 'transparent'
                }}
              >
                {columns.map(col => (
                  <td key={col.key} style={{ padding: '16px 20px', fontSize: 14, color: '#e2e8f0' }}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
