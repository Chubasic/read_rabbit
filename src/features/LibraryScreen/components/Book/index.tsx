type BookProps = {
  image?: string;
  title: string;
  path: string;
  id: string;
  progress?: number
}

export default function Book({ progress = 0, image, title, id }: BookProps) {
  const altText = "No image :(";
  console.log(typeof image)
  return (
    <a href={`read/${id}`}>
      <div class="flex h-56 w-full flex-col overflow-hidden rounded-4xl p-2 backdrop-blur-2xl dark:bg-surface-dark/45 light:bg-surface-dark/15 shadow-[inset_2px_1px_6px_var(--accent)]">
        {image ? (
          <img src={image} alt={altText} class="h-2/3 w-full rounded-3xl object-cover border-none" />
        ) : (
          <div class="flex h-2/3 w-full items-center justify-center rounded-3xl border border-white">
            <span class="opacity-60">{altText}</span>
          </div>
        )}
        <div class="flex h-1/3 flex-col justify-center gap-1 px-2">
          <p class="truncate text-lg">{title}</p>
          <small class="text-sm opacity-60">{progress}%</small>
        </div>
      </div>
    </a>
  )
}
