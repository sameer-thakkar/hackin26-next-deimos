/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { css } from '@headout/pixie/css';

import colors from 'Static/typography/colors';

export const PageWrapper = styled.div`
	display: grid;
	grid-row-gap: 3rem;
	max-width: 75rem;
	margin: 3rem auto 3.75rem;

	@media (max-width: 768px) {
		grid-row-gap: 1.75rem;
		margin: 0;

		.date-list-wrapper {
			padding-left: 0;

			> div {
				padding-left: 0;

				> div {
					padding-left: 0;
					padding-right: 1rem;
				}
			}
		}
	}
`;

export const Section = styled.div`
	display: grid;
	grid-row-gap: 1.5rem;
	max-width: 49.5rem;

	.calendar-main-wrapper {
		z-index: 9999;
	}

	.core-dropdown .list-wrapper {
		z-index: 0;
	}

	&.hidden-element {
		display: none;
	}

	&:empty {
		display: none;
	}

	@media (max-width: 768px) {
		grid-row-gap: 0.5rem;
		overflow: hidden;

		.date-list-wrapper {
			margin-inline: -1.875rem;
			padding-left: 1.875rem;
		}
	}

	@media (min-width: 1024px) and (max-width: 1280px) {
		max-width: 61.9531rem;
	}

	@media (min-width: 1280px) and (max-width: 1400px) {
		max-width: 55.0688rem;
	}
`;

export const SingleTourTimeList = styled.div`
	display: flex;
	flex-direction: column;
	gap: 1rem;

	.single-time-slot-mode {
		margin: 0;
	}

	@media (max-width: 768px) {
		padding-top: 0.5rem;
	}
`;

export const RescheduleCTAContainer = styled.div`
	background-color: ${colors.BRAND_COLORS.WHITE};
	z-index: 1;
	border-top: 1px solid ${colors.GREY.G7};
	border-bottom: 1px solid ${colors.GREY.G7};
	padding: 1rem 0;
	display: flex;
	gap: 0.5rem;
	justify-content: space-between;
	max-width: 49.5rem;

	@media (max-width: 768px) {
		width: 100%;
		position: fixed;
		display: grid;
		grid-auto-flow: column;
		grid-template-columns: 'none';
		bottom: 0;
		left: 0;
		background: ${colors.WHITE};
		padding: 0.875rem 1rem;
		box-shadow: 0px -2px 6px rgba(0, 0, 0, 0.08);
		border: none;
		justify-content: initial;

		button span {
			text-align: center;
		}
	}

	@media (min-width: 1024px) and (max-width: 1280px) {
		max-width: 61.9531rem;
	}
	@media (min-width: 1280px) and (max-width: 1400px) {
		max-width: 55.0688rem;
	}
`;

export const buttonStyles = (lang: string) => {
	if (lang === 'fr') {
		return {
			root: {
				width: '20rem',
				height: '3rem',

				'@media (max-width: 768px)': {
					width: '100%',
					paddingX: 'space.16',
					paddingY: 'space.6',
				},
			},
			primaryText: {
				textStyle: 'cta.regular',
				lineHeight: '1rem',

				'@media (max-width: 768px)': {
					textStyle: 'cta.small',
				},
			},
		};
	}
	return {
		root: {
			width: '20rem',

			'@media (max-width: 768px)': {
				width: '100%',
			},
		},
		primaryText: {
			textStyle: 'cta.regular',

			'@media (max-width: 768px)': {
				textStyle: 'cta.small',
			},
		},
	};
};

export const styles = {
	currentBookingStripWrapper: css({
		p: 16,
		backgroundColor: 'semantic.surface.light.grey.2',
		borderRadius: 8,
		display: 'flex',
		flexDirection: 'column',
		gap: 12,
		maxWidth: '49.5rem',

		'@media (max-width: 768px)': {
			borderRadius: 0,
		},
	}),
	currentBookingText: css({
		textStyle: 'subheading.large',

		'@media (max-width: 768px)': {
			textStyle: 'heading.small',
		},
	}),
	container: css({
		paddingX: 0,
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.48',

		'@media (max-width: 768px)': {
			paddingX: '1rem',
			gap: 0,
		},
	}),
	newBookingtourFullName: css({
		textStyle: 'subheading.large',
		lineHeight: 1.4,
		lineClamp: 1,

		'@media (max-width: 768px)': {
			textStyle: 'ui.label.medium.heavy',
		},
	}),

	newBookingDateAndTime: css({
		textStyle: 'ui.label.medium',
		color: 'semantic.text.grey.2',

		'@media (max-width: 768px)': {
			textStyle: 'ui.label.regular',
			color: 'semantic.text.grey.3',
		},
	}),
	newBookingDetails: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.4',
	}),
	rescheduleCTA: css({
		width: 'fit-width',

		'@media (max-width: 768px)': {
			maxWidth: '12rem',
		},
	}),
	sectionHeading: css({
		textStyle: 'heading.regular',

		'@media (max-width: 768px)': {
			textStyle: 'heading.small',
		},
	}),
};
