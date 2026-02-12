class SeededRandom {
  constructor(seed) {
    this._state = seed >>> 0;
  }

  // LCG parameters (Numerical Recipes)
  _next() {
    this._state = (this._state * 1664525 + 1013904223) >>> 0;
    return this._state;
  }

  /** Returns a float in [0, 1) */
  random() {
    return this._next() / 0x100000000;
  }

  /** Returns a float in [min, max) */
  uniform(min, max) {
    return min + this.random() * (max - min);
  }

  /** Returns a normally distributed float (Box-Muller transform) */
  normal(mean = 0, stdDev = 1) {
    const u1 = this.random() || 1e-10;
    const u2 = this.random();
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return mean + z * stdDev;
  }
}

module.exports = SeededRandom;
