import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

interface TStyledWrapper {
	isCheckoutPage: boolean;
}

const Wrapper = styled.div<TStyledWrapper>`
	display: flex;
	padding: 1.6rem 2rem;
	margin: ${({ isCheckoutPage }) =>
		isCheckoutPage ? '1.2rem 0 2.4rem' : '1.6rem -2rem 2rem'};
	background: linear-gradient(
		90deg,
		rgba(255, 242, 204, 0.6) 0%,
		rgba(255, 242, 204, 0) 100%,
		rgba(255, 242, 204, 0) 100%
	);

	.logo-wrapper {
		margin-right: 1.2rem;
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
	}

	.content {
		.header {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
			color: ${colors.BANNER_ORANGE_TEXT};
		}

		.desc {
			margin-top: 0.4rem;
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
			color: ${colors.GREY.G3};
			width: 213px;
			.validity {
				font-weight: 500;
			}
		}
	}
	@media (max-width: 768px) {
		margin: ${({ isCheckoutPage }) =>
			isCheckoutPage ? '1.2rem 0 2.4rem' : '1.6rem -24px 2rem'};

		.content {
			.desc {
				width: 298px;
			}
		}
	}
`;

export const BookNowTravelLaterBanner = ({ validity, isCheckoutPage }: any) => (
	<Wrapper isCheckoutPage={isCheckoutPage}>
		<div className='logo-wrapper'>😇</div>
		<div className='content'>
			<div className='header'>
				{strings.BOOK_NOW_GO_LATER_BANNER.HEADER}
			</div>
			<div className='desc'>
				<Conditional if={validity}>
					{strings.BOOK_NOW_GO_LATER_BANNER.DESCRIPTION.WITH_VALIDITY}
					<span className='validity'> {validity}</span>
				</Conditional>

				<Conditional if={!validity}>
					{
						strings.BOOK_NOW_GO_LATER_BANNER.DESCRIPTION
							.WITHOUT_VALIDITY
					}
				</Conditional>
			</div>
		</div>
	</Wrapper>
);
