import React, { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import classNames from 'classnames';
import dayjs from 'dayjs';

import { Icon } from '@headout/eevee';
import CheckmarkInsideCircleFilled from '@headout/onix/web/ui/checkmark/CheckmarkInsideCircleFilled';
import AudioFilled from '@headout/onix/web/ui/fill/AudioFilled';
import CarFilled from '@headout/onix/web/ui/fill/CarFilled';
import ClockFilled from '@headout/onix/web/ui/fill/ClockFilled';
import HotelFilled from '@headout/onix/web/ui/fill/HotelFilled';
import CalendarTickFilled from '@headout/onix/web/ui/fill/miscellaneous/CalendarTickFilled';
import Meal2Filled from '@headout/onix/web/ui/fill/miscellaneous/Meal2Filled';
import ShieldTickFilled from '@headout/onix/web/ui/fill/ShieldTickFilled';
import SmartphoneFilled from '@headout/onix/web/ui/fill/SmartphoneFilled';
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
	IconWrapper,
	InfoWrapper,
	LongDescriptorsWrapper,
	ModalWrapper,
} from 'Components/common/descriptors/style';
import LP from 'Components/common/localizedTags/localizedParagraph';
import Modal from 'Components/common/modal';
import RenderOneOf from 'Components/common/renderOneOf';
import type {
	TOperatingDaySchedule,
	TPoiData,
} from 'Components/desktop/operatingHoursTable/type';
import PopUpSlide from 'Components/mobile/popUpSlide';

import { ChevronRightSvg } from 'Assets/svg/collections';
import GuidedTour from 'Assets/svg/descriptors/guidedTour';
import { OperatingHoursClosed } from 'Assets/svg/descriptors/operatingHours';

import { trackEvent } from 'Utils/analytics';
import { isTourGroupOpenDated } from 'Utils/bookingFlowUtils';
import {
	formatDurationToHoursMinutes,
	getDurationInDays,
	getDurationInHours,
} from 'Utils/dateUtils';
import { getOperatingHoursInfo } from 'Utils/productUtils';
import { getDeviceType, getProduct } from 'Utils/stateUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { DEVICE_TYPE, SKIP_FLEXI_DESCRIPTOR_LIST } from 'Constants/constants';
import { VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import { FlexibleCancellationInfo } from '../flexibleCancellation/flexibleCancellationInfo';
import { infoPopupStyles } from '../flexibleCancellation/flexibleCancellationInfo/style';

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
	ProductDescriptor.OPERATING_HOURS,
	ProductDescriptor.FLEXIBLE_DURATION,
	ProductDescriptor.FREE_CANCELLATION,
	ProductDescriptor.EXTENDED_VALIDITY,
	ProductDescriptor.AUDIO_GUIDE,
	ProductDescriptor.GUIDED_TOUR,
	ProductDescriptor.TRANSFERS,
	ProductDescriptor.HOTEL_PICKUP,
	ProductDescriptor.MEALS_INCLUDED,
	ProductDescriptor.INSTANT_CONFIRMATION,
	ProductDescriptor.MOBILE_TICKET,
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
	cancellationInsuranceABTestingVariant: string | null;
};

