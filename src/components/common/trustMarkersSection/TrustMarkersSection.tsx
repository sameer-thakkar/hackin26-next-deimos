import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';

import TrustpilotWidget from '@headout/espeon/components/TrustpilotWidget';
import { WhyWithHOSection } from '@headout/espeon/components/WhyWithHOSection';
import FlexibleBooking from '@headout/onix/web/spot-illustrations/trust-markers/FlexibleBooking';
import Support from '@headout/onix/web/spot-illustrations/trust-markers/Support';

import { HOPromiseSvg } from 'Assets/svg/trustMarkers/HOPromiseSvg';

import { trackEvent } from 'Utils/analytics';
import { getGuestCount } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { FALLBACK_GUEST_COUNT } from 'Constants/constants';

import {
	GUARANTEE_PATH,
	HEADOUT_GUARANTEE_BASE_URL,
	TRUST_MARKER_ILLUSTRATION_HEIGHT,
	TRUST_MARKERS_I18N_KEYS,
} from './constants';
import type { TTrustMarkersSectionProps } from './types';

export const TrustMarkersSection = ({
	isMobile = false,
	lang,
	analyticsPlacement,
}: TTrustMarkersSectionProps) => {
	const intl = useIntlAdapter();
	const guestCount = useSelector(getGuestCount);
	const guestCountMillions = useMemo(
		() =>
			guestCount === FALLBACK_GUEST_COUNT
				? FALLBACK_GUEST_COUNT
				: Math.floor(guestCount / 1e6),
		[guestCount],
	);
	const isDesktop = !isMobile;
	const guaranteeUrl = `${HEADOUT_GUARANTEE_BASE_URL}/${lang}/${GUARANTEE_PATH}`;

	const knowMoreClickTracker = useCallback(() => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.GUARANTEE_PROGRAM_CLICKED,
			[ANALYTICS_PROPERTIES.PLACEMENT]: analyticsPlacement,
		});
	}, [analyticsPlacement]);

	const items = useMemo(
		() => [
			{
				title: intl.t(TRUST_MARKERS_I18N_KEYS.BOOKING_PROTECTION_TITLE),
				subtext: intl.t(
					TRUST_MARKERS_I18N_KEYS.BOOKING_PROTECTION_SUBTEXT,
				),
				svg: <HOPromiseSvg />,
				gotolink: {
					label: intl.t(TRUST_MARKERS_I18N_KEYS.KNOW_MORE_LABEL),
					url: guaranteeUrl,
					onClick: knowMoreClickTracker,
				},
			},
			{
				title: intl.t(TRUST_MARKERS_I18N_KEYS.FLEXIBLE_BOOKINGS_TITLE),
				subtext: intl.t(
					TRUST_MARKERS_I18N_KEYS.FLEXIBLE_BOOKINGS_SUBTEXT,
				),
				svg: (
					<FlexibleBooking
						height={TRUST_MARKER_ILLUSTRATION_HEIGHT}
					/>
				),
			},
			{
				title: intl.t(TRUST_MARKERS_I18N_KEYS.TRIP_SUPPORT_TITLE),
				subtext: intl.t(TRUST_MARKERS_I18N_KEYS.TRIP_SUPPORT_SUBTEXT),
				svg: <Support height={TRUST_MARKER_ILLUSTRATION_HEIGHT} />,
			},
			{
				component: (
					<TrustpilotWidget
						subText={intl.t(
							TRUST_MARKERS_I18N_KEYS.TRUSTPILOT_SUBTEXT,
						)}
						isDesktop={isDesktop}
					/>
				),
			},
		],
		[knowMoreClickTracker, isDesktop, intl, guaranteeUrl],
	);

	return (
		<WhyWithHOSection
			title={intl.formatMessage(
				TRUST_MARKERS_I18N_KEYS.TRUSTED_BY_GUEST_COUNT,
				guestCountMillions,
			)}
			isDesktop={isDesktop}
			items={items}
		/>
	);
};
