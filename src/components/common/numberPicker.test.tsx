import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import NumberPicker from './numberPicker';

describe('NumberPicker', () => {
	it('Should render when arguements are passed to it', () => {
		const onChange = jest.fn();
		const { container } = render(
			<NumberPicker
				value={5}
				minValue={0}
				maxValue={10}
				onChange={onChange}
			/>,
		);
		const buttons = container.getElementsByClassName('action-handle');
		expect(buttons[0]).toBeInTheDocument();
		expect(buttons[1]).toBeInTheDocument();

		const paxCount = screen.getByText('5');
		expect(paxCount).toBeInTheDocument();
	});

	it('Increment and decrement buttons should be called on user events', async () => {
		const onChange = jest.fn();
		const { container } = render(
			<NumberPicker
				value={5}
				minValue={0}
				maxValue={10}
				onChange={onChange}
			/>,
		);

		const buttons = container.getElementsByClassName('action-handle');

		await userEvent.click(buttons[1]);
		expect(onChange).toHaveBeenCalledWith(6, true, { triggeredBy: 'User' });
		await userEvent.click(buttons[0]);
		expect(onChange).toHaveBeenCalledWith(4, true, { triggeredBy: 'User' });
	});

	it('should not increment or decrement when it is equal to min and max value respectively', async () => {
		const onChange = jest.fn();
		const { container, rerender } = render(
			<NumberPicker
				value={10}
				step={1}
				minValue={0}
				maxValue={10}
				onChange={onChange}
			/>,
		);
		const buttons = container.getElementsByClassName('action-handle');
		// To clear onChange mockValue which is called on didMount
		onChange.mockClear();
		await userEvent.click(buttons[1]);
		expect(onChange).toHaveBeenCalledTimes(0);
		rerender(
			<NumberPicker
				value={1}
				step={1}
				minValue={1}
				maxValue={10}
				onChange={onChange}
			/>,
		);
		await userEvent.click(buttons[0]);
		expect(onChange).toHaveBeenCalledTimes(0);
	});
});
