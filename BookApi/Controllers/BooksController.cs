using BookApi.Models;
using BookApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace BookApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BooksController : ControllerBase
{
    // GET /api/books?search=&sortBy=title&desc=false
    [HttpGet]
    public ActionResult<ServiceResponse<IEnumerable<Book>>> GetAll(
        [FromQuery] string? search,
        [FromQuery] string? sortBy,
        [FromQuery] bool desc = false)
    {
        var books = BookStore.GetAll();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.ToLower();
            books = books.Where(b =>
                b.Title.ToLower().Contains(term) ||
                b.Author.ToLower().Contains(term) ||
                b.Isbn.Contains(term)).ToList();
        }

        books = sortBy?.ToLower() switch
        {
            "author" => desc ? books.OrderByDescending(b => b.Author).ToList() : books.OrderBy(b => b.Author).ToList(),
            "isbn"   => desc ? books.OrderByDescending(b => b.Isbn).ToList()   : books.OrderBy(b => b.Isbn).ToList(),
            "publicationdate" => desc ? books.OrderByDescending(b => b.PublicationDate).ToList() : books.OrderBy(b => b.PublicationDate).ToList(),
            _        => desc ? books.OrderByDescending(b => b.Title).ToList()   : books.OrderBy(b => b.Title).ToList(),
        };

        return Ok(ServiceResponse<IEnumerable<Book>>.Ok(books));
    }

    // GET /api/books/{id}
    [HttpGet("{id:int}")]
    public ActionResult<ServiceResponse<Book>> GetById(int id)
    {
        var book = BookStore.GetById(id);
        if (book is null)
            return NotFound(ServiceResponse<Book>.Fail($"Book with ID {id} not found."));

        return Ok(ServiceResponse<Book>.Ok(book));
    }

    // POST /api/books
    [HttpPost]
    public ActionResult<ServiceResponse<Book>> Create([FromBody] Book book)
    {
        if (!ModelState.IsValid)
        {
            var errors = ModelState.Values
                .SelectMany(v => v.Errors)
                .Select(e => e.ErrorMessage);
            return BadRequest(ServiceResponse<Book>.Fail(string.Join(" | ", errors)));
        }

        var created = BookStore.Add(book);
        return CreatedAtAction(nameof(GetById), new { id = created.Id },
            ServiceResponse<Book>.Ok(created, "Book created successfully."));
    }

    // PUT /api/books/{id}
    [HttpPut("{id:int}")]
    public ActionResult<ServiceResponse<Book>> Update(int id, [FromBody] Book book)
    {
        if (!ModelState.IsValid)
        {
            var errors = ModelState.Values
                .SelectMany(v => v.Errors)
                .Select(e => e.ErrorMessage);
            return BadRequest(ServiceResponse<Book>.Fail(string.Join(" | ", errors)));
        }

        var updated = BookStore.Update(id, book);
        if (updated is null)
            return NotFound(ServiceResponse<Book>.Fail($"Book with ID {id} not found."));

        return Ok(ServiceResponse<Book>.Ok(updated, "Book updated successfully."));
    }

    // DELETE /api/books/{id}
    [HttpDelete("{id:int}")]
    public ActionResult<ServiceResponse<object>> Delete(int id)
    {
        var deleted = BookStore.Delete(id);
        if (!deleted)
            return NotFound(ServiceResponse<object>.Fail($"Book with ID {id} not found."));

        return Ok(ServiceResponse<object>.Ok(null!, "Book deleted successfully."));
    }
}
