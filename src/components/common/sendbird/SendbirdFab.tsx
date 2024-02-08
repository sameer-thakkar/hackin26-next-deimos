import React, {
	Fragment,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { BaseRouter } from 'next/dist/shared/lib/router/router';
import { read, write } from 'store/storages/localStorage';

import { trackTravelAssistantEnabled } from '@headout/aqua';

import { addStyleToHideChatWidget } from 'Utils/chatUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	closeSendbirdOverlay,
	FLUFFY_LOCAL_STORAGE_KEYS,
} from 'Utils/sendbirdUtils';
import {
	getDomainConfig,
	getIsFluffyActive,
	getIsSendbirdOverlayOpen,
	getSendbirdDesktopOverlayExitAnimation,
	getSendbirdUserContextSlice,
	getUser,
} from 'Utils/stateUtils';
import {
	checkRouteMatch,
	isCityPageUrl,
	isHomePageUrl,
	isManageBookingPageUrl,
} from 'Utils/urlUtils';

import { setDomainConfig } from 'Actions/domainConfig';
import {
	setEnableSendbirdDesktopOverlayExitAnimation,
	setIsFluffyActive,
	setSendbirdOverlayState,
	setSendbirdUserContext,
} from 'Actions/sendbird';
import { ISendbirdUser } from 'Reducers/sendbird';

import Conditional from '../conditional';

import { IntroBubble } from './assets/svgs/IntroBubble';
import { IntroBubbleDesktop } from './assets/svgs/IntroBubbleDesktop';
import { SendbirdFabAnimationHandler } from './FabAnimationHandler';
import { SendbirdReviewSheet } from './ReviewSheet';
import { SBFabContentContainer } from './styles';

interface ISendbirdFab {
	location: BaseRouter;
}

const isDesktop = PlatformUtils.isDesktop();
const SCALE_DOWN_TO_ZERO_CLASSNAME = 'scale-down-to-0';
let timeoutId: NodeJS.Timeout;

