import { Component, OnInit, ViewChild, AfterViewInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatChipsModule } from '@angular/material/chips';
import { ToastrService } from 'ngx-toastr';
import { debounceTime, distinctUntilChanged, startWith } from 'rxjs';
import { BookService } from '../../services/book.service';
import { Book } from '../../core/models/book.model';
import { BookModalComponent } from '../book-modal/book-modal.component';
import { ThemeService } from '../../services/theme.service';

// ── Inline Confirm Dialog ──────────────────────────────────────────────────────
@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [MatButtonModule, MatDialogModule, MatIconModule],
  template: `
    <div style="padding:24px 24px 0;display:flex;align-items:center;gap:12px">
      <mat-icon style="color:#f87171;font-size:28px;width:28px;height:28px">warning_amber</mat-icon>
      <h2 mat-dialog-title style="margin:0;color:#e2e8f0;font-size:1.1rem;font-weight:600">Confirm Delete</h2>
    </div>
    <mat-dialog-content style="padding:16px 24px!important;color:#94a3b8">
      Are you sure you want to delete this book? This action cannot be undone.
    </mat-dialog-content>
    <mat-dialog-actions align="end" style="padding:8px 24px 20px!important;gap:10px">
      <button mat-stroked-button [mat-dialog-close]="false">Cancel</button>
      <button mat-flat-button
        style="background:#ef4444!important;color:white!important;border-radius:8px!important;font-weight:600!important"
        [mat-dialog-close]="true">Delete</button>
    </mat-dialog-actions>
  `
})
export class ConfirmDialogComponent { }

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    ReactiveFormsModule,
    MatTableModule,
    MatSortModule,
    MatInputModule,
    MatFormFieldModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatTooltipModule,
    MatChipsModule,
  ],
  template: `
    <div class="dashboard">
      <!-- Header -->
      <div class="dash-header">
        <div class="header-left">
          <span class="header-icon">📚</span>
          <div>
            <h1>BookSync</h1>
            <p class="app-subtitle">Book Management System</p>
            <p class="subtitle">{{ dataSource.data.length }} books in your library</p>
          </div>
        </div>
        <button mat-icon-button class="theme-toggle-btn"
          (click)="themeService.toggle()"
          [matTooltip]="themeService.theme() === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'">
          <mat-icon>{{ themeService.theme() === 'dark' ? 'light_mode' : 'dark_mode' }}</mat-icon>
        </button>
      </div>

      <!-- Search Bar + Add Button -->
      <div class="search-bar-wrap">
        <mat-form-field appearance="outline" class="search-field">
          <mat-icon matPrefix class="search-icon">search</mat-icon>
          <mat-label>Search books…</mat-label>
          <input matInput [formControl]="searchCtrl" />
          @if (searchCtrl.value) {
            <button matSuffix mat-icon-button (click)="searchCtrl.setValue('')">
              <mat-icon>close</mat-icon>
            </button>
          }
        </mat-form-field>

        @if (searchCtrl.value) {
          <mat-chip class="result-chip">{{ dataSource.filteredData.length }} result(s)</mat-chip>
        }

        <button mat-flat-button class="add-btn" (click)="openAdd()">
          <mat-icon>add</mat-icon>
          Add Book
        </button>
      </div>

      <!-- Table -->
      <div class="table-card">
        <table mat-table [dataSource]="dataSource" matSort class="books-table">

          <!-- # Column -->
          <ng-container matColumnDef="id">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>#</th>
            <td mat-cell *matCellDef="let b">{{ b.id }}</td>
          </ng-container>

          <!-- Title Column -->
          <ng-container matColumnDef="title">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Title</th>
            <td mat-cell *matCellDef="let b">
              <div class="title-cell">
                <span class="book-icon">📖</span>
                <span class="title-text">{{ b.title }}</span>
              </div>
            </td>
          </ng-container>

          <!-- Author Column -->
          <ng-container matColumnDef="author">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Author</th>
            <td mat-cell *matCellDef="let b">
              <span class="author-badge">{{ b.author }}</span>
            </td>
          </ng-container>

          <!-- ISBN Column -->
          <ng-container matColumnDef="isbn">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>ISBN</th>
            <td mat-cell *matCellDef="let b">
              <code class="isbn-code">{{ b.isbn }}</code>
            </td>
          </ng-container>

          <!-- Publication Date Column -->
          <ng-container matColumnDef="publicationDate">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Published</th>
            <td mat-cell *matCellDef="let b">
              <span class="date-badge">{{ b.publicationDate | date:'mediumDate' }}</span>
            </td>
          </ng-container>

          <!-- Actions Column -->
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let b">
              <div class="action-buttons">
                <button mat-icon-button class="edit-btn" (click)="openEdit(b)" matTooltip="Edit">
                  <mat-icon>edit</mat-icon>
                </button>
                <button mat-icon-button class="delete-btn" (click)="deleteBook(b)" matTooltip="Delete">
                  <mat-icon>delete_outline</mat-icon>
                </button>
              </div>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns;" class="book-row"></tr>

          <!-- No Data Row -->
          <tr class="mat-row" *matNoDataRow>
            <td class="mat-cell no-data-cell" [attr.colspan]="columns.length">
              <div class="empty-state">
                <span style="font-size:48px">📭</span>
                <p>No books found. {{ searchCtrl.value ? 'Try a different search.' : 'Add your first book!' }}</p>
              </div>
            </td>
          </tr>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .dashboard {
      min-height: 100vh;
      padding: 32px 24px;
      max-width: 1200px;
      margin: 0 auto;
    }

    /* Header */
    .dash-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 28px;
      flex-wrap: wrap;
      gap: 16px;
    }
    .header-left { display: flex; align-items: center; gap: 16px; }
    .header-icon { font-size: 40px; }
    .header-actions { display: flex; align-items: center; gap: 10px; }
    h1 {
      margin: 0;
      font-size: 1.9rem;
      font-weight: 700;
      background: linear-gradient(135deg, #c4b5fd, #e879f9);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .app-subtitle { margin: 2px 0 0; color: var(--text-header); font-size: 0.8rem; font-weight: 500; letter-spacing: 0.04em; text-transform: uppercase; }
    .subtitle { margin: 2px 0 0; color: var(--text-secondary); font-size: 0.8rem; }

    /* Theme toggle */
    .theme-toggle-btn {
      background: var(--toggle-bg) !important;
      color: var(--toggle-color) !important;
      border-radius: 50% !important;
      transition: background 0.2s, transform 0.2s !important;
    }
    .theme-toggle-btn:hover {
      background: var(--toggle-hover) !important;
      transform: rotate(20deg);
    }

    .add-btn {
      background: var(--accent-grad) !important;
      color: white !important;
      border-radius: 10px !important;
      font-weight: 600 !important;
      padding: 0 20px !important;
      height: 44px !important;
      display: flex; align-items: center; gap: 6px;
      box-shadow: 0 4px 20px var(--accent-shadow) !important;
      transition: transform 0.15s, box-shadow 0.15s !important;
    }
    .add-btn:hover {
      transform: translateY(-1px);
      box-shadow: 0 6px 24px var(--accent-shadow-h) !important;
    }

    /* Search + Add row */
    .search-bar-wrap {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 20px;
    }
    .search-field { flex: 1; }
    .search-icon { color: var(--text-secondary); }
    .result-chip {
      background: rgba(124,58,237,0.15) !important;
      color: var(--text-header) !important;
      white-space: nowrap;
    }

    /* Table card */
    .table-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: 16px;
      overflow: hidden;
      backdrop-filter: blur(12px);
      transition: background 0.3s, border-color 0.3s;
    }
    .books-table { width: 100%; background: transparent; }

    /* Cells */
    .title-cell { display: flex; align-items: center; gap: 8px; }
    .title-text { font-weight: 600; color: var(--text-primary) !important; }
    .book-icon { font-size: 16px; }

    .author-badge {
      background: var(--author-bg);
      color: var(--author-color);
      padding: 3px 10px;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 500;
      transition: background 0.3s, color 0.3s;
    }

    .isbn-code {
      background: var(--isbn-bg);
      color: var(--isbn-color);
      padding: 2px 8px;
      border-radius: 6px;
      font-family: 'Courier New', monospace;
      font-size: 0.8rem;
      border: 1px solid var(--isbn-border);
      transition: background 0.3s, color 0.3s;
    }

    .date-badge {
      color: var(--text-secondary);
      font-size: 0.85rem;
    }

    /* Action buttons */
    .action-buttons { display: flex; gap: 4px; }
    .edit-btn { color: #a78bfa !important; }
    .edit-btn:hover { background: rgba(167, 139, 250, 0.15) !important; }
    .delete-btn { color: #f87171 !important; }
    .delete-btn:hover { background: rgba(248, 113, 113, 0.15) !important; }

    /* Empty state */
    .no-data-cell { text-align: center; padding: 60px 20px !important; }
    .empty-state { display: flex; flex-direction: column; align-items: center; gap: 12px; }
    .empty-state p { color: var(--text-muted); font-size: 1rem; margin: 0; }
  `]
})
export class BookListComponent implements OnInit, AfterViewInit {
  @ViewChild(MatSort) sort!: MatSort;

