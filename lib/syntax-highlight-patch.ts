/**
 * Global patch to prevent syntax highlighting errors
 * 
 * This file intercepts and prevents errors from libraries trying to load
 * invalid language modules (like 'ba', 'b', 'bas' instead of 'bash').
 * 
 * It should be imported at the root of the app (_layout.tsx) to ensure
 * it runs before any other code.
 */

if (typeof window !== 'undefined') {
  // Store original console.error to avoid infinite loops
  const originalError = console.error;

  // Intercept console.error to suppress syntax highlighting errors
  console.error = (...args: any[]) => {
    const errorMessage = args[0]?.toString() || '';
    
    // Suppress "Could not find the language" errors
    if (
      errorMessage.includes('Could not find the language') ||
      errorMessage.includes('did you forget to load/include a language module')
    ) {
      // Silently ignore these errors
      return;
    }
    
    // Pass through all other errors
    originalError.apply(console, args);
  };

  // Patch window.onerror to catch unhandled errors
  const originalOnError = window.onerror;
  window.onerror = (message, source, lineno, colno, error) => {
    const errorMessage = message?.toString() || '';
    
    // Suppress syntax highlighting errors
    if (
      errorMessage.includes('Could not find the language') ||
      errorMessage.includes('language module')
    ) {
      return true; // Prevent default error handling
    }
    
    // Pass through to original handler
    if (originalOnError) {
      return originalOnError(message, source, lineno, colno, error);
    }
    
    return false;
  };

  // Create a global stub for common syntax highlighting libraries
  // This prevents errors if they try to register languages
  const createLanguageStub = () => ({
    register: () => {},
    registerLanguage: () => {},
    getLanguage: () => null,
    highlight: (code: string) => ({ value: code }),
    highlightAuto: (code: string) => ({ value: code, language: 'plaintext' }),
  });

  // Stub for highlight.js
  if (!(window as any).hljs) {
    (window as any).hljs = createLanguageStub();
  }

  // Stub for Prism
  if (!(window as any).Prism) {
    (window as any).Prism = {
      ...createLanguageStub(),
      languages: {},
      highlightElement: () => {},
      highlightAll: () => {},
    };
  }
}

export {};
