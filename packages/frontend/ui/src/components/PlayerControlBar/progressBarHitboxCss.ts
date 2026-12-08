export const PROGRESS_RANGE_HITBOX_CSS = `
  .progress-range-hitbox {
    -webkit-appearance: none;
    appearance: none;
    background: transparent;
  }
  .progress-range-hitbox::-webkit-slider-runnable-track {
    height: 28px;
    background: transparent;
    border: none;
  }
  .progress-range-hitbox::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 1px;
    height: 28px;
    border: none;
    background: transparent;
    box-shadow: none;
  }
  .progress-range-hitbox::-moz-range-track {
    height: 28px;
    background: transparent;
    border: none;
  }
  .progress-range-hitbox::-moz-range-thumb {
    width: 1px;
    height: 28px;
    border: none;
    background: transparent;
    box-shadow: none;
  }
`;