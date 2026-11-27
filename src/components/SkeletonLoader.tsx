import { useLayoutEffect, useRef } from "preact/hooks";

type SkeletonLoaderProps = {
  width?: string; // CSS value
  height?: string; // CSS value
  borderRadius?: string; // Tailwind CSS param
};

const SkeletonLoader = ({
  width = "100%",
  height = "32px",
  borderRadius = "lg",
}: SkeletonLoaderProps) => {


  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (ref.current) {
      ref.current.style = `width: ${width}; height: ${height};`;
    }
    return () => {

    };
  }, [height, width])

  return (
    <div
      ref={ref}
      className={
        `rounded-${borderRadius} bg-gray-400 animate-pulse`
      }
    />
  );
};

export default SkeletonLoader;
