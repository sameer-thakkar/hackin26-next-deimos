import { renderWithEnv } from 'Tests/helper';

import { initialStateForGuidedTour } from 'Constants/mocks/tourFilterState';

import { FilterList } from './filterList';

describe('language list item', () => {
	const onTourClick = jest.fn();
	const onClosestAvailableClick = jest.fn();
	it('should render language list', () => {
		const { container } = renderWithEnv(
			<FilterList
				id='9179'
				onClosestAvailableClick={onClosestAvailableClick}
				clearBookingObjectOnLangChange={true}
				selectByDefault={true}
				filterSelected='EN'
				showLoading={false}
				onTourClick={onTourClick}
			/>,
			{
				initialState: initialStateForGuidedTour,
			},
		);
		expect(
			container.querySelector(
				'div[data-qa-marker="guided-tour-language-selection-list"]',
			),
		).toBeInTheDocument();
	});
});
