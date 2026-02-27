import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import BalanceSummary from './BalanceSummary';

describe('BalanceSummary', () => {
  const defaultBalances = {
    balances: {
      Alice: { owes: 50, paid: 60, balance: 10 },
      Bob: { owes: 30, paid: 20, balance: -10 },
    },
    totalOwed: 80,
    totalPaid: 70,
    remaining: 30,
  };

  it('should render total owed', () => {
    render(<BalanceSummary balances={defaultBalances} total={100} />);

    expect(screen.getByText('Total Owed')).toBeInTheDocument();
    expect(screen.getByText('R 80.00')).toBeInTheDocument();
  });

  it('should render total paid', () => {
    render(<BalanceSummary balances={defaultBalances} total={100} />);

    expect(screen.getByText('Total Paid')).toBeInTheDocument();
  });

  it('should render remaining amount', () => {
    render(<BalanceSummary balances={defaultBalances} total={100} />);

    expect(screen.getByText('Remaining')).toBeInTheDocument();
    expect(screen.getByText('R 30.00')).toBeInTheDocument();
  });

  it('should show remaining in red when balance is positive', () => {
    const balancesWithRemaining = {
      ...defaultBalances,
      remaining: 50,
    };

    render(<BalanceSummary balances={balancesWithRemaining} total={100} />);

    const remainingValue = screen.getByText('R 50.00');
    expect(remainingValue).toHaveStyle({ color: '#ff6b6b' });
  });

  it('should show remaining in green when balance is zero or settled', () => {
    const settledBalances = {
      ...defaultBalances,
      remaining: 0,
    };

    render(<BalanceSummary balances={settledBalances} total={100} />);

    const remainingValue = screen.getByText('R 0.00');
    expect(remainingValue).toHaveStyle({ color: '#51cf66' });
  });

  it('should format numbers to 2 decimal places', () => {
    const preciseBalances = {
      balances: {},
      totalOwed: 33.333,
      totalPaid: 66.667,
      remaining: 0.001,
    };

    render(<BalanceSummary balances={preciseBalances} total={100} />);

    expect(screen.getByText('R 33.33')).toBeInTheDocument();
    expect(screen.getByText('R 66.67')).toBeInTheDocument();
    expect(screen.getByText('R 0.00')).toBeInTheDocument();
  });
});

