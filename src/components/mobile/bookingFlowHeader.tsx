import React from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';
import { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';

import { HelpIconMobileSvg } from 'Assets/svg/feedPage';

import { trackEvent } from 'Utils/analytics';
import { truncateWithEllipsis } from 'Utils/gen';
import { getDomainConfig } from 'Utils/stateUtils';
import { getApiString } from 'Utils/urlUtils';

import { BOOKING_FLOW_STAGE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const HeaderTitle = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
`;

const HeaderWrapper = styled.div`
	display: flex;
	align-items: center;
	width: 100%;

	.header-chat-button {
		position: absolute;
		right: 2.4rem;
		text-decoration: none;
		line-height: 1em;
		z-index: 999;
		height: 2rem;
		width: 2rem;
	}
`;

const HeaderContainer = styled.div`
	display: flex;
	vertical-align: middle;
	align-items: center;
	height: 4em;
	margin: 0 auto;
	position: relative;

	.close-button-wrapper {
		width: 5em;
		padding: 1.5em;
		z-index: 1;
	}
`;

const HeaderContent = styled.div`
	color: ${colors.GREY_DS.G2};
	text-align: center;
`;

type BookingFlowHeaderProps = {
	title?: string;
	stage?: string;
	booking?: any;
	host: string;
	showHelpLink: boolean;
	product?: any;
	router?: any;
};

const BookingFlowHeader = ({
	stage,
	showHelpLink,
	product,
	router,
	title,
}: BookingFlowHeaderProps) => {
	const {
		query: { lang = 'en' },
	} = router;
	const { urlSlugs } = product;

	const getTitle = () =>
		stage === BOOKING_FLOW_STAGE.CHECKOUT
			? strings.CPCB_CONFIRM_N_PAY
			: truncateWithEllipsis({ text: title, limit: 25 });

	return (
		<HeaderWrapper>
			<HeaderContainer>
				<HeaderContent>
					<Link
						passHref
						prefetch={false}
						href={
							urlSlugs?.[getApiString(lang)] ||
							urlSlugs?.[getApiString('en')]
						}
					>
						<a>
							<HeaderTitle>{getTitle()}</HeaderTitle>
						</a>
					</Link>
				</HeaderContent>
			</HeaderContainer>

			<Conditional if={showHelpLink}>
				{/* @ts-expect-error TS(2322): Type '{ children: Element; prefetch: false; href: ... Remove this comment to see the full error message */}
				<Link prefetch={false} href={'/help'} to={'/help'}>
					<a
						className='header-chat-button block'
						href={'/help'}
						onClick={() =>
							trackEvent({
								eventName: 'Help Navbar Button Clicked',
							})
						}
					>
						<HelpIconMobileSvg />
					</a>
				</Link>
			</Conditional>
		</HeaderWrapper>
	);
};

const mapStateToProps = (state: any) => ({
	showHelpLink: getDomainConfig(state)?.['showHelpLink'],
});

// @ts-expect-error TS(2345): Argument of type 'ConnectedComponent<({ stage, sho... Remove this comment to see the full error message
export default withRouter(connect(mapStateToProps, null)(BookingFlowHeader));
