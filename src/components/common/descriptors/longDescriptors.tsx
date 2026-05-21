import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import classNames from 'classnames';
import dayjs from 'dayjs';

import { Modal } from '@headout/espeon/components/modals/Modal';
import DexAudio from '@headout/onix/web/category/boosters/DexAudio';
import GuidedTourStroke from '@headout/onix/web/category/tours/GuidedTours';
import AudioStroke from '@headout/onix/web/ui/stroke/Audio';
import BookNowPayLaterStroke from '@headout/onix/web/ui/stroke/BookNowPayLater';
import CalendarCrossStroke from '@headout/onix/web/ui/stroke/CalendarCross';
import CalendarPlusStroke from '@headout/onix/web/ui/stroke/CalendarPlus';
import CarStroke from '@headout/onix/web/ui/stroke/Car';
import ClockStroke from '@headout/onix/web/ui/stroke/Clock';
import HotelPickupsStroke from '@headout/onix/web/ui/stroke/HotelPickups';
import Meal2Stroke from '@headout/onix/web/ui/stroke/Meal2';
import ShieldTickStroke from '@headout/onix/web/ui/stroke/ShieldTick';
import UserStroke from '@headout/onix/web/ui/stroke/User';
import { css, cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import {
	ProductDescriptor,
	type TComboDaySchedule,
	type TLongDescriptorData,
	type TOperatingHoursTableInfo,
	type TProductDescriptor,
} from 'Components/common/descriptors/interface';
import {
	Descriptor,
	DescriptorActionTitle,
	DescriptorsWrapper,
	DescriptorTitle,
	flexibleCancellationHeaderStyles,
	IconWrapper,
	InfoWrapper,
	LongDescriptorsWrapper,
	modalHeaderStyles,
	ohModalContentStyles,
} from 'Components/common/descriptors/style';
import LP from 'Components/common/localizedTags/localizedParagraph';
import RenderOneOf from 'Components/common/renderOneOf';
import type {
	TOperatingDaySchedule,
	TPoiData,
} from 'Components/desktop/operatingHoursTable/type';
import PopUpSlide from 'Components/mobile/popUpSlide';

import { ChevronRightSvg } from 'Assets/svg/collections';

import { trackEvent } from 'Utils/analytics';
import { isTourGroupOpenDated } from 'Utils/bookingFlowUtils';
import {
	formatDurationToHoursMinutes,
	getDurationInDays,
	getDurationInHours,
} from 'Utils/dateUtils';
import { getOperatingHoursInfo } from 'Utils/productUtils';
import { getDeviceType, getProduct } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { DEVICE_TYPE, SKIP_FLEXI_DESCRIPTOR_LIST } from 'Constants/constants';

import { FlexibleCancellationInfo } from '../flexibleCancellation/flexibleCancellationInfo';
import { infoPopupStyles } from '../flexibleCancellation/flexibleCancellationInfo/style';

import DescriptorIcon from './components/DescriptorIcon';
import {
	getCancellationDescriptorSubtext,
	getOperatingHoursDescriptorData,
} from './utils';

const SingleOhTableMweb = dynamic(
	() => import('Components/common/descriptors/singleOhTableMweb'),
	{ ssr: false },
);

const SingleOhTableDweb = dynamic(
	() => import('Components/common/descriptors/singleOhTableDweb'),
	{ ssr: false },
);

const ComboOhTableMweb = dynamic(
	() => import('Components/common/descriptors/comboOhTableMweb'),
	{ ssr: false },
);

const ComboOhTableDweb = dynamic(
	() => import('Components/common/descriptors/comboOhTableDweb'),
	{ ssr: false },
);

const DESCRIPTORS_RANKING = [
	ProductDescriptor.FLEXIBLE_CANCELLATION,
	ProductDescriptor.DURATION,
	ProductDescriptor.AGE_LIMIT,
	ProductDescriptor.OPERATING_HOURS,
	ProductDescriptor.DEX_AUDIO_GUIDE,
	ProductDescriptor.FLEXIBLE_DURATION,
	ProductDescriptor.FREE_CANCELLATION,
	ProductDescriptor.BOOK_NOW_PAY_LATER,
	ProductDescriptor.EXTENDED_VALIDITY,
	ProductDescriptor.AUDIO_GUIDE,
	ProductDescriptor.GUIDED_TOUR,
	ProductDescriptor.TRANSFERS,
	ProductDescriptor.HOTEL_PICKUP,
	ProductDescriptor.MEALS_INCLUDED,
];

type OperatingHoursInfo = {
	isOpen: boolean;
	poiName: string;
	label: string;
	operatingDaySchedules: TOperatingDaySchedule[];
	subtext?: string;
	nextAvailableStartDate?: string;
};

type TLongDescriptorsProps = {
	product: Record<string, any>;
	lang: string;
	poiInfo: TPoiData[];
	excludedDescriptors?: ProductDescriptor[];
};

const LongDescriptors = ({
	product,
	lang,
	poiInfo,
	excludedDescriptors,
}: TLongDescriptorsProps) => {
	const intl = useIntlAdapter();
	let {
		descriptors,
		cancellationPolicyV2: cancellationPolicy,
		minDuration,
		maxDuration,
		ticketValidity,
		city,
		id,
	} = product;

	//TODO: filter out duration descriptor if present from backend, only being done till backend starts serving this and we start consuming in a separate PR.
	descriptors = descriptors.filter(
		(descriptor: TProductDescriptor) =>
			descriptor.code !== ProductDescriptor.DURATION &&
			descriptor.code !== ProductDescriptor.FLEXIBLE_DURATION,
	);

	const { timeZone: experienceTimezone } = city;
	const { ticketValidityUntilDate, ticketValidityUntilDaysFromPurchase } =
		ticketValidity;

	const [showOhTable, setShowOhTable] = useState(false);
	const [operatingHoursTableInfo, setOperatingHoursTableInfo] =
		useState<TOperatingHoursTableInfo | null>(null);
	const isMobile = useSelector(
		state => getDeviceType(state) === DEVICE_TYPE.MOBILE,
	);

	const insuranceConfig = useSelector(state => {
		const product = getProduct(state, id);
		return product?.insuranceConfigs?.[0];
	});

	const hasFlexibleCancellation = !!insuranceConfig;

	const [showFlexibleCancellationInfo, setShowFlexibleCancellationInfo] =
		useState(false);

	const showOperatingHours = () => {
		setShowOhTable(true);
		trackEvent({
			eventName: 'Experience Page Section Clicked',
			[ANALYTICS_PROPERTIES.SECTION]: 'View all timings',
			[ANALYTICS_PROPERTIES.ACTION]: 'Open',
		});
	};

	const handleClose = () => {
		setShowOhTable(false);
	};

	const handleKnowMoreOpen = () => {
		trackEvent({
			eventName: isMobile ? 'Swipesheet Viewed' : 'Popup Viewed',
			[ANALYTICS_PROPERTIES.POPUP_TYPE]: 'Flexible Cancellation',
		});
		setShowFlexibleCancellationInfo(true);
	};

	const handleKnowMoreClose = () => {
		setShowFlexibleCancellationInfo(false);
	};

	const descriptorMap = Object.fromEntries(
		descriptors.map((descriptor: TProductDescriptor) => [
			descriptor.code,
			descriptor,
		]),
	);

	const LONG_DESCRIPTORS_MAP: Record<string, TLongDescriptorData> = {
		FLEXIBLE_CANCELLATION: {
			icon: (
				<DescriptorIcon
					iconUrl={
						descriptorMap[ProductDescriptor.FLEXIBLE_CANCELLATION]
							?.iconUrl
					}
					fallbackIcon={ShieldTickStroke}
				/>
			),
			label: intl.t('FLEXIBLE_CANCELLATION.TITLE'),
			subtext: (
				<>
					<span
						className={cx(
							css({
								marginRight: '0.25rem',
							}),
							'descriptor-text',
						)}
					>
						{intl.formatMessage(
							'FLEXIBLE_CANCELLATION.DESCRIPTOR_SUBTEXT',
							insuranceConfig?.cancellationDeadlineMinutes >= 4320
								? getDurationInDays(
										insuranceConfig?.cancellationDeadlineMinutes,
								  )
								: getDurationInHours(
										insuranceConfig?.cancellationDeadlineMinutes,
								  ),
						)}
					</span>
					<button
						className={css({
							textStyle: 'ui.label.small',
							color: 'semantic.surface.dark.candy',
						})}
						onClick={handleKnowMoreOpen}
					>
						{intl.t('FLEXIBLE_CANCELLATION.KNOW_MORE')}
					</button>
				</>
			),
		},
		FREE_CANCELLATION: {
			icon: (
				<DescriptorIcon
					iconUrl={
						descriptorMap[ProductDescriptor.FREE_CANCELLATION]
							?.iconUrl
					}
					fallbackIcon={ShieldTickStroke}
				/>
			),
			label: intl.t('PPD_FREE_CANCEL'),
			subtext: cancellationPolicy
				? getCancellationDescriptorSubtext(cancellationPolicy, intl)
				: '',
		},
		EXTENDED_VALIDITY: {
			icon: (
				<DescriptorIcon
					iconUrl={
						descriptorMap[ProductDescriptor.EXTENDED_VALIDITY]
							?.iconUrl
					}
					fallbackIcon={CalendarPlusStroke}
				/>
			),
			label: intl.t('PPD_VALIDITY'),
			subtext: intl.formatMessage(
				'PPD_EXTENDED_VALIDITY',
				ticketValidityUntilDate
					? dayjs(ticketValidityUntilDate).format('D MMM, YYYY')
					: dayjs()
							.tz(experienceTimezone)
							.add(ticketValidityUntilDaysFromPurchase, 'days')
							.format('D MMM, YYYY'),
			),
		},
		FLEXIBLE_DURATION: {
			icon: (
				<DescriptorIcon
					iconUrl={
						descriptorMap[ProductDescriptor.FLEXIBLE_DURATION]
							?.iconUrl
					}
					fallbackIcon={ClockStroke}
				/>
			),
			label: intl.t('PPD_FLEXIBLE_DURATION'),
			subtext: intl.t('PPD_FLEXIBLE_DURATION_SUBTEXT'),
		},
		DURATION: {
			icon: (
				<DescriptorIcon
					iconUrl={descriptorMap[ProductDescriptor.DURATION]?.iconUrl}
					fallbackIcon={ClockStroke}
				/>
			),
			label: intl.t('DURATION'),
			boldSubtext: true,
			subtext:
				maxDuration && minDuration && maxDuration !== minDuration
					? `${formatDurationToHoursMinutes(
							minDuration,
							intl,
					  )} - ${formatDurationToHoursMinutes(maxDuration, intl)}`
					: maxDuration
					? formatDurationToHoursMinutes(maxDuration, intl)
					: minDuration
					? formatDurationToHoursMinutes(minDuration, intl)
					: '',
		},
		OPERATING_HOURS: {
			icon: (
				<DescriptorIcon
					iconUrl={
						descriptorMap[ProductDescriptor.OPERATING_HOURS]
							?.iconUrl
					}
					fallbackIcon={CalendarCrossStroke}
				/>
			),
			label: intl.t('CLOSED'),
			actionLabel: intl.t('PPD_VIEW_TIMINGS'),
			action: showOperatingHours,
		},
		AUDIO_GUIDE: {
			icon: (
				<DescriptorIcon
					iconUrl={
						descriptorMap[ProductDescriptor.AUDIO_GUIDE]?.iconUrl
					}
					fallbackIcon={AudioStroke}
				/>
			),
			label: intl.t('PPD_AUDIO_GUIDE'),
			subtext: intl.t('PPD_AUDIO_GUIDE_SUBTEXT'),
		},
		MEALS_INCLUDED: {
			icon: (
				<DescriptorIcon
					iconUrl={
						descriptorMap[ProductDescriptor.MEALS_INCLUDED]?.iconUrl
					}
					fallbackIcon={Meal2Stroke}
				/>
			),
			label: intl.t('PPD_MEALS_INCLUDED'),
			subtext: intl.t('PPD_MEALS_INCLUDED_SUBTEXT'),
		},
		TRANSFERS: {
			icon: (
				<DescriptorIcon
					iconUrl={
						descriptorMap[ProductDescriptor.TRANSFERS]?.iconUrl
					}
					fallbackIcon={CarStroke}
				/>
			),
			label: intl.t('PPD_RETURN_TRANSFERS'),
		},
		HOTEL_PICKUP: {
			icon: (
				<DescriptorIcon
					iconUrl={
						descriptorMap[ProductDescriptor.HOTEL_PICKUP]?.iconUrl
					}
					fallbackIcon={HotelPickupsStroke}
				/>
			),
			label: intl.t('PPD_HOTEL_PICKUP'),
		},
		GUIDED_TOUR: {
			icon: (
				<DescriptorIcon
					iconUrl={
						descriptorMap[ProductDescriptor.GUIDED_TOUR]?.iconUrl
					}
					fallbackIcon={GuidedTourStroke}
				/>
			),
			label: intl.t('PPD_GUIDED_TOUR'),
		},
		BOOK_NOW_PAY_LATER: {
			icon: (
				<DescriptorIcon
					iconUrl={
						descriptorMap[ProductDescriptor.BOOK_NOW_PAY_LATER]
							?.iconUrl
					}
					fallbackIcon={BookNowPayLaterStroke}
				/>
			),
			label:
				descriptorMap[ProductDescriptor.BOOK_NOW_PAY_LATER]
					?.displayName ||
				intl.t('RESERVE_NOW_PAY_LATER.BOOK_NOW_PAY_LATER'),
			subtext:
				descriptorMap[ProductDescriptor.BOOK_NOW_PAY_LATER]
					?.description ||
				intl.t(
					'RESERVE_NOW_PAY_LATER.BOOK_NOW_PAY_LATER_DESCRIPTOR_SUBTEXT',
				),
		},
		AGE_LIMIT: {
			icon: (
				<DescriptorIcon
					iconUrl={
						descriptorMap[ProductDescriptor.AGE_LIMIT]?.iconUrl
					}
					fallbackIcon={UserStroke}
				/>
			),
			label: descriptorMap[ProductDescriptor.AGE_LIMIT]?.displayName,
			subtext: descriptorMap[ProductDescriptor.AGE_LIMIT]?.description,
		},
		DEX_AUDIO_GUIDE: {
			icon: (
				<DescriptorIcon
					iconUrl={
						descriptorMap[ProductDescriptor.DEX_AUDIO_GUIDE]
							?.iconUrl
					}
					fallbackIcon={DexAudio}
				/>
			),
			label: intl.t('DEX_AUDIOGUIDE.DESCRIPTOR.TITLE'),
			subtext: intl.t('DEX_AUDIOGUIDE.DESCRIPTOR.DESCRIPTION'),
		},
	};

	const holidaysByPoi = poiInfo?.reduce((acc, poiData) => {
		if (poiData.holidays) {
			acc[poiData.name] = poiData.holidays;
		}
		return acc;
	}, {} as Record<string, string[]>);

	const freeEntryDaysByPoi = poiInfo?.reduce((acc, poiData) => {
		if (poiData.freeEntryDays) {
			acc[poiData.name] = poiData.freeEntryDays;
		}
		return acc;
	}, {} as Record<string, string[]>);

	const setupOperatingHours = useCallback(() => {
		const hasOperatingHours =
			poiInfo?.length &&
			poiInfo.some(
				(poiData: TPoiData) => poiData.operatingSchedules?.length,
			) &&
			!!product.operatingScheduleInfo;

		if (hasOperatingHours) {
			const operatingHoursInfo: OperatingHoursInfo[] = poiInfo?.map(
				({ name, operatingSchedules }: TPoiData) =>
					getOperatingHoursInfo(
						name,
						operatingSchedules,
						experienceTimezone,
						intl,
					),
			);

			if (operatingHoursInfo.length > 1) {
				setOperatingHoursTableInfo({
					isCombo: true,
					daySchedules: operatingHoursInfo
						.filter(info => info?.operatingDaySchedules?.length > 1)
						.map(({ poiName, operatingDaySchedules }) => ({
							poiName,
							operatingDaySchedules,
						})),
				});
			} else {
				const { operatingDaySchedules } = operatingHoursInfo[0];
				setOperatingHoursTableInfo({
					isCombo: false,
					daySchedules: operatingDaySchedules,
				});
			}
		}
	}, [poiInfo, experienceTimezone, product.operatingScheduleInfo]);

	useEffect(() => {
		setupOperatingHours();
	}, [setupOperatingHours]);

	const getDescriptorsData = useCallback(() => {
		const availableDescriptors = descriptors
			.filter(
				(descriptor: TProductDescriptor) =>
					DESCRIPTORS_RANKING.includes(descriptor.code) &&
					!excludedDescriptors?.includes(descriptor.code),
			)
			.map(({ code }: TProductDescriptor) => code);

		if (
			isTourGroupOpenDated(product) &&
			availableDescriptors.includes(ProductDescriptor.EXTENDED_VALIDITY)
		) {
			const extendedValidityIndex = availableDescriptors.indexOf(
				ProductDescriptor.EXTENDED_VALIDITY,
			);
			availableDescriptors.splice(extendedValidityIndex, 1);
		}

		if (!minDuration || !maxDuration) {
			if (!SKIP_FLEXI_DESCRIPTOR_LIST.includes(id)) {
				availableDescriptors.push(ProductDescriptor.FLEXIBLE_DURATION);
			}
		} else {
			availableDescriptors.push(ProductDescriptor.DURATION);
		}

		const hasOperatingHours =
			poiInfo?.length &&
			poiInfo.some(
				(poiData: TPoiData) => poiData.operatingSchedules?.length,
			) &&
			!!product.operatingScheduleInfo;

		if (hasOperatingHours) {
			availableDescriptors.push(ProductDescriptor.OPERATING_HOURS);

			const operatingHourDescriptorData = getOperatingHoursDescriptorData(
				product.operatingScheduleInfo,
				lang,
				intl,
			);

			LONG_DESCRIPTORS_MAP.OPERATING_HOURS = {
				...operatingHourDescriptorData,
				action: showOperatingHours,
			};
		}

		if (!hasFlexibleCancellation || cancellationPolicy?.cancellable) {
			const flexibleCancellationIndex = availableDescriptors.indexOf(
				ProductDescriptor.FLEXIBLE_CANCELLATION,
			);
			if (flexibleCancellationIndex !== -1) {
				availableDescriptors.splice(flexibleCancellationIndex, 1);
			}
		}

		const mappedDescriptorsList = DESCRIPTORS_RANKING.filter(
			(code: string) => availableDescriptors.includes(code),
		).map((code: string) => ({
			...LONG_DESCRIPTORS_MAP[code],
			code,
		}));

		return mappedDescriptorsList;
	}, [
		poiInfo,
		product,
		excludedDescriptors,
		descriptors,
		minDuration,
		maxDuration,
		id,
		hasFlexibleCancellation,
		cancellationPolicy,
		showOperatingHours,
	]);

	const experienceDescriptors = getDescriptorsData();
	const ohModalTitle = useMemo(() => {
		const operatingHoursLabel = intl.t('OPERATING_HOURS');
		return operatingHoursTableInfo?.isCombo
			? operatingHoursLabel
			: `${poiInfo?.[0]?.name}: ${operatingHoursLabel}`;
	}, [intl, operatingHoursTableInfo, poiInfo]);

	return (
		<LongDescriptorsWrapper>
			<DescriptorsWrapper>
				{experienceDescriptors.map((descriptor, index) => {
					const {
						boldSubtext,
						subtext,
						reversedColumn,
						icon,
						label,
						action,
						actionLabel,
						labelColor,
						code,
					} = descriptor;
					const descriptorCode = code
						?.toLowerCase()
						.replace(/_/g, '-');
					return (
						<Descriptor
							key={index}
							data-qa-marker={`descriptor-${descriptorCode}`}
							className={classNames({
								'is-combo':
									!!operatingHoursTableInfo?.isCombo &&
									!!action,
							})}
						>
							<IconWrapper
								className='descriptor-icon'
								onClick={
									!!action && operatingHoursTableInfo
										? action
										: undefined
								}
								data-qa-marker={`descriptor-${descriptorCode}-icon`}
							>
								{icon}
							</IconWrapper>

							<InfoWrapper
								className={classNames({
									'descriptor-info': true,
									'bold-subtext': boldSubtext,
									'no-subtext': !subtext,
									'reversed-column': reversedColumn,
								})}
							>
								<RenderOneOf
									positionalConditions={[
										!action || !operatingHoursTableInfo,
										!!action,
									]}
								>
									<DescriptorTitle
										className='descriptor-label'
										data-qa-marker={`descriptor-${descriptorCode}-label`}
									>
										{label}
									</DescriptorTitle>

									<DescriptorActionTitle
										$labelColor={labelColor}
										aria-label={actionLabel}
										onClick={action}
									>
										<LP className='descriptor-label'>
											{label}
										</LP>
										<ChevronRightSvg
											className='descriptor-icon'
											stroke={labelColor}
										/>
									</DescriptorActionTitle>
								</RenderOneOf>

								<Conditional if={subtext}>
									<div
										className='descriptor-text'
										data-qa-marker={`descriptor-${descriptorCode}-text`}
									>
										{subtext}
									</div>
								</Conditional>
							</InfoWrapper>
						</Descriptor>
					);
				})}
			</DescriptorsWrapper>

			{!!operatingHoursTableInfo && (
				<RenderOneOf positionalConditions={[isMobile, !isMobile]}>
					<PopUpSlide
						visible={showOhTable}
						allowTouchEvents
						isSelectorModal={true}
						fullHeight={false}
						onClose={handleClose}
						ContainerClassName={classNames({
							'combo-popup-content':
								!!operatingHoursTableInfo?.isCombo,
						})}
					>
						<RenderOneOf
							positionalConditions={[
								!operatingHoursTableInfo.isCombo,
								operatingHoursTableInfo.isCombo,
							]}
						>
							<SingleOhTableMweb
								poiName={poiInfo[0].name}
								closeCallback={handleClose}
								daySchedules={
									operatingHoursTableInfo.daySchedules as TOperatingDaySchedule[]
								}
								lang={lang}
								timezone={experienceTimezone}
								holidays={poiInfo[0].holidays}
								freeEntryDays={poiInfo[0].freeEntryDays}
							/>

							<ComboOhTableMweb
								daySchedules={
									operatingHoursTableInfo.daySchedules as TComboDaySchedule[]
								}
								closeCallback={handleClose}
								lang={lang}
								timezone={experienceTimezone}
								holidays={holidaysByPoi}
								freeEntryDays={freeEntryDaysByPoi}
							/>
						</RenderOneOf>
					</PopUpSlide>

					<Modal
						open={showOhTable}
						onOpenChange={(open: boolean) => !open && handleClose()}
						title={ohModalTitle}
						contentClassName={ohModalContentStyles}
						header={{
							size: 'large',
							className: modalHeaderStyles,
						}}
					>
						<RenderOneOf
							positionalConditions={[
								!operatingHoursTableInfo.isCombo,
								operatingHoursTableInfo.isCombo,
							]}
						>
							<SingleOhTableDweb
								daySchedules={
									operatingHoursTableInfo.daySchedules as TOperatingDaySchedule[]
								}
								lang={lang}
								timezone={experienceTimezone}
								holidays={poiInfo?.[0]?.holidays}
								freeEntryDays={poiInfo?.[0]?.freeEntryDays}
							/>

							<ComboOhTableDweb
								daySchedules={
									operatingHoursTableInfo.daySchedules as TComboDaySchedule[]
								}
								lang={lang}
								timezone={experienceTimezone}
								holidays={holidaysByPoi}
								freeEntryDays={freeEntryDaysByPoi}
							/>
						</RenderOneOf>
					</Modal>
				</RenderOneOf>
			)}

			<Conditional if={hasFlexibleCancellation}>
				<RenderOneOf positionalConditions={[isMobile, !isMobile]}>
					<PopUpSlide
						visible={showFlexibleCancellationInfo}
						allowTouchEvents
						isSelectorModal={true}
						fullHeight={false}
						onClose={handleKnowMoreClose}
					>
						<FlexibleCancellationInfo
							isMobile={isMobile}
							onRequestClose={handleKnowMoreClose}
						/>
					</PopUpSlide>

					<div
						onClick={handleKnowMoreClose}
						className={infoPopupStyles}
					>
						<Modal
							open={showFlexibleCancellationInfo}
							onOpenChange={(open: boolean) =>
								!open && handleKnowMoreClose()
							}
							contentClassName={ohModalContentStyles}
							header={{
								className: flexibleCancellationHeaderStyles,
							}}
						>
							<FlexibleCancellationInfo
								isMobile={isMobile}
								onRequestClose={handleKnowMoreClose}
							/>
						</Modal>
					</div>
				</RenderOneOf>
			</Conditional>
		</LongDescriptorsWrapper>
	);
};

export default React.memo(LongDescriptors);
