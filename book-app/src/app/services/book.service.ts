import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Book, BookPayload } from '../core/models/book.model';
import { ServiceResponse } from '../core/models/service-response.model';

@Injectable({ providedIn: 'root' })
export class BookService {
    private readonly api = 'http://localhost:5030/api/books';

    private _books$ = new BehaviorSubject<Book[]>([]);
    readonly books$ = this._books$.asObservable();

    constructor(private http: HttpClient) { }

    loadAll(): Observable<ServiceResponse<Book[]>> {
        return this.http.get<ServiceResponse<Book[]>>(this.api).pipe(
            tap(res => this._books$.next(res.data ?? []))
        );
    }

    create(payload: BookPayload): Observable<ServiceResponse<Book>> {
        return this.http.post<ServiceResponse<Book>>(this.api, payload).pipe(
            tap(res => {
                if (res.success && res.data) {
                    this._books$.next([...this._books$.value, res.data]);
                }
            })
        );
    }

    update(id: number, payload: BookPayload): Observable<ServiceResponse<Book>> {
        return this.http.put<ServiceResponse<Book>>(`${this.api}/${id}`, payload).pipe(
            tap(res => {
                if (res.success && res.data) {
                    const updated = this._books$.value.map(b => b.id === id ? res.data : b);
                    this._books$.next(updated);
                }
            })
        );
    }

    delete(id: number): Observable<ServiceResponse<null>> {
        return this.http.delete<ServiceResponse<null>>(`${this.api}/${id}`).pipe(
            tap(res => {
                if (res.success) {
                    this._books$.next(this._books$.value.filter(b => b.id !== id));
                }
            })
        );
    }
}
