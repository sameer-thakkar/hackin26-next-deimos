import type { CSSProperties } from 'react';
import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Icon } from '@headout/eevee';
import InfoCircle from '@headout/onix/web/ui/stroke/InfoCircle';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import { checkIfArabianGrandPrixProduct } from 'Utils/bookingFlowUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledBanner = styled.div<{
	showPromoBanner: boolean;
	clampText: boolean;
	isSingleItem: boolean;
	$isArabianGrandPrixProduct: boolean;
	$isExperimentalSelectPage?: boolean;
	containerStyles?: CSSProperties;
	$showGrayBackground?: boolean;
	$disableXMargin?: boolean;
}>`
	width: 100%;
	max-width: 75rem;
	margin: ${({ showPromoBanner }) =>
		!showPromoBanner ? '2rem auto 0' : 'unset'};

	.markdown-container {
		background: ${colors.PALE_YELLOW};
		padding: 1rem 1.25rem;
		border-radius: 0.75rem;
		width: 49.5rem;

		.banner-heading {
			display: flex;
			margin-bottom: 0.5rem;
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};

			svg {
				margin-right: 0.5rem;
			}
		}

		ul {
			list-style: ${({ isSingleItem }) =>
				isSingleItem ? 'none' : 'disc'};
			margin-left: ${({ isSingleItem, $isExperimentalSelectPage }) =>
				isSingleItem
					? '0 !important'
					: $isExperimentalSelectPage
					? '0.625rem'
					: '1.25rem'};

			li {
				margin-left: 0.25rem;
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
			}
		}

		p {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		}

		${({ $showGrayBackground }) => {
			return (
				$showGrayBackground &&
				`
			background: ${colors.GREY_DS.G8} !important;
			color: ${colors.GREY_DS.G2};
			svg {
				path {
					stroke: ${colors.GREY_DS.G2};
				}
			}
		`
			);
		}}
	}

	@media (max-width: 768px) {
		max-width: auto;
		margin-top: 0;

		.markdown-container {
			width: ${({ $isExperimentalSelectPage }) =>
				$isExperimentalSelectPage ? '100%' : 'calc(100vw - 3rem)'};
			padding: 1rem;
			margin: auto;

			${({ containerStyles, $isExperimentalSelectPage }) =>
				containerStyles &&
				`
					margin: ${containerStyles.margin ?? 'auto'};
					width: ${
						containerStyles.width ?? $isExperimentalSelectPage
							? '100%'
							: 'calc(100vw - 3rem)'
					};
        			border-radius: ${containerStyles.borderRadius ?? '0.75rem'};
				`}

			.banner-heading {
				margin-bottom: 0.75rem;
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
                margin: 0.25rem 0 0 1.4375rem;
                color: ${colors.JOY_MUSTARD_3};
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			}`}

			ul {
				li {
					margin-left: 0.1875rem;
					${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)}
				}
			}

			p {
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
			}
		}

		${({ $disableXMargin }) =>
			$disableXMargin &&
			`
				.markdown-container {
					margin-left: 0 !important;
					margin-right: 0 !important;
					width: 100% !important;
				}
				`}
	}

	${({ $isArabianGrandPrixProduct }) =>
		$isArabianGrandPrixProduct &&
		css`
			margin-top: 0.75rem;

			.markdown-container {
				width: 100%;
			}

			@media (max-width: 768px) {
				margin-top: 0 !important;
				margin-bottom: 0.75rem !important;

				.markdown-container {
					padding: 1rem 1.625rem;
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
	showGreyBannerBackground?: boolean;
	containerStyles?: React.CSSProperties;
	disableXMargin?: boolean;
};

const BookPageBanner = ({
	id,
	markdown,
	showHeading = true,
	showPromoBanner = false,
	shouldClampText = false,
	isExperimentalSelectPage = false,
	showGreyBannerBackground = false,
	containerStyles = {},
	disableXMargin = false,
}: BookPageBannerProps) => {
	const intl = useIntlAdapter();
	const [clampText, setClampText] = useState(shouldClampText);
	const [isTextClamped, setIsTextClamped] = useState(false);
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
			$showGrayBackground={showGreyBannerBackground}
			$disableXMargin={disableXMargin}
			containerStyles={containerStyles}
		>
			<div className='markdown-container'>
				{showHeading && !isArabianGrandPrixProduct && (
					<LSpan className='banner-heading'>
						<Icon svg={InfoCircle} width={20} height={20} />{' '}
						{intl.t('IMPORTANT_INFORMATION')}
					</LSpan>
				)}
				<div className='markdown-wrapper'>
					<ReactMarkdown>{markdown}</ReactMarkdown>
				</div>
				{clampText && isTextClamped && (
					<button className='read-more-button' onClick={unClampText}>
						{intl.t('PPRM_READ_MORE')}
					</button>
				)}
			</div>
		</StyledBanner>
	);
};

export default BookPageBanner;
