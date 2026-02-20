using BookApi.Models;

namespace BookApi.Services;

public static class BookStore
{
    private static readonly object _lock = new();
    private static int _idCounter = 5;

    private static readonly List<Book> _books = new()
    {
        new Book { Id = 1, Title = "Clean Code", Author = "Robert C. Martin", Isbn = "9780132350884", PublicationDate = new DateOnly(2008, 8, 1) },
        new Book { Id = 2, Title = "The Pragmatic Programmer", Author = "David Thomas", Isbn = "9780135957059", PublicationDate = new DateOnly(2019, 9, 13) },
        new Book { Id = 3, Title = "Design Patterns", Author = "Gang of Four", Isbn = "9780201633610", PublicationDate = new DateOnly(1994, 10, 21) },
        new Book { Id = 4, Title = "Domain-Driven Design", Author = "Eric Evans", Isbn = "9780321125217", PublicationDate = new DateOnly(2003, 8, 30) },
        new Book { Id = 5, Title = "Refactoring", Author = "Martin Fowler", Isbn = "9780134757599", PublicationDate = new DateOnly(2018, 11, 20) },
    };

    public static List<Book> GetAll()
    {
        lock (_lock)
            return _books.ToList();
    }

    public static Book? GetById(int id)
    {
        lock (_lock)
            return _books.FirstOrDefault(b => b.Id == id);
    }

    public static Book Add(Book book)
    {
        lock (_lock)
        {
            book.Id = ++_idCounter;
            _books.Add(book);
            return book;
        }
    }

    public static Book? Update(int id, Book updated)
    {
        lock (_lock)
        {
            var existing = _books.FirstOrDefault(b => b.Id == id);
            if (existing is null) return null;
            existing.Title = updated.Title;
            existing.Author = updated.Author;
            existing.Isbn = updated.Isbn;
            existing.PublicationDate = updated.PublicationDate;
            return existing;
        }
    }

    public static bool Delete(int id)
    {
        lock (_lock)
        {
            var book = _books.FirstOrDefault(b => b.Id == id);
            if (book is null) return false;
            _books.Remove(book);
            return true;
        }
    }
}
