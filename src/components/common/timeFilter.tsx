import React from 'react';
import styled from 'styled-components';

import TimeRange from 'Components/common/timeRange';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

const TimeFilterStyled = styled.div`
	display: flex;
	flex-direction: column;

	.time-range {
		cursor: pointer;
		display: flex;
		padding-bottom: 1.2em;
		width: 100%;
		justify-content: space-between;
		align-items: center;

		.time-range-checkbox {
			width: 2rem;
			height: 2rem;
			border: 1px solid ${colors.GREY_DS.G5};
			transition: all 0.2s ease-in-out 0s;
			display: flex;
			justify-content: center;
			align-items: center;
			border-radius: 2px;
			padding: 0.2rem;

			svg {
				width: 1.6rem;
				height: 1.6rem;
			}

			&.checked {
				background-color: ${colors.PURPS};
				border: 1px solid ${colors.PURPS};
			}
		}

		.time-range-info {
			.time-range-desc {
				display: flex;
				align-items: center;
				margin-top: 0.4em;
			}
		}

		.time-name-span {
			font-size: 1.5em;
			color: ${colors.GREY_DS.G2};
			line-height: 1.3333333333em;
		}

		.time-range-span {
			font-size: 1.2em;
			color: ${colors.GREY_DS.G3};
			line-height: 1.3333333333em;
		}
	}
`;

type Props = {
	filterTimes?: any;
	onChange?: (...args: any[]) => any;
};

class TimeFilter extends React.Component<Props> {
	onTimeRangeClicked = ({ id }: any) => {
		const { filterTimes, onChange } = this.props;
		if (filterTimes.includes(id)) {
			filterTimes.splice(filterTimes.indexOf(id), 1);
		} else {
			filterTimes.push(id);
		}
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onChange(filterTimes);
	};

	getTimeRange() {
		return [
			{
				id: 'MORNING',
				name: strings.CPTF_MORNING,
				from: '07:00:00',
				to: '12:00:00',
			},
			{
				id: 'NOON',
				name: strings.CPTF_NOON,
				from: '12:00:00',
				to: '16:00:00',
			},
			{
				id: 'EVENING',
				name: strings.CPTF_EVE,
				from: '16:00:00',
				to: '19:00:00',
			},
			{
				id: 'NIGHT',
				name: strings.CPTF_NIGHT,
				from: '19:00:00',
				to: null,
			},
		];
	}

	mapTimeRangeToComp = (timeRange: any) => (
		<TimeRange
			key={timeRange.id}
			timeRange={timeRange}
			isChecked={this.props.filterTimes?.includes(timeRange?.id)}
			onClick={() => this.onTimeRangeClicked(timeRange)}
		/>
	);

	render() {
		return (
			<TimeFilterStyled className='time-filter'>
				{this.getTimeRange().map(this.mapTimeRangeToComp)}
			</TimeFilterStyled>
		);
	}
}

export default TimeFilter;
