import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ParticipantsList from './ParticipantsList';

describe('ParticipantsList', () => {
  const defaultProps = {
    participants: [],
    balances: {},
    onAdd: vi.fn(),
    onRemove: vi.fn(),
    onUpdatePayment: vi.fn(),
    currentUser: null,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render the heading', () => {
    render(<ParticipantsList {...defaultProps} />);

    expect(screen.getByText('Participants')).toBeInTheDocument();
  });

  it('should show empty state when no participants', () => {
    render(<ParticipantsList {...defaultProps} />);

    expect(screen.getByText('No participants yet. Add someone above!')).toBeInTheDocument();
  });

  it('should render the add participant input', () => {
    render(<ParticipantsList {...defaultProps} />);

    expect(screen.getByPlaceholderText('Add person...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '+ Add' })).toBeInTheDocument();
  });

  it('should call onAdd when adding a participant', () => {
    render(<ParticipantsList {...defaultProps} />);

    const input = screen.getByPlaceholderText('Add person...');
    fireEvent.change(input, { target: { value: 'Alice' } });
    fireEvent.click(screen.getByRole('button', { name: '+ Add' }));

    expect(defaultProps.onAdd).toHaveBeenCalledWith('Alice');
  });

  it('should call onAdd when pressing Enter', () => {
    render(<ParticipantsList {...defaultProps} />);

    const input = screen.getByPlaceholderText('Add person...');
    fireEvent.change(input, { target: { value: 'Bob' } });
    fireEvent.keyPress(input, { key: 'Enter', code: 'Enter', charCode: 13 });

    expect(defaultProps.onAdd).toHaveBeenCalledWith('Bob');
  });

  it('should clear input after adding participant', () => {
    render(<ParticipantsList {...defaultProps} />);

    const input = screen.getByPlaceholderText('Add person...');
    fireEvent.change(input, { target: { value: 'Charlie' } });
    fireEvent.click(screen.getByRole('button', { name: '+ Add' }));

    expect(input).toHaveValue('');
  });

  it('should not call onAdd for empty names', () => {
    render(<ParticipantsList {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: '+ Add' }));

    expect(defaultProps.onAdd).not.toHaveBeenCalled();
  });

  it('should trim whitespace from names', () => {
    render(<ParticipantsList {...defaultProps} />);

    const input = screen.getByPlaceholderText('Add person...');
    fireEvent.change(input, { target: { value: '  Alice  ' } });
    fireEvent.click(screen.getByRole('button', { name: '+ Add' }));

    expect(defaultProps.onAdd).toHaveBeenCalledWith('Alice');
  });

  describe('with participants', () => {
    const participantsProps = {
      ...defaultProps,
      participants: ['Alice', 'Bob'],
      balances: {
        Alice: { owes: 50, paid: 60, balance: 10 },
        Bob: { owes: 30, paid: 20, balance: -10 },
      },
    };

    it('should render participant names', () => {
      render(<ParticipantsList {...participantsProps} />);

      expect(screen.getByText('Alice')).toBeInTheDocument();
      expect(screen.getByText('Bob')).toBeInTheDocument();
    });

    it('should show owes amount for each participant', () => {
      render(<ParticipantsList {...participantsProps} />);

      expect(screen.getByText('Owes: R50.00')).toBeInTheDocument();
      expect(screen.getByText('Owes: R30.00')).toBeInTheDocument();
    });

    it('should show paid amount for each participant', () => {
      render(<ParticipantsList {...participantsProps} />);

      expect(screen.getByText('Paid: R60.00')).toBeInTheDocument();
      expect(screen.getByText('Paid: R20.00')).toBeInTheDocument();
    });

    it('should call onRemove when remove button is clicked', () => {
      render(<ParticipantsList {...participantsProps} />);

      // Get all remove buttons
      const removeButtons = screen.getAllByRole('button', { name: '✕' });
      fireEvent.click(removeButtons[0]);

      expect(defaultProps.onRemove).toHaveBeenCalledWith('Alice');
    });

    it('should show "You" badge for current user', () => {
      render(
        <ParticipantsList
          {...participantsProps}
          currentUser="Alice"
        />
      );

      expect(screen.getByText('You')).toBeInTheDocument();
    });

    it('should show positive balance in green with plus sign', () => {
      render(<ParticipantsList {...participantsProps} />);

      const positiveBalance = screen.getByText('+ R10.00');
      expect(positiveBalance).toBeInTheDocument();
    });

    it('should show negative balance in red with minus sign', () => {
      render(<ParticipantsList {...participantsProps} />);

      const negativeBalance = screen.getByText('- R10.00');
      expect(negativeBalance).toBeInTheDocument();
    });
  });

  describe('payment editing', () => {
    const participantsProps = {
      ...defaultProps,
      participants: ['Alice'],
      balances: {
        Alice: { owes: 50, paid: 60, balance: 10 },
      },
    };

    it('should show payment input when clicking on paid amount', () => {
      render(<ParticipantsList {...participantsProps} />);

      const paidText = screen.getByText('Paid: R60.00');
      fireEvent.click(paidText);

      expect(screen.getByRole('spinbutton')).toBeInTheDocument();
    });

    it('should call onUpdatePayment when payment is edited', () => {
      render(<ParticipantsList {...participantsProps} />);

      const paidText = screen.getByText('Paid: R60.00');
      fireEvent.click(paidText);

      const input = screen.getByRole('spinbutton');
      fireEvent.change(input, { target: { value: '75' } });
      fireEvent.keyPress(input, { key: 'Enter', code: 'Enter', charCode: 13 });

      expect(defaultProps.onUpdatePayment).toHaveBeenCalledWith('Alice', '75');
    });
  });
});

