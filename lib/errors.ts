export class ProductRepositoryError extends Error {
  constructor(message = "The catalogue is temporarily unavailable. Please try again shortly.") {
    super(message);
    this.name = "ProductRepositoryError";
  }
}

export class ProductRepositoryTimeoutError extends ProductRepositoryError {
  constructor() {
    super("The catalogue is temporarily unavailable. Please try again shortly.");
    this.name = "ProductRepositoryTimeoutError";
  }
}

export class AuthenticationError extends Error {
  constructor(message = "Authentication is required.") {
    super(message);
    this.name = "AuthenticationError";
  }
}

export class AuthorizationError extends Error {
  constructor(message = "You are not allowed to perform this action.") {
    super(message);
    this.name = "AuthorizationError";
  }
}

export class BookingConflictError extends Error {
  constructor(message = "This appointment slot is no longer available.") {
    super(message);
    this.name = "BookingConflictError";
  }
}

export class InsufficientStockError extends Error {
  constructor(message = "One of the selected products does not have enough stock.") {
    super(message);
    this.name = "InsufficientStockError";
  }
}

export async function withTimeout<T>(operation: Promise<T>, timeoutMs: number, createError: () => Error): Promise<T> {
  let timeout: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<T>((_, reject) => {
    timeout = setTimeout(() => reject(createError()), timeoutMs);
  });

  try {
    return await Promise.race([operation, timeoutPromise]);
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}
