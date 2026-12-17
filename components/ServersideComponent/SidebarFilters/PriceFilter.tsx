"use client";

import { Range } from "react-range";
import { useState, useEffect } from "react";

interface Props {
  min: number;
  max: number;
  setMin: (val: number) => void;
  setMax: (val: number) => void;
  initialMin: number;
  initialMax: number;
}

const STEP = 1;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const PriceRangeSlider = ({
  min,
  max,
  setMin,
  setMax,
  initialMin,
  initialMax,
}: Props) => {
  // CHANGE 1: convert the strings from the API to real numbers
  const lo = Number(initialMin);
  const hi = Number(initialMax);

  const [values, setValues] = useState<number[]>([
    clamp(Number(min), lo, hi),
    clamp(Number(max), lo, hi),
  ]);

  useEffect(() => {
    const newMin = clamp(Number(min), lo, hi);
    const newMax = clamp(Number(max), lo, hi);
    setValues((prev) =>
      prev[0] !== newMin || prev[1] !== newMax ? [newMin, newMax] : prev,
    );
  }, [min, max, lo, hi]);

  const handleChange = (vals: number[]) => {
    setValues(vals);
    setMin(vals[0]);
    setMax(vals[1]);
  };

  // CHANGE 2: do not render the slider if the range is invalid
  // (this must stay AFTER the hooks above)
  if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo >= hi) return null;

  return (
    <div className="px-3 py-4">
      <div className="flex justify-between text-xs text-gray-700 mb-2 font-semibold">
        <span>₹{values[0]}</span>
        <span>₹{values[1]}</span>
      </div>
      <div className="relative">
        <Range
          values={values}
          step={STEP}
          min={lo} // CHANGE 3: was initialMin
          max={hi} // CHANGE 3: was initialMax
          onChange={handleChange}
          renderTrack={({ props, children }) => {
            const [minVal, maxVal] = values;
            const left = `${((minVal - lo) / (hi - lo)) * 100}%`;
            const right = `${100 - ((maxVal - lo) / (hi - lo)) * 100}%`;

            return (
              <div
                {...props}
                className="w-full h-2 rounded-full bg-purple-200 relative"
              >
                <div
                  className="absolute h-2 bg-[#22365D] rounded-full"
                  style={{ left, right }}
                />
                {children}
              </div>
            );
          }}
          // CHANGE 4: pull `key` out so it is not spread
          renderThumb={({ props }) => {
            const { key, ...rest } = props as typeof props & { key?: string };
            return (
              <div
                key={key}
                {...rest}
                className="w-4 h-4 bg-white rounded-full border-2 border-black shadow-md cursor-pointer"
              />
            );
          }}
        />
      </div>
    </div>
  );
};

export default PriceRangeSlider;
