import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { ToastrService } from 'ngx-toastr';
import { BookService } from '../../services/book.service';
import { Book } from '../../core/models/book.model';

export interface BookModalData {
    book?: Book;
}

@Component({
    selector: 'app-book-modal',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        MatDatepickerModule,
        MatNativeDateModule,
    ],
    template: `
    <div class="modal-container">
      <div class="modal-header">
        <mat-icon class="header-icon">{{ isEdit ? 'edit' : 'auto_stories' }}</mat-icon>
        <h2 mat-dialog-title>{{ isEdit ? 'Edit Book' : 'Add New Book' }}</h2>
        <button mat-icon-button class="close-btn" (click)="dialogRef.close()">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <mat-dialog-content>
        <form [formGroup]="form" class="book-form">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Title</mat-label>
            <mat-icon matPrefix>title</mat-icon>
            <input matInput formControlName="title" placeholder="Enter book title" />
            @if (form.get('title')?.invalid && form.get('title')?.touched) {
              <mat-error>Title is required (max 200 chars)</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Author</mat-label>
            <mat-icon matPrefix>person</mat-icon>
            <input matInput formControlName="author" placeholder="Enter author name" />
            @if (form.get('author')?.invalid && form.get('author')?.touched) {
              <mat-error>Author is required (max 100 chars)</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>ISBN (13 digits)</mat-label>
            <mat-icon matPrefix>qr_code</mat-icon>
            <input matInput formControlName="isbn" placeholder="e.g. 9780132350884" maxlength="13" />
            @if (form.get('isbn')?.invalid && form.get('isbn')?.touched) {
              <mat-error>ISBN must be exactly 13 digits</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Publication Date</mat-label>
            <mat-icon matPrefix>calendar_month</mat-icon>
            <input matInput [matDatepicker]="picker" formControlName="publicationDate" placeholder="Choose a date" readonly />
            <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
            <mat-datepicker #picker></mat-datepicker>
            @if (form.get('publicationDate')?.invalid && form.get('publicationDate')?.touched) {
              <mat-error>Publication date is required</mat-error>
            }
          </mat-form-field>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-stroked-button (click)="dialogRef.close()">Cancel</button>
        <button mat-flat-button class="save-btn" (click)="submit()" [disabled]="form.invalid">
          <mat-icon>{{ isEdit ? 'save' : 'add_circle' }}</mat-icon>
          {{ isEdit ? 'Save Changes' : 'Add Book' }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
    styles: [`
    .modal-container { padding: 0; }

    .modal-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px 24px 0;
    }
    .modal-header h2 {
      margin: 0;
      flex: 1;
      font-size: 1.25rem;
      font-weight: 600;
      color: #e2e8f0;
    }
    .header-icon { color: #a78bfa; font-size: 28px; width: 28px; height: 28px; }
    .close-btn { color: #94a3b8; }

    mat-dialog-content { padding: 16px 24px !important; }
    .book-form { display: flex; flex-direction: column; gap: 4px; min-width: 420px; }
    .full-width { width: 100%; }

    mat-dialog-actions {
      padding: 8px 24px 20px !important;
      gap: 12px;
    }
    .save-btn {
      background: linear-gradient(135deg, #7c3aed, #a855f7) !important;
      color: white !important;
      border-radius: 8px !important;
      font-weight: 600 !important;
      display: flex; align-items: center; gap: 6px;
    }
  `]
})
export class BookModalComponent implements OnInit {
    form!: FormGroup;
    isEdit = false;

    constructor(
        private fb: FormBuilder,
        private bookService: BookService,
        private toastr: ToastrService,
        public dialogRef: MatDialogRef<BookModalComponent>,
        @Inject(MAT_DIALOG_DATA) public data: BookModalData
    ) { }

    ngOnInit(): void {
        this.isEdit = !!this.data?.book;
        const book = this.data?.book;

        this.form = this.fb.group({
            title: [book?.title ?? '', [Validators.required, Validators.maxLength(200)]],
            author: [book?.author ?? '', [Validators.required, Validators.maxLength(100)]],
            isbn: [book?.isbn ?? '', [Validators.required, Validators.pattern(/^\d{13}$/)]],
            publicationDate: [book?.publicationDate ? new Date(book.publicationDate) : null, Validators.required],
        });
    }

    submit(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        const raw = this.form.value;
        const date: Date = raw.publicationDate;
        const payload = {
            ...raw,
            publicationDate: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
        };

        if (this.isEdit) {
            this.bookService.update(this.data.book!.id, payload).subscribe({
                next: res => {
                    this.toastr.success(res.message, 'Updated');
                    this.dialogRef.close(true);
                }
            });
        } else {
            this.bookService.create(payload).subscribe({
                next: res => {
                    this.toastr.success(res.message, 'Added');
                    this.dialogRef.close(true);
                }
            });
        }
    }
}
