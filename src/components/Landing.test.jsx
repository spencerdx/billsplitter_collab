import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import Landing from './Landing';

// Mock the billService
vi.mock('../services/billService', () => ({
  createBill: vi.fn(),
}));

import { createBill } from '../services/billService';

describe('Landing', () => {
  const mockOnBillCreated = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render the landing page', () => {
    render(<Landing onBillCreated={mockOnBillCreated} />);

    expect(screen.getByText('Split')).toBeInTheDocument();
    expect(screen.getByText(/Frictionless bill splitting/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create New Bill' })).toBeInTheDocument();
  });

  it('should render the emoji logo', () => {
    render(<Landing onBillCreated={mockOnBillCreated} />);

    expect(screen.getByText('💸')).toBeInTheDocument();
  });

  it('should call createBill when button is clicked', async () => {
    createBill.mockResolvedValueOnce({ id: 'newbill123' });

    render(<Landing onBillCreated={mockOnBillCreated} />);

    const button = screen.getByRole('button', { name: 'Create New Bill' });
    fireEvent.click(button);

    await waitFor(() => {
      expect(createBill).toHaveBeenCalledTimes(1);
    });
  });

  it('should call onBillCreated with the new bill ID on success', async () => {
    createBill.mockResolvedValueOnce({ id: 'newbill123' });

    render(<Landing onBillCreated={mockOnBillCreated} />);

    const button = screen.getByRole('button', { name: 'Create New Bill' });
    fireEvent.click(button);

    await waitFor(() => {
      expect(mockOnBillCreated).toHaveBeenCalledWith('newbill123');
    });
  });

  it('should show loading state while creating bill', async () => {
    // Delay the promise to observe loading state
    let resolvePromise;
    createBill.mockImplementationOnce(
      () => new Promise((resolve) => {
        resolvePromise = resolve;
      })
    );

    render(<Landing onBillCreated={mockOnBillCreated} />);

    const button = screen.getByRole('button', { name: 'Create New Bill' });
    fireEvent.click(button);

    expect(screen.getByRole('button', { name: 'Creating...' })).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeDisabled();

    // Resolve the promise
    await act(async () => {
      resolvePromise({ id: 'bill123' });
    });

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Create New Bill' })).toBeInTheDocument();
    });
  });

  it('should handle error when creating bill fails', async () => {
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    
    createBill.mockRejectedValueOnce(new Error('Network error'));

    render(<Landing onBillCreated={mockOnBillCreated} />);

    const button = screen.getByRole('button', { name: 'Create New Bill' });
    fireEvent.click(button);

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith('Failed to create bill. Please try again.');
    });

    expect(mockOnBillCreated).not.toHaveBeenCalled();

    alertSpy.mockRestore();
    consoleSpy.mockRestore();
  });

  it('should restore button state after error', async () => {
    vi.spyOn(window, 'alert').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    
    createBill.mockRejectedValueOnce(new Error('Network error'));

    render(<Landing onBillCreated={mockOnBillCreated} />);

    const button = screen.getByRole('button', { name: 'Create New Bill' });
    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Create New Bill' })).toBeEnabled();
    });
  });
});

