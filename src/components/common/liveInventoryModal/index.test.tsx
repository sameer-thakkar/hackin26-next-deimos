import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { LiveInventoryModal } from '.';

describe('should render the modal successfully', () => {
	it('should render the component successfully', async () => {
		const onClick = jest.fn();
		const onClose = jest.fn();
		render(<LiveInventoryModal onClick={onClick} onClose={onClose} />);

		expect(
			screen.getByText('This slot is not available anymore.'),
		).toBeInTheDocument();
		expect(
			screen.getByText('Please select a different slot.'),
		).toBeInTheDocument();
		expect(
			screen.getByAltText('Live inventory illustration'),
		).toBeInTheDocument();

		const ctaButton = screen.getByLabelText('Book another slot');
		await userEvent.click(ctaButton);
		expect(onClick).toBeCalledTimes(1);

		const overlayEl = screen.getByTestId('modalOverlay');
		await userEvent.click(overlayEl);
		expect(onClose).toBeCalledTimes(1);
	});
});
