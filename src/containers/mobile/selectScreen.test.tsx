import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithEnv } from 'Tests/helper';

import { initialStateForSelectMultiDate } from 'Constants/mocks/booking';

import SelectPage from './selectScreen';

jest.mock('Components/mobile/mbSelectScreen', () => ({
	__esModule: true, // this property makes it work
	namedExport: jest.fn(),
}));

describe('mWeb >> Select', () => {
	it('should render the component successfully with live inventory modal', async () => {
		renderWithEnv(<SelectPage showLangFiltersExperiment={false} />, {
			initialState: initialStateForSelectMultiDate,
			initialRoute: {
				pathname: '/book/[id]/[...slug]',
				query: {
					id: '9379',
					showInventoryPopup: 'true',
					slug: ['select'],
				},
			},
		});

		expect(screen.getByText('Important Information')).toBeInTheDocument();
		expect(screen.getByText('English Guided Tour')).toBeInTheDocument();
		expect(screen.getByText('Spanish Guided Tour')).toBeInTheDocument();
		expect(screen.getByText('Spanish Guided Tour')).toBeInTheDocument();
		expect(screen.queryAllByText('Select')).not.toBeNull();
		expect(screen.getByText('Selected')).toBeInTheDocument();

		expect(
			screen.getByText('This slot is not available anymore.'),
		).toBeInTheDocument();

		const liveInventoryCTA = screen.getByText('Book another slot');
		await userEvent.click(liveInventoryCTA);

		expect(
			screen.queryByText('This slot is not available anymore.'),
		).not.toBeInTheDocument();
	});
});
