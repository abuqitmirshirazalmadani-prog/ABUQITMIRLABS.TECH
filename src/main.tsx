import './index.css';
import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { initPerformanceMonitoring } from './utils/performanceMonitor.ts';

// Guard React 19 DOM operations (e.g., Hoistable <head> tags & Helmet nodes) against NotFoundError during route transitions
if (typeof window !== 'undefined' && typeof Node !== 'undefined') {
  const originalRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(child: T): T {
    if (child && child.parentNode !== this) {
      return child;
    }
    return originalRemoveChild.call(this, child) as T;
  };

  const originalInsertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(
    newNode: T,
    referenceNode: Node | null
  ): T {
    if (referenceNode && referenceNode.parentNode !== this) {
      return this.appendChild(newNode) as T;
    }
    return originalInsertBefore.call(this, newNode, referenceNode) as T;
  };
}

// Suppress benign AbortError rejections caused by cancelled in-flight fetches or StrictMode/route unmounts
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    const reason: any = event.reason;
    const isAbort =
      reason?.name === 'AbortError' ||
      (typeof reason?.message === 'string' && /^AbortError\b|signal is aborted/i.test(reason.message));
    if (isAbort) {
      event.preventDefault();
    }
  });
}

// Initialize Core Web Vitals performance tracking & local storage audit logger
initPerformanceMonitoring();

const container = document.getElementById('root')!;

if (container) {
  // Always use createRoot — never hydrateRoot.
  container.innerHTML = '';

  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
