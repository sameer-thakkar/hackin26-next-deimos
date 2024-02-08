import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { trackTravelAssistantRatingSubmitted } from '@headout/aqua';

import SlideUpPopup, {
	ISlideUpPopupRef,
	ISlideUpPoupup,
} from 'Components/mobile/slideUpPopup';

import { CloseMin } from 'Assets/svg/selectScreen';

import {
	FLUFFY_LOCAL_STORAGE_KEYS,
	readFromSessionStorage,
	sendFluffyReviewData,
	writeInSessionStorage,
} from 'Utils/sendbirdUtils';
import {
	getHasUserInteractedWithSendbirdChat,
	getIsSendbirdOverlayOpen,
	getSendbirdUserContextSlice,
} from 'Utils/stateUtils';

import { setIsSendbirdReviewShownInCurrentSession } from 'Actions/sendbird';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import { RestingFabWithBackground } from './assets/svgs/RestingFabWithBackground';
import { NegativeReview } from './NegativeReview';
import { NegativeReviewFeedback } from './NegativeReviewFeedback';
import { PositiveReview } from './PositiveReview';
import {
	SBReviewSheetDesktopContainer,
	SBReviewSheetHeaderComponent,
} from './styles';
import { SubmitReview } from './SubmitReview';

const ICON_DIMENSIONS = 16;
const CloseIcon = ({ onClick }: { onClick?: () => void }) => (
	<CloseMin
		height={ICON_DIMENSIONS}
		width={ICON_DIMENSIONS}
		onClick={() => {
			if (onClick) {
				onClick();
			}
		}}
		className='cross-icon'
		stroke='black'
		strokeOpacity={0.8}
	/>
);

const ReviewSheetHeaderContainer = () => (
	<SBReviewSheetHeaderComponent>
		<div className='fluffy-branding'>
			<div className='icon-container'>
				<RestingFabWithBackground />
			</div>
			<p className='fluffy-text'>{strings.SENDBIRD.FLUFFY_HEADING}</p>
		</div>
	</SBReviewSheetHeaderComponent>
);

const getReviewSheetContent = (
	userEmail: string,
	stage: number,
	updateStage: (_stage: number) => void,
) => {
	switch (stage) {
		case 0:
			return (
				<SubmitReview
					onNegativeReviewPress={() => {
						updateStage(1);
						sendFluffyReviewData(userEmail, 'bad');
						trackTravelAssistantRatingSubmitted('Bad');
					}}
					onPositiveReviewPress={() => {
						updateStage(2);
						sendFluffyReviewData(userEmail, 'good');
						trackTravelAssistantRatingSubmitted('Good');
					}}
				/>
			);
		case 1:
			return (
				<NegativeReviewFeedback
					onSuccessfulSubmission={() => {
						updateStage(3);
					}}
				/>
			);
		case 2:
			return <PositiveReview />;
		case 3:
			return <NegativeReview />;
		default:
			return null;
	}
};

interface ISendbirdReviewSheet {
	isDesktop: boolean;
	haveBottomPadding: boolean;
}

let timeoutId_close: NodeJS.Timeout;
let timeout_finalStage: NodeJS.Timeout;
const SCALEDOWN_CLASSNAME = 'scale-down-to-0';

