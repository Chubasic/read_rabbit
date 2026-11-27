type BookProps = {
  image: string;
  title: string;
  progress: number
}

export default function Book({ progress = 0, image, title }: BookProps) {
  return (
    <div class="">
      <img src={image} alt="" />
      <div class="">
        <p>{title}</p>
        <small>{progress}%</small>
      </div>
    </div>
  )
}
