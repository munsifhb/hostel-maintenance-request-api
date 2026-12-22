import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';

import { finalize, Observable } from 'rxjs';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {

    private readonly logger = new Logger(LoggingInterceptor.name);

    intercept(context: ExecutionContext, next: CallHandler): Observable<any>  {
        const request = context.switchToHttp().getRequest();

        const startTime = performance.now();

        const  method = request.method;
        const url = request.url;

        
  return next.handle().pipe(
  finalize(() => {
    const endTime = performance.now();
    const duration = endTime - startTime;

    this.logger.log(
      `${method} ${url} - ${duration.toFixed(2)}ms`,
    );
  }),
);

        
    }

}