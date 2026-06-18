import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import DateBig from '../dateBig';

describe('DateBig', () => {
	const defaultProps = {
		dateAsString: '15',
		price: '$25',
		isAvailable: true,
		isEmpty: false,
		isMinPrice: false,
		fullDate: '2024-01-15',
		selectedDate: '2024-01-15',
		hidePrice: false,
		highlightSelectedDate: true,
		showScarcity: false,
	};

	it('renders the date string', () => {
		render(<DateBig {...defaultProps} />);
		expect(screen.getByText('15')).toBeInTheDocument();
	});

	it('renders empty cell when isEmpty is true', () => {
		const { container } = render(<DateBig {...defaultProps} isEmpty />);
		expect(container.querySelector('.empty')).toBeInTheDocument();
	});

	it('renders unavailable state when not available', () => {
		const { container } = render(
			<DateBig {...defaultProps} isAvailable={false} />,
		);
		expect(container.querySelector('.unavailable')).toBeInTheDocument();
		expect(screen.getByText('sold out')).toBeInTheDocument();
	});

	it('renders price when available and hidePrice is false', () => {
		render(<DateBig {...defaultProps} />);
		expect(screen.getByText('$25')).toBeInTheDocument();
	});

	it('does not render price when hidePrice is true', () => {
		render(<DateBig {...defaultProps} hidePrice />);
		expect(screen.queryByText('$25')).not.toBeInTheDocument();
	});

	it('applies min-price class when isMinPrice is true', () => {
		const { container } = render(
			<DateBig {...defaultProps} isMinPrice price='$10' />,
		);
		expect(container.querySelector('.min-price')).toBeInTheDocument();
	});

	it('highlights selected date by default', () => {
		const { container } = render(<DateBig {...defaultProps} />);
		expect(container.querySelector('.selected-date')).toBeInTheDocument();
	});

	it('does not highlight selected date when highlightSelectedDate is false', () => {
		const { container } = render(
			<DateBig {...defaultProps} highlightSelectedDate={false} />,
		);
		expect(
			container.querySelector('.selected-date'),
		).not.toBeInTheDocument();
	});

	it('does not highlight when fullDate does not match selectedDate', () => {
		const { container } = render(
			<DateBig {...defaultProps} selectedDate='2024-01-20' />,
		);
		expect(
			container.querySelector('.selected-date'),
		).not.toBeInTheDocument();
	});

	it('calls onClick handler when clicked', async () => {
		const onClick = jest.fn();
		render(<DateBig {...defaultProps} onClick={onClick} />);
		await userEvent.click(screen.getByText('15'));
		expect(onClick).toHaveBeenCalledTimes(1);
	});

	it('does not throw when clicked without onClick handler', async () => {
		render(<DateBig {...defaultProps} onClick={undefined} />);
		await userEvent.click(screen.getByText('15'));
	});

	it('renders scarcity icon when showScarcity is true and available', () => {
		const { container } = render(
			<DateBig {...defaultProps} showScarcity />,
		);
		expect(container.querySelector('.scarcity-span')).toBeInTheDocument();
	});

	it('does not render scarcity icon when showScarcity is false', () => {
		const { container } = render(
			<DateBig {...defaultProps} showScarcity={false} />,
		);
		expect(
			container.querySelector('.scarcity-span'),
		).not.toBeInTheDocument();
	});

	it('does not render scarcity icon when not available even if showScarcity is true', () => {
		const { container } = render(
			<DateBig {...defaultProps} showScarcity isAvailable={false} />,
		);
		expect(
			container.querySelector('.scarcity-span'),
		).not.toBeInTheDocument();
	});

	it('renders cut price when provided', () => {
		render(<DateBig {...defaultProps} cutPrice='$30' />);
		expect(screen.getByText('$30')).toBeInTheDocument();
	});

	it('renders with proper aria attributes', () => {
		const { container } = render(<DateBig {...defaultProps} />);
		const dateWrapper = container.querySelector('[role="button"]');
		expect(dateWrapper).toBeInTheDocument();
		expect(dateWrapper).toHaveAttribute(
			'aria-label',
			'Date Jan 15, price $25',
		);
	});

	it('renders promo icon when hasDiscount and available', () => {
		const { container } = render(
			// @ts-expect-error hasDiscount is not in typed props
			<DateBig {...defaultProps} hasDiscount />,
		);
		expect(container.querySelector('.promo-icon')).toBeInTheDocument();
	});
});
