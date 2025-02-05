import { useState } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';

import Conditional from 'Components/common/conditional';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LP from 'Components/common/localizedTags/localizedParagraph';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Modal from 'Components/common/modal';
import type {
	TOperatingHourTableProps,
	TOperatingHourTagProps,
} from 'Components/common/operatingHourTag/interface';
import {
	ModalWrapper,
	StyledDrawerContainer,
	StyledOhRhContainer,
	StyledOperatingHoursTag,
	StyledOperatingHoursTagContent,
	StyledOperatingHoursTagIcon,
	StyledRecommendedDurationTag,
} from 'Components/common/operatingHourTag/styles';
import RenderOneOf from 'Components/common/renderOneOf';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';
import { ChevronRightSvg } from 'Assets/svg/collections';
import {
	OperatingHoursClosed,
	OperatingHoursOpen,
	PeachClock,
} from 'Assets/svg/descriptors/operatingHours';

import PlatformUtils from 'Utils/platformUtils';
import { getOperatingHoursInfo } from 'Utils/productUtils';
import { getCurrentCity } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

const PopUpSlide = dynamic(() => import('Components/mobile/popUpSlide'));
const OhDwebTable = dynamic(
	() => import('Components/desktop/operatingHoursTable/table'),
);
const OhMwebTable = dynamic(
	() => import('Components/mobile/operatingHoursTable/table'),
);

const OperatingHoursTable = ({
	operatingDaySchedules,
	poiName,
	lang,
	showOhTable,
	setShowOhTable,
	timeZone,
}: TOperatingHourTableProps) => {
	const isMobile = !PlatformUtils.isDesktop();

	const handleClose = () => {
		setShowOhTable(false);
	};

	return (
		<RenderOneOf positionalConditions={[isMobile, !isMobile]}>
			<PopUpSlide
				visible={showOhTable}
				ContainerClassName='confirmation-popup-content language-popup-content'
				allowTouchEvents
				fullHeight={false}
				onClose={handleClose}
			>
				<StyledDrawerContainer>
					<div className='drawer-header'>
						<div>
							<LSpan className='block poi-name'>{poiName}</LSpan>
							<LSpan className='block oh-name'>
								{strings.OPERATING_HOURS}
							</LSpan>
						</div>
						<button className='close-btn' onClick={handleClose}>
							<CloseIcon className='close-icon' />
						</button>
					</div>
					<OhMwebTable
						operatingDaySchedules={operatingDaySchedules}
						isActiveSchedule
						lang={lang}
						timezone={timeZone}
					/>
				</StyledDrawerContainer>
			</PopUpSlide>
			<ModalWrapper onClick={handleClose}>
				<Modal open={showOhTable} onRequestClose={handleClose}>
					<div className='operating-hours-modal'>
						<div className='modal-header'>
							<div className='modal-heading-container'>
								<LP className='collection-name'>{poiName}</LP>
								<LH2 className='modal-heading'>
									{strings.OPERATING_HOURS}
								</LH2>
							</div>
							<button onClick={handleClose}>
								<CloseIcon className='close-icon' />
							</button>
						</div>
						<OhDwebTable
							operatingDaySchedules={operatingDaySchedules}
							isActiveSchedule
							lang={lang}
							timezone={timeZone}
						/>
					</div>
				</Modal>
			</ModalWrapper>
		</RenderOneOf>
	);
};

const OperatingHourTag = ({
	operatingSchedules,
	poiName,
	lang,
	recommendedDuration,
}: TOperatingHourTagProps) => {
	return (
		<StyledOhRhContainer>
			<Conditional if={operatingSchedules?.length}>
				<OhTag
					operatingSchedules={operatingSchedules}
					poiName={poiName}
					lang={lang}
				/>
			</Conditional>
			<Conditional if={recommendedDuration}>
				<StyledRecommendedDurationTag>
					<StyledOperatingHoursTagIcon
						$background={colors.FADED_PALE}
					>
						<PeachClock />
					</StyledOperatingHoursTagIcon>
					<StyledOperatingHoursTagContent
						$labelColor={colors.GREY_DS.G2}
					>
						<div className='status'>
							<LP className='status-text'>
								{strings.RECOMMENDED_DURATION}
							</LP>
						</div>
						<LP className='status-subtext'>
							{recommendedDuration}
						</LP>
					</StyledOperatingHoursTagContent>
				</StyledRecommendedDurationTag>
			</Conditional>
		</StyledOhRhContainer>
	);
};

const OhTag = ({
	operatingSchedules,
	poiName,
	lang,
}: TOperatingHourTagProps) => {
	const [showOhTable, setShowOhTable] = useState(false);
	const { timeZone: cityTimeZone } = useSelector<RootStateOrAny, any>(state =>
		getCurrentCity(state),
	);

	const tagInfoMap: Record<string, any> = {
		icon: (
			<OperatingHoursClosed
				fill={colors.GREY['88']}
				stroke={colors.GREY['88']}
			/>
		),
		background: colors.GREY.F8,
		label: strings.CLOSED,
		labelColor: colors.GREY['44'],
	};

	const operatingHoursInfo = getOperatingHoursInfo(
		poiName,
		operatingSchedules,
		cityTimeZone,
	);

	if (operatingHoursInfo) {
		const { label, subtext, isOpen } = operatingHoursInfo;

		if (isOpen) {
			tagInfoMap.icon = <OperatingHoursOpen />;
			tagInfoMap.background = colors.FADED_GREEN;
			tagInfoMap.labelColor = colors.GREEN_3;
		}

		tagInfoMap.label = label;
		tagInfoMap.subtext = subtext;
	}

	const { icon, background, label, subtext, labelColor } = tagInfoMap;
	const { operatingDaySchedules, isOpen }: any = operatingHoursInfo;

	const onClick = () => {
		if (!isOpen && label === strings.CLOSED) return;
		setShowOhTable(true);
	};

	return (
		<>
			<StyledOperatingHoursTag onClick={onClick}>
				<StyledOperatingHoursTagIcon $background={background}>
					{icon}
				</StyledOperatingHoursTagIcon>
				<StyledOperatingHoursTagContent $labelColor={labelColor}>
					<div className='status'>
						<LP className='status-text'>{label}</LP>
						{!!operatingDaySchedules && (
							<ChevronRightSvg
								className='status-icon'
								stroke={labelColor}
							/>
						)}
					</div>
					<Conditional if={subtext}>
						<LP className='status-subtext'>{subtext}</LP>
					</Conditional>
				</StyledOperatingHoursTagContent>
			</StyledOperatingHoursTag>
			<OperatingHoursTable
				poiName={poiName}
				operatingDaySchedules={operatingDaySchedules}
				lang={lang}
				showOhTable={showOhTable}
				setShowOhTable={setShowOhTable}
				timeZone={cityTimeZone}
			/>
		</>
	);
};

export default OperatingHourTag;
