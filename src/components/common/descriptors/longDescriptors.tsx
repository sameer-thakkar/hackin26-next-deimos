import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import classNames from 'classnames';
import dayjs from 'dayjs';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Modal from 'Components/common/modal';
import RenderOneOf from 'Components/common/renderOneOf';
import PopUpSlide from 'Components/mobile/popUpSlide';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';
import AudioGuide from 'Assets/svg/descriptors/audioGuide';
import Duration from 'Assets/svg/descriptors/duration';
import ExtendedValidity from 'Assets/svg/descriptors/extendedValidity';
import FreeCancellationSvg from 'Assets/svg/descriptors/freeCancellation';
import MealsIncluded from 'Assets/svg/descriptors/mealsIncluded';
import {
	OperatingHoursClosed,
	OperatingHoursOpen,
} from 'Assets/svg/descriptors/operatingHours';

import { trackEvent } from 'Utils/analytics';
import { isTourGroupOpenDated } from 'Utils/bookingFlowUtils';
import { formatDurationToHoursMinutes } from 'Utils/dateUtils';
import { getOperatingHoursInfo } from 'Utils/productUtils';
import { getDeviceType } from 'Utils/stateUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { DEVICE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import {
	Descriptor,
	DescriptorAction,
	DescriptorsWrapper,
	DescriptorTitle,
	IconWrapper,
	InfoWrapper,
	ModalWrapper,
	StyledDrawerContainer,
} from './style';

const OhDwebTable = dynamic(
	() => import('Components/desktop/operatingHoursTable/table'),
	{
		ssr: false,
	},
);

const OhMwebTable = dynamic(
	() => import('Components/mobile/operatingHoursTable/table'),
	{
		ssr: false,
	},
);

type ProductDescriptor = {
	code: string;
	name: string;
};

const DESCRIPTORS_RANKING = [
	'OPERATING_HOURS',
	'FREE_CANCELLATION',
	'EXTENDED_VALIDITY',
	'FLEXIBLE_DURATION',
	'DURATION',
	'AUDIO_GUIDE',
	'MEALS_INCLUDED',
];

