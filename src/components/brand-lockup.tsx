import Image from "next/image";

const dimensions = {
  mobile: { imageHeight: 24, lineWidth: 68, lineSize: "text-[7px]", tracking: "tracking-[0.45em]" },
  sidebar: { imageHeight: 46, lineWidth: 130, lineSize: "text-[10px]", tracking: "tracking-[0.9em]" },
  signIn: { imageHeight: 48, lineWidth: 142, lineSize: "text-[10px]", tracking: "tracking-[0.85em]" },
} as const;

type BrandLockupProps = {
  size?: keyof typeof dimensions;
  className?: string;
  priority?: boolean;
};

/** Keep the supplied wordmark and OUTBOUND label together as one brand lockup. */
export function BrandLockup({ size = "sidebar", className = "", priority = false }: BrandLockupProps) {
  const preset = dimensions[size];
  return (
    <span className={`inline-flex w-fit flex-col items-center ${className}`}>
      <Image
        src="/reelity-logo.png"
        alt="Reelity"
        width={900}
        height={278}
        priority={priority}
        className="h-auto w-auto object-contain"
        style={{ height: `${preset.imageHeight}px` }}
      />
      <span style={{ width: `${preset.lineWidth}px` }} className={`mt-1 text-center font-medium leading-none text-zinc-400 ${preset.lineSize} ${preset.tracking}`}>
        OUTBOUND
      </span>
    </span>
  );
}
