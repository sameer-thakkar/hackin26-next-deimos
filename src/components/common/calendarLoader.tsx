import React from 'react';
import styled, { keyframes } from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import { strings } from 'Constants/strings';

/* Colors, Typography */
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const spinAnimation = keyframes`
	0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
`;

const CalendarLoaderView = styled.div<{ isSvg?: boolean }>`
	background: ${colors.WHITE};
	border-radius: 0.4rem;
	box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1), 0px 2px 8px rgba(0, 0, 0, 0.1);
	border: 1px solid ${colors.GREY_DS.G6};
	width: 24.2rem;
	height: 4rem;
	margin-top: 0.6rem;
	position: absolute;
	z-index: 1;
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 1.2rem;

	.loading-text {
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}

	@media (max-width: 768px) {
		width: 100%;
		height: ${({ isSvg }) => (isSvg ? 'calc(100vh - 5.6rem)' : '20rem')};
		margin-top: ${({ isSvg }) => (isSvg ? '0' : '1rem')};
		flex-direction: column-reverse;
		justify-content: center;

		.loading-text {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
			margin-top: 2rem;
		}
	}
`;

const Loader = styled.div`
	height: 2.4rem;
	width: 2.4rem;
	border-radius: 50%;
	border: 4px solid ${colors.GREY_DS.G6};
	border-top: 4px solid ${colors.PURPS};
	animation: ${spinAnimation} 1s infinite;

	@media (max-width: 768px) {
		width: 4rem;
		height: 4rem;
	}
`;

// @ts-expect-error TS(7031): Binding element 'wrapperClass' implicitly has an '... Remove this comment to see the full error message
const CalendarLoader = ({ wrapperClass, isSvg, selfRef, ...props }) => {
	return (
		<CalendarLoaderView
			ref={selfRef}
			isSvg={isSvg}
			className={wrapperClass}
			{...props}
		>
			<LSpan className='loading-text'>{strings.LOADING}</LSpan>
			<Loader />
		</CalendarLoaderView>
	);
};

export default CalendarLoader;
