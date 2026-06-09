import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import DismissableBanner, {
	BannerContainer,
} from 'Components/common/dismissableBanner';

import { GlobeIcon } from 'Assets/svg/header/GlobeIcon';

import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { getCurrency, getPriceDelta } from 'Utils/breakupUtils';
import { formatPrice as formatPriceUtil } from 'Utils/currencyUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getBreakup } from 'Utils/stateUtils';
import { removePageQuery } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { QUERY_PARAM } from 'Constants/constants';

const StyledLivePriceBanner = styled.div`
	${BannerContainer} {
		position: fixed;
		bottom: 2.625rem;
		z-index: 1001;
		max-width: 75rem;
		width: 100%;
		filter: drop-shadow(0px 0px 1px rgba(0, 0, 0, 0.1))
			drop-shadow(0px 2px 8px rgba(0, 0, 0, 0.1));
	}

	@media (max-width: 768px) {
		${BannerContainer} {
			max-width: unset;
			width: auto;
			margin: 0 1rem;
			bottom: calc(4.5rem + 1rem); // bottom bar + 1rem offset
			filter: unset;
			box-shadow: 0px -1px 2px rgba(0, 0, 0, 0.08),
				0px 4px 8px rgba(0, 0, 0, 0.12);
		}
	}
`;

const LivePriceBanner = () => {
	const intl = useIntlAdapter();
	const isMobile = PlatformUtils.isDesktop();
	const { query } = useRouter();
	const { [QUERY_PARAM.LIVE_PRICE_DISMISS]: livePriceDismiss } = query;
	const { priceDelta, currency } = useAppSelector(state => {
		const breakup = getBreakup(state);
		const priceDelta = getPriceDelta(breakup);
		const currency = getCurrency(breakup);

		return {
			priceDelta,
			currency,
		};
	});
	const hasPriceIncreased = priceDelta > 0;
	const formatPrice = (price: number) => formatPriceUtil(price, currency);

	const trackOnClose = () => {
		removePageQuery(QUERY_PARAM.LIVE_PRICE_DISMISS);
		delete query[QUERY_PARAM.LIVE_PRICE_DISMISS];
		trackEvent({
			eventName:
				ANALYTICS_EVENTS.CHECKOUT_PAGE.PRICE_CHANGE_BANNER_CLOSED,
		});
	};

	if (!priceDelta || priceDelta <= 0 || !livePriceDismiss) return null;

	return (
		<StyledLivePriceBanner>
			<DismissableBanner
				title={
					hasPriceIncreased
						? intl.t('LIVE_PRICE.PRICE_INCREASE.TITLE')
						: intl.formatMessage(
								'LIVE_PRICE.PRICE_DECREASE.TITLE',
								formatPrice(Math.abs(priceDelta)),
						  )
				}
				description={intl.formatMessage(
					'LIVE_PRICE.PRICE_INCREASE.SUB_TEXT',
					formatPrice(Math.abs(priceDelta)),
				)}
				icon={<GlobeIcon isMobile={isMobile} />}
				onClose={trackOnClose}
			/>
		</StyledLivePriceBanner>
	);
};

export default LivePriceBanner;
