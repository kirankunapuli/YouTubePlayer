import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
// eslint-disable-next-line no-unused-vars -- JSX test files use the classic runtime
import React from 'react';
import { AppProvider } from '../context/AppContext';
import Player from './Player';

describe('Player proxy recovery', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('yotp-stream-proxy', 'true');
    window.history.replaceState(null, '', '/?v=abc12345678');
  });

  it('reloads the video on retry and offers direct playback after an error', () => {
    const { container } = render(<AppProvider><Player /></AppProvider>);
    const firstVideo = container.querySelector('video');
    fireEvent.error(firstVideo);
    expect(screen.getByRole('alert').textContent).toContain('proxy mode');

    fireEvent.click(screen.getByRole('button', { name: 'Retry proxy' }));
    const retriedVideo = container.querySelector('video');
    expect(retriedVideo).not.toBe(firstVideo);
    expect(retriedVideo.getAttribute('src')).toBe('/api/stream?id=abc12345678');

    fireEvent.error(retriedVideo);
    fireEvent.click(screen.getByRole('button', { name: 'Use direct mode' }));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByTitle('YouTube video player').getAttribute('src')).toContain('/embed/abc12345678');
  });
});
