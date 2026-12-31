// Node's name for the global object, which convex-test uses too
Object.assign(globalThis, { global: globalThis });

/**
 * Enough of Node's AsyncLocalStorage for convex-test, as long as only one
 * function runs at a time. The test backend makes sure of that.
 */
export class AsyncLocalStorage<T> {
  private store?: T;

  getStore() {
    return this.store;
  }

  exit<R>(callback: () => R): R {
    return this.run(undefined, callback);
  }

  run<R>(store: T | undefined, callback: () => R): R {
    const previous = this.store;
    const restore = () => {
      this.store = previous;
    };
    this.store = store;
    let result: R;
    try {
      result = callback();
    } catch (error) {
      restore();
      throw error;
    }
    if (result instanceof Promise) return result.finally(restore) as R;
    restore();
    return result;
  }
}
