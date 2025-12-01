import { describe, it, expect } from 'vitest';
import { App } from './app';

describe('App', () => {
  it('should be defined', () => {
    expect(App).toBeDefined();
  });

  it('should be a class', () => {
    expect(typeof App).toBe('function');
  });

  it('should have ngOnInit method', () => {
    expect(App.prototype.ngOnInit).toBeDefined();
  });

  it('should have onSplashComplete method', () => {
    expect(App.prototype.onSplashComplete).toBeDefined();
  });
});
