import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function AdminPagination({ currentPage, totalItems, pageSize = 10, onPageChange }) {
  const totalPages = Math.ceil(totalItems / pageSize);
  if (totalItems === 0 || totalPages <= 1) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    pages.push(i);
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '14px 20px',
        borderTop: '1px solid #ede5d8',
        backgroundColor: '#fcfaf7',
        borderBottomLeftRadius: '14px',
        borderBottomRightRadius: '14px',
        flexWrap: 'wrap',
        gap: '12px'
      }}
    >
      <span style={{ fontSize: '13px', color: '#6b7280' }}>
        Hiển thị <strong>{startItem}</strong> - <strong>{endItem}</strong> trên tổng số <strong>{totalItems}</strong> mục
      </span>

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <button
          type="button"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            border: '1px solid #e2d9cb',
            backgroundColor: currentPage === 1 ? '#f5f2ed' : '#ffffff',
            color: currentPage === 1 ? '#9ca3af' : '#1e3a5f',
            cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
          }}
        >
          <ChevronLeft size={16} />
        </button>

        {pages.map((page) => {
          const isActive = page === currentPage;
          return (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              style={{
                minWidth: '32px',
                height: '32px',
                padding: '0 8px',
                borderRadius: '8px',
                border: isActive ? '1px solid #1e3a5f' : '1px solid #e2d9cb',
                backgroundColor: isActive ? '#1e3a5f' : '#ffffff',
                color: isActive ? '#ffffff' : '#374151',
                fontSize: '13px',
                fontWeight: isActive ? 600 : 500,
                cursor: 'pointer'
              }}
            >
              {page}
            </button>
          );
        })}

        <button
          type="button"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            border: '1px solid #e2d9cb',
            backgroundColor: currentPage === totalPages ? '#f5f2ed' : '#ffffff',
            color: currentPage === totalPages ? '#9ca3af' : '#1e3a5f',
            cursor: currentPage === totalPages ? 'not-allowed' : 'pointer'
          }}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
