import {
	FC,
	MutableRefObject,
	ReactNode,
	useCallback,
	useEffect,
	useRef,
	useState,
} from 'react';
import dynamic from 'next/dynamic';
import styled from 'styled-components';

import TextBlock from '@headout/aer/src/atoms/TextBlock';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import DateList from 'Containers/common/horizontalDateList';
import SingleDateBlock from 'Containers/common/singleDate';
import VariantCardList from 'Containers/common/variantCardList';

import Conditional from 'Components/common/conditional';
import { Markdown } from 'Components/common/covid19Travel/elements';
import LivePriceBanner from 'Components/common/livePriceBanner';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PageLoader from 'Components/common/pageLoader';
import RenderOneOf from 'Components/common/renderOneOf';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { trackEvent } from 'Utils/analytics';
import { getBookPageInstructions } from 'Utils/productUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	SELECT_PAGE,
} from 'Constants/analytics';
import { BOOKING_FLOW_SUBSTAGE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { NewInfoBanner } from './infoBanner';
import { ProductContentSection } from './productContentSection';
import { ProductDisplay } from './productDisplay';
import { SelectTab } from './tabSelection';

const PromoBanner = dynamic(() => import('Components/common/promoBanner'));
const PhotoGallery = dynamic(() => import('Components/mobile/photoGallery'));

const InfoContainer = styled.div`
	padding-bottom: 3.75rem;
`;

const StyledBottomBar = styled.div`
	width: 100%;
	border-radius: 0.0625rem;

	box-shadow: 0 -0.125rem 0.375rem rgba(0, 0, 0, 0.08);
	z-index: 3;
	position: fixed;
	flex-direction: row;
	bottom: 0;
	left: 0;
	padding: 0.875rem 1.5rem;
	align-items: center;
	justify-content: space-between;

	.tour {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		text-align: left;
		color: ${colors.GREY_DS.G2};
		-webkit-box-orient: vertical;
		display: inline;
		-webkit-line-clamp: 1;
		text-overflow: ellipsis;
		overflow: hidden;
		display: -webkit-box;
	}

	.date-time {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		color: ${colors.GREY_DS.G3};
	}
`;

const MarkdownContainer = styled.div`
	margin-top: 1rem;
	ul {
		list-style: none;
		margin-left: 0;
		padding: 0 0.75rem;
		li {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
			margin-bottom: 0.2344rem;
			color: ${colors.GREY_DS.G3};
			position: relative;
			padding-left: 0.875rem;
		}
		li::before {
			content: '';
			position: absolute;
			top: 0.75rem;
			left: 0;
			display: inline-block;
			background-color: ${colors.GREY_DS.G3};
			height: 0.25rem;
			width: 0.25rem;
		}
	}

	p {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}
`;

const MbSelectScreenWrapper = styled.div`
	display: flex;
	flex-direction: column;
	width: 100vw;
	.page-loader {
		z-index: 10;
		position: fixed;
	}
`;

const TabChildWrapper = styled.div`
	width: 100vw;
	overflow: auto;
	flex-shrink: 0;
	display: flex;
	flex-direction: column;
	row-gap: 2.5rem;
	padding-top: 0.75rem;
`;

const Section = styled.div<{ addBottomMargin?: boolean }>`
	display: flex;
	flex-direction: column;
	row-gap: 1.5rem;
	& > p {
		margin-left: 1.5rem;
	}

	${({ addBottomMargin }) => addBottomMargin && '\tmargin-bottom: 3.875rem;'}
`;

const Button = styled.button<{ deactivateNextButton?: boolean }>`
	background-color: ${({ deactivateNextButton }) =>
		deactivateNextButton ? colors.GREY_DS.G5 : colors.PURPS};
	display: flex;
	padding: 0.75rem 3.125rem;
	height: fit-content;
	align-self: center;
	text-align: center;
	border-radius: 0.5rem;
	width: 100%;
	cursor: pointer;
	box-shadow: ${({ deactivateNextButton }) =>
		deactivateNextButton
			? ''
			: '0 0.5rem 0.9375rem rgba(128, 0, 255, 0.3)'};
	justify-content: center;

	.button-text {
		color: ${colors.WHITE};
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
	}
`;

const NavWrapper = styled.div`
	height: 3.5rem;
	width: 1.875rem;
	position: fixed;
	z-index: 110;
	top: 0rem;
	left: 1.25rem;
`;

type SelectScreenProps = {
	product: any;
	pricing: any;
	state: any;
	closePromoBanner: () => void;
	isOpenDated: boolean;
	inventoryStructure: any;
	onMoreDatesClick: () => void;
	onClickClosestAvailableDate: any;
	onCalendarClose: () => void;
	isNextAvailableDateClick: boolean;
	isCalendarOpen: boolean;
	id: string;
	timeSelectionTitle: string;
	getTimeSectionHTML: () => any;
	isSingleTime: boolean;
	isSingleDateProduct: any;
	isSingleTour: boolean;
	selectedDate: any;
	selectedTourId: any;
	reviews: any;
	subStage: string;
	showBottomBar: any;
	showLoader: boolean;
	inventory: any;
	location: any;
	children: ReactNode;
	hasSingleVariant: boolean;
	overlayed?: boolean;
	params?: any;
	selectedTime?: any;
	onVariantChange: any;
	onTourClick: any;
	onSlotSelect: any;
	setClosestAvailableDate: any;
	setBookingTime: any;
	selectedVariantId: any;
	inventoryData: any;
	isPriceFetchInProgress: boolean;
};

export const MbSelectScreen: FC<
	React.PropsWithChildren<SelectScreenProps>
> = props => {
	const {
		pricing,
		product,
		state,
		closePromoBanner,
		isOpenDated,
		inventoryStructure,
		onMoreDatesClick,
		onClickClosestAvailableDate,
		onCalendarClose,
		isNextAvailableDateClick,
		isCalendarOpen,
		id,
		timeSelectionTitle,
		getTimeSectionHTML,
		isSingleTime,
		isSingleDateProduct,
		isSingleTour,
		selectedTime,
		selectedDate,
		selectedTourId,
		reviews,
		subStage,
		showBottomBar,
		showLoader,
		inventory,
		children,
		hasSingleVariant,
		overlayed,
		params,
		onVariantChange,
		onTourClick,
		onSlotSelect,
		setClosestAvailableDate,
		setBookingTime,
		selectedVariantId,
		inventoryData,
		isPriceFetchInProgress,
	} = props;

	const [isGalleryOpen, setGalleryOpen] = useState(false);
	const [activeSection, setActiveSection] = useState(
		strings.SELECT_PAGE_REVAMP.SELECT_DATE,
	);
	const [infoDrawerOpen, setInfoDrawerOpen] = useState(false);

	const {
		name: headerTitle,
		reviewsDetails: { averageRating, ratingsCount, showRatings },
		imageUploads,
	} = product;

	const tabRef = useRef(null) as MutableRefObject<any>;
	const bookPageInstructions = getBookPageInstructions(product);
	const hasBookPageInstructions = !!bookPageInstructions;
	const reviewRef = useRef(null) as MutableRefObject<any>;

	useEffect(() => {
		if (infoDrawerOpen) {
			trackEvent({
				eventName: SELECT_PAGE.INFO_DRAWER_OPEN,
			});
		}
	}, [infoDrawerOpen]);

	const handleTabChange = (activeSectionName: string) => {
		setActiveSection(activeSectionName);
	};

	const toggleGalleryState = (value: boolean) => {
		setGalleryOpen(value);
	};

	const scrollToReviews = () => {
		reviewRef.current.scrollToReviews();
	};

	const getNonLocalisedTabState = (tabState: string) => {
		if (tabState === strings.SELECT_PAGE_REVAMP.SELECT_DATE) {
			return 'Select Date';
		} else if (tabState === strings.SELECT_PAGE_REVAMP.MORE_DETAILS) {
			return 'More Details';
		}
	};

	const trackTabSwitch = (tabState: string) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.IMAGE_GALLERY.TAB_SWITCHED,
			[ANALYTICS_PROPERTIES.TAB_STATE]:
				tabState === 'gallery' ? 'HO Gallery' : 'Guest Snapshots',
		});
	};

	const trackEventWithRanking = useCallback(
		(activeSection: string, ranking: number) => {
			trackEvent({
				eventName: SELECT_PAGE.IMAGE_VIEWED,
				[ANALYTICS_PROPERTIES.RANKING]: ranking,
				[ANALYTICS_PROPERTIES.TAB_STATE]:
					activeSection === 'gallery'
						? 'HO Gallery'
						: 'Guest Snapshots',
			});
		},
		[activeSection],
	);

	const onPhotoGalleryOpen = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.IMAGE_GALLERY.OPENED,
			[ANALYTICS_PROPERTIES.TAB_STATE]:
				getNonLocalisedTabState(activeSection),
		});
	};

	const onPhotoGalleryClose = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.IMAGE_GALLERY.CLOSED,
			[ANALYTICS_PROPERTIES.TAB_STATE]:
				getNonLocalisedTabState(activeSection),
		});
		toggleGalleryState(false);
	};

	const handleImageClick = () => {
		trackEvent({
			eventName: SELECT_PAGE.IMAGE_CLICKED,
			[ANALYTICS_PROPERTIES.TAB_STATE]:
				getNonLocalisedTabState(activeSection),
		});
		setGalleryOpen(true);
	};

	useEffect(() => {
		if (activeSection) {
			window.scrollTo({
				top: 0,
				behavior: 'smooth',
			});
		}
	}, [activeSection]);

	return (
		<>
			{activeSection === strings.SELECT_PAGE_REVAMP.MORE_DETAILS && (
				<NavWrapper onClick={() => tabRef.current.jumpToTab(0)} />
			)}

			<MbSelectScreenWrapper>
				<ProductDisplay
					ref={tabRef}
					activeSection={activeSection}
					handleImageClick={handleImageClick}
					getNonLocalisedTabState={getNonLocalisedTabState}
					scrollToReviews={scrollToReviews}
					carouselImages={imageUploads ?? []}
					averageRating={averageRating}
					ratingsCount={ratingsCount}
					headerTitle={headerTitle}
					showRatings={showRatings}
				/>
				<SelectTab
					isOverlayed={isCalendarOpen}
					getNonLocalisedTabState={getNonLocalisedTabState}
					tabInfo={[
						{ title: strings.SELECT_PAGE_REVAMP.SELECT_DATE },
						{ title: strings.SELECT_PAGE_REVAMP.MORE_DETAILS },
					]}
					onTabChange={(activeSectionName: any) => {
						handleTabChange(activeSectionName);
					}}
					ref={tabRef}
				>
					<TabChildWrapper className='tab-child'>
						<Conditional if={state.showPromoBanner}>
							<PromoBanner
								bannerNotification={
									strings.CPCD_PROMO_CODE_APPLIED
								}
								onClickCloseBanner={closePromoBanner}
							/>
						</Conditional>

						<Conditional if={hasBookPageInstructions}>
							<NewInfoBanner
								onClick={() => setInfoDrawerOpen(true)}
								markdown={bookPageInstructions}
							/>
						</Conditional>

						<Conditional if={!isOpenDated}>
							<Section>
								<TextBlock
									className='block'
									typeSetLabel={TYPE_LABELS.HEADING_XS}
								>
									{isSingleDateProduct()
										? strings.VP_TITLE_DATE
										: strings.VP_TITLE_SELECT_DATE}
								</TextBlock>
								<RenderOneOf
									positionalConditions={[
										!isSingleDateProduct(),
										isSingleDateProduct(),
									]}
								>
									<DateList
										// @ts-expect-error TS(2769): No overload matches this call.
										id={id}
										onClickMoreDates={onMoreDatesClick}
										onClickClosestAvailableDate={
											onClickClosestAvailableDate
										}
										onClose={onCalendarClose}
										isNextAvailableDateClick={
											isNextAvailableDateClick
										}
										isCalendarOpen={
											isCalendarOpen && overlayed
										}
										inventoryStructure={inventoryStructure}
									/>
									<SingleDateBlock id={id} />
								</RenderOneOf>
							</Section>
						</Conditional>
						<Section addBottomMargin>
							<Conditional if={timeSelectionTitle}>
								<TextBlock
									className='block'
									typeSetLabel={TYPE_LABELS.HEADING_XS}
								>
									{timeSelectionTitle}
								</TextBlock>
							</Conditional>

							<Conditional if={!hasSingleVariant}>
								<VariantCardList
									id={id}
									product={product}
									pricing={pricing}
									onClosestAvailableClick={
										onClickClosestAvailableDate
									}
									isOpenDated={isOpenDated}
									params={params}
									onVariantChange={onVariantChange}
									onTourClick={onTourClick}
									onSlotSelect={onSlotSelect}
									setClosestAvailableDate={
										setClosestAvailableDate
									}
									setBookingTime={setBookingTime}
									selectedDate={selectedDate}
									selectedVariantId={selectedVariantId}
									inventoryData={inventoryData}
									isPriceFetchInProgress={
										isPriceFetchInProgress
									}
								/>
							</Conditional>

							<Conditional
								if={
									hasSingleVariant ||
									(isSingleTime &&
										selectedDate &&
										selectedTourId &&
										!isOpenDated)
								}
							>
								{getTimeSectionHTML()}
							</Conditional>
						</Section>
					</TabChildWrapper>
					<TabChildWrapper className='tab-child'>
						<ProductContentSection
							ref={reviewRef}
							product={product}
							lang={params?.lang ?? 'en'}
							reviews={reviews}
						/>
					</TabChildWrapper>
				</SelectTab>
				{children}
				<LivePriceBanner />
				<Conditional
					if={
						(subStage === '' ||
							subStage === BOOKING_FLOW_SUBSTAGE.TIME) &&
						selectedTourId &&
						selectedTime
					}
				>
					<SlideInWrapper>
						{showBottomBar(
							!(isSingleTour || isSingleTime),
							true,
							getNonLocalisedTabState(activeSection),
						)}
					</SlideInWrapper>
				</Conditional>
				<Conditional
					if={
						activeSection ===
							strings.SELECT_PAGE_REVAMP.MORE_DETAILS &&
						!(
							(subStage === '' ||
								subStage === BOOKING_FLOW_SUBSTAGE.TIME) &&
							selectedTourId &&
							selectedTime
						)
					}
				>
					<SlideInWrapper>
						<StyledBottomBar>
							<Button
								onClick={() => {
									trackEvent({
										eventName:
											SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
										'Tab State':
											getNonLocalisedTabState(
												activeSection,
											),
										label: 'Check Availability',
										'Tour ID': selectedTourId,
									});

									if (tabRef?.current) {
										window.scrollTo({
											top: 0,
											behavior: 'smooth',
										});
										tabRef.current.jumpToTab(0);
									}
								}}
							>
								<LSpan className='block button-text'>
									{strings.CBB_CHECK_AVAIL}
								</LSpan>
							</Button>
						</StyledBottomBar>
					</SlideInWrapper>
				</Conditional>

				<Conditional if={showLoader && !isCalendarOpen && inventory}>
					<PageLoader className={'more-date-loader'} />
				</Conditional>

				<Conditional if={infoDrawerOpen}>
					<SlideUpPopup
						onClose={() => setInfoDrawerOpen(false)}
						takeContentHeight
						heading={strings.IMPORTANT_INFORMATION}
						backgroundZIndex={1000}
						closeAnimationDelay={200}
						headerStyles={{
							borderBottom: `0.1rem solid ${colors.GREY.E2}`,
							padding: '1.6rem 2.4rem',
							borderRadius: '2rem 2rem 0 0',
						}}
					>
						<>
							<MarkdownContainer>
								<InfoContainer>
									<Markdown source={bookPageInstructions} />
								</InfoContainer>
							</MarkdownContainer>
							<StyledBottomBar>
								<Button
									onClick={() => setInfoDrawerOpen(false)}
								>
									<LSpan className='block button-text'>
										{strings.SELECT_PAGE_REVAMP.GOT_IT}
									</LSpan>
								</Button>
							</StyledBottomBar>
						</>
					</SlideUpPopup>
				</Conditional>
				<Conditional if={isGalleryOpen}>
					<PhotoGallery
						onOpen={onPhotoGalleryOpen}
						onClose={onPhotoGalleryClose}
						imageUploads={imageUploads}
						reviews={reviews}
						onTabClick={trackTabSwitch}
						onImagePreviewClick={(activeSection, jumpToIndex) => {
							trackEventWithRanking(
								activeSection,
								jumpToIndex + 1,
							);
						}}
					/>
				</Conditional>
			</MbSelectScreenWrapper>
		</>
	);
};

const SlideInWrapper = ({ children }: any) => {
	const [animationState, setAnimationState] = useState<string | null>(null);

	useEffect(() => {
		setTimeout(() => {
			setAnimationState('enter');
		}, 0);
	}, []);

	return (
		<SlideContainer $animationState={animationState}>
			{children}
		</SlideContainer>
	);
};

const SlideContainer = styled.div<{ $animationState: any }>`
	position: fixed;
	bottom: 0;
	left: 0;
	width: 100%;
	z-index: 1000;
	transform: ${({ $animationState }) =>
		$animationState === 'enter' ? 'translateY(0)' : 'translateY(12.5rem)'};
	transition: all 250ms cubic-bezier(0, 0, 0.3, 1);
`;
