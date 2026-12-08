export function TreeSelectStyles() {
  return (
    <style>{`
      .xm-tree-select-trigger {
        width: 100%;
        min-width: 0;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 12px;
        font-size: 13px;
        font-weight: 500;
        border-radius: var(--radius-control, 10px);
        border: 1px solid var(--border, #e5e7eb);
        background: var(--bg-input, var(--bg-card, #fff));
        color: var(--text-primary, #1f2937);
        cursor: pointer;
        transition: border-color 0.2s, box-shadow 0.2s;
        outline: none;
        box-sizing: border-box;
      }
      .xm-tree-select-size-sm { height: 32px; font-size: 13px; border-radius: 10px; }
      .xm-tree-select-size-md { height: 40px; font-size: 14px; border-radius: 12px; }
      .xm-tree-select-size-lg { height: 48px; font-size: 15px; border-radius: 14px; }
      .xm-tree-select-trigger:hover:not(.xm-tree-select-disabled) {
        border-color: var(--border-active, var(--border));
        background: var(--bg-hover);
      }
      .xm-tree-select-open {
        border-color: var(--product-brand, #1296DB) !important;
        box-shadow: inset 0 0 0 1px var(--product-brand, #1296DB);
      }
      .xm-tree-select-error {
        border-color: var(--danger, #ef4444) !important;
      }
      .xm-tree-select-disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .xm-tree-select-dropdown {
        width: 100%;
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: var(--radius-control, 8px);
        box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.08), 0 4px 10px -2px rgba(0, 0, 0, 0.03);
        overflow: hidden;
        animation: xm-tree-select-fade-in 0.15s ease-out;
      }
      .xm-tree-select-search-container {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 6px 10px;
        background: #f8fafc;
        border-bottom: 1px solid #f1f5f9;
        box-sizing: border-box;
      }
      .xm-tree-select-search-input {
        flex: 1;
        min-width: 0;
        border: none;
        background: transparent;
        font-size: 12px;
        color: var(--text-primary);
        outline: none;
        padding: 2px 0;
      }
      .xm-tree-select-search-input::placeholder {
        color: var(--text-muted);
      }
      @keyframes xm-tree-select-fade-in {
        from { opacity: 0; transform: translateY(-4px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .xm-tree-select-scroll::-webkit-scrollbar {
        width: 6px;
      }
      .xm-tree-select-scroll::-webkit-scrollbar-thumb {
        background: var(--border);
        border-radius: 3px;
      }
    `}</style>
  )
}
