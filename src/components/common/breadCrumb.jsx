/* Node Dependencies */
import React from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components */
import Conditional from 'Components/common/conditional';

/* Utilities */
import { clone } from 'Utils/gen';
import { ChevronRight } from 'Assets/svg/productCard';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

const BreadCrumbWrapper = styled.div`
	&.bread-crumb-wrapper {
		display: flex;

		.breadcrumb {
			font-size: 10px;
			display: flex;
			justify-content: center;
			align-items: center;

			.breadcrumb-text {
				color: ${colors.GREY_DS.G2};
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
				cursor: pointer;

				&:hover {
					text-decoration: underline;
				}
			}

			.fade-text {
				cursor: default;
				text-decoration: underline;
			}

			svg.breadcrumb-icon {
				width: 0.8rem;
				height: 0.8rem;
				margin: 0.3em 0.8em 0 0.8em;
			}
		}
	}
`;

const BreadCrumb = props => {
	const { linkTexts, linkUrls, linkHrefs, lastUrlClickable = false } = props;
	const size = Math.min(linkTexts.length, linkUrls.length);
	const linkTextsCopy = clone(linkTexts);
	const links = linkTextsCopy.splice(0, size).map((text, index) => {
		const linkHref = linkHrefs ? linkHrefs[index] : linkUrls[index];
		const linkAsPath = linkUrls[index];
		return (
			<span className='link-wrapper breadcrumb' key={index}>
				<Conditional if={index === size - 1 && !lastUrlClickable}>
					<span className={'block breadcrumb-text fade-text'}>
						{text}
					</span>
				</Conditional>
				<Conditional if={index === size - 1 && lastUrlClickable}>
					<Link href={linkHref} as={linkAsPath} passHref>
						<a className={`block breadcrumb-text`}>{text}</a>
					</Link>
				</Conditional>
				<Conditional if={index !== size - 1}>
					<Link href={linkHref} as={linkAsPath} passHref>
						<a className={`block breadcrumb-text`}>{text}</a>
					</Link>
				</Conditional>
				{index < size - 1 ? (
					<ChevronRight className={'breadcrumb-icon'} />
				) : null}
			</span>
		);
	});

	return (
		<BreadCrumbWrapper className='bread-crumb-wrapper notranslate'>
			{links}
		</BreadCrumbWrapper>
	);
};

export default BreadCrumb;
