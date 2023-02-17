import React, { useEffect } from 'react';
import styled from 'styled-components';
import ReactMarkdown from 'react-markdown';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components, Assets */
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { Info } from 'Assets/commonSvgs';

/* Labels, Colors */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import { strings } from 'Constants/strings';
import fonts from 'Static/typography/fonts';

const StyledBanner = styled.div<{
	showPromoBanner: boolean;
	clampText: boolean;
	isSingleItem: boolean;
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
			margin-left: ${({ isSingleItem }) => (isSingleItem ? '0' : '2rem')};

			li {
				margin-left: 0.4rem;
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
				font-size: 16px !important; // ⚠ added for wanderfest temporarily, remove later
			}
		}

		p {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		}
	}

	@media (max-width: 700px) {
		max-width: auto;
		margin-top: 0;

		.markdown-container {
			width: calc(100vw - 4.8rem);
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
					font-size: 14px !important; // ⚠ added for wanderfest temporarily, remove later
				}
			}

			p {
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
			}
		}
	}
`;

const BookPageBanner = ({
	markdown,
	showHeading = true,
	showPromoBanner = false,
	shouldClampText = false,
}) => {
	const Markdown: any = ReactMarkdown;
	const [clampText, setClampText] = React.useState(shouldClampText);
	const [isTextClamped, setIsTextClamped] = React.useState(false);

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
		>
			<div className='markdown-container'>
				{showHeading && (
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
