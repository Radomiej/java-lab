import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { AssetCatalog, AnimationCatalog } from '../../shared/lab-game-v2/editor/AssetCatalog.jsx';
import { MotionExamples } from '../../shared/lab-game-v2/editor/MotionExamples.jsx';
afterEach(() => { cleanup(); vi.useRealTimers(); });
it('filters the real asset catalog and uses Java constants', () => {
 render(<AssetCatalog />);expect(screen.getByText('118 / 118 grafik')).toBeInTheDocument();
 fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'SLIME_BLUE' } });
 expect(screen.getByRole('button', { name: /slime-blue — kopiuj Assets.SLIME_BLUE/ })).toBeInTheDocument();
 expect(screen.queryByRole('button', { name: /kopiuj Assets.COIN/ })).not.toBeInTheDocument();
});
it('plays real texture sequences and stops their timer on pause', () => {
 vi.useFakeTimers();render(<AnimationCatalog />);
 const first = screen.getByRole('img', { name: 'Pocisk → trafienie: klatka 1 z 3' });
 act(() => vi.advanceTimersByTime(180));expect(first).toHaveAttribute('aria-label', 'Pocisk → trafienie: klatka 2 z 3');
 fireEvent.click(screen.getByRole('button', { name: 'Zatrzymaj animacje' }));
 act(() => vi.advanceTimersByTime(180));expect(first).toHaveAttribute('aria-label', 'Pocisk → trafienie: klatka 2 z 3');
});
it('runs and cancels a preview sequence coordinating the door, actor and car', () => {
 vi.useFakeTimers();render(<MotionExamples />);
 fireEvent.click(screen.getByRole('button', { name: 'Uruchom sekwencję' }));
 act(() => vi.advanceTimersByTime(100));expect(screen.getByRole('status')).toHaveTextContent('Otwórz drzwi');
 act(() => vi.advanceTimersByTime(600));expect(screen.getByRole('status')).toHaveTextContent('Podejdź i wsiądź');
 fireEvent.click(screen.getByRole('button', { name: 'Anuluj sekwencję' }));
 expect(screen.getByRole('status')).toHaveTextContent('Przerwano');
 act(() => vi.advanceTimersByTime(3000));expect(screen.getByRole('status')).toHaveTextContent('Przerwano');
});
