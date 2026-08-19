from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import SessionLocal
from models.book_model import Book


router = APIRouter(
    prefix="/books",
    tags=["Books"]
)


# Database Session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# GET ALL BOOKS
@router.get("/")
def get_books(db: Session = Depends(get_db)):
    return db.query(Book).all()


# GET BOOK BY ID
@router.get("/{book_id}")
def get_book(book_id: int, db: Session = Depends(get_db)):
    book = db.query(Book).filter(Book.id == book_id).first()

    if not book:
        raise HTTPException(
            status_code=404,
            detail="Book not found"
        )

    return book


# CREATE BOOK
@router.post("/")
def create_book(book_data: dict, db: Session = Depends(get_db)):

    new_book = Book(
        title=book_data["title"],
        author=book_data["author"],
        category=book_data.get("category")
    )

    db.add(new_book)
    db.commit()
    db.refresh(new_book)

    return new_book


# UPDATE BOOK
@router.patch("/{book_id}")
def update_book(
    book_id: int,
    updated_data: dict,
    db: Session = Depends(get_db)
):

    book = db.query(Book).filter(Book.id == book_id).first()

    if not book:
        raise HTTPException(
            status_code=404,
            detail="Book not found"
        )

    if "title" in updated_data:
        book.title = updated_data["title"]

    if "author" in updated_data:
        book.author = updated_data["author"]

    if "category" in updated_data:
        book.category = updated_data["category"]

    db.commit()
    db.refresh(book)

    return book


# DELETE BOOK
@router.delete("/{book_id}")
def delete_book(
    book_id: int,
    db: Session = Depends(get_db)
):

    book = db.query(Book).filter(Book.id == book_id).first()

    if not book:
        raise HTTPException(
            status_code=404,
            detail="Book not found"
        )

    db.delete(book)
    db.commit()

    return {
        "message": "Book deleted successfully"
    }