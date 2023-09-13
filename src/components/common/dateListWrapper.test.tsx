import { render, screen } from '@testing-library/react';

import { getCalendarInventories } from 'Utils/stateUtils';

import { initialStateForSelectMultiDate } from 'Constants/mocks/booking';

import DateListWrapper from './dateListWrapper';

jest.mock('Containers/common/horizontalDateList', () => {
	const Mock = () => <div>Horizontal Date List</div>;

	return Mock;
});

jest.mock('Containers/common/singleDate', () => {
	const Mock = () => <div>Single Date</div>;

	return Mock;
});

describe('DateListWrapper', () => {
	const inventoryData = getCalendarInventories(
		initialStateForSelectMultiDate,
		'9379',
	);

	it('should successfully render the component as non single date product', () => {
		render(
			<DateListWrapper
				id='9379'
				inventoryData={inventoryData}
				isLtt={false}
				lang={undefined}
				isComparisonTable={undefined}
				comparisonTableProductInfo={undefined}
				hidePrice={undefined}
				calendarOpenByDefault={undefined}
			/>,
		);

		expect(screen.getByText('Horizontal Date List')).toBeInTheDocument();
	});

	it('should successfully render a single date product', () => {
		render(
			<DateListWrapper
				id='9379'
				inventoryData={{
					inventoryMap: {
						'2023-07-01': inventoryData.inventoryMap['2023-07-01'],
					},
					inventoryStructure: 'SD_Mt_ST',
				}}
				isLtt={false}
				lang={undefined}
				isComparisonTable={undefined}
				comparisonTableProductInfo={undefined}
				hidePrice={undefined}
				calendarOpenByDefault={undefined}
			/>,
		);

		expect(screen.getByText('Single Date')).toBeInTheDocument();
	});
});
