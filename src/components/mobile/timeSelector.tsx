import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { getHumanReadableTime } from 'Utils/dateUtils';
import { getRemValuesForStyling } from 'Utils/stylingUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const StyledTimeButton = styled.div<{
	useBroadwayFlowStyling?: boolean;
	isDesktop?: boolean;
}>`
	padding: 0.5rem;
	border-radius: 0.25rem;
	margin-right: 0.625rem;
	border: 1px solid ${colors.GREY_DS.G6};
	height: 2rem;
	display: flex;
	align-items: center;
	align-self: center;

	${({ useBroadwayFlowStyling, isDesktop }) =>
		useBroadwayFlowStyling
			? `
    width:100%;
    color:#444444;
    border:0 none;
    cursor:pointer;
    padding:0;
    height:2.125rem;
    margin-right:0;
    ${
		isDesktop
			? getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)
			: getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)
	};
	`
			: `${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};`}

	&.selected {
		background-color: ${({ useBroadwayFlowStyling }) =>
			useBroadwayFlowStyling ? '#F3E9FF' : colors.PURPS};
		color: ${({ useBroadwayFlowStyling }) =>
			useBroadwayFlowStyling ? '#8000ff' : colors.WHITE};
		border-color: ${({ useBroadwayFlowStyling }) =>
			useBroadwayFlowStyling ? '#8000ff' : colors.PURPS};
	}
`;
const TimeSelectorWrapper = styled.div``;
const TimeListWrapper = styled.div<{
	useBroadwayFlowStyling?: boolean;
	isDesktop?: boolean;
}>`
	display: flex;
	${({ useBroadwayFlowStyling }) =>
		useBroadwayFlowStyling
			? `
    height:auto !important;
    flex-wrap: wrap !important;
    border:0 none !important;
    padding: 0 !important;

    @media (max-width: 374px) {
        gap: 0.75rem;
    }
    `
			: ``}
`;

type TimeButtonProps = {
	selected?: boolean;
	time?: string;
	onClick?: (...args: any[]) => any;
	isDesktop?: boolean;
	useBroadwayFlowStyling?: boolean;
	lang?: string;
};

const TimeButton = ({
	selected,
	time,
	useBroadwayFlowStyling,
	isDesktop,
	lang,
}: TimeButtonProps) => (
	<StyledTimeButton
		className={selected ? 'selected' : ''}
		useBroadwayFlowStyling={useBroadwayFlowStyling}
		isDesktop={isDesktop}
	>
		{getHumanReadableTime(time, lang)}
	</StyledTimeButton>
);

const TimeBubbleWrapper = styled.div<{
	useBroadwayFlowStyling?: boolean;
	selected?: boolean;
	isDesktop?: boolean;
	addBottomMargin?: boolean;
}>`
	${({ useBroadwayFlowStyling, selected, isDesktop, addBottomMargin }) =>
		useBroadwayFlowStyling
			? `
	display: flex;
	${getRemValuesForStyling(
		{
			width: isDesktop ? 180 : 141,
			height: isDesktop ? 62 : 48,
			'padding-top': isDesktop ? 12 : 8,
			'padding-bottom': isDesktop ? 12 : 8,
			'padding-left': isDesktop ? 16 : 12,
			'padding-right': isDesktop ? 16 : 12,
			'margin-right': isDesktop ? 24 : 16,
		},
		isDesktop,
	)}
	${
		addBottomMargin
			? getRemValuesForStyling(
					{ 'margin-bottom': isDesktop ? 16 : 12 },
					isDesktop,
			  )
			: ''
	}
    border:1px solid #e2e2e2;
    border-radius:0.375rem;
    align-items:start !important;
    cursor:pointer;
    ${selected ? 'background-color:#F3E9FF; border-color: #F3E9FF' : ''}
	${!isDesktop && `&:nth-child(even){margin-right:0;}`}
	`
			: ``}
`;

type TimeSelectorProps = {
	onTimeSlotChange?: (...args: any[]) => any;
	location?: any;
	timeSlots?: any;
	filteredTime?: string;
	useBroadwayFlowStyling?: boolean;
	isDesktop?: boolean;
	id?: string;
	broadwayClick?: any;
	lang?: string;
	isBroadway?: boolean;
};

type TimeSelectorState = any;

class TimeSelector extends React.Component<
	TimeSelectorProps,
	TimeSelectorState
> {
	constructor(props: any, context: any) {
		super(props, context);
		this.state = {};
		(this as any).timeBubbles = {};
	}

	componentDidMount() {
		const { filteredTime } = this.props;

		if (filteredTime && (this as any).timeBubbles[filteredTime]) {
			(this as any).timeBubbles[filteredTime].scrollIntoView();
		}
	}

	componentDidUpdate(prevProps: TimeSelectorProps) {
		const { filteredTime, isBroadway } = this.props;
		if (prevProps.filteredTime !== filteredTime) {
			if (
				filteredTime &&
				(this as any).timeBubbles[filteredTime] &&
				!isBroadway
			) {
				(this as any).timeBubbles[filteredTime].scrollIntoView();
			}
		}
	}

	onTimeSlotChange = (time: any, defaultSelection: any) => {
		const { id, broadwayClick } = this.props;
		this.props.onTimeSlotChange?.({ id, time, defaultSelection });
		if (broadwayClick) {
			const { handleDateSelection, nextStep } = broadwayClick;
			handleDateSelection(nextStep);
		}
	};

	getTimeBubbles(times: any) {
		const { lang, filteredTime, useBroadwayFlowStyling, isDesktop } =
			this.props;
		const selectedTimeSlot = filteredTime;

		return times.map((time: any, index: any) => (
			<TimeBubbleWrapper
				key={index}
				className='time-bubble-wrapper'
				// @ts-expect-error
				ref={node => ((this as any).timeBubbles[time] = node)}
				useBroadwayFlowStyling={useBroadwayFlowStyling}
				selected={time === selectedTimeSlot}
				isDesktop={isDesktop}
				onClick={() => this.onTimeSlotChange(time, false)}
				addBottomMargin={
					useBroadwayFlowStyling && times.length - index > 3
				}
			>
				<TimeButton
					selected={time === selectedTimeSlot}
					time={time}
					useBroadwayFlowStyling={useBroadwayFlowStyling}
					isDesktop={isDesktop}
					lang={lang}
				/>
			</TimeBubbleWrapper>
		));
	}

	render() {
		return (
			<TimeSelectorWrapper
				className='time-selector-wrapper'
				// @ts-expect-error TS(2769): No overload matches this call.
				isDesktop={this.props.isDesktop}
				useBroadwayFlowStyling={this.props.useBroadwayFlowStyling}
			>
				<TimeListWrapper
					className='time-list-wrapper scrollable-list'
					isDesktop={this.props.isDesktop}
					useBroadwayFlowStyling={this.props.useBroadwayFlowStyling}
				>
					{this.props.useBroadwayFlowStyling ? null : (
						<div className='scroll-padding'>&nbsp;</div>
					)}
					{this.getTimeBubbles(this.props.timeSlots)}
					{this.props.useBroadwayFlowStyling ? null : (
						<div className='scroll-padding'>&nbsp;</div>
					)}
				</TimeListWrapper>
			</TimeSelectorWrapper>
		);
	}
}

const mapStateToProps = (_state: any, ownProps: any) => ({
	lang: ownProps.router.query.lang,
	location: getLocationObjectFromRouter(
		ownProps.router.query,
		ownProps.router.pathname,
		ownProps.router.asPath,
	),
});

export default withRouter(connect(mapStateToProps)(TimeSelector));
