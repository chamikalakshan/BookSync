import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
    const toastr = inject(ToastrService);

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            const msg =
                error.error?.message ||
                error.message ||
                'An unexpected error occurred.';
            toastr.error(msg, 'Error');
            return throwError(() => error);
        })
    );
};
