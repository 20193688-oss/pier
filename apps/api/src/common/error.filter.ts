import {
  Catch,
  HttpException,
  Logger,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { ApiError, ErrorCode, type ErrorBody } from '@/common/api-error';
import { ChainCallReverted } from '@/chain/chain-client.service';

const HTTP_CODES: Record<number, ErrorCode> = {
  400: ErrorCode.ValidationFailed,
  401: ErrorCode.Unauthorized,
  403: ErrorCode.Forbidden,
  404: ErrorCode.NotFound,
  409: ErrorCode.Conflict,
  413: ErrorCode.ValidationFailed,
  429: ErrorCode.RateLimited,
};

/**
 * Every error leaves in one shape, `{ error: { code, message, details? } }`.
 * An `ApiError` is answered as it is; Nest's own exceptions (an unknown route,
 * a body too large, malformed JSON) get their status and a matching code; a
 * transaction the network's simulation refused, which no route turned into its
 * own error, says so (`chainRefusal`); anything else is a 500 that says nothing
 * about the inside.
 */
@Catch()
export class ErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger('Errors');

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const res = http.getResponse<Response>();
    const req = http.getRequest<Request>();
    let status: number;
    let body: ErrorBody;
    if (exception instanceof ApiError) {
      status = exception.status;
      body = exception.body();
      if (exception.retryAfterSeconds)
        res.setHeader('Retry-After', String(exception.retryAfterSeconds));
      if (exception.operatorDetail) {
        this.logger.error(`${req.method} ${req.path}: ${exception.operatorDetail}`);
      }
    } else if (exception instanceof ChainCallReverted) {
      const refused = chainRefusal(exception);
      status = refused.status;
      body = refused.body();
      this.logger.warn(`${req.method} ${req.path}: ${exception.message}: ${exception.detail}`);
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const code =
        HTTP_CODES[status] ?? (status >= 500 ? ErrorCode.Internal : ErrorCode.ValidationFailed);
      const message =
        status === 404
          ? `No route ${req.method} ${req.path}.`
          : status >= 500
            ? 'Something went wrong on our side.'
            : exception.message;
      body = { error: { code, message } };
    } else {
      status = 500;
      body = { error: { code: ErrorCode.Internal, message: 'Something went wrong on our side.' } };
      const err = exception as Error;
      this.logger.error(`${req.method} ${req.path}: ${err?.stack ?? String(exception)}`);
    }
    if (!res.headersSent) res.status(status).json(body);
  }
}

/**
 * A transaction the network would refuse, as the person can act on it: a wallet without that much
 * of the token (or without the token's trustline) is `insufficient_balance`, an account the
 * network does not have is `account_missing`, anything else the contract or token refused is
 * `invalid_state` naming the refusal. Nothing was signed or sent.
 */
export function chainRefusal(err: ChainCallReverted): ApiError {
  switch (err.contractError) {
    case 'TokenBalance':
    case 'TokenTrustlineMissing':
      return ApiError.badRequest(
        ErrorCode.InsufficientBalance,
        'The wallet does not hold that much of this token. Nothing was signed.',
      );
    case 'TokenAccountMissing':
      return ApiError.badRequest(
        ErrorCode.AccountMissing,
        'The wallet is not active on this network yet. Nothing was signed.',
      );
    default:
      return ApiError.conflict(
        ErrorCode.InvalidState,
        `The network refused this transaction${err.contractError ? ` (${err.contractError})` : ''}. Nothing was signed.`,
      );
  }
}
