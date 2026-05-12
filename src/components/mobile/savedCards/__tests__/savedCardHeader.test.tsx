import Router from 'next/router';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithEnv } from 'Tests/helper';

import { SavedCardHeader } from '../savedCardHeader';

jest.mock('next/router', () => ({
	back: jest.fn(),
	useRouter: jest.fn(() => ({ asPath: '/' })),
}));

describe('SavedCardHeader', () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('renders header with title', () => {
		renderWithEnv(<SavedCardHeader />);

		expect(screen.getByText('Saved cards')).toBeInTheDocument();
		expect(screen.getByLabelText('Help')).toBeInTheDocument();
	});

	it('navigates back when back button is clicked', async () => {
		const user = userEvent.setup();
		renderWithEnv(<SavedCardHeader />);

		const backButton = screen.getByLabelText('arrow-left');
		await user.click(backButton);

		expect(Router.back).toHaveBeenCalled();
	});
});
