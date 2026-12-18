import '@testing-library/jest-dom/vitest';

// jsdom has no object URLs and vitest's own version cannot read jsdom Blobs.
URL.createObjectURL = () => 'blob:mock';
URL.revokeObjectURL = () => {};
