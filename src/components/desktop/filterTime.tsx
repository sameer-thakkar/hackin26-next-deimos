import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import { hpPartTwoTime } from 'Components/common/customHarryPotter';
import HorizontalScroll from 'Components/common/horizontalScroll';
import { notify } from 'Components/common/notify';

import { InfoIcon } from 'Assets/svg/selectScreen';

import { formatTime, getHumanReadableTime } from 'Utils/dateUtils';
import { getDistinctTimes } from 'Utils/pricingUtils';
import { getPricing, getProduct } from 'Utils/stateUtils';
import { getLocationObjectFromRouter, getTimeFromUrl } from 'Utils/urlUtils';

import { HARRY_POTTER_CURSED_CHILD_TGID } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const ShowTimes = styled.div`
	display: grid;
	grid-template-columns: auto auto;
	align-items: center;
	gap: 0.6rem;
`;

const ShowContent = styled.div<{ $display: boolean }>`
	display: ${({ $display }) => ($display ? 'block' : 'none')};
	max-width: 21.6rem;
	position: absolute;
	top: 131px;
	background: ${colors.WHITE};
	color: ${colors.GREY.G3};
	box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1), 0px 2px 8px rgba(0, 0, 0, 0.1);
	border-radius: 4px;
	z-index: 100;
	padding: 1.2rem;
	margin-top: 0.8rem;
	margin-left: 50px;
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
	white-space: initial;
`;

type FilterTimeProps = {
	product?: any;
	pricing?: any;
	date?: string;
	filteredTime?: string;
	location?: any;
	onTimeChange?: (...args: any[]) => any;
	autoSelect?: boolean;
};

class FilterTime extends React.Component<FilterTimeProps> {
	state = {
		isHovered: false,
	};

	componentDidMount() {
		const {
			pricing,
			location,
			filteredTime,
			autoSelect,
			date,
			onTimeChange,
		} = this.props;
		const { availabilities } = pricing;
		const allTimes = getDistinctTimes(availabilities, { date });
		const timeFromUrl = getTimeFromUrl(location);
		if (!filteredTime) {
			if (timeFromUrl) {
				if (allTimes.includes(timeFromUrl)) {
					// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
					onTimeChange(timeFromUrl);
				} else {
					const humanReadableTime = getHumanReadableTime(timeFromUrl);
					notify.show(
						strings.formatString(
							strings.VP_TICKET_UNAVAILABLE.withDate,
							humanReadableTime,
						),
						'info',
						3000,
					);
				}
			} else if (autoSelect) {
				this.autoSelectFirstTime(this.props);
			} else {
				this.tryAutoSelect(this.props);
			}
		}
	}

	UNSAFE_componentWillReceiveProps(nextProps: any) {
		const { filteredTime, autoSelect } = nextProps;
		if (!filteredTime) {
			if (autoSelect) {
				this.autoSelectFirstTime(nextProps);
			}
		}
	}

	handleMouseEnter = () => {
		this.setState({
			isHovered: true,
		});
	};

	handleMouseLeave = () => {
		this.setState({
			isHovered: false,
		});
	};

	onFilterTimeClick = ({ time, defaultSelection }: any) => {
		const {
			filteredTime,
			autoSelect,
			onTimeChange,
			product: { id },
		} = this.props;
		if (filteredTime === time && !autoSelect) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onTimeChange({ id, time: null, defaultSelection });
		} else {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onTimeChange({ id, time, defaultSelection });
		}
	};

	getFilterTimes = (times: any) => {
		// Harry Potter hardcoded data begins
		const {
			product: { id },
		} = this.props;
		const isHarryPotterTgid = String(id) === HARRY_POTTER_CURSED_CHILD_TGID;

		if (isHarryPotterTgid) {
			return times.map((time: any, index: any) => {
				let partTwoTime = hpPartTwoTime(time);
				return (
					<div key={index} className='filter-time selected'>
						<ShowTimes>
							<span>
								{formatTime(time)} & {formatTime(partTwoTime)}
							</span>
							<InfoIcon
								onMouseEnter={this.handleMouseEnter}
								onMouseLeave={this.handleMouseLeave}
							/>
						</ShowTimes>
					</div>
				);
			});
		}
		// Harry Potter hardcoded data ends

		return times.map((time: any, index: any) => (
			<div
				className={`filter-time ${
					time === this.props.filteredTime ? 'selected' : ''
				}`}
				key={index}
				onClick={() => this.onFilterTimeClick({ time })}
			>
				<span>{formatTime(time)}</span>
			</div>
		));
	};

	autoSelectFirstTime = (nextProps: any) => {
		const { pricing, date } = nextProps;
		const { availabilities } = pricing;
		const allTimes = getDistinctTimes(availabilities, { date });
		if (allTimes.length >= 1) {
			this.onFilterTimeClick({
				time: allTimes?.[0],
				defaultSelection: true,
			});
		}
	};

	tryAutoSelect = (nextProps: any) => {
		const { pricing, date } = nextProps;
		const { availabilities } = pricing;
		const allTimes = getDistinctTimes(availabilities, { date });
		if (allTimes.length === 1) {
			this.onFilterTimeClick({
				time: allTimes?.[0],
				defaultSelection: true,
			});
		}
	};

	render() {
		const {
			pricing,
			date,
			product: { id },
		} = this.props;
		const { availabilities } = pricing;
		const allTimes = getDistinctTimes(availabilities, { date });
		const settings = {
			className: 'time-listing',
			elementsToSlide: 5,
			itemsInView: 5,
			arrowProps: {
				scaleX: 0.22221979,
				scaleY: 0.22221979,
				translateX: -2.1387033,
				translateY: -1.8887697,
				height: 18,
				width: 18,
			},
		};
		return (
			<div className='filter-time-wrapper'>
				<div className='filter-time-list-wrapper'>
					<HorizontalScroll {...settings}>
						{this.getFilterTimes(allTimes)}
					</HorizontalScroll>
					<Conditional
						if={String(id) === HARRY_POTTER_CURSED_CHILD_TGID}
					>
						<ShowContent $display={this.state.isHovered}>
							{strings.TWO_PART_SHOW.PLAY_INFO}
						</ShowContent>
					</Conditional>
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => ({
	product: getProduct(state, ownProps.router.query.id),
	pricing: getPricing(state, ownProps.router.query.id),
	location: getLocationObjectFromRouter(
		ownProps.router.query,
		ownProps.router.pathname,
		ownProps.router.asPath,
	),
});

export default withRouter(connect(mapStateToProps)(FilterTime));
