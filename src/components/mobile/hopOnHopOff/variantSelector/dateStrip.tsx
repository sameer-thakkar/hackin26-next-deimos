import React, { useState } from 'react';
import dynamic from 'next/dynamic';

import { Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { useInitialCalendarStateOnSelect } from 'Hooks/useInitialCalendarStateOnSelect';

import { strings } from 'Constants/strings';

const DateList = dynamic(
	() =>
		import(
			/* webpackChunkName: 'DateList' */
			'Containers/common/horizontalDateList'
		),
);

const ExperimentalDateStrip = ({
	id,
	onDateChange,
}: {
	id: string;
	onDateChange: (date: string) => void;
}) => {
	const isCalendarInitiallyOpen = useInitialCalendarStateOnSelect(id ?? '');

	const [isCalendarOpen, toggleCalendar] = useState(isCalendarInitiallyOpen);

	const onMoreDatesClick = () => {
		toggleCalendar(true);
	};

	return (
		<div id='date-picker-header' className={dateStripContainer}>
			<Text className={dateStripText}>{strings.BBC_CTA_SELECT_DATE}</Text>
			<DateList
				// @ts-expect-error TS(2769): No overload matches this call.
				id={id}
				onClickMoreDates={onMoreDatesClick}
				onClose={() => {
					toggleCalendar(false);
				}}
				isCalendarOpen={isCalendarOpen}
				onDateClick={onDateChange}
			/>
		</div>
	);
};

const dateStripContainer = css({
	'& .more-dates-button-text': {
		'& span': {
			textDecoration: 'none !important',
			fontSize: '0.75rem !important',
			lineHeight: '1rem !important',
		},
	},
	'@media (min-width: 768px)': {
		width: '50rem',
		'& button': {
			border: '1px solid transparent !important',
			borderRadius: 'radius.8',
			overflow: 'hidden',
			width: '77px !important',
			padding: '14px 8px !important',
			backgroundColor: 'transparent !important',
			boxSizing: 'border-box',

			'&:not(.selected):not(.unavailable):hover': {
				border: '1px solid core.grey.300 !important',
				borderColor: 'core.grey.300 !important',
				backgroundColor: 'core.grey.100 !important',
			},

			'& .selected': {
				boxShadow: 'none',
				border: 'none',
			},

			'& .day-name': {
				fontWeight: '300 !important',
				color: 'core.grey.800 !important',
				textTransform: 'capitalize !important',
				marginTop: '0 !important',
			},

			'& .date-number': {
				fontWeight: '600 !important',
				fontSize: '14px !important',
				lineHeight: '20px !important',
				textAlign: 'center',
				color: 'core.grey.800 !important',
				marginTop: '6px !important',
			},

			'& .price': {
				fontWeight: '500 !important',
				fontSize: 'fontSize.12 !important',
				color: 'core.grey.800 !important',
				marginTop: '6px !important',
			},
		},

		'& .more-dates-button-wrapper': {
			borderWidth: '1px 1px 2px 1px !important',
			borderStyle: 'solid !important',
			borderColor: '#E2E2E2 !important',
			height: '94px !important',
			width: '72px !important',
		},
	},
	'& button': {
		border: 'none !important',
		borderRadius: 'radius.8',
		overflow: 'hidden',
		minWidth: '62px',
		width: '100% !important',
		padding: '8px 6px !important',

		backgroundColor: 'transparent !important',
		'& .selected': {
			boxShadow: 'none',
			border: 'none',
		},

		'& .day-name': {
			fontFamily: 'font.family.ht !important',
			fontWeight: '300 !important',
			fontSize: '12px !important',
			lineHeight: '16px !important',
			color: 'core.grey.800 !important',
			textTransform: 'capitalize !important',
			marginTop: '0 !important',
		},

		'& .date-number': {
			fontFamily: 'font.family.ht !important',
			fontWeight: '500 !important',
			fontSize: '15px !important',
			lineHeight: '20px !important',
			letterSpacing: '0px !important',
			textAlign: 'center',
			color: 'core.grey.800 !important',
			marginTop: '0 !important',
		},

		'& .price': {
			fontWeight: '500 !important',
			fontSize: '12px !important',
			color: 'core.grey.800 !important',
			marginTop: '4px !important',
		},

		'& .discounted': {
			backgroundColor: '#DBFDDB !important',
			padding: '1px 2px !important',
			borderRadius: '2px !important',
		},
	},
	'& .more-dates-button-wrapper': {
		borderWidth: '1px 1px 2px 1px !important',
		borderStyle: 'solid !important',
		borderColor: 'core.grey.300 !important',
		height: '72px !important',
		width: '52px !important',
	},
	'& .selected': {
		boxShadow:
			'0px 0px 0px 1px #CC99FF inset, 0px -2px 0px 0px #CC99FF inset',
		border: 'none',
		backgroundColor: 'core.purps.10 !important',
	},
});

const dateStripText = css({
	textStyle: 'heading.small',
	color: 'core.grey.800',
	padding: '12px 16px 8px 16px',
	'@media (min-width: 768px)': {
		textStyle: 'heading.regular',
		padding: '24px 0 16px',
	},
});

export default ExperimentalDateStrip;
