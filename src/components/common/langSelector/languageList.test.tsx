import { screen } from '@testing-library/react';
import { debug } from 'jest-preview';
import { renderWithEnv } from 'Tests/helper';

import {
	initialStateForSingleLanguageGuidedTour,
	intialStateForGuidedTour,
} from 'Constants/mocks/tourFilterState';

import { LanguageList } from './languageList';

describe('language list item', () => {
	const onTourClick = jest.fn();
	const onClosestAvailableClick = jest.fn();
	it('should render language list', () => {
		const { container } = renderWithEnv(
			<LanguageList
				id='9179'
				onClosestAvailableClick={onClosestAvailableClick}
				clearBookingObjectOnLangChange={true}
				selectByDefault={true}
				languageSelected='EN'
				showLoading={false}
				onTourClick={onTourClick}
			/>,
			{
				initialState: intialStateForGuidedTour,
			},
		);
		expect(
			container.querySelector(
				'div[data-qa-marker="guided-tour-language-selection-list"]',
			),
		).toBeInTheDocument();
	});
});
