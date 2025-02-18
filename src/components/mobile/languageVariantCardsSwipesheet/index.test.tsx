import { renderWithEnv } from 'Tests/helper';

import { initialStateForGuidedTour } from 'Constants/mocks/tourFilterState';

import { LanguageVariantSwipeSheet } from '.';

describe('language list item', () => {
	it('should render language list', () => {
		const { container } = renderWithEnv(
			<LanguageVariantSwipeSheet langSelected='EN' id='9179' />,
			{
				initialState: initialStateForGuidedTour,
			},
		);
		expect(
			container.querySelector(
				'div[data-qa-marker="variant-card-swipe-sheet"]',
			),
		).toBeInTheDocument();
	});
});
