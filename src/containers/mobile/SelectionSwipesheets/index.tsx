import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { css } from '@headout/pixie/css';

import { SwipesheetTitle } from 'Containers/mobile/SelectionSwipesheets/header';
import SelectPaxScreenMobile from 'Containers/mobile/selectPaxScreen';
import TimeList from 'Containers/mobile/timeList';

import Conditional from 'Components/common/conditional';
import { DraggableBottomSheet } from 'Components/common/draggableBottomSheet';
import { LanguageVariantSwipeSheet } from 'Components/mobile/languageVariantCardsSwipesheet';

import { checkIsMicroband, trackMwebDrawer } from 'Utils/analytics';
import { getAnalyticsFlowType, isComboVariant } from 'Utils/bookingFlowUtils';
import { sendCoralogixLog } from 'Utils/coralogix/log';
import {
	getBooking,
	getDomainConfig,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	MWEB_DRAWER_TYPES,
} from 'Constants/constants';

const ROUTES_STACK_KEY = 'selectionRoutesStack';

const getRoutesStack = () => {
	if (typeof window === 'undefined') return [];
	const stack = sessionStorage.getItem(ROUTES_STACK_KEY);
	return stack ? JSON.parse(stack) : [];
};

const updateRoutesStack = (path?: string, subStage?: string) => {
	if (typeof window === 'undefined') return;
	const stack = getRoutesStack();
	if (
		path &&
		!stack.find((route: string) => route.includes(`/${subStage}`))
	) {
		stack.push(path);
		sessionStorage.setItem(ROUTES_STACK_KEY, JSON.stringify(stack));
	}
};

const popRoutesStack = () => {
	if (typeof window === 'undefined') return;
	const stack = getRoutesStack();
	stack.pop();
	sessionStorage.setItem(ROUTES_STACK_KEY, JSON.stringify(stack));
};

const resetRoutesStack = () => {
	if (typeof window === 'undefined') return;
	sessionStorage.removeItem(ROUTES_STACK_KEY);
};

const commonTrayStyles = (isVisible: boolean) =>
	css({
		position: 'absolute',
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		paddingLeft: 'space.16',
		paddingRight: 'space.16',
		paddingTop: 'space.96',
		paddingBottom: '96px',
		transition: 'opacity 1s cubic-bezier(0, 0, 0.3, 1)',
		height: '100%',
		opacity: isVisible ? 1 : 0,
		zIndex: isVisible ? 1 : 0,
		visibility: isVisible ? 'visible' : 'hidden',
		overflow: 'scroll',
	});

