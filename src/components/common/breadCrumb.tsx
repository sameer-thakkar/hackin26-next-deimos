
import React from 'react';
import Link from 'next/link';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';

import { ChevronRight } from 'Assets/svg/productCard';

import { clone } from 'Utils/gen';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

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

				&.breadcrumb-link {
					cursor: pointer;

					&:hover {
						text-decoration: underline;
					}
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

		@media (max-width: 768px) {
			overflow-x: auto;
			scrollbar-width: none;
			-ms-overflow-style: none;

			&::-webkit-scrollbar {
				display: none;
			}

			.breadcrumb-text {
				width: max-content;
			}
		}
	}
`;

const BreadCrumb = (props: any) => {
	const {
		linkTexts,
		linkUrls,
		linkHrefs,
		linkTitles,
		linkTypes,
		trackNavigationBreadcrumbsClick,
	} = props;
	const size = Math.min(linkTexts.length, linkUrls.length);
	const linkTextsCopy = clone(linkTexts);
	const onBreadcrumbClick = (index: any) => {
		trackNavigationBreadcrumbsClick?.(linkTypes[index]);
	};

	const links = linkTextsCopy.splice(0, size).map((text: any, index: any) => {
		const linkHref = linkHrefs ? linkHrefs[index] : linkUrls[index];
		const linkAsPath = linkUrls[index];
		const linkTitle = linkTitles ? linkTitles[index] : null;
		return (
			<span
				className='link-wrapper breadcrumb'
				key={index}
				onClick={() => onBreadcrumbClick(index)}
			>
				<Conditional if={!linkHref}>
					<span
						className={`block breadcrumb-text ${
							index === size - 1 ? 'fade-text' : ''
						}`}
						title={linkTitle ? linkTitle : ''}
					>
						{text}
					</span>
				</Conditional>

				<Conditional if={linkHref}>
					<Link href={linkHref} as={linkAsPath} passHref>
						<a
							className={`block breadcrumb-text breadcrumb-link`}
							title={linkTitle ? linkTitle : ''}
						>
							{text}
						</a>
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
