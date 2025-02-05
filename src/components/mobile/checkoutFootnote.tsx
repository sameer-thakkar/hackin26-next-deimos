import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import TermsSection, {
	StyledTermsSection,
} from 'Containers/common/termsSection';

import Checkbox, { CheckboxWrapper } from 'Components/common/checkbox';
import Conditional from 'Components/common/conditional';

import { getPriceSaved } from 'Utils/breakupUtils';
import { isWhatsAppUser } from 'Utils/gen';
import {
	getBreakup,
	getDomainConfig,
	getUserGeoLocation,
} from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const Layout = styled.div<{
	$extraBottomSpacing: boolean;
	$hasWhiteBackground: boolean;
}>`
	padding: 1rem;
	padding-bottom: ${({ $extraBottomSpacing }) =>
		$extraBottomSpacing ? '3.125rem' : '1.75rem'};
	background-color: ${({ $hasWhiteBackground }) =>
		$hasWhiteBackground ? colors.WHITE : colors.GREY_DS.G8};
	display: flex;
	flex-direction: column;
`;

const CheckBoxContainer = styled.div`
	display: flex;
	flex-direction: column;
	padding-bottom: 0.75rem;
	border-bottom: 1px solid ${colors.GREY_DS.G6};
	gap: 8px;

	${CheckboxWrapper} {
		margin-top: revert;
		display: flex;
		align-items: center;

		.checkbox {
			width: 1rem;
			height: 1rem;
			border: 1px solid ${colors.GREY_DS.G6};
			background-color: ${colors.GREY_DS.G7};
			margin-right: 0.5rem;

			&.checked {
				background-color: ${colors.PURPS};
				border: 1px solid ${colors.PURPS};
			}
		}
	}
`;

const TermsLayout = styled.div`
	padding-top: 0.5rem;
	${StyledTermsSection} {
		margin-bottom: revert;
	}
`;

const TextSmall = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	color: ${colors.GREY_DS.G2};
`;

const SubHeadingSmall = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)};
	color: ${colors.GREY_DS.G2};
`;

type CheckoutFootnoteProps = {
	host?: string;
	checkboxState?: boolean;
	onCheckboxToggle?: (...args: any[]) => any;
};

export const CheckoutFootnote = ({
	checkboxState,
	onCheckboxToggle,
	host,
}: CheckoutFootnoteProps) => {
	const { domainConfig, userCountryCode, breakup } = useSelector(
		(state: RootStateOrAny) => ({
			domainConfig: getDomainConfig(state),
			userCountryCode: getUserGeoLocation(state)?.userCountryCode,
			breakup: getBreakup(state),
		}),
	);

	const priceSaved = getPriceSaved(breakup);
	const showUserSubscriptionCheckbox =
		domainConfig?.userSubscriptionBox?.show;
	const showTermsSection = domainConfig?.termsOfUsage?.show;

	return (
		<Layout
			$extraBottomSpacing={!!priceSaved}
			$hasWhiteBackground={
				!showUserSubscriptionCheckbox && !showTermsSection
			}
		>
			<Conditional if={showUserSubscriptionCheckbox}>
				<CheckBoxContainer>
					<TextSmall>
						{strings.CHECKOUT_PAGE.SUBSCRIPTION_TEXT}
					</TextSmall>
					<Checkbox
						checked={checkboxState}
						onToggle={onCheckboxToggle}
						renderSmallerCheckMark
						isMobile
					>
						<SubHeadingSmall>
							{isWhatsAppUser(userCountryCode)
								? strings.CHECKOUT_PAGE.UNSUB_CHECKBOX_TEXT
										.WHATSAPP
								: strings.CHECKOUT_PAGE.UNSUB_CHECKBOX_TEXT
										.DEFAULT}
						</SubHeadingSmall>
					</Checkbox>
				</CheckBoxContainer>
			</Conditional>
			<Conditional if={showTermsSection}>
				<TermsLayout>
					<TermsSection host={host} />
				</TermsLayout>
			</Conditional>
		</Layout>
	);
};
