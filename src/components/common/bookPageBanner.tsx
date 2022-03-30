import React from 'react';
import styled from 'styled-components';
import Markdown from 'react-markdown';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components, Assets */
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { Info } from 'Assets/commonSvgs';

/* Labels, Colors */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import { strings } from 'Constants/strings';

const StyledBanner = styled.div`
	width: 100%;
	max-width: 120rem;
	margin: 3.2rem auto 0;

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
			list-style: disc;
			list-style-position: inside;
			padding-left: 0.74rem;

			li {
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
			}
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

			ul {
				padding-left: 0.8rem;

				li {
					${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
				}
			}
		}
	}
`;

const BookPageBanner = ({ markdown, showHeading = true }) => {
	return (
		<StyledBanner className='instructions-banner'>
			<div className='markdown-container'>
				{showHeading && (
					<LSpan className='banner-heading'>
						<Info /> {strings.IMPORTANT_INFORMATION}
					</LSpan>
				)}
				<Markdown>{markdown}</Markdown>
			</div>
		</StyledBanner>
	);
};

export default BookPageBanner;
