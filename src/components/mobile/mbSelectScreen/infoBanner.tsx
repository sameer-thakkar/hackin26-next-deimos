import ReactMarkdown from 'react-markdown';
/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import RenderOneOf from 'Components/common/renderOneOf';

import { Info } from 'Assets/svg/info';

import { checkIfArabianGrandPrixProduct } from 'Utils/bookingFlowUtils';
import { extractFirstListItem } from 'Utils/stringUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const StyledBanner = styled.div<{
	$showPromoBanner: boolean;
	$clampText: boolean;
	$isSingleItem: boolean;
	$isArabianGrandPrixProduct: boolean;
}>`
	width: 100%;
	max-width: 75rem;
	margin: ${({ $showPromoBanner }) =>
		!$showPromoBanner ? '2rem auto 0' : 'unset'};

	@media (max-width: 768px) {
		max-width: auto;
		margin-top: 0;
	}

	${({ $isArabianGrandPrixProduct }) =>
		$isArabianGrandPrixProduct &&
		css`
			margin-top: 0.75rem;

			@media (max-width: 768px) {
				margin-top: 0 !important;
				margin-bottom: 0.75rem !important;
			}
		`};
`;

const MarkdownContainer = styled.div<{
	$clampText: boolean;
	$isArabianGrandPrixProduct: boolean;
}>`
	background: ${colors.PALE_YELLOW};
	padding: 0.4688rem;
	border-radius: 0.4688rem;
	width: 100%;

	display: flex;
	align-items: flex-start;
	align-self: stretch;
	gap: 0.75rem;
	.info-icon {
		width: 3rem;
		height: 3rem;
		position: relative;
		flex-shrink: 0;
	}

	.banner-heading {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
		svg {
			margin-right: 0.5rem;
		}
	}

	ul {
		list-style: none;
		margin-left: 0;

		li {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
		}
	}

	p {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
	}

	@media (max-width: 768px) {
		max-width: auto;
		margin-top: 0;
		width: calc(100vw - 3rem);
		padding: 0.75rem;
		margin: auto;

		ul {
			li {
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)}
			}
		}

		p {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
		}
	}

	${({ $isArabianGrandPrixProduct }) =>
		$isArabianGrandPrixProduct &&
		css`
			width: 100%;
			@media (max-width: 768px) {
				padding: 1rem 1.625rem;
			}
		`};
`;

const MarkdownWrapper = styled.div<{
	$clampText: boolean;
}>`
	${({ $clampText }) =>
		$clampText &&
		`   display: -webkit-box;
            -webkit-line-clamp: 1;
            -webkit-box-orient: vertical;
            overflow: hidden;
            margin-top: 0.25rem; 
            margin-bottom: 0.125rem;
        `}

	p {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
		font-size: 0.75rem !important;
	}
`;

const ReadMoreButton = styled.button<{
	$clampText: boolean;
}>`
	${({ $clampText }) =>
		$clampText &&
		`	color: ${colors.GREY[66]};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)}
			text-decoration-line: underline;
		`}
`;

type NewInfoBannerProps = {
	id?: string;
	markdown: string;
	showHeading?: boolean;
	showPromoBanner?: boolean;
	onClick?: () => void;
};

export const NewInfoBanner = ({
	id,
	markdown,
	showHeading = true,
	showPromoBanner = false,
	onClick,
}: NewInfoBannerProps) => {
	const isArabianGrandPrixProduct = checkIfArabianGrandPrixProduct(id);

	const isSingleItem = markdown
		? markdown.replace(/ /g, '')?.indexOf('\n-') === -1
		: false;

	return (
		<StyledBanner
			$showPromoBanner={showPromoBanner}
			$isSingleItem={isSingleItem}
			$clampText={true}
			$isArabianGrandPrixProduct={isArabianGrandPrixProduct}
			onClick={onClick}
			className='instructions-banner'
		>
			<MarkdownContainer
				$clampText={true}
				$isArabianGrandPrixProduct={isArabianGrandPrixProduct}
			>
				<div className='info-icon'>
					<Info />
				</div>

				<div className='markdown-content'>
					<Conditional if={showHeading && !isArabianGrandPrixProduct}>
						<LSpan className='banner-heading'>
							{strings.IMPORTANT_INFORMATION}
						</LSpan>
					</Conditional>

					<MarkdownWrapper $clampText>
						<p>
							<RenderOneOf
								positionalConditions={[
									isSingleItem,
									!isSingleItem,
								]}
							>
								<ReactMarkdown>{markdown}</ReactMarkdown>
								{extractFirstListItem(markdown)}
							</RenderOneOf>
						</p>
					</MarkdownWrapper>
					<ReadMoreButton $clampText>
						{strings.PPRM_READ_MORE.replace(/\+/g, '')}
					</ReadMoreButton>
				</div>
			</MarkdownContainer>
		</StyledBanner>
	);
};