  columns = ['id', 'title', 'author', 'isbn', 'publicationDate', 'actions'];
  dataSource = new MatTableDataSource<Book>([]);
  searchCtrl = new FormControl('');

  constructor(
    private bookService: BookService,
    private dialog: MatDialog,
    private toastr: ToastrService,
    public themeService: ThemeService
  ) { }

  ngOnInit(): void {
    this.bookService.loadAll().subscribe();
    this.bookService.books$.subscribe(books => {
      this.dataSource.data = books;
    });

    this.searchCtrl.valueChanges.pipe(
      startWith(''),
      debounceTime(200),
      distinctUntilChanged()
    ).subscribe(val => {
      this.dataSource.filter = val?.trim().toLowerCase() ?? '';
    });

    this.dataSource.filterPredicate = (book, filter) =>
      book.title.toLowerCase().includes(filter) ||
      book.author.toLowerCase().includes(filter) ||
      book.isbn.includes(filter);
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
  }

  openAdd(): void {
    this.dialog.open(BookModalComponent, { data: {}, width: '520px', panelClass: 'book-dialog' });
  }

  openEdit(book: Book): void {
    this.dialog.open(BookModalComponent, { data: { book }, width: '520px', panelClass: 'book-dialog' });
  }

  deleteBook(book: Book): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      panelClass: 'book-dialog'
    });
    ref.afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.bookService.delete(book.id).subscribe(res => {
        this.toastr.success(res.message, 'Deleted', { timeOut: 3000 });
      });
    });
  }
}
