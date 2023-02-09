import React from 'react';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import LH3 from './localizedTags/localizedHeading3';
import LP from './localizedTags/localizedParagraph';
import TYPE_LABELS from 'Static/typography/labels';
import { COLORS } from '@headout/fresh-aer';
import Link from 'next/link';
import { strings } from 'Constants/strings';
import PlatformUtils from 'Utils/platformUtils';

const StyledContainer = styled.div`
	position: relative;
	width: 100%;
	padding: 2.4rem 2rem;
	border-radius: 12px;
	color: ${COLORS.GRAY.G8};

	display: flex;
	flex-direction: column;
	gap: 2.4rem;

	background: #7402e6;
	background-image: url(https://cdn-imgix-open.headout.com/blog/wf-banner-mobile.png);
	background-size: cover;
	background-position: center, center;
	background-repeat: no-repeat;
	@media (min-width: 768px) {
		border-radius: 8px;
		padding: 2rem 4rem;
		min-height: 114px;
		flex-direction: row;
		gap: 4rem;
		align-items: center;

		background-image: url(https://cdn-imgix-open.headout.com/blog/wf-banner-desktop.png);
		background-size: 470px 140px;
		background-position: right, center;
		background-repeat: no-repeat;
	}
	h3 {
		color: ${COLORS.GRAY.G8};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
		@media (min-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)}
		}
	}
	p {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)}
		@media (min-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
			max-width: 40rem;
			margin-top: 0.8rem;
		}
	}
	button {
		margin-top: 0.8rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
		text-decoration: underline;
		@media (min-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)}
			text-decoration: initial;
			padding: 0.8rem 1.4rem;
			border: 1px solid;
			border-color: ${COLORS.BRAND_COLORS.WHITE};
			border-radius: 4px;
			position: absolute;
			top: 45%;
			right: 5.5rem;
			transform: translateY(-50%);
			&:hover {
			}
		}
	}
`;

const isMobile = !PlatformUtils.isDesktop();
const WanderFestBanner = ({ logo }) => {
	return (
		<StyledContainer>
			<div>{logo}</div>
			<div>
				<LH3>{strings.UAE_EXP_ON_SALE}</LH3>
				<LP>{strings.UNBELIEVABLE_DISCOUNTS}</LP>
				<a
					target={isMobile ? '_self' : '_blank'}
					href={'https://www.headout.com/wanderfest-uae/'} rel="noreferrer"
				>
					<button type='button'>{strings.SEIZE_THE_DEALS}</button>
				</a>
			</div>
		</StyledContainer>
	);
};

export default WanderFestBanner;
