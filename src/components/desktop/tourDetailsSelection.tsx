import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Banner, Box, Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { ComboUrgencyBanner } from 'Containers/common/comboUrgencyBanner/comboUrgencyBanner';
import TourPeopleSection from 'Containers/common/tourPeopleSection';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { ReactMarkdownRenderer } from 'Components/common/reactMarkdownRenderer';
import TourDateListWrapper from 'Components/common/tourDateListWrapper';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getTourSelectionState } from 'Utils/bookingUtils';
import { doesTourHaveSingleTimeSlot } from 'Utils/pricingUtils';
import { getCalendarInventories, getProduct } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import TimeListDropdown from './timeListDropdown';

const TourDetailsWrapper = styled.div`
	max-width: 50rem;
	min-width: 50rem;
	border-bottom: 1px solid ${colors.GREY['E2']};
	padding-bottom: 4.25rem;
	margin-bottom: 2.75rem;
	scroll-margin-top: 5rem;

	&:last-child {
		border-bottom: none;
		margin-bottom: 0;
	}

	.instructions-banner {
		margin-top: 1.5rem;
		margin-bottom: -0.5rem;
	}
`;

const TourSectionHeading = styled.div`
	display: flex;
	align-items: center;
	padding: 1.25rem 0;
`;

const StepNumber = styled.div`
	flex-shrink: 0;
	border-radius: 50%;
	background-color: ${colors.GREY['44']};
	margin-right: 0.75rem;
	height: 2.25rem;
	width: 2.25rem;
	color: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
	text-align: center;
	line-height: 2rem;
	align-self: flex-start;
`;

const TourSectionContent = styled.div`
	display: grid;
	grid-row-gap: 4rem;
	height: 100%;
	margin-top: 2.75rem;
`;

const TitleLayout = styled.div`
	display: flex;
	flex-direction: column;
	gap: 0.375rem;
`;

const TimeTitleWrapper = styled.div`
	margin: 1.25rem 0px 1.5rem;
`;

const TitleText = styled.div`
	.select-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		color: ${colors.GREY['44']};
		@media (max-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
		}
	}
`;

const Block = styled.div<{ $tourDateNotSelected?: boolean }>`
	display: ${({ $tourDateNotSelected }) =>
		$tourDateNotSelected ? 'none' : 'block'};
	position: relative;
`;

const ErrorBlock = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
	color: ${colors.WARNING_RED_1};
	margin-top: 0.75rem;