const LongDescriptors = ({
	product,
	lang,
	poiInfo,
	excludedDescriptors,
	cancellationInsuranceABTestingVariant,
}: TLongDescriptorsProps) => {
	const {
		descriptors,
		cancellationPolicyV2: cancellationPolicy,
		minDuration,
		maxDuration,
		ticketValidity,
		city,
		id,
	} = product;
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

	const cancellationText =
		getCancellationDescriptorSubtext(cancellationPolicy);

	const LONG_DESCRIPTORS_MAP: Record<string, TLongDescriptorData> = {
		FLEXIBLE_CANCELLATION: {
			icon: (
				<Icon
					svg={ShieldTickFilled}
					className={css({
						color: 'core.okaygreen.700',
					})}
				/>
			),
			background: colors.FADED_GREEN,
			label: strings.FLEXIBLE_CANCELLATION.TITLE,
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
						{strings.formatString(
							strings.FLEXIBLE_CANCELLATION.DESCRIPTOR_SUBTEXT,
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
						{strings.FLEXIBLE_CANCELLATION.KNOW_MORE}
					</button>
				</>
			),
		},
		FREE_CANCELLATION: {
			icon: (
				<Icon
					svg={ShieldTickFilled}
					className={css({
						color: 'core.okaygreen.700',
					})}
				/>
			),
			background: colors.FADED_GREEN,
			label: strings.PPD_FREE_CANCEL,
			subtext: strings.formatString(
				cancellationText,
				cancellationPolicy?.cancellableUpTo >= 4320
					? getDurationInDays(cancellationPolicy.cancellableUpTo)
					: getDurationInHours(cancellationPolicy.cancellableUpTo),
			),
		},
		EXTENDED_VALIDITY: {
			icon: (
				<Icon
					svg={CalendarTickFilled}
					className={css({
						color: 'core.linkblue.700',
					})}
				/>
			),
			background: colors.PALE_BLUE,
			label: strings.PPD_VALIDITY,
			subtext: strings.formatString(
				strings.PPD_EXTENDED_VALIDITY,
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
				<Icon
					svg={ClockFilled}
					className={css({
						color: 'core.peachyorange.700',
					})}
				/>
			),
			background: colors.FADED_PALE,
			label: strings.PPD_FLEXIBLE_DURATION,
			subtext: strings.PPD_FLEXIBLE_DURATION_SUBTEXT,
		},
		DURATION: {
			icon: (
				<Icon
					svg={ClockFilled}
					className={css({
						color: 'core.peachyorange.700',
					})}
				/>
			),
			background: colors.FADED_PALE,
			label: strings.DURATION,
			boldSubtext: true,
			subtext:
				maxDuration && minDuration && maxDuration !== minDuration
					? `${formatDurationToHoursMinutes(
							minDuration,
					  )} - ${formatDurationToHoursMinutes(maxDuration)}`
					: maxDuration
					? formatDurationToHoursMinutes(maxDuration)
					: minDuration
					? formatDurationToHoursMinutes(minDuration)
					: '',
		},
		OPERATING_HOURS: {
			icon: <OperatingHoursClosed />,
			background: colors.GREY_DS.G8,
			label: strings.CLOSED,
			actionLabel: strings.PPD_VIEW_TIMINGS,
			action: showOperatingHours,
		},
		AUDIO_GUIDE: {
			icon: (
				<Icon
					svg={AudioFilled}
					className={css({
						color: '#009AB8',
					})}
				/>
			),
			background: colors.PALE_CYAN,
			label: strings.PPD_AUDIO_GUIDE,
			subtext: strings.PPD_AUDIO_GUIDE_SUBTEXT,
		},
		MEALS_INCLUDED: {
			icon: (
				<Icon
					svg={Meal2Filled}
					className={css({
						color: 'core.joymustard.700',
					})}
				/>
			),
			background: colors.FADED_PALE,
			label: strings.PPD_MEALS_INCLUDED,
			subtext: strings.PPD_MEALS_INCLUDED_SUBTEXT,
		},
		INSTANT_CONFIRMATION: {
			icon: (
				<Icon
					svg={CheckmarkInsideCircleFilled}
					className={css({
						color: 'core.linkblue.700',
					})}
				/>
			),
			background: colors.PALE_BLUE,
			label: strings.PPD_INSTANT_CONFIRMATION,
		},
		MOBILE_TICKET: {
			icon: (
				<Icon
					svg={SmartphoneFilled}
					className={css({
						color: 'core.purps.700',
					})}
				/>
			),
			background: colors.GREY.FLOATING,
			label: strings.PPD_MOBILE_TICKET,
		},
		TRANSFERS: {
			icon: (
				<Icon
					svg={CarFilled}
					className={css({
						color: 'core.peachyorange.700',
					})}
				/>
			),
			background: colors.FADED_PALE,
			label: strings.PPD_RETURN_TRANSFERS,
		},
		HOTEL_PICKUP: {
			icon: (
				<Icon
					svg={HotelFilled}
					className={css({
						color: 'core.joymustard.700',
					})}
				/>
			),
			background: colors.FADED_PALE,
			label: strings.PPD_HOTEL_PICKUP,
		},
		GUIDED_TOUR: {
			icon: <GuidedTour />,
			background: colors.PALE_CYAN,
			label: strings.PPD_GUIDED_TOUR,
		},
	};

	const holidaysByPoi = poiInfo.reduce((acc, poiData) => {
		if (poiData.holidays) {
			acc[poiData.name] = poiData.holidays;
		}
		return acc;
	}, {} as Record<string, string[]>);

	const freeEntryDaysByPoi = poiInfo.reduce((acc, poiData) => {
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
			const operatingHoursInfo: OperatingHoursInfo[] = poiInfo.map(
				({ name, operatingSchedules }: TPoiData) =>
					getOperatingHoursInfo(
						name,
						operatingSchedules,
						experienceTimezone,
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
			);

			LONG_DESCRIPTORS_MAP.OPERATING_HOURS = {
				...operatingHourDescriptorData,
				action: showOperatingHours,
			};
		}

		if (
			!hasFlexibleCancellation ||
			cancellationPolicy?.cancellable ||
			cancellationInsuranceABTestingVariant !== VARIANTS.TREATMENT
		) {
			const flexibleCancellationIndex = availableDescriptors.indexOf(
				ProductDescriptor.FLEXIBLE_CANCELLATION,
			);
			if (flexibleCancellationIndex !== -1) {
				availableDescriptors.splice(flexibleCancellationIndex, 1);
			}
		}

		const mappedDescriptorsList = DESCRIPTORS_RANKING.filter(
			(code: string) => availableDescriptors.includes(code),
		).map((code: string) => LONG_DESCRIPTORS_MAP[code]);

		return mappedDescriptorsList;
	}, [
		cancellationInsuranceABTestingVariant,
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

	return (
		<LongDescriptorsWrapper>
			<DescriptorsWrapper>
				{experienceDescriptors.map((descriptor, index) => {
					const {
						boldSubtext,
						subtext,
						reversedColumn,
						background,
						icon,
						label,
						action,
						actionLabel,
						labelColor,
					} = descriptor;
					return (
						<Descriptor
							key={index}
							className={classNames({
								'is-combo':
									!!operatingHoursTableInfo?.isCombo &&
									!!action,
							})}
						>
							<IconWrapper
								$backgroundColor={background}
								className='descriptor-icon'
								onClick={
									!!action && operatingHoursTableInfo
										? action
										: undefined
								}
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
									<DescriptorTitle className='descriptor-label'>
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
									<div className='descriptor-text'>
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

					<ModalWrapper onClick={handleClose}>
						<Modal open={showOhTable}>
							<RenderOneOf
								positionalConditions={[
									!operatingHoursTableInfo.isCombo,
									operatingHoursTableInfo.isCombo,
								]}
							>
								<SingleOhTableDweb
									poiName={poiInfo?.[0]?.name}
									closeCallback={handleClose}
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
									closeCallback={handleClose}
									lang={lang}
									timezone={experienceTimezone}
									holidays={holidaysByPoi}
									freeEntryDays={freeEntryDaysByPoi}
								/>
							</RenderOneOf>
						</Modal>
					</ModalWrapper>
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
							showCloseButton
							onRequestClose={handleKnowMoreClose}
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