export const SendbirdReviewSheet: React.FC<ISendbirdReviewSheet> = props => {
	const { isDesktop, haveBottomPadding } = props;
	const [openReviewSheet, setOpenReviewSheet] = useState<boolean>(false);
	const [stage, setStage] = useState<number>(0);
	const [enableExitAnimation, setEnableExitAnimation] =
		useState<boolean>(false);
	const containerRef = useRef<HTMLDivElement>(null);
	const slideupPopupRef = useRef<ISlideUpPopupRef>(null);
	const dispatch = useDispatch();
	const {
		sendbirdUser,
		hasUserInteractedWithChatScreen,
		isSendbirdOverlayOpen,
	} = useSelector(state => {
		return {
			sendbirdUser: getSendbirdUserContextSlice(state),
			hasUserInteractedWithChatScreen:
				getHasUserInteractedWithSendbirdChat(state),
			isSendbirdOverlayOpen: getIsSendbirdOverlayOpen(state),
		};
	});

	const updateStage = (_stage: number) => {
		setStage(_stage);
	};

	const closeReviewSheet = () => {
		setEnableExitAnimation(true);
		clearTimeout(timeoutId_close);
		timeoutId_close = setTimeout(() => {
			setOpenReviewSheet(false);
		}, 300);
	};

	useEffect(() => {
		if (stage === 2 || stage === 3) {
			clearTimeout(timeout_finalStage);
			timeout_finalStage = setTimeout(() => {
				closeReviewSheet();
			}, 3000);
		}
	}, [stage]);

	useEffect(() => {
		const isReviewSheetOpenedInCurrentSession = readFromSessionStorage(
			FLUFFY_LOCAL_STORAGE_KEYS.REVIEW_SHOWN,
		);
		if (
			hasUserInteractedWithChatScreen &&
			!isSendbirdOverlayOpen &&
			!isReviewSheetOpenedInCurrentSession
		) {
			setOpenReviewSheet(true);
			dispatch(setIsSendbirdReviewShownInCurrentSession(true));
		}
	}, [dispatch, hasUserInteractedWithChatScreen, isSendbirdOverlayOpen]);

	useEffect(() => {
		if (openReviewSheet) {
			writeInSessionStorage(FLUFFY_LOCAL_STORAGE_KEYS.REVIEW_SHOWN, true);
		}
	}, [openReviewSheet]);

	//closing stuff
	useEffect(() => {
		if (enableExitAnimation) {
			if (isDesktop) {
				const desktopContainerClassList =
					containerRef?.current?.classList;
				if (
					desktopContainerClassList &&
					!desktopContainerClassList.contains(SCALEDOWN_CLASSNAME)
				) {
					desktopContainerClassList.add(SCALEDOWN_CLASSNAME);
				}
			} else {
				slideupPopupRef?.current?.closePopup?.();
			}
		}
	}, [enableExitAnimation]);

	useEffect(() => {
		if (openReviewSheet) {
			closeReviewSheet();
		}
	}, [location?.pathname]);

	if (!openReviewSheet) {
		return null;
	}

	if (isDesktop) {
		return (
			<SBReviewSheetDesktopContainer ref={containerRef}>
				<div className='content'>
					<ReviewSheetHeaderContainer />
					<CloseIcon onClick={closeReviewSheet} />
					{getReviewSheetContent(
						sendbirdUser?.email,
						stage,
						updateStage,
					)}
				</div>
			</SBReviewSheetDesktopContainer>
		);
	}

	const slideUpPopupProps: ISlideUpPoupup = {
		takeContentHeight: true,
		hideScrollBar: true,
		backgroundZIndex: 10001,
		wrapperStyles: {
			background: `${colors.PURPS_LEVEL[10]}`,
			paddingBottom: 0,
			marginBottom: haveBottomPadding ? '60px' : '0px',
		},
		bodyStyles: {
			background: 'inherit',
			overflow: 'visible',
		},
		onClose: closeReviewSheet,
		closeAnimationDelay: 100,
		heading: <ReviewSheetHeaderContainer />,
		headerStyles: {
			border: `1px solid ${colors.PURPS_LEVEL[15]}`,
			borderBottom: '0px',
			background: `${colors.PURPS_LEVEL[10]}`,
			paddingBottom: '0px',
			paddingTop: '20px',
			zIndex: 0,
		},
		closeBtnDimensions: 16,
		withoutBackground: true,
		shouldToggleBodyOverflow: true,
		disableTopPositionForDrawer: true,
	};

	return (
		<SlideUpPopup {...slideUpPopupProps} ref={slideupPopupRef}>
			{getReviewSheetContent(sendbirdUser?.email, stage, updateStage)}
		</SlideUpPopup>
	);
};
