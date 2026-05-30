import Link from "next/link";
import React from "react";
import BookCover from "./BookCover";

const BookCard = ({
  id,
  title,
  genre,
  coverUrl,
  coverColor,
  isLoanedBook = false,
}: Book & {
  isLoanedBook?: boolean;
}) => {
  return (
    <Link href={`/books/${id}`}>
      <BookCover coverColor={coverColor} coverUrl={coverUrl} />
    </Link>
  );
};

export default BookCard;
