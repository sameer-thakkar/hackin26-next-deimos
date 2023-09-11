import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import DangerousHTML from 'Components/common/dangerousHTML';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import LoginWrapper from 'Components/common/loginWrapper';
import BreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';

import { CashbackCoin } from 'Assets/svg/checkout/CashbackCoin';

import { useCookies } from 'Hooks/useCookies';
import { getRemValuesForStyling } from 'Utils/stylingUtils';
import { isNormalUser } from 'Utils/userUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { useBookingContext } from '../hooks/BookingStateContext';
import { useBreakupContext } from '../hooks/useBreakupContext';
import { usePaxDetailContext } from '../hooks/usePaxDetailContext';

const Layout = styled.div`
	background-color: ${colors.GREY_DS.G8};
	border-bottom-left-radius: 12px;
	border-bottom-right-radius: 12px;
	${getRemValuesForStyling({
		'margin-top': -12,
	})}
`;

const Container = styled.div<{ $isMobile: boolean }>`
	${({ $isMobile }) =>
		$isMobile
			? getRemValuesForStyling({
					'padding-top': 24,
					'padding-left': 12,
					'padding-right': 12,
					'padding-bottom': 12,
			  })
			: getRemValuesForStyling({
					'padding-top': 28,
					'padding-left': 16,
					'padding-right': 16,
					'padding-bottom': 16,
			  })};
	display: flex;
	align-items: center;
	gap: 1rem;
`;

const Amount = styled.div`
	display: flex;
	flex-direction: column;
	flex: 1;
`;

const PromoHeading = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
`;

const PromoSubHeading = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	color: ${colors.GREY['88']};
`;

export const Cashback = ({
	seatNumbers,
	isMobile = false,
}: {
	seatNumbers?: string[];
	isMobile?: boolean;
}) => {
	const cookies = useCookies();
	const { cashbackAmount, cashbackAsString } = useBreakupContext();
	const { user } = useBookingContext();
	const { pricesWithSelections } = usePaxDetailContext({ seatNumbers });
	const renderCashbackBlock =
		isNormalUser(cookies) &&
		cashbackAmount > 0 &&
		pricesWithSelections.length !== 0;

	const mobileLoginPromptSection = (
		<div className={user ? 'product-page-tooltip' : 'content-wrapper'}>
			{user ? (
				<LSpan className='block'>
					{strings.formatString(
						strings.BBC_CASHBACK_INFO,
						cashbackAsString || '',
					)}
				</LSpan>
			) : (
				<LSpan className='block'>
					{strings.formatString(
						strings.BBC_LOGIN_INFO,
						cashbackAsString || '',
					)}
				</LSpan>
			)}
			<LoginWrapper user={user} />
		</div>
	);

	const desktopLoginPromptSection = (
		<div>
			<LSpan className='block'>
				{user
					? strings.formatString(
							strings.BBC_CASHBACK_INFO,
							<b>{cashbackAsString}</b> || '',
					  )
					: strings.formatString(
							strings.BBC_LOGIN_INFO,
							<b>{cashbackAsString}</b> || '',
					  )}
			</LSpan>
			<LoginWrapper className='mt-1.5' user={user} />
		</div>
	);

	return (
		<Conditional if={renderCashbackBlock}>
			<Layout>
				<Container $isMobile={isMobile}>
					<CashbackCoin />
					<Amount>
						<BreakupItemTooltip
							tooltipHTML={
								isMobile
									? mobileLoginPromptSection
									: desktopLoginPromptSection
							}
							tooltipType='cashback'
							showInfoIconOnMobile={false}
						>
							<PromoHeading>
								<DangerousHTML
									html={
										user
											? strings.formatString(
													strings
														.CP_BREAKUP_SECTION_TYPES
														.CASHBACK_UNDERLINED
														.LOGGED_IN,
													cashbackAsString,
											  )
											: strings.formatString(
													strings
														.CP_BREAKUP_SECTION_TYPES
														.CASHBACK_UNDERLINED
														.GUEST,
													cashbackAsString,
											  )
									}
								/>
							</PromoHeading>
						</BreakupItemTooltip>
						<PromoSubHeading>
							{
								strings.CP_BREAKUP_SECTION_TYPES
									.CASHBACK_BLOCK_SUBHEADING
							}
						</PromoSubHeading>
					</Amount>
				</Container>
			</Layout>
		</Conditional>
	);
};
