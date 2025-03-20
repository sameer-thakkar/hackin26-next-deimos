import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithEnv } from 'Tests/helper';

import BookPageBanner from './bookPageBanner';

const markdown =
	'- All guests must pass through airport-style security. During high season and/or peak hours, the wait time at the security check may be up to 30 mins.\r\n- Children aged 5 and below don’t require a reservation to enter the monument. However, all guests over 6 need one.';

describe('BookPageBanner', () => {
	it('should successfully render the component with heading', async () => {
		Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
			configurable: true,
			value: 100,
		});
		Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
			configurable: true,
			value: 10,
		});
		renderWithEnv(
			<BookPageBanner markdown={markdown} shouldClampText={true} />,
		);

		expect(screen.getByText('Important information')).toBeInTheDocument();
		expect(
			screen.getByText(
				'All guests must pass through airport-style security. During high season and/or peak hours, the wait time at the security check may be up to 30 mins.',
			),
		).toBeInTheDocument();
		expect(screen.getByText('+ Read more')).toBeInTheDocument();

		await userEvent.click(
			screen.getByRole('button', { name: '+ Read more' }),
		);

		expect(screen.queryByText('+ Read more')).not.toBeInTheDocument();
	});

	it('should successfully render the component without heading', () => {
		renderWithEnv(
			<BookPageBanner
				markdown={markdown}
				shouldClampText={false}
				showHeading={false}
			/>,
		);

		expect(
			screen.queryByText('Important Information'),
		).not.toBeInTheDocument();
		expect(screen.queryByText('+ Read more')).not.toBeInTheDocument();
		expect(
			screen.getByText(
				'All guests must pass through airport-style security. During high season and/or peak hours, the wait time at the security check may be up to 30 mins.',
			),
		).toBeInTheDocument();
	});

	it('should successfully render the component with html elements present in markdown', () => {
		const markdown =
			'- All guests must pass through **airport-style security**. _During high season and/or peak hours, the wait time at the security check may be up to 30 mins_';

		const { container } = renderWithEnv(
			<BookPageBanner markdown={markdown} />,
		);

		const markDownContainer = container.querySelector('.markdown-wrapper');
		expect(markDownContainer?.querySelector('strong')?.textContent).toBe(
			'airport-style security',
		);
		expect(markDownContainer?.querySelector('em')?.textContent).toBe(
			'During high season and/or peak hours, the wait time at the security check may be up to 30 mins',
		);
	});
});
