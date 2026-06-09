import React from 'react';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Button } from '@headout/eevee';

import Conditional from 'Components/common/conditional';
import DateTimeDetails from 'Components/common/seatmapSelectPage/dateTimeDetails';

import { HelpIconMobileSvg } from 'Assets/svg/feedPage';
import { HelpIconLight } from 'Assets/svg/header/HelpIconLight';

import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { isExternalSeatmapProduct } from 'Utils/bookingFlowUtils';
import { getDomainConfig } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { BOOKING_FLOW_STAGE } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const HeaderTitle = styled.h1<{
	$isTransparent: boolean;
	$isCheckoutExperiment: boolean;
}>`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
	color: ${({ $isTransparent }) =>
		$isTransparent ? colors.WHITE : colors.GREY_DS.G2};
	width: 100%;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	display: inline-block;
	vertical-align: top;
	box-sizing: border-box;
`;

const HeaderWrapper = styled.div<{
	$showDateTime?: boolean;
	$isCheckoutExperiment?: boolean;
	$isSelectPageExperiment?: boolean;
}>`
	display: flex;
	align-items: center;
	width: 100%;
	.header-chat-button {
		position: absolute;
		right: ${({ $isCheckoutExperiment }) =>
			$isCheckoutExperiment ? '0.25rem' : '0.75rem'};
		z-index: 999;
		top: ${({ $showDateTime }) => $showDateTime && '0'};
	}
`;

const HeaderContainer = styled.div`
	display: flex;
	vertical-align: middle;
	align-items: center;
	height: 2.5rem;
	margin: 0 auto;
	position: relative;
	width: 100%;
	max-width: calc(100vw - 10rem);

	.close-button-wrapper {
		width: 3.125rem;
		padding: 0.9375rem;
		z-index: 1;
	}
`;

const HeaderContent = styled.div<{ $isTransparent: boolean }>`
	color: ${({ $isTransparent }) =>
		$isTransparent ? colors.WHITE : colors.GREY_DS.G2};
	text-align: center;
	display: flex;
	flex-direction: column;
	gap: 0.75rem;
	width: 100%;
`;

type BookingFlowHeaderProps = {
	title?: string;
	stage?: string;
	booking?: any;
	host: string;
	showHelpLink: boolean;
	product?: any;
	router?: any;
	isTransparent?: boolean;
	showDateTime?: boolean;
	isExperimentalSelectPage?: boolean;
	useCustomTitle?: boolean;
};

const BookingFlowHeader = ({
	stage,
	showHelpLink,
	product,
	title,
	isTransparent = false,
	showDateTime,
	isExperimentalSelectPage,
	useCustomTitle = false,
}: BookingFlowHeaderProps) => {
	const intl = useIntlAdapter();
	const getTitle = () =>
		stage === BOOKING_FLOW_STAGE.CHECKOUT && !useCustomTitle
			? intl.t('CPCB_CONFIRM_N_PAY')
			: isExperimentalSelectPage && !useCustomTitle
			? intl.t('NEW_SELECT_PAGE.SELECT_OPTIONS')
			: title;

	return (
		<HeaderWrapper
			$showDateTime={showDateTime}
			$isCheckoutExperiment={useCustomTitle}
			$isSelectPageExperiment={isExperimentalSelectPage}
		>
			<HeaderContainer>
				<HeaderContent $isTransparent={isTransparent}>
					<HeaderTitle
						$isTransparent={isTransparent}
						$isCheckoutExperiment={useCustomTitle}
					>
						{getTitle()}
					</HeaderTitle>
					<Conditional if={showDateTime}>
						<DateTimeDetails
							id={product?.id}
							openDateTimeDrawerOnClick
							isSeatmapSelectPage={
								stage === BOOKING_FLOW_STAGE.SEATMAP_SELECT ||
								isExternalSeatmapProduct(product)
							}
						/>
					</Conditional>
				</HeaderContent>
			</HeaderContainer>

			<Conditional if={showHelpLink}>
				<Button
					as={'anchor'}
					href={'/help/'}
					size='medium'
					variant='primary'
					onClick={() =>
						trackEvent({
							eventName: 'Help Navbar Button Clicked',
						})
					}
					state={'default'}
					className='header-chat-button'
					btnType='transparent'
					icon={
						isTransparent ? (
							<HelpIconLight />
						) : (
							<HelpIconMobileSvg />
						)
					}
				/>
			</Conditional>
		</HeaderWrapper>
	);
};

const mapStateToProps = (state: any) => ({
	showHelpLink: getDomainConfig(state)?.['showHelpLink'],
});

const ConnectedBookingFlowHeader = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) => mapStateToProps(state));
	return <BookingFlowHeader {...ownProps} {...stateProps} />;
};

export default withRouter(ConnectedBookingFlowHeader as any) as any; // TODO: Define return type
