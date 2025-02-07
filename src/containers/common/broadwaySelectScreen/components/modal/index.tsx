import React from 'react';
import { useDispatch } from 'react-redux';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Button } from '@headout/eevee';

import ReservationModal from 'Containers/desktop/lofiReservationConfirmationModal';
import GenericDrawer from 'Containers/mobile/genericDrawer';

import { BookingItineraryCard } from 'Components/common/broadwayItineraryCard';
import Conditional from 'Components/common/conditional';
import { ReservationLoaderModal } from 'Components/common/reservationLoaderModal';
import Timer from 'Components/common/timer';
import SlimModal from 'Components/desktop/genericSlimModal';

import { trackEvent, trackMwebDrawer } from 'Utils/analytics';
import {
	areAllBroadwaySectionsSoldOut,
	bookingFlowPush,
	getDefaultPaxType,
	getValidBroadwayPax,
	saveBroadwaySoldOutSectionSession,
} from 'Utils/bookingFlowUtils';
import { read, remove } from 'Utils/sessionStoreUtil';
import { getSanitizedPaxQuery } from 'Utils/urlUtils';

import {
	setBookingDate,
	setBookingPeople,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	ANALYTICS_FLOW_TYPE,
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	BROADWAY_TIMER_DEFAULT,
	RESERVATION_SESSION_STORAGE_KEY,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

import AnimatedModal from './animatedContainer';
import {
	ModalCTAButtonWrapper,
	ModalCTASectionWrapper,
	ModalCTAWrapper,
	ReleaseModalWrapper,
} from './styles';

interface BroadwayModalProps {
	booking: any;
	pricing: any;
	product: any;
	id: string;
	mbName?: boolean;
	isDesktop: boolean;
	onTimeOver: () => void;
	navigateToCheckout: () => void;
	modalType: string | null;
	setModalType: (type: any) => void;
	showSeatmap?: boolean;
	lang?: string;
	completeProgressBar: boolean;
	setCompleteProgressBar: (value: boolean) => void;
	reserveAPIfetchController: React.MutableRefObject<AbortController | null>;
	timerRef: React.MutableRefObject<ReturnType<typeof setTimeout> | null>;
	showConfirmModalTransition: React.MutableRefObject<boolean>;
}

const MODAL_TYPES = {
	CONFIRMATION: 'confirmation',
	LOADER: 'loader',
	RELEASE: 'release',
	SOLDOUT: 'soldout',
	TIMEOUT: 'timeout',
};

export const BroadwayModal: React.FC<BroadwayModalProps> = ({
	booking,
	pricing,
	id,
	isDesktop,
	onTimeOver,
	navigateToCheckout,
	modalType,
	setModalType,
	showSeatmap,
	lang,
	product,
	mbName,
	completeProgressBar,
	setCompleteProgressBar,
	reserveAPIfetchController,
	timerRef,
	showConfirmModalTransition,
}) => {
	const savedSessions = JSON.parse(read('reservationSessions'));
	const {
		selectionMap,
		selectedVariantId,
		selectedDate,
		selectedTime,
		selectedTourId,
	} = booking;
	const defaultPaxType = getDefaultPaxType(pricing);

	const selectedPax = selectionMap?.[defaultPaxType];
	const seatsObject = savedSessions?.[id]?.[selectedVariantId]?.seats;
	const selectedSeatsInfo = `${seatsObject?.map(({ row, seatNumbers }: any) =>
		seatNumbers.map((seatNum: any) => ` ${row}${seatNum}`),
	)}`;
	const expiryTime = new Date(
		savedSessions?.[id]?.[selectedVariantId]?.reserveSessionExpiry,
	);

	let modalContent: React.ReactNode;
	let ctaContent: React.ReactNode;

	const dispatch = useDispatch();

	const removeSectionSelection = () => {
		dispatch(
			setBookingTourId({ id, tourId: null, defaultSelection: true }),
		);
		dispatch(
			setBookingVariantId({
				id,
				variantId: null,
				defaultSelection: true,
			}),
		);
	};

	const resetUserSelection = () => {
		remove(RESERVATION_SESSION_STORAGE_KEY);
		dispatch(setBookingDate({ id, date: null, defaultSelection: true }));
		dispatch(setBookingTime({ id, time: null, defaultSelection: true }));
		dispatch(
			setBookingPeople({
				id,
				pricing,
				people: {
					selectionMap: null,
					groupSize: null,
					defaultSelection: true,
				},
			}),
		);
		removeSectionSelection();
	};

	const onLayerClose = () => {
		if (timerRef.current) {
			clearTimeout(timerRef.current);
			setCompleteProgressBar(false);
		}
		if (modalType === MODAL_TYPES.SOLDOUT)
			areAllBroadwaySectionsSoldOut({
				pricing,
				date: selectedDate,
				time: selectedTime,
				tgid: id,
			})
				? resetUserSelection()
				: removeSectionSelection();
		reserveAPIfetchController.current?.abort();
		setModalType((prevModal: any) => {
			prevModal !== false &&
				trackEvent({
					eventName: 'Select Page Drawer Closed',
					'Drawer Type': prevModal,
					'Triggered By': 'User',
				});
			return false;
		});
	};

	switch (modalType) {
		case 'loader':
			modalContent = (
				<ReservationLoaderModal
					isDesktop={isDesktop}
					completeProgressBar={completeProgressBar}
				/>
			);
			break;

		case 'confirmation':
			ctaContent = (
				<ModalCTASectionWrapper gap='0rem'>
					<ModalCTAButtonWrapper marginBottom={'0.75rem'}>
						<Button
							as='button'
							onClick={() => {
								trackEvent({
									eventName: 'Select Page CTA Clicked',
									Label: 'Confirm',
									'Drawer Type': 'confirmation',
								});
								navigateToCheckout();
							}}
							primaryText={strings.BROADWAY_SELECT.BUTTON_CONFIRM}
							size='medium'
							state='default'
							btnType='primary'
							variant='primary'
							data-qa-marker={'cta-proceed-to-payment'}
							data-qa-id={'cta-proceed-to-payment'}
						/>
					</ModalCTAButtonWrapper>
					<ModalCTAButtonWrapper marginBottom={'0.75rem'}>
						<Button
							as='button'
							primaryText={strings.BROADWAY_SELECT.BUTTON_CANCEL}
							size='medium'
							state='default'
							btnType='primary'
							variant='tertiary'
							onClick={() => {
								trackEvent({
									eventName: 'Select Page CTA Clicked',
									Label: 'Cancel',
									'Drawer Type': 'confirmation',
								});
								setModalType((prevModal: any) => {
									prevModal &&
										trackEvent({
											eventName:
												'Select Page Drawer Closed',
											'Drawer Type': prevModal,
										});
									return 'release';
								});
							}}
							data-qa-marker={'cta-cancel'}
							data-qa-id={'cta-cancel'}
						/>
					</ModalCTAButtonWrapper>
				</ModalCTASectionWrapper>
			);

			modalContent = (
				<BookingItineraryCard
					addPadding
					id={id}
					ctaSection={isDesktop ? ctaContent : null}
					displayBorder={false}
					seatNumbers={`${savedSessions?.[id][
						selectedVariantId
					]?.seats.map(({ row, seatNumbers }: any) =>
						seatNumbers.map((seatNum: any) => ` ${row}${seatNum}`),
					)}`}
					customDisclaimerHeadingFontStyling={
						isDesktop
							? `${getFontDetailsByLabel(
									TYPE_LABELS.HEADING_SMALL,
							  )}`
							: `${getFontDetailsByLabel(
									TYPE_LABELS.SUBHEADING_LARGE,
							  )}`
					}
					seatsObject={seatsObject}
					isDesktop={isDesktop}
					isMinimapExperiment={false}
					timer={
						<Timer
							expiryTime={expiryTime}
							text={strings.BROADWAY_SELECT.COUNTDOWN_TIMER_TEXT}
							onTimeOver={onTimeOver}
							isDesktop={isDesktop}
							isModal
						/>
					}
				/>
			);
			break;

		case MODAL_TYPES.TIMEOUT:
			trackEvent({
				eventName: 'Error Viewed',
				'Error Reason': `Time's Up`,
				'Tour Group ID': id,
				'Seat Selection': selectedSeatsInfo,
				'Experience Date': selectedDate,
				'Experience Time': selectedTime,
				'Pax Count': selectedPax,
			});

			ctaContent = (
				<ModalCTASectionWrapper isDesktop={isDesktop} addPadding>
					<ModalCTAWrapper>
						<Button
							as='button'
							primaryText={
								strings.BROADWAY_SELECT.TIMEOUT_CTA_TEXT
							}
							size='medium'
							state='default'
							btnType='primary'
							variant='primary'
							onClick={() => {
								trackEvent({
									eventName: 'Select Page CTA Clicked',
									Label: 'Okay',
									'Drawer Type': 'timeout',
								});
								setModalType((prevModal: any) => {
									prevModal !== false &&
										trackEvent({
											eventName:
												'Select Page Drawer Closed',
											'Drawer Type': prevModal,
										});
									return false;
								});
							}}
							data-qa-marker={'broadway-timeout-cta'}
							data-qa-id={'broadway-timeout-cta'}
						/>
					</ModalCTAWrapper>
				</ModalCTASectionWrapper>
			);

			modalContent = (
				<>
					{/* @ts-ignore */}
					<ReleaseModalWrapper isDesktop={isDesktop}>
						<h3 className='modal-content-heading'>
							{strings.BROADWAY_SELECT.TIMEOUT_HEADING}
						</h3>
						<p className='modal-content-text'>
							{strings.BROADWAY_SELECT.TIMEOUT_TEXT}
						</p>
					</ReleaseModalWrapper>
					{isDesktop && ctaContent}
				</>
			);
			break;

		case MODAL_TYPES.RELEASE:
			ctaContent = (
				<ModalCTASectionWrapper isDesktop={isDesktop} addPadding>
					<ModalCTAWrapper>
						<Button
							as='button'
							primaryText={
								strings.BROADWAY_SELECT
									.RELEASE_SEATS_DENY_CTA_TEXT
							}
							size='medium'
							state='default'
							btnType='primary'
							variant='tertiary'
							onClick={() => {
								trackEvent({
									eventName: 'Select Page CTA Clicked',
									Label: 'Keep',
									'Drawer Type': 'release',
								});
								setModalType((prevModal: any) => {
									prevModal !== false &&
										trackEvent({
											eventName:
												'Select Page Drawer Closed',
											'Drawer Type': prevModal,
										});
									return 'confirmation';
								});
							}}
							data-qa-marker={'release-seats-deny-cta'}
							data-qa-id={'release-seats-deny-cta'}
						/>
					</ModalCTAWrapper>
					<ModalCTAWrapper>
						<Button
							as='button'
							primaryText={
								strings.BROADWAY_SELECT
									.RELEASE_SEATS_CONFIRM_CTA_TEXT
							}
							secondaryText=''
							size='medium'
							state='default'
							btnType='primary'
							variant='primary'
							onClick={() => {
								trackEvent({
									eventName: 'Select Page CTA Clicked',
									Label: 'Release',
									'Drawer Type': 'release',
								});
								setModalType((prevModal: any) => {
									prevModal !== false &&
										trackEvent({
											eventName:
												'Select Page Drawer Closed',
											'Drawer Type': prevModal,
										});
									return false;
								});
								remove(RESERVATION_SESSION_STORAGE_KEY);
							}}
							data-qa-marker={'release-seats-confirm-cta'}
							data-qa-id={'release-seats-confirm-cta'}
						/>
					</ModalCTAWrapper>
				</ModalCTASectionWrapper>
			);

			modalContent = (
				<>
					{/* @ts-ignore */}
					<ReleaseModalWrapper isDesktop={isDesktop}>
						<h3 className='modal-content-heading'>
							{
								strings.BROADWAY_SELECT
									.RELEASE_SEATS_CONFIRMATION_HEADING
							}
						</h3>
						<p className='modal-content-text'>
							{
								strings.BROADWAY_SELECT
									.RELEASE_SEATS_CONFIRMATION_TEXT
							}
						</p>
					</ReleaseModalWrapper>
					{isDesktop && ctaContent}
				</>
			);
			break;

		case MODAL_TYPES.SOLDOUT:
			trackEvent({
				eventName: 'Error Viewed',
				'Error Reason': 'Seats sold out',
				'Tour Group ID': id,
				'Seat Selection': selectedSeatsInfo,
				'Experience Date': selectedDate,
				'Experience Time': selectedTime,
				'Pax Count': selectedPax,
			});

			saveBroadwaySoldOutSectionSession({
				tgid: id,
				date: selectedDate,
				time: selectedTime,
				tourId: selectedTourId,
			});

			ctaContent = (
				<ModalCTASectionWrapper isDesktop={isDesktop} addPadding>
					<ModalCTAWrapper>
						<Button
							as='button'
							primaryText={
								strings.BROADWAY_SELECT.SOLDOUT_CTA_TEXT
							}
							size='medium'
							state='default'
							btnType='primary'
							variant='primary'
							onClick={() => {
								areAllBroadwaySectionsSoldOut({
									pricing,
									date: selectedDate,
									time: selectedTime,
									tgid: id,
								})
									? resetUserSelection?.()
									: removeSectionSelection?.();
								setModalType((prevModal: any) => {
									trackEvent({
										eventName: 'Select Page CTA Clicked',
										Label: 'Okay',
										'Drawer Type': 'soldout',
									});
									prevModal !== false &&
										trackEvent({
											eventName:
												'Select Page Drawer Closed',
											'Drawer Type': prevModal,
										});
									return false;
								});
							}}
							data-qa-marker={'soldout-cta'}
							data-qa-id={'soldout-cta'}
						/>
					</ModalCTAWrapper>
				</ModalCTASectionWrapper>
			);
			modalContent = (
				<>
					{/* @ts-expect-error TS(2769): No overload matches this call. */}
					<ReleaseModalWrapper isDesktop={isDesktop}>
						<h3 className='modal-content-heading'>
							{strings.BROADWAY_SELECT.SOLDOUT_HEADING}
						</h3>
						<p className='modal-content-text'>
							{strings.BROADWAY_SELECT.SOLDOUT_TEXT}
						</p>
					</ReleaseModalWrapper>
					{isDesktop && ctaContent}
				</>
			);
			break;
	}

	if (showSeatmap && modalType === MODAL_TYPES.CONFIRMATION) {
		if (!isDesktop) {
			setModalType(false);
			const people = getValidBroadwayPax(
				pricing,
				selectedDate,
				selectedTime,
				selectionMap,
			);
			bookingFlowPush({
				id,
				lang,
				stage: BOOKING_FLOW_STAGE.SELECT,
				subStage: BOOKING_FLOW_SUBSTAGE.RESERVATION_DETAILS,
				date: selectedDate,
				time: selectedTime,
				tourId: selectedTourId,
				variantId: selectedVariantId,
				pax: getSanitizedPaxQuery(people),
			});
			return;
		}
	}

	const shouldShowTimer =
		modalType === MODAL_TYPES.CONFIRMATION ||
		modalType === MODAL_TYPES.RELEASE;

	return isDesktop ? (
		<AnimatedModal
			width={modalType !== MODAL_TYPES.CONFIRMATION ? '400px' : null}
			isOpen={true}
			alertComponent={
				modalType === MODAL_TYPES.RELEASE ||
				(modalType === MODAL_TYPES.CONFIRMATION && !showSeatmap) ? (
					<Timer
						// @ts-ignore
						duration={BROADWAY_TIMER_DEFAULT}
						text={strings.BROADWAY_SELECT.COUNTDOWN_TIMER_TEXT}
						onTimeOver={onTimeOver}
						expiryTime={expiryTime}
						isDesktop={isDesktop}
						isModal
						experimentalTimer={false}
					/>
				) : null
			}
			onClose={onLayerClose}
		>
			{modalType !== MODAL_TYPES.CONFIRMATION || !showSeatmap ? (
				modalContent
			) : (
				<ReservationModal
					id={id}
					isDesktop={isDesktop}
					showTransitionState={showConfirmModalTransition}
					closeOverlay={onLayerClose}
					seatNumbers={selectedSeatsInfo}
					ctaContent={ctaContent}
					onTimeOver={onTimeOver}
					expiryTime={expiryTime}
					seatsObject={seatsObject}
					isBroadwayExperiment={true}
				/>
			)}
		</AnimatedModal>
	) : (
		<GenericDrawer
			content={
				<>
					<Conditional if={shouldShowTimer}>
						<Timer
							expiryTime={expiryTime}
							text={strings.BROADWAY_SELECT.COUNTDOWN_TIMER_TEXT}
							onTimeOver={onTimeOver}
							isDesktop={isDesktop}
							isModal
						/>
					</Conditional>
					{modalContent}
				</>
			}
			variantPrice={
				selectedVariantId && modalType === MODAL_TYPES.CONFIRMATION && 0
			}
			cta={ctaContent}
			onVisibilityChange={({ isVisible }) => {
				trackMwebDrawer({
					isOpen: isVisible,
					flowType: ANALYTICS_FLOW_TYPE.LOFI_SEATMAP,
					tgid: product.id,
					eventLabelStart: 'Broadway Confirm Selection Drawer',
					[ANALYTICS_PROPERTIES.MB_NAME]: mbName,
				});
			}}
			onClose={onLayerClose}
		/>
	);
};