`;

const TourDetailsSelection = ({
	id,
	tourId,
	pricing,
	tourIndex,
	booking,
	paxSelectionInfo,
	scrollRef,
	unchosenTourDateIndexes,
	displayDateErrorMessage,
	showOriginalPriceAsPrimary,
}: any) => {
	const intl = useIntlAdapter();
	const { inventoryMapByTourDate, tourMap } = pricing;
	const [isUserTriggered, setIsUserTriggered] = useState(false);
	const [isTimeDropdownOpen, setIsTimeDropdownOpen] = useState(false);
	const { tourMinInventoryData, product } = useAppSelector(state => {
		return {
			tourMinInventoryData:
				getCalendarInventories(state, id, tourId) ?? {},
			product: getProduct(state, id),
		};
	});
	const { sortedInventoryDates } = tourMinInventoryData;
	const tour = tourMap?.[String(tourId)]?.[0];
	const {
		parentProductName = '',
		primaryVariantName = '',
		name = '',
	} = tour || {};
	const isSingleDate = sortedInventoryDates?.length === 1;
	const isSingleTime = doesTourHaveSingleTimeSlot(
		inventoryMapByTourDate,
		tourId,
	);
	const selectionState = getTourSelectionState(booking, tourId);
	const showLoader =
		!inventoryMapByTourDate?.[tourId]?.[selectionState?.selectedTourDate];
	const tourDateNotSelected = unchosenTourDateIndexes.includes(tourIndex);

	const router = useRouter();

	useEffect(() => {
		if (
			!selectionState?.selectedTourTime &&
			!router?.query?.[`time.${tourId}`]
		) {
			setIsTimeDropdownOpen(true);
			return;
		}
		if (
			selectionState?.isDefaultTime &&
			!router?.query?.[`time.${tourId}`]
		) {
			setIsTimeDropdownOpen(true);
			return;
		}
	}, [selectionState?.selectedTourDate]);

	return (
		<TourDetailsWrapper
			// @ts-expect-error
			ref={element => (scrollRef.current[tourIndex] = element)}
			data-qa-marker={`variant-${tourIndex + 1}`}
		>
			<TourSectionHeading>
				<StepNumber data-qa-marker={`variant-number-${tourIndex + 1}`}>
					{tourIndex + 1}
				</StepNumber>
				<Box data-qa-marker={`variant-title-${tourIndex + 1}`}>
					<Text
						textStyle='heading.large'
						color='semantic.text.grey.2'
					>
						{parentProductName || primaryVariantName || name}
					</Text>
					<Conditional
						if={parentProductName && (primaryVariantName || name)}
					>
						<Text
							textStyle='ui.label.medium'
							color='semantic.text.grey.2'
							className={css({
								marginTop: 'space.8',
							})}
						>
							{primaryVariantName || name}
						</Text>
					</Conditional>
					<Conditional
						if={displayDateErrorMessage && tourDateNotSelected}
					>
						<ErrorBlock>
							{intl.t('SELECT_DATE_TO_PROCEED')}
						</ErrorBlock>
					</Conditional>
				</Box>
			</TourSectionHeading>
			<TourSectionContent>
				<TourDateListWrapper
					id={id}
					tourId={tourId}
					pricing={pricing}
					tourIndex={tourIndex}
					showOriginalPriceAsPrimary={showOriginalPriceAsPrimary}
					scrollToSelectionBlock={() => {}}
				/>

				<Conditional if={!(isSingleDate && isSingleTime)}>
					<Block $tourDateNotSelected={tourDateNotSelected}>
						<Conditional
							if={
								!isSingleTime &&
								inventoryMapByTourDate?.[tourId]?.[
									selectionState?.selectedTourDate
								]?.length > 1
							}
						>
							<TimeTitleWrapper>
								<TitleLayout>
									<TitleText>
										<LSpan className='select-text'>
											{intl.t('SELECT_PREFERRED_TIME')}
										</LSpan>
									</TitleText>
								</TitleLayout>
							</TimeTitleWrapper>
						</Conditional>

						<TimeListDropdown
							id={id}
							product={product}
							pricing={pricing}
							booking={booking}
							highlight={false}
							isOpen={isTimeDropdownOpen}
							onOpen={() => {
								setIsTimeDropdownOpen(true);
								setIsUserTriggered(true);
							}}
							onClose={() => {
								setIsTimeDropdownOpen(false);
								setIsUserTriggered(false);
							}}
							onItemSelect={() => {
								setIsTimeDropdownOpen(false);
							}}
							openUpwards={false}
							tourId={tourId}
							setIsTimeDropdownOpen={setIsTimeDropdownOpen}
							isUserTriggered={isUserTriggered}
						/>
					</Block>
				</Conditional>
				<Block $tourDateNotSelected={tourDateNotSelected}>
					<Conditional if={!showLoader}>
						<TitleLayout>
							<TitleText>
								<LSpan
									className='select-text'
									data-qa-marker={`variant-pax${
										tourIndex + 1
									}`}
								>
									{intl.t('CP_SELECT_NUMBER_OF_TIX')}
								</LSpan>
							</TitleText>
							<ComboUrgencyBanner tourId={tourId} />
						</TitleLayout>
					</Conditional>
					{!!paxSelectionInfo && (
						<Box
							className={css({
								marginTop: 'space.24',
							})}
						>
							<Banner
								variant='default'
								icon={false}
								content={
									<ReactMarkdownRenderer
										markdown={paxSelectionInfo}
										addOnlyListStyles
										listOverideStyles={css({
											'& ul': {
												ml: 'space.16',
											},
											'& li': {
												'&:first-child': {
													marginTop: '0px !important',
												},
											},
										})}
									/>
								}
								size='large'
							/>
						</Box>
					)}
					<TourPeopleSection
						id={id}
						tourId={tourId}
						showOriginalPriceAsPrimary={showOriginalPriceAsPrimary}
					/>
				</Block>
			</TourSectionContent>
		</TourDetailsWrapper>
	);
};

export default TourDetailsSelection;
