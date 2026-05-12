import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled, { keyframes } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

/* Colors, Typography */
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const spinAnimation = keyframes`
	0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
`;

const CalendarLoaderView = styled.div<{ isSvg?: boolean }>`
	background: ${colors.WHITE};
	border-radius: 0.25rem;
	box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1), 0px 2px 8px rgba(0, 0, 0, 0.1);
	border: 1px solid ${colors.GREY_DS.G6};
	width: 15.125rem;
	height: 2.5rem;
	margin-top: 0.375rem;
	position: absolute;
	z-index: 1;
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 0.75rem;

	.loading-text {
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}

	@media (max-width: 768px) {
		width: 100%;
		height: ${({ isSvg }) => (isSvg ? 'calc(100vh - 3.5rem)' : '12.5rem')};
		margin-top: ${({ isSvg }) => (isSvg ? '0' : '0.625rem')};
		flex-direction: column-reverse;
		justify-content: center;

		.loading-text {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
			margin-top: 1.25rem;
		}
	}
`;

const Loader = styled.div`
	height: 1.5rem;
	width: 1.5rem;
	border-radius: 50%;
	border: 4px solid ${colors.GREY_DS.G6};
	border-top: 4px solid ${colors.PURPS};
	animation: ${spinAnimation} 1s infinite;

	@media (max-width: 768px) {
		width: 2.5rem;
		height: 2.5rem;
	}
`;

// @ts-expect-error TS(7031): Binding element 'wrapperClass' implicitly has an '... Remove this comment to see the full error message
const CalendarLoader = ({ wrapperClass, isSvg, selfRef, ...props }) => {
	const intl = useIntlAdapter();
	return (
		<CalendarLoaderView
			ref={selfRef}
			isSvg={isSvg}
			className={wrapperClass}
			{...props}
		>
			<LSpan className='loading-text'>{intl.t('LOADING')}</LSpan>
			<Loader />
		</CalendarLoaderView>
	);
};

export default CalendarLoader;
