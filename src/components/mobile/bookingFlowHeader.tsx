import React from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';
import { withRouter } from 'next/router';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import DateTimeDetails from 'Components/common/seatmapSelectPage/dateTimeDetails';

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

const HeaderWrapper = styled.div<{ showDateTime?: boolean }>`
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
		top: ${({ showDateTime }) => showDateTime && '1.6rem'};
	}
`;

const HeaderContainer = styled.div`
	display: flex;
	vertical-align: middle;
	align-items: center;
	height: 4rem;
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
	display: flex;
	flex-direction: column;
	gap: 1.2rem;
`;

type BookingFlowHeaderProps = {
	title?: string;
	stage?: string;
	booking?: any;
	host: string;
	showHelpLink: boolean;
	product?: any;
	router?: any;
	showDateTime?: boolean;
};

const BookingFlowHeader = ({
	stage,
	showHelpLink,
	product,
	router,
	title,
	showDateTime,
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
		<HeaderWrapper showDateTime={showDateTime}>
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
					<Conditional if={showDateTime}>
						<DateTimeDetails
							id={product?.id}
							openDateTimeDrawerOnClick
							isSeatmapSelectPage={
								stage === BOOKING_FLOW_STAGE.SEATMAP_SELECT
							}
						/>
					</Conditional>
				</HeaderContent>
			</HeaderContainer>

			<Conditional if={showHelpLink}>
				<Link prefetch={false} href={'/help/'} passHref>
					<a
						className='header-chat-button block'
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
