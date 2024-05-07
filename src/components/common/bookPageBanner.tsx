import React, { useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import { Info } from 'Assets/commonSvgs';

import { checkIfArabianGrandPrixProduct } from 'Utils/bookingFlowUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledBanner = styled.div<{
	showPromoBanner: boolean;
	clampText: boolean;
	isSingleItem: boolean;
	$isArabianGrandPrixProduct: boolean;
	$isExperimentalSelectPage?: boolean;
}>`
	width: 100%;
	max-width: 120rem;
	margin: ${({ showPromoBanner }) =>
		!showPromoBanner ? '3.2rem auto 0' : 'unset'};

	.markdown-container {
		background: ${colors.PALE_YELLOW};
		padding: 1.6rem 2rem;
		border-radius: 1.2rem;
		width: 80rem;

		.banner-heading {
			display: flex;
			margin-bottom: 0.8rem;
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};

			svg {
				margin-right: 0.8rem;
			}
		}

		ul {
			list-style: ${({ isSingleItem }) =>
				isSingleItem ? 'none' : 'disc'};
			margin-left: ${({ isSingleItem, $isExperimentalSelectPage }) =>
				isSingleItem
					? '0'
					: $isExperimentalSelectPage
					? '1rem'
					: '2rem'};

			li {
				margin-left: 0.4rem;
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
			}
		}

		p {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		}
	}

	@media (max-width: 768px) {
		max-width: auto;
		margin-top: 0;

		.markdown-container {
			width: ${({ $isExperimentalSelectPage }) =>
				$isExperimentalSelectPage ? '100%' : 'calc(100vw - 4.8rem)'};
			padding: 1.6rem;
			margin: auto;

			.banner-heading {
				margin-bottom: 1.2rem;
			}

			${({ clampText }) =>
				clampText &&
				`
			.markdown-wrapper {
				display: -webkit-box;
				-webkit-line-clamp: 2;
				-webkit-box-orient: vertical;
			 	overflow: hidden;
			}

			.read-more-button {
				margin: 0.4rem 0 0 2.3rem;
				color: ${colors.JOY_MUSTARD_3};
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			}`}

			ul {
				li {
					margin-left: 0.3rem;
					${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)}
				}
			}

			p {
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
			}
		}
	}

	${({ $isArabianGrandPrixProduct }) =>
		$isArabianGrandPrixProduct &&
		css`
			margin-top: 1.2rem;

			.markdown-container {
				width: 100%;
			}

			@media (max-width: 768px) {
				margin-top: 0 !important;
				margin-bottom: 1.2rem !important;

				.markdown-container {
					padding: 1.6rem 2.6rem;
				}
			}
		`};
`;

type BookPageBannerProps = {
	id?: string;
	markdown?: any;
	showHeading?: boolean;
	showPromoBanner?: boolean;
	shouldClampText?: boolean;
	isExperimentalSelectPage?: boolean;
};

const BookPageBanner = ({
	id,
	markdown,
	showHeading = true,
	showPromoBanner = false,
	shouldClampText = false,
	isExperimentalSelectPage = false,
}: BookPageBannerProps) => {
	const Markdown: any = ReactMarkdown;
	const [clampText, setClampText] = React.useState(shouldClampText);
	const [isTextClamped, setIsTextClamped] = React.useState(false);
	const isArabianGrandPrixProduct = checkIfArabianGrandPrixProduct(id);

	const unClampText = () => setClampText(false);

	useEffect(() => {
		const element = document.querySelector('.markdown-wrapper');
		if (!element) return;

		const { scrollHeight, clientHeight } = element;
		setIsTextClamped(scrollHeight > clientHeight);
	}, []);

	const isSingleItem = markdown
		? markdown.replace(/ /g, '')?.indexOf('\n-') === -1
		: false;

	return (
		<StyledBanner
			showPromoBanner={showPromoBanner}
			clampText={clampText}
			className='instructions-banner'
			isSingleItem={isSingleItem}
			$isArabianGrandPrixProduct={isArabianGrandPrixProduct}
			$isExperimentalSelectPage={isExperimentalSelectPage}
		>
			<div className='markdown-container'>
				{showHeading && !isArabianGrandPrixProduct && (
					<LSpan className='banner-heading'>
						<Info /> {strings.IMPORTANT_INFORMATION}
					</LSpan>
				)}
				<div className='markdown-wrapper'>
					<Markdown source={markdown} />
				</div>
				{clampText && isTextClamped && (
					<button className='read-more-button' onClick={unClampText}>
						{strings.PPRM_READ_MORE}
					</button>
				)}
			</div>
		</StyledBanner>
	);
};

export default BookPageBanner;
