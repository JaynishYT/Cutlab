jest.mock('./utils/ffmpegBridge', () => ({
  exportVideo: jest.fn().mockResolvedValue(new Blob()),
}));

import { render, screen } from '@testing-library/react';
import App from './App';

test('renders CutLab editor', () => {
  render(<App />);
  expect(screen.getByText(/Cut/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/Import video/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/Seek timeline/i)).toBeInTheDocument();
});
