/** onClick / onConfirm 返回 Promise 时，由按钮自己进入 loading，调用方不必再写转圈。 */
export function armAsyncLoading(result: unknown, setPending: (value: boolean) => void): void {
  if (!result || typeof (result as Promise<unknown>).then !== 'function') return;
  setPending(true);
  void Promise.resolve(result as Promise<unknown>).finally(() => setPending(false));
}
