import { useId } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Checkbox } from '@headout/eevee';

import TermsSection, {
	StyledTermsSection,
} from 'Containers/common/termsSection';

import Conditional from 'Components/common/conditional';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getVendorIdsForTours } from 'Utils/bookingUtils';
import { getPriceSaved } from 'Utils/breakupUtils';
import { isWhatsAppUser } from 'Utils/gen';
import {
	getBreakup,
	getDomainConfig,
	getUserGeoLocation,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import type { TRootState } from 'ReduxTypes/rootState';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { VendorDetails } from './compactBookingItineraryCard/components/vendorDetail';

const Layout = styled.div<{
	$extraBottomSpacing: boolean;
	$hasWhiteBackground: boolean;
}>`
	padding: 1rem;
	padding-bottom: ${({ $extraBottomSpacing }) =>
		$extraBottomSpacing ? '4.75rem' : '2.75rem'};
	background-color: ${({ $hasWhiteBackground }) =>
		$hasWhiteBackground ? colors.WHITE : colors.GREY_DS.G8};
	display: flex;
	flex-direction: column;
	margin-top: 1.5rem;
`;

const CheckBoxContainer = styled.div`
	display: flex;
	flex-direction: column;
	padding-bottom: 1rem;
	border-bottom: 1px solid ${colors.GREY_DS.G6};
	gap: 8px;
`;

const TermsLayout = styled.div`
	display: flex;
	flex-direction: column;
	gap: 0.25rem;
	padding-top: 1rem;
	${StyledTermsSection} {
		margin-bottom: revert;
	}
`;

const SubHeadingSmall = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)};
	color: ${colors.GREY_DS.G2};
`;

type CheckoutFootnoteProps = {
	host?: string;
	checkboxState?: boolean;
	onCheckboxToggle?: (...args: any[]) => any;
	isCombo?: boolean;
	openVendorSwipesheet: () => void;
};

export const CheckoutFootnote = ({
	checkboxState,
	onCheckboxToggle,
	host,
	isCombo,
	openVendorSwipesheet,
}: CheckoutFootnoteProps) => {
	const intl = useIntlAdapter();
	const { pricing, booking } = useBookingState();
	const { domainConfig, userCountryCode, breakup } = useAppSelector(
		(state: TRootState) => ({
			domainConfig: getDomainConfig(state),
			userCountryCode: getUserGeoLocation(state)?.userCountryCode,
			breakup: getBreakup(state),
		}),
	);

	const checkBoxId = useId();

	const priceSaved = getPriceSaved(breakup);
	const showUserSubscriptionCheckbox =
		domainConfig?.userSubscriptionBox?.show;
	const showTermsSection = domainConfig?.termsOfUsage?.show;
	const vendorIds = getVendorIdsForTours(!!isCombo, pricing, booking);
	const showVendorDetails = Array.isArray(vendorIds)
		? vendorIds.length > 0
		: vendorIds;

	return (
		<Layout
			$extraBottomSpacing={!!priceSaved}
			$hasWhiteBackground={
				!showUserSubscriptionCheckbox && !showTermsSection
			}
		>
			<Conditional if={showUserSubscriptionCheckbox}>
				<CheckBoxContainer>
					<Checkbox
						customLabel={
							<SubHeadingSmall>
								{isWhatsAppUser(userCountryCode)
									? intl.t(
											'CHECKOUT_PAGE.UNSUB_CHECKBOX_TEXT.WHATSAPP',
									  )
									: intl.t(
											'CHECKOUT_PAGE.UNSUB_CHECKBOX_TEXT.DEFAULT',
									  )}
							</SubHeadingSmall>
						}
						onCheckedChange={onCheckboxToggle}
						id={checkBoxId}
						size='small'
						variant='unstyled'
						hasCheckAnimation={false}
						defaultChecked={checkboxState ? 'yes' : 'no'}
						css={{
							'#checkbox-box': {
								height: '1rem',
								width: '1rem',
								marginTop: '0.125rem',
							},
							width: '100%',
							alignItems: 'flex-start',
							justifyContent: 'flex-start',
						}}
					/>
				</CheckBoxContainer>
			</Conditional>
			<Conditional if={showTermsSection || showVendorDetails}>
				<TermsLayout>
					<Conditional if={showVendorDetails}>
						<VendorDetails
							ids={
								(Array.isArray(vendorIds)
									? vendorIds
									: [vendorIds]) as string[]
							}
							openVendorSwipesheet={openVendorSwipesheet}
						/>
					</Conditional>
					<Conditional if={showTermsSection}>
						<TermsSection host={host} />
					</Conditional>
				</TermsLayout>
			</Conditional>
		</Layout>
	);
};
