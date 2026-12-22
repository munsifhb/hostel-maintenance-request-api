import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';


@Catch()
export class HttpExceptionFilter implements ExceptionFilter {

  private readonly logger = new Logger(HttpExceptionFilter.name);
  
catch(exception: unknown, host: ArgumentsHost) {
  const ctx = host.switchToHttp();
  let status = HttpStatus.INTERNAL_SERVER_ERROR;
  let message: string | string[] = 'Internal server error';

  const response = ctx.getResponse();
  const request = ctx.getRequest();



 if (exception instanceof HttpException) {
  status = exception.getStatus();
  const errorResponse = exception.getResponse();


if (typeof errorResponse === 'string') {
  message = errorResponse;
}else if (
  typeof errorResponse === 'object' &&
  errorResponse !== null &&
  'message' in errorResponse
) {
  if (typeof errorResponse.message === 'string') {
    message = errorResponse.message;
  } else if (Array.isArray(errorResponse.message)) {
    message = errorResponse.message;
  }else {
  message = 'An error occurred';
}
} else {
  message = 'An error occurred';
}


}

if (status >= 500) {
  if (exception instanceof Error) {
    this.logger.error(exception.message, exception.stack);
  } else {
    this.logger.error(String(exception));
  }
}

response.status(status).json({
  success : false,
  statusCode: status,
  message,
  timestamp: new Date().toISOString(),
  path: request.url,
});
}




}