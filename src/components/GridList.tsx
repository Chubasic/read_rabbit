import { ComponentChildren, toChildArray } from "preact"

type Props = {
  children: ComponentChildren
}

// masonry grid
export default function GridList({ children }: Props) {
  return (
    <ul className="columns-2 gap-4 p-4 md:columns-3 lg:columns-4 xl:columns-5">
      {toChildArray(children).map((child, index) => (
        <li key={index} className="mb-4 break-inside-avoid">
          {child}
        </li>
      ))}
    </ul>
  )
}
