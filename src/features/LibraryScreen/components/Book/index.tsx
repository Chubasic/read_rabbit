type BookProps = {
  image: string;
  title: string;
  path: string;
  id: string;
  progress?: number
}

export default function Book({ progress = 0, image, title, id }: BookProps) {
  return (
    <a href={`read/${id}`}><div class="">
      <img src={image} alt="" />
      <div class="">
        <p>{title}</p>
        <small>{progress}%</small>
      </div>
    </div></a>
  )
}