const LongDescriptors = ({ product, lang }: any) => {
	const {
		descriptors,
		cancellationPolicyV2: cancellationPolicy,
		minDuration,
		maxDuration,
		poiInfo,
		ticketValidity,
		city,
	} = product;
	const { timeZone: experienceTimezone } = city;
	const { ticketValidityUntilDate, ticketValidityUntilDaysFromPurchase } =
		ticketValidity;

	const [showOhTable, setShowOhTable] = useState(false);
	const [operatingDaySchedules, setOperatingDaySchedules] = useState([]);
	const [experienceDescriptors, setExperienceDescriptors] = useState([]);
	const isMobile = useSelector(
		state => getDeviceType(state) === DEVICE_TYPE.MOBILE,
	);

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

	const LONG_DESCRIPTORS_MAP: Record<string, any> = {
		FREE_CANCELLATION: {
			icon: <FreeCancellationSvg />,
			background: colors.FADED_GREEN,
			label: strings.PPD_FREE_CANCEL,
			subtext: strings.formatString(
				strings.FREE_CANCELLATION_BANNER.CANCELLATION_BEFORE_X_HOURS,
				cancellationPolicy.cancellableUpTo / 60,
			),
		},
		EXTENDED_VALIDITY: {
			icon: <ExtendedValidity />,
			background: colors.PALE_BLUE,
			label: strings.PPD_VALIDITY,
			subtext: strings.formatString(
				strings.PPD_EXTENDED_VALIDITY,
				ticketValidityUntilDate
					? dayjs(ticketValidityUntilDate)
							.tz(experienceTimezone)
							.format('D MMM, YYYY')
					: dayjs()
							.tz(experienceTimezone)
							.add(ticketValidityUntilDaysFromPurchase, 'days')
							.format('D MMM, YYYY'),
			),
		},
		FLEXIBLE_DURATION: {
			icon: <Duration />,
			background: colors.FADED_PALE,
			label: strings.PPD_FLEXIBLE_DURATION,
			subtext: strings.PPD_FLEXIBLE_DURATION_SUBTEXT,
		},
		DURATION: {
			icon: <Duration />,
			background: colors.FADED_PALE,
			label: strings.DURATION,
			subtext: maxDuration
				? formatDurationToHoursMinutes(maxDuration)
				: minDuration
				? formatDurationToHoursMinutes(minDuration)
				: '',
			boldSubtext: true,
		},
		OPERATING_HOURS: {
			// Default to closed.
			icon: <OperatingHoursClosed />,
			background: colors.GREY_DS.G8,
			label: strings.CLOSED,
			actionLabel: strings.PPD_VIEW_TIMINGS,
			action: showOperatingHours,
		},
		AUDIO_GUIDE: {
			icon: <AudioGuide />,
			background: colors.PALE_CYAN,
			label: strings.PPD_AUDIO_GUIDE,
			subtext: strings.PPD_AUDIO_GUIDE_SUBTEXT,
		},
		MEALS_INCLUDED: {
			icon: <MealsIncluded />,
			background: colors.FADED_PALE,
			label: strings.PPD_MEALS_INCLUDED,
			subtext: strings.PPD_MEALS_INCLUDED_SUBTEXT,
		},
	};

	useEffect(() => {
		const availableDescriptors = descriptors
			.filter((descriptor: ProductDescriptor) =>
				DESCRIPTORS_RANKING.includes(descriptor.code),
			)
			.map(({ code }: ProductDescriptor) => code);

		if (
			isTourGroupOpenDated(product) &&
			availableDescriptors.includes('EXTENDED_VALIDITY')
		) {
			const extendedValidityIndex =
				availableDescriptors.indexOf('EXTENDED_VALIDITY');
			availableDescriptors.splice(extendedValidityIndex, 1);
		}

		if (!minDuration || !maxDuration) {
			availableDescriptors.push('FLEXIBLE_DURATION');
		} else {
			availableDescriptors.push('DURATION');
		}

		const hasOperatingHours =
			poiInfo?.length &&
			poiInfo.some((poiData: any) => poiData.operatingSchedules?.length);

		if (hasOperatingHours) {
			availableDescriptors.push('OPERATING_HOURS');

			const { operatingSchedules } = poiInfo.find(
				(poiData: any) => poiData.operatingSchedules?.length,
			);

			const operatingHoursInfo = getOperatingHoursInfo(
				operatingSchedules,
				experienceTimezone,
			);

			const { label, subtext, isOpen, operatingDaySchedules }: any =
				operatingHoursInfo;

			if (operatingDaySchedules)
				setOperatingDaySchedules(operatingDaySchedules);

			if (isOpen) {
				LONG_DESCRIPTORS_MAP.OPERATING_HOURS.icon = (
					<OperatingHoursOpen />
				);
				LONG_DESCRIPTORS_MAP.OPERATING_HOURS.background =
					colors.FADED_GREEN;
			}

			LONG_DESCRIPTORS_MAP.OPERATING_HOURS.label = label;
			LONG_DESCRIPTORS_MAP.OPERATING_HOURS.subtext = subtext;
		}

		const mappedDescriptorsList: any = DESCRIPTORS_RANKING.filter(
			(code: string) => availableDescriptors.includes(code),
		).map((code: string) => LONG_DESCRIPTORS_MAP[code]);

		setExperienceDescriptors(mappedDescriptorsList);
	}, []);

	return (
		<>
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
					} = descriptor;
					return (
						<Descriptor key={index}>
							<IconWrapper $backgroundColor={background}>
								{icon}
							</IconWrapper>

							<InfoWrapper
								className={classNames({
									'bold-subtext': boldSubtext,
									'no-subtext': !subtext,
									'reversed-column': reversedColumn,
								})}
							>
								<DescriptorTitle>{label}</DescriptorTitle>
								<Conditional if={subtext}>
									<div className='descriptor-text'>
										{subtext}
									</div>
								</Conditional>
							</InfoWrapper>

							<Conditional if={action}>
								<DescriptorAction onClick={action}>
									{actionLabel}
								</DescriptorAction>
							</Conditional>
						</Descriptor>
					);
				})}
			</DescriptorsWrapper>

			{operatingDaySchedules.length > 0 && (
				<RenderOneOf positionalConditions={[isMobile, !isMobile]}>
					<PopUpSlide
						visible={showOhTable}
						isSelectorModal={true}
						ContainerClassName='confirmation-popup-content language-popup-content'
						allowTouchEvents
						fullHeight={false}
						onClose={handleClose}
					>
						<StyledDrawerContainer>
							<div className='drawer-header'>
								<div>
									<LSpan className='block poi-name'>
										{poiInfo[0].name}
									</LSpan>
									<LSpan className='block oh-name'>
										{strings.OPERATING_HOURS}
									</LSpan>
								</div>

								<button
									className='close-btn'
									onClick={handleClose}
								>
									<CloseIcon className='close-icon' />
								</button>
							</div>

							<OhMwebTable
								operatingDaySchedules={operatingDaySchedules}
								isActiveSchedule={true}
								lang={lang}
								timezone={experienceTimezone}
							/>
						</StyledDrawerContainer>
					</PopUpSlide>

					<ModalWrapper onClick={handleClose}>
						<Modal open={showOhTable}>
							<div className='operating-hours-modal'>
								<div className='modal-header'>
									<LSpan className='block'>
										{poiInfo[0].name}:{' '}
										{strings.OPERATING_HOURS}
									</LSpan>
									<button onClick={handleClose}>
										<CloseIcon className='close-icon' />
									</button>
								</div>

								<OhDwebTable
									operatingDaySchedules={
										operatingDaySchedules
									}
									isActiveSchedule={true}
									lang={lang}
									timezone={experienceTimezone}
								/>
							</div>
						</Modal>
					</ModalWrapper>
				</RenderOneOf>
			)}
		</>
	);
};

export default React.memo(LongDescriptors);
