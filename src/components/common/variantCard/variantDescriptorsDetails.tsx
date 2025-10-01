import { useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { strings } from '@headout/aqua';
import { Box, Icon, Link, Text } from '@headout/eevee';
import { Conditional } from '@headout/espeon/components/common/Conditional';
import SvgDirectionalArrowTopRight from '@headout/onix/web/ui/arrow/stroke/DirectionalArrowTopRight';
import Cross from '@headout/onix/web/ui/cross/Cross';
import SvgClockFilled from '@headout/onix/web/ui/fill/ClockFilled';
import SvgLocationFilled from '@headout/onix/web/ui/fill/LocationFilled';
import SvgShieldTickFilled from '@headout/onix/web/ui/fill/ShieldTickFilled';
import { css } from '@headout/pixie/css';

import RenderOneOf from 'Components/common/renderOneOf';
import { getAddressLine } from 'Components/common/variantCard/utils';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import SlimModal from 'Components/desktop/genericSlimModal';
import PopUpSlide from 'Components/mobile/popUpSlide';

import { WalletLarge } from 'Assets/svg/rnpl';

import { useMediaQuery } from 'Hooks/useMediaQuery';
import type { TServicePoint } from 'Hooks/useVariantDescriptors';
import { useVariantDescriptors } from 'Hooks/useVariantDescriptors';
import { trackEvent } from 'Utils/analytics';
import { getDurationInHours, getHumanReadableDate } from 'Utils/dateUtils';
import { getTour } from 'Utils/pricingUtils';
import { checkSelectPageExperimentEligibility } from 'Utils/select';
import { getProduct } from 'Utils/stateUtils';

import { getExperiment } from 'Reducers/experiments';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { INVENTORY_TYPE } from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

const DetailsRow = ({
	icon,
	label,
	description,
	iconColor,
	iconBackgroundColor,
	isDescriptionPrimary = false,
}: {
	icon: any;
	iconColor?: string;
	iconBackgroundColor?: string;
	label: string;
	description?: string | null;
	isDescriptionPrimary?: boolean;
}) => (
	<Box as='li' className={css({ display: 'flex', gap: 'space.8' })}>
		<Box
			className={css({
				backgroundColor: iconBackgroundColor ?? 'transparent',
				borderRadius: 'radius.6',
				padding: 'space.8',
				maxHeight: '36px',
				marginTop: 'space.2',
			})}
		>
			<Icon
				svg={icon}
				width={20}
				height={20}
				className={css({
					color: iconColor,
				})}
				data-qa-marker='rnpl-descriptor-modal-icon'
			/>
		</Box>
		<Box
			className={css({
				display: 'flex',
				flexDirection: 'column',
				gap: 'space.2',
			})}
		>
			<Text
				as='span'
				textStyle={
					isDescriptionPrimary
						? 'ui.label.small'
						: 'ui.label.medium.heavy'
				}
				color={
					isDescriptionPrimary
						? 'semantic.text.grey.3'
						: 'semantic.text.grey.2'
				}
				data-qa-marker='rnpl-descriptor-modal-heading'
			>
				{label}
			</Text>
			<Conditional if={Boolean(description)}>
				<Text
					as='span'
					data-qa-marker='rnpl-descriptor-modal-description'
					textStyle={
						isDescriptionPrimary
							? 'ui.label.medium.heavy'
							: 'ui.label.small'
					}
					color={
						isDescriptionPrimary
							? 'semantic.text.grey.2'
							: 'semantic.text.grey.3'
					}
				>
					{description as string}
				</Text>
			</Conditional>
		</Box>
	</Box>
);

const MeetingPointRow = ({
	servicePoints,
	isPickupEnabled,
}: {
	servicePoints: TServicePoint[];
	isPickupEnabled: boolean;
}) => {
	const firstPoint = servicePoints?.[0] ?? null;
	const hasMultiplePoints = servicePoints?.length > 1;
	const addressText = getAddressLine(firstPoint);

	return (
		<Box
			as='li'
			className={css({
				display: 'flex',
				gap: 'space.8',
				alignItems: 'center',
			})}
		>
			<Box
				className={css({
					backgroundColor: 'core.candy.100',
					borderRadius: 'radius.6',
					padding: 'space.8',
					maxHeight: '36px',
					marginTop: 'space.2',
				})}
			>
				<Icon
					svg={SvgLocationFilled}
					width={20}
					height={20}
					className={css({
						color: 'core.candy.500',
					})}
				/>
			</Box>
			<RenderOneOf
				positionalConditions={[
					Boolean(isPickupEnabled),
					Boolean(hasMultiplePoints),
					!hasMultiplePoints,
				]}
				noDefault
			>
				<Box
					className={css({
						display: 'flex',
						flexDirection: 'column',
						gap: 'space.1',
						flex: 1,
					})}
				>
					<Text
						as='span'
						textStyle='ui.label.medium.heavy'
						color='semantic.text.grey.2'
					>
						{strings?.PICKUP_AVAILABLE}
					</Text>
					<Text
						as='span'
						textStyle='ui.label.small'
						color='semantic.text.grey.3'
					>
						{strings?.PICKUP_DESCRIPTION}
					</Text>
				</Box>
				<Box
					className={css({
						display: 'flex',
						flexDirection: 'column',
						gap: 'space.1',
						flex: 1,
					})}
				>
					<Text
						as='span'
						textStyle='ui.label.medium.heavy'
						color='semantic.text.grey.2'
					>
						{strings?.MEETING_POINT}
					</Text>
					<Text
						as='span'
						textStyle='ui.label.small'
						color='semantic.text.grey.3'
					>
						{strings?.MEETING_POINT_DETAILS}
					</Text>
				</Box>
				<Box
					className={css({
						display: 'flex',
						flexDirection: 'column',
						gap: 'space.1',
						flex: 1,
						maxWidth: 'calc(100% - 72px)',
					})}
				>
					<Text
						as='span'
						textStyle='ui.label.medium.heavy'
						color='semantic.text.grey.2'
					>
						{strings?.MEETING_POINT}
					</Text>
					<Link
						href={firstPoint?.googleMapLink as string}
						as='a'
						target='_blank'
						color='semantic.text.grey.3'
						size='small'
						text={addressText as string}
						className={css({
							maxWidth: '100%',
							'& div': {
								maxWidth: '100%',
							},
							'& span': {
								overflow: 'hidden',
								textOverflow: 'ellipsis',
								whiteSpace: 'nowrap',
							},
						})}
						onClick={() => {
							trackEvent({
								eventName: 'Meeting Point Clicked',
								meetingPoint: addressText,
								[ANALYTICS_PROPERTIES.LINK]:
									firstPoint?.googleMapLink,
								[ANALYTICS_PROPERTIES.PLACEMENT]: 'Modal link',
							});
						}}
					/>
				</Box>
			</RenderOneOf>
			<Conditional
				if={Boolean(
					!hasMultiplePoints &&
						firstPoint?.googleMapLink &&
						!isPickupEnabled,
				)}
			>
				<Icon
					svg={SvgDirectionalArrowTopRight}
					width={20}
					height={20}
					role='button'
					tabIndex={0}
					aria-label='Open in Google Maps'
					onClick={() => {
						trackEvent({
							eventName: 'Meeting Point Clicked',
							meetingPoint: addressText,
							[ANALYTICS_PROPERTIES.LINK]:
								firstPoint?.googleMapLink,
							[ANALYTICS_PROPERTIES.PLACEMENT]: 'Modal button',
						});
						window.open(
							firstPoint?.googleMapLink as string,
							'_blank',
						);
					}}
					className={css({
						color: 'semantic.icon.grey.3',
						cursor: 'pointer',
					})}
				/>
			</Conditional>
		</Box>
	);
};

const Header = ({ title, onClose }: { title: string; onClose: () => void }) => {
	return (
		<Box
			className={css({
				display: 'flex',
				justifyContent: 'space-between',
				alignItems: 'center',
				gap: 'space.20',
				padding: 'space.16',
				borderBottom: '1px solid',
				borderColor: 'core.grey.300',
				'@media (max-width: 768px)': {
					paddingTop: 'space.24',
				},
			})}
		>
			<Text
				textStyle='heading.small'
				color='semantic.text.grey.1'
				className={css({
					whiteSpace: 'nowrap',
					overflow: 'hidden',
					textOverflow: 'ellipsis',
				})}
				data-qa-marker='rnpl-descriptor-modal-title'
			>
				{title}
			</Text>
			<Icon
				svg={Cross}
				width={16}
				height={16}
				onClick={onClose}
				ariaLabel='Close modal'
				role='button'
				tabIndex={0}
				className={css({
					cursor: 'pointer',
				})}
			/>
		</Box>
	);
};

const Content = ({
	tourId,
}: {
	tourId: string | number | null | undefined;
}) => {
	const router = useRouter();
	const { id, lang = 'en' } =
		(router.query as { id: string; lang: string }) ?? {};
	const {
		inventoryType,
		durationValue,
		cancellableUpToMax,
		servicePoints,
		cancellable,
		showRnplDescriptor,
		isPickupEnabled,
		cancellableUpToMinDate,
	} = useVariantDescriptors({ tourId });

	const cancellableUpToHours = useMemo(() => {
		if (!cancellableUpToMax && cancellableUpToMax !== 0) return null;
		const durationInHours = getDurationInHours(cancellableUpToMax);
		if (typeof durationInHours !== 'number') return 0;
		return durationInHours;
	}, [cancellableUpToMax]);

	const {
		durationDescriptor,
		durationLabel,
		isDescriptionPrimary = true,
	} = useMemo(() => {
		if (!inventoryType || !durationValue) return {};
		if (inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION) {
			return {
				durationLabel: strings?.NEW_SELECT_PAGE?.VISIT_ANYTIME,
				durationDescriptor: `${strings?.BETWEEN}: ${durationValue}`,
				isDescriptionPrimary: false,
			};
		} else if (
			inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FIXED_DURATION ||
			inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION
		) {
			return {
				durationLabel: strings?.DURATION,
				durationDescriptor: durationValue,
				isDescriptionPrimary: false,
			};
		} else if (
			inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION
		) {
			return {
				durationLabel: strings?.VOUCHER?.GRID?.CLOSING_TIME,
				durationDescriptor: `${strings?.STAY_UNTIL_CLOSING} ${durationValue}`,
				isDescriptionPrimary: false,
			};
		}
		return {};
	}, [inventoryType, durationValue]);

	const showVariantDescriptors = useSelector(
		state =>
			!checkSelectPageExperimentEligibility({
				product: getProduct(state, id),
				currentUrl: router.asPath,
			}) &&
			getExperiment(
				state,
				EXPERIMENT_NAMES.VARIANT_DESCRIPTORS_EXPERIMENT,
			) === VARIANTS.TREATMENT,
	);

	const cancelableDescriptor = useMemo(() => {
		if (!cancellable) return null;
		if (cancellableUpToHours === 0) {
			return strings?.CANCEL_FREE_TILL_START;
		}
		if (cancellableUpToMinDate)
			return `${strings?.CANCEL_FREE_UNTIL} ${getHumanReadableDate(
				cancellableUpToMinDate,
				lang,
				'MMM DD, YYYY',
			)}`;
		return null;
	}, [cancellable, cancellableUpToHours, cancellableUpToMinDate, lang]);

	return (
		<Box
			className={css({
				padding: 'space.16',
				width: '100%',
				boxSizing: 'border-box',
			})}
		>
			<Box
				as='ul'
				className={css({
					display: 'flex',
					flexDirection: 'column',
					gap: 'space.24',
				})}
			>
				<Conditional
					if={Boolean(cancellable) && showVariantDescriptors}
				>
					<DetailsRow
						icon={SvgShieldTickFilled}
						label={strings?.PPD_FREE_CANCEL}
						iconColor='semantic.surface.dark.success.1'
						iconBackgroundColor='semantic.surface.light.success.1'
						description={cancelableDescriptor}
					/>
				</Conditional>

				<Conditional if={showRnplDescriptor}>
					<DetailsRow
						icon={WalletLarge}
						iconBackgroundColor='semantic.surface.light.oceanblue'
						label={
							strings?.RESERVE_NOW_PAY_LATER?.BOOK_NOW_PAY_LATER
						}
						description={strings?.formatString(
							strings?.BNPL_DESCRIPTION,
							cancellableUpToHours,
						)}
					/>
				</Conditional>

				<Conditional
					if={Boolean(durationDescriptor) && showVariantDescriptors}
				>
					<DetailsRow
						icon={SvgClockFilled}
						label={durationLabel}
						iconColor='core.peachyorange.800'
						iconBackgroundColor='semantic.surface.light.warning'
						description={durationDescriptor ?? ''}
						isDescriptionPrimary={isDescriptionPrimary}
					/>
				</Conditional>

				<Conditional
					if={
						Boolean(servicePoints?.length || isPickupEnabled) &&
						showVariantDescriptors
					}
				>
					<MeetingPointRow
						servicePoints={servicePoints as TServicePoint[]}
						isPickupEnabled={isPickupEnabled}
					/>
				</Conditional>
			</Box>
		</Box>
	);
};

const VariantDescriptorsDetails = ({
	open,
	onClose,
	tourId,
}: {
	open: boolean;
	onClose: () => void;
	tourId: string | number | null | undefined;
}) => {
	const { pricing } = useBookingState();
	const tour: any = useMemo(
		() => getTour(pricing, Number(tourId)),
		[pricing, tourId],
	);
	const { trackingProperties } = useVariantDescriptors({ tourId });
	const isMobile = useMediaQuery('(max-width: 768px)');
	const title: string = tour?.variantName || tour?.name || '';

	useEffect(() => {
		if (!open) return;
		trackEvent({
			eventName: 'Select Page Drawer Open',
			'Drawer Type': 'Variant Descriptors',
			...trackingProperties,
		});
	}, [open]);

	const handleClose = () => {
		trackEvent({
			eventName: 'Select Page Drawer Closed',
			'Drawer Type': 'Variant Descriptors',
			...trackingProperties,
		});
		onClose();
	};

	if (!isMobile && open) {
		return (
			<SlimModal onClose={handleClose} width='485px'>
				<Header title={title} onClose={handleClose} />
				<Content tourId={tourId} />
			</SlimModal>
		);
	}

	return (
		<PopUpSlide
			visible={open}
			onClose={handleClose}
			isSelectorModal
			fullHeight={false}
			allowTouchEvents
			zIndex={1000003}
		>
			<Box
				className={css({
					display: 'flex',
					flexDirection: 'column',
				})}
			>
				<Header title={title} onClose={handleClose} />
				<Box
					className={css({
						borderBottom: '1px solid',
						borderColor: 'core.grey.200',
					})}
				/>
				<Content tourId={tourId} />
			</Box>
		</PopUpSlide>
	);
};

export default VariantDescriptorsDetails;
