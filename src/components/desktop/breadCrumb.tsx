import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import LinkCTA from 'Components/common/linkCTA';

import { clone } from 'Utils/gen';

import colors from 'Static/typography/colors';

const BreadCrumbWrapper = styled.div`
	margin: 2rem auto 1.25rem;
	width: 75rem;
`;

const LinkWrapper = styled.span`
	text-transform: capitalize;
	display: inline-flex;
	align-items: center;

	a,
	span {
		color: ${colors.GREY['88']};
		font-size: 0.75rem !important;
		display: block;
	}

	svg {
		width: 0.375rem;
		height: 0.375rem;
		margin: 0 0.3125rem;
	}
`;

type BreadCrumbProps = {
	linkTexts?: any[];
	linkUrls?: any[];
	linkTitles: any;
	linkTypes: any;
	trackNavigationBreadcrumbsClick: any;
};

const BreadCrumb = ({
	linkTexts,
	linkUrls,
	linkTitles,
	linkTypes,
	trackNavigationBreadcrumbsClick,
}: BreadCrumbProps) => {
	// @ts-expect-error TS(2532): Object is possibly 'undefined'.
	const size = Math.min(linkTexts.length, linkUrls.length);
	const linkTextsCopy = clone(linkTexts);

	const onBreadcrumbClick = (index: any) => {
		trackNavigationBreadcrumbsClick?.(linkTypes[index]);
	};
	return (
		<BreadCrumbWrapper className='notranslate'>
			{linkTextsCopy.splice(0, size).map((text: any, index: any) => {
				// @ts-expect-error TS(2532): Object is possibly 'undefined'.
				const link = linkUrls[index];
				return (
					<LinkWrapper
						key={index}
						onClick={() => onBreadcrumbClick(index)}
					>
						{link !== '' ? (
							<LinkCTA
								href={link}
								text={text}
								title={linkTitles ? linkTitles[index] : ''}
								as='anchor'
								size='small'
							/>
						) : (
							<span
								className={
									index === size - 1 ? 'underline' : undefined
								}
								title={linkTitles ? linkTitles[index] : ''}
							>
								{text}
							</span>
						)}
						{index < size - 1 ? getRightArrowSvg() : null}
					</LinkWrapper>
				);
			})}
		</BreadCrumbWrapper>
	);
};

const getRightArrowSvg = () => (
	<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 451.8 451.8'>
		<path
			d='M345.4 248.3L151.2 442.6c-12.4 12.4-32.4 12.4-44.7 0 -12.4-12.4-12.4-32.4 0-44.7L278.3 225.9 106.4 54c-12.4-12.4-12.4-32.4 0-44.7 12.4-12.4 32.4-12.4 44.8 0l194.3 194.3c6.2 6.2 9.3 14.3 9.3 22.4C354.7 234 351.6 242.1 345.4 248.3z'
			fill='#888888'
		/>
	</svg>
);

export default BreadCrumb;
