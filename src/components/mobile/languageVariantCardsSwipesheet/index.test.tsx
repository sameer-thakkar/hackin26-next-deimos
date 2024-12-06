import { screen } from '@testing-library/react';
import { renderWithEnv } from 'Tests/helper';

import { initialStateForGuidedTour } from 'Constants/mocks/tourFilterState';

import { LanguageVariantSwipeSheet } from '.';

describe('language list item', () => {
	const dateChangeBanner = <div>Date change Banner</div>;
	const onClosestAvailableClick = jest.fn();
	it('should render language list', () => {
		const { container } = renderWithEnv(
			<LanguageVariantSwipeSheet
				langSelected='EN'
				dateChangeBanner={dateChangeBanner}
				id='9179'
				onClosestAvailableClick={onClosestAvailableClick}
			/>,
			{
				initialState: initialStateForGuidedTour,
			},
		);
		expect(screen.getByText('Date change Banner')).toBeInTheDocument();
		expect(
			container.querySelector(
				'div[data-qa-marker="variant-card-swipe-sheet"]',
			),
		).toBeInTheDocument();
	});
});
