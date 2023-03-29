import React from 'react';
import { useRouter } from 'next/router';
import classNames from 'classnames';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import { CheckMarkSvg } from 'Assets/svg/tourListPage';

import { formatTimeLocalised } from 'Utils/dateUtils';
import PlatformUtils from 'Utils/platformUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const TimeRangeHeading = styled.span`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	color: ${colors.GREY['44']};
`;

const TimeRangeSpan = styled.span`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	color: ${colors.GREY['66']};
`;

const TimeRange = ({ timeRange, onClick, isChecked }) => {
	const {
		query: { lang = 'en' },
	} = useRouter();
	const { from, to, name } = timeRange;
	const timeRangeText = to
		? strings.formatString(
				strings.FROM_TO_TIME,
				formatTimeLocalised(from, lang),
				formatTimeLocalised(to, lang),
		  )
		: strings.formatString(strings.TIME_ONWARDS, formatTimeLocalised(from));
	const isDesktop = PlatformUtils.isDesktop();
	const timeRangeClassName = classNames({
		'time-range': true,
		'mobile-time-range': !isDesktop,
	});

	return (
		<div className={timeRangeClassName} onClick={onClick}>
			<div className='time-range-info'>
				<div className='time-range-name'>
					<TimeRangeHeading className={'time-name-span'}>
						{name}
					</TimeRangeHeading>
				</div>
				<div className='time-range-desc'>
					<div className='time-range-text'>
						<TimeRangeSpan className={'time-range-span'}>
							{timeRangeText}
						</TimeRangeSpan>
					</div>
				</div>
			</div>
			<div
				className={`time-range-checkbox ${isChecked ? 'checked' : ''}`}
			>
				<CheckMarkSvg />
			</div>
		</div>
	);
};

TimeRange.propTypes = {
	timeRange: PropTypes.object,
	isChecked: PropTypes.bool,
	onClick: PropTypes.func,
};

export default TimeRange;
