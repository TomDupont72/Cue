export class PatchScope {
  private restorers: Array<() => void> = [];

  replace<T extends object, K extends keyof T>(target: T, property: K, replacement: T[K]) {
    const original = Reflect.get(target, property);

    Reflect.set(target, property, replacement);

    this.restorers.push(() => {
      Reflect.set(target, property, original);
    });
  }

  restore() {
    for (const restore of this.restorers.reverse()) {
      restore();
    }

    this.restorers = [];
  }
}
