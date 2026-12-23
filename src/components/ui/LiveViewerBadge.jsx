import React from 'react';
import { Eye } from 'lucide-react';

/**
 * Compact live viewer indicator pill styled per placement variant.
 */
export function LiveViewerBadge({
  count,
  prefix = '',
  label = '',
  variant = 'hero',
  className = '',
}) {
  return (
    <div
      className={`live-viewer-badge live-viewer-badge--${variant} ${className}`.trim()}
      role="status"
      aria-live="polite"
    >
      <span className="live-viewer-dot" aria-hidden="true" />
      <Eye size={variant === 'studio' ? 12 : 13} className="live-viewer-icon" aria-hidden="true" />
      <span className="live-viewer-text">
        {prefix ? <>{prefix} </> : null}
        <strong>{count}</strong>
        {label ? <> {label}</> : null}
      </span>
    </div>
  );
}
