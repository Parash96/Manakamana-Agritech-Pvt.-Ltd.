import { forwardRef, useImperativeHandle, useRef } from 'react';

// Hand-drawn root network (viewBox 1440×700). Each path uses pathLength=1 so
// drawing progress maps directly to stroke-dashoffset.
const ROOTS = [
  'M720 0 C716 90 700 150 668 220 C640 282 646 350 610 420 C584 470 590 540 560 610',
  'M720 0 C726 100 744 170 780 240 C810 300 800 380 842 450 C870 500 860 570 900 650',
  'M690 170 C640 200 590 210 540 260 C500 300 450 310 400 360',
  'M760 210 C820 240 880 250 930 300 C970 340 1030 350 1080 400',
  'M640 300 C600 340 560 390 500 410 C450 425 420 470 380 520',
  'M820 330 C860 370 900 420 960 440 C1010 456 1040 500 1080 550',
  'M610 420 C570 450 540 500 470 520',
  'M842 450 C880 480 910 520 980 540',
  'M560 260 C520 230 470 230 430 200',
  'M900 300 C940 270 990 270 1030 240',
  'M720 0 C722 160 716 300 726 460 C732 560 722 640 728 700',
];

const Roots = forwardRef(function Roots({ initial = 0, className = '' }, ref) {
  const groupRef = useRef(null);
  useImperativeHandle(ref, () => ({
    setProgress(p) {
      groupRef.current?.querySelectorAll('path').forEach((el, i) => {
        // Main roots lead, side roots follow slightly later.
        const local = Math.min(1, Math.max(0, (p - (i % 4) * 0.08) / 0.7));
        el.style.strokeDashoffset = String(1 - local);
      });
    },
  }));
  return (
    <svg className={className} viewBox="0 0 1440 700" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false">
      <g ref={groupRef} fill="none" stroke="#C9A27A" strokeLinecap="round" strokeOpacity="0.55">
        {ROOTS.map((d, i) => (
          <path key={i} d={d} pathLength="1" strokeWidth={i < 2 || i === 10 ? 3 : 1.6} strokeDasharray="1" strokeDashoffset={1 - initial} />
        ))}
      </g>
    </svg>
  );
});

export default Roots;
