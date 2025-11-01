import { NextResponse } from 'next/server';

export interface ApiError {
  code: string;
  message: string;
  details?: any;
}

export interface ApiResponse<T = any> {
  data?: T;
  error?: ApiError;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
  };
}

export function successResponse<T>(data: T, headers?: Record<string, string>, meta?: ApiResponse['meta']): NextResponse {
  const response = NextResponse.json({ data, meta } as ApiResponse<T>);

  if (headers) {
    Object.entries(headers).forEach(([key, value]) => {
      response.headers.set(key, value);
    });
  }

  return response;
}

export function errorResponse(code: string, message: string, status: number = 400, headers?: Record<string, string>, details?: any): NextResponse {
  const response = NextResponse.json(
    { error: { code, message, details } } as ApiResponse,
    { status }
  );

  if (headers) {
    Object.entries(headers).forEach(([key, value]) => {
      response.headers.set(key, value);
    });
  }

  return response;
}

export function validationError(errors: any): NextResponse {
  return errorResponse('VALIDATION_ERROR', 'Validation failed', 400, errors);
}

export function notFoundError(resource: string = 'Resource'): NextResponse {
  return errorResponse('NOT_FOUND', `${resource} not found`, 404);
}

export function unauthorizedError(message: string = 'Authentication required'): NextResponse {
  return errorResponse('UNAUTHORIZED', message, 401);
}

export function forbiddenError(message: string = 'Insufficient permissions'): NextResponse {
  return errorResponse('FORBIDDEN', message, 403);
}

export function serverError(message: string = 'Internal server error'): NextResponse {
  return errorResponse('INTERNAL_ERROR', message, 500);
}
