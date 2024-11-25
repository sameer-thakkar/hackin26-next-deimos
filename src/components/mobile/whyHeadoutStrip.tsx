import React from 'react';
import { connect, useSelector } from 'react-redux';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import {
	CustomerSupportMobile,
	FeatureMediaMobile,
	HappyCustomersMobile,
	TrustPilotLogoMobile,
} from 'Assets/svg/trust';

import { getDomainConfig, getGuestCount } from 'Utils/stateUtils';
import { doesCurrentRouteIncludeString } from 'Utils/urlUtils';

import { FALLBACK_GUEST_COUNT } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const WhyHeadoutContainer = styled.div<{
	$marginTopOverride?: string;
}>`
	margin: 3rem 1.5rem;
	margin-top: ${({ $marginTopOverride }) => $marginTopOverride || '3rem'};

	&.is-collections-page {
		margin: 0 1rem 3rem 1rem;
	}

	.payment-section-wrapper + & {
		margin: 0 1.5rem 3rem;
	}

	.title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY_DS.G2};
	}

	.content {
		display: flex;
		flex-wrap: wrap;
		margin-top: 1.5rem;
		justify-content: space-between;
	}

	.why-headout-block {
		width: calc(50vw - 2rem);
		margin-bottom: 1.75rem;

		.block-title {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
			margin: 0.75rem 0 0.25rem;
			display: block;
			color: ${colors.GREY_DS.G2};
		}

		.block-description {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
			color: ${colors.GREY_DS.G3};
		}

		.block-svg {
			margin-bottom: 0.75rem;
			height: 3.75rem;
		}
	}
`;

type WhyHeadoutStripProps = {
	showWhyHeadoutBlock?: boolean;
	className?: string;
	marginTopOverride?: string;
};
const WhyHeadoutStrip = ({
	// @ts-expect-error TS(2339): Property 'router' does not exist on type 'WhyHeado... Remove this comment to see the full error message
	router: location,
	showWhyHeadoutBlock,
	className = '',
	marginTopOverride,
}: WhyHeadoutStripProps) => {
	const guestCount = useSelector(state => {
		return getGuestCount(state);
	});

	const shouldHideStrip = () => {
		const isConfirmationPage = doesCurrentRouteIncludeString(
			'confirmation',
			location,
		);

		if (isConfirmationPage) {
			return false;
		}

		return !showWhyHeadoutBlock;
	};

	if (shouldHideStrip()) {
		return null;
	}

	const totalServed =
		guestCount === FALLBACK_GUEST_COUNT
			? FALLBACK_GUEST_COUNT
			: Math.floor(guestCount / 1e6);

	const getSvg = (svg: any) => {
		if (svg === 'happy-customers-mobile')
			return (
				<HappyCustomersMobile
					className='block-svg'
					aria-label='Happy customers icon'
					role='img'
				/>
			);
		else if (svg === 'trustpilot-logo-mobile')
			return (
				<TrustPilotLogoMobile
					className='block-svg'
					aria-label='Trustpilot logo'
					role='img'
				/>
			);
		else if (svg === 'feature-media-mobile')
			return (
				<FeatureMediaMobile
					className='block-svg'
					aria-label='TechCrunch and Apple logo'
					role='img'
				/>
			);
		else
			return (
				<CustomerSupportMobile
					className='block-svg'
					aria-label='24x7 Help Center icon'
					role='img'
				/>
			);
	};

	const getWhyBlock = (svg: any, title: any, description: any) => (
		<div className='why-headout-block'>
			{getSvg(svg)}
			<p className='block-title'>{title}</p>
			<span className='block-description'>{description}</span>
		</div>
	);

	return (
		<WhyHeadoutContainer
			$marginTopOverride={marginTopOverride}
			className={className}
		>
			<h2 className='title'>
				{strings.formatString(strings.GWHS_TITLE_DESKTOP, totalServed)}
			</h2>
			<div className='content'>
				{getWhyBlock(
					'happy-customers-mobile',
					strings.formatString(
						strings.GWHS_ITEMS_MOBILE[0].title,
						totalServed,
					),
					strings.GWHS_ITEMS_MOBILE[0].description,
				)}
				{getWhyBlock(
					'trustpilot-logo-mobile',
					'4.4/5',
					strings.GWHS_ITEMS_MOBILE[1].description,
				)}
				{getWhyBlock(
					'feature-media-mobile',
					strings.GWHS_ITEMS_MOBILE[2].title,
					strings.GWHS_ITEMS_MOBILE[2].description,
				)}
				{getWhyBlock(
					'customer-support-mobile',
					strings.GWHS_ITEMS_DESKTOP[3].title,
					strings.GWHS_ITEMS_DESKTOP[3].description,
				)}
			</div>
		</WhyHeadoutContainer>
	);
};

const mapStateToProps = (state: any) => ({
	showWhyHeadoutBlock: getDomainConfig(state)?.['showWhyHeadoutBlock'],
});

export default withRouter(connect(mapStateToProps, null)(WhyHeadoutStrip));
