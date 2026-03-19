import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { onCLS, onFCP, onFID, onINP, onLCP, onTTFB } from 'web-vitals';

import { trackEvent } from 'Utils/analytics';
import {
	isProductionEnvironment,
	isTestingEnvironment,
} from 'Utils/envUtils';
import { sendWebVitalsToOmniscient } from 'Utils/omniscientUtils';
import PlatformUtils from 'Utils/platformUtils';

import { ANALYTICS_EVENTS } from 'Constants/analytics';

type TVitalsPayload = {
	worstInp: number;
	worstInpMeta?: {
		element: string;
		event: string | undefined;
	};
	lcp: number;
	fid: number;
	fcp: number;
	cls: number;
	ttfb: number;
	nextHydrationTime: number;
	nextBeforeHydrationTime?: number;
};

/**
 * Detects the browser name from the user agent string.
 * Returns a normalized browser name for Prometheus labels.
 */
const detectBrowser = (): string => {
	if (typeof navigator === 'undefined') return 'other';
	const ua = navigator.userAgent.toLowerCase();

	if (ua.includes('edg/') || ua.includes('edge/')) return 'Edge';
	if (ua.includes('opr/') || ua.includes('opera')) return 'Opera';
	if (ua.includes('samsungbrowser')) return 'Samsung';
	if (ua.includes('chrome') || ua.includes('crios')) return 'Chrome';
	if (ua.includes('firefox') || ua.includes('fxios')) return 'Firefox';
	if (ua.includes('safari')) return 'Safari';
	return 'other';
};

const useReportVitals = () => {
	// Redux selectors for page metadata
	const currentPage = useSelector((state: any) => state?.page?.currentPage);
	const currentPageRef = useRef(currentPage);
	currentPageRef.current = currentPage;

	const initialValues: TVitalsPayload = {
		fid: 0,
		lcp: 0,
		fcp: 0,
		cls: 0,
		worstInp: 0,
		ttfb: 0,
		nextHydrationTime: 0,
		nextBeforeHydrationTime: 0,
	};

	const trackerRef = useRef<TVitalsPayload>(initialValues);

	useEffect(() => {
		if (PlatformUtils.isIPhone()) return;

		// Observe Next.js-specific performance metrics
		const observeNextMetrics = () => {
			if (typeof window === 'undefined' || !window.performance) return;

			const observer = new PerformanceObserver(list => {
				list.getEntries().forEach(entry => {
					if (entry.name === 'Next.js-hydration') {
						trackerRef.current.nextHydrationTime = Number(
							entry.duration.toFixed(1),
						);
					} else if (entry.name === 'Next.js-before-hydration') {
						trackerRef.current.nextBeforeHydrationTime = Number(
							entry.duration.toFixed(1),
						);
					}
				});
			});

			try {
				observer.observe({ type: 'measure', buffered: true });
			} catch (e) {
				// Browser doesn't support this type of observation
			}

			return observer;
		};

		const metricsObserver = observeNextMetrics();

		onTTFB(metric => {
			trackerRef.current.ttfb = metric.value;
		});
		onLCP(
			metric => {
				if (metric.value > trackerRef.current.lcp)
					trackerRef.current.lcp = metric.value;
			},
			{
				reportAllChanges: true,
			},
		);
		onCLS(
			metric => {
				trackerRef.current.cls = metric.value;
			},
			{
				reportAllChanges: true,
			},
		);
		onFCP(
			metric => {
				trackerRef.current.fcp = metric.value;
			},
			{
				reportAllChanges: true,
			},
		);
		onFID(
			metric => {
				trackerRef.current.fid = metric.value;
			},
			{
				reportAllChanges: true,
			},
		);
		onINP(
			metric => {
				if (metric.value > trackerRef.current.worstInp) {
					trackerRef.current.worstInp = metric.value;
					const lastEntry = metric.entries[metric.entries.length - 1];
					const element = lastEntry?.target as HTMLElement;
					trackerRef.current.worstInpMeta = {
						element: element
							? `${element['tagName']} ${element['id']} ${element['className']}`
							: '',
						event: lastEntry?.name,
					};
				}
			},
			{
				reportAllChanges: true,
			},
		);

		return () => {
			metricsObserver?.disconnect();
		};
	}, []);

	useEffect(() => {
		if (PlatformUtils.isIPhone()) return;

		const timer = setTimeout(() => {
			const {
				cls,
				fcp,
				fid,
				lcp,
				ttfb,
				worstInp,
				worstInpMeta,
				nextHydrationTime,
				nextBeforeHydrationTime,
			} = trackerRef.current;
			const metrics = {
				LCP: lcp || null,
				FCP: fcp || null,
				CLS: cls || null,
				FID: fid || null,
				TTFB: ttfb || null,
				INP: worstInp || null,
				'INP Element': worstInpMeta?.element || null,
				'INP Event': worstInpMeta?.event || null,
				'Hydration Time': nextHydrationTime || null,
				'Before Hydration Time': nextBeforeHydrationTime || null,
			};

			// Send to GTM via dataLayer
			trackEvent({
				eventName: ANALYTICS_EVENTS.WEB_VITALS_CAPTURED,
				...metrics,
			});

			// Send to Omniscient only in test/prod environments
			if (!isTestingEnvironment() && !isProductionEnvironment()) {
				return;
			}

			// Only access browser APIs if in browser context
			if (
				typeof window === 'undefined' ||
				typeof navigator === 'undefined'
			) {
				return;
			}

			const isDesktop = PlatformUtils.isDesktop();
			const platform = isDesktop ? 'desktop' : 'mobile';
			const browser = detectBrowser();
			const mbType = window.location.hostname.replace(/^www\./, '');

			sendWebVitalsToOmniscient({
				event: ANALYTICS_EVENTS.WEB_VITALS_CAPTURED,
				browser,
				platform,
				pageType: (currentPageRef.current || 'unknown').toLowerCase(),
				mbType,
				appVersion: process.env.NEXT_PUBLIC_APP_VERSION || undefined,
				fcp: fcp || null,
				lcp: lcp || null,
				cls: cls || null,
				fid: fid || null,
				inp: worstInp || null,
				inpElement: worstInpMeta?.element || null,
				inpEvent: worstInpMeta?.event || null,
				ttfb: ttfb || null,
				hydrationTime: nextHydrationTime || null,
				beforeHydrationTime: nextBeforeHydrationTime || null,
			});
		}, 12000);

		return () => {
			clearTimeout(timer);
		};
	}, []);
};

export default useReportVitals;