const SelectionSwipesheets = ({
	showCartPage,
	onSwipesheetsClose,
}: {
	showCartPage?: boolean;
	onSwipesheetsClose?: (resetSelections?: boolean) => void;
}) => {
	const router = useRouter();

	const { id } = router.query as Record<string, string>;
	const pathname = router.asPath;

	const [_enableDrag, toggleDrag] = useState(true);

	const isTimeStage = pathname.includes(`/${BOOKING_FLOW_SUBSTAGE.TIME}`);
	const isPaxStage = pathname.includes(`/${BOOKING_FLOW_SUBSTAGE.PAX}`);
	const isVariantStage = pathname.includes(
		`/${BOOKING_FLOW_SUBSTAGE.VARIANT}`,
	);
	const isBaseSelectPath =
		pathname.includes(`/${BOOKING_FLOW_STAGE.SELECT}`) &&
		!isVariantStage &&
		!isTimeStage &&
		!isPaxStage;

	// Reset routes stack when we're on the base select path
	useEffect(() => {
		if (isBaseSelectPath) {
			resetRoutesStack();
		}
	}, [isBaseSelectPath]);

	const {
		booking: { filterValue, selectedTourId, selectedVariantId },
		pricing,
		product,
		mbName,
	} = useSelector(state => ({
		booking: getBooking(state, id),
		pricing: getPricing(state, id),
		product: getProduct(state, id),
		mbName: getDomainConfig(state)?.name,
	}));

	const isCombo = isComboVariant(pricing, selectedVariantId);

	const scrollContainerRef = useRef<HTMLDivElement>(null);

	const [isOpen, setOpen] = useState(
		isVariantStage || isTimeStage || isPaxStage,
	);

	const [selectionStage, setSelectionStage] = useState<
		'variant' | 'time' | 'pax' | null
	>(null);

	useEffect(() => {
		let timeoutId: ReturnType<typeof setTimeout>;
		timeoutId = setTimeout(() => {
			if (scrollContainerRef.current) {
				const scrollContainer = scrollContainerRef.current;

				const handleScroll = () => {
					if (scrollContainer.scrollTop > 100) {
						toggleDrag(false);
					} else {
						toggleDrag(true);
					}
				};

				scrollContainer.addEventListener('scroll', handleScroll);

				handleScroll();

				return () => {
					scrollContainer.removeEventListener('scroll', handleScroll);
				};
			}
		}, 350);
		return () => {
			clearTimeout(timeoutId);
		};
	}, [selectionStage]);

	const decideStage = (path?: string) => {
		const sendLog = (stageTriggered: string) =>
			sendCoralogixLog({
				title: 'decideStage',
				severity: 'INFO',
				category: 'selectionSwipesheets',
				methodName: 'decideStage',
				metaData: {
					path,
					stageTriggered,
				},
			});
		switch (true) {
			case path?.includes(`/${BOOKING_FLOW_SUBSTAGE.TIME}`):
				updateRoutesStack(path, BOOKING_FLOW_SUBSTAGE.TIME);
				setOpen(true);
				trackMwebDrawer({
					isOpen: false,
					flowType: getAnalyticsFlowType(product),
					tgid: Number(id),
					type: MWEB_DRAWER_TYPES.TIME_DRAWER,
					[ANALYTICS_PROPERTIES.MB_NAME]: checkIsMicroband(mbName),
				});
				setSelectionStage('time');
				sendLog('time');
				break;
			case path?.includes(`/${BOOKING_FLOW_SUBSTAGE.PAX}`):
				updateRoutesStack(path, BOOKING_FLOW_SUBSTAGE.PAX);
				setOpen(true);
				setSelectionStage('pax');
				sendLog('pax');
				break;
			case path?.includes(`/${BOOKING_FLOW_SUBSTAGE.VARIANT}`):
				updateRoutesStack(path, BOOKING_FLOW_SUBSTAGE.VARIANT);
				setOpen(true);
				setSelectionStage('variant');
				sendLog('variant');
				break;
			default:
				setOpen(false);
				sendLog('default');
				break;
		}
	};

	const onCloseSwipesheets = useCallback(() => {
		setSelectionStage(null);
		toggleDrag(true);
		const stack = getRoutesStack();
		if (stack.length > 0) {
			history.go(-stack.length);
			resetRoutesStack();
		}
		onSwipesheetsClose?.();
	}, [onSwipesheetsClose, router, selectionStage]);

	const handleBackButtonClick = useCallback(
		(previousStage: 'variant' | 'time' | null) => {
			const stack = getRoutesStack();
			if (stack.length > 0) {
				popRoutesStack();
				history.go(-1);
				setSelectionStage(previousStage);
			} else {
				onCloseSwipesheets();
			}
		},
		[router, setSelectionStage],
	);

	useEffect(() => {
		decideStage(router.asPath);
	}, []);

	useEffect(() => {
		const handleRouteChange = (updatedPath?: string) => {
			decideStage(updatedPath);
		};
		router.events.on('routeChangeStart', handleRouteChange);
		return () => {
			router.events.off('routeChangeStart', handleRouteChange);
		};
	}, []);

	const isVariantStageState = selectionStage === 'variant';
	const isTimeStageState = selectionStage === 'time';
	const isPaxStageState = selectionStage === 'pax';

	return (
		<Conditional if={isOpen}>
			<DraggableBottomSheet
				sheetHeight='75vh'
				onCloseCompletion={onCloseSwipesheets}
				enableDrag={false}
				dragLimit={50}
			>
				<SwipesheetTitle
					id={id}
					selectionStage={selectionStage}
					handleBackButtonClick={handleBackButtonClick}
					handleCloseButtonClick={() => {
						document.getElementById('bottomsheet-overlay')?.click();
					}}
				/>
				<div
					className={css({
						width: '100%',
						flex: 1,
						height: '100%',
					})}
				>
					<div
						className={commonTrayStyles(isVariantStageState)}
						ref={isVariantStageState ? scrollContainerRef : null}
					>
						{isVariantStageState && (
							<LanguageVariantSwipeSheet
								langSelected={filterValue}
								id={id ?? ''}
							/>
						)}
					</div>

					<div
						className={commonTrayStyles(isTimeStageState)}
						ref={isTimeStageState ? scrollContainerRef : null}
					>
						{isTimeStageState && (
							<TimeList
								id={id}
								tourId={selectedTourId}
								hidePageLoader
								preventMarginTop
								preventPaddingBottom
							/>
						)}
					</div>

					<div
						className={commonTrayStyles(isPaxStageState)}
						ref={isPaxStageState ? scrollContainerRef : null}
					>
						{isPaxStageState && (
							<SelectPaxScreenMobile
								// @ts-expect-error
								isRouteToRecommendationsPage={showCartPage}
								isCombo={isCombo}
								showInSwipesheet={false}
								addNegativeMargin
								shallowRoute
							/>
						)}
					</div>
				</div>
			</DraggableBottomSheet>
		</Conditional>
	);
};

export default SelectionSwipesheets;
