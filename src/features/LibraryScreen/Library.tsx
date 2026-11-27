import useData from "../../utility/useData";
import { Book } from "./types";

type LibraryProps = {
  libPromise: Promise<Book[]> // Define type!!;
}

export default function Library({ libPromise }: LibraryProps) {

  const library = useData(libPromise)


  return (
    <ul>
      {library().map(book => (
        <li key={book.id}></li>
      ))
      }
    </ul >
  );

}