export const SendbirdFab = (props: ISendbirdFab) => {
	const { location } = props;
	const { query } = location || {};
	const { is_fluffy_animation_shown } = query || {};
	const pathname = location?.pathname || '';

	const isHomePage = isHomePageUrl(pathname);
	const isCityPage = isCityPageUrl(pathname);

	const isManageBookingPage = isManageBookingPageUrl(pathname);
	const locationHasFooter = isHomePage || isManageBookingPage || isCityPage;

	const [displayFab, setDisplayFab] = useState<boolean>(false);
	const [displayIntroBubble, setDisplayIntroBubble] =
		useState<boolean>(false);
	const [isAnimationAlreadyShown, setIsAnimationAlreadyShown] =
		useState<boolean>(false);

	const travelAssistantEnabledTracked = useRef<Boolean>(false);
	const fabIntroBubbleRef = useRef<HTMLDivElement>(null);

	const dispatch = useDispatch();
	const {
		globalUser,
		sendbirdUser,
		isFluffyActive,
		isSendbirdOverlayOpen,
		enableDesktopExitAnimation,
		domainConfig,
	} = useSelector(state => ({
		globalUser: getUser(state),
		sendbirdUser: getSendbirdUserContextSlice(state),
		isFluffyActive: getIsFluffyActive(state),
		isSendbirdOverlayOpen: getIsSendbirdOverlayOpen(state),
		enableDesktopExitAnimation:
			getSendbirdDesktopOverlayExitAnimation(state),
		domainConfig: getDomainConfig(state),
	}));

	const isFluffyAnimationShownOnMB = useMemo(
		() => is_fluffy_animation_shown === 'true', //query params are strings
		[is_fluffy_animation_shown],
	);

	const shouldShowSendbirdFab = useMemo(
		() =>
			Boolean(sendbirdUser) &&
			(checkRouteMatch('/confirmation', location) ||
				checkRouteMatch('/manage-booking/', location) ||
				checkRouteMatch('/collection', location) ||
				checkRouteMatch('/profile/booking', location) ||
				isManageBookingPage ||
				isHomePage ||
				isCityPage),
		[isCityPage, isHomePage, isManageBookingPage, location, sendbirdUser],
	);

	const disableLivechat = () => {
		dispatch(
			setDomainConfig({
				...domainConfig,
				disableLiveChat: true,
			}),
		);
	};

	const onFluffyIconClick = useCallback(() => {
		if (!isDesktop) {
			dispatch(setSendbirdOverlayState(!isSendbirdOverlayOpen));
			return;
		}

		const timeoutDuration = isSendbirdOverlayOpen ? 250 : 0;
		dispatch(
			setEnableSendbirdDesktopOverlayExitAnimation(isSendbirdOverlayOpen),
		);

		clearTimeout(timeoutId);
		timeoutId = setTimeout(() => {
			dispatch(setSendbirdOverlayState(!isSendbirdOverlayOpen));
		}, timeoutDuration);
	}, [isSendbirdOverlayOpen]);

	const calculateIsSendbirdOverlayOpen = (): boolean => {
		if (!isDesktop) {
			return isSendbirdOverlayOpen;
		}

		return isSendbirdOverlayOpen && !enableDesktopExitAnimation;
	};

	const handleIntroBubbleScaleDownToZero = () => {
		if (fabIntroBubbleRef?.current) {
			fabIntroBubbleRef.current.classList.add(
				SCALE_DOWN_TO_ZERO_CLASSNAME,
			);
		}
	};

	/**
	 * Animation was already shown on the MB, we do not do it twice
	 */
	useEffect(() => {
		if (isFluffyAnimationShownOnMB) {
			write(FLUFFY_LOCAL_STORAGE_KEYS.ANIMATION_SHOWN, 'true');
		}
	}, [isFluffyAnimationShownOnMB]);

	useEffect(() => {
		const animationShownValueFromStore = read(
			FLUFFY_LOCAL_STORAGE_KEYS.ANIMATION_SHOWN,
		);
		if (animationShownValueFromStore || isFluffyAnimationShownOnMB) {
			setIsAnimationAlreadyShown(true);
		}
	}, [isFluffyAnimationShownOnMB]);

	useEffect(() => {
		if (
			isFluffyActive &&
			shouldShowSendbirdFab &&
			!isAnimationAlreadyShown &&
			!travelAssistantEnabledTracked?.current
		) {
			trackTravelAssistantEnabled();

			travelAssistantEnabledTracked.current = true;
		}
	}, [isFluffyActive, shouldShowSendbirdFab]);

	useEffect(() => {
		const { name, email, isTravelAssistantEnabled } = globalUser || {};
		if (name && email) {
			if (isTravelAssistantEnabled) {
				const localSendbirdUserContext: ISendbirdUser = {
					name,
					email,
					isTravelAssistantEnabled,
				};
				dispatch(setSendbirdUserContext(localSendbirdUserContext));
			}
		} else {
			const shouldResetSendbirdUser =
				isHomePage ||
				checkRouteMatch('/profile', location) ||
				checkRouteMatch('/profile/booking', location);

			if (shouldResetSendbirdUser && sendbirdUser) {
				closeSendbirdOverlay(dispatch);
				dispatch(setIsFluffyActive(false));
				dispatch(setSendbirdUserContext(null));
			}
		}
	}, [dispatch, globalUser?.isTravelAssistantEnabled, location?.pathname]);

	useEffect(() => {
		if (sendbirdUser?.isTravelAssistantEnabled) {
			try {
				disableLivechat();
			} catch (error) {
				//no-op
			}
			dispatch(setIsFluffyActive(true));
		}
	}, [dispatch, sendbirdUser?.isTravelAssistantEnabled]);

	useEffect(() => {
		let timeoutIdDisplayFab: NodeJS.Timeout;
		let timeoutIdDisplayIntroBubble: NodeJS.Timeout;

		const setDisplayFabActive = () => {
			setDisplayFab(true);
			const isIntroBubbleShown = read(
				FLUFFY_LOCAL_STORAGE_KEYS.INTRO_SHOWN,
			);

			if (!isIntroBubbleShown) {
				write(FLUFFY_LOCAL_STORAGE_KEYS.INTRO_SHOWN, 'true');
				if (!isFluffyAnimationShownOnMB) {
					timeoutIdDisplayIntroBubble = setTimeout(() => {
						setDisplayIntroBubble(true);
					}, 200);
				}
			}
		};

		if (isFluffyActive && shouldShowSendbirdFab) {
			if (isAnimationAlreadyShown) {
				setDisplayFabActive();
			} else {
				timeoutIdDisplayFab = setTimeout(() => {
					setDisplayFabActive();
				}, 2400);
			}

			disableLivechat();
		}

		return () => {
			if (timeoutIdDisplayFab) {
				clearTimeout(timeoutIdDisplayFab);
			}
			if (timeoutIdDisplayIntroBubble) {
				clearTimeout(timeoutIdDisplayIntroBubble);
			}
		};
	}, [isFluffyActive, shouldShowSendbirdFab]);

	/**
	 * Close the icon if the location changes
	 */
	useEffect(() => {
		if (isSendbirdOverlayOpen) {
			onFluffyIconClick();
		}
	}, [location?.pathname]);

	if (!shouldShowSendbirdFab) {
		return null;
	}

	return (
		<Fragment>
			<Conditional if={displayFab}>
				<>
					<SendbirdReviewSheet
						isDesktop={isDesktop}
						haveBottomPadding={locationHasFooter}
					/>
					<SBFabContentContainer
						$accountFooter={locationHasFooter}
						$isDesktop={isDesktop}
						$isAnimationShown={Boolean(isAnimationAlreadyShown)}
					>
						<Conditional if={displayIntroBubble}>
							<div
								className='intro-bubble-container'
								ref={fabIntroBubbleRef}
							>
								<div className='inner-container infinite-up-down'>
									{isDesktop ? (
										<IntroBubbleDesktop className='intro-bubble-svg-desktop' />
									) : (
										<IntroBubble className='intro-bubble-svg-mobile' />
									)}
								</div>
							</div>
						</Conditional>
						<div className='fab-icon' onClick={onFluffyIconClick}>
							<SendbirdFabAnimationHandler
								isDesktop={isDesktop}
								isSendbirdOverlayOpen={calculateIsSendbirdOverlayOpen()}
								isAnimationAlreadyShown={Boolean(
									isAnimationAlreadyShown,
								)}
								closeFluffyIntroBubble={
									handleIntroBubbleScaleDownToZero
								}
							/>
						</div>
					</SBFabContentContainer>
				</>
			</Conditional>
		</Fragment>
	);
};
