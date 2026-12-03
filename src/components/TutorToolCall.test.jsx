import { afterEach, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import TutorToolCall from '../../shared/lab-game-v2/editor/TutorToolCall.jsx';
afterEach(cleanup);
it('renders invalid provider query arguments without crashing the conversation', () => {
  render(<TutorToolCall call={{ name: 'search_java_docs', status: 'running', input: { query: 123 } }} />);
  expect(screen.getByText('Argumenty')).toBeInTheDocument();
});
it('does not load arbitrary URLs supplied as an image preview', () => {
  render(<TutorToolCall call={{ name: 'capture_game_screenshot', status: 'completed', preview: 'https://example.com/image.jpg' }} />);
  expect(screen.queryByRole('img')).not.toBeInTheDocument();
});
